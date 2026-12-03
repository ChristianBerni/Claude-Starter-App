import { expect, test } from "@playwright/test";

// @smoke-Tests laufen nach jedem Produktions-Deployment. Klein und schnell halten.
test("@smoke Startseite lädt", async ({ page }) => {
  const res = await page.goto("/");
  expect(res?.ok()).toBeTruthy();
  await expect(page.locator("h1")).toBeVisible();
});

test("@smoke Health-Endpoint antwortet", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.ok()).toBeTruthy();
  expect((await res.json()).status).toBe("ok");
});
