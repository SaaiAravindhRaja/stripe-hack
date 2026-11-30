import test from "node:test";
import assert from "node:assert/strict";
import { offer, options } from "../src/domain/kit.js";
import { matchTerrarium } from "../src/domain/quiz.js";

const answers = { light: "medium", temperature: "warm", care: "weekly", style: "colourful" };

test("a suitable plant and its style give a kit the studio can open", () => {
  const match = matchTerrarium(answers);
  assert.deepEqual(match.kit, { vessel: "dome", plant: "fittonia", ground: "slate" });
  assert.equal(offer(match.kit).price, 62);
  assert.equal(match.choseForConditions, false);
  assert.match(match.care, /bright indirect light/i);
});

test("room and care take priority over style and matches use the studio catalogue", () => {
  const lessCare = { ...answers, care: "fortnightly" };
  assert.deepEqual(matchTerrarium(lessCare).kit, { vessel: "dome", plant: "moss", ground: "slate" });
  assert.ok(matchTerrarium(lessCare).choseForConditions);
  assert.equal(matchTerrarium({ ...answers, temperature: "cool" }).kit.plant, "fern");

  for (const light of ["low", "medium"]) {
    for (const temperature of ["cool", "warm"]) {
      for (const care of ["weekly", "fortnightly"]) {
        for (const style of ["woodland", "minimal", "colourful", "any"]) {
          const { kit } = matchTerrarium({ light, temperature, care, style });
          for (const [field, value] of Object.entries(kit)) {
            assert.ok(Object.hasOwn(options[field], value));
          }
        }
      }
    }
  }
});

test("unsuitable placements offer guidance without a kit", () => {
  for (const scenario of [
    { changes: { light: "direct" }, guidance: /filtered daylight/i },
    { changes: { light: "dark" }, guidance: /grow light/i },
    { changes: { temperature: "outside" }, guidance: /steadier indoor temperature/i },
  ]) {
    const result = matchTerrarium({ ...answers, ...scenario.changes });
    assert.equal(result.kit, undefined);
    assert.match(result.guidance, scenario.guidance);
  }
});
