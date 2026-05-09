import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  Database,
  TableInsert,
  TableRow,
  TableUpdate,
} from "@/lib/supabase/database.types";

import { assertNoRepositoryError } from "./repository-helpers";

export type ItemUnit = TableRow<"item_units">;
export type ItemUnitInsert = TableInsert<"item_units">;
export type ItemUnitUpdate = TableUpdate<"item_units">;

export async function listItemUnits(client: SupabaseClient<Database>) {
  const { data, error } = await client
    .from("item_units")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  assertNoRepositoryError(error, "Nepodarilo sa nacitat jednotky");

  return data;
}

export async function getItemUnitById(
  client: SupabaseClient<Database>,
  id: string,
) {
  const { data, error } = await client
    .from("item_units")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  assertNoRepositoryError(error, "Nepodarilo sa nacitat jednotku");

  return data;
}

export async function createItemUnit(
  client: SupabaseClient<Database>,
  payload: ItemUnitInsert,
) {
  const { data, error } = await client
    .from("item_units")
    .insert(payload)
    .select("*")
    .single();

  assertNoRepositoryError(error, "Nepodarilo sa vytvorit jednotku");

  return data;
}

export async function updateItemUnit(
  client: SupabaseClient<Database>,
  id: string,
  payload: ItemUnitUpdate,
) {
  const { data, error } = await client
    .from("item_units")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();

  assertNoRepositoryError(error, "Nepodarilo sa upravit jednotku");

  return data;
}

export async function deleteItemUnit(
  client: SupabaseClient<Database>,
  id: string,
) {
  const { error } = await client.from("item_units").delete().eq("id", id);

  assertNoRepositoryError(error, "Nepodarilo sa zmazat jednotku");
}
