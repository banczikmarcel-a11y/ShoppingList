import { redirect } from "next/navigation";

import { getSessionFromCookie } from "@/lib/auth/session";
import { getAppUserById } from "@/lib/repositories";
import { getSupabaseAdminClient } from "@/lib/supabase/server";

export async function requireAuth() {
  const session = await getSessionFromCookie();

  if (!session) {
    redirect("/login");
  }

  return session;
}

export async function redirectIfAuthenticated() {
  const session = await getSessionFromCookie();

  if (session) {
    redirect("/");
  }
}

export async function requireAdmin() {
  const { session, appUser } = await getCurrentAppUser();

  if (!appUser?.is_admin) {
    redirect("/");
  }

  return {
    session,
    appUser,
  };
}

export async function getCurrentAppUser() {
  const session = await requireAuth();
  const client = getSupabaseAdminClient();
  const appUser = await getAppUserById(client, session.user.userId);

  if (!appUser) {
    redirect("/login");
  }

  return {
    session,
    appUser,
  };
}

export async function isCurrentUserAdmin() {
  const { appUser } = await getCurrentAppUser();

  return appUser.is_admin;
}
