import type { ReactNode } from "react";

import { isCurrentUserAdmin } from "@/lib/auth/guards";
import { Badge } from "@/components/ui/badge";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { MobileHeaderMenu } from "@/components/layout/mobile-header-menu";

type AppShellProps = {
  children: ReactNode;
};

export async function AppShell({ children }: AppShellProps) {
  const isAdmin = await isCurrentUserAdmin();

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 pb-28 pt-4 sm:px-6 sm:pb-10 lg:px-8">
        <header className="sticky top-0 z-20 -mx-2 mb-6 rounded-[28px] border border-white/40 bg-background/80 px-4 py-3 backdrop-blur-xl sm:mx-0 sm:mb-8 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-muted-foreground">
                ShoppingList
              </p>
              <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
                Nakupny zoznam
              </h1>
            </div>
            <Badge
              variant="secondary"
              className="hidden rounded-full px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] md:inline-flex"
            >
              Next + Supabase
            </Badge>
            <MobileHeaderMenu isAdmin={isAdmin} />
          </div>
        </header>

        <main className="flex flex-1 flex-col gap-4 sm:gap-6">{children}</main>
      </div>
      <MobileBottomNav />
    </div>
  );
}
