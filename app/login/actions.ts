"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { HOME_AFTER_LOGIN, LOGIN_PATH } from "@/lib/supabase/middleware";

export type LoginState = { error: "missingFields" | "invalidCredentials" | null };

// Only allow redirects to paths inside this app.
function safeNext(value: FormDataEntryValue | null) {
  const next = value?.toString() ?? "";
  return next.startsWith("/") && !next.startsWith("//") ? next : HOME_AFTER_LOGIN;
}

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = formData.get("email")?.toString().trim() ?? "";
  const password = formData.get("password")?.toString() ?? "";
  if (!email || !password) return { error: "missingFields" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "invalidCredentials" };

  redirect(safeNext(formData.get("next")));
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(LOGIN_PATH);
}
