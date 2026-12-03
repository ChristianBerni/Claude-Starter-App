<!-- TEMPLATE -->
# Architektur

> Diese Datei füllt `/foundation`. Kein Code, nur Struktur und Begründung. Pro Feature ergänzt `/spec` eine kurze Lösungsskizze in der Spec, größere Abweichungen kommen als Entscheidung nach `docs/decisions.md`.

## Seiten und Navigation
| Route | Zweck | Login nötig |
| --- | --- | --- |
| `/` | Startseite | nein |

## Datenmodell
Tabellen in Worten: Name, wichtigste Felder, Beziehungen. Je Tabelle: wer darf lesen, anlegen, ändern, löschen.

## Auth und Rollen
Anmeldeart (E-Mail und Passwort, Magic Link, OAuth), Rollen, was ohne Login sichtbar ist.

## Externe Dienste
E-Mail-Versand, Zahlung, Karten, Analytics: welcher Dienst, wofür, welche Umgebungsvariablen.

## Umgebungen
| | Lokal | Test (Preview) | Produktion |
| --- | --- | --- | --- |
| Code | eigener Branch | jeder Pull Request | `main` über den Release-Workflow |
| Datenbank | Supabase „staging“ | Supabase „staging“ | Supabase „prod“ |
| URL | `localhost:3000` | Vercel-Preview je PR | Produktions-Domain |
