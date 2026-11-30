import test from "node:test";
import assert from "node:assert/strict";
import { createJourneyPlayback } from "../src/components/journeyPlayback.js";
import { tourProgressAt, tourTimeAtProgress } from "../src/components/journeyTour.js";

test("any scroll position can resume autoplay without jumping to a timed stop", () => {
  for (let i = 0; i <= 1000; i++) {
    const position = i / 1000;
    assert.ok(Math.abs(tourProgressAt(tourTimeAtProgress(position)) - position) < 1e-6);
  }
});

test("scroll input advances directly through autoplay dwell regions", () => {
  const playback = createJourneyPlayback();
  let previous = 0;
  for (let i = 0; i < 100; i++) {
    playback.seek(.25 + i * .001, i * 16);
    const frame = playback.step(.016, i * 16);
    assert.ok(frame.progress > previous);
    assert.equal(frame.syncScroll, false);
    previous = frame.progress;
  }
});

test("resuming autoplay retains damping even with an unsettled camera", () => {
  const playback = createJourneyPlayback();
  playback.seek(.9, 0);
  const before = playback.step(1 / 60, 1199);
  const after = playback.step(1 / 60, 1201);
  assert.equal(before.syncScroll, false);
  assert.equal(after.syncScroll, true);
  assert.ok(after.progress > before.progress);
  assert.ok(after.progress - before.progress < .15);
  assert.ok(after.progress < .5, "handoff must not snap to the .9 target");
});

test("scroll damping is consistent across refresh rates and reverses smoothly", () => {
  const results = [30, 60, 120].map(fps => {
    const playback = createJourneyPlayback();
    playback.seek(.7, 0);
    let frame;
    for (let i = 1; i <= fps; i++) frame = playback.step(1 / fps, i * 1000 / fps);
    const forward = frame.progress;
    playback.seek(.2, 1000);
    frame = playback.step(1 / fps, 1000 + 1000 / fps);
    assert.ok(frame.progress < forward && frame.progress > .2);
    return forward;
  });
  assert.ok(Math.max(...results) - Math.min(...results) < 1e-8);
});

test("held touches and reading pause autoplay; stalled frames cannot teleport", () => {
  const playback = createJourneyPlayback();
  playback.seek(.5, 0);
  for (let i = 0; i < 300; i++) {
    assert.equal(playback.step(1 / 60, i * 1000 / 60, { held: true }).syncScroll, false);
  }
  playback.interact(5000);
  assert.equal(playback.step(1 / 60, 6100).syncScroll, false);
  const before = playback.step(1 / 60, 6300, { reading: true }).progress;
  const after = playback.step(30, 36300, { reading: true }).progress;
  assert.ok(Math.abs(after - before) < .001);
});

test("loop wraps directly between matching home poses, never backwards through scenes", () => {
  const playback = createJourneyPlayback();
  let previous = 0, wraps = 0;
  for (let i = 1; i < 75 * 60; i++) {
    const { progress } = playback.step(1 / 60, i * 1000 / 60);
    if (progress < previous - .01) {
      assert.ok(previous > .9999 && progress < .0001);
      wraps++;
    }
    previous = progress;
  }
  assert.equal(wraps, 1);
});

test("autoplay toggle freezes in place, allows manual scrolling, and resumes there", () => {
  const playback = createJourneyPlayback();
  let frame;
  for (let i = 1; i <= 600; i++) frame = playback.step(1 / 60, i * 1000 / 60);
  const paused = frame.progress;
  playback.setAutoplay(false);
  for (let i = 601; i <= 900; i++) frame = playback.step(1 / 60, i * 1000 / 60);
  assert.equal(frame.progress, paused);
  playback.seek(.55, 15000);
  for (let i = 901; i <= 1200; i++) frame = playback.step(1 / 60, i * 1000 / 60);
  assert.ok(Math.abs(frame.progress - .55) < 1e-6);
  playback.setAutoplay(true);
  const resumed = playback.step(1 / 60, 20017).progress;
  assert.ok(resumed >= frame.progress && resumed - frame.progress < .001);
  for (let i = 1202; i <= 1500; i++) frame = playback.step(1 / 60, i * 1000 / 60);
  assert.ok(frame.progress > .55);
});
