import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { AUTH_COOKIE_NAME, createSessionToken } from "@/lib/auth/session.shared";
import { getAppUserByEmail } from "@/lib/repositories/app-users-repository";
import {
  getSupabaseAdminClient,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";

type LoginRequestBody = {
  email?: string;
};

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: Request) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Supabase server nie je nakonfigurovany. Doplnte NEXT_PUBLIC_SUPABASE_URL a SUPABASE_SERVICE_ROLE_KEY v .env.local.",
      },
      { status: 503 },
    );
  }

  const body = (await request.json()) as LoginRequestBody;
  const email = body.email?.trim().toLowerCase() ?? "";

  if (!email || !isValidEmail(email)) {
    return NextResponse.json(
      { error: "Zadajte platny e-mail." },
      { status: 400 },
    );
  }

  const adminClient = getSupabaseAdminClient();
  const user = await getAppUserByEmail(adminClient, email);

  if (!user || !user.is_active) {
    return NextResponse.json(
      { error: "Pouzivatel neexistuje alebo nie je aktivny." },
      { status: 401 },
    );
  }

  const token = await createSessionToken({
    userId: user.id,
    email: user.email,
    displayName: user.display_name,
  });

  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      displayName: user.display_name,
    },
  });
}
