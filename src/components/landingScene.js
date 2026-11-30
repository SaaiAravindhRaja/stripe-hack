import * as T from "three";
import { buildLandscape, contactShadow, contactShadowTexture } from "./terrariumScene.js";
import greenhouse from "../assets/materials/greenhouse.webp";
const surfaces = import.meta.glob("../assets/materials/*.webp", { eager: true, import: "default" });

export function createLandingScene(host, root, onMoment, onFailure) {
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.transmissionResolutionScale = .75;
  host.append(renderer.domElement);
  const scene = new T.Scene();
  scene.background = new T.Color("#263c32");
  scene.fog = new T.FogExp2("#263c32", .075);
  const camera = new T.PerspectiveCamera(38, 1, .06, 70);
  const textures = { contact: contactShadowTexture() };
  let active = true, frame = 0, last = 0, seconds = 0, progress = 0, moment = -1;
  let dusk = false;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const loader = new T.TextureLoader();
  const loaded = () => { if (active) schedule(); };
  for (const [path, url] of Object.entries(surfaces)) {
    const name = path.split("/").pop().split(".")[0];
    if (["garden", "greenhouse"].includes(name)) continue;
    const texture = loader.load(url, loaded);
    texture.colorSpace = T.SRGBColorSpace;
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
    textures[name] = texture;
  }
  const environment = loader.load(greenhouse, loaded);
  environment.mapping = T.EquirectangularReflectionMapping;
  environment.colorSpace = T.SRGBColorSpace;
  scene.environment = environment;
  scene.environmentIntensity = .7;
  const landscape = buildLandscape({ vessel: "bowl", plant: "fern", ground: "slate", miniature: "none" }, textures);
  landscape.splitGlass(0, 0);
  scene.add(landscape.group);

  const fill = new T.HemisphereLight(0xe1ebcf, 0x293d2e, 1.5);
  const sun = new T.DirectionalLight(0xffedc3, 3.3);
  sun.position.set(-3, 6, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 20 });
  sun.shadow.normalBias = .018;
  const rim = new T.DirectionalLight(0xc5e3da, 2.5);
  rim.position.set(3, 3, -4);
  scene.add(fill, sun, rim);

  const ground = new T.Mesh(new T.PlaneGeometry(100, 100), new T.MeshStandardMaterial({ color: "#3d4f3e", roughness: 1, map: textures.earth }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -.23;
  ground.receiveShadow = true;
  // A separate repeat leaves the model's soil texture unchanged.
  const floorTexture = textures.earth.clone();
  floorTexture.repeat.set(45, 45);
  ground.material.map = floorTexture;
  const shadow = contactShadow(textures.contact, 1.65, -.225, .85);
  scene.add(ground, shadow);
  const scenery = new T.Group();
  const stoneGeometry = new T.IcosahedronGeometry(1, 2);
  const stoneMaterial = new T.MeshStandardMaterial({ color: "#69715c", roughness: 1, map: textures.rock });
  const trunkGeometry = new T.CylinderGeometry(.12, .3, 12, 7);
  const trunkMaterial = new T.MeshStandardMaterial({ color: "#26392d", roughness: 1, map: textures.bark });
  const crownGeometry = new T.IcosahedronGeometry(1, 1);
  const crownMaterial = new T.MeshStandardMaterial({ color: "#334b34", roughness: 1 });
  for (let i = 0; i < 36; i++) {
    const angle = i * 2.39996;
    const radius = 4 + (i % 7) * 1.6;
    const x = Math.cos(angle) * radius, z = Math.sin(angle) * radius;
    const rock = new T.Mesh(stoneGeometry, stoneMaterial);
    rock.position.set(x, -.25, z);
    rock.scale.set(.35 + i % 3 * .4, .25 + i % 4 * .15, .5 + i % 2 * .3);
    rock.rotation.set(i, i * .8, i * .2);
    rock.receiveShadow = true;
    scenery.add(rock);
    if (z > 2) continue;
    const tree = new T.Mesh(trunkGeometry, trunkMaterial);
    tree.position.set(x, 4.8, z - 5);
    tree.rotation.z = Math.sin(i) * .12;
    const crown = new T.Mesh(crownGeometry, crownMaterial);
    crown.position.set(x, 8.5 + i % 3, z - 5);
    crown.scale.set(3, 2.4, 3);
    scenery.add(tree, crown);
  }
  scene.add(scenery);
  const dustGeometry = new T.BufferGeometry();
  const dustPositions = new Float32Array(100 * 3);
  for (let i = 0; i < 100; i++) {
    dustPositions[i * 3] = Math.sin(i * 127.1) * 7;
    dustPositions[i * 3 + 1] = .3 + (i % 17) * .24;
    dustPositions[i * 3 + 2] = Math.cos(i * 311.7) * 7;
  }
  dustGeometry.setAttribute("position", new T.BufferAttribute(dustPositions, 3));
  const dust = new T.Points(dustGeometry, new T.PointsMaterial({ color: "#e6eac3", size: .018, transparent: true, opacity: .5, alphaMap: textures.contact, depthWrite: false }));
  scene.add(dust);

  const poses = [
    { at: 0, angle: .55, radius: 6.2, height: 2.65, target: .8 },
    { at: .33, angle: -.7, radius: 5, height: 2.4, target: .9 },
    { at: .68, angle: -1.25, radius: 3.3, height: 2.5, target: .85 },
    { at: 1, angle: .25, radius: 6.2, height: 2.8, target: .8 },
  ];
  const targetPoint = new T.Vector3();
  function draw(now) {
    frame = 0;
    if (!active || document.hidden) return;
    if (!motion.matches && last && now - last < 1000 / 30) { schedule(); return; }
    const dt = Math.min((now - (last || now)) / 1000, .08);
    last = now;
    const distance = Math.max(1, root.offsetHeight - host.clientHeight);
    const target = motion.matches ? 0 : T.MathUtils.clamp(-root.getBoundingClientRect().top / distance, 0, 1);
    progress += (target - progress) * (1 - Math.exp(-dt * 8));
    if (Math.abs(target - progress) < .0001 || motion.matches) progress = target;
    let index = poses.findIndex(pose => pose.at >= progress);
    index = Math.max(1, index);
    const a = poses[index - 1], b = poses[index];
    const t = T.MathUtils.smoothstep(progress, a.at, b.at);
    const mix = key => T.MathUtils.lerp(a[key], b[key], t);
    const portrait = camera.aspect < 1.15;
    const radius = mix("radius") * (portrait ? 1.15 : 1);
    camera.position.set(Math.sin(mix("angle")) * radius, mix("height"), Math.cos(mix("angle")) * radius);
    targetPoint.set(0, mix("target"), 0);
    camera.lookAt(targetPoint);
    // Offset the optical centre to leave room for the copy beside/below the specimen.
    camera.setViewOffset(host.clientWidth, host.clientHeight, portrait ? 0 : -host.clientWidth * .17, portrait ? host.clientHeight * .16 : 0, host.clientWidth, host.clientHeight);
    const nextMoment = progress < .17 ? 0 : progress < .49 ? 1 : progress < .82 ? 2 : 3;
    if (nextMoment !== moment) { moment = nextMoment; onMoment(moment); }
    if (!motion.matches) {
      seconds += dt;
      landscape.updateEnvironment(seconds);
      landscape.moveWildlife(seconds);
      dust.rotation.y = seconds * .012;
      dust.position.y = Math.sin(seconds * .3) * .12;
    }
    renderer.render(scene, camera);
    if (!motion.matches || progress !== target) schedule();
  }
  function schedule() { if (active && !frame && !document.hidden) frame = requestAnimationFrame(draw); }
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 1.15 ? 48 : 38;
    camera.updateProjectionMatrix();
    schedule();
  }
  function visibility() { last = 0; schedule(); }
  function contextLost(event) { event.preventDefault(); cancelAnimationFrame(frame); active = false; onFailure(); }
  renderer.domElement.addEventListener("webglcontextlost", contextLost);
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  window.addEventListener("scroll", schedule, { passive: true });
  document.addEventListener("visibilitychange", visibility);
  motion.addEventListener("change", schedule);
  resize();
  return {
    setDusk(value) {
      dusk = value;
      scene.background.set(dusk ? "#101f2a" : "#263c32");
      scene.fog.color.copy(scene.background);
      sun.color.set(dusk ? "#acc9ef" : "#ffedc3");
      sun.intensity = dusk ? 2 : 3.3;
      fill.intensity = dusk ? .9 : 1.5;
      scene.environmentIntensity = dusk ? .35 : .7;
      schedule();
    },
    dispose() {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", schedule);
      renderer.domElement.removeEventListener("webglcontextlost", contextLost);
      landscape.dispose();
      for (const geometry of [ground.geometry, shadow.geometry, stoneGeometry, trunkGeometry, crownGeometry, dustGeometry]) geometry.dispose();
      for (const material of [ground.material, shadow.material, stoneMaterial, trunkMaterial, crownMaterial, dust.material]) material.dispose();
      Object.values(textures).forEach(texture => texture.dispose());
      floorTexture.dispose(); environment.dispose(); sun.shadow.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    },
  };
}
