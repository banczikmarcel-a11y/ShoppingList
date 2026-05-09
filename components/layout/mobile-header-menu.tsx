"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Menu, Settings2, Shield, ShoppingBasket } from "lucide-react";

import { LogoutButton } from "@/components/auth/logout-button";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type MobileHeaderMenuProps = {
  isAdmin?: boolean;
};

const navItems = [
  { href: "/", label: "Shopping List", icon: ShoppingBasket },
  { href: "/settings", label: "Nastavenia", icon: Settings2 },
];

export function MobileHeaderMenu({ isAdmin = false }: MobileHeaderMenuProps) {
  const pathname = usePathname();

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="rounded-full md:hidden"
            aria-label="Otvorit menu"
          />
        }
      >
        <Menu className="size-4" />
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[min(88vw,22rem)] border-l border-border/60 bg-background/96 p-0"
      >
        <SheetHeader className="border-b border-border/60 bg-muted/30">
          <SheetTitle>Rychle menu</SheetTitle>
          <SheetDescription>
            Navigacia a akcie optimalizovane pre mobilne ovladanie.
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-3 p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition-all",
                  isActive
                    ? "border-primary/20 bg-primary text-primary-foreground shadow-[0_12px_24px_rgba(42,102,79,0.16)]"
                    : "border-border/60 bg-card/70 text-foreground hover:bg-muted/70",
                )}
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {isAdmin ? (
            <Link
              href="/admin"
              className={cn(
                "flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm transition-all",
                pathname === "/admin"
                  ? "border-amber-300/40 bg-amber-500 text-white shadow-[0_12px_24px_rgba(180,83,9,0.22)]"
                  : "border-border/60 bg-card/70 text-foreground hover:bg-muted/70",
              )}
            >
              <Shield className="size-4" />
              <span>Admin cast</span>
            </Link>
          ) : null}

          <div className="mt-auto rounded-3xl border border-border/60 bg-card/80 p-4">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <LayoutDashboard className="size-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Rychle akcie</p>
                <p className="text-xs text-muted-foreground">
                  Ucet, navigacia a bezpecne odhlasenie.
                </p>
              </div>
            </div>
            <LogoutButton className="w-full justify-center rounded-2xl" />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
