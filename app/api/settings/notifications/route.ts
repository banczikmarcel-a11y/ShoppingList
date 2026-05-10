import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { getSessionFromCookie } from "@/lib/auth/session";
import { updateAppUser } from "@/lib/repositories";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

type UpdateNotificationsBody = {
  notifyByEmail?: boolean;
};

export async function PATCH(request: Request) {
  const session = await getSessionFromCookie();

  if (!session) {
    return NextResponse.json({ error: "Neautorizovany pristup." }, { status: 401 });
  }

  const body = (await request.json()) as UpdateNotificationsBody;

  if (typeof body.notifyByEmail !== "boolean") {
    return NextResponse.json(
      { error: "Hodnota notifyByEmail musi byt boolean." },
      { status: 400 },
    );
  }

  const client = getSupabaseAdminClient();
  const updatedUser = await updateAppUser(client, session.user.userId, {
    notify_by_email: body.notifyByEmail,
  });

  if (!updatedUser) {
    return NextResponse.json(
      { error: "Pouzivatelske nastavenie sa nepodarilo nacitat po ulozeni." },
      { status: 500 },
    );
  }

  revalidatePath("/settings");

  return NextResponse.json({
    notifyByEmail: updatedUser.notify_by_email,
  });
}
