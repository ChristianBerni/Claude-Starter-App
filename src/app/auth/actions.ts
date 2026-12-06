"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";

/**
 * Startet den GitHub-Login. Es werden nur Profildaten angefragt (Standard-Scope von Supabase),
 * kein Zugriff auf Repositories. Das GitHub-Token wird nicht gespeichert.
 */
export async function signInWithGitHub(formData: FormData) {
  const next = safeRedirectPath(formData.get("next"));
  const origin = (await headers()).get("origin");
  if (!origin) redirect("/login?fehler=1");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: { redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });

  if (error || !data.url) redirect("/login?fehler=1");
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
