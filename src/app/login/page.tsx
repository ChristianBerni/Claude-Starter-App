import type { Metadata } from "next";
import { Suspense } from "react";
import { signInWithGitHub } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { hasSupabase } from "@/lib/env";

export const metadata: Metadata = { title: "Anmelden" };

async function LoginError({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { fehler } = await searchParams;
  if (!fehler) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      Die Anmeldung hat nicht geklappt. Bitte versuche es noch einmal.
    </p>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-16">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Anmelden</CardTitle>
          <CardDescription>
            Mit der Anmeldung speichert Startklar deinen Fortschritt. Wir sehen nur deinen GitHub-Namen und dein
            Profilbild, keinen Zugriff auf deine Repositories.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Suspense fallback={null}>
            <LoginError searchParams={searchParams} />
          </Suspense>
          {hasSupabase ? (
            <form action={signInWithGitHub}>
              <input type="hidden" name="next" value="/weg" />
              <Button type="submit" size="lg" className="w-full">
                Mit GitHub anmelden
              </Button>
            </form>
          ) : (
            <p className="text-sm text-muted-foreground">Die Anmeldung ist in dieser Umgebung nicht eingerichtet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
