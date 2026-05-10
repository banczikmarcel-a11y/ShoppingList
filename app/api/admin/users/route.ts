import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/guards";
import { getAppUserByEmail, upsertAppUser } from "@/lib/repositories";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

type CreateUserBody = {
  firstName?: string;
  lastName?: string;
  email?: string;
};

function createTemporaryPassword() {
  return `ShoppingList-${crypto.randomUUID()}!`;
}

export async function POST(request: Request) {
  await requireAdmin();
  const body = (await request.json()) as CreateUserBody;

  const firstName = body.firstName?.trim() ?? "";
  const lastName = body.lastName?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";

  if (!firstName || !lastName || !email) {
    return NextResponse.json(
      { error: "Meno, priezvisko a e-mail su povinne." },
      { status: 400 },
    );
  }

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!isValidEmail) {
    return NextResponse.json(
      { error: "Zadajte platny e-mail." },
      { status: 400 },
    );
  }

  const client = getSupabaseAdminClient();
  const existingUser = await getAppUserByEmail(client, email);

  if (existingUser) {
    return NextResponse.json(
      { error: "Pouzivatel s tymto e-mailom uz existuje." },
      { status: 409 },
    );
  }

  const displayName = `${firstName} ${lastName}`.trim();
  const authResult = await client.auth.admin.createUser({
    email,
    password: createTemporaryPassword(),
    email_confirm: true,
    user_metadata: {
      first_name: firstName,
      last_name: lastName,
      display_name: displayName,
    },
  });

  if (authResult.error || !authResult.data.user) {
    return NextResponse.json(
      {
        error:
          authResult.error?.message ??
          "Supabase Auth pouzivatela sa nepodarilo vytvorit.",
      },
      { status: 500 },
    );
  }

  await upsertAppUser(client, {
    id: authResult.data.user.id,
    email,
    display_name: displayName,
    is_active: true,
    is_admin: false,
    notify_by_email: true,
  });

  revalidatePath("/admin");

  return NextResponse.json({ success: true });
}
