import * as T from "three";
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

vec2 cover(vec2 uv, float imageAspect) {
  vec2 ratio = vec2(min(1., aspect / imageAspect), min(1., imageAspect / aspect));
  return (uv - .5) * ratio + .5;
}
vec3 detail(sampler2D photo, vec2 uv, float imageAspect, float zoom, vec2 pan) {
  vec2 sampleUv = cover((uv - .5) / zoom + .5, imageAspect) + pan + pointer * .006;
  return texture2D(photo, clamp(sampleUv, .002, .998)).rgb;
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
  float push = smoothstep(.015, .23, progress) * (1. - smoothstep(.80, .99, progress));
  float width = portrait ? min(.84, .52 / aspect * 1.112) : min(.47, .78 / aspect * 1.112);
  vec2 size = vec2(width, width * aspect / 1.112);
  vec2 centre = portrait ? vec2(.5, .4 + size.y * .5) : vec2(.68, .52);
  vec2 view = (uv - centre) / (1. + push * .55 + (1. - reveal) * .035) + centre;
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
  float entering = smoothstep(.12, .27, progress);
  float canopy = smoothstep(.43, .56, progress);
  float droplet = smoothstep(.67, .79, progress);
  float returning = smoothstep(.88, 1., progress);
  // The refractive edge travels across the image with each glass-like reveal.
  float wave = sin(entering * 3.14159) * .008;
  vec2 delta = uv - centre;
  vec2 warped = uv + normalize(delta + .0001) * wave * sin(length(delta) * 22. - entering * 8.);
  vec3 colour = clearing(warped);
  float mossTravel = smoothstep(.17, .49, progress);
  vec3 mossColour = detail(moss, warped, imageAspects.x, 1.06 + mossTravel * .10, vec2(mix(.025,-.025,mossTravel), mix(-.025,.025,mossTravel)));
  colour = mix(colour, mossColour, aperture(uv,centre,entering));
  vec3 fernColour = detail(fern, uv, imageAspects.y, 1.08 + .07 * smoothstep(.49,.7,progress), vec2(.015,-.015));
  colour = mix(colour, fernColour, aperture(uv,vec2(.56,.65),canopy));
  vec3 dewColour = detail(dew, uv, imageAspects.z, 1.04 + .12 * smoothstep(.73,.9,progress), vec2(0.,0.));
  colour = mix(colour, dewColour, aperture(uv,vec2(.52,.51),droplet));
  colour = mix(colour, clearing(uv), aperture(uv,vec2(.5,.5),returning));
  float interior = entering * (1. - returning);
  colour *= mix(vec3(1.), vec3(.60,.73,.82), dusk * interior);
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
    imageAspects: { value: new T.Vector3(...["moss", "fern", "dew"].map(name => textures[name].image.width / textures[name].image.height)) },
  });
  const geometry = new T.PlaneGeometry(2, 2);
  const material = new T.ShaderMaterial({ uniforms, fragmentShader, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }", depthTest: false, depthWrite: false });
  scene.add(new T.Mesh(geometry, material));
  let active = true, frame = 0, last = 0, seconds = 0, progress = 0, moment = 0, nightTarget = 0;
  const pointerTarget = new T.Vector2();
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const thresholds = [.22,.51,.76,.94];
  function draw(now) {
    frame = 0;
    if (!active || document.hidden) return;
    if (!motion.matches && last && now - last < 1000 / 40) { schedule(); return; }
    const dt = Math.min((now - (last || now - 16)) / 1000, .08);
    last = now;
    const distance = Math.max(1, root.offsetHeight - host.clientHeight);
    const target = motion.matches ? 0 : T.MathUtils.clamp(-root.getBoundingClientRect().top / distance, 0, 1);
    const ease = 1 - Math.exp(-dt * 9);
    progress = motion.matches ? 0 : T.MathUtils.lerp(progress, target, ease);
    if (Math.abs(target - progress) < .0001) progress = target;
    seconds += motion.matches ? 0 : dt;
    uniforms.progress.value = progress;
    uniforms.time.value = seconds;
    uniforms.reveal.value = motion.matches ? 1 : Math.min(1, seconds / 1.5);
    if (motion.matches) uniforms.pointer.value.set(0, 0);
    else uniforms.pointer.value.lerp(pointerTarget, ease);
    uniforms.dusk.value = motion.matches ? nightTarget : T.MathUtils.lerp(uniforms.dusk.value, nightTarget, ease);
    const next = thresholds.filter(threshold => progress >= threshold).length;
    if (next !== moment) { moment = next; onMoment(moment); }
    root.style.setProperty("--travel", progress);
    renderer.render(scene, camera);
    if (!motion.matches) schedule();
  }
  function schedule() { if (active && !frame && !document.hidden) frame = requestAnimationFrame(draw); }
  function resize() {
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
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("pointermove", pointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", resetPointer);
  document.addEventListener("visibilitychange", resume);
  motion.addEventListener("change", schedule);
  renderer.domElement.addEventListener("webglcontextlost", contextLost);
  resize();
  return {
    setDusk(value) { nightTarget = Number(value); schedule(); },
    dispose() {
      active = false; cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener("scroll", schedule);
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
