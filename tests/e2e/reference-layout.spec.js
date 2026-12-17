import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const screenshots = "test-results/reference-layout";
test("reference overview and inventory preserve live equipment and navigation", async ({
  page,
}) => {
  await mkdir(screenshots, { recursive: true });
  await page.addInitScript(() => {
    Math.random = () => 0.99;
  });
  await page.goto("/");
  await expect(page.locator(".welcome-title-art img")).toBeVisible();
  await page.screenshot({ path: `${screenshots}/01-welcome.png` });
  await page.getByRole("button", { name: /Создать персонажа/ }).click();
  await expect(page.locator(".skin-card")).toHaveCount(3);
  await page.screenshot({ path: `${screenshots}/02-creation.png` });
  await page.getByLabel("Никнейм").fill("Грем");
  await page.getByRole("button", { name: "Создать персонажа", exact: true }).click();
  const nav = page.getByRole("navigation", { name: "Основная навигация" });
  await expect(nav.getByRole("button")).toHaveCount(5);
  await expect(page.locator(".floor-map-art .map-art-image.is-ready")).toBeVisible();
  await expect(page.locator(".floor-map-art .map-art-image")).toHaveCSS("opacity", "1");
  await expect(page.getByText("Карта мира", { exact: true })).toHaveCount(0);
  await page.screenshot({ path: `${screenshots}/03-map.png` });
  await nav.getByRole("button", { name: "Персонаж" }).click();
  await expect(page.locator(".character-summary__portrait")).toBeInViewport();
  await expect(page.locator(".equipment-slot")).toHaveCount(9);
  await expect(page.locator(".character-overview-panels")).toBeInViewport();
  await expect(nav.getByRole("button")).toHaveCount(5);
  await page.screenshot({ path: `${screenshots}/04-character.png` });
  await page.getByRole("button", { name: /Оружие 1: Учебный/ }).click();
  await page.getByRole("button", { name: "Снять", exact: true }).click();
  await nav.getByRole("button", { name: "Инвентарь" }).click();
  const categories = page.getByRole("navigation", { name: "Категории инвентаря" });
  await expect(categories.getByRole("button")).toHaveCount(6);
  await expect(page.locator(".inventory-tile:not(.inventory-tile--empty)")).toHaveCount(2);
  await categories.getByRole("button", { name: "Оружие", exact: true }).click();
  await expect(page.locator(".inventory-tile:not(.inventory-tile--empty)")).toHaveCount(1);
  await expect(page.locator(".inventory-item__copy")).toContainText("Учебный одноручный меч");
  await expect(page.locator(".inventory-item__stat")).toContainText("Атака");
  await page.getByLabel("Редкость предметов").selectOption("epic");
  await expect(page.locator(".inventory-view__empty")).toBeVisible();
  await page.getByLabel("Редкость предметов").selectOption("all");
  await page.getByRole("button", { name: "Вид списком" }).click();
  await expect(page.locator(".inventory-list--list")).toBeVisible();
  await page.getByRole("button", { name: "Вид сеткой" }).click();
  await page.screenshot({ path: `${screenshots}/05-inventory.png` });
  await page.getByRole("button", { name: "Надеть", exact: true }).click();
  await expect(page.locator(".inventory-message")).toContainText("экипирован");
  await nav.getByRole("button", { name: "Персонаж" }).click();
  await expect(page.getByRole("button", { name: /Оружие 1: Учебный/ })).toBeVisible();
  await page
    .getByRole("navigation", { name: "Разделы персонажа" })
    .getByRole("button", { name: "Мастерство" })
    .click();
  await expect(page.getByRole("heading", { name: "Мастерство", exact: true })).toBeVisible();
  await page.screenshot({ path: `${screenshots}/07-mastery.png` });
  const profileTabs = page.getByRole("navigation", { name: "Разделы персонажа" });
  await profileTabs.getByRole("button", { name: "Навыки" }).click();
  await expect(page.locator(".mastery-technique").first()).toBeVisible();
  await page.screenshot({ path: `${screenshots}/08-skills.png` });
  await profileTabs.getByRole("button", { name: "Характеристики" }).click();
  await expect(page.locator(".character-stat-row")).toHaveCount(9);
  await page.screenshot({ path: `${screenshots}/09-stats.png` });
});
test("active battle matches side portrait layout and all four directions fit", async ({ page }) => {
  await mkdir(screenshots, { recursive: true });
  await page.addInitScript(() => {
    Math.random = () => 0.01;
  });
  await page.goto("/");
  await page.getByRole("button", { name: /Создать персонажа/ }).click();
  await page.getByLabel("Никнейм").fill("Боец");
  await page.getByRole("button", { name: "Создать персонажа", exact: true }).click();
  await page.getByRole("button", { name: "Лес, перейти" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".battle-card__enemy")).toContainText("Дикий кабан", {
    timeout: 10000,
  });
  await expect(page.locator(".battle-card__enemy-art")).toBeVisible();
  const art = await page.locator(".battle-card__enemy-art").boundingBox();
  const details = await page.locator(".battle-card__details").boundingBox();
  expect(art.x + art.width).toBeLessThanOrEqual(details.x + 1);
  await expect(page.getByRole("button", { name: "Вниз", exact: true })).toBeInViewport();
  await page.screenshot({ path: `${screenshots}/06-battle.png` });
});
