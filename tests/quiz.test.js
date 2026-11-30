import test from "node:test";
import assert from "node:assert/strict";
import { offer, options } from "../src/domain/kit.js";
import { checkPlacement, matchTerrarium } from "../src/domain/quiz.js";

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
    { field: "light", value: "direct", reason: /overheat/i, guidance: /filtered daylight/i },
    { field: "light", value: "dark", reason: /too little light/i, guidance: /grow light/i },
    { field: "temperature", value: "outside", reason: /outside the range/i, guidance: /steadier indoor temperature/i },
  ]) {
    const changes = { [scenario.field]: scenario.value };
    const result = matchTerrarium({ ...answers, ...changes });
    assert.deepEqual(checkPlacement(changes), result);
    assert.equal(result.field, scenario.field);
    assert.equal(result.kit, undefined);
    assert.match(result.reason, scenario.reason);
    assert.match(result.guidance, scenario.guidance);
  }
  assert.equal(checkPlacement({ light: "low" }), null);
  assert.equal(checkPlacement({ light: "medium", temperature: "cool" }), null);
});
