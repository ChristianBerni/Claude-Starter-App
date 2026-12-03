---
name: tests
description: Schreibt aus den Akzeptanzkriterien einer Spec die Tests, bevor Code entsteht, und öffnet den Draft-Pull-Request. Nach /spec, für neue oder geänderte Kriterien auch später.
argument-hint: "PROJ-X"
---

# Tests zuerst

Jedes Akzeptanzkriterium bekommt einen Test, bevor die Umsetzung beginnt. Die Tests dürfen danach rot sein, aber nur, weil das Feature fehlt, nicht wegen Fehlern im Test.

## Vorbedingung

1. Spec `features/PROJ-X-*.md` lesen. Status muss `specified` sein (oder `in-build`/`in-review` bei einer Spec-Änderung).
2. Aktueller Branch ist `feat/PROJ-X-…`. Sonst wechseln oder abbrechen.
3. Bestehende Tests ansehen: `ls tests/e2e/` und `git ls-files 'src/**/*.test.*'`.

## Welche Testart

- **E2E (Playwright)** in `tests/e2e/PROJ-X-kurzname.spec.ts` für alles, was ein Nutzer im Browser tut oder sieht. Das ist der Normalfall.
- **Unit (Vitest)** neben der Quelldatei (`foo.test.ts` neben `foo.ts`) für reine Logik, etwa Validierung, Berechnung, Umformung.

Ein Kriterium braucht genau einen Test, dessen Titel mit `PROJ-X AC-n:` beginnt. Daran prüft `npm run specs` die Abdeckung. Weitere Tests für Edge Cases sind erwünscht und tragen keine AC-ID.

## Regeln für E2E-Tests

- Die Tests laufen in CI gegen die Vercel-Preview mit der geteilten Test-Datenbank. Deshalb:
  - Testdaten selbst anlegen, mit eindeutigem Zusatz (`Date.now()`), und nicht von vorhandenen Daten abhängen.
  - Am Ende aufräumen, wenn das über die Oberfläche geht.
- Elemente über Rolle und sichtbaren Text finden (`getByRole`, `getByLabel`), nicht über CSS-Klassen.
- Login-Tests nutzen `E2E_USER_EMAIL` und `E2E_USER_PASSWORD` aus der Umgebung (siehe `docs/setup.md`).

Beispiel:

```ts
import { expect, test } from "@playwright/test";

test("PROJ-1 AC-1: leeres Formular zeigt Fehlermeldungen", async ({ page }) => {
  await page.goto("/kontakt");
  await page.getByRole("button", { name: "Senden" }).click();
  await expect(page.getByText("Bitte gib deinen Namen ein")).toBeVisible();
});
```

## Ablauf

1. Tests schreiben.
2. Prüfen, dass sie sich ausführen lassen: `npx playwright test tests/e2e/PROJ-X-*.spec.ts --list` und `npm test`. Syntax- oder Importfehler beheben.
3. Einmal laufen lassen und dem Nutzer zeigen, dass sie aus dem richtigen Grund rot sind.
4. Status im Frontmatter auf `in-build` (falls noch `specified`), dann `npm run specs`. Die Prüfung muss grün sein, also jedes AC einen Test haben.
5. Commit: `test(PROJ-X): Tests für Akzeptanzkriterien`.
6. Push: `git push -u origin HEAD`.
7. Draft-PR, falls noch keiner existiert: `gh pr create --draft --base main --title "PROJ-X: <Feature>" --body-file .github/pull_request_template.md` und dann den Text im PR mit Feature, Spec-Link und Kriterien füllen (`gh pr edit`).

Nächster Schritt: `/build PROJ-X`, um das Feature umzusetzen, bis alle Tests grün sind.
