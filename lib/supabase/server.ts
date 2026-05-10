import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { SUPABASE_PLACEHOLDER_URL } from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/database.types";

const placeholderServiceRoleKey = "your-service-role-key";

function getServerSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Chyba serveroveho Supabase nastavenia. Doplnte NEXT_PUBLIC_SUPABASE_URL a SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  return { url, serviceRoleKey };
}

export function isServerSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

  return Boolean(
    url &&
      serviceRoleKey &&
      url !== SUPABASE_PLACEHOLDER_URL &&
      serviceRoleKey !== placeholderServiceRoleKey,
  );
}

let adminClient: SupabaseClient<Database> | undefined;

export function getSupabaseAdminClient(): SupabaseClient<Database> {
  if (adminClient) {
    return adminClient;
  }

  if (!isServerSupabaseConfigured()) {
    throw new Error(
      "Supabase server nie je nakonfigurovany. Doplnte NEXT_PUBLIC_SUPABASE_URL a SUPABASE_SERVICE_ROLE_KEY v .env.local.",
    );
  }

  const { url, serviceRoleKey } = getServerSupabaseEnv();

  adminClient = createClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return adminClient;
}
