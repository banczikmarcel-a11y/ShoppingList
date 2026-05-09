import { CalendarCheck2, CalendarDays, Package2, User2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { getCategoryColorClasses } from "@/lib/shopping/category-colors";
import type { ShoppingItemWithRelations } from "@/lib/repositories/shopping-items-repository";

import { CompleteButton } from "./complete-button";

type ShoppingItemCardProps = {
  item: ShoppingItemWithRelations;
  mode?: "active" | "history";
  isCompleting?: boolean;
  onComplete?: (itemId: string) => void | Promise<void>;
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("sk-SK", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
}

function formatDateTime(date: string) {
  return new Intl.DateTimeFormat("sk-SK", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function ShoppingItemCard({
  item,
  mode = "active",
  isCompleting = false,
  onComplete,
}: ShoppingItemCardProps) {
  const authorName =
    item.author?.display_name ?? item.author?.email ?? "Neznamy autor";
  const boughtByName =
    item.bought_by?.display_name ?? item.bought_by?.email ?? "Neznamy nakupca";
  const boughtDate = item.bought_at ?? item.completed_at ?? item.purchased_at;
  const isHistory = mode === "history";

  return (
    <Card
      className={cn(
        "border-0 bg-card/96 shadow-[0_18px_50px_rgba(32,52,44,0.09)] transition-all duration-300",
        isCompleting && "scale-[0.98] opacity-60",
        isHistory && "bg-card/80 opacity-95",
      )}
    >
      <CardContent className="space-y-4 px-4 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium",
                  getCategoryColorClasses(item.category?.color_token),
                )}
                variant="outline"
              >
                {item.category?.name ?? "Bez kategorie"}
              </Badge>
              <Badge variant="secondary" className="rounded-full px-3 py-1">
                {item.quantity} {item.unit?.name ?? ""}
              </Badge>
              {isHistory ? (
                <Badge className="rounded-full bg-emerald-600 px-3 py-1 text-white hover:bg-emerald-600">
                  Kupene
                </Badge>
              ) : null}
            </div>
            <h2 className="text-lg font-semibold leading-tight">{item.name}</h2>
          </div>

          {!isHistory ? (
            <CompleteButton
              itemId={item.id}
              isPending={isCompleting}
              onComplete={onComplete}
            />
          ) : null}
        </div>

        <div className="grid gap-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Package2 className="size-4" />
            <span>
              Mnozstvo: {item.quantity} {item.unit?.name ?? ""}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <User2 className="size-4" />
            <span>Autor: {authorName}</span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4" />
            <span>Vytvorene: {formatDate(item.created_at)}</span>
          </div>
          {isHistory && boughtDate ? (
            <>
              <div className="flex items-center gap-2">
                <CalendarCheck2 className="size-4" />
                <span>Kupene: {formatDateTime(boughtDate)}</span>
              </div>
              <div className="flex items-center gap-2">
                <User2 className="size-4" />
                <span>Kupil: {boughtByName}</span>
              </div>
            </>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
