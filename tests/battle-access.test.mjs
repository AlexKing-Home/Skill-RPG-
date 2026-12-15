import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const characterScreenSource = await readFile(
  new URL("../src/screens/CharacterScreen.jsx", import.meta.url),
  "utf8",
);

const controllerSource = await readFile(new URL("../src/game/useGameSession.js", import.meta.url), "utf8");

test("battle tab always renders battle controls while encounters only add flee behavior", () => {
  assert.match(characterScreenSource, /else if \(activeTab === "battle"\) \{[\s\S]*?<BattleView/);
  assert.doesNotMatch(characterScreenSource, /<PlaceholderView type="battle"/);
  assert.doesNotMatch(
    characterScreenSource,
    /activeEncounter \? \([\s\S]*?<BattleView[\s\S]*?: \([\s\S]*?<PlaceholderView type="battle"/,
  );
  assert.match(characterScreenSource, /encounter=\{activeEncounter\}/);
  assert.match(characterScreenSource, /onFlee=\{activeEncounter \? handleFleeBattle : undefined\}/);
});

test("training mode uses battle controls without progression rewards", () => {
  assert.match(
    controllerSource,
    /const \[trainingMode, setTrainingMode\] = useState\(false\)/,
  );
  assert.match(controllerSource, /function handleStartTraining\(\)/);
  assert.match(controllerSource, /setTrainingMode\(true\)/);
  assert.match(
    characterScreenSource,
    /onSkillActivate=\{trainingMode \? \(\) => \(\{ activated: true \}\) : handleSkillActivate\}/,
  );
  assert.match(
    characterScreenSource,
    /onExitTraining=\{trainingMode \? handleEndTraining : undefined\}/,
  );
});
