import { test, expect } from "@playwright/test";

const files = [
  "floor-one-map",
  "swamp-location",
  "ruins-location",
  "forest-location",
  "dungeon-location",
  "meadow-location",
  "settlement-location",
  "start-city-location",
  "swamp-deep-path",
  "swamp-roots-burrow",
  "wild-boar",
];

test("all migrated WebP assets are served and decode in Chromium", async ({ page }) => {
  await page.goto("/");
  for (const name of files) {
    const result = await page.evaluate(async (file) => {
      const image = new Image();
      image.src = new URL(`ui/${file}.webp`, document.baseURI).href;
      await image.decode();
      return { width: image.naturalWidth, height: image.naturalHeight };
    }, name);
    expect(result.width, name).toBeGreaterThan(0);
    expect(result.height, name).toBeGreaterThan(0);
  }
});
