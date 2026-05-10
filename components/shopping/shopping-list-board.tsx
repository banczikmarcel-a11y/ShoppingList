"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Settings2, History } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import type { ShoppingItemWithRelations } from "@/lib/repositories/shopping-items-repository";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { ShoppingItemCard } from "./shopping-item-card";

type ShoppingListBoardProps = {
  initialActiveItems: ShoppingItemWithRelations[];
};

export function ShoppingListBoard({
  initialActiveItems,
}: ShoppingListBoardProps) {
  const router = useRouter();
  const [activeItems, setActiveItems] = useState(initialActiveItems);
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [pendingIds, setPendingIds] = useState<string[]>([]);

  const activeCount = activeItems.length;

  useEffect(() => {
    setActiveItems(initialActiveItems);
  }, [initialActiveItems]);

  const availableCategories = useMemo(() => {
    const uniqueCategories = new Map<string, { id: string; name: string }>();

    for (const item of activeItems) {
      if (item.category?.id && item.category?.name) {
        uniqueCategories.set(item.category.id, {
          id: item.category.id,
          name: item.category.name,
        });
      }
    }

    return [...uniqueCategories.values()].sort((left, right) =>
      left.name.localeCompare(right.name, "sk"),
    );
  }, [activeItems]);

  useEffect(() => {
    if (
      selectedCategoryId !== "all" &&
      !availableCategories.some((category) => category.id === selectedCategoryId)
    ) {
      setSelectedCategoryId("all");
    }
  }, [availableCategories, selectedCategoryId]);

  const filteredActiveItems = useMemo(() => {
    if (selectedCategoryId === "all") {
      return activeItems;
    }

    return activeItems.filter((item) => item.category?.id === selectedCategoryId);
  }, [activeItems, selectedCategoryId]);

  async function handleComplete(itemId: string) {
    const item = activeItems.find((entry) => entry.id === itemId);

    if (!item || pendingIds.includes(itemId)) {
      return;
    }

    const previousActiveItems = activeItems;

    setPendingIds((current) => [...current, itemId]);
    setActiveItems((current) => current.filter((entry) => entry.id !== itemId));

    try {
      const response = await fetch(`/api/shopping-items/${itemId}/complete`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Označenie položky ako kúpené sa nepodarilo.");
      }

      toast.success("Položka bola presunutá do histórie.");
      router.refresh();
    } catch {
      toast.error("Označenie položky ako kúpené sa nepodarilo.");
      setActiveItems(previousActiveItems);
    } finally {
      setPendingIds((current) => current.filter((entry) => entry !== itemId));
    }
  }

  return (
    <>
      <section id="list" className="scroll-mt-28 space-y-3">
        <div className="flex flex-wrap items-center gap-3 rounded-[24px] border border-border/70 bg-card/88 p-4">
          <h2 className="text-xl font-semibold tracking-tight">Zoznam - čo kúpiť</h2>
          {availableCategories.length ? (
            <select
              value={selectedCategoryId}
              onChange={(event) => setSelectedCategoryId(event.target.value)}
              className="h-11 min-w-52 rounded-2xl border border-input bg-background px-4 text-sm outline-none"
            >
              <option value="all">Všetky kategórie</option>
              {availableCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          ) : null}
          <Badge variant="secondary" className="rounded-full px-3 py-1">
            {activeCount} aktívnych
          </Badge>
        </div>

        {filteredActiveItems.length ? (
          <div className="grid gap-3">
            {filteredActiveItems.map((item) => (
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
              <p className="text-lg font-medium">
                {activeCount ? "Vybraná kategória je zatiaľ prázdna." : "Všetko je nakúpené."}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Aktívne položky sa zobrazia hneď po pridaní novej položky.
              </p>
            </CardContent>
          </Card>
        )}
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Card className="border-0 bg-card/92 shadow-[0_16px_40px_rgba(32,52,44,0.08)]">
          <CardContent className="flex items-center justify-between gap-3 px-4 py-4">
            <div>
              <p className="text-base font-semibold">História</p>
              <p className="text-sm text-muted-foreground">
                Preklik na nakúpené položky.
              </p>
            </div>
            <Link href="/history">
              <Button className="rounded-2xl" size="lg">
                <History className="size-4" />
                Otvoriť
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="border-0 bg-card/92 shadow-[0_16px_40px_rgba(32,52,44,0.08)]">
          <CardContent className="flex items-center justify-between gap-3 px-4 py-4">
            <div>
              <p className="text-base font-semibold">Nastavenia</p>
              <p className="text-sm text-muted-foreground">
                Kategórie, Jednotky, Používatelia
              </p>
            </div>
            <Link href="/admin">
              <Button
                className="rounded-2xl"
                size="lg"
                variant="outline"
              >
                <Settings2 className="size-4" />
                Otvoriť
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
