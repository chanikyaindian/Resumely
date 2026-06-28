import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, Menu, X } from "lucide-react";
import { getMe } from "@/lib/profile.functions";
import type { SessionUser } from "@/lib/types-profile";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const fetchMe = useServerFn(getMe);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetchMe().then(setUser).catch(() => setUser(null));
  }, [fetchMe]);

  const linkCls =
    "rounded-md px-3 py-1.5 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground";

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <>
      <Link to="/" className={linkCls} activeProps={{ className: "text-foreground" }} activeOptions={{ exact: true }} onClick={onClick}>
        Home
      </Link>
      <Link to="/analyze" className={linkCls} activeProps={{ className: "text-foreground" }} onClick={onClick}>
        Analyzer
      </Link>
      {user && (
        <>
          <Link to="/builder" className={linkCls} activeProps={{ className: "text-foreground" }} onClick={onClick}>
            Builder
          </Link>
          <Link to="/profile" className={linkCls} activeProps={{ className: "text-foreground" }} onClick={onClick}>
            Profile
          </Link>
        </>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-foreground text-background">
            <span className="font-display text-base leading-none">R</span>
          </span>
          <span>Resumely</span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          <NavLinks />
          {user ? (
            <div className="ml-2 flex items-center gap-2">
              {user.avatar && <img src={user.avatar} alt="" className="h-7 w-7 rounded-full" />}
              <a
                href="/api/public/auth/logout"
                className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </a>
            </div>
          ) : (
            <Link to="/auth" className="ml-2">
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">Sign in</Button>
            </Link>
          )}
        </nav>

        <button
          className="rounded-md p-2 sm:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div className={cn("border-t border-border sm:hidden", open ? "block" : "hidden")}>
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3">
          <NavLinks onClick={() => setOpen(false)} />
          {user ? (
            <a href="/api/public/auth/logout" className={linkCls}>Sign out</a>
          ) : (
            <Link to="/auth" onClick={() => setOpen(false)}>
              <Button size="sm" className="mt-2 w-full bg-primary text-primary-foreground">Sign in</Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
