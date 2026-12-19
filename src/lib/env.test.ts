import { afterEach, describe, expect, it, vi } from "vitest";

async function appEnv(nodeEnv: string, value: string) {
  vi.resetModules();
  vi.stubEnv("NODE_ENV", nodeEnv);
  vi.stubEnv("NEXT_PUBLIC_APP_ENV", value);
  return (await import("./env")).env.NEXT_PUBLIC_APP_ENV;
}

afterEach(() => vi.unstubAllEnvs());

describe("NEXT_PUBLIC_APP_ENV", () => {
  it("gilt ohne Angabe in einer gebauten App als Produktion, damit Entwürfe nie öffentlich werden", async () => {
    expect(await appEnv("production", "")).toBe("production");
    expect(await appEnv("development", "")).toBe("local");
  });

  it("übernimmt eine ausdrückliche Angabe", async () => {
    expect(await appEnv("production", "preview")).toBe("preview");
  });
});
