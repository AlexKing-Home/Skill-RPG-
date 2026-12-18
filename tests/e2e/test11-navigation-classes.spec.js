import { expect, test } from "@playwright/test";

test("new rapier hero starts from the narrow portrait class picker", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: /Создать персонажа/ }).click();
  await page.getByLabel("Никнейм").fill("Лира");
  await page.getByRole("button", { name: /Женский/ }).click();
  await expect(page.locator(".skin-card")).toHaveCount(5);
  await page.getByRole("button", { name: "Выбрать класс Фехтовальщица" }).click();
  await page.getByRole("button", { name: "Создать персонажа", exact: true }).click();
  const tabs = page.getByRole("navigation", { name: "Разделы героя" });
  await expect(tabs.getByRole("button")).toHaveCount(4);
  for (const name of ["Карта", "Локация", "Бой", "Персонаж"]) {
    const button = tabs.getByRole("button", { name, exact: true });
    await expect(button).toBeVisible();
    expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
  await tabs.getByRole("button", { name: "Локация" }).click();
  await expect(tabs.getByRole("button", { name: "Локация" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await tabs.getByRole("button", { name: "Персонаж" }).click();
  await expect(page.getByText("Фехтовальщица", { exact: true }).first()).toBeVisible();
});
