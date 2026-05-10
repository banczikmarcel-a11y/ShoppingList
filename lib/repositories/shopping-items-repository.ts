import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  Database,
  TableInsert,
  TableRow,
  TableUpdate,
} from "@/lib/supabase/database.types";

import { assertNoRepositoryError } from "./repository-helpers";

export type ShoppingItem = TableRow<"shopping_items">;
export type ShoppingItemInsert = TableInsert<"shopping_items">;
export type ShoppingItemUpdate = TableUpdate<"shopping_items">;

export type ShoppingItemWithRelations = ShoppingItem & {
  category: {
    id: string;
    slug: string;
    name: string;
    color_token: string;
  } | null;
  unit: {
    id: string;
    slug: string;
    name: string;
  } | null;
  author: {
    id: string;
    email: string;
    display_name: string | null;
  } | null;
  bought_by: {
    id: string;
    email: string;
    display_name: string | null;
  } | null;
};

export type ShoppingItemsFilters = {
  appUserId: string;
  categoryId?: string;
  isCompleted?: boolean;
  search?: string;
};

const shoppingItemsSelect = `
  id,
  app_user_id,
  category_id,
  unit_id,
  name,
  note,
  quantity,
  is_completed,
  sort_order,
  completed_at,
  bought_at,
  bought_by_user_id,
  purchased_at,
  created_at,
  updated_at,
  category:item_categories (
    id,
    slug,
    name,
    color_token
  ),
  unit:item_units (
    id,
    slug,
    name
  ),
  author:app_users!shopping_items_app_user_id_fkey (
    id,
    email,
    display_name
  ),
  bought_by:app_users!shopping_items_bought_by_user_id_fkey (
    id,
    email,
    display_name
  )
`;

export async function listActiveShoppingItems(client: SupabaseClient<Database>) {
  const { data, error } = await client
    .from("shopping_items")
    .select(shoppingItemsSelect)
    .eq("is_completed", false)
    .order("created_at", { ascending: false });

  assertNoRepositoryError(error, "Nepodarilo sa nacitat aktivne nakupne polozky");

  return (data ?? []) as ShoppingItemWithRelations[];
}

export async function listBoughtShoppingItems(client: SupabaseClient<Database>) {
  const { data, error } = await client
    .from("shopping_items")
    .select(shoppingItemsSelect)
    .eq("is_completed", true)
    .order("bought_at", { ascending: false, nullsFirst: false })
    .order("updated_at", { ascending: false });

  assertNoRepositoryError(error, "Nepodarilo sa nacitat historiu nakupov");

  return (data ?? []) as ShoppingItemWithRelations[];
}

export async function listShoppingItems(
  client: SupabaseClient<Database>,
  filters: ShoppingItemsFilters,
) {
  let query = client
    .from("shopping_items")
    .select(shoppingItemsSelect)
    .eq("app_user_id", filters.appUserId)
    .order("is_completed", { ascending: true })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (filters.categoryId) {
    query = query.eq("category_id", filters.categoryId);
  }

  if (typeof filters.isCompleted === "boolean") {
    query = query.eq("is_completed", filters.isCompleted);
  }

  if (filters.search) {
    query = query.ilike("name", `%${filters.search}%`);
  }

  const { data, error } = await query;

  assertNoRepositoryError(error, "Nepodarilo sa nacitat nakupne polozky");

  return (data ?? []) as ShoppingItemWithRelations[];
}

export async function getShoppingItemById(
  client: SupabaseClient<Database>,
  id: string,
) {
  const { data, error } = await client
    .from("shopping_items")
    .select(shoppingItemsSelect)
    .eq("id", id)
    .maybeSingle();

  assertNoRepositoryError(error, "Nepodarilo sa nacitat nakupnu polozku");

  return data as ShoppingItemWithRelations | null;
}

export async function createShoppingItem(
  client: SupabaseClient<Database>,
  payload: ShoppingItemInsert,
) {
  const { data, error } = await client
    .from("shopping_items")
    .insert(payload)
    .select("*")
    .single();

  assertNoRepositoryError(error, "Nepodarilo sa vytvorit nakupnu polozku");

  return data;
}

export async function updateShoppingItem(
  client: SupabaseClient<Database>,
  id: string,
  payload: ShoppingItemUpdate,
) {
  const { data, error } = await client
    .from("shopping_items")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();

  assertNoRepositoryError(error, "Nepodarilo sa upravit nakupnu polozku");

  return data;
}

export async function toggleShoppingItemCompleted(
  client: SupabaseClient<Database>,
  id: string,
  isCompleted: boolean,
  boughtByUserId?: string,
) {
  const timestamp = isCompleted ? new Date().toISOString() : null;

  return updateShoppingItem(client, id, {
    is_completed: isCompleted,
    completed_at: timestamp,
    bought_at: timestamp,
    purchased_at: timestamp,
    bought_by_user_id: isCompleted ? (boughtByUserId ?? null) : null,
  });
}

export async function deleteShoppingItem(
  client: SupabaseClient<Database>,
  id: string,
) {
  const { error } = await client.from("shopping_items").delete().eq("id", id);

  assertNoRepositoryError(error, "Nepodarilo sa zmazat nakupnu polozku");
}
