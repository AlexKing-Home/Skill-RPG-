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
  console.log("Map checkpoint: world overview");
  await page.getByText("Карта мира", { exact: true }).click();
  await expect(page.getByRole("img", { name: "Обзорная карта мира" })).toBeVisible();
  await expect
    .poll(() =>
      page.getByRole("img", { name: "Обзорная карта мира" }).evaluate((img) => img.naturalWidth),
    )
    .toBeGreaterThan(0);
  await page.getByText("Карта мира", { exact: true }).click();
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
  await page.getByRole("button", { name: "Руины, перейти" }).focus();
  await page.keyboard.press("Enter");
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
  await page.getByRole("button", { name: "Подземелье, перейти" }).focus();
  await page.keyboard.press("Enter");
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
