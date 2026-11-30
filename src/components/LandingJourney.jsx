import { useEffect, useRef } from "react";
import glass from "../assets/journey/inside-glass.webp";
import canopy from "../assets/journey/under-fern.webp";
import dew from "../assets/journey/dewdrop.webp";

const shots = [
  { image: glass, alt: "Looking over the glass rim at slate steps winding through moss.", title: "Cushion moss", note: "The slate path winds between soft mounds of moss.", x: .53, y: .62, start: .13, end: .42, zoom: 1.75 },
  { image: canopy, alt: "A view from the moss floor up to the underside of a fern.", title: "Under the fern", note: "Look beneath the leaflet. A bead of water clings to its tip.", x: .49, y: .415, start: .37, end: .66, zoom: 1.2 },
  { image: dew, alt: "A single clear dewdrop holds a miniature reflection of the forest.", title: "A single drop", note: "Follow the clearing caught inside the droplet.", x: .50, y: .52, start: .61, end: .94, zoom: 1.28 },
];

const discoveries = [
  { title: "A carpet of moss", note: "Tiny cushions soften the forest floor. Look closely at the fine, feathery texture.", x: .64, y: .68 },
  { title: "Follow the slate", note: "Rough stepping stones draw a winding path through this miniature landscape.", x: .28, y: .59 },
  { title: "Look up into the fern", note: "Layer upon layer of delicate leaflets forms a canopy above the moss.", x: .61, y: .29 },
];

const cameraStops = [
  { at: 0, x: .5, y: .5, scale: 1.08, roll: -1.8 },
  { at: .22, x: .61, y: .60, scale: 1.22, roll: -1 },
  { at: .39, x: .61, y: .60, scale: 1.24, roll: -.8 },
  { at: .52, x: .32, y: .55, scale: 1.25, roll: 1.3 },
  { at: .66, x: .32, y: .55, scale: 1.27, roll: 1.5 },
  { at: .8, x: .60, y: .36, scale: 1.28, roll: -.8 },
  { at: .9, x: .60, y: .36, scale: 1.30, roll: -1 },
  { at: 1, x: .53, y: .5, scale: 1.32, roll: 0 },
];

function tourCamera(t) {
  const end = cameraStops.findIndex(stop => stop.at >= t);
  const b = cameraStops[Math.max(1, end)], a = cameraStops[Math.max(0, end - 1)];
  const mix = ramp(t, a.at, b.at);
  return Object.fromEntries(["x", "y", "scale", "roll"].map(key => [key, a[key] + (b[key] - a[key]) * mix]));
}

function placeCamera(image, camera, w, h) {
  const iw = image.naturalWidth || 1672, ih = image.naturalHeight || 941;
  const cover = Math.max(w / iw, h / ih);
  const width = iw * cover, height = ih * cover;
  const angle = camera.roll * Math.PI / 180;
  const c = Math.cos(angle), s = Math.sin(angle);
  const marginX = (Math.abs(c) * w + Math.abs(s) * h) / (2 * camera.scale * width);
  const marginY = (Math.abs(s) * w + Math.abs(c) * h) / (2 * camera.scale * height);
  const x = Math.max(marginX, Math.min(1 - marginX, camera.x));
  const y = Math.max(marginY, Math.min(1 - marginY, camera.y));
  Object.assign(image.style, {
    position: 'absolute', width: width + 'px', height: height + 'px',
    left: (w - width) / 2 + 'px', top: (h - height) / 2 + 'px',
    transformOrigin: '50% 50%',
    transform: `rotate(${camera.roll}deg) scale(${camera.scale}) translate(${-(x - .5) * width}px, ${-(y - .5) * height}px)`,
  });
  return (px, py) => {
    const dx = (px - x) * width * camera.scale, dy = (py - y) * height * camera.scale;
    return { x: w / 2 + dx * c - dy * s, y: h / 2 + dx * s + dy * c };
  };
}

const chapters = [
  { name: "The clearing", at: 0 },
  { name: "Moss & stone", at: .27 },
  { name: "Fern canopy", at: .68 },
  { name: "The dewdrop", at: .81 },
];

function seekChapter(at) {
  const element = document.querySelector(".landing-journey");
  const top = window.scrollY + element.getBoundingClientRect().top;
  window.scrollTo({ top: top + at * (element.offsetHeight - element.firstElementChild.clientHeight), behavior: "instant" });
}

function ForestDepth() {
  return <div className="forest-depth" aria-hidden="true">
    <div className="journey-sunshaft" />
    <div className="journey-motes">{Array.from({ length: 16 }, (_, i) =>
      <i key={i} style={{ left: ((i * 37 + 13) % 100) + "%", top: ((i * 23 + 7) % 100) + "%", "--drift": (i % 3 + 1), "--size": (i % 3 + 2) + "px" }} />
    )}</div>
    {["near", "far"].map(side => <svg key={side} className={"journey-frond " + side} viewBox="0 0 360 620">
      <path d="M30 620 Q180 340 280 20" fill="none" stroke="currentColor" strokeWidth="3" />
      {Array.from({ length: 13 }, (_, i) => {
        const y = 560 - i * 39, x = 60 + i * 16, size = 110 - i * 6;
        return <g key={i} fill="currentColor">
          <path d={`M${x} ${y} Q${x-size} ${y-5} ${x-size*.8} ${y-75} Q${x-20} ${y-58} ${x} ${y}`} />
          <path d={`M${x} ${y} Q${x+size} ${y-40} ${x+size*.9} ${y-105} Q${x+30} ${y-67} ${x} ${y}`} />
        </g>;
      })}
    </svg>)}
  </div>;
}

export function CameraViews() {
  return <>{shots.map(({ image, alt, title, note }, index) => (
    <figure className="camera-view" aria-hidden="true" key={title}>
      <img src={image} alt={alt} decoding="async" fetchPriority="low" />
      {index === 0 ? <>
        <svg className="tour-leader" aria-hidden="true"><path /><circle r="5" /></svg>
        <figcaption className="tour-notes">{discoveries.map((detail, i) => <div className="tour-note" key={detail.title} aria-hidden="true">
          <small>INSIDE THE TERRARIUM · 0{i + 1} / 03</small>
          <strong>{detail.title}</strong><span>{detail.note}</span>
          <div className="tour-chapters" aria-hidden="true">{discoveries.map((_, j) => <i className={i === j ? "active" : ""} key={j} />)}</div>
        </div>)}</figcaption>
      </> : <figcaption className="field-note"><strong>{title}</strong><span>{note}</span></figcaption>}
    </figure>
  ))}
    <ForestDepth />
    <nav className="journey-nav" aria-label="Terrarium walkthrough">
      {chapters.map(chapter => <button key={chapter.name} onClick={() => seekChapter(chapter.at)}>
        <span className="chapter-track" /><span>{chapter.name}</span>
      </button>)}
    </nav>
    <div className="journey-heading" aria-hidden="true"><span>A WORLD WITHIN</span><strong /></div>
  </>;
}

function ramp(value, start, end) {
  const n = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return n * n * (3 - 2 * n);
}

export default function LandingJourney({ children }) {
  const journey = useRef(null);
  useEffect(() => {
    const element = journey.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scene = element.querySelector(".forest-scene");
    const bowl = scene.querySelector(".forest-vessel");
    const views = [...element.querySelectorAll(".camera-view")];
    const intro = element.querySelector(".intro");
    const exit = element.querySelector(".journey-exit");
    const cue = element.querySelector(".journey-cue");
    let frame = 0;
    let progress = 0;
    let previousTime = 0;

    function update(time = performance.now()) {
      frame = 0;
      const stage = element.firstElementChild;
      const w = stage.clientWidth, h = stage.clientHeight;
      const distance = element.offsetHeight - h;
      const top = element.getBoundingClientRect().top;
      const target = motion.matches ? 0 : Math.min(1, Math.max(0, -top / Math.max(1, distance)));
      const dt = Math.min(250, previousTime ? time - previousTime : 16);
      previousTime = time;
      progress += (target - progress) * (1 - Math.exp(-dt / 110));
      if (motion.matches || target === 0 || Math.abs(target - progress) < .00015) progress = target;
      const p = progress < .13 ? progress : progress < .58 ? .13 + (progress - .13) / .45 * .24 : .37 + (progress - .58) / .42 * .63;
      const entering = ramp(p, 0, .22) * (1 - ramp(p, .53, .6));
      const opening = 1 - ramp(p, .005, .095) + ramp(p, .925, .985);
      const returning = ramp(p, .59, .61) * (1 - ramp(p, .91, .984));
      element.style.setProperty("--return-framing", Math.max(returning, 1 - opening));
      const x = bowl.offsetLeft + bowl.offsetWidth * .5;
      const y = bowl.offsetTop + bowl.offsetHeight * .56;
      scene.style.transformOrigin = x + "px " + y + "px";
      const returnScale = p > .6 ? 1.12 - .12 * ramp(p, .82, .985) : 1;
      const tx = (w / 2 - x) * entering, ty = (h / 2 - y) * entering;
      const sceneWidth = scene.clientWidth, sceneHeight = scene.clientHeight;
      const coveredHeight = sceneHeight + Math.max(0, h - sceneHeight) * entering;
      const bleed = 2 * entering;
      const sceneScale = Math.max(
        Math.pow(1.5, entering) * returnScale,
        (x + tx + bleed) / Math.max(1, x),
        (w - x - tx + bleed) / Math.max(1, sceneWidth - x),
        (y + ty + bleed) / Math.max(1, y),
        (coveredHeight - y - ty + bleed) / Math.max(1, sceneHeight - y),
      );
      scene.style.transform = `translate(${tx}px, ${ty}px) scale(${sceneScale})`;
      element.style.setProperty("--opening", opening);
      element.style.setProperty("--progress", p);
      const immersion = ramp(p, .15, .23) * (1 - ramp(p, .74, .85));
      element.style.setProperty("--immersion", immersion);
      element.style.setProperty("--travel", progress.toFixed(5));
      const chapterIndex = progress < .13 || progress > .96 ? 0 : progress < .6 ? 1 : progress < .77 ? 2 : 3;
      element.querySelectorAll(".journey-nav button").forEach((button, i) => {
        if (i === chapterIndex) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
        button.style.setProperty("--chapter-fill", i < chapterIndex ? 1 : i > chapterIndex ? 0 : Math.min(1, Math.max(0, (progress - [0,.13,.6,.77][i]) / [.13,.47,.17,.23][i])));
      });
      const heading = element.querySelector(".journey-heading");
      heading.style.opacity = ramp(p, .14, .18) * (1 - ramp(p, .23, .27));
      heading.querySelector("strong").textContent = "Small world. Extraordinary detail.";

      intro.inert = opening < .4;
      const navigation = element.querySelector(".journey-nav");
      navigation.inert = opening > .6;
      navigation.style.visibility = opening > .98 ? "hidden" : "visible";

      exit.hidden = !intro.inert;
      cue.hidden = p > .095 && p < .985;

      shots.forEach((shot, i) => {
        const view = views[i];
        const last = i === shots.length - 1;
        const transitionEnd = last ? .98 : shots[i + 1].start + .10;
        const active = p > shot.start && p < transitionEnd;
        view.style.visibility = active ? "visible" : "hidden";
        view.style.willChange = active ? "opacity" : "auto";
        if (!active) {
          view.setAttribute("aria-hidden", "true");
          return;
        }
        const blend = ramp(p, shot.start, shot.start + (i === 0 ? .05 : .10));
        const travel = Math.min(1, Math.max(0, (p - shot.start) / (transitionEnd - shot.start)));
        const scale = 1.06 * Math.pow(shot.zoom, travel);
        const image = view.firstElementChild;
        const roll = (i === 1 ? -1 : 1) * .7 * (1 - travel);
        let project;
        if (i === 0) {
          const tour = Math.min(1, (p - shot.start) / (shots[1].start - shot.start));
          const camera = tourCamera(tour);
          project = placeCamera(image, camera, w, h);
          const windows = [[.19, .40], [.49, .67], [.77, .94]];
          const notes = [...view.querySelectorAll('.tour-note')];
          let selected = -1, opacity = 0;
          notes.forEach((label, j) => {
            const [start, end] = windows[j];
            const fade = ramp(tour, start, start + .035) * (1 - ramp(tour, end - .035, end));
            label.style.opacity = fade;
            label.style.transform = `translateY(${(1 - fade) * 8}px)`;
            label.setAttribute('aria-hidden', String(fade < .5));
            if (fade > opacity) { selected = j; opacity = fade; }
          });
          const leader = view.querySelector('.tour-leader');
          leader.style.opacity = opacity;
          if (selected >= 0) {
            const detail = discoveries[selected];
            const { x: tx, y: ty } = project(detail.x, detail.y);
            const rect = notes[selected].getBoundingClientRect(), bounds = view.getBoundingClientRect();
            const lx = rect.left - bounds.left + rect.width / 2, ly = rect.top - bounds.top;
            leader.querySelector('path').setAttribute('d', `M ${lx} ${ly} L ${lx} ${ly - 24} L ${tx} ${ty}`);
            leader.querySelector('circle').setAttribute('cx', tx);
            leader.querySelector('circle').setAttribute('cy', ty);
          }
          view.setAttribute('aria-hidden', String(opacity < .5));
        } else {
          project = placeCamera(image, { x: .5 + (shot.x - .5) * travel, y: .5 + (shot.y - .5) * travel, scale, roll }, w, h);
        }
        view.style.opacity = blend;
        const reveal = ramp(p, shot.start, shot.start + (i === 0 ? .065 : .10));
        const originX = i === 1 ? 61 : 50, originY = i === 1 ? 29 : 52;
        const radius = Math.hypot(w, h) * reveal;
        view.style.maskImage = reveal < 1 ? `radial-gradient(circle at ${originX}% ${originY}%, black ${radius * .72}px, transparent ${radius}px)` : "none";

        if (last) {
          const radius = ramp(p, .81, .975) * Math.hypot(w,h) * .72;
          view.style.maskImage = radius > 0 ? 'radial-gradient(circle at 50% 50%, transparent ' + radius * .78 + 'px, black ' + radius + 'px)' : 'none';
          view.style.opacity = blend * (1 - ramp(p, .945, .98));
        }
        if (i === 0) return;
        const label = view.lastElementChild;
        const note = ramp(p, shot.start + .065, shot.start + .09) * (1 - ramp(p, shot.end - (last ? .15 : .075), shot.end - (last ? .115 : .04)));
        label.style.opacity = note;
        label.style.setProperty("--note-rise", ((1 - note) * 10) + 'px');
        const anchor = project(shot.x, shot.y);
        const compact = w <= 760 || (w <= 1024 && h > w);
        const leftLimit = compact ? label.offsetWidth / 2 + 12 : 12;
        const rightLimit = compact ? w - label.offsetWidth / 2 - 12 : w - label.offsetWidth - 60;
        label.style.left = Math.max(leftLimit, Math.min(rightLimit, anchor.x)) + 'px';
        label.style.top = Math.max(85, Math.min(h - label.offsetHeight - (compact ? 200 : 110), anchor.y)) + 'px';
        view.setAttribute("aria-hidden", String(note < .5));
      });
      if (progress !== target && progress !== 0) schedule();
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function wrap(direction, event) {
      if (motion.matches || !direction || event.ctrlKey || event.metaKey) return;
      const start = window.scrollY + element.getBoundingClientRect().top;
      const distance = element.offsetHeight - element.firstElementChild.clientHeight;
      const atEnd = window.scrollY >= start + distance - 1 && progress > .998;
      const atStart = window.scrollY <= start + 1 && progress < .002;
      if ((direction > 0 && atEnd) || (direction < 0 && atStart)) {
        event.preventDefault();
        progress = direction > 0 ? 0 : 1;
        window.scrollTo({ top: start + (direction > 0 ? 0 : distance), behavior: 'instant' });
        schedule();
      }
    }
    const wheel = event => wrap(event.deltaY, event);
    let touchY = null;
    const touchStart = event => { touchY = event.touches.length === 1 ? event.touches[0].clientY : null; };
    const touchMove = event => {
      if (touchY === null || event.touches.length !== 1) return;
      const y = event.touches[0].clientY;
      wrap(touchY - y, event);
      touchY = y;
    };
    const key = event => {
      if (event.target.closest('input,textarea,select,button,a,[contenteditable]')) return;
      if (['ArrowDown', 'PageDown', ' '].includes(event.key)) wrap(event.shiftKey ? -1 : 1, event);
      if (['ArrowUp', 'PageUp'].includes(event.key)) wrap(-1, event);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(scene);
    observer.observe(element);
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('touchstart', touchStart, { passive: true });
    window.addEventListener('touchmove', touchMove, { passive: false });
    window.addEventListener('keydown', key);
    motion.addEventListener("change", schedule);
    views.forEach(view => view.firstElementChild.addEventListener("load", schedule));

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('touchstart', touchStart);
      window.removeEventListener('touchmove', touchMove);
      window.removeEventListener('keydown', key);
      motion.removeEventListener("change", schedule);
      views.forEach(view => view.firstElementChild.removeEventListener("load", schedule));

    };
  }, []);
  return <div className="landing-journey" ref={journey}>{children}</div>;
}
