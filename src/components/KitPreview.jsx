import "./assembly.css";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { groundCoverBounds, wildlifeTrail } from "./wildlifeTrail.js";
import { bedHeight, buildBed, mossTuft, populateBed } from "./forestFloor.js";
import gardenUrl from "../assets/materials/garden.webp";
import greenhouseUrl from "../assets/materials/greenhouse.webp";
const surfaceImages = import.meta.glob("../assets/materials/*.webp", { eager: true, import: "default" });
import TerrariumPreview from "./TerrariumPreview.jsx";
import { options } from "../domain/kit.js";

function contactShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(.60, "#fff");
  gradient.addColorStop(.77, "#777");
  gradient.addColorStop(1, "#000");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}

function contactShadow(texture, radius, height, opacity) {
  const shadow = new T.Mesh(
    new T.PlaneGeometry(radius * 2, radius * 2),
    new T.MeshBasicMaterial({ color: 0x130e09, alphaMap: texture, transparent: true, opacity, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = height;
  return shadow;
}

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
    materials.set(surface.uuid, surface);
    return surface;
  }
  const soil = textured("earth", "#a38974", 0.028);
  const plate = textured("rock", "#616765", 0.008);
  const rockFace = textured("rock", "#b6b6a2", 0.038);
  for (const [radius, height, y, colour] of [
    [1.21, 0.12, -0.085, "#494a43"],
    [1.18, 0.018, -0.153, "#aa8e5b"],
    [1.13, 0.05, -0.187, "#33352f"],
  ]) {
    add(new T.CylinderGeometry(radius, radius, height, 96), height === 0.12 ? plate : material(colour), 0, y, 0);
  }
  const dome = kit.vessel === "dome";
  const seatShadow = contactShadow(textures.contact, dome ? 1.2 : .88, -.024, .56);
  layers.bowl.add(seatShadow);
  geometries.add(seatShadow.geometry);
  materials.set("seatShadow", seatShadow.material);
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
    color: 0xf5faf7,
    metalness: 0,
    roughness: 0.019,
    transmission: 0.978,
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
  glassEdge.transmission = 0.89;
  materials.set("glassEdge", glassEdge);
  const glassAssembly = new T.Group();
  layers.bowl.add(glassAssembly);
  const contour = new T.SplineCurve(
    profile.map(([x, y]) => new T.Vector2(x, dome ? y * .89 : y))
  ).getPoints(72);
  const beadGeometry = new T.SphereGeometry(1, 10, 8);
  const water = new T.MeshPhysicalMaterial({
    color: 0xc4d9cc, roughness: .06, metalness: .18, clearcoat: 1,
    transparent: true, opacity: .55, depthWrite: false, envMapIntensity: 1.8,
  });
  geometries.add(beadGeometry);
  materials.set("condensation", water);
  const beadPose = new T.Object3D();
  const dewPattern = (i, salt) => T.MathUtils.euclideanModulo(Math.sin(i * 127.1 + salt * 311.7) * 43758.5453, 1);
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
    const beads = Array.from({ length: dome ? 76 : 40 }, (_, index) => {
      const id = direction < 0 ? index : index + 83;
      return {
        angle: (direction < 0 ? Math.PI : 0) + (.015 + .97 * dewPattern(id, 1)) * Math.PI,
        height: .39 + .43 * dewPattern(id, 2),
        size: .006 + .014 * dewPattern(id, 3) ** 2,
        phase: dewPattern(id, 4), period: 11 + 18 * dewPattern(id, 5),
        travel: .035 + .14 * dewPattern(id, 6),
      };
    });
    const drops = new T.InstancedMesh(beadGeometry, water, beads.length);
    drops.instanceMatrix.setUsage(T.DynamicDrawUsage);
    drops.frustumCulled = false;
    drops.renderOrder = 3;
    half.add(drops);
    function condense(seconds) {
      beads.forEach(({ angle, height, size, phase, period, travel }, i) => {
        const age = (phase + seconds / period) % 1;
        const slide = T.MathUtils.smoothstep(age, .57, .94);
        const growth = T.MathUtils.smoothstep(age, 0, .45) * (1 - T.MathUtils.smoothstep(age, .86, 1));
        const at = (height - slide * travel) * (contour.length - 1);
        const base = Math.floor(at), t = at - base;
        const a = contour[base], b = contour[base + 1];
        const r = T.MathUtils.lerp(a.x, b.x, t) + .001;
        beadPose.position.set(r * Math.sin(angle), T.MathUtils.lerp(a.y, b.y, t), r * Math.cos(angle));
        beadPose.rotation.set(-Math.atan2(b.x - a.x, b.y - a.y), angle, 0, "YXZ");
        const radius = Math.max(.0001, size * growth);
        beadPose.scale.set(radius, radius * (1.15 + .75 * slide), radius * .62);
        beadPose.updateMatrix();
        drops.setMatrixAt(i, beadPose.matrix);
      });
      drops.instanceMatrix.needsUpdate = true;
    }
    return { half, edges, direction, condense };
  });
  layer = layers.soil;
  const radius = dome ? 1 : 0.98;
  for (const [bottom, top, y, h] of [
    [dome ? 0.97 : 0.69, dome ? 1 : 0.82, 0.08, 0.14],
    [dome ? 1 : 0.82, radius, 0.23, 0.17],
    [radius, radius, 0.335, 0.048],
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
  const fern = kit.plant === "fern";
  const rows = 14, columns = 4, uvs = [];
  for (let row = 0; row <= rows; row++) {
    const t = row / rows;
    const width = .008 + Math.sin(Math.PI * t ** (fern ? 1.35 : .89)) ** (fern ? .64 : .92);
    for (let col = 0; col <= columns; col++) {
      const u = col / columns, side = 2*u - 1;
      const ripple = .042 * Math.sin(22*t + side) * side ** 2;
      blade.push(side*width*(1+ripple), width*(.28-.42*side**2+ripple)-.45*t**3, t);
      uvs.push(u,t);
      if (row < rows && col < columns) {
        const i = row * (columns+1) + col, next = i + columns+1;
        faces.push(i,next,i+1, i+1,next,next+1);
      }
    }
  }
  leaf.setAttribute("position", new T.Float32BufferAttribute(blade, 3));
  leaf.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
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
  layer = layers.plants;
  const stalk = new T.CylinderGeometry(.007, .010, 1, 4);
  const capsule = new T.SphereGeometry(1, 7, 5);
  for (const [cx,cz] of [[-.57,.20],[.50,.04],[-.25,.43]]) {
    for (let i=0; i<11; i++) {
      const x = cx + (random()-.5)*.20, z = cz + (random()-.5)*.17;
      const h = .049 + random()*.088, tilt = -.24 + random()*.48;
      const y = bedHeight(x,z);
      scatter(stalk,"#845b32",x,y+h/2,z,.31,h,.31,0,0,tilt);
      scatter(capsule,"#aa8144",x-Math.sin(tilt)*h/2,y+h*(.50+.50*Math.cos(tilt)),z,
        .009,.016,.008,.20,0,tilt+.68);
    }
  }
  layer = layers.soil;
  const flecks = ["#92704f","#715639","#8a8571","#4b3828","#43372b"];
  for (let i = 0; i < 1700; i++) {
    const theta = random() * Math.PI * 2, y = .025 + random() * .315;
    const r = dome ? .97 + .03*Math.min(1,y/.15)
      : y < .15 ? .69 + .13 * (y-.01)/.14 : .82 + .16 * Math.min(1,(y-.145)/.17);
    const drainage = y < .112 + .018*Math.sin(theta*4);
    const size = drainage ? .022 + random()*.027 : .004 + random()**2*.019;
    scatter(stone, drainage ? ["#655a49","#544b3c","#81725d"][i%3] : flecks[i%5], (r-.008)*Math.cos(theta), y, (r-.008)*Math.sin(theta),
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
  const crowns = [];
  if (kit.plant !== "moss") {
    dummy.rotation.order = "YXZ";
    const leafTints = fern ? ["#c1c786", "#e6e6ae", "#f5e8af"] : ["#e9dacc", "#ccd6c1", "#fff0df"];
    for (const [ox, oz, height] of [[-.25,-.19,1.05],[.31,-.26,.84],[-.39,.28,.60]]) {
      const base = bedHeight(ox,oz) - .025;
      const pivot = new T.Group();
      pivot.position.set(ox, base, oz);
      layers.plants.add(pivot);
      crowns.push(pivot);
      layer = new T.Group();
      layer.name = "crown-" + crowns.length;
      layer.position.copy(pivot.position).negate();
      pivot.add(layer);
      const stems = fern ? 9 : 5;
      for (let f = 0; f < stems; f++) {
        const angle = f * 2.4 + random() * .55;
        const h = height * (.68 + random() * .36);
        const reach = h * (.32 + .22 * random());
        const outward = new T.Vector3(Math.sin(angle),0,Math.cos(angle));
        const start = new T.Vector3(ox,base,oz);
        const tip = start.clone().addScaledVector(outward,reach);
        tip.y += h * (fern ? .68 : .55);
        const control = start.clone().addScaledVector(outward,reach*.30);
        control.y += h * (fern ? .99 : .47);
        const curve = new T.QuadraticBezierCurve3(start,control,tip);
        add(new T.TubeGeometry(curve,14,fern ? .006 : .009,5,false), material(fern ? "#756238" : "#68824b"),0,0,0);
        const pairs = fern ? 12 : 3;
        for (let i=0; i<pairs; i++) {
          for (const side of [-1,1]) {
            const t = .17 + .80 * (i + (fern && side === 1 ? .28 : 0)) / pairs;
            const p = curve.getPoint(t);
            const length = h * (fern ? .183 : .35) * (.38 + .72*Math.sin(Math.PI*t));
            const yaw = angle + side * (1.22 - .58*t + random()*.16);
            scatter(leaf, leafTints[(i+f)%3], p.x,p.y,p.z,
              length*(fern ? .36 : .40),length*.35,length,
              -.44 + .31*t + random()*.21,yaw,side*(.12 + random()*.40));
          }
        }
      }
    }
  }
  for (const { layer, geo, colour, matrices } of batches.values()) {
    const surface = material(colour);
    if (geo === leaf) {
      surface.map = textures[fern ? "fern-leaf" : "fittonia-leaf"];
      surface.roughness = fern ? .57 : .48;
    }
    if (geo === leaf || geo === tuft) surface.side = T.DoubleSide;
    if (geo === tuft) surface.vertexColors = true;
    const mesh = new T.InstancedMesh(geo, surface, matrices.length);
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    layer.add(mesh);
    geometries.add(geo);
  }
  const snail = new T.Group(), ladybird = new T.Group();
  layers.wildlife.add(snail, ladybird);
  snail.scale.setScalar(.68);
  ladybird.scale.setScalar(.70);
  layer = snail;
  const oval = new T.SphereGeometry(1, 18, 12);
  function body(colour, x, y, z, sx, sy, sz) {
    const mesh = add(oval, material(colour), x, y, z);
    mesh.scale.set(sx, sy, sz);
    return mesh;
  }
  const foot = body("#a39872", 0, .026, 0, .135, .034, .053);
  body("#895d35", -.02, .094, 0, .088, .089, .063);
  const coil = new T.CatmullRomCurve3(Array.from({length: 40}, (_, i) => {
    const a = i * .28, r = .004 + i * .0016;
    return new T.Vector3(-.02+r*Math.cos(a), .094+r*Math.sin(a), .062*Math.sqrt(1-(r/.088)**2));
  }));
  add(new T.TubeGeometry(coil, 40, .005, 5, false), material("#ccb183"), 0, 0, 0);
  for (const side of [-1, 1]) {
    body("#80785b", .116, .063, side*.022, .007, .035, .007).rotation.z = -.32;
    body("#393629", .126, .095, side*.022, .009,.009,.009);
  }
  layer = ladybird;
  body("#29231d", 0, .034, .06, .044,.038,.043);
  for (const side of [-1, 1]) {
    body("#ac3824", side*.029, .045, 0, .032,.046,.076);
    for (const dz of [-.028,.023]) body("#251e18", side*.033, .088, dz,.009,.004,.01);
  }
  const legs = [];
  for (const side of [-1, 1]) {
    for (let row = 0; row < 3; row++) {
      const leg = new T.Group();
      leg.position.set(side*.034, .03, (row-1)*.037);
      ladybird.add(leg);
      layer = leg;
      const reach = (row-1)*.016;
      const joint = new T.CatmullRomCurve3([
        new T.Vector3(), new T.Vector3(side*.025, -.007, reach),
        new T.Vector3(side*.043, -.028, reach+.003),
        new T.Vector3(side*.054, -.029, reach+.009),
      ]);
      add(new T.TubeGeometry(joint, 5, .004, 4, false), material("#373025"), 0, 0, 0);
      legs.push({ leg, side, phase: (row + Number(side > 0)) * Math.PI });
    }
  }
  const cover = groundCoverBounds(batches, tuft, stone, layers);
  const glide = wildlifeTrail("snail", cover);
  const crawl = wildlifeTrail("ladybird", cover);
  function moveWildlife(seconds) {
    const glideDistance = seconds*.015 + .0009*Math.sin(seconds*2.2);
    glide(snail, glideDistance);
    foot.scale.x = .135 * (1 + .038*Math.sin(seconds*2.2));

    const clock = seconds + 1.3;
    const beat = clock % 8.6;
    const ease = (start, duration) => T.MathUtils.smootherstep(beat, start, start+duration);
    const walked = .23*Math.floor(clock/8.6) + .145*ease(0,3.7) + .085*ease(4.9,2.3);
    crawl(ladybird, walked);
    const swing = Math.sin(Math.PI*T.MathUtils.clamp(beat/3.7,0,1)) +
      Math.sin(Math.PI*T.MathUtils.clamp((beat-4.9)/2.3,0,1));
    for (const { leg, side, phase } of legs) {
      const stride = walked * (2*Math.PI/.043) + phase;
      leg.rotation.y = side*.28*Math.sin(stride);
      leg.rotation.z = side*.20*swing*Math.max(0, -Math.cos(stride));
    }
  }
  function updateEnvironment(seconds) {
    for (const pane of glassHalves) pane.condense(seconds);
    crowns.forEach((crown, i) => {
      const breeze = .038 * Math.sin(.94 * seconds + i * .8) + .014 * Math.sin(1.61 * seconds + i);
      crown.rotation.z = breeze;
      crown.rotation.x = .021 * Math.sin(.73 * seconds + i);
    });
  }
  updateEnvironment(0);
  moveWildlife(0);
  group.traverse((mesh) => {
    if (!mesh.isMesh || mesh.material.transparent || mesh.material === glass || mesh.material === glassEdge) return;
    mesh.receiveShadow = true;
    mesh.castShadow = !mesh.isInstancedMesh || mesh.geometry === leaf || mesh.parent === layers.decor;
  });
  return {
    group, layers, moveWildlife, updateEnvironment,
    splitGlass(spread, angle) {
      seatShadow.material.opacity = .56 * (1 - spread);
      seatShadow.visible = spread < 1;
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

export default function KitPreview({ kit, onReady }) {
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
  useEffect(() => { onReady?.(); }, [onReady]);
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
