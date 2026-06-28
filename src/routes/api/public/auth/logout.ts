import { createFileRoute } from "@tanstack/react-router";
import { useSession } from "@tanstack/react-start/server";
import { sessionConfig, type SessionData } from "@/lib/session.server";

export const Route = createFileRoute("/api/public/auth/logout")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const session = await useSession<SessionData>(sessionConfig());
        await session.clear();
        const url = new URL(request.url);
        return new Response(null, { status: 302, headers: { Location: `${url.origin}/` } });
      },
    },
  },
});
