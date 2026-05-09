const placeholderUrl = "https://your-project-ref.supabase.co";
const placeholderKey = "your-anon-key";

export function getSupabasePublicEnv() {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  };
}

export function isSupabaseConfigured() {
  const { url, anonKey } = getSupabasePublicEnv();

  return Boolean(
    url &&
      anonKey &&
      url !== placeholderUrl &&
      anonKey !== placeholderKey,
  );
}

export function assertSupabaseConfigured() {
  const env = getSupabasePublicEnv();

  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase nie je nakonfigurovany. Doplnte NEXT_PUBLIC_SUPABASE_URL a NEXT_PUBLIC_SUPABASE_ANON_KEY v .env.local.",
    );
  }

  return env;
}
