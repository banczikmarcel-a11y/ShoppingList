import { requireAuth } from "@/lib/auth/guards";
import { AppShell } from "@/components/layout/app-shell";
import { QuickAddForm } from "@/components/shopping/quick-add-form";
import { ShoppingListBoard } from "@/components/shopping/shopping-list-board";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  listActiveShoppingItems,
  listBoughtShoppingItems,
  listItemCategories,
  listItemUnits,
} from "@/lib/repositories";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

export default async function Home() {
  const session = await requireAuth();
  const client = getSupabaseAdminClient();

  const [activeItems, boughtItems, categories, units] = await Promise.all([
    listActiveShoppingItems(client),
    listBoughtShoppingItems(client),
    listItemCategories(client),
    listItemUnits(client),
  ]);

  const activeCategories = (categories ?? [])
    .filter((category) => category.is_active)
    .sort((left, right) => left.name.localeCompare(right.name, "sk"));
  const activeUnits = (units ?? [])
    .filter((unit) => unit.is_active)
    .sort((left, right) => left.name.localeCompare(right.name, "sk"));
  const itemSuggestions = [...(activeItems ?? []), ...(boughtItems ?? [])]
    .filter((item) => item.category_id && item.unit_id)
    .reduce<Array<{ name: string; categoryId: string; unitId: string }>>((acc, item) => {
      if (
        acc.some(
          (entry) => entry.name.toLowerCase() === item.name.trim().toLowerCase(),
        )
      ) {
        return acc;
      }

      acc.push({
        name: item.name,
        categoryId: item.category_id,
        unitId: item.unit_id,
      });

      return acc;
    }, [])
    .sort((left, right) => left.name.localeCompare(right.name, "sk"));

  return (
    <AppShell currentUser={session.user}>
      <Card
        id="add"
        className="scroll-mt-28 border-0 bg-card/92 shadow-[0_20px_60px_rgba(32,52,44,0.10)] backdrop-blur"
      >
        <CardHeader>
          <div>
            <CardTitle>Rýchle pridanie</CardTitle>
            <CardDescription>
              Nová položka sa po uložení hneď zobrazí v zozname čo kúpiť.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <QuickAddForm
            categories={activeCategories}
            units={activeUnits}
            itemSuggestions={itemSuggestions}
          />
        </CardContent>
      </Card>

      <ShoppingListBoard
        initialActiveItems={activeItems}
      />
    </AppShell>
  );
}
