import { tourDuration, tourProgressAt, tourTimeAtProgress } from "./journeyTour.js";

export function createJourneyPlayback() {
  let progress = 0, target = 0, time = 0;
  let manual = false, manualUntil = 0;
  let autoplay = true;
  let pendingWrap = 0;

  function interact(now) {
    // Yield before the browser applies wheel/touch/keyboard scrolling.
    if (!manual) target = progress;
    manual = true;
    manualUntil = now + 1200;
  }

  return {
    interact,
    setAutoplay(enabled) {
      if (autoplay === enabled) return;
      autoplay = enabled;
      if (!manual) {
        target = progress;
        time = tourTimeAtProgress(progress);
      }
    },
    seek(position, now) {
      interact(now);
      pendingWrap = 0;
      target = Math.max(0, Math.min(1, position));
    },
    wrap(direction, now) {
      interact(now);
      pendingWrap = direction;
      target = direction > 0 ? 1 : 0;
    },
    step(elapsed, now, { reading = false, held = false, reducedMotion = false } = {}) {
      const dt = Math.max(0, Math.min(elapsed, .05));
      if (reducedMotion) {
        progress = target = time = 0;
        manual = false;
        pendingWrap = 0;
        return { progress, syncScroll: false };
      }
      if (manual && !pendingWrap && !held && now >= manualUntil) {
        time = tourTimeAtProgress(target);
        manual = false;
      }
      if (autoplay && !manual && !held && !reading) {
        time += dt;
        if (time >= tourDuration) {
          // End and start are the same scene. Never ease backwards through the tour.
          time %= tourDuration;
          progress = 0;
        }
        target = tourProgressAt(time);
      }
      // The same frame-rate-independent damping applies during scroll and autoplay.
      progress += (target - progress) * (1 - Math.exp(-10 * dt));
      if (pendingWrap && Math.abs(progress - target) < .0001) {
        // Finish the arrival before rebasing native scroll onto the matching home pose.
        // Keep manual ownership so a continuing gesture can immediately start another lap.
        progress = target = pendingWrap > 0 ? 0 : 1;
        time = tourTimeAtProgress(progress);
        pendingWrap = 0;
        manualUntil = now + 1200;
        return { progress, syncScroll: true };
      }
      return { progress, syncScroll: !manual && !held };
    },
  };
}
