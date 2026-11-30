import * as T from "three";
import { tourStops, detailCamerasAt, canopyTransition, dewTransition, returnFlightAt } from "./journeyTour.js";
import { createJourneyPlayback } from "./journeyPlayback.js";
import forestUrl from "../assets/forest-clearing.webp";
import mobileUrl from "../assets/forest-clearing-mobile.webp";
import mobileNightUrl from "../assets/blue-hour-mobile.webp";
import nightUrl from "../assets/blue-hour.webp";
import bowlUrl from "../assets/fern-bowl-cutout.webp";
import mossUrl from "../assets/journey/inside-glass.webp";
import fernUrl from "../assets/journey/under-fern.webp";
import dewUrl from "../assets/journey/dewdrop.webp";
import mistUrl from "../assets/forest-mist.webp";

const fragmentShader = `
precision highp float;
varying vec2 vUv;
uniform sampler2D forest, night, mobile, mobileNight, bowl, moss, fern, dew, mist;
uniform float aspect, progress, time, dusk, reveal;
uniform vec2 pointer;
uniform vec3 imageAspects;
uniform vec3 mossCamera, fernCamera, dewCamera;
uniform vec2 returnFlight;

vec2 cover(vec2 uv, float imageAspect) {
  vec2 ratio = vec2(min(1., aspect / imageAspect), min(1., imageAspect / aspect));
  return (uv - .5) * ratio + .5;
}
vec3 detail(sampler2D photo, vec2 uv, float imageAspect, vec3 camera, float softness) {
  vec2 ratio = vec2(min(1., aspect / imageAspect), min(1., imageAspect / aspect));
  vec2 sampleUv = (uv - .5) * ratio / camera.z + camera.xy + pointer * .006;
  vec3 colour = texture2D(photo, clamp(sampleUv, .002, .998)).rgb;
  // Brief focus falloff hides the photographic handoff during the camera push.
  if (softness > .001) {
    vec2 spread = vec2(.005 / imageAspect, .005) * softness;
    colour *= .4;
    colour += texture2D(photo, clamp(sampleUv + spread, .002, .998)).rgb * .15;
    colour += texture2D(photo, clamp(sampleUv - spread, .002, .998)).rgb * .15;
    colour += texture2D(photo, clamp(sampleUv + vec2(spread.x,-spread.y), .002, .998)).rgb * .15;
    colour += texture2D(photo, clamp(sampleUv + vec2(-spread.x,spread.y), .002, .998)).rgb * .15;
  }
  return colour;
}
float aperture(vec2 uv, vec2 centre, float t) {
  if (t <= 0.) return 0.;
  if (t >= 1.) return 1.;
  float radius = length((uv - centre) * vec2(aspect, 1.));
  float reach = length(vec2(aspect, 1.));
  return 1. - smoothstep(t * reach - .09, t * reach + .09, radius);
}
vec3 clearing(vec2 uv) {
  bool portrait = aspect < 1.15;
  float push = smoothstep(.025, .17, progress) * (1. - smoothstep(.84, .90, progress));
  float arrivalZoom = 2.8 * smoothstep(.84, .90, progress) * (1. - returnFlight.y);
  float width = portrait ? min(.84, .52 / aspect * 1.112) : min(.47, .78 / aspect * 1.112);
  vec2 size = vec2(width, width * aspect / 1.112);
  vec2 centre = portrait ? vec2(.5, .4 + size.y * .5) : vec2(.68, .52);
  vec2 view = (uv - centre) / (1. + push * .55 + arrivalZoom + (1. - reveal) * .035) + centre;
  vec2 bgUv = cover((view - .5) / 1.035 + .5, 1.777) + pointer * .004;
  vec3 bg = mix(texture2D(forest, bgUv).rgb, texture2D(night, bgUv).rgb, dusk);
  if (portrait) {
    vec2 mobileUv = vec2((view.x - .5) * min(aspect,1.) + .5, view.y * .72);
    mobileUv += pointer * .004;
    bg = mix(texture2D(mobile, mobileUv).rgb, texture2D(mobileNight, mobileUv).rgb, dusk);
  }
  vec2 bowlCentre = centre + pointer * vec2(-.009, -.006);
  vec2 shadowCentre = bowlCentre - vec2(0., size.y * .44);
  vec2 shadowUv = (view - shadowCentre) / vec2(size.x * .46, size.y * .055);
  float shadow = exp(-dot(shadowUv, shadowUv) * 1.6);
  bg *= 1. - shadow * .76;
  vec2 objectUv = (view - bowlCentre) / size + .5;
  vec4 subject = texture2D(bowl, clamp(objectUv, 0., 1.));
  subject.a *= step(0., objectUv.x) * step(objectUv.x, 1.) * step(0., objectUv.y) * step(objectUv.y, 1.);
  subject.rgb *= mix(vec3(1.), vec3(.59,.70,.77), dusk);
  vec3 colour = mix(bg, subject.rgb, subject.a);
  // A moving foreground mist layer sits in front of the photographic subject.
  vec2 mistUv = vec2(view.x * .8 + .08 + sin(time * .06) * .035, (view.y - .06) * 2.4);
  vec4 haze = texture2D(mist, clamp(mistUv, 0., 1.));
  float hazeMask = (1. - smoothstep(.24,.48,view.y)) * smoothstep(-.04,.12,view.y);
  colour = mix(colour, haze.rgb, haze.a * hazeMask * .17);
  return colour;
}
void main() {
  vec2 uv = vUv;
  bool portrait = aspect < 1.15;
  vec2 centre = portrait ? vec2(.5,.67) : vec2(.68,.52);
  float entering = smoothstep(.17, .24, progress);
  float canopy = smoothstep(${canopyTransition.join(", ")}, progress);
  float droplet = smoothstep(${dewTransition.join(", ")}, progress);
  float canopyFocus = sin(canopy * 3.14159);
  float dropletFocus = sin(droplet * 3.14159);
  float returning = returnFlight.x;
  vec2 portalCentre = portrait ? vec2(.5,.68) : vec2(.66,.58);
  vec2 portalDelta = (uv - portalCentre) * vec2(aspect, 1.);
  float portalDistance = length(portalDelta);
  float portalRadius = returning * length(vec2(aspect, 1.));
  float portalFeather = mix(.06, .32, returning);
  float portalMask = 1. - smoothstep(portalRadius - portalFeather, portalRadius + portalFeather, portalDistance);
  portalMask *= smoothstep(0., .12, returning);
  portalMask = mix(portalMask, 1., smoothstep(.88, 1., returning));
  float lensEdge = exp(-pow((portalDistance - portalRadius) / .16, 2.)) * sin(returning * 3.14159);
  vec2 lensUv = uv + (uv - portalCentre) * lensEdge * .035;
  // The refractive edge travels across the image with each glass-like reveal.
  float wave = sin(entering * 3.14159) * .008;
  vec2 delta = uv - centre;
  vec2 warped = uv + normalize(delta + .0001) * wave * sin(length(delta) * 22. - entering * 8.);
  // Sample only visible layers so native-rate scrolling does not pay for hidden scenes.
  vec3 colour = vec3(0.);
  if (returning < 1.) {
    if (entering < 1.) colour = clearing(warped);
    if (entering > 0. && canopy < 1.) {
      vec3 mossColour = detail(moss, warped, imageAspects.x, mossCamera, canopyFocus);
      colour = mix(colour, mossColour, aperture(uv,centre,entering));
    }
    if (canopy > 0. && droplet < 1.) {
      vec3 fernColour = detail(fern, uv, imageAspects.y, fernCamera, max(canopyFocus, dropletFocus));
      colour = mix(colour, fernColour, canopy);
    }
    if (droplet > 0.) {
      vec3 dewColour = detail(dew, lensUv, imageAspects.z, dewCamera, max(dropletFocus, sin(returning * 3.14159) * .6));
      colour = mix(colour, dewColour, droplet);
    }
  }
  // Travel through the droplet's reflection, then pull back to the exact opening pose.
  // Grade the interior before compositing so the arriving dusk scene is not tinted twice.
  float interior = entering;
  colour *= mix(vec3(1.), vec3(.60,.73,.82), dusk * interior);
  if (returning > 0.) colour = mix(colour, clearing(lensUv), portalMask);
  colour += vec3(.045,.055,.025) * lensEdge;
  float edge = sin(entering * 3.14159) * exp(-pow(length(delta * vec2(aspect,1.)) - entering * length(vec2(aspect,1.)),2.) * 500.);
  colour += vec3(.12,.15,.08) * edge;
  colour *= .98 + .02 * smoothstep(0., .4, reveal);
  gl_FragColor = vec4(colour,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export async function createLandingScene(host, root, onMoment, onFailure) {
  const loader = new T.TextureLoader();
  const urls = { forest: forestUrl, night: nightUrl, mobile: mobileUrl, mobileNight: mobileNightUrl, bowl: bowlUrl, moss: mossUrl, fern: fernUrl, dew: dewUrl, mist: mistUrl };
  const textures = {};
  const loaded = await Promise.allSettled(Object.entries(urls).map(async ([name, url]) => {
    const texture = await loader.loadAsync(url);
    texture.colorSpace = T.SRGBColorSpace;
    textures[name] = texture;
  }));
  if (loaded.some(result => result.status === "rejected")) {
    Object.values(textures).forEach(texture => texture.dispose());
    throw new Error("Landing imagery could not load");
  }
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "low-power" }); }
  catch (error) { Object.values(textures).forEach(texture => texture.dispose()); throw error; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = T.SRGBColorSpace;
  host.append(renderer.domElement);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = Object.fromEntries(Object.entries(textures).map(([name, value]) => [name, { value }]));
  Object.assign(uniforms, {
    aspect: { value: 1 }, progress: { value: 0 }, time: { value: 0 }, dusk: { value: 0 }, reveal: { value: 0 },
    pointer: { value: new T.Vector2() },
    returnFlight: { value: new T.Vector2(0, 0) },
    mossCamera: { value: new T.Vector3(.5, .5, 1.05) },
    fernCamera: { value: new T.Vector3(.5, .5, 1.1) },
    dewCamera: { value: new T.Vector3(.5, .5, 1.1) },
    imageAspects: { value: new T.Vector3(...["moss", "fern", "dew"].map(name => textures[name].image.width / textures[name].image.height)) },
  });
  const geometry = new T.PlaneGeometry(2, 2);
  const material = new T.ShaderMaterial({ uniforms, fragmentShader, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }", depthTest: false, depthWrite: false });
  scene.add(new T.Mesh(geometry, material));
  let active = true, frame = 0, last = 0, seconds = 0, progress = 0, moment = 0, nightTarget = 0;
  const playback = createJourneyPlayback();
  let reading = false;
  let touchHeld = false;
  let touchY = 0;
  let expectedScroll = window.scrollY;
  let scrollStart = 0, scrollDistance = 1;
  const pointerTarget = new T.Vector2();
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function fitCamera(name, focus, zoom) {
    const aspect = uniforms.aspect.value;
    const image = textures[name].image;
    const imageAspect = image.width / image.height;
    const ratioX = Math.min(1, aspect / imageAspect);
    const ratioY = Math.min(1, imageAspect / aspect);
    const marginX = ratioX / (2 * zoom) + .007;
    const marginY = ratioY / (2 * zoom) + .007;
    const screenX = aspect < 1.15 ? .5 : .66;
    const screenY = aspect < 1.15 ? .68 : .58;
    const x = T.MathUtils.clamp(focus[0] - (screenX - .5) * ratioX / zoom, marginX, 1 - marginX);
    const y = T.MathUtils.clamp(1 - focus[1] - (screenY - .5) * ratioY / zoom, marginY, 1 - marginY);
    uniforms[name + "Camera"].value.set(x, y, zoom);
  }
  function positionDetail(stop) {
    const pin = root.querySelector("[data-tour-anchor]");
    if (!pin || !stop.image) return;
    const image = textures[stop.image].image;
    const aspect = uniforms.aspect.value;
    const imageAspect = image.width / image.height;
    const camera = uniforms[stop.image + "Camera"].value;
    const x = .5 + (stop.focus[0] - camera.x - uniforms.pointer.value.x * .006) * camera.z / Math.min(1, aspect / imageAspect);
    const y = .5 + (1 - stop.focus[1] - camera.y - uniforms.pointer.value.y * .006) * camera.z / Math.min(1, imageAspect / aspect);
    const visible = Math.abs(progress - stop.at) < .065 && x > .04 && x < .96 && y > .18 && y < .91;
    pin.style.left = (x * host.clientWidth) + "px";
    pin.style.top = ((1 - y) * host.clientHeight) + "px";
    pin.dataset.side = x > .68 ? "left" : "right";
    pin.style.visibility = visible ? "visible" : "hidden";
    pin.inert = !visible;
  }
  function draw(now) {
    frame = 0;
    if (!active || document.hidden) return;
    const elapsed = (now - (last || now)) / 1000;
    const dt = Math.min(elapsed, .05);
    last = now;
    const ease = 1 - Math.exp(-dt * 9);
    if (!motion.matches) seconds += dt;
    const playbackFrame = playback.step(dt, now, { reading, held: touchHeld, reducedMotion: motion.matches });
    progress = playbackFrame.progress;
    if (playbackFrame.syncScroll) syncScroll();
    uniforms.progress.value = progress;
    uniforms.time.value = seconds;
    uniforms.reveal.value = motion.matches ? 1 : Math.min(1, seconds / 1.5);
    if (motion.matches) uniforms.pointer.value.set(0, 0);
    else uniforms.pointer.value.lerp(pointerTarget, ease);
    uniforms.dusk.value = motion.matches ? nightTarget : T.MathUtils.lerp(uniforms.dusk.value, nightTarget, ease);
    const poses = detailCamerasAt(progress);
    for (const [name, pose] of Object.entries(poses)) fitCamera(name, pose.focus, pose.zoom);
    const transition = Math.max(...[canopyTransition, dewTransition].map(([start, end]) => Math.sin(Math.PI * T.MathUtils.smoothstep(progress, start, end))));
    const flight = returnFlightAt(progress);
    uniforms.returnFlight.value.set(flight.reveal, flight.settle);
    root.style.setProperty("--tour-copy-opacity", (1 - transition * .9) * flight.copyOpacity);
    const next = tourStops.filter(stop => progress >= stop.from).length - 1;
    const nextMoment = next === tourStops.length - 1 ? 0 : next;
    if (nextMoment !== moment) { moment = nextMoment; onMoment(moment); }
    positionDetail(tourStops[next]);
    renderer.render(scene, camera);
    if (!motion.matches) schedule();
  }
  function schedule() { if (active && !frame && !document.hidden) frame = requestAnimationFrame(draw); }
  function syncScroll() {
    const position = scrollStart + scrollDistance * progress;
    // Remember our own scroll position so its event cannot become user input.
    if (Math.abs(window.scrollY - position) > 1) {
      window.scrollTo({ top: position, behavior: "instant" });
    }
    expectedScroll = window.scrollY;
  }
  function scroll() {
    if (motion.matches || Math.abs(window.scrollY - expectedScroll) <= 1) return;
    const direction = Math.sign(window.scrollY - expectedScroll);
    playback.seek((window.scrollY - scrollStart) / scrollDistance, performance.now());
    wrapAtEdge(direction);
    expectedScroll = window.scrollY;
    schedule();
  }
  function takeControl() { playback.interact(performance.now()); schedule(); }
  function wrapAtEdge(direction) {
    if (motion.matches || scrollDistance <= 1) return;
    const offset = window.scrollY - scrollStart;
    if ((direction > 0 && offset >= scrollDistance - 1) || (direction < 0 && offset <= 1)) {
      playback.wrap(direction, performance.now());
    }
  }
  function wheel(event) {
    if (event.ctrlKey || !event.deltaY) return;
    takeControl();
    wrapAtEdge(Math.sign(event.deltaY));
  }
  function touchStart(event) { touchHeld = true; touchY = event.touches[0].clientY; takeControl(); }
  function touchMove(event) {
    const y = event.touches[0].clientY;
    takeControl();
    wrapAtEdge(Math.sign(touchY - y));
    touchY = y;
  }
  function touchEnd(event) { touchHeld = event.touches.length > 0; takeControl(); }
  function scrollKey(event) {
    if (event.target.closest?.("input, textarea, select, button, a, [contenteditable=true]")) return;
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
      takeControl();
      if (!["Home", "End"].includes(event.key)) {
        wrapAtEdge(["ArrowUp", "PageUp"].includes(event.key) || (event.key === " " && event.shiftKey) ? -1 : 1);
      }
    }
  }
  function resize() {
    scrollStart = window.scrollY + root.getBoundingClientRect().top;
    scrollDistance = Math.max(1, root.offsetHeight - host.clientHeight);
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    uniforms.aspect.value = host.clientWidth / host.clientHeight;
    schedule();
  }
  function pointer(event) {
    if (event.pointerType === "touch") return;
    pointerTarget.set(event.clientX / innerWidth * 2 - 1, 1 - event.clientY / innerHeight * 2);
    schedule();
  }
  function resetPointer() { pointerTarget.set(0, 0); schedule(); }
  function resume() { last = 0; schedule(); }
  function contextLost(event) { event.preventDefault(); active = false; cancelAnimationFrame(frame); onFailure(); }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  observer.observe(root);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("wheel", wheel, { passive: true });
  window.addEventListener("touchstart", touchStart, { passive: true });
  window.addEventListener("touchmove", touchMove, { passive: true });
  window.addEventListener("touchend", touchEnd, { passive: true });
  window.addEventListener("touchcancel", touchEnd, { passive: true });
  window.addEventListener("keydown", scrollKey);
  window.addEventListener("pointermove", pointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", resetPointer);
  document.addEventListener("visibilitychange", resume);
  motion.addEventListener("change", schedule);
  renderer.domElement.addEventListener("webglcontextlost", contextLost);
  resize();
  return {
    refresh: schedule,
    setAutoplay(value) { playback.setAutoplay(value); schedule(); },
    setReading(value) { reading = value; schedule(); },
    setDusk(value) { nightTarget = Number(value); schedule(); },
    dispose() {
      active = false; cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", touchStart);
      window.removeEventListener("touchmove", touchMove);
      window.removeEventListener("touchend", touchEnd);
      window.removeEventListener("touchcancel", touchEnd);
      window.removeEventListener("keydown", scrollKey);
      window.removeEventListener("pointermove", pointer);
      document.documentElement.removeEventListener("pointerleave", resetPointer);
      document.removeEventListener("visibilitychange", resume);
      motion.removeEventListener("change", schedule);
      renderer.domElement.removeEventListener("webglcontextlost", contextLost);
      geometry.dispose(); material.dispose();
      Object.values(textures).forEach(texture => texture.dispose());
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    },
  };
}
