import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getMe } from "@/lib/profile.functions";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Resumely" },
      { name: "description", content: "Sign in with Google to manage your profile and build tailored resumes." },
    ],
  }),
  beforeLoad: async () => {
    const user = await getMe();
    if (user) throw redirect({ to: "/profile" });
  },
  component: AuthPage,
});

function AuthPage() {
  const [loading, setLoading] = useState(false);
  // Avoid hydration mismatch for any future client-only bits
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Welcome to Resumely</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to save your profile and generate JD-tailored resumes from your real
          experience.
        </p>
        <Button
          size="lg"
          className="mt-8 w-full"
          disabled={loading || !mounted}
          onClick={() => {
            setLoading(true);
            window.location.href = "/api/public/auth/google/start";
          }}
        >
          <GoogleIcon className="mr-2 h-4 w-4" />
          Continue with Google
        </Button>
        <p className="mt-6 text-xs text-muted-foreground">
          We only store your name, email, and the profile content you enter.
        </p>
      </main>
    </div>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16.1 19 13 24 13c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2c-.4.4 6.6-4.8 6.6-14.8 0-1.3-.1-2.3-.4-3.5z"/>
    </svg>
  );
}
