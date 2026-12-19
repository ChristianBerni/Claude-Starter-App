#!/usr/bin/env node
/**
 * Prüft alle Inhaltsdateien in content/ (PROJ-1).
 *
 *   node scripts/check-content.mjs [projektordner]
 *
 * Fehler führen zu Exit-Code 1, Mängel in Entwürfen sind nur Warnungen.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkContent } from "../src/lib/content.ts";

const root = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), ".."));
const { errors, warnings, finished, drafts } = checkContent(root);

if (warnings.length) {
  console.warn(`Warnungen in Entwürfen (${warnings.length}):`);
  for (const w of warnings) console.warn(`  - ${w.file}: ${w.message}`);
}
if (errors.length) {
  console.error(`Inhaltsprüfung fehlgeschlagen (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e.file}: ${e.message}`);
  process.exit(1);
}
const steps = `${finished} ${finished === 1 ? "fertiger Schritt" : "fertige Schritte"}`;
console.log(`Inhaltsprüfung ok (${steps}, ${drafts} ${drafts === 1 ? "Entwurf" : "Entwürfe"}).`);
