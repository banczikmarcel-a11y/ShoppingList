import Link from "next/link";

import { requireAdmin } from "@/lib/auth/guards";
import {
  listAppUsers,
  listItemCategories,
  listItemUnits,
} from "@/lib/repositories";
import { getSupabaseAdminClient } from "@/lib/supabase/server";
import { AdminPanel } from "@/components/admin/admin-panel";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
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
    <AppShell currentUser={session.user}>
      <section className="grid gap-3 md:grid-cols-3">
        <Link href="/">
          <Button className="w-full rounded-2xl" size="lg" variant="outline">
            Navrat na hlavnu stranku
          </Button>
        </Link>
        <Link href="#categories">
          <Button className="w-full rounded-2xl" size="lg">
            Kategorie
          </Button>
        </Link>
        <Link href="#units">
          <Button className="w-full rounded-2xl" size="lg" variant="outline">
            Jednotky
          </Button>
        </Link>
      </section>

      <Card className="border-0 bg-card/92 shadow-[0_20px_60px_rgba(32,52,44,0.10)] backdrop-blur">
        <CardHeader>
          <CardTitle>Admin pristup</CardTitle>
          <CardDescription>
            Prihlaseny admin: {session.user.displayName ?? session.user.email}
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Zmeny sa ukladaju priamo do databazy a po ulozeni sa okamzite prejavia v aplikacii.
        </CardContent>
      </Card>

      <AdminPanel
        categories={categories ?? []}
        units={units ?? []}
        users={users ?? []}
      />
    </AppShell>
  );
}
