---
id: PROJ-13
title: Anleitung Etappe 4: Erste Änderung live
status: backlog
priority: P0
depends_on: [PROJ-1, PROJ-4, PROJ-20]
---

Der Nutzer bringt eine kleine Änderung mit dem Workflow der Vorlage (/spec, /tests, /build, /review, /release) über einen Pull Request mit Preview bis live. Dabei lernt er, dass der Merge allein nichts veröffentlicht: Live geht es erst über den Lauf *Release* (bei Migrationen nach seiner Freigabe unter *Actions → Review deployments*), mit abschließendem Smoke-Test. Das ist der Abschluss der Anleitung, im MVP per Selbstbestätigung.

**Skills erklären (2026-12-19):** Jeder Schritt ist mit seinem Skill verknüpft und erklärt, warum er an dieser Stelle kommt: erst festlegen, was entsteht (/spec), dann woran man den Erfolg misst (/tests), dann bauen, prüfen und veröffentlichen. Auch der Rückweg von /review zu /build und /status gehören dazu.

**Voraussetzung (2026-12-19):** Der Release-Workflow überspringt Änderungen, die nur `.md`-Dateien betreffen (`paths-ignore` in `.github/workflows/release.yml`). Vor den ersten Inhalten in einem eigenen Pull Request beheben, sonst gehen reine Schritt-Änderungen nicht live.
