import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  Database,
  TableInsert,
  TableRow,
  TableUpdate,
} from "@/lib/supabase/database.types";

import { assertNoRepositoryError } from "./repository-helpers";

export type AppUser = TableRow<"app_users">;
export type AppUserInsert = TableInsert<"app_users">;
export type AppUserUpdate = TableUpdate<"app_users">;

export async function getAppUserById(
  client: SupabaseClient<Database>,
  id: string,
) {
  const { data, error } = await client
    .from("app_users")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  assertNoRepositoryError(error, "Nepodarilo sa nacitat app user");

  return data;
}

export async function getAppUserByEmail(
  client: SupabaseClient<Database>,
  email: string,
) {
  const normalizedEmail = email.trim().toLowerCase();
  const { data, error } = await client
    .from("app_users")
    .select("*")
    .ilike("email", normalizedEmail)
    .maybeSingle();

  assertNoRepositoryError(error, "Nepodarilo sa nacitat app user podla e-mailu");

  return data;
}

export async function listAppUsers(client: SupabaseClient<Database>) {
  const { data, error } = await client
    .from("app_users")
    .select("*")
    .order("created_at", { ascending: false });

  assertNoRepositoryError(error, "Nepodarilo sa nacitat pouzivatelov");

  return data;
}

export async function listEmailNotificationUsers(
  client: SupabaseClient<Database>,
) {
  const { data, error } = await client
    .from("app_users")
    .select("*")
    .eq("is_active", true)
    .eq("notify_by_email", true)
    .order("email", { ascending: true });

  assertNoRepositoryError(
    error,
    "Nepodarilo sa nacitat pouzivatelov pre e-mailove notifikacie",
  );

  return data;
}

export async function upsertAppUser(
  client: SupabaseClient<Database>,
  payload: AppUserInsert,
) {
  const { data, error } = await client
    .from("app_users")
    .upsert(payload)
    .select("*")
    .single();

  assertNoRepositoryError(error, "Nepodarilo sa ulozit app user");

  return data;
}

export async function updateAppUser(
  client: SupabaseClient<Database>,
  id: string,
  payload: AppUserUpdate,
) {
  const { data, error } = await client
    .from("app_users")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();

  assertNoRepositoryError(error, "Nepodarilo sa upravit app user");

  return data;
}

export async function deleteAppUser(
  client: SupabaseClient<Database>,
  id: string,
) {
  const { error } = await client.from("app_users").delete().eq("id", id);

  assertNoRepositoryError(error, "Nepodarilo sa zmazat app user");
}
