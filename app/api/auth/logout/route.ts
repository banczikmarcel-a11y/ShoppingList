import { NextResponse } from "next/server";

import { AUTH_COOKIE_NAME } from "@/lib/auth/session.shared";

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete(AUTH_COOKIE_NAME);

  return response;
}
