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
