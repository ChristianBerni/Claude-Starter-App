#!/usr/bin/env node
/**
 * PreToolUse-Hook: blockiert Aktionen, die den Prozess umgehen würden.
 * Exit-Code 2 = blockiert, die Meldung auf stderr sieht Claude und gibt sie weiter.
 *
 * Blockiert:
 * - git commit / git push auf main (oder master), auch "git push origin main" und "HEAD:main"
 * - Force-Push in jeder Form
 * - Lesen oder Ändern von .env-Dateien (außer .env.example)
 * - Ändern von Migrationen, die schon auf origin/main sind
 * - supabase db push gegen eine explizite --db-url und supabase db reset --linked
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PROTECTED = new Set(["main", "master"]);

function block(message) {
  process.stderr.write(`Blockiert durch .claude/hooks/guard.mjs: ${message}\n`);
  process.exit(2);
}

function git(args, cwd) {
  try {
    return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

/** .env, .env.local, .env.production … aber nicht .env.example */
export function isEnvFile(p) {
  const base = path.basename(p);
  return /^\.env(\..+)?$/.test(base) && base !== ".env.example";
}

export function checkBash(command, currentBranch) {
  const cmd = command.replace(/\s+/g, " ");
  const segments = cmd.split(/&&|\|\||;|\|/).map((s) => s.trim());

  for (const seg of segments) {
    if (/^git (-C \S+ )?push\b/.test(seg)) {
      if (/(\s|^)(--force(-with-lease)?(=\S+)?|-f|--force-if-includes)(\s|$)/.test(seg) || /\s\+\S+/.test(seg))
        return "Force-Push ist nicht erlaubt.";
      const args = seg.replace(/^git (-C \S+ )?push\s*/, "").split(" ").filter((a) => a && !a.startsWith("-"));
      const refspec = args[1] ?? "HEAD";
      const target = refspec.includes(":") ? refspec.split(":").pop() : refspec === "HEAD" ? currentBranch : refspec;
      if (PROTECTED.has(target?.replace(/^refs\/heads\//, "")))
        return "Push auf main ist nicht erlaubt. Arbeite auf einem Branch und öffne einen Pull Request.";
    }
    if (/^git (-C \S+ )?commit\b/.test(seg) && PROTECTED.has(currentBranch))
      return "Commits auf main sind nicht erlaubt. Erstelle zuerst einen Branch: git switch -c feat/PROJ-X-name";
    if (/\bsupabase db push\b.*--db-url/.test(seg)) return "supabase db push mit --db-url ist nicht erlaubt. Produktion wird nur über den Release-Workflow migriert.";
    if (/\bsupabase db reset\b.*--linked/.test(seg)) return "supabase db reset --linked löscht die verknüpfte Datenbank und ist nicht erlaubt.";
  }

  const envRef = cmd.match(/(?:^|[\s'"=/<>])(\.env(?:\.[\w.-]+)?)(?=$|[\s'"|;&<>)])/g) || [];
  if (envRef.map((m) => m.replace(/^[\s'"=/<>]/, "")).some(isEnvFile))
    return "Zugriff auf .env-Dateien über die Shell ist nicht erlaubt. Werte stehen in .env.example dokumentiert.";

  return null;
}

export function checkFileEdit(filePath, projectDir) {
  if (!filePath) return null;
  if (isEnvFile(filePath)) return "Ändern von .env-Dateien ist nicht erlaubt. Neue Variablen in .env.example dokumentieren.";
  const rel = path.relative(projectDir, path.resolve(projectDir, filePath)).split(path.sep).join("/");
  if (/^supabase\/migrations\/.+\.sql$/.test(rel)) {
    const onMain = git(["cat-file", "-e", `origin/main:${rel}`], projectDir) !== null;
    if (onMain) return `${rel} ist schon auf main und damit ausgeliefert. Lege eine neue Migration an: npm run db:new <name>`;
  }
  return null;
}

async function main() {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    process.exit(0);
  }
  const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const tool = input.tool_name;
  const ti = input.tool_input || {};

  let problem = null;
  if (tool === "Bash") {
    const branch = git(["rev-parse", "--abbrev-ref", "HEAD"], input.cwd || projectDir);
    problem = checkBash(ti.command || "", branch);
  } else if (["Edit", "Write", "MultiEdit", "NotebookEdit"].includes(tool)) {
    problem = checkFileEdit(ti.file_path || ti.notebook_path, projectDir);
  } else if (tool === "Read") {
    if (ti.file_path && isEnvFile(ti.file_path)) problem = "Lesen von .env-Dateien ist nicht erlaubt.";
  }
  if (problem) block(problem);
  process.exit(0);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main();
