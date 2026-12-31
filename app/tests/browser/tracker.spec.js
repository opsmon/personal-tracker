import { test, expect } from "@playwright/test";

test("dashboard filters, search, keyboard shortcut and every local certificate", async ({ page, request }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "Learning, tracked." })).toBeVisible();
  const cards = page.locator(".activity-card");
  const allCount = await cards.count();
  expect(allCount).toBeGreaterThan(0);
  await page.getByRole("button", { name: /^Courses \d/ }).click();
  await expect(page.locator(".activity-card .type-label")).toHaveText(Array(await cards.count()).fill("Course"));
  await page.getByRole("button", { name: /^Show October filter/ }).click();
  await expect(page.locator(".month-label > span")).toHaveText(["October"]);
  const search = page.getByRole("searchbox", { name: "Search activities" });
  await search.fill("Cloud.ru");
  await expect(page.getByRole("heading", { name: "ML in production", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Fundamentals of ML Systems and Data Processing", exact: true })).toBeVisible();
  await search.fill("no-matching-activity-xyz");
  await expect(page.getByText("No matching activities found.")).toBeVisible();
  await search.fill("");
  await page.getByRole("button", { name: /^Clear October filter/ }).click();
  await page.getByRole("button", { name: /^All \d/ }).click();
  await expect(cards).toHaveCount(allCount);
  await search.blur();
  await page.keyboard.press(process.platform === "darwin" ? "Meta+k" : "Control+k");
  await expect(search).toBeFocused();

  const certificates = page.locator('a[href^="/"][href*="/certificates/"]');
  expect(await certificates.count()).toBeGreaterThan(0);
  for (const link of await certificates.all()) {
    const url = await link.getAttribute("href");
    expect(url).toMatch(/\/certificates\/\d{4}\/.*\.pdf$/);
    const response = await request.get(url);
    expect(response.status(), url).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/pdf");
    expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
  }
  expect(errors).toEqual([]);
});

test("mobile timeline fits the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "Learning, tracked." })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole("searchbox").fill("Cloud.ru");
  await expect(page.locator(".activity-card").first()).toBeVisible();
  await page.screenshot({ path: "test-results/mobile.png", fullPage: true });
});

test("opsmon overview, theme and layout across breakpoints", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await expect(page.locator(".portrait img")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check("610 80px Inter"))).toBeTruthy();
  expect(await page.locator(".portrait img").evaluate(img => img.naturalWidth)).toBe(460);
  for (const width of [1440, 1024, 768, 741, 600, 390, 320]) {
    await page.setViewportSize({ width, height: 970 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), String(width)).toBeLessThanOrEqual(width);
    if ([1440, 768, 390, 320].includes(width)) {
      await page.screenshot({ path: `test-results/overview-${width}.png` });
    }
  }
  await page.getByRole("button", { name: "Use light theme" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Use dark theme" })).toBeVisible();
  await expect(page.locator(".hero")).toHaveCSS("background-color", "rgb(12, 12, 12)");
  await page.locator(".glossary summary").click();
  await expect(page.locator(".glossary article[lang=ru]")).toBeVisible();
  await page.getByRole("button", { name: /^Show October filter/ }).click();
  await page.getByRole("button", { name: "Remove October filter" }).click();
  await expect(page.locator(".month-group")).not.toHaveCount(1);
  await page.getByRole("searchbox").fill("no-matching-activity-xyz");
  await page.locator(".stat").filter({ hasText: "Books read" }).click();
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(page.locator(".activity-card .type-label").first()).toHaveText("Book");
  await expect(page.locator(".activity-card .type-label")).toHaveText(
    Array(await page.locator(".activity-card").count()).fill("Book")
  );
  await expect(page).toHaveURL(/#timeline$/);
  await page.screenshot({ path: "test-results/timeline-light.png" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await page.getByRole("navigation").getByText("Timeline").click();
  await page.screenshot({ path: "test-results/timeline-dark.png" });
});
