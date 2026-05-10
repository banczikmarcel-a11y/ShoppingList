## ShoppingList

Next.js a Supabase projekt pre mobile-first nakupny zoznam.

## Lokalny start

Najprv dopln do `.env.local` realne hodnoty pre:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `AUTH_SESSION_SECRET`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASSWORD`
- `SMTP_FROM_EMAIL`
- `SMTP_TLS_REJECT_UNAUTHORIZED`

Potom spusti:

```bash
npm run dev
```

## Databaza

SQL subory pre Fazu 2 su v `supabase/sql`:

- `001_initial_schema.sql`
- `002_seed_reference_data.sql`
- `006_email_notifications.sql`

Odporucane poradie v Supabase SQL Editor:

1. spustit `001_initial_schema.sql`
2. spustit `002_seed_reference_data.sql`
3. spustit `006_email_notifications.sql`

Schema obsahuje tabulky:

- `app_users`
- `item_categories`
- `item_units`
- `shopping_items`

Skript nastavuje aj:

- foreign keys
- indexy
- `updated_at` trigger
- row-level security politiky pre vlastne polozky a verejne citanie ciselnikov

## Repository Vrstva

Typed helper funkcie su v `lib/repositories`:

- `app-users-repository.ts`
- `item-categories-repository.ts`
- `item-units-repository.ts`
- `shopping-items-repository.ts`

Supabase typy su v `lib/supabase/database.types.ts`.
