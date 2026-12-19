---
id: PROJ-3
title: Übersichtskarte
status: backlog
priority: P0
depends_on: [PROJ-1]
---

Eine Karte zeigt den Weg in vier Etappen mit allen Stationen und ihrer Ampelfarbe. Der Nutzer sieht auf einen Blick, wo er steht, und die nächste offene Station ist hervorgehoben.

**Anforderung des Betreibers (2026-12-19):** Keine lange Textansicht und keine Tabelle. Die Übersicht zeigt zuerst ein Bild der technischen Bausteine (Rechner, GitHub, Vercel, Supabase) und wie sie zusammenspielen, dann den Weg mit allen Schritten und dem aktuellen Stand. Von beiden aus springt man in die Details. Entwurf, Aufbau bestätigt, Farben und Feinschliff offen: https://claude.ai/artifact/9HbAsdQPu8D8k3drt7zcVb

**Entwicklungsablauf (2026-12-19):** Ein zweites Bild „So entsteht ein Feature“ zeigt die Skills der Vorlage als Ablauf: einmalig, pro Feature (mit Rückweg von Review zu Build) und jederzeit. Ein Klick auf einen Skill zeigt, wann und warum man ihn nutzt, was dabei herauskommt und welche Bausteine beteiligt sind. Daten aus `content/ablauf.yml` (PROJ-1), im bisherigen Entwurf noch nicht enthalten.
