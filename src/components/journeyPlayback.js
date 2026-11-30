import { tourDuration, tourProgressAt, tourTimeAtProgress } from "./journeyTour.js";

export function createJourneyPlayback() {
  let progress = 0, target = 0, time = 0;
  let manual = false, manualUntil = 0;
  let autoplay = true;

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
      target = Math.max(0, Math.min(1, position));
    },
    step(elapsed, now, { reading = false, held = false, reducedMotion = false } = {}) {
      const dt = Math.max(0, Math.min(elapsed, .05));
      if (reducedMotion) {
        progress = target = time = 0;
        manual = false;
        return { progress, syncScroll: false };
      }
      if (manual && !held && now >= manualUntil) {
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
      return { progress, syncScroll: !manual && !held };
    },
  };
}
