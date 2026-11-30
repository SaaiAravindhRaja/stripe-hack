import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import TerrariumPreview from "./TerrariumPreview.jsx";
import { options } from "../domain/kit.js";

function buildLandscape(kit) {
  const group = new T.Group();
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
    group.add(mesh);
    return mesh;
  }
  for (const [radius, height, y, colour] of [
    [1.21, 0.12, -0.085, "#494a43"],
    [1.18, 0.018, -0.153, "#aa8e5b"],
    [1.13, 0.05, -0.187, "#33352f"],
  ]) {
    add(new T.CylinderGeometry(radius, radius, height, 96), material(colour), 0, y, 0);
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
    color: 0xe4f3ea,
    transparent: true,
    opacity: 0.12,
    metalness: 0.18,
    roughness: 0.05,
    clearcoat: 1,
    side: T.DoubleSide,
    depthWrite: false,
  });
  glass.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float edge = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
       diffuseColor.a *= 0.22 + 1.8 * pow(edge, 2.0);
       #include <opaque_fragment>`,
    );
  };
  materials.set("glass", glass);
  add(
    new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y)),
      80,
    ),
    glass,
    0,
    0,
    0,
  ).renderOrder = 2;
  const rim = add(
    new T.TorusGeometry(dome ? 0.12 : 0.78, 0.015, 12, 80),
    material("#acc3b9"),
    0,
    dome ? 2.19 : 1.78,
    0,
  );
  rim.rotation.x = Math.PI / 2;
  const radius = dome ? 1 : 0.98;
  for (const [bottom, top, y, h, colour] of [
    [dome ? 0.97 : 0.69, dome ? 1 : 0.82, 0.08, 0.14, "#65584a"],
    [dome ? 1 : 0.82, radius, 0.23, 0.17, "#433629"],
    [radius, radius, 0.34, 0.06, "#46502b"],
  ]) {
    add(new T.CylinderGeometry(top, bottom, h, 80), material(colour), 0, y, 0);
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
    const key = geo.uuid + colour;
    if (!batches.has(key)) batches.set(key, { geo, colour, matrices: [] });
    dummy.position.set(x, y, z);
    dummy.scale.set(sx, sy, sz);
    dummy.rotation.set(rx, ry, rz);
    dummy.updateMatrix();
    batches.get(key).matrices.push(dummy.matrix.clone());
  }
  const moundHeight = (x, z) => {
    const hills = [[-0.47, 0.10, 0.32], [0.26, -0.43, 0.26], [0.55, 0.22, 0.16]];
    return hills.reduce((height, [cx, cz, peak]) =>
      height + peak * Math.exp(-((x-cx)**2 + (z-cz)**2) / 0.072), 0);
  };
  for (let i = 0; i < 1900; i++) {
    const angle = random() * Math.PI * 2,
      r = Math.sqrt(random()) * 0.91;
    const x = Math.cos(angle) * r,
      z = Math.sin(angle) * r;
    const clearing = z > 0.06 && Math.abs(x - 0.22) < 0.26;
    const c = clearing
      ? {
          slate: ["#666e68", "#484f51"],
          sand: ["#c9b083", "#ded0ac"],
          bark: ["#805637", "#624630"],
        }[kit.ground]
      : ["#698343", "#56733b", "#82994c", "#475e2e"];
    const size = (clearing ? 0.042 : 0.061) * (0.5 + random());
    scatter(
      stone,
      c[i % c.length],
      x,
      0.37 + moundHeight(x, z) + (clearing ? 0 : 0.025 * (1 - r)),
      z,
      size,
      size * (clearing ? 0.48 : 0.8),
      size,
      random(),
      random(),
      random(),
    );
  }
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
            0.42 + moundHeight(ox, oz) + h * (t - 0.26 * t * t),
            oz + Math.cos(a) * 0.55 * h * t * t,
          );
        const curve = new T.QuadraticBezierCurve3(
          path(0),
          new T.Vector3(ox, 0.42 + moundHeight(ox, oz) + h * 0.52, oz),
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
  for (const { geo, colour, matrices } of batches.values()) {
    const surface = material(colour);
    if (geo === leaf) surface.side = T.DoubleSide;
    const mesh = new T.InstancedMesh(geo, surface, matrices.length);
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    group.add(mesh);
    geometries.add(geo);
  }
  return {
    group,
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
    const pmrem = new T.PMREMGenerator(renderer),
      room = new RoomEnvironment(),
      env = pmrem.fromScene(room);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.38;
    room.dispose();
    pmrem.dispose();
    scene.add(new T.HemisphereLight(0xfff6e2, 0x7e896c, 1.0));
    const sun = new T.DirectionalLight(0xfff5de, 1.55);
    sun.position.set(-3, 5, 3);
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
    const draw = () => renderer.render(scene, camera);
    controls.addEventListener("change", draw);
    const resize = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.tan(T.MathUtils.degToRad(16.7)) / Math.min(1, camera.aspect)));
      camera.updateProjectionMatrix();
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    runtime.current = { scene, draw, controls, camera, sun, rimLight };
    return () => {
      runtime.current = null;
      observer.disconnect();
      controls.dispose();
      env.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);
  useEffect(() => {
    if (!runtime.current) return;
    const { scene, draw } = runtime.current,
      land = buildLandscape(kit);
    scene.add(land.group);
    draw();
    return () => {
      scene.remove(land.group);
      land.dispose();
    };
  }, [kit]);
  useEffect(() => {
    if (!runtime.current) return;
    const { sun, rimLight, draw } = runtime.current;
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
      <div className="specimen">
        <span>{options.vessel[kit.vessel][0]}</span>
        <strong>{options.plant[kit.plant][0]}</strong>
      </div>
      <div
        className="viewport"
        ref={host}
        role="img"
        aria-label={description}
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
        {fallback && (
          <TerrariumPreview
            scene={{
              theme: dusk ? "dusk" : "studio",
              vessel: kit.vessel,
              planting: kit.plant === "fittonia" ? "veins" : kit.plant,
              accent: kit.ground === "slate" ? "stone" : kit.ground,
              week: 0,
            }}
          />
        )}
      </div>
      <div className="stage-tools">
      <span className="stage-note">
        {fallback ? "Illustrated preview" : "Drag to rotate · ← →"}
      </span>
      <div className="light-switch" role="group" aria-label="Preview lighting">
        {["Daylight", "Dusk"].map((name, index) => (
          <button key={name} aria-pressed={dusk === Boolean(index)} onClick={() => setDusk(Boolean(index))}>
            <span aria-hidden="true">{index ? "☾" : "☼"}</span> {name}
          </button>
        ))}
      </div>
      </div>
    </div>
  );
}
