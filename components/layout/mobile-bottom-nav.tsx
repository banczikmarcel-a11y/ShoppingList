"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { History, List, PlusCircle, Settings2 } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: typeof List;
  sectionId?: string;
  pathname?: string;
};

const navItems: NavItem[] = [
  {
    href: "/#list",
    label: "Zoznam",
    icon: List,
    sectionId: "list",
    pathname: "/",
  },
  {
    href: "/#add",
    label: "Pridat",
    icon: PlusCircle,
    sectionId: "add",
    pathname: "/",
  },
  {
    href: "/history",
    label: "História",
    icon: History,
    pathname: "/history",
  },
  {
    href: "/settings",
    label: "Nastavenia",
    icon: Settings2,
    pathname: "/settings",
  },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState("list");

  useEffect(() => {
    if (pathname !== "/") {
      return;
    }

    const sectionIds = navItems
      .map((item) => item.sectionId)
      .filter((value): value is string => Boolean(value));

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((value): value is HTMLElement => Boolean(value));

    if (!elements.length) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        threshold: [0.2, 0.45, 0.7],
        rootMargin: "0px 0px -35% 0px",
      },
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [pathname]);

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-white/40 bg-background/92 px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 backdrop-blur-xl md:hidden">
      <div className="mx-auto grid max-w-xl grid-cols-4 gap-2 rounded-[28px] border border-border/70 bg-card/90 p-2 shadow-[0_18px_50px_rgba(24,40,33,0.12)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.pathname === "/settings" || item.pathname === "/history"
              ? pathname === item.pathname
              : pathname === "/" && activeSection === item.sectionId;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl px-2 text-[11px] font-medium transition-all",
                isActive
                  ? "bg-primary text-primary-foreground shadow-[0_10px_30px_rgba(42,102,79,0.28)]"
                  : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
              )}
            >
              <Icon className="size-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
