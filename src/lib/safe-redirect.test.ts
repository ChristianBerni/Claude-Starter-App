import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./safe-redirect";

describe("safeRedirectPath", () => {
  it("lässt relative Pfade durch", () => {
    expect(safeRedirectPath("/weg/werkzeuge/git")).toBe("/weg/werkzeuge/git");
  });

  it.each(["//evil.com", "/\\evil.com", "https://evil.com", "weg", "", null, undefined, 42])(
    "weist %s ab",
    (value) => {
      expect(safeRedirectPath(value)).toBe("/weg");
    },
  );
});
