---
name: status
description: Zeigt, wo das Projekt steht, welche Features in welchem Status sind, was offen ist und welcher Befehl als Nächstes dran ist. Ändert nichts.
argument-hint: "optional: Frage"
---

# Status

Du liest nur und änderst nichts.

## Stand ermitteln

1. `docs/PRD.md`: Enthält es `<!-- TEMPLATE -->`? Dann ist die Antwort `/kickoff`, fertig.
2. `docs/architecture.md`: Noch Vorlage? Dann `/foundation`.
3. `npm run specs:check` und `features/INDEX.md`.
4. Offene Pull Requests und ihre Checks: `gh pr list --json number,title,headRefName,isDraft,statusCheckRollup`.
5. Aktueller Branch und ungesicherte Änderungen: `git status --short --branch`.

## Nächster Befehl je Feature

| Status | Bedingung | Nächster Befehl |
| --- | --- | --- |
| `backlog` | | `/spec PROJ-X` |
| `specified` | | `/tests PROJ-X` |
| `in-build` | offene Befunde im Prüfbericht | `/build PROJ-X` (Fix-Modus) |
| `in-build` | sonst | `/build PROJ-X` |
| `in-review` | kein Prüfbericht oder älter als der letzte Commit | `/review PROJ-X` |
| `in-review` | Prüfbericht ohne offene Critical/High | `/release PROJ-X` |
| `live` | | nichts, oder `/spec PROJ-X` für Änderungen |

Empfiehl genau einen nächsten Schritt: zuerst angefangene Arbeit abschließen (höchster Status zuerst), dann P0 vor P1 vor P2, dabei Abhängigkeiten beachten.

## Ausgabe

1. Eine Zeile zum Gesamtstand.
2. Tabelle der Features mit Status, PR und nächstem Befehl.
3. Auffälligkeiten: rote Checks, ungesicherte Änderungen, Fehler der Spec-Prüfung.
4. **Empfohlen:** der eine Befehl, der als Nächstes dran ist.

Hat der Nutzer eine Frage mitgegeben, beantworte sie zuerst.
