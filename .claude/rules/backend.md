---
paths:
  - "src/app/api/**"
  - "src/app/**/actions.ts"
  - "src/lib/**"
  - "supabase/**"
---

# Backend-Regeln

## Datenbank
- Jede Schemaänderung ist eine Migration: `npm run db:new <name>` erzeugt die Datei in `supabase/migrations/`. Nie im Supabase-Dashboard von Hand ändern.
- Migrationen sind additiv: Tabellen und Spalten hinzufügen ist erlaubt. Umbenennen, Löschen oder Typ ändern nur in zwei Schritten über zwei Releases (erst neu hinzufügen und befüllen, später alt entfernen), weil Code und Datenbank nicht im selben Moment wechseln.
- Eine Migration, die auf `main` ist, wird nie mehr geändert. Korrekturen sind eine neue Migration.
- Neue Tabellen sind nicht automatisch über die Data API erreichbar (Supabase-Einstellung „Grant API access to new tables automatically“ ist aus). Jede Migration vergibt die Rechte ausdrücklich und knapp: `grant select, insert, … on table … to authenticated` (oder `anon`), nur was die Policies brauchen.
- Row Level Security auf jeder Tabelle, mit Policies für select, insert, update, delete. Ohne Policy ist der Zugriff gesperrt, und das ist gewollt.
- Fremdschlüssel mit passendem `on delete`, Indizes auf Spalten in where, order by und join.

## Server-Code
- Eingaben immer mit Zod validieren, bevor etwas passiert.
- Vor jedem Zugriff auf Nutzerdaten die Session prüfen (`supabase.auth.getUser()` auf dem Server, nicht `getSession()`).
- Supabase-Clients nur aus `src/lib/supabase/server.ts` und `client.ts`. Der Service-Role-Key wird nie im Browser verwendet und nie mit `NEXT_PUBLIC_` benannt.
- Listenabfragen mit `.limit()`, keine Abfragen in Schleifen.
- Fehler von Supabase immer behandeln, mit passendem HTTP-Status und einer Meldung ohne interne Details.
