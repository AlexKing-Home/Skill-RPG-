import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { validateWebp } from "../scripts/validate-art.mjs";

test("the approved navigation atlas and ornamental frames are complete WebP files", () => {
  for (const file of ["navigation.webp", "reference-nav-frame.webp", "reference-hud-frame.webp"]) {
    const image = readFileSync(new URL(`../public/ui/refresh/${file}`, import.meta.url));
    validateWebp(image, file);
  }
});

test("all game tabs and the single bottom navigation stay rendered", () => {
  const screen = readFileSync(
    new URL("../src/screens/CharacterScreen.jsx", import.meta.url),
    "utf8",
  );
  const css = readFileSync(new URL("../src/styles/navigation.css", import.meta.url), "utf8");
  const bottom = readFileSync(new URL("../src/components/BottomNav.jsx", import.meta.url), "utf8");
  assert.doesNotMatch(screen, /activeTab\s*!==\s*["']location["']/);
  assert.match(screen, /<BottomNav/);
  assert.match(screen, /active=\{activeTab\}/);
  assert.match(screen, /onChange=\{handleTabChange\}/);
  assert.match(bottom, /ui\/refresh\/navigation\.webp/);
  assert.match(css, /reference-nav-frame\.webp/);
  assert.doesNotMatch(css, /ui\/navigation\/|bottom-nav--character|--nav-tabs-/);
  assert.match(css, /grid-template-columns:\s*repeat\(5, minmax\(0, 1fr\)\)/);
});
