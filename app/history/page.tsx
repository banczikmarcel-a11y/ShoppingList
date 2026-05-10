import { requireAuth } from "@/lib/auth/guards";
import { listBoughtShoppingItems } from "@/lib/repositories";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/app-shell";
import { ShoppingItemCard } from "@/components/shopping/shopping-item-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function HistoryPage() {
  const session = await requireAuth();
  const client = getSupabaseAdminClient();
  const boughtItems = (await listBoughtShoppingItems(client)) ?? [];

  return (
    <AppShell currentUser={session.user}>
      <section className="space-y-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">História nákupov</h1>
          <p className="text-sm text-muted-foreground">
            Zoznam nakúpených položiek s časom a používateľom.
          </p>
        </div>

        {boughtItems.length ? (
          <div className="grid gap-3">
            {boughtItems.map((item) => (
              <ShoppingItemCard key={item.id} item={item} mode="history" />
            ))}
          </div>
        ) : (
          <Card className="border-0 bg-card/88">
            <CardHeader>
              <CardTitle>História je zatiaľ prázdna.</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Po prvom nákupe sa položky zobrazia aj s informáciou, kto ich kúpil.
            </CardContent>
          </Card>
        )}
      </section>
    </AppShell>
  );
}
