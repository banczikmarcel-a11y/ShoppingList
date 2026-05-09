import { Clock3, Layers3, ShoppingBasket, Users } from "lucide-react";

import { requireAuth } from "@/lib/auth/guards";
import { LogoutButton } from "@/components/auth/logout-button";
import { AppShell } from "@/components/layout/app-shell";
import { QuickAddForm } from "@/components/shopping/quick-add-form";
import { ShoppingListBoard } from "@/components/shopping/shopping-list-board";
import { Badge } from "@/components/ui/badge";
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

function formatUserLabel(displayName: string | null, email: string) {
  return displayName ?? email;
}

export default async function Home() {
  const session = await requireAuth();
  const client = getSupabaseAdminClient();

  const [activeItems, boughtItems, categories, units] = await Promise.all([
    listActiveShoppingItems(client),
    listBoughtShoppingItems(client),
    listItemCategories(client),
    listItemUnits(client),
  ]);

  const activeCategories = (categories ?? []).filter((category) => category.is_active);
  const activeUnits = (units ?? []).filter((unit) => unit.is_active);
  const authorsCount = new Set(
    activeItems.map((item) => item.author?.id).filter(Boolean),
  ).size;

  return (
    <AppShell>
      <section className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <Card className="border-0 bg-[linear-gradient(135deg,rgba(42,102,79,0.96),rgba(17,24,39,0.96))] text-white shadow-[0_24px_80px_rgba(17,24,39,0.28)]">
          <CardHeader className="gap-4">
            <div className="flex items-center justify-between gap-3">
              <Badge className="rounded-full bg-white/14 px-3 py-1 text-white hover:bg-white/14">
                Aktivny zoznam
              </Badge>
              <Badge
                className="rounded-full border-white/20 bg-white/10 px-3 py-1 text-white hover:bg-white/10"
                variant="outline"
              >
                {formatUserLabel(session.user.displayName, session.user.email)}
              </Badge>
            </div>
            <div className="space-y-3">
              <CardTitle className="max-w-lg text-3xl font-semibold leading-tight sm:text-5xl">
                Moderny shopping list optimalizovany pre mobil.
              </CardTitle>
              <CardDescription className="max-w-xl text-sm leading-6 text-white/80 sm:text-base">
                Vidite aktualne polozky na nakup, ich kategoriu, jednotku,
                autora aj datum vytvorenia. Po kliknuti sa polozka plynulo
                presunie do historie nakupov.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
              <div className="flex items-center gap-2 text-white/80">
                <ShoppingBasket className="size-4" />
                <span className="text-sm">Aktivne polozky</span>
              </div>
              <p className="mt-3 text-3xl font-semibold">{activeItems.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
              <div className="flex items-center gap-2 text-white/80">
                <Layers3 className="size-4" />
                <span className="text-sm">Kategorii v obehu</span>
              </div>
              <p className="mt-3 text-3xl font-semibold">
                {
                  new Set(activeItems.map((item) => item.category?.id).filter(Boolean))
                    .size
                }
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
              <div className="flex items-center gap-2 text-white/80">
                <Users className="size-4" />
                <span className="text-sm">Aktivni autori</span>
              </div>
              <p className="mt-3 text-3xl font-semibold">{authorsCount}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
              <div className="flex items-center gap-2 text-white/80">
                <Clock3 className="size-4" />
                <span className="text-sm">Mobilny rytmus</span>
              </div>
              <p className="mt-3 text-sm leading-6 text-white/90">
                Velke plochy, rychle pridanie a minimum krokov.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card
          id="add"
          className="scroll-mt-28 border-0 bg-card/92 shadow-[0_20px_60px_rgba(32,52,44,0.10)] backdrop-blur"
        >
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>Rychle pridanie</CardTitle>
                <CardDescription>
                  Nova polozka je pripravena za par sekund.
                </CardDescription>
              </div>
              <LogoutButton />
            </div>
          </CardHeader>
          <CardContent>
            <QuickAddForm
              categories={activeCategories}
              units={activeUnits}
            />
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <Card size="sm" className="bg-card/88">
          <CardHeader>
            <CardTitle className="text-base">Velke klikatelne plochy</CardTitle>
            <CardDescription>
              Tlacidlo `Kupene` je pohodlne aj na telefone.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card size="sm" className="bg-card/88">
          <CardHeader>
            <CardTitle className="text-base">Farebne kategorie</CardTitle>
            <CardDescription>
              Kazda skupina poloziek ma vlastny vizualny akcent.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card size="sm" className="bg-card/88">
          <CardHeader>
            <CardTitle className="text-base">Shared prehlad</CardTitle>
            <CardDescription>
              Vidite aj autora, datum vytvorenia a historiu nakupov.
            </CardDescription>
          </CardHeader>
        </Card>
      </section>

      <ShoppingListBoard
        initialActiveItems={activeItems}
        initialBoughtItems={boughtItems}
        currentUser={session.user}
      />
    </AppShell>
  );
}
