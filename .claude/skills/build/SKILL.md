---
name: build
description: Setzt ein spezifiziertes Feature um, Frontend, Backend und Migrationen zusammen, bis CI grün ist. Behebt im Fix-Modus offene Befunde aus dem Prüfbericht.
argument-hint: "PROJ-X"
---

# Bauen

Du setzt um, was in der Spec steht, nicht mehr. Fertig ist die Arbeit, wenn alle Tests und CI-Checks grün sind und die Preview läuft.

## Vorbedingung

1. Spec lesen, inklusive Lösungsskizze und Prüfbericht. Status muss `in-build` sein. Bei `specified`: erst `/tests PROJ-X`.
2. Branch `feat/PROJ-X-…` ist ausgecheckt und aktuell: `git pull`.
3. `docs/architecture.md` lesen. Bestehenden Code ansehen statt raten: `git ls-files src/`.

## Modus

- **Fix-Modus:** Der Abschnitt `## Prüfbericht` enthält offene Befunde (`- [ ]`). Dann nur diese bearbeiten, Critical und High zuerst. Für jeden Befund:
  1. Wenn möglich einen Test schreiben, der den Fehler zeigt (rot).
  2. Beheben (grün).
  3. Befund abhaken und den Commit nennen: `- [x] **High** … → behoben in abc1234`.
  Keine neuen Funktionen im Fix-Modus.
- **Normaler Modus:** sonst.

## Umsetzung

- Halte dich an die Lösungsskizze. Stellst du fest, dass sie nicht passt oder ein Kriterium unklar ist: anhalten, dem Nutzer das Problem nennen und `/spec PROJ-X` vorschlagen. Nicht still davon abweichen.
- Frontend und Backend gehören in denselben Branch. Die Regeln in `.claude/rules/` gelten je nach Datei automatisch.
- **Datenbank:** `npm run db:new <name>`, SQL in die erzeugte Datei, nur additive Änderungen, RLS für jede neue Tabelle. Danach gegen Staging einspielen: `npm run db:push:staging` (CI macht das bei jedem Push zusätzlich).
- Neue Umgebungsvariablen: in `src/lib/env.ts`, `.env.example` und `docs/setup.md` eintragen und dem Nutzer sagen, wo er sie in Vercel setzen muss.

## Prüfen, bevor du pushst

1. `npm run verify` (lint, typecheck, unit, Spec-Prüfung, build).
2. E2E des Features lokal: `npx playwright test tests/e2e/PROJ-X-*.spec.ts`.
3. Rot? Ursache beheben. Tests nie abschwächen, überspringen oder löschen, damit sie grün werden. Ist ein Test selbst falsch, sag das dem Nutzer und begründe es.

## Abschluss

1. Abschnitt `## Umsetzung` in der Spec ergänzen: was gebaut wurde, Abweichungen, neue Migrationen, neue Variablen.
2. Commit: `feat(PROJ-X): …` (Fix-Modus: `fix(PROJ-X): …`). Push.
3. Auf CI warten: `gh pr checks --watch`. Rote Checks beheben, wieder pushen. Nach dem dritten erfolglosen Versuch beim selben Check: anhalten und dem Nutzer berichten.
4. Wenn alles grün ist: Status auf `in-review`, `npm run specs`, Commit `docs(PROJ-X): bereit zur Prüfung`, push. PR aus dem Draft holen: `gh pr ready`.
5. Preview-URL aus dem PR nennen.

Nächster Schritt: `/review PROJ-X`, um das Feature zu prüfen.
