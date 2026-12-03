---
name: release
description: Bringt ein geprüftes Feature live. Merge des Pull Requests, Migration auf Produktion nach Freigabe, Deployment, Smoke-Test, danach Status live.
argument-hint: "PROJ-X"
disable-model-invocation: true
---

# Go-live

Der Aufruf dieses Skills ist die Freigabe des Nutzers für den Merge. Die Migration auf die Produktions-Datenbank gibt er zusätzlich in GitHub frei.

## Vorbedingung (alles muss stimmen, sonst abbrechen und sagen, was fehlt)

1. Spec: Status `in-review`, keine offenen Critical/High im Prüfbericht. `npm run specs:check` ist grün.
2. PR ist kein Draft und alle Checks sind grün: `gh pr checks`.
3. Branch ist aktuell mit `main`: `gh pr view --json mergeStateStatus`. Bei `BEHIND`: `gh pr update-branch`, dann auf die Checks warten.
4. Migrationen in diesem PR ansehen: `git diff --name-only origin/main...HEAD -- supabase/migrations`. Enthalten sie `drop`, `rename` oder `alter … type`, dem Nutzer das zeigen und ausdrücklich bestätigen lassen. Das ist der einzige Schritt, der sich nicht mit einem Klick zurücknehmen lässt.

## Merge und Deployment

1. `gh pr merge --squash --delete-branch`.
2. Den Release-Workflow verfolgen: `gh run list --workflow release.yml --limit 1`, dann `gh run watch <id>`.
3. Enthält der PR Migrationen, wartet der Job `migrate` auf die Freigabe. Sag dem Nutzer: „Bitte die Produktions-Migration freigeben“ und nenne den Link zum Run (`gh run view <id> --web` zeigt ihn, oder `https://github.com/<owner>/<repo>/actions/runs/<id>`).
4. Der Workflow deployt erst nach erfolgreicher Migration und führt danach die `@smoke`-Tests gegen Produktion aus.

## Wenn etwas schiefgeht

- **Migration schlägt fehl:** Es wurde nichts deployt, die App läuft mit dem alten Stand. Fehler aus dem Log nennen. Behebung über einen neuen Branch `fix/PROJ-X-…` mit einer neuen Migration, dann der normale Weg.
- **Deployment oder Smoke-Test schlägt fehl:** In Vercel sofort auf die vorige Version zurück (Dashboard → Deployments → vorheriges Deployment → „Instant Rollback“, oder `npx vercel rollback`). Dann Fehler über `fix/PROJ-X-…` beheben.
- Status bleibt in beiden Fällen `in-review`.

## Abschluss bei Erfolg

Die Dokumentation läuft über einen kleinen eigenen PR, weil `main` geschützt ist. Docs-PRs lösen kein Deployment aus.

1. `git switch main && git pull && git switch -c docs/PROJ-X-live`.
2. In der Spec: Status `live` und Abschnitt `## Go-live` mit Datum, Merge-Commit, Produktions-URL und Release-Tag aus dem Workflow.
3. `npm run specs`, Commit `docs(PROJ-X): live`, push, `gh pr create --fill --base main`, nach grünen Checks `gh pr merge --squash --delete-branch`.

Nächster Schritt: `/status`, um das nächste Feature zu wählen, oder `/spec neu <Name>` für eine neue Anforderung.
