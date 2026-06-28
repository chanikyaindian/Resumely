import { useSession } from "@tanstack/react-start/server";
import type { SessionUser } from "./types-profile";

export type SessionData = {
  user?: SessionUser;
};

export function sessionConfig() {
  const password = process.env.AUTH_SESSION_SECRET;
  if (!password || password.length < 32) {
    throw new Error("AUTH_SESSION_SECRET must be set and at least 32 chars");
  }
  // In dev (http://localhost) browsers reject Secure cookies, which breaks the
  // OAuth state round-trip. Relax `secure` unless we're running in production.
  const isProd = process.env.NODE_ENV === "production";
  return {
    password,
    name: "resumely_session",
    maxAge: 60 * 60 * 24 * 30,
    cookie: {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax" as const,
      path: "/",
    },
  };
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await useSession<SessionData>(sessionConfig());
  return session.data?.user ?? null;
}
