import test from "node:test";
import assert from "node:assert/strict";
import { canopyTransition, dewTransition, detailCamerasAt, returnFlightAt, tourDuration, tourProgressAt, tourStops } from "../src/components/journeyTour.js";

test("each macro reveal starts after a visible camera push", () => {
  for (const [image, resting, reveal] of [["moss", .55, canopyTransition[0]], ["fern", .70, dewTransition[0]], ["dew", .84, .90]]) {
    assert.ok(detailCamerasAt(reveal)[image].zoom > detailCamerasAt(resting)[image].zoom * 1.3);
  }
});

test("camera paths and the return portal stay continuous when scrubbing either way", () => {
  for (let step = 1; step <= 10000; step++) {
    const p = step / 10000;
    const before = detailCamerasAt(p - .0001), after = detailCamerasAt(p);
    for (const name of Object.keys(after)) {
      assert.ok(Math.abs(after[name].zoom - before[name].zoom) < .01);
      assert.ok(after[name].focus.every((value, index) => Math.abs(value - before[name].focus[index]) < .01));
    }
    const flight = returnFlightAt(p), prior = returnFlightAt(p - .0001);
    for (const name of Object.keys(flight)) {
      assert.ok(flight[name] >= 0 && flight[name] <= 1);
      assert.ok(Math.abs(flight[name] - prior[name]) < .01);
    }
  }
});

test("return settles into the opening copy and pose before the timeline wraps", () => {
  assert.deepEqual(returnFlightAt(1), { reveal: 1, settle: 1, copyOpacity: 1 });
  assert.equal(returnFlightAt(0).copyOpacity, 1);
  assert.deepEqual(tourStops.at(-1).title, tourStops[0].title);
  assert.equal(tourStops.at(-1).text, tourStops[0].text);
  assert.equal(tourDuration, 20);
  assert.equal(tourProgressAt(19), 1);
  assert.equal(tourProgressAt(tourDuration - .001), 1);
  assert.equal(tourProgressAt(tourDuration), tourProgressAt(0));
});
