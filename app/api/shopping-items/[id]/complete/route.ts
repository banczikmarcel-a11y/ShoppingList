import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { getSessionFromCookie } from "@/lib/auth/session";
import {
  getShoppingItemById,
  toggleShoppingItemCompleted,
} from "@/lib/repositories";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const session = await getSessionFromCookie();

  if (!session) {
    return NextResponse.json({ error: "Neautorizovany pristup." }, { status: 401 });
  }

  const { id } = await context.params;
  const client = getSupabaseAdminClient();
  const item = await getShoppingItemById(client, id);

  if (!item) {
    return NextResponse.json(
      { error: "Polozka neexistuje." },
      { status: 404 },
    );
  }

  const updatedItem = await toggleShoppingItemCompleted(
    client,
    id,
    true,
    session.user.userId,
  );

  if (!updatedItem) {
    return NextResponse.json(
      { error: "Polozku sa nepodarilo aktualizovat." },
      { status: 500 },
    );
  }

  revalidatePath("/");
  revalidatePath("/history");

  return NextResponse.json({
    success: true,
    item: updatedItem,
    metadata: {
      boughtAt: updatedItem.bought_at,
      boughtByUserId: updatedItem.bought_by_user_id,
    },
  });
}
