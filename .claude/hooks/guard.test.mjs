import { describe, expect, it } from "vitest";
import { checkBash, isEnvFile } from "./guard.mjs";

describe("guard: git", () => {
  it.each([
    ["git commit -m x", "main"],
    ["git push", "main"],
    ["git push -u origin HEAD", "main"],
    ["git push origin main", "feat/PROJ-1-x"],
    ["git push origin HEAD:main", "feat/PROJ-1-x"],
    ["git push --force", "feat/PROJ-1-x"],
    ["git push -f origin feat/PROJ-1-x", "feat/PROJ-1-x"],
    ["git push origin +feat/PROJ-1-x", "feat/PROJ-1-x"],
    ["npm test && git push --force-with-lease", "feat/PROJ-1-x"],
  ])("blockiert %s auf %s", (cmd, branch) => {
    expect(checkBash(cmd, branch)).not.toBeNull();
  });

  it.each([
    ["git commit -m 'feat(PROJ-1): x'", "feat/PROJ-1-x"],
    ["git push -u origin HEAD", "feat/PROJ-1-x"],
    ["git push origin feat/PROJ-1-x", "main"],
    ["git status", "main"],
    ["git switch -c feat/PROJ-2-y", "main"],
    ["gh pr merge --squash --delete-branch", "feat/PROJ-1-x"],
  ])("erlaubt %s auf %s", (cmd, branch) => {
    expect(checkBash(cmd, branch)).toBeNull();
  });
});

describe("guard: env und supabase", () => {
  it("erkennt .env-Dateien", () => {
    expect(isEnvFile(".env.local")).toBe(true);
    expect(isEnvFile("/x/.env")).toBe(true);
    expect(isEnvFile(".env.example")).toBe(false);
  });

  it("blockiert Shell-Zugriff auf .env.local, nicht auf .env.example oder process.env", () => {
    expect(checkBash("cat .env.local", "feat/x")).not.toBeNull();
    expect(checkBash("cp .env.example .env.local", "feat/x")).not.toBeNull();
    expect(checkBash("cat .env.example", "feat/x")).toBeNull();
    expect(checkBash("grep -r process.env src", "feat/x")).toBeNull();
  });

  it("blockiert Produktions-Migration und Reset von Hand", () => {
    expect(checkBash("npx supabase db push --db-url postgres://x", "feat/x")).not.toBeNull();
    expect(checkBash("supabase db reset --linked", "feat/x")).not.toBeNull();
    expect(checkBash("npm run db:push:staging", "feat/x")).toBeNull();
  });
});
