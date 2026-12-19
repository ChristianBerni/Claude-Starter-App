---
id: PROJ-12
title: Anleitung Etappe 3: Projekt aufsetzen
status: backlog
priority: P0
depends_on: [PROJ-1, PROJ-4, PROJ-20]
---

Schritte vom öffentlichen Repo aus `app-template` („Use this template“) über das Öffnen in VS Code und den Start von Claude Code bis zu /kickoff und /foundation. Dazu gehören Preview- und Live-Umgebung, Supabase und CI sowie der richtige Umgang mit Geheimnissen. Quelle ist `docs/WORKFLOW.md` der Vorlage, Prüfung im MVP per Selbstbestätigung.

Erfahrungen und echte Rückfragen aus dem Einrichten von Startklar selbst stehen in `docs/lernprotokoll-fundament.md`. Wichtigste Erkenntnis: Jeder Schritt muss zeigen, wo man gerade ist, warum man ihn macht und wo er im Gesamtbild (Rechner, GitHub, Vercel, Supabase) steht.

**Skills erklären (2026-12-19):** Vor /kickoff erklärt ein eigener Schritt, was Skills sind, wo sie liegen (`.claude/skills/` im Repo aus der Vorlage), wo sie laufen (Claude Code) und warum sie eine feste Reihenfolge haben. Danach führen die Schritte durch /kickoff und /foundation.

**Voraussetzung (2026-12-19):** Der Release-Workflow überspringt Änderungen, die nur `.md`-Dateien betreffen (`paths-ignore` in `.github/workflows/release.yml`). Vor den ersten Inhalten in einem eigenen Pull Request beheben, sonst gehen reine Schritt-Änderungen nicht live.
