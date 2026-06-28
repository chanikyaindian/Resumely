import { createMiddleware } from "@tanstack/react-start";
import { getSessionUser } from "./session.server";

export const requireAuth = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const user = await getSessionUser();
    if (!user) throw new Error("Unauthorized");
    return next({ context: { user } });
  },
);
