import { test, expect } from "@playwright/test";

test("dashboard filters, search, keyboard shortcut and every local certificate", async ({ page, request }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("./?year=2026");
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
  await page.goto("./?year=2026");
  await expect(page.getByRole("heading", { name: "Learning, tracked." })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole("searchbox").fill("Cloud.ru");
  await expect(page.locator(".activity-card").first()).toBeVisible();
  await page.screenshot({ path: "test-results/mobile.png", fullPage: true });
});

test("neutral overview, theme and layout across breakpoints", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./?year=2026");
  await expect(page.getByRole("link", { name: "Reading Log home" })).toBeVisible();
  await expect(page.locator(".topbar, .hero, footer").filter({ hasText: /opsmon|Sergey|Frolov|MLOps Engineer/i })).toHaveCount(0);
  await expect(page.locator("#overview img")).toHaveCount(0);
  await expect(page).toHaveTitle("Reading Log — Learning, tracked.");
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check("610 80px Inter"))).toBeTruthy();
  for (const width of [1440, 1024, 768, 741, 600, 581, 390, 376, 320]) {
    await page.setViewportSize({ width, height: 970 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), String(width)).toBeLessThanOrEqual(width);
    if ([1440, 768, 390, 320].includes(width)) {
      await page.screenshot({ path: `test-results/overview-${width}.png` });
    }
  }
  await page.getByRole("button", { name: "Use light theme" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Use dark theme" })).toBeVisible();
  await expect(page.locator(".hero")).toHaveCSS("background-color", "rgb(250, 250, 250)");
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.screenshot({ path: "test-results/overview-light.png" });
  await page.setViewportSize({ width: 320, height: 970 });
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

test("classic template shares the log and works at its own address", async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./?year=2026");
  await page.getByRole("button", { name: "Use light theme" }).click();
  const titles = await page.locator(".activity-card h3").allTextContents();
  const certificate = await page.locator('a[href*="/certificates/"]').first().getAttribute("href");
  await page.getByRole("link", { name: "Classic view" }).click();
  await expect(page).toHaveURL(/\/classic\/\?year=2026$/);
  await page.reload();
  await expect(page).toHaveTitle("Reading Log · Classic");
  await expect(page.locator(".activity-card h3")).toHaveText(titles);
  await expect(page.locator("h1 span")).toHaveCSS("color", "rgb(0, 113, 227)");
  for (const width of [1440, 1024, 851, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 950 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), String(width)).toBeLessThanOrEqual(width);
    if ([1440, 390].includes(width)) await page.screenshot({ path: `test-results/classic-${width}.png` });
  }
  await expect(page.locator('a[href*="/certificates/"]').first()).toHaveAttribute("href", certificate);
  expect((await request.get(certificate)).status()).toBe(200);
  await page.getByRole("button", { name: /^Show October filter/ }).click();
  await expect(page.locator(".month-label > span")).toHaveText(["October"]);
  await page.getByRole("searchbox").fill("Cloud.ru");
  await expect(page.getByRole("heading", { name: "ML in production", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Default view" }).click();
  await expect(page.getByRole("button", { name: "Use dark theme" })).toBeVisible();
});

test("wave motion pauses outside the hero and respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./?year=2026");
  const waves = page.locator(".waves .glint");
  await expect(waves.first()).toBeAttached();
  const strand = page.locator(".waves path").first();
  const length = () => strand.evaluate(path => path.getTotalLength());
  const initial = await length();
  await expect.poll(length).not.toBe(initial);
  const right = page.locator(".waves path").last();
  const hero = await page.locator(".hero").boundingBox();
  await page.mouse.move(150, hero.y + 120);
  await expect(strand).toHaveAttribute("d", /Q/);
  await expect(right).toHaveAttribute("d", /C/);
  await page.mouse.move(hero.width - 120, hero.y + 260);
  await expect(right).toHaveAttribute("d", /Q/);
  await expect(strand).toHaveAttribute("d", /C/);
  await page.mouse.move(10, 15);
  await expect(right).toHaveAttribute("d", /C/);
  await page.getByRole("button", { name: "Use light theme" }).click();
  await expect(page.getByRole("button", { name: "Use dark theme" })).toBeVisible();
  await page.evaluate(() => document.querySelector("#activity").scrollIntoView({ behavior: "instant" }));
  await expect(page.locator(".chart")).toHaveClass(/entered/);
  await expect(waves).toHaveCount(0);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(waves.first()).toBeAttached();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(waves).toHaveCount(0);
  await page.mouse.move(150, hero.y + 120);
  await expect(strand).toHaveAttribute("d", /C/);
  await expect(page.locator(".hero h1 span").first()).toHaveCSS("animation-name", "none");
  await expect(page.locator(".hero h1")).toBeVisible();
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("summary, filters and month progress respect motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./?year=2026");
  const digit = page.locator(".stat b").first();
  await expect(digit).toHaveCSS("animation-name", "roll-digit");
  const cards = page.locator(".activity-card");
  await expect(page.locator(".stat strong").first()).toHaveText(String(await cards.count()));

  const filters = page.locator(".filters");
  await filters.evaluate(node => node.scrollIntoView({ behavior: "instant" }));
  const revealCount = () => filters.evaluate(async node => {
    node.querySelector(".filter:not(.is-active)").click();
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return document.getAnimations().filter(animation =>
      animation.constructor === Animation && animation.effect.target.matches(".activity-card")
    ).length;
  });
  const visible = await revealCount();
  expect(visible).toBeGreaterThan(0);
  expect(visible).toBeLessThan(await cards.count());

  const month = page.locator(".month-group").first();
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await month.evaluate(node => {
      const header = document.querySelector(".topbar").offsetHeight;
      const label = node.querySelector(".month-label").offsetHeight;
      const top = scrollY + node.getBoundingClientRect().top - header + (node.offsetHeight - label) / 2;
      window.scrollTo({ top, behavior: "instant" });
    });
    await expect.poll(() => month.evaluate(node =>
      parseFloat(getComputedStyle(node.querySelector(".month-label"), "::after").scale)
    )).toBeCloseTo(.5, 1);
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(digit).toHaveCSS("animation-name", "none");
  await filters.evaluate(node => node.scrollIntoView({ behavior: "instant" }));
  expect(await revealCount()).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./classic/?year=2026");
  await filters.evaluate(node => node.scrollIntoView({ behavior: "instant" }));
  expect(await revealCount()).toBe(0);
});

test("new year opens the archived journal and book without mixing totals", async ({ page }) => {
  await page.goto("./");
  const year = page.getByRole("combobox", { name: "Year" });
  await expect(year).toBeVisible();
  if (await page.locator(".folder").count()) {
    const folder = page.getByRole("link", { name: "Open 2026 archive" });
    const totals = await folder.locator("strong").allTextContents();
    for (const width of [320, 390, 741, 1440]) {
      await page.setViewportSize({ width, height: 940 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await folder.click();
    await expect(page.locator(".stat strong")).toHaveText(totals);
  } else {
    await year.selectOption("2026");
  }
  await expect(page).toHaveURL(/year=2026$/);
  await expect(year).toHaveValue("2026");
  await page.getByRole("searchbox").fill("Babushkin");
  const book = page.locator("#month-december .activity-card");
  await expect(book.locator("h3")).toHaveText("Machine Learning System Design");
  await expect(book).toContainText("Valerii Babushkin, Arseny Kravchenko");
  await expect(book.getByRole("link")).toHaveAttribute("href", "https://www.manning.com/books/machine-learning-system-design");
  await year.selectOption("2027");
  await expect(page).toHaveURL(/year=2027$/);
  await expect(page.locator(".activity-card").filter({ hasText: "Babushkin" })).toHaveCount(0);
  await page.getByRole("link", { name: "Classic view" }).click();
  await expect(year).toHaveValue("2027");
  await year.selectOption("2026");
  await expect(page.locator("#month-december")).toContainText("Valerii Babushkin");
});

test("archive cover opens and closes with keyboard and browser history", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("./?year=2027");
  const folder = page.getByRole("link", { name: "Open 2026 archive" });
  const back = page.getByRole("link", { name: "Back to 2027" });
  const year = page.getByRole("combobox", { name: "Year" });
  // Once 2027 has its own timeline there is no empty-year folder to animate.
  await expect(year).toHaveValue("2027");
  test.skip(await page.locator(".activity-card").count() > 0, "2027 has a timeline");
  await expect(folder).toBeVisible();
  await page.evaluate(() => {
    window.folds = [];
    document.addEventListener("animationstart", event => {
      if (event.animationName === "unfold") window.folds.push(event.pseudoElement);
    });
  });
  const settled = async (value) => {
    await expect(year).toHaveValue(value);
    await expect(page.locator("html")).not.toHaveAttribute("data-archive");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  };
  await folder.focus();
  await page.keyboard.press("Enter");
  await settled("2026");
  await expect(back).toBeFocused();
  await page.keyboard.press("Enter");
  await settled("2027");
  await expect(folder).toBeFocused();
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goBack();
  await settled("2026");
  await expect(back).toBeVisible();
  await page.goForward();
  await settled("2027");
  await expect(folder).toBeVisible();
  const open = "::view-transition-old(cover)";
  const close = "::view-transition-new(cover)";
  expect(await page.evaluate(() => window.folds)).toEqual([open, close, open, close]);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await folder.click();
  await settled("2026");
  await page.getByRole("searchbox").fill("Babushkin");
  await page.getByRole("link", { name: "Reading Log home" }).click();
  await settled("2027");
  await folder.click();
  await settled("2026");
  await expect(page.getByRole("searchbox")).toHaveValue("");
  expect(await page.evaluate(() => window.folds.length)).toBe(4);
  expect(errors).toEqual([]);
});
