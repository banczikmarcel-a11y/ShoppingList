import type { ReactNode } from "react";
import Link from "next/link";

import { LogoutButton } from "@/components/auth/logout-button";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";

type AppShellProps = {
  currentUser: {
    email: string;
    displayName: string | null;
  };
  children: ReactNode;
};

function formatUserLabel(displayName: string | null, email: string) {
  return displayName ?? email;
}

export async function AppShell({ currentUser, children }: AppShellProps) {
  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 pb-28 pt-4 sm:px-6 sm:pb-10 lg:px-8">
        <header className="sticky top-0 z-20 -mx-2 mb-6 rounded-[28px] border border-white/40 bg-background/80 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:mb-8 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <Link
                href="/"
                className="font-mono text-xs uppercase tracking-[0.24em] text-muted-foreground transition-colors hover:text-foreground"
              >
                SHOPPING LIST
              </Link>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <span className="rounded-full border border-border/70 bg-card/80 px-3 py-1 text-sm text-foreground">
                {formatUserLabel(currentUser.displayName, currentUser.email)}
              </span>
              <LogoutButton className="rounded-full" />
            </div>
          </div>
        </header>

        <main className="flex flex-1 flex-col gap-4 sm:gap-6">{children}</main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
