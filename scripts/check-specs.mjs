#!/usr/bin/env node
/**
 * Prüft alle Feature-Specs in features/ und erzeugt features/INDEX.md.
 *
 *   node scripts/check-specs.mjs           prüfen, Fehler bei veraltetem INDEX.md (CI)
 *   node scripts/check-specs.mjs --write   prüfen und INDEX.md neu schreiben (lokal, Skills)
 *
 * Regeln (siehe .claude/rules/workflow.md):
 * - Frontmatter: id, title, status, priority. Status aus STATUSES.
 * - ab "specified": Pflichtabschnitte, eindeutige AC-IDs, keine offenen blockierenden Fragen
 * - ab "in-build": jedes AC hat einen Test mit Titel "PROJ-X AC-n"
 * - "in-review" und "live": keine offenen Critical/High-Befunde im Prüfbericht
 * - "live": Abschnitt "## Go-live" vorhanden
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const STATUSES = ["backlog", "specified", "in-build", "in-review", "live"];
export const PRIORITIES = ["P0", "P1", "P2"];
export const REQUIRED_SECTIONS = [
  "Ziel",
  "User Stories",
  "Akzeptanzkriterien",
  "Edge Cases",
  "Außerhalb des Umfangs",
  "Lösungsskizze",
  "Offene Fragen",
  "Entscheidungen",
];

const rank = (status) => STATUSES.indexOf(status);

export function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: null, body: text };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (value.startsWith("[") && value.endsWith("]")) {
      value = value
        .slice(1, -1)
        .split(",")
        .map((v) => v.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      value = value.replace(/^["']|["']$/g, "");
    }
    data[kv[1]] = value;
  }
  return { data, body: m[2] };
}

/** Liefert den Text eines "## Titel"-Abschnitts bis zur nächsten "## "-Überschrift. */
export function section(body, title) {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((l) => l.trim() === `## ${title}`);
  if (start === -1) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^## /.test(l));
  return (end === -1 ? rest : rest.slice(0, end)).join("\n");
}

export function acIds(body) {
  const ac = section(body, "Akzeptanzkriterien") ?? "";
  return [...ac.matchAll(/\*\*(AC-\d+)\*\*/g)].map((m) => m[1]);
}

export function checkSpec({ file, text, testTitles }) {
  const errors = [];
  const { data, body } = parseFrontmatter(text);
  if (!data) return { errors: [`${file}: Frontmatter fehlt (--- id/title/status/priority ---)`], data: null };

  for (const key of ["id", "title", "status", "priority"]) {
    if (!data[key]) errors.push(`${file}: Feld "${key}" fehlt im Frontmatter`);
  }
  if (data.id && !/^PROJ-\d+$/.test(data.id)) errors.push(`${file}: id "${data.id}" hat nicht das Format PROJ-<Zahl>`);
  if (data.id && !path.basename(file).startsWith(`${data.id}-`))
    errors.push(`${file}: Dateiname muss mit "${data.id}-" beginnen`);
  if (data.status && !STATUSES.includes(data.status))
    errors.push(`${file}: Status "${data.status}" ungültig. Erlaubt: ${STATUSES.join(", ")}`);
  if (data.priority && !PRIORITIES.includes(data.priority))
    errors.push(`${file}: Priorität "${data.priority}" ungültig. Erlaubt: ${PRIORITIES.join(", ")}`);
  if (errors.length || rank(data.status) < rank("specified")) return { errors, data };

  for (const title of REQUIRED_SECTIONS) {
    if (section(body, title) === null) errors.push(`${file}: Abschnitt "## ${title}" fehlt`);
  }

  const ids = acIds(body);
  if (ids.length === 0) errors.push(`${file}: keine Akzeptanzkriterien im Format **AC-1** gefunden`);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) errors.push(`${file}: doppelte AC-IDs: ${[...new Set(dupes)].join(", ")}`);

  const open = section(body, "Offene Fragen") ?? "";
  const blocking = open.split(/\r?\n/).filter((l) => /^\s*- \[ \].*\(blockierend\)/i.test(l));
  if (blocking.length) errors.push(`${file}: ${blocking.length} offene blockierende Frage(n) in "## Offene Fragen"`);

  if (rank(data.status) >= rank("in-build")) {
    for (const ac of new Set(ids)) {
      const needle = `${data.id} ${ac}`;
      const covered = testTitles.some((t) => t.includes(`${needle}:`) || t.endsWith(needle));
      if (!covered) errors.push(`${file}: kein Test für ${needle} (Testtitel muss "${needle}: …" enthalten)`);
    }
  }

  if (rank(data.status) >= rank("in-review")) {
    const report = section(body, "Prüfbericht") ?? "";
    const severe = report.split(/\r?\n/).filter((l) => /^\s*- \[ \].*\b(Critical|High)\b/.test(l));
    if (severe.length) errors.push(`${file}: ${severe.length} offene(r) Critical/High-Befund(e) im Prüfbericht`);
  }

  if (data.status === "live" && section(body, "Go-live") === null)
    errors.push(`${file}: Status "live", aber Abschnitt "## Go-live" fehlt`);

  return { errors, data };
}

export function renderIndex(specs) {
  const rows = specs
    .filter((s) => s.data?.id)
    .sort((a, b) => Number(a.data.id.slice(5)) - Number(b.data.id.slice(5)))
    .map((s) => {
      const deps = Array.isArray(s.data.depends_on) ? s.data.depends_on.join(", ") : s.data.depends_on || "";
      return `| ${s.data.id} | [${s.data.title}](${path.basename(s.file)}) | ${s.data.status} | ${s.data.priority} | ${deps || "–"} |`;
    });
  const ids = specs.map((s) => Number(s.data?.id?.slice(5))).filter((n) => Number.isFinite(n));
  const next = ids.length ? Math.max(...ids) + 1 : 1;
  return [
    "# Feature-Übersicht",
    "",
    "> Wird von `npm run specs` erzeugt. Nicht von Hand bearbeiten: Der Status steht im Frontmatter der jeweiligen Spec.",
    "",
    `Status: ${STATUSES.join(" → ")}`,
    "",
    "| ID | Feature | Status | Priorität | Abhängig von |",
    "| --- | --- | --- | --- | --- |",
    ...rows,
    "",
    `Nächste freie ID: PROJ-${next}`,
    "",
  ].join("\n");
}

function walk(dir, pattern, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, pattern, out);
    else if (pattern.test(entry.name)) out.push(full);
  }
  return out;
}

export function collectTestTitles(root) {
  const files = [...walk(path.join(root, "tests"), /\.spec\.ts$/), ...walk(path.join(root, "src"), /\.test\.tsx?$/)];
  const titles = [];
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/\b(?:test|it|describe)(?:\.\w+)?\(\s*(["'`])(.+?)\1/g)) titles.push(m[2]);
  }
  return titles;
}

export function run(root, { write }) {
  const featuresDir = path.join(root, "features");
  const files = fs.existsSync(featuresDir)
    ? fs.readdirSync(featuresDir).filter((f) => /^PROJ-\d+-.+\.md$/.test(f)).map((f) => path.join(featuresDir, f))
    : [];
  const testTitles = collectTestTitles(root);
  const specs = files.map((file) => ({ file, ...checkSpec({ file: path.relative(root, file), text: fs.readFileSync(file, "utf8"), testTitles }) }));
  const errors = specs.flatMap((s) => s.errors);

  const seen = new Map();
  for (const s of specs) {
    if (!s.data?.id) continue;
    if (seen.has(s.data.id)) errors.push(`ID ${s.data.id} doppelt: ${path.basename(seen.get(s.data.id))} und ${path.basename(s.file)}`);
    seen.set(s.data.id, s.file);
  }

  const indexPath = path.join(featuresDir, "INDEX.md");
  const index = renderIndex(specs);
  const current = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, "utf8") : "";
  if (write) {
    fs.mkdirSync(featuresDir, { recursive: true });
    if (current !== index) fs.writeFileSync(indexPath, index);
  } else if (current !== index) {
    errors.push("features/INDEX.md ist veraltet. `npm run specs` ausführen und committen.");
  }
  return { errors, count: specs.length };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const { errors, count } = run(root, { write: process.argv.includes("--write") });
  if (errors.length) {
    console.error(`Spec-Prüfung fehlgeschlagen (${errors.length}):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`Spec-Prüfung ok (${count} Spec${count === 1 ? "" : "s"}).`);
}
