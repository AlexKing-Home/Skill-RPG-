import { test, expect } from "@playwright/test";

const SAVE_KEY = "skill-rpg.save.v1";
const BACKUP_KEY = "skill-rpg.save.backup.v1";

async function createHero(page) {
  await page.goto("/");
  await page.getByRole("button", { name: /Создать персонажа/ }).click();
  await page.getByLabel("Никнейм").fill("Review Hero");
  await page.getByRole("button", { name: "Создать персонажа" }).click();
  await expect(page.getByRole("navigation", { name: "Разделы героя" })).toBeVisible();
  await expect.poll(() => page.evaluate((key) => !!localStorage.getItem(key), SAVE_KEY)).toBe(true);
}

async function openStats(page) {
  await page
    .getByRole("navigation", { name: "Разделы героя" })
    .getByRole("button", { name: "Персонаж" })
    .click();
  await page
    .getByRole("navigation", { name: "Основная навигация" })
    .getByRole("button", { name: "Характеристики" })
    .click();
}

test("two real tabs cannot overwrite newer progress; local export still works", async ({
  page,
  context,
}) => {
  await createHero(page);
  const stale = await context.newPage();
  await stale.goto("/");
  await stale.getByRole("button", { name: /Продолжить/ }).click();
  await openStats(page);
  await openStats(stale);
  await page.getByRole("button", { name: "Увеличить сила" }).click();
  await expect
    .poll(() =>
      page.evaluate((key) => JSON.parse(localStorage.getItem(key)).stats.strength, SAVE_KEY),
    )
    .toBe(1);
  const before = await page.evaluate(
    ([primary, backup]) => [localStorage.getItem(primary), localStorage.getItem(backup)],
    [SAVE_KEY, BACKUP_KEY],
  );
  await stale.getByRole("button", { name: "Увеличить ловкость" }).click();
  await expect(stale.getByRole("alert")).toContainText("Сохранение изменилось в другой вкладке");
  expect(await stale.evaluate(() => window.skillRpgCanExit())).toBe(false);
  await stale.getByText("Сохранения и перенос прогресса").click();
  await stale.getByRole("button", { name: "Экспорт текста" }).click();
  const exported = JSON.parse(await stale.getByLabel("Данные сохранения").inputValue());
  expect(exported.character.stats.agility).toBe(1);
  expect(
    await page.evaluate(
      ([primary, backup]) => [localStorage.getItem(primary), localStorage.getItem(backup)],
      [SAVE_KEY, BACKUP_KEY],
    ),
  ).toEqual(before);
  stale.once("dialog", (dialog) => dialog.accept());
  await stale.getByRole("button", { name: "Вернуться к актуальному сохранению" }).click();
  await stale.getByRole("button", { name: /Продолжить/ }).click();
  await openStats(stale);
  await expect(stale.getByLabel("Свободных очков: 9")).toBeVisible();
});

test("bad import does not replace progress and a corrupt primary is recovered", async ({
  page,
}) => {
  await createHero(page);
  await page.evaluate((key) => localStorage.setItem(key, "bad"), SAVE_KEY);
  await page.reload();
  await expect(page.getByRole("status")).toContainText("Восстановлена резервная копия");
  const before = await page.evaluate(
    ([primary, backup]) => [localStorage.getItem(primary), localStorage.getItem(backup)],
    [SAVE_KEY, BACKUP_KEY],
  );
  await page.getByText("Сохранения и перенос прогресса").click();
  await page
    .getByLabel("Данные сохранения")
    .fill(JSON.stringify({ ...JSON.parse(before[0]), inventory: [{ id: "bad" }] }));
  await page.getByRole("button", { name: "Импортировать" }).click();
  await expect(page.getByRole("status")).toContainText("Файл сохранения повреждён");
  expect(
    await page.evaluate(
      ([primary, backup]) => [localStorage.getItem(primary), localStorage.getItem(backup)],
      [SAVE_KEY, BACKUP_KEY],
    ),
  ).toEqual(before);
});

test("failed save warns and retry persists the uncommitted action", async ({ page }) => {
  await createHero(page);
  await openStats(page);
  await page.evaluate((key) => {
    const original = Storage.prototype.setItem;
    window.restoreStorageWrite = () => {
      Storage.prototype.setItem = original;
    };
    Storage.prototype.setItem = function (k, value) {
      if (k === key) throw new DOMException("quota", "QuotaExceededError");
      return original.call(this, k, value);
    };
  }, SAVE_KEY);
  await page.getByRole("button", { name: "Увеличить сила" }).click();
  await expect(page.getByRole("alert")).toContainText("Прогресс не записан");
  expect(await page.evaluate(() => window.skillRpgCanExit())).toBe(false);
  await page.evaluate(() => window.restoreStorageWrite());
  await page.getByRole("button", { name: "Повторить сохранение" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.skillRpgCanExit())).toBe(true);
  expect(
    await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).stats.strength, SAVE_KEY),
  ).toBe(1);
});

test("simultaneous writes from two tabs serialize and only one session wins", async ({
  page,
  context,
}) => {
  await createHero(page);
  const second = await context.newPage();
  await second.goto("/");
  await second.getByRole("button", { name: /Продолжить/ }).click();
  await Promise.all([openStats(page), openStats(second)]);
  await Promise.all([
    page.getByRole("button", { name: "Увеличить сила" }).click(),
    second.getByRole("button", { name: "Увеличить ловкость" }).click(),
  ]);
  await expect
    .poll(async () => {
      const counts = await Promise.all([
        page.getByRole("alert").count(),
        second.getByRole("alert").count(),
      ]);
      return counts.reduce((sum, count) => sum + count, 0);
    })
    .toBe(1);
  const [primary, backup] = await page.evaluate(
    ([p, b]) => [JSON.parse(localStorage.getItem(p)), JSON.parse(localStorage.getItem(b))],
    [SAVE_KEY, BACKUP_KEY],
  );
  expect(primary.stats.strength + primary.stats.agility).toBe(1);
  expect(backup.stats.strength + backup.stats.agility).toBe(0);
});
