import { test, expect } from "@playwright/test";

test("mobile visual assets render and controls remain accessible", async ({ page }) => {
  test.setTimeout(60_000);
  page.setDefaultTimeout(8_000);
  await page.addInitScript(() => {
    Math.random = () => 0.99;
  });
  await page.goto("/");
  await expect
    .poll(() => page.locator(".welcome-landscape").evaluate((img) => img.naturalWidth))
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: /Создать персонажа/ }).click();
  await page.getByLabel("Никнейм").fill("Visual Hero");
  await page.getByRole("button", { name: "Создать персонажа", exact: true }).click();
  const tabs = page.getByRole("navigation", { name: "Разделы героя" });
  const nav = page.getByRole("navigation", { name: "Основная навигация" });
  console.log("Visual checkpoint: main navigation");
  const mapIcon = nav.getByRole("button", { name: "Карта", exact: true }).locator("img");
  await expect(mapIcon).toBeVisible();
  await expect.poll(() => mapIcon.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(nav).toBeInViewport();
  await tabs.getByRole("button", { name: "Персонаж" }).click();
  console.log("Visual checkpoint: portrait and equipment");
  const portrait = page.locator(".character-summary__portrait");
  await expect(portrait).toBeVisible();
  await expect.poll(() => portrait.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  const sword = page.locator(".equipment-slot--weapon1 .item-art--atlas");
  await expect(sword).toBeVisible();
  const loaded = await sword.evaluate(async (element) => {
    const url = getComputedStyle(element).backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
    if (!url) return false;
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
      return image.naturalWidth > 0;
    } catch {
      return false;
    }
  });
  expect(loaded).toBe(true);
  await expect(nav).toBeInViewport();
  console.log("Visual checkpoint: return to map");
  await tabs.getByRole("button", { name: "Карта", exact: true }).click();
  await page.getByRole("button", { name: "Лес, перейти" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Лес, текущее местоположение" })).toBeDisabled({
    timeout: 10000,
  });
  console.log("Visual checkpoint: forest");
  await tabs.getByRole("button", { name: "Локация" }).click();
  const forest = page.locator(".forest-location__image");
  await expect(forest).toBeVisible();
  await expect.poll(() => forest.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  const proportions = await forest.evaluate((img) => ({
    rendered: img.clientWidth / img.clientHeight,
    native: img.naturalWidth / img.naturalHeight,
  }));
  expect(proportions.rendered).toBeCloseTo(proportions.native, 1);
  console.log("Visual checkpoint: forest hotspot");
  await page.getByRole("button", { name: "Тоннель в корнях" }).click();
  await expect(page.locator(".interaction-panel")).toContainText("Тоннель в корнях");
});

test("relative Android asset paths work from a nested app document", async ({ page }) => {
  // Emulate WebViewAssetLoader's /assets/www/ mount while using the CI preview server.
  const nested = "/assets/www/";
  await page.route("**/assets/www/**", async (route) => {
    const url = new URL(route.request().url());
    url.pathname = "/" + url.pathname.slice(nested.length);
    await route.fulfill({ response: await route.fetch({ url: url.href }) });
  });
  await page.goto(nested + "index.html");
  const landscape = page.locator(".welcome-landscape");
  await expect.poll(() => landscape.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole("button", { name: /Создать персонажа/ }).click();
  await page.getByLabel("Никнейм").fill("Android Hero");
  await page.getByRole("button", { name: "Создать персонажа", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Разделы героя" })
    .getByRole("button", { name: "Персонаж" })
    .click();
  const portrait = page.locator(".character-summary__portrait");
  await expect.poll(() => portrait.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
  const sword = page.locator(".equipment-slot--weapon1 .item-art--atlas");
  await expect(sword).toBeVisible();
  expect(
    await sword.evaluate(async (element) => {
      const url = getComputedStyle(element).backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
      if (!url) return false;
      const image = new Image();
      image.src = url;
      try {
        await image.decode();
        return image.naturalWidth > 0;
      } catch {
        return false;
      }
    }),
  ).toBe(true);
});
