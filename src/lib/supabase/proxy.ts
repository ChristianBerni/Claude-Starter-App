import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env, hasSupabase } from "@/lib/env";

/**
 * Aktualisiert die Supabase-Session bei jedem Request und schreibt erneuerte
 * Cookies in Request und Response. Keine Autorisierung: Seiten und Server-Code
 * prüfen den Nutzer selbst mit getUser().
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!hasSupabase) return response;

  const supabase = createServerClient(env.NEXT_PUBLIC_SUPABASE_URL!, env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Nichts zwischen createServerClient und getUser() einfügen: getUser() erneuert die Session.
  await supabase.auth.getUser();

  return response;
}
