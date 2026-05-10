import { redirectIfAuthenticated } from "@/lib/auth/guards";
import { LoginForm } from "@/components/auth/login-form";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isServerSupabaseConfigured } from "@/lib/supabase/server";

export default async function LoginPage() {
  await redirectIfAuthenticated();
  const isPublicConfigReady = isSupabaseConfigured();
  const isServerConfigReady = isServerSupabaseConfigured();
  const isSetupReady = isPublicConfigReady && isServerConfigReady;

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-5xl gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-0 bg-[linear-gradient(135deg,rgba(42,102,79,0.98),rgba(17,24,39,0.98))] text-white shadow-[0_24px_80px_rgba(17,24,39,0.28)]">
          <CardHeader className="gap-4">
            <Badge className="w-fit rounded-full bg-white/14 px-3 py-1 text-white hover:bg-white/14">
              ShoppingList
            </Badge>
            <div className="space-y-3">
              <CardTitle className="max-w-sm text-3xl leading-tight sm:text-5xl">
                Jednoduche prihlasenie cez e-mail.
              </CardTitle>
              <CardDescription className="max-w-md text-sm leading-6 text-white/80 sm:text-base">
                Zadajte e-mail, system overi existenciu v `app_users` a po uspesnej
                kontrole vytvori session pre chranene casti aplikacie.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/8 px-4 py-3">
              <p className="text-sm font-medium">Kontrola aktivneho pouzivatela</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/8 px-4 py-3">
              <p className="text-sm font-medium">Session cookie + localStorage</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/8 px-4 py-3">
              <p className="text-sm font-medium">Ochrana rout cez middleware</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/8 px-4 py-3">
              <p className="text-sm font-medium">Pripravene na dalsie obrazovky</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-card/92 shadow-[0_20px_60px_rgba(32,52,44,0.10)] backdrop-blur">
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>
              Prihlasenie je povolene len pre existujuceho a aktivneho pouzivatela.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isSetupReady ? (
              <LoginForm />
            ) : (
              <div className="space-y-4 rounded-[28px] border border-amber-500/30 bg-amber-500/10 p-5 text-sm">
                <Badge
                  variant="outline"
                  className="rounded-full border-amber-500/40 bg-amber-500/10 text-amber-900"
                >
                  Setup required
                </Badge>
                <div className="space-y-2 text-foreground">
                  <p className="font-medium">
                    Aplikacia este nema doplnene realne Supabase pristupy.
                  </p>
                  <p className="text-muted-foreground">
                    Upravte <code>.env.local</code> a nastavte realne hodnoty pre
                    <code> NEXT_PUBLIC_SUPABASE_URL</code>,
                    <code> NEXT_PUBLIC_SUPABASE_ANON_KEY</code>,
                    <code> SUPABASE_SERVICE_ROLE_KEY</code> a
                    <code> AUTH_SESSION_SECRET</code>.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
