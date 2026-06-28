import { createFileRoute } from "@tanstack/react-router";
import { useSession } from "@tanstack/react-start/server";
import { sessionConfig, type SessionData } from "@/lib/session.server";
import { getDb } from "@/lib/mongo.server";
import { emptyProfile, type SessionUser } from "@/lib/types-profile";

function getRedirectUri(request: Request) {
  const url = new URL(request.url);
  return `${url.origin}/api/public/auth/google/callback`;
}

export const Route = createFileRoute("/api/public/auth/google/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const code = url.searchParams.get("code");
        const state = url.searchParams.get("state");
        if (!code) return new Response("Missing code", { status: 400 });

        const session = await useSession<SessionData & { oauthState?: string }>(sessionConfig());
        if (!state || state !== session.data?.oauthState) {
          return new Response("Invalid state", { status: 400 });
        }

        const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID!;
        const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET!;

        const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            code,
            client_id: clientId,
            client_secret: clientSecret,
            redirect_uri: getRedirectUri(request),
            grant_type: "authorization_code",
          }),
        });
        if (!tokenRes.ok) {
          const t = await tokenRes.text();
          console.error("Google token exchange failed:", tokenRes.status, t);
          return new Response("Token exchange failed", { status: 502 });
        }
        const tokens = (await tokenRes.json()) as { access_token: string };

        const userRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
          headers: { Authorization: `Bearer ${tokens.access_token}` },
        });
        if (!userRes.ok) return new Response("Userinfo failed", { status: 502 });
        const info = (await userRes.json()) as {
          sub: string;
          email: string;
          name?: string;
          picture?: string;
        };

        try {
          const db = await getDb();
          const users = db.collection("users");
          const now = new Date();
          await users.updateOne(
            { googleSub: info.sub },
            {
              $set: {
                email: info.email,
                name: info.name ?? "",
                avatar: info.picture ?? "",
                updatedAt: now,
              },
              $setOnInsert: { googleSub: info.sub, createdAt: now },
            },
            { upsert: true },
          );
          const user = await users.findOne({ googleSub: info.sub });
          if (!user) return new Response("User upsert failed", { status: 500 });

          // Initialize empty profile if missing
          const profiles = db.collection("profiles");
          await profiles.updateOne(
            { userId: user._id.toString() },
            { $setOnInsert: { userId: user._id.toString(), ...emptyProfile(), createdAt: now } },
            { upsert: true },
          );

          const sessionUser: SessionUser = {
            id: user._id.toString(),
            email: user.email,
            name: user.name ?? "",
            avatar: user.avatar ?? "",
          };
          await session.update({ user: sessionUser });
        } catch (err) {
          console.error("Mongo error during sign-in:", err);
          const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
          return new Response(
            `Database error during sign-in.\n${msg}`,
            { status: 500, headers: { "Content-Type": "text/plain" } },
          );
        }

        return new Response(null, { status: 302, headers: { Location: `${url.origin}/profile` } });
      },
    },
  },
});
