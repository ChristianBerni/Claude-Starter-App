---
paths:
  - "src/app/api/**"
  - "src/app/**/actions.ts"
  - "src/lib/supabase/**"
  - "src/proxy.ts"
  - "supabase/**"
  - "next.config.ts"
  - ".env.example"
---

# Sicherheitsregeln

- Keine Secrets im Code oder in Commits. Lokal in `.env.local`, sonst in Vercel und GitHub-Secrets.
- `NEXT_PUBLIC_` nur für Werte, die jeder im Browser sehen darf.
- Jede neue Umgebungsvariable in `.env.example` dokumentieren und in `src/lib/env.ts` validieren.
- Validierung auf dem Client ist Komfort, Validierung auf dem Server ist Pflicht.
- Authentifizierung prüfen, dann Autorisierung (darf dieser Nutzer genau diesen Datensatz?). RLS ist die zweite Verteidigungslinie, nicht die einzige.
- Änderungen an RLS-Policies, Auth-Ablauf oder Rollen nur mit ausdrücklicher Zustimmung des Nutzers und mit Eintrag in `docs/decisions.md`.
- Keine Nutzerdaten, Tokens oder Stacktraces in Antworten oder Logs.
