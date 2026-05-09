import { FolderCog, Palette, Ruler, Users } from "lucide-react";

import { requireAdmin } from "@/lib/auth/guards";
import {
  listAppUsers,
  listItemCategories,
  listItemUnits,
} from "@/lib/repositories";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { AdminPanel } from "@/components/admin/admin-panel";
import { LogoutButton } from "@/components/auth/logout-button";
import { AppShell } from "@/components/layout/app-shell";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function AdminPage() {
  const { session } = await requireAdmin();
  const client = getSupabaseAdminClient();
  const [categories, units, users] = await Promise.all([
    listItemCategories(client),
    listItemUnits(client),
    listAppUsers(client),
  ]);

  return (
    <AppShell>
      <section className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <Card className="border-0 bg-[linear-gradient(135deg,rgba(17,24,39,0.96),rgba(120,53,15,0.96))] text-white shadow-[0_24px_80px_rgba(17,24,39,0.28)]">
          <CardHeader className="gap-4">
            <div className="space-y-3">
              <CardTitle className="max-w-lg text-3xl font-semibold leading-tight sm:text-5xl">
                Zakladna administracia ciselnikov a pouzivatelov.
              </CardTitle>
              <CardDescription className="max-w-xl text-sm leading-6 text-white/80 sm:text-base">
                Admin cast sluzi na spravu kategorii, farieb, jednotiek a aktivacie
                pouzivatelov.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
              <FolderCog className="size-5 text-white/90" />
              <p className="mt-3 text-sm font-medium">{categories?.length ?? 0} kategorii</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
              <Ruler className="size-5 text-white/90" />
              <p className="mt-3 text-sm font-medium">{units?.length ?? 0} jednotiek</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
              <Users className="size-5 text-white/90" />
              <p className="mt-3 text-sm font-medium">{users?.length ?? 0} pouzivatelov</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
              <Palette className="size-5 text-white/90" />
              <p className="mt-3 text-sm font-medium">Sprava fareb kategorii</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-card/92 shadow-[0_20px_60px_rgba(32,52,44,0.10)] backdrop-blur">
          <CardHeader>
            <CardTitle>Admin pristup</CardTitle>
            <CardDescription>
              Prihlaseny admin: {session.user.displayName ?? session.user.email}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-border/70 bg-background/80 p-4 text-sm text-muted-foreground">
              Zmeny sa ukladaju priamo do databazy a po ulozeni sa okamzite prejavia v aplikacii.
            </div>
            <LogoutButton />
          </CardContent>
        </Card>
      </section>

      <AdminPanel
        categories={categories ?? []}
        units={units ?? []}
        users={users ?? []}
      />
    </AppShell>
  );
}
