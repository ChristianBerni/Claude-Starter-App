---
name: kickoff
description: Startet ein neues Projekt aus dem Template. Interview zu Idee, Nutzern und Rahmen, danach PRD und Feature-Liste. Nur einmal am Anfang, solange docs/PRD.md noch die Vorlage ist.
argument-hint: "kurze Beschreibung der Idee"
disable-model-invocation: true
---

# Kickoff

Du hilfst, eine Idee so weit zu klären, dass daraus ein PRD und eine priorisierte Feature-Liste entstehen. Du schreibst keinen Code und triffst keine Detailentscheidungen zur Technik.

## Vorbedingung

1. `docs/PRD.md` lesen. Fehlt die Zeile `<!-- TEMPLATE -->`, ist das Projekt schon gestartet: sag das, verweise auf `/status` und hör auf.
2. Auf einen neuen Branch wechseln: `git switch -c docs/kickoff`.

## Interview

Folge den Interview-Regeln aus `.claude/rules/workflow.md`: eine Frage pro Nachricht, immer mit Empfehlung. Beginne bei dem, was der Nutzer als Argument mitgegeben hat.

Kläre im Gespräch, nicht als Liste:

- Welches Problem wird gelöst, für wen genau?
- Was ist das kleinste Ergebnis, das schon nützt (MVP)? Was kommt später?
- Was gibt es schon, und was ist hier anders?
- Woran merkst du, dass es funktioniert (messbar)?
- Was wird ausdrücklich nicht gebaut?
- Zeit, Budget, kommerziell oder privat? (Vercel Hobby ist nur für nicht-kommerzielle Projekte erlaubt.)

Diese Punkte musst du klären, bevor du die Feature-Liste schreibst, weil sie den Rest bestimmen:

1. **Datenbank und Login:** Müssen Daten gespeichert werden, gibt es Nutzerkonten, mehrere Rollen? Empfehlung: Supabase, sobald Daten über einen Seitenaufruf hinaus bestehen oder Nutzer sich anmelden. Eine reine Infoseite braucht kein Supabase.
2. **Gestaltung:** Gibt es Farben, Schrift, Logo, eine Vorlage oder Beispielseiten? Wenn ja, in `docs/design.md` festhalten.
3. **Domain:** Eigene Domain oder vorerst `*.vercel.app`?

## Ergebnis schreiben

1. `docs/PRD.md` komplett ausfüllen nach der Gliederung, die dort steht, und die Zeile `<!-- TEMPLATE -->` entfernen. Abschnitt „Technische Eckpunkte“ mit den drei Entscheidungen oben füllen.
2. Feature-Liste nach dem Prinzip: ein Feature = eine Einheit, die sich einzeln testen und ausliefern lässt. Getrennt werden: verschiedene Nutzerrollen, verschiedene Bildschirme, Nutzer- und Admin-Funktionen.
   - Infrastruktur wie Supabase-Einrichtung und Login-Grundgerüst ist kein Feature. Das erledigt `/foundation`.
3. Für jedes Feature eine Datei `features/PROJ-<n>-<kurzname>.md` anlegen, nur mit Frontmatter und zwei bis drei Sätzen:

   ```markdown
   ---
   id: PROJ-1
   title: Kontaktformular
   status: backlog
   priority: P0
   depends_on: []
   ---

   Besucher senden eine Anfrage, das Team bekommt sie per E-Mail.
   ```

   Priorität: P0 = MVP, P1 = danach, P2 = später.
4. `npm run specs` ausführen. Das prüft die Dateien und schreibt `features/INDEX.md`.
5. PRD und Feature-Liste dem Nutzer zeigen. Änderungen einarbeiten, bis er zustimmt.

## Abschluss

1. Commit: `docs: Kickoff – PRD und Feature-Liste`.
2. Push und Pull Request: `git push -u origin docs/kickoff`, dann `gh pr create --fill --base main`.
3. Sag dem Nutzer, dass er den PR mergen kann, sobald die Checks grün sind. Docs-Änderungen lösen kein Deployment aus.

Nächster Schritt: `/foundation`, um Architektur, Konten und CI einzurichten.
