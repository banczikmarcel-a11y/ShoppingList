## ShoppingList Deployment

### 0. Ciel produkcneho nasadenia

Produkcia ma byt oddelena od lokalneho a testovacieho prostredia:

- novy samostatny Supabase projekt
- vlastna produkcna databaza
- vlastne produkcne API kluce
- vlastne produkcne pouzivatelske ucty
- vlastne produkcne SMTP nastavenie

Nepouzivat lokalny alebo testovaci Supabase projekt pre produkciu.

### 1. Vytvorit samostatny Supabase projekt

V Supabase vytvorit novy projekt, napr:

- `shoppinglist-prod`

Po vytvoreni projektu si odlozit:

- `Project URL`
- `anon public key`
- `service_role key`

Tieto hodnoty musia byt ine ako v lokalnom `.env.local`.

### 2. Inicializacia produkcnej databazy

V produkcnom Supabase projekte spustit SQL skripty v tomto poradi:

1. `supabase/sql/001_initial_schema.sql`
2. `supabase/sql/002_seed_reference_data.sql`
3. `supabase/sql/003_auth_login_support.sql`
4. `supabase/sql/004_bought_workflow_support.sql`
5. `supabase/sql/005_admin_support.sql`
6. `supabase/sql/006_email_notifications.sql`

Po spusteni skontrolovat:

- existuju tabulky `app_users`, `item_categories`, `item_units`, `shopping_items`
- `item_categories` maju `color_token`
- `app_users` maju `is_active` a `is_admin`
- `app_users` maju `notify_by_email`
- `shopping_items` maju `bought_at` a `bought_by_user_id`

### 3. Vytvorit produkcnych pouzivatelov

Tato aplikacia pouziva vlastnu login logiku cez `app_users`, preto produkcni pouzivatelia musia existovat:

- v `app_users`
- a pri admin vytvarani aj v `auth.users`

Pre prve spustenie odporucam zalozit:

- 1 aktivny admin pouzivatel
- 1 az 3 bezni aktivni pouzivatelia

Minimalne stlpce:

- `id`
- `email`
- `display_name`
- `is_active`
- `is_admin`

Ak este neexistuje admin ucet, najjednoduchsie je:

1. vytvorit ho priamo v `auth.users` cez Supabase Dashboard
2. nasledne vlozit alebo upravit zaznam v `app_users`
3. po prvom prihlaseni uz dalsich pouzivatelov vytvarat cez `/admin`

### 4. SMTP pre produkciu

Pre produkciu pouzit samostatnu mailbox adresu, napr:

- `shoppinglist@tvojadomena.sk`
- alebo `notifications@tvojadomena.sk`

Odporucane produkcne nastavenie:

- `SMTP_TLS_REJECT_UNAUTHORIZED=true`

Ak produkcny provider vyzaduje ine porty alebo SSL rezim, upravit podla jeho dokumentacie.

### 5. Vercel environment variables

Vo Vercel projekte nastavit pre `Production`, `Preview` a idealne aj `Development`:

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

Odporucanie:

- `AUTH_SESSION_SECRET` nech je dlhy nahodny retazec
- `SUPABASE_SERVICE_ROLE_KEY` nikdy nedavat do klienta ani do `NEXT_PUBLIC_*`
- produkcne hodnoty musia smerovat na novy `shoppinglist-prod` Supabase projekt
- produkcny `AUTH_SESSION_SECRET` ma byt novy a odlisny od lokalneho

### 6. Git + Vercel deploy

Odporucany flow:

1. vytvorit GitHub repository
2. pushnut projekt na `main`
3. vo Vercel kliknut `New Project`
4. importnut GitHub repository
5. potvrdit framework `Next.js`
6. doplnit environment variables
7. spustit prvy deploy

### 7. Post-deploy smoke test

Po deployi otestovat:

1. login funguje pre aktivneho pouzivatela
2. neaktivny pouzivatel sa neprihlasi
3. pridanie polozky funguje
4. oznacenie `Kupene` presunie polozku do historie
5. historia zobrazuje kupujuceho a datum
6. admin vidi `/admin`
7. bezny pouzivatel sa do `/admin` nedostane
8. e-mail po pridani polozky pride aktivnym pouzivatelom s `notify_by_email = true`
9. autor polozky vlastny e-mail nedostane

### 8. User testing release

Pred pusteni testerom pripravit:

- produkcnu URL
- zoznam testovacich uctov
- kratky testing scenar
- sposob nahlasovania bugov
