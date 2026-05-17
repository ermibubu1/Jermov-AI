"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, LinkButton } from "./ui";

interface UserInfo {
  id: string;
  name: string;
  email: string;
  plan: string;
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(() => setUser(null));
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold">
            AI
          </span>
          <span className="hidden sm:inline">Interview Coach</span>
        </Link>
        <nav className="flex items-center gap-2 sm:gap-4">
          <Link
            href="/pricing"
            className="hidden text-sm text-slate-400 hover:text-white sm:inline"
          >
            Pricing
          </Link>
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="text-sm text-slate-400 hover:text-white"
              >
                Dashboard
              </Link>
              <LinkButton href="/setup" className="!px-4 !py-2 text-xs sm:text-sm">
                New interview
              </LinkButton>
              <Button variant="ghost" onClick={logout} className="!px-3 !py-2 text-xs">
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm text-slate-400 hover:text-white"
              >
                Sign in
              </Link>
              <LinkButton href="/register">Get started</LinkButton>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
