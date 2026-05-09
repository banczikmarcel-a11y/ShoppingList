## ShoppingList Deployment

### 1. Supabase production setup

V produkcnom Supabase projekte spustit SQL skripty v tomto poradi:

1. `supabase/sql/001_initial_schema.sql`
2. `supabase/sql/002_seed_reference_data.sql`
3. `supabase/sql/003_auth_login_support.sql`
4. `supabase/sql/004_bought_workflow_support.sql`
5. `supabase/sql/005_admin_support.sql`

Po spusteni skontrolovat:

- existuju tabulky `app_users`, `item_categories`, `item_units`, `shopping_items`
- `item_categories` maju `color_token`
- `app_users` maju `is_active` a `is_admin`
- `shopping_items` maju `bought_at` a `bought_by_user_id`

### 2. Seed test users

Pre user testing musi byt v `app_users` aspon:

- 1 aktivny admin pouzivatel
- 1 az 3 bezni aktivni pouzivatelia

Minimalne stlpce:

- `id`
- `email`
- `display_name`
- `is_active`
- `is_admin`

### 3. Vercel environment variables

Vo Vercel projekte nastavit pre `Production`, `Preview` a idealne aj `Development`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `AUTH_SESSION_SECRET`

Odporucanie:

- `AUTH_SESSION_SECRET` nech je dlhy nahodny retazec
- `SUPABASE_SERVICE_ROLE_KEY` nikdy nedavat do klienta ani do `NEXT_PUBLIC_*`

### 4. Git + Vercel deploy

Odporucany flow:

1. vytvorit GitHub repository
2. pushnut projekt na `main`
3. vo Vercel kliknut `New Project`
4. importnut GitHub repository
5. potvrdit framework `Next.js`
6. doplnit environment variables
7. spustit prvy deploy

### 5. Post-deploy smoke test

Po deployi otestovat:

1. login funguje pre aktivneho pouzivatela
2. neaktivny pouzivatel sa neprihlasi
3. pridanie polozky funguje
4. oznacenie `Kupene` presunie polozku do historie
5. historia zobrazuje kupujuceho a datum
6. admin vidi `/admin`
7. bezny pouzivatel sa do `/admin` nedostane

### 6. User testing release

Pred pusteni testerom pripravit:

- produkcnu URL
- zoznam testovacich uctov
- kratky testing scenar
- sposob nahlasovania bugov
