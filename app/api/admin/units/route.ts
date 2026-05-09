import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/guards";
import { createItemUnit, updateItemUnit } from "@/lib/repositories";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

type UnitBody = {
  id?: string;
  name?: string;
  slug?: string;
  isActive?: boolean;
};

export async function POST(request: Request) {
  await requireAdmin();
  const body = (await request.json()) as UnitBody;
  const name = body.name?.trim() ?? "";
  const slug = body.slug?.trim() ?? "";

  if (!name || !slug) {
    return NextResponse.json(
      { error: "Nazov aj slug jednotky su povinne." },
      { status: 400 },
    );
  }

  const client = getSupabaseAdminClient();
  await createItemUnit(client, {
    name,
    slug,
    is_active: true,
  });

  revalidatePath("/");
  revalidatePath("/admin");

  return NextResponse.json({ success: true });
}

export async function PATCH(request: Request) {
  await requireAdmin();
  const body = (await request.json()) as UnitBody;

  if (!body.id) {
    return NextResponse.json({ error: "Chyba ID jednotky." }, { status: 400 });
  }

  const client = getSupabaseAdminClient();
  await updateItemUnit(client, body.id, {
    is_active: body.isActive,
  });

  revalidatePath("/");
  revalidatePath("/admin");

  return NextResponse.json({ success: true });
}
