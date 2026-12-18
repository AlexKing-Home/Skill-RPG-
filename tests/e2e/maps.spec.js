import { test, expect } from "@playwright/test";

test("approved maps keep travel and every swamp sublocation interactive", async ({ page }) => {
  test.setTimeout(90_000);
  page.setDefaultTimeout(8_000);
  await page.addInitScript(() => {
    Math.random = () => 0.99;
  });
  await page.goto("/");
  await page.getByRole("button", { name: /Создать персонажа/ }).click();
  await page.getByLabel("Никнейм").fill("Map Review");
  await page.getByRole("button", { name: "Создать персонажа" }).click();
  const tabs = page.getByRole("navigation", { name: "Разделы героя" });
  console.log("Map checkpoint: single approved floor map");
  await expect(page.getByText("Карта мира", { exact: true })).toHaveCount(0);
  await expect(page.locator(".floor-map-art .map-art-image.is-ready")).toBeVisible();
  await expect(page.locator(".map-hotspot")).toHaveCount(7);
  await expect(page.locator(".travel-hero__label")).toHaveText("Вы здесь");
  await expect
    .poll(() => page.locator(".floor-map-art img").evaluate((img) => img.naturalWidth))
    .toBe(818);
  const hitTargets = await page.locator(".map-hotspot").evaluateAll((buttons) =>
    buttons.map((button) => {
      const ring = button.querySelector(".map-hotspot__ring");
      const box = ring.getBoundingClientRect();
      return (
        document
          .elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
          ?.closest(".map-hotspot") === button
      );
    }),
  );
  expect(hitTargets.every(Boolean)).toBe(true);
  await tabs.getByRole("button", { name: "Локация" }).click();
  console.log("Map checkpoint: swamp");
  await expect(page.locator(".swamp-point")).toHaveCount(10);
  await page.getByRole("button", { name: "Тропа в глубь болота. Перейти" }).click();
  await page.getByRole("button", { name: "Перейти", exact: true }).click();
  console.log("Map checkpoint: deep path");
  await expect(page.locator(".swamp-point")).toHaveCount(7);
  await page.getByRole("button", { name: "Рунические камни. Осмотреть" }).click();
  await page.getByRole("button", { name: "Осмотреть", exact: true }).click();
  await expect(page.locator(".interaction-panel__dialogue")).toContainText("Камни светятся");
  await page.getByRole("button", { name: "Вернуться на Болото" }).click();
  await expect(page.locator(".swamp-point")).toHaveCount(10);
  await page.getByRole("button", { name: "Нора среди корней. Перейти" }).click();
  await page.getByRole("button", { name: "Перейти", exact: true }).click();
  console.log("Map checkpoint: root burrow");
  await expect(page.locator(".swamp-point")).toHaveCount(8);
  await page.getByRole("button", { name: "Подземный водоём. Осмотреть" }).click();
  await page.getByRole("button", { name: "Осмотреть", exact: true }).click();
  await expect(page.locator(".interaction-panel__dialogue")).toContainText("Тихая вода");
  await page.getByRole("button", { name: "Вернуться на Болото" }).click();
  await tabs.getByRole("button", { name: "Карта" }).click();
  const ruins = page.getByRole("button", { name: "Руины, перейти" });
  await expect(ruins).toBeVisible();
  await ruins.scrollIntoViewIfNeeded();
  const ruinsMarker = await ruins.locator(".map-hotspot__ring").boundingBox();
  await page.mouse.click(
    ruinsMarker.x + ruinsMarker.width / 2,
    ruinsMarker.y + ruinsMarker.height / 2,
  );
  await expect(page.getByRole("button", { name: "Руины, текущее местоположение" })).toBeDisabled({
    timeout: 10000,
  });
  await tabs.getByRole("button", { name: "Локация" }).click();
  console.log("Map checkpoint: ruins");
  await expect(page.locator(".ruins-hotspot")).toHaveCount(9);
  await page.getByRole("button", { name: "Запечатанные врата" }).click();
  await page.getByRole("button", { name: "Осмотреть" }).click();
  await expect(page.locator(".interaction-panel__dialogue")).toContainText("каменный диск");
  await tabs.getByRole("button", { name: "Карта" }).click();
  const dungeon = page.getByRole("button", { name: "Подземелье, перейти" });
  await expect(dungeon).toBeVisible();
  await dungeon.scrollIntoViewIfNeeded();
  const dungeonMarker = await dungeon.locator(".map-hotspot__ring").boundingBox();
  await page.mouse.click(
    dungeonMarker.x + dungeonMarker.width / 2,
    dungeonMarker.y + dungeonMarker.height / 2,
  );
  await expect(
    page.getByRole("button", { name: "Подземелье, текущее местоположение" }),
  ).toBeDisabled({ timeout: 10000 });
  await tabs.getByRole("button", { name: "Локация" }).click();
  console.log("Map checkpoint: dungeon");
  await expect(page.locator(".dungeon-hotspot")).toHaveCount(9);
  await page.getByRole("button", { name: "Запертые врата" }).click();
  await page.getByRole("button", { name: "Осмотреть" }).click();
  await expect(page.locator(".interaction-panel__dialogue")).toContainText("решётка");
});

test("remaining approved locations load their own images and retain hotspots after cleanup", async ({
  page,
}) => {
  test.setTimeout(90_000);
  page.setDefaultTimeout(8_000);
  await page.addInitScript(() => {
    Math.random = () => 0.99;
  });
  const imageErrors = [];
  page.on("response", (response) => {
    if (response.status() >= 400 && /\.(?:webp|jpg|avif)(?:\?|$)/.test(response.url())) {
      imageErrors.push(response.url());
    }
  });
  await page.goto("/");
  await page.getByRole("button", { name: /Создать персонажа/ }).click();
  const skinImages = page.locator(".skin-card__image");
  await expect(skinImages).toHaveCount(5);
  await expect
    .poll(() =>
      skinImages.evaluateAll((images) =>
        images.every((img) => img.complete && img.naturalWidth > 0),
      ),
    )
    .toBe(true);
  await page.getByRole("button", { name: /Женский/ }).click();
  await expect
    .poll(() =>
      skinImages.evaluateAll((images) =>
        images.every((img) => img.complete && img.naturalWidth > 0),
      ),
    )
    .toBe(true);
  await page.getByRole("button", { name: /Мужской/ }).click();
  await page.getByLabel("Никнейм").fill("Cleanup Review");
  await page.getByRole("button", { name: "Создать персонажа", exact: true }).click();
  const tabs = page.getByRole("navigation", { name: "Разделы героя" });
  for (const [name, imageClass, markerClass, file] of [
    ["Луга", ".meadow-location__image", ".meadow-hotspot", "meadow.webp"],
    ["Стартовый город", ".start-city-location__image", ".city-hotspot", "city.webp"],
    ["Поселение", ".settlement-location__image", ".settlement-hotspot", "settlement.webp"],
  ]) {
    const mapTab = tabs.locator(".game-tab").filter({ hasText: "Карта" });
    await expect(mapTab).toBeVisible();
    if ((await mapTab.getAttribute("aria-pressed")) !== "true") {
      await mapTab.click();
    }
    console.log("Cleanup location checkpoint:", name);
    const destination = page.getByRole("button", { name: `${name}, перейти` });
    await expect(destination).toBeEnabled();
    await destination.scrollIntoViewIfNeeded();
    const marker = await destination.locator(".map-hotspot__ring").boundingBox();
    await page.mouse.click(marker.x + marker.width / 2, marker.y + marker.height / 2);
    await expect(
      page.getByRole("button", { name: `${name}, текущее местоположение` }),
    ).toBeDisabled({ timeout: 15_000 });
    await tabs.getByRole("button", { name: "Локация" }).click();
    const image = page.locator(imageClass);
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute("src", new RegExp(file.replace(".", "\\.")));
    await expect
      .poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0))
      .toBe(true);
    await expect.poll(() => page.locator(markerClass).count()).toBeGreaterThan(0);
  }
  expect(imageErrors).toEqual([]);
});
