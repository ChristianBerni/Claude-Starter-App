---
name: review
description: Prüft ein fertig gebautes Feature mit frischem Blick gegen Spec, Tests und Sicherheitsliste, schreibt den Prüfbericht in die Spec und in den Pull Request.
argument-hint: "PROJ-X"
---

# Prüfen

Die Prüfung hat zwei Teile: einen Subagent ohne Vorwissen, der Code und Spec vergleicht, und dich als Nutzer, der die Preview durchklickt. Du behebst hier nichts.

## Vorbedingung

1. Spec lesen. Status muss `in-review` sein. Bei `in-build`: erst `/build PROJ-X`.
2. Auf dem Feature-Branch, aktuell: `git pull`.
3. CI ist grün: `gh pr checks`. Sonst zurück zu `/build`.
4. Preview-URL aus dem PR holen: `gh pr view --json url,statusCheckRollup` oder aus dem Vercel-Kommentar im PR.

## 1. Prüfung durch den Subagent

Starte über das Agent-Werkzeug den Subagent `reviewer` mit diesem Auftrag (Werte einsetzen):

> Prüfe Feature PROJ-X. Spec: `features/PROJ-X-….md`. Branch: `feat/PROJ-X-…`. Vergleiche gegen `origin/main`. Preview: <url>. Liefere deinen Bericht im vereinbarten Format.

Der Subagent ändert keine Dateien und liefert eine Liste von Befunden zurück.

## 2. Prüfung durch den Nutzer

Gib dem Nutzer die Preview-URL und eine kurze Klickliste: je Akzeptanzkriterium ein Satz, was er tun und was er sehen soll, plus Handy-Ansicht. Frag nach allem, was ihm auffällt. Seine Befunde kommen mit Schwere in denselben Bericht.

## 3. Bericht schreiben

Ersetze in der Spec den Abschnitt `## Prüfbericht` (oder lege ihn an) mit Datum, geprüftem Commit (`git rev-parse --short HEAD`) und den Befunden:

```markdown
## Prüfbericht
Geprüft am 2026-05-04, Commit abc1234, Preview https://…

- [ ] **High** AC-2: Bestätigung erscheint nicht auf Mobil (tests/e2e/…:12)
- [ ] **Medium** Fehlermeldung verrät, ob eine E-Mail registriert ist (src/app/…/actions.ts:40)
- [x] **Low** Abstand im Formular → als PROJ-9 in den Backlog
```

Schweregrade:
- **Critical:** Sicherheitslücke, Datenverlust, Feature unbrauchbar
- **High:** ein Akzeptanzkriterium ist nicht erfüllt, Kernfunktion kaputt
- **Medium:** Fehler mit Umweg, falsches Verhalten bei Edge Cases
- **Low:** Kosmetik, kleine Unschönheiten

Medium und Low entscheidet der Nutzer: jetzt beheben, als neues Feature in den Backlog (Datei mit Status `backlog`, Befund abhaken mit Verweis) oder bewusst akzeptieren (abhaken mit Begründung).

## 4. Ergebnis

- **Offene Critical oder High:** Status zurück auf `in-build`, `npm run specs`, Commit `docs(PROJ-X): Prüfbericht – Befunde offen`, push. Nächster Schritt: `/build PROJ-X` im Fix-Modus.
- **Keine offenen Critical oder High:** Status bleibt `in-review`, `npm run specs`, Commit `docs(PROJ-X): Prüfbericht – freigabebereit`, push.

In beiden Fällen den Bericht auch als PR-Kommentar posten: `gh pr comment --body-file <datei>`.

Nächster Schritt bei bestandener Prüfung: `/release PROJ-X`, sobald du das Feature freigibst.
