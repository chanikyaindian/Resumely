import { createFileRoute } from "@tanstack/react-router";
import { useSession } from "@tanstack/react-start/server";
import { sessionConfig, type SessionData } from "@/lib/session.server";

function getRedirectUri(request: Request) {
  const url = new URL(request.url);
  return `${url.origin}/api/public/auth/google/callback`;
}

export const Route = createFileRoute("/api/public/auth/google/start")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
        if (!clientId) return new Response("Google OAuth not configured", { status: 500 });

        const state = crypto.randomUUID();
        const session = await useSession<SessionData & { oauthState?: string }>(sessionConfig());
        await session.update({ ...session.data, oauthState: state });

        const params = new URLSearchParams({
          client_id: clientId,
          redirect_uri: getRedirectUri(request),
          response_type: "code",
          scope: "openid email profile",
          access_type: "online",
          prompt: "select_account",
          state,
        });
        return new Response(null, {
          status: 302,
          headers: { Location: `https://accounts.google.com/o/oauth2/v2/auth?${params}` },
        });
      },
    },
  },
});
