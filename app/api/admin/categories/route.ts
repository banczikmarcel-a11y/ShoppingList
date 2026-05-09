import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/guards";
import { createItemCategory, updateItemCategory } from "@/lib/repositories";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

type CategoryBody = {
  id?: string;
  name?: string;
  slug?: string;
  colorToken?: string;
  isActive?: boolean;
};

export async function POST(request: Request) {
  await requireAdmin();
  const body = (await request.json()) as CategoryBody;
  const name = body.name?.trim() ?? "";
  const slug = body.slug?.trim() ?? "";

  if (!name || !slug) {
    return NextResponse.json(
      { error: "Nazov aj slug kategorie su povinne." },
      { status: 400 },
    );
  }

  const client = getSupabaseAdminClient();
  await createItemCategory(client, {
    name,
    slug,
    color_token: body.colorToken ?? "stone",
    is_active: true,
  });

  revalidatePath("/");
  revalidatePath("/admin");

  return NextResponse.json({ success: true });
}

export async function PATCH(request: Request) {
  await requireAdmin();
  const body = (await request.json()) as CategoryBody;

  if (!body.id) {
    return NextResponse.json({ error: "Chyba ID kategorie." }, { status: 400 });
  }

  const client = getSupabaseAdminClient();
  await updateItemCategory(client, body.id, {
    color_token: body.colorToken,
    is_active: body.isActive,
  });

  revalidatePath("/");
  revalidatePath("/admin");

  return NextResponse.json({ success: true });
}
