import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { getSessionFromCookie } from "@/lib/auth/session";
import { sendShoppingItemNotifications } from "@/lib/notifications/shopping-list-email";
import {
  createShoppingItem,
  getAppUserById,
  getShoppingItemById,
  listActiveShoppingItems,
  listEmailNotificationUsers,
} from "@/lib/repositories";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

type CreateShoppingItemBody = {
  name?: string;
  quantity?: number;
  categoryId?: string;
  unitId?: string;
};

export async function POST(request: Request) {
  const session = await getSessionFromCookie();
  const body = (await request.json()) as CreateShoppingItemBody;
  const trimmedName = body.name?.trim() ?? "";

  if (!session) {
    return NextResponse.json({ error: "Neautorizovany pristup." }, { status: 401 });
  }

  if (!trimmedName) {
    return NextResponse.json(
      { error: "Nazov polozky je povinny." },
      { status: 400 },
    );
  }

  if (trimmedName.length > 120) {
    return NextResponse.json(
      { error: "Nazov polozky moze mat maximalne 120 znakov." },
      { status: 400 },
    );
  }

  if (!body.categoryId || !body.unitId) {
    return NextResponse.json(
      { error: "Kategoria aj jednotka su povinne." },
      { status: 400 },
    );
  }

  const quantity = Number(body.quantity ?? 1);

  if (Number.isNaN(quantity) || quantity <= 0) {
    return NextResponse.json(
      { error: "Mnozstvo musi byt vacsie ako 0." },
      { status: 400 },
    );
  }

  const normalizedQuantity = Math.round(quantity * 100) / 100;

  const client = getSupabaseAdminClient();
  const createdItem = await createShoppingItem(client, {
    app_user_id: session.user.userId,
    category_id: body.categoryId,
    unit_id: body.unitId,
    name: trimmedName,
    quantity: normalizedQuantity,
    is_completed: false,
  });

  if (!createdItem) {
    return NextResponse.json(
      { error: "Polozku sa nepodarilo vytvorit." },
      { status: 500 },
    );
  }

  try {
    const [author, newItem, activeItemsResult, recipientsResult] = await Promise.all([
      getAppUserById(client, session.user.userId),
      getShoppingItemById(client, createdItem.id),
      listActiveShoppingItems(client),
      listEmailNotificationUsers(client),
    ]);
    const activeItems = activeItemsResult ?? [];
    const recipients = recipientsResult ?? [];

    if (author && newItem && recipients.length) {
      await sendShoppingItemNotifications({
        recipients,
        author,
        newItem,
        activeItems,
      });
    }
  } catch (error) {
    console.error("Nepodarilo sa odoslat e-mailove notifikacie.", error);
  }

  revalidatePath("/");
  revalidatePath("/history");
  revalidatePath("/settings");

  return NextResponse.json({ success: true });
}
