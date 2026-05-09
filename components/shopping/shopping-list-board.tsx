"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import type { ShoppingItemWithRelations } from "@/lib/repositories/shopping-items-repository";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

import { ShoppingItemCard } from "./shopping-item-card";

type ShoppingListBoardProps = {
  initialActiveItems: ShoppingItemWithRelations[];
  initialBoughtItems: ShoppingItemWithRelations[];
  currentUser: {
    userId: string;
    email: string;
    displayName: string | null;
  };
};

function createOptimisticBoughtItem(
  item: ShoppingItemWithRelations,
  currentUser: ShoppingListBoardProps["currentUser"],
) {
  const timestamp = new Date().toISOString();

  return {
    ...item,
    is_completed: true,
    completed_at: timestamp,
    bought_at: timestamp,
    purchased_at: timestamp,
    bought_by_user_id: currentUser.userId,
    bought_by: {
      id: currentUser.userId,
      email: currentUser.email,
      display_name: currentUser.displayName,
    },
  };
}

export function ShoppingListBoard({
  initialActiveItems,
  initialBoughtItems,
  currentUser,
}: ShoppingListBoardProps) {
  const router = useRouter();
  const [activeItems, setActiveItems] = useState(initialActiveItems);
  const [boughtItems, setBoughtItems] = useState(initialBoughtItems);
  const [pendingIds, setPendingIds] = useState<string[]>([]);

  const activeCount = activeItems.length;
  const boughtCount = boughtItems.length;

  const sortedBoughtItems = useMemo(
    () =>
      [...boughtItems].sort((left, right) => {
        const leftDate = left.bought_at ?? left.completed_at ?? left.updated_at;
        const rightDate = right.bought_at ?? right.completed_at ?? right.updated_at;

        return new Date(rightDate).getTime() - new Date(leftDate).getTime();
      }),
    [boughtItems],
  );

  async function handleComplete(itemId: string) {
    const item = activeItems.find((entry) => entry.id === itemId);

    if (!item || pendingIds.includes(itemId)) {
      return;
    }

    const optimisticBoughtItem = createOptimisticBoughtItem(item, currentUser);
    const previousActiveItems = activeItems;
    const previousBoughtItems = boughtItems;

    setPendingIds((current) => [...current, itemId]);
    setActiveItems((current) => current.filter((entry) => entry.id !== itemId));
    setBoughtItems((current) => [optimisticBoughtItem, ...current]);

    try {
      const response = await fetch(`/api/shopping-items/${itemId}/complete`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Oznacenie polozky ako kupene sa nepodarilo.");
      }

      toast.success("Polozka bola presunuta do historie.");
      router.refresh();
    } catch {
      toast.error("Oznacenie polozky ako kupene sa nepodarilo.");
      setActiveItems(previousActiveItems);
      setBoughtItems(previousBoughtItems);
    } finally {
      setPendingIds((current) => current.filter((entry) => entry !== itemId));
    }
  }

  return (
    <>
      <section id="list" className="scroll-mt-28 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Na kupenie</h2>
            <p className="text-sm text-muted-foreground">
              Aktivne polozky zoradene od najnovsich.
            </p>
          </div>
          <Badge variant="secondary" className="rounded-full px-3 py-1">
            {activeCount} aktivnych
          </Badge>
        </div>

        {activeCount ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {activeItems.map((item) => (
              <ShoppingItemCard
                key={item.id}
                item={item}
                isCompleting={pendingIds.includes(item.id)}
                onComplete={handleComplete}
              />
            ))}
          </div>
        ) : (
          <Card className="border-0 bg-card/88">
            <CardContent className="px-4 py-8 text-center">
              <p className="text-lg font-medium">Vsetko je nakupene.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Aktivne polozky sa po oznaceni presunu do historie nizsie.
              </p>
            </CardContent>
          </Card>
        )}
      </section>

      <section id="history" className="scroll-mt-28 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Historia</h2>
            <p className="text-sm text-muted-foreground">
              Nedavno kupene polozky s casom a pouzivatelom.
            </p>
          </div>
          <Badge variant="secondary" className="rounded-full px-3 py-1">
            {boughtCount} kupenych
          </Badge>
        </div>

        {boughtCount ? (
          <div className="grid gap-3 lg:grid-cols-2">
            {sortedBoughtItems.map((item) => (
              <ShoppingItemCard key={item.id} item={item} mode="history" />
            ))}
          </div>
        ) : (
          <Card className="border-0 bg-card/88">
            <CardContent className="px-4 py-8 text-center">
              <p className="text-lg font-medium">Historia je zatial prazdna.</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Po prvom nakupe sa polozky zobrazia aj s tym, kto ich kupil.
              </p>
            </CardContent>
          </Card>
        )}
      </section>
    </>
  );
}
