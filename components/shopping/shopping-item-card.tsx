import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getCategoryColorClasses } from "@/lib/shopping/category-colors";
import { cn } from "@/lib/utils";
import type { ShoppingItemWithRelations } from "@/lib/repositories/shopping-items-repository";
import { CompleteButton } from "@/components/shopping/complete-button";

type ShoppingItemCardProps = {
  item: ShoppingItemWithRelations;
  mode?: "active" | "history";
  isCompleting?: boolean;
  onComplete?: (itemId: string) => void | Promise<void>;
};

function formatDateTime(date: string) {
  return new Intl.DateTimeFormat("sk-SK", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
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
    item.author?.display_name ?? item.author?.email ?? "Neznámy autor";
  const boughtByName =
    item.bought_by?.display_name ?? item.bought_by?.email ?? "Neznámy nákupca";
  const boughtDate = item.bought_at ?? item.completed_at ?? item.purchased_at;
  const isHistory = mode === "history";
  const quantityLabel = `${item.quantity} ${item.unit?.name ?? "ks"}`;
  const statusLabel = isHistory ? "Kúpené" : "Čaká";
  const createdLabel = `Vytvoril ${authorName} - ${formatDateTime(item.created_at)}`;

  return (
    <Card
      className={cn(
        "border-0 bg-card/96 shadow-[0_18px_50px_rgba(32,52,44,0.09)] transition-all duration-300",
        isCompleting && "scale-[0.99] opacity-70",
        isHistory && "bg-card/80 opacity-95",
      )}
    >
      <CardContent className="px-3 py-2.5 sm:px-4 sm:py-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] font-semibold leading-tight">
              <span>{item.name}</span>
              <span className="text-muted-foreground">-</span>
              <span className="text-muted-foreground">{quantityLabel}</span>
              <span className="text-muted-foreground">-</span>
              <Badge
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                  isHistory
                    ? "bg-emerald-600 text-white hover:bg-emerald-600"
                    : "bg-amber-400 text-amber-950 hover:bg-amber-400",
                )}
              >
                {statusLabel}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <Badge
                variant="outline"
                className={cn(
                  "rounded-full border px-2.5 py-0.5",
                  getCategoryColorClasses(item.category?.color_token),
                )}
              >
                {item.category?.name ?? "Bez kategórie"}
              </Badge>
              <span>{createdLabel}</span>
              {isHistory && boughtDate ? (
                <span>
                  | Kúpil {boughtByName} - {formatDateTime(boughtDate)}
                </span>
              ) : null}
            </div>
          </div>

          {!isHistory ? (
            <div className="shrink-0 pt-0.5">
              <CompleteButton
                itemId={item.id}
                isPending={isCompleting}
                onComplete={onComplete}
              />
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
