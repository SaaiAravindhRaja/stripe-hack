import "./assembly.css";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { buildLandscape, contactShadow, contactShadowTexture } from "./terrariumScene.js";
import gardenUrl from "../assets/materials/garden.webp";
import greenhouseUrl from "../assets/materials/greenhouse.webp";
const surfaceImages = import.meta.glob("../assets/materials/*.webp", { eager: true, import: "default" });
import TerrariumPreview from "./TerrariumPreview.jsx";
import { options } from "../domain/kit.js";

export default function KitPreview({ kit }) {
  const host = useRef(null),
    runtime = useRef(null);
  const [exploded, setExploded] = useState(false);
  const [wildlife, setWildlife] = useState(true);
  const pose = useRef({ spread: 0, lift: 0 });
  const [dusk, setDusk] = useState(false);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const el = host.current;
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFallback(true);
      return;
    }
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(32, 1, 0.1, 30);
    camera.position.set(2.9, 2.23, 3.7);
    let active = true;
    const loader = new T.TextureLoader();
    const textures = { contact: contactShadowTexture() };
    const loaded = () => { if (active) draw(); };
    for (const [path,url] of Object.entries(surfaceImages)) {
      const key = path.split("/").pop().split(".")[0];
      if (key === "greenhouse" || key === "garden") continue;
      const texture = loader.load(url, loaded);
      texture.colorSpace = T.SRGBColorSpace;
      texture.wrapS = texture.wrapT = T.RepeatWrapping;
      texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
      textures[key] = texture;
    }
    const env = loader.load(greenhouseUrl, loaded);
    env.mapping = T.EquirectangularReflectionMapping;
    env.colorSpace = T.SRGBColorSpace;
    scene.environment = env;
    const garden = loader.load(gardenUrl, loaded);
    garden.mapping = T.EquirectangularReflectionMapping;
    garden.colorSpace = T.SRGBColorSpace;
    scene.background = garden;
    scene.backgroundBlurriness = 0.14;
    scene.environmentRotation.y = scene.backgroundRotation.y = 1.9;
    const table = new T.Mesh(new T.BoxGeometry(6.4,.16,4.8),
      new T.MeshStandardMaterial({color: "#a6abb2", map: textures.wood, roughness: .95}));
    table.position.y = -.295;
    table.receiveShadow = true;
    const tableShadow = contactShadow(textures.contact, 1.64, -.214, .84);
    scene.add(table, tableShadow);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.transmissionResolutionScale = 1;
    const fill = new T.HemisphereLight(0xfff6e2, 0x506046);
    scene.add(fill);
    const sun = new T.DirectionalLight(0xfff5de);
    sun.position.set(-3.8, 5, 2.7);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 0.2, far: 14 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.mapSize.set(1024,1024);
    sun.shadow.bias = -.0001;
    sun.shadow.normalBias = .005;
    scene.add(sun);
    const rimLight = new T.DirectionalLight(0xd1edff);
    rimLight.position.set(2, 3, -3);
    scene.add(rimLight);
    renderer.toneMapping = T.ACESFilmicToneMapping;
    el.append(renderer.domElement);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.90, 0);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minPolarAngle = 0.35;
    controls.update();
    const anchor = new T.Vector3();
    const labelHeights = { bowl: .85, soil: .20, plants: .64, decor: .55, wildlife: .54 };
    const draw = () => {
      renderer.render(scene, camera);
      const layers = runtime.current?.layers;
      if (!layers || !el.classList.contains("show-layers")) return;
      for (const label of el.querySelectorAll("[data-layer]")) {
        const name = label.dataset.layer;
        anchor.set(0, layers[name].position.y + labelHeights[name], 0).project(camera);
        label.style.top = ((1 - anchor.y) * 50) + "%";
      }
    };
    controls.addEventListener("change", draw);
    const resize = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.tan(T.MathUtils.degToRad(18.4)) / Math.min(1, camera.aspect)));
      camera.updateProjectionMatrix();
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    function positionLayers() {
      const { spread, lift } = pose.current;
      const layers = runtime.current.layers;
      if (!layers) return;
      runtime.current.splitGlass(spread, runtime.current.splitAngle);
      layers.soil.position.y = 2.22 * spread;
      layers.plants.position.y = 2.88 * spread;
      layers.decor.position.y = 4.19 * spread;
      layers.wildlife.position.y = 4.98 * spread;
      const targetY = .9 + 1.52 * spread + .39 * lift;
      camera.position.y += targetY - controls.target.y;
      controls.target.y = targetY;
      camera.zoom = 1 / (1 + 1.13 * spread + .31 * lift);
      camera.updateProjectionMatrix();
      draw();
    }
    runtime.current = { scene, draw, controls, camera, sun, fill, rimLight, textures, positionLayers, splitAngle: 0 };
    return () => {
      active = false;
      runtime.current = null;
      table.material.dispose();
      table.geometry.dispose();
      tableShadow.material.dispose();
      tableShadow.geometry.dispose();
      sun.shadow.dispose();
      Object.values(textures).forEach(texture => texture.dispose());
      observer.disconnect();
      controls.dispose();
      garden.dispose();
      env.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);
  useEffect(() => {
    if (!runtime.current) return;
    const { scene } = runtime.current,
      land = buildLandscape(kit, runtime.current.textures);
    scene.add(land.group);
    runtime.current.layers = land.layers;
    runtime.current.updateEnvironment = land.updateEnvironment;
    runtime.current.moveWildlife = land.moveWildlife;
    runtime.current.splitGlass = land.splitGlass;
    land.layers.wildlife.visible = runtime.current.wildlife === true;
    runtime.current.positionLayers();
    return () => {
      scene.remove(land.group);
      land.dispose();
    };
  }, [kit]);
  useEffect(() => {
    const view = runtime.current;
    if (!view) return;
    view.wildlife = wildlife;
    view.layers.wildlife.visible = wildlife;
    const from = { ...pose.current };
    if (exploded && from.spread === 0) view.splitAngle = view.controls.getAzimuthalAngle();
    const spread = Number(exploded), lift = Number(wildlife && exploded);
    const start = performance.now();
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 800;
    let frame;
    function animate(now) {
      const t = duration ? Math.min(1, (now-start)/duration) : 1;
      const ease = t*t*(3-2*t);
      pose.current = { spread: from.spread+(spread-from.spread)*ease, lift: from.lift+(lift-from.lift)*ease };
      view.positionLayers();
      if (t < 1) frame = requestAnimationFrame(animate);
    }
    if (from.spread === spread && from.lift === lift) view.draw();
    else animate(start);
    return () => cancelAnimationFrame(frame);
  }, [exploded, wildlife]);
  useEffect(() => {
    const view = runtime.current;
    if (!view) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame, last, seconds = 0;
    function tick(now) {
      if (last === undefined) last = now;
      if (now - last >= 1000 / 30) {
        seconds += Math.min(now - last, 100) / 1000;
        last = now;
        view.updateEnvironment(seconds);
        if (view.wildlife) view.moveWildlife(seconds);
        view.draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function resume() {
      cancelAnimationFrame(frame);
      last = undefined;
      if (!motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
    }
    resume();
    motion.addEventListener("change", resume);
    document.addEventListener("visibilitychange", resume);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", resume);
      document.removeEventListener("visibilitychange", resume);
    };
  }, []);
  useEffect(() => {
    if (!runtime.current) return;
    const { sun, fill, rimLight, draw, scene } = runtime.current;
    scene.backgroundIntensity = dusk ? 0.44 : 1.10;
    scene.environmentIntensity = dusk ? 0.60 : 0.95;
    fill.intensity = dusk ? 0.46 : 0.48;
    sun.color.set(dusk ? 0xc7dbff : 0xffedc8);
    sun.intensity = dusk ? 1.35 : 2.35;
    sun.shadow.radius = dusk ? 6 : 3.5;
    rimLight.color.set(dusk ? 0xb4caff : 0xffe4ae);
    rimLight.intensity = dusk ? 1.45 : 1.02;
    draw();
  }, [dusk]);
  const description = Object.keys(kit)
    .map((field) => options[field][kit[field]][0])
    .join(", ");
  return (
    <div className={"stage" + (dusk ? " dusk" : "")}>
      <div className="specimen" hidden={exploded}>
        <span>{options.vessel[kit.vessel][0]}</span>
        <strong>{options.plant[kit.plant][0]}</strong>
      </div>
      <div
        className={"viewport" + (exploded ? " show-layers" : "")}
        ref={host}
        role="img"
        aria-label={description + (exploded ? ", glass halves separated sideways, interior layers stacked vertically" : ", assembled view") + (wildlife ? ", with ladybird and snail" : "")}
        tabIndex={fallback ? -1 : 0}
        onKeyDown={(e) => {
          if (!["ArrowLeft", "ArrowRight"].includes(e.key) || !runtime.current)
            return;
          e.preventDefault();
          const { camera, controls } = runtime.current;
          camera.position
            .sub(controls.target)
            .applyAxisAngle(
              new T.Vector3(0, 1, 0),
              e.key === "ArrowLeft" ? -0.2 : 0.2,
            )
            .add(controls.target);
          controls.update();
        }}
      >
        {exploded && !fallback && <div className="layer-labels" aria-hidden="true">
          {Object.entries({ bowl: kit.vessel === "dome" ? "Dome" : "Bowl", soil: "Soil", plants: "Plants", decor: "Decorations", ...(wildlife ? { wildlife: "Wildlife" } : {}) }).map(([key, label]) =>
            <span key={key} data-layer={key}>{label}</span>
          )}
        </div>}
        {fallback && (
          <TerrariumPreview exploded={exploded} wildlife={wildlife}
            scene={{
              theme: dusk ? "dusk" : "studio",
              miniature: kit.miniature,
              vessel: kit.vessel,
              planting: kit.plant === "fittonia" ? "veins" : kit.plant,
              accent: kit.ground === "slate" ? "stone" : kit.ground,
              week: 0,
            }}
          />
        )}
      </div>
      <div className="preview-actions" role="group" aria-label="Preview controls">
        <button type="button" aria-pressed={exploded} onClick={() => setExploded(value => !value)}>Exploded view</button>
        <button type="button" title="Ladybird and snail · preview only" aria-pressed={wildlife} onClick={() => setWildlife(value => !value)}>Preview wildlife</button>
      </div>
      <div className="light-switch" role="group" aria-label="Preview lighting">
        {["Daylight", "Dusk"].map((name, index) => (
          <button key={name} aria-pressed={dusk === Boolean(index)} onClick={() => setDusk(Boolean(index))}>
            <span aria-hidden="true">{index ? "☾" : "☼"}</span> {name}
          </button>
        ))}
      </div>
      <span className="stage-note">{fallback ? "Illustrated preview" : "Drag to rotate · ← →"}</span>
    </div>
  );
}
