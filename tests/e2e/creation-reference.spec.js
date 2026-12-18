import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { getSkinsByGender } from "../../src/data/skins.js";
import { createStarterKit } from "../../src/data/starterKit.js";

const screenshots = "test-results/reference-layout";

async function openCreation(page) {
  await page.goto("/");
  await page.getByRole("button", { name: /Создать персонажа/ }).click();
  await expect(page.locator(".skin-card")).toHaveCount(5);
}

async function getGeometry(page) {
  return page.locator(".creation-reference__class-layout").evaluate((layout) => {
    const rect = (element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return {
        x: Math.round(x),
        y: Math.round(y),
        width: Math.round(width),
        height: Math.round(height),
      };
    };
    return {
      cards: [...layout.querySelectorAll(".skin-card")].map(rect),
      detail: rect(layout.querySelector(".creation-detail")),
    };
  });
}

test("all ten approved selections retain the five-card layout and accurate live details", async ({
  page,
}) => {
  await mkdir(screenshots, { recursive: true });
  await openCreation(page);
  const baseline = await getGeometry(page);
  const [first, second, third, fourth, fifth] = baseline.cards;
  expect(first.y).toBe(second.y);
  expect(first.y).toBe(third.y);
  expect(fourth.y).toBe(fifth.y);
  expect(fourth.y).toBeGreaterThanOrEqual(first.y + first.height);
  expect(fourth.width).toBeGreaterThan(first.width);
  expect(fifth.width).toBeGreaterThan(second.width);
  expect(Math.abs(first.width - second.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(fourth.width - fifth.width)).toBeLessThanOrEqual(1);
  expect(baseline.detail.x).toBeGreaterThanOrEqual(third.x + third.width);

  for (const gender of ["female", "male"]) {
    await page.getByRole("button", { name: gender === "male" ? "Мужской" : "Женский" }).click();
    for (const skin of getSkinsByGender(gender)) {
      const card = page.getByRole("button", { name: `Выбрать класс ${skin.name}`, exact: true });
      await card.click();
      await expect(card).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".skin-card[aria-pressed=true]")).toHaveCount(1);
      await expect(page.locator(".creation-detail")).toHaveAttribute("data-class-id", skin.classId);
      await expect(page.locator(".creation-detail__name")).toHaveText(skin.name);
      await expect(card).toHaveAttribute("data-skin-id", skin.id);
      await expect(card.locator(".skin-card__image")).toHaveAttribute(
        "src",
        new RegExp(`/creation/${gender}-reference\\.webp`),
      );
      await expect(card.locator(".skin-card__image")).toHaveAttribute("alt", skin.name);
      await expect
        .poll(() =>
          page
            .locator(".skin-card__image")
            .evaluateAll((images) => images.every((img) => img.complete && img.naturalWidth > 0)),
        )
        .toBe(true);
      const kit = createStarterKit(skin.classId);
      await expect(page.locator(".creation-detail__weapon")).toHaveAttribute(
        "data-weapon-type",
        kit.equipment.weapon1.weaponType,
      );
      await expect(page.locator(".creation-detail__weapon")).toHaveText(kit.equipment.weapon1.name);
      for (const stat of ["attack", "defense", "health"]) {
        await expect(page.locator(`[data-stat="${stat}"]`)).toHaveText(String(skin.stats[stat]));
      }
      await expect(page.locator(".creation-detail__equipment [role=img]")).toHaveCount(3);
      const geometry = await getGeometry(page);
      // The chosen class changes the gold frame, not the frame size or position.
      expect(geometry.cards.map(({ x, width, height }) => [x, width, height])).toEqual(
        baseline.cards.map(({ x, width, height }) => [x, width, height]),
      );
      expect(geometry.detail.x).toBe(baseline.detail.x);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
      await page.screenshot({
        path: `${screenshots}/creation-${skin.id}.png`,
        fullPage: true,
        animations: "disabled",
      });
    }
  }
  await page.getByRole("button", { name: "Женский" }).click();
  await expect(page.getByRole("button", { name: "Выбрать класс Фехтовальщица" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".creation-detail__name")).toHaveText("Фехтовальщица");
});

test("creation controls validate the nickname and adapt to compact phone widths", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openCreation(page);
  await page.getByRole("button", { name: "Создать персонажа", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Никнейм должен");
  await page.getByRole("button", { name: "Случайное имя" }).click();
  const nickname = page.getByLabel("Никнейм");
  await expect(nickname).not.toHaveValue("");
  const first = await nickname.inputValue();
  await page.getByRole("button", { name: "Случайное имя" }).click();
  await expect(nickname).not.toHaveValue(first);
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.getByRole("button", { name: "Женский" }).click();
  await page.getByRole("button", { name: "Выбрать класс Мастерица катаны" }).click();
  let geometry = await getGeometry(page);
  expect(geometry.detail.x).toBeGreaterThan(geometry.cards[2].x);
  await page.screenshot({
    path: `${screenshots}/creation-360.png`,
    fullPage: true,
    animations: "disabled",
  });
  await page.setViewportSize({ width: 320, height: 640 });
  geometry = await getGeometry(page);
  expect(geometry.detail.y).toBeGreaterThanOrEqual(geometry.cards[3].y + geometry.cards[3].height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
  await page.screenshot({
    path: `${screenshots}/creation-320.png`,
    fullPage: true,
    animations: "disabled",
  });
  await page.getByRole("button", { name: "Создать персонажа", exact: true }).click();
  await expect(page.locator(".player-hud__crest img")).toHaveAttribute(
    "src",
    /portrait-female-katana/,
  );
  await page.reload();
  await page.getByRole("button", { name: /Продолжить/ }).click();
  await expect(page.locator(".player-hud__crest img")).toHaveAttribute(
    "src",
    /portrait-female-katana/,
  );
});

test("approved artwork and each action remain within the reference-proportion viewport", async ({
  page,
}) => {
  await mkdir(screenshots, { recursive: true });
  await page.setViewportSize({ width: 412, height: 655 });
  await openCreation(page);
  await page.getByRole("button", { name: "Женский" }).click();
  await page.getByRole("button", { name: "Выбрать класс Мечница" }).click();
  await expect(page.locator(".creation-choice__frame")).toHaveCount(5);
  await expect
    .poll(() =>
      page
        .locator(".creation-reference img")
        .evaluateAll((images) => images.every((img) => img.complete && img.naturalWidth > 0)),
    )
    .toBe(true);
  for (const selector of [
    ".creation-reference__submit",
    ".creation-reference__back",
    ".creation-detail",
    ".creation-reference__control-row",
  ]) {
    const boxes = await page.locator(selector).evaluateAll((els) =>
      els.map((el) => {
        const rect = el.getBoundingClientRect();
        return [rect.left, rect.right, window.innerWidth];
      }),
    );
    expect(boxes.every(([left, right, width]) => left >= 0 && right <= width + 1)).toBe(true);
  }
  await page.screenshot({
    path: `${screenshots}/creation-reference-aspect.png`,
    fullPage: true,
    animations: "disabled",
  });
});
