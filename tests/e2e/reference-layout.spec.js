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
  const menuArt = page.locator(".welcome-title-art img");
  await expect(menuArt).toBeVisible();
  await expect(menuArt).toHaveCSS("filter", "none");
  await expect(menuArt).toHaveCSS("opacity", "1");
  await expect
    .poll(() => menuArt.evaluate((img) => [img.naturalWidth, img.naturalHeight]))
    .toEqual([850, 1850]);
  await page.getByRole("button", { name: "Настройки и сохранения" }).click();
  await expect(page.getByLabel("Данные сохранения")).toBeVisible();
  await page.getByRole("button", { name: "Настройки и сохранения" }).click();
  await expect(page.getByLabel("Данные сохранения")).not.toBeVisible();
  await page.screenshot({ path: `${screenshots}/01-welcome.png` });
  await page.getByRole("button", { name: /Создать персонажа/ }).click();
  await expect(page.locator(".skin-card")).toHaveCount(5);
  await page.screenshot({ path: `${screenshots}/02-creation.png` });
  await page.getByLabel("Никнейм").fill("Грем");
  await page.getByRole("button", { name: "Создать персонажа", exact: true }).click();
  const nav = page.getByRole("navigation", { name: "Основная навигация" });
  await expect(nav.getByRole("button")).toHaveCount(5);
  await expect(nav.locator(".bottom-nav__sprite")).toHaveCount(5);
  await expect(page.locator(".hud-resource--hp")).toHaveCount(0);
  await expect(page.locator(".hud-resource--stamina")).toBeVisible();
  await expect(page.locator(".hud-resource--exp")).toBeVisible();
  await expect(page.locator(".floor-map-art .map-art-image.is-ready")).toBeVisible();
  await expect(page.locator(".floor-map-art .map-art-image")).toHaveCSS("opacity", "1");
  await expect(page.getByText("Карта мира", { exact: true })).toHaveCount(0);
  const hudPortrait = page.locator(".player-hud__crest img");
  await expect(hudPortrait).toHaveAttribute("src", /portrait-male-swordsman/);
  const gameTabs = page.getByRole("navigation", { name: "Разделы героя" });
  await gameTabs.getByRole("button", { name: "Бой" }).click();
  await expect(hudPortrait).toHaveAttribute("src", /portrait-male-swordsman/);
  await expect(page.locator(".hud-resource--hp")).toHaveCount(0);
  await gameTabs.getByRole("button", { name: "Карта" }).click();
  await expect(page.locator(".floor-map-art .map-art-image.is-ready")).toBeVisible();
  await page.screenshot({ path: `${screenshots}/03-map.png` });
  await nav.getByRole("button", { name: "Персонаж" }).click();
  await expect(page.locator(".character-summary__portrait")).toBeInViewport();
  await expect(page.locator(".equipment-slot")).toHaveCount(9);
  await expect(page.locator(".hud-resource--hp")).toHaveCount(0);
  await expect(page.locator(".player-hud__crest img")).toHaveAttribute(
    "src",
    /portrait-male-swordsman/,
  );
  await expect(page.locator(".equipment-slot--empty .item-art--placeholder")).toHaveCount(5);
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
  await expect(hudPortrait).toHaveAttribute("src", /portrait-male-swordsman/);
  const grid = await page.locator(".inventory-list").boundingBox();
  const description = await page.locator(".inventory-item--selected").boundingBox();
  expect(description.y).toBeGreaterThanOrEqual(grid.y + grid.height);
  await expect(page.getByRole("heading", { name: "Требования" })).toBeVisible();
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
  await nav.getByRole("button", { name: "Главная" }).click();
  await expect(page.locator(".welcome-reference-save.has-save")).toBeVisible();
  await expect(page.locator(".welcome-landscape")).toBeVisible();
  await page.screenshot({ path: `${screenshots}/10-welcome-saved.png` });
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
  await expect(page.locator(".hud-resource--hp")).toBeVisible();
  await expect(page.locator(".hud-resource--stamina")).toBeVisible();
  const art = await page.locator(".battle-card__enemy-art").boundingBox();
  const details = await page.locator(".battle-card__details").boundingBox();
  expect(art.x + art.width).toBeLessThanOrEqual(details.x + 1);
  await expect(page.getByRole("button", { name: "Вниз", exact: true })).toBeInViewport();
  await page.screenshot({ path: `${screenshots}/06-battle.png` });
  await expect(page.locator(".battle-combo__slot")).toHaveCount(5);
  await page.getByRole("button", { name: "Влево", exact: true }).click();
  await page.getByRole("button", { name: "Вниз", exact: true }).click();
  await expect(page.locator(".battle-combo__slot.is-entered")).toHaveText(["←", "↓"]);
  await expect(page.locator(".battle-combo__timer-fill")).toBeVisible();
  await expect(page.locator(".battle-action")).toContainText(/Косой удар/i, { timeout: 4000 });
  await expect(page.locator(".battle-combo__slot.is-entered")).toHaveCount(0);
  await page.getByText("Журнал боя", { exact: true }).click();
  await expect(page.locator(".battle-log")).toContainText("Косой удар");
});

test("chosen female hero portrait remains identical on the map and every tab", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Создать персонажа/ }).click();
  await page.getByLabel("Никнейм").fill("Лира");
  await page.getByRole("button", { name: /Женский/ }).click();
  await page.locator(".skin-card").first().click();
  await page.getByRole("button", { name: "Создать персонажа", exact: true }).click();
  const portrait = page.locator(".player-hud__crest img");
  const nav = page.getByRole("navigation", { name: "Основная навигация" });
  const tabs = page.getByRole("navigation", { name: "Разделы героя" });
  for (const tab of ["Карта", "Инвентарь", "Персонаж", "Задания"]) {
    await nav.getByRole("button", { name: tab, exact: true }).click();
    await expect(portrait).toHaveAttribute("src", /portrait-female-swordsman/);
    await expect(page.locator(".hud-resource--hp")).toHaveCount(0);
    await expect(page.locator(".player-hud__coins")).toBeVisible();
  }
  await nav.getByRole("button", { name: "Карта", exact: true }).click();
  await tabs.getByRole("button", { name: "Локация" }).click();
  await expect(portrait).toHaveAttribute("src", /portrait-female-swordsman/);
  await expect(page.locator(".hud-resource--hp")).toHaveCount(0);
});

for (const [gender, genderLabel, classId, className, weaponName, weaponType] of [
  ["male", "Мужской", "swordsman", "Мечник", "Учебный одноручный меч", "oneHanded"],
  ["female", "Женский", "swordsman", "Мечница", "Учебный одноручный меч", "oneHanded"],
  ["male", "Мужской", "spearman", "Копейщик", "Учебное копьё", "spear"],
  ["female", "Женский", "spearman", "Копейщица", "Учебное копьё", "spear"],
  ["male", "Мужской", "assassin", "Убийца", "Учебный кинжал", "dagger"],
  ["female", "Женский", "assassin", "Убийца", "Учебный кинжал", "dagger"],
  ["male", "Мужской", "katana", "Мастер катаны", "Учебная катана", "katana"],
  ["female", "Женский", "katana", "Мастерица катаны", "Учебная катана", "katana"],
  ["male", "Мужской", "rapier", "Фехтовальщик", "Учебная рапира", "rapier"],
  ["female", "Женский", "rapier", "Фехтовальщица", "Учебная рапира", "rapier"],
]) {
  test(`creation restores ${gender}-${classId} with the proper weapon and saved portrait`, async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Создать персонажа/ }).click();
    await page.getByRole("button", { name: new RegExp(genderLabel) }).click();
    await expect(page.locator(".skin-card")).toHaveCount(5);
    await page.getByLabel("Никнейм").fill("Новый герой");
    await page.getByRole("button", { name: `Выбрать класс ${className}`, exact: true }).click();
    await expect(
      page.getByRole("button", { name: `Выбрать класс ${className}`, exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Создать персонажа", exact: true }).click();
    const hudPortrait = page.locator(".player-hud__crest img");
    await expect(hudPortrait).toHaveAttribute("src", new RegExp(`portrait-${gender}-${classId}`));
    const tabs = page.getByRole("navigation", { name: "Разделы героя" });
    await expect(tabs.locator(".game-tab__icon svg")).toHaveCount(4);
    for (const icon of await tabs.locator(".game-tab__icon").all()) {
      await expect(icon).toBeVisible();
      await expect(icon).toHaveCSS("opacity", "1");
    }
    for (const label of ["Карта", "Локация", "Бой"]) {
      await tabs.getByRole("button", { name: label, exact: true }).click();
      await expect(tabs.getByRole("button", { name: label, exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    }
    await tabs.getByRole("button", { name: "Персонаж", exact: true }).click();
    await expect(page.getByRole("navigation", { name: "Разделы персонажа" })).toBeVisible();
    await expect(page.getByRole("button", { name: new RegExp(weaponName) })).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            JSON.parse(localStorage.getItem("skill-rpg.save.v1"))?.equipment?.weapon1?.weaponType,
        ),
      )
      .toBe(weaponType);
    await page.reload();
    await page.getByRole("button", { name: /Продолжить/ }).click();
    await expect(hudPortrait).toHaveAttribute("src", new RegExp(`portrait-${gender}-${classId}`));
  });
}
