import "./assembly.css";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { bedHeight, buildBed, mossTuft, populateBed } from "./forestFloor.js";
import gardenUrl from "../assets/materials/garden.webp";
import greenhouseUrl from "../assets/materials/greenhouse.webp";
const surfaceImages = import.meta.glob("../assets/materials/*.webp", { eager: true, import: "default" });
import TerrariumPreview from "./TerrariumPreview.jsx";
import { options } from "../domain/kit.js";

function buildLandscape(kit, textures) {
  const group = new T.Group();
  const layers = Object.fromEntries(["bowl", "soil", "plants", "decor", "wildlife"].map(name => {
    const layer = new T.Group();
    layer.name = name;
    group.add(layer);
    return [name, layer];
  }));
  let layer = layers.bowl;
  const geometries = new Set();
  const materials = new Map();
  function material(colour) {
    if (!materials.has(colour))
      materials.set(
        colour,
        new T.MeshStandardMaterial({ color: colour, roughness: 0.87 }),
      );
    return materials.get(colour);
  }
  function add(geometry, surface, x, y, z) {
    geometries.add(geometry);
    const mesh = new T.Mesh(geometry, surface);
    mesh.position.set(x, y, z);
    layer.add(mesh);
    return mesh;
  }
  function textured(key, tint, bumpScale) {
    const map = textures[key];
    const surface = new T.MeshStandardMaterial({ color: tint, map, bumpMap: map, bumpScale, roughness: 0.92 });
    materials.set(key, surface);
    return surface;
  }
  const soil = textured("earth", "#a38974", 0.028);
  const plate = textured("slate", "#acaca4", 0.014);
  const rockFace = textured("rock", "#b6b6a2", 0.038);
  for (const [radius, height, y, colour] of [
    [1.21, 0.12, -0.085, "#494a43"],
    [1.18, 0.018, -0.153, "#aa8e5b"],
    [1.13, 0.05, -0.187, "#33352f"],
  ]) {
    add(new T.CylinderGeometry(radius, radius, height, 96), height === 0.12 ? plate : material(colour), 0, y, 0);
  }
  const dome = kit.vessel === "dome";
  const profile = dome
    ? [
        [0.94, 0],
        [1.04, 0.08],
        [1.04, 1.37],
        [1, 1.62],
        [0.88, 1.85],
        [0.65, 2.03],
        [0.38, 2.14],
        [0.04, 2.19],
      ]
    : [
        [0.66, 0],
        [0.83, 0.08],
        [1.05, 0.4],
        [1.17, 0.79],
        [1.17, 1.05],
        [1.08, 1.35],
        [0.92, 1.57],
        [0.78, 1.69],
        [0.78, 1.78],
      ];
  const glass = new T.MeshPhysicalMaterial({
    color: 0xe4f4ec,
    metalness: 0,
    roughness: 0.052,
    transmission: 0.935,
    ior: 1.49,
    thickness: 0.065,
    attenuationColor: 0x80b8a8,
    attenuationDistance: 1.2,
    envMapIntensity: 1.65,
    side: T.FrontSide,
  });
  materials.set("glass", glass);
  const glassEdge = glass.clone();
  glassEdge.thickness = 0.18;
  glassEdge.transmission = 0.73;
  materials.set("glassEdge", glassEdge);
  const glassAssembly = new T.Group();
  layers.bowl.add(glassAssembly);
  const contour = new T.SplineCurve(
    profile.map(([x, y]) => new T.Vector2(x, dome ? y * .89 : y))
  ).getPoints(72);
  const glassHalves = [-1, 1].map(direction => {
    const half = new T.Group();
    glassAssembly.add(half);
    layer = half;
    const shell = new T.LatheGeometry(contour, 40, direction < 0 ? Math.PI : 0, Math.PI);
    add(shell, glass, 0, 0, 0).renderOrder = 2;

    const rim = new T.TorusGeometry(dome ? .12 : .78, .021, 12, 40, Math.PI);
    rim.rotateZ(-direction * Math.PI / 2);
    rim.rotateX(Math.PI / 2);
    add(rim, glassEdge, 0, dome ? 2.19 * .89 : 1.78, 0);
    if (dome) {
      const cap = new T.SphereGeometry(.088, 12, 16, direction * Math.PI / 2, Math.PI);
      add(cap, glass, 0, 2.22 * .89, 0);
    }
    const edges = new T.Group();
    half.add(edges);
    layer = edges;
    for (const side of [-1, 1]) {
      const path = new T.CatmullRomCurve3(contour.map(point => new T.Vector3(0, point.y, side * point.x)));
      add(new T.TubeGeometry(path, 52, .014, 6, false), glassEdge, 0, 0, 0);
    }
    return { half, edges, direction };
  });
  layer = layers.soil;
  const radius = dome ? 1 : 0.98;
  for (const [bottom, top, y, h] of [
    [dome ? 0.97 : 0.69, dome ? 1 : 0.82, 0.08, 0.14],
    [dome ? 1 : 0.82, radius, 0.23, 0.17],
    [radius, radius, 0.34, 0.06],
  ]) {
    add(new T.CylinderGeometry(top, bottom, h, 80), soil, 0, y, 0);
  }
  let seed = 324;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const stone = new T.IcosahedronGeometry(1, 1);
  const leaf = new T.BufferGeometry();
  const blade = [];
  const faces = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    const width = 0.015 + Math.sin(Math.PI * t) ** 0.9;
    const bend = Math.sin(Math.PI * t) * 0.75;
    blade.push(-width, bend, t * 2 - 1, 0, bend + width * 0.42, t * 2 - 1, width, bend, t * 2 - 1);
    if (i < 8) {
      const a = i * 3;
      faces.push(a, a+3, a+1, a+1, a+3, a+4, a+1, a+4, a+2, a+2, a+4, a+5);
    }
  }
  leaf.setAttribute("position", new T.Float32BufferAttribute(blade, 3));
  leaf.setIndex(faces);
  leaf.computeVertexNormals();
  const batches = new Map();
  const dummy = new T.Object3D();
  function scatter(geo, colour, x, y, z, sx, sy, sz, rx, ry, rz) {
    const key = layer.name + geo.uuid + colour;
    if (!batches.has(key)) batches.set(key, { layer, geo, colour, matrices: [] });
    dummy.position.set(x, y, z);
    dummy.scale.set(sx, sy, sz);
    dummy.rotation.set(rx, ry, rz);
    dummy.updateMatrix();
    batches.get(key).matrices.push(dummy.matrix.clone());
  }
  const bed = buildBed(radius, textured("moss", "#99b565", 0.019), textured(kit.ground, kit.ground === "sand" ? "#ffedcd" : "#b7ac9d", 0.022));
  layers.plants.add(bed);
  geometries.add(bed.geometry);
  const tuft = mossTuft();
  populateBed(random, (geometry, ...args) => {
    layer = geometry === tuft ? layers.plants : layers.decor;
    scatter(geometry, ...args);
  }, stone, tuft, kit.ground);
  layer = layers.soil;
  const flecks = ["#92704f","#715639","#8a8571","#4b3828","#43372b"];
  for (let i = 0; i < 1700; i++) {
    const theta = random() * Math.PI * 2, y = .025 + random() * .315;
    const r = dome ? .97 + .03*Math.min(1,y/.15)
      : y < .15 ? .69 + .13 * (y-.01)/.14 : .82 + .16 * Math.min(1,(y-.145)/.17);
    const size = (.006 + random()**2 * .027) * (y < .14 ? 1.3 : .8);
    scatter(stone, flecks[i%5], r*Math.cos(theta), y, r*Math.sin(theta),
      size,size*(.4+random()*.45),size,random(),theta,random());
  }
  layer = layers.decor;
  for (const [x,z,scale,tilt] of [[-.39,-.27,.33,-.24],[-.10,-.38,.23,.40],[.43,.03,.15,-.15]]) {
    const shape = new T.IcosahedronGeometry(1,2);
    const points = shape.getAttribute("position");
    for (let i=0; i<points.count; i++) {
      const px=points.getX(i), py=points.getY(i), pz=points.getZ(i);
      const crease=1+.13*Math.sin(4*px+3*pz)*Math.cos(7*py+2*px);
      points.setXYZ(i, px*crease+.26*py, py*crease, pz*crease);
    }
    shape.computeVertexNormals();
    const rock = add(shape, rockFace, x, bedHeight(x,z)+scale*.22,z);
    rock.scale.set(scale,scale*.94,scale*.66);
    rock.rotation.set(.24, x*6, tilt);
  }
  if (kit.miniature === "lantern") {
    const x = .30, z = .46, y = bedHeight(x, z) - .015;
    const granite = rockFace;
    for (const [top, bottom, height, centre] of [
      [.14, .18, .08, .04], [.07, .095, .23, .19], [.15, .10, .07, .34],
      [.045, .195, .115, .555], [.035, .045, .045, .63],
    ]) {
      add(new T.CylinderGeometry(top, bottom, height, 6), granite, x, y + centre, z);
    }
    add(new T.BoxGeometry(.15, .13, .15), material("#e8c587"), x, y + .435, z);
    for (const dx of [-.09, .09]) for (const dz of [-.09, .09]) {
      add(new T.BoxGeometry(.033, .145, .033), granite, x + dx, y + .435, z + dz);
    }
  }
  if (kit.miniature === "bridge") {
    const timber = textured("wood", "#ad7952", .012);
    const z = .42, y = bedHeight(.08, z) + .10;
    const arch = x => y + .105 * (1 - (x / .38) ** 2);
    for (let plank = -4; plank <= 4; plank++) {
      const x = plank * .084;
      add(new T.BoxGeometry(.081, .045, .25), timber, .08 + x, arch(x), z).rotation.z = -.95 * x;
    }
    for (const dz of [-.125, .125]) {
      const posts = [-.34, 0, .34].map(x => {
        const base = bedHeight(.08 + x, z + dz) - .02;
        const top = arch(x) + .15;
        add(new T.CylinderGeometry(.017, .022, top - base, 8), timber, .08 + x, (top + base) / 2, z + dz);
        return new T.Vector3(.08 + x, top, z + dz);
      });
      add(new T.TubeGeometry(new T.CatmullRomCurve3(posts), 12, .015, 6, false), timber, 0, 0, 0);
    }
  }
  layer = layers.plants;
  if (kit.plant !== "moss") {
    const fern = kit.plant === "fern";
    for (const [ox, oz, height] of [
      [-0.28, -0.24, 1.02],
      [0.39, -0.26, 0.76],
      [-0.49, 0.33, 0.54],
    ]) {
      for (let f = 0; f < 10; f++) {
        const a = f * 2.4 + random() * 0.4,
          h = height * (0.66 + random() * 0.32);
        const path = (t) =>
          new T.Vector3(
            ox + Math.sin(a) * 0.55 * h * t * t,
            0.015 + bedHeight(ox, oz) + h * (t - 0.26 * t * t),
            oz + Math.cos(a) * 0.55 * h * t * t,
          );
        const curve = new T.QuadraticBezierCurve3(
          path(0),
          new T.Vector3(ox, 0.015 + bedHeight(ox, oz) + h * 0.52, oz),
          path(1),
        );
        add(
          new T.TubeGeometry(curve, 9, 0.008, 4, false),
          material("#52613a"),
          0,
          0,
          0,
        );
        for (let i = 1; i <= (fern ? 10 : 4); i++) {
          const t = i / (fern ? 11 : 5),
            p = path(t),
            len = h * (fern ? 0.15 : 0.19) * Math.sin(Math.PI * (t + 0.04));
          for (const s of [-1, 1]) {
            const dir = a + s * 1.1;
            scatter(
              leaf,
              fern
                ? ["#407241", "#598543", "#698d4b"][i % 3]
                : ["#578456", "#779060", "#637a55"][i % 3],
              p.x + Math.sin(dir) * len * 0.7,
              p.y + 0.02,
              p.z + Math.cos(dir) * len * 0.7,
              fern ? len * 0.33 : len * 0.56,
              0.018,
              len,
              -0.25,
              dir,
              0,
            );
            if (!fern) {
              scatter(leaf, "#e2bfad", p.x + Math.sin(dir) * len * 0.7,
                p.y + 0.037, p.z + Math.cos(dir) * len * 0.7,
                0.006, 0.004, len * 0.86, -0.25, dir, 0);
            }
          }
        }
      }
    }
  }
  for (const { layer, geo, colour, matrices } of batches.values()) {
    const surface = material(colour);
    if (geo === leaf || geo === tuft) surface.side = T.DoubleSide;
    if (geo === tuft) surface.vertexColors = true;
    const mesh = new T.InstancedMesh(geo, surface, matrices.length);
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    layer.add(mesh);
    geometries.add(geo);
  }
  layer = layers.wildlife;
  const oval = new T.SphereGeometry(1, 18, 12);
  function body(colour, x, y, z, sx, sy, sz) {
    const mesh = add(oval, material(colour), x, y, z);
    mesh.scale.set(sx, sy, sz);
    return mesh;
  }
  const snailY = bedHeight(.42, .48);
  body("#a39872", .42, snailY+.026, .48, .135, .034, .053);
  body("#895d35", .40, snailY+.094, .48, .088, .089, .063);
  const coil = new T.CatmullRomCurve3(Array.from({length: 40}, (_, i) => {
    const a = i * .28, r = .004 + i * .0016;
    return new T.Vector3(.40+r*Math.cos(a), snailY+.094+r*Math.sin(a), .48+.062*Math.sqrt(1-(r/.088)**2));
  }));
  add(new T.TubeGeometry(coil, 40, .005, 5, false), material("#ccb183"), 0, 0, 0);
  for (const side of [-1, 1]) {
    body("#80785b", .536, snailY+.063, .48+side*.022, .007, .035, .007).rotation.z = -.32;
    body("#393629", .546, snailY+.095, .48+side*.022, .009,.009,.009);
  }
  const bugY = bedHeight(-.28, .46);
  body("#29231d", -.28, bugY+.034, .51, .044,.038,.043);
  for (const side of [-1, 1]) {
    body("#ac3824", -.28+side*.029, bugY+.045, .45, .032,.046,.076);
    for (const dz of [-.028,.023]) body("#251e18", -.28+side*.033, bugY+.088, .45+dz,.009,.004,.01);
  }
  group.traverse((mesh) => {
    if (!mesh.isMesh || mesh.material === glass || mesh.material === glassEdge) return;
    mesh.receiveShadow = true;
    mesh.castShadow = !mesh.isInstancedMesh || mesh.geometry === leaf;
  });
  return {
    group, layers,
    splitGlass(spread, angle) {
      glassAssembly.rotation.y = angle;
      for (const { half, edges, direction } of glassHalves) {
        half.position.x = direction * 1.15 * spread;
        edges.visible = spread > .015;
      }
    },
    dispose() {
      group.traverse((node) => {
        if (node.isInstancedMesh) node.dispose();
      });
      geometries.forEach((g) => g.dispose());
      if (!geometries.has(leaf)) leaf.dispose();
      materials.forEach((m) => m.dispose());
    },
  };
}

export default function KitPreview({ kit }) {
  const host = useRef(null),
    runtime = useRef(null);
  const [exploded, setExploded] = useState(false);
  const [wildlife, setWildlife] = useState(false);
  const viewOptions = useRef(null);
  useEffect(() => {
    function dismiss(event) {
      const panel = viewOptions.current;
      if (panel?.open && !panel.contains(event.target)) panel.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);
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
    const textures = {};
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
    scene.backgroundBlurriness = 0.09;
    scene.environmentRotation.y = scene.backgroundRotation.y = 1.9;
    const table = new T.Mesh(new T.BoxGeometry(6.4,.16,4.8),
      new T.MeshStandardMaterial({color: "#d3c5a9", map: textures.wood, roughness: .95}));
    table.position.y = -.295;
    table.receiveShadow = true;
    scene.add(table);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.transmissionResolutionScale = .72;
    scene.add(new T.HemisphereLight(0xfff6e2, 0x506046, 0.62));
    const sun = new T.DirectionalLight(0xfff5de, 1.55);
    sun.position.set(-3, 5, 3);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 0.2, far: 14 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.mapSize.set(1024,1024);
    sun.shadow.normalBias = 0.009;
    scene.add(sun);
    const rimLight = new T.DirectionalLight(0xd1edff, 2.4);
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
    runtime.current = { scene, draw, controls, camera, sun, rimLight, textures, positionLayers, splitAngle: 0 };
    return () => {
      active = false;
      runtime.current = null;
      table.material.dispose();
      table.geometry.dispose();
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
    if (!runtime.current) return;
    const { sun, rimLight, draw, scene } = runtime.current;
    scene.backgroundIntensity = dusk ? 0.44 : 1.10;
    scene.environmentIntensity = dusk ? 0.60 : 1.1;
    sun.color.set(dusk ? 0xc7dbff : 0xffedc8);
    sun.intensity = dusk ? 0.8 : 2.1;
    rimLight.color.set(dusk ? 0xb4caff : 0xffe4ae);
    rimLight.intensity = dusk ? 3.0 : 1.7;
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
      <details className="view-options" ref={viewOptions}
        onBlur={event => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
        }}
        onKeyDown={event => {
          if (event.key === "Escape" && event.currentTarget.open) {
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary").focus();
          }
        }}>
        <summary>
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M2 6h4m4 0h8M2 14h9m4 0h3" /><circle cx="8" cy="6" r="2" /><circle cx="13" cy="14" r="2" />
          </svg>
          View options
        </summary>
        <div className="view-panel">
          <label><input type="checkbox" checked={exploded} onChange={e => setExploded(e.target.checked)} /> Exploded view</label>
          <label><input type="checkbox" checked={wildlife} onChange={e => setWildlife(e.target.checked)} /> Preview wildlife</label>
          {wildlife && <small>Ladybird and snail · preview only</small>}
          {fallback && exploded && <small>Glass → Soil → Plants → Decorations{wildlife && " → Wildlife"}</small>}
          <div className="light-switch" role="group" aria-label="Preview lighting">
            {["Daylight", "Dusk"].map((name, index) => (
              <button key={name} aria-pressed={dusk === Boolean(index)} onClick={() => setDusk(Boolean(index))}>
                <span aria-hidden="true">{index ? "☾" : "☼"}</span> {name}
              </button>
            ))}
          </div>
        </div>
      </details>
      <span className="stage-note">{fallback ? "Illustrated preview" : "Drag to rotate · ← →"}</span>
    </div>
  );
}
