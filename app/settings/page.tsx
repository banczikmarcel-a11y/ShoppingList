import { Bell, ShieldCheck, Smartphone } from "lucide-react";
import Link from "next/link";

import { getCurrentAppUser } from "@/lib/auth/guards";
import { LogoutButton } from "@/components/auth/logout-button";
import { AppShell } from "@/components/layout/app-shell";
import { EmailNotificationsToggle } from "@/components/settings/email-notifications-toggle";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function SettingsPage() {
  const { session, appUser } = await getCurrentAppUser();
  const isAdmin = appUser.is_admin;

  return (
    <AppShell currentUser={session.user}>
      <section className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <Card className="border-0 bg-[linear-gradient(135deg,rgba(17,24,39,0.96),rgba(42,102,79,0.96))] text-white shadow-[0_24px_80px_rgba(17,24,39,0.28)]">
          <CardHeader className="gap-4">
            <div className="space-y-3">
              <CardTitle className="max-w-lg text-3xl font-semibold leading-tight sm:text-5xl">
                Nastavenia pre pohodlne mobilne pouzivanie.
              </CardTitle>
              <CardDescription className="max-w-xl text-sm leading-6 text-white/80 sm:text-base">
                Tato sekcia je pripravena na dalsie fazy, ako su preferencie,
                upozornenia alebo sprava uctu.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
              <Smartphone className="size-5 text-white/90" />
              <p className="mt-3 text-sm font-medium">Mobilna navigacia</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
              <ShieldCheck className="size-5 text-white/90" />
              <p className="mt-3 text-sm font-medium">Bezpecna session</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/8 p-4">
              <Bell className="size-5 text-white/90" />
              <p className="mt-3 text-sm font-medium">Priprava na notifikacie</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-card/92 shadow-[0_20px_60px_rgba(32,52,44,0.10)] backdrop-blur">
          <CardHeader>
            <CardTitle>Profil</CardTitle>
            <CardDescription>
              Prihlaseny pouzivatel a zakladne ovladanie aplikacie.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-border/70 bg-background/80 p-4">
              <p className="text-sm text-muted-foreground">Prihlaseny ako</p>
              <p className="mt-1 text-base font-medium">
                {session.user.displayName ?? session.user.email}
              </p>
            </div>
            <EmailNotificationsToggle initialValue={appUser.notify_by_email} />
            {isAdmin ? (
              <Link href="/admin" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto">Otvorit admin cast</Button>
              </Link>
            ) : null}
            <LogoutButton />
          </CardContent>
        </Card>
      </section>
    </AppShell>
  );
}
