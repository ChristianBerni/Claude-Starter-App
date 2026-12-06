import Link from "next/link";
import { signOut } from "@/app/auth/actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { hasSupabase } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

/** Anmelde-Status im Kopfbereich. Liest Cookies, steht deshalb in einer Suspense-Grenze. */
export async function UserNav() {
  if (!hasSupabase) return null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <Link href="/login" className={buttonVariants({ variant: "outline", size: "sm" })}>
        Anmelden
      </Link>
    );
  }

  const meta = user.user_metadata as { user_name?: string; full_name?: string; avatar_url?: string };
  const name = meta.full_name || meta.user_name || "Profil";

  return (
    <div className="flex items-center gap-3">
      <Avatar className="size-8">
        {meta.avatar_url ? <AvatarImage src={meta.avatar_url} alt="" /> : null}
        <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
      </Avatar>
      <span className="hidden text-sm sm:inline">{name}</span>
      <form action={signOut}>
        <Button type="submit" variant="ghost" size="sm">
          Abmelden
        </Button>
      </form>
    </div>
  );
}
