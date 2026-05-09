import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/guards";
import { updateAppUser } from "@/lib/repositories";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

type UserBody = {
  isActive?: boolean;
  isAdmin?: boolean;
};

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  await requireAdmin();
  const body = (await request.json()) as UserBody;
  const { id } = await context.params;

  const client = getSupabaseAdminClient();
  await updateAppUser(client, id, {
    is_active: body.isActive,
    is_admin: body.isAdmin,
  });

  revalidatePath("/admin");

  return NextResponse.json({ success: true });
}
