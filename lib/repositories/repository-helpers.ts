import type { PostgrestError } from "@supabase/supabase-js";

export function assertNoRepositoryError(
  error: PostgrestError | null,
  context: string,
) {
  if (!error) {
    return;
  }

  throw new Error(`${context}: ${error.message}`);
}
