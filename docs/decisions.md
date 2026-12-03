# Entscheidungen

Technische Entscheidungen mit Begründung. Neueste oben. Produktentscheidungen zu einzelnen Features stehen in der jeweiligen Spec.

| Datum | Entscheidung | Begründung | Alternativen |
| --- | --- | --- | --- |
| (Template) | Vercel deployt `main` nicht selbst, das macht der Release-Workflow | Neuer Code darf erst nach der Datenbank-Migration live gehen | Vercel-Auto-Deploy mit manueller Migration |
| (Template) | Eine Test-Datenbank für lokal und alle Previews | Passt in den kostenlosen Supabase-Plan, keine Docker-Pflicht | Lokale Supabase mit Docker, Supabase Branching (kostenpflichtig) |
| (Template) | Status nur im Frontmatter der Spec, `features/INDEX.md` wird erzeugt | Eine Quelle, kein Auseinanderlaufen | Status in INDEX und Spec von Hand gepflegt |
