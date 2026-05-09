import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  Database,
  TableInsert,
  TableRow,
  TableUpdate,
} from "@/lib/supabase/database.types";

import { assertNoRepositoryError } from "./repository-helpers";

export type ItemCategory = TableRow<"item_categories">;
export type ItemCategoryInsert = TableInsert<"item_categories">;
export type ItemCategoryUpdate = TableUpdate<"item_categories">;

export async function listItemCategories(client: SupabaseClient<Database>) {
  const { data, error } = await client
    .from("item_categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  assertNoRepositoryError(error, "Nepodarilo sa nacitat kategorie");

  return data;
}

export async function getItemCategoryById(
  client: SupabaseClient<Database>,
  id: string,
) {
  const { data, error } = await client
    .from("item_categories")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  assertNoRepositoryError(error, "Nepodarilo sa nacitat kategoriu");

  return data;
}

export async function createItemCategory(
  client: SupabaseClient<Database>,
  payload: ItemCategoryInsert,
) {
  const { data, error } = await client
    .from("item_categories")
    .insert(payload)
    .select("*")
    .single();

  assertNoRepositoryError(error, "Nepodarilo sa vytvorit kategoriu");

  return data;
}

export async function updateItemCategory(
  client: SupabaseClient<Database>,
  id: string,
  payload: ItemCategoryUpdate,
) {
  const { data, error } = await client
    .from("item_categories")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();

  assertNoRepositoryError(error, "Nepodarilo sa upravit kategoriu");

  return data;
}

export async function deleteItemCategory(
  client: SupabaseClient<Database>,
  id: string,
) {
  const { error } = await client.from("item_categories").delete().eq("id", id);

  assertNoRepositoryError(error, "Nepodarilo sa zmazat kategoriu");
}
