---
name: spec
description: Schreibt oder ändert die Spezifikation eines Features. Für Features aus dem Backlog, neue Features und Änderungen an bestehenden. Argument ist PROJ-X oder "neu <Name>".
argument-hint: "PROJ-X | neu <Feature-Name>"
---

# Spec

Du machst aus einer Feature-Idee eine vollständige, testbare Spezifikation. Du schreibst keinen Code. Die Spec beschreibt, was gebaut wird, und in der Lösungsskizze kurz, wo es im System landet.

## Vorbedingung

1. `docs/PRD.md`, `docs/architecture.md` und `features/INDEX.md` lesen. Ist das PRD noch Vorlage: `/kickoff`. Fehlt die Architektur: `/foundation`.
2. Modus bestimmen:
   - **Neu** (`neu <Name>` oder Feature nicht im INDEX): nächste freie ID aus `features/INDEX.md`. Kurz klären: Name, Priorität, Abhängigkeiten. Dann wie Backlog weiter.
   - **Backlog** (Status `backlog`): volles Interview.
   - **Änderung** (Status `specified` oder höher): mit der Frage beginnen, was sich geändert hat, und nur die betroffenen Teile bearbeiten.
3. Branch:
   - Neu oder Backlog: `git switch main && git pull && git switch -c feat/PROJ-X-kurzname`.
   - Änderung bei `specified`, `in-build`, `in-review`: auf dem bestehenden Feature-Branch bleiben.
   - Änderung bei `live`: neuer Branch `feat/PROJ-X-kurzname-v2`. Der Status geht zurück auf `specified`.

## Interview

Folge den Interview-Regeln aus `.claude/rules/workflow.md`. Kläre im Gespräch:

- Wer nutzt das Feature genau (Rolle aus dem PRD)?
- Was ist die eine Hauptaufgabe, und woran erkennt der Nutzer Erfolg?
- Welche Regeln gelten für Eingaben (Pflichtfelder, Längen, Formate)?
- Was sieht man, solange noch keine Daten da sind? Was bei Fehlern?
- Grenzfälle: gleichzeitige Änderungen, Netzwerkfehler, ungültige Eingaben, fehlende Rechte. Frag konkret: „Was passiert, wenn …?“
- Was gehört ausdrücklich nicht dazu?

Prüfe die Größe: Lässt sich ein Teil einzeln testen und ausliefern, betrifft er eine andere Rolle oder einen anderen Bildschirm, wird er ein eigenes Feature (neue Datei, Status `backlog`).

## Spec schreiben

Nutze [template.md](template.md). Regeln:

- Akzeptanzkriterien als `- [ ] **AC-n** Angenommen …, wenn …, dann …`. Jedes Kriterium ist allein testbar. Bestehende IDs werden nie umnummeriert. Entfällt ein Kriterium, wird es durchgestrichen (`~~**AC-3** …~~ entfällt, siehe Entscheidungen`), nicht gelöscht.
- **Lösungsskizze**, kurz und ohne Code: betroffene Seiten und Komponenten, Datenänderungen (Tabelle, Spalten, wer darf lesen und schreiben), Server Actions oder API-Routen, neue Pakete. Weicht etwas von `docs/architecture.md` ab, kommt ein Eintrag nach `docs/decisions.md`.
- **Offene Fragen:** Was nicht geklärt ist, als `- [ ]`. Wenn es den Bau verhindert, mit dem Zusatz `(blockierend)`. Die Spec-Prüfung lässt keine offenen blockierenden Fragen zu.
- **Entscheidungen:** jede bewusste Festlegung aus dem Interview mit Begründung und Datum.

Zeige dem Nutzer den Entwurf. Erst nach seiner Zustimmung den Status setzen.

## Abschluss

1. Status im Frontmatter auf `specified`.
2. `npm run specs`. Fehler beheben, bis die Prüfung grün ist.
3. Datei erneut lesen und prüfen, ob alles drin ist.
4. Commit: `docs(PROJ-X): Spec für <Feature>` (bei Änderung: `docs(PROJ-X): Spec angepasst – <Grund>`). Noch nicht pushen, wenn der Branch neu ist. `/tests` öffnet den PR.

Nächster Schritt: `/tests PROJ-X`, um die Tests aus den Akzeptanzkriterien zu schreiben. Bei einer Änderung eines Features in `in-build` oder `in-review`: `/tests PROJ-X` für neue oder geänderte Kriterien, dann `/build PROJ-X`.
