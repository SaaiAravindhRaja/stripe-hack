import test from "node:test";
import assert from "node:assert/strict";
import { configure, initialKit, offer } from "../src/domain/kit.js";
test("prompt edits only named unambiguous options", () => {
  const { kit } = configure("a moss dome with pale sand", initialKit);
  assert.deepEqual(kit, { plant: "moss", vessel: "dome", ground: "sand" });
  assert.deepEqual(configure("fern or moss with bark", kit).kit, {
    ...kit,
    ground: "bark",
  });
  assert.deepEqual(configure("blue mountains", kit), { kit, applied: [] });
});
test("sample prices follow selections and never trigger payment", () => {
  assert.deepEqual(offer(initialKit), { price: 54, url: null });
  assert.equal(offer({ ...initialKit, vessel: "dome" }).price, 64);
});

test("a style request selects a coordinated kit and respects named parts", () => {
  const { kit, applied } = configure("Make it pretty make no mistakes", initialKit);
  assert.deepEqual(kit, { vessel: "dome", plant: "fittonia", ground: "sand" });
  assert.deepEqual(applied, ["Glass dome", "Nerve plant", "Pale sand"]);
  assert.equal(offer(kit).price, 60);
  assert.deepEqual(configure("a pretty woodland bowl with moss", kit).kit, {
    vessel: "bowl", plant: "moss", ground: "bark",
  });
  assert.equal(configure("minimal with a fern or moss", kit).kit.plant, kit.plant);
});

test("landscape prompts keep the selected miniature in the matching demo kit", () => {
  const { kit } = configure("Lantern garden with a glass bowl", initialKit);
  assert.deepEqual(kit, { vessel: "bowl", plant: "moss", ground: "sand", miniature: "lantern" });
  assert.deepEqual(offer(kit), { price: 53, url: null });
  assert.equal(configure("stone lantern", kit).kit.ground, "sand");
  assert.equal(configure("no miniature", kit).kit.miniature, "none");
  assert.equal(configure("fern crossing", kit).kit.miniature, "bridge");
  assert.equal(configure("bark", kit).kit.miniature, "lantern");
});
