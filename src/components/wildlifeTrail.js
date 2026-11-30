import { CatmullRomCurve3, Vector3 } from "three";
import { bedHeight } from "./forestFloor.js";

const steps = 180;

// The two trails occupy open ground in front of and beside the miniature.
const trails = {
  snail: {
    points: [[-.27,.69],[-.10,.685],[.12,.705],[.20,.76],[.12,.827],[-.08,.83],[-.28,.80],[-.34,.75]],
    length: .099, width: .049, clearance: .007,
  },
  ladybird: {
    points: [[.65,.325],[.72,.285],[.77,.31],[.73,.43],[.65,.53],[.595,.56],[.595,.46],[.61,.38]],
    length: .078, width: .066, clearance: .008,
  },
};

export function groundCoverBounds(batches, tuft, stone, layers) {
  const regions = Object.values(trails).map(({ points, length }) => {
    const xs = points.map(p => p[0]), zs = points.map(p => p[1]);
    const margin = length + .09;
    return [Math.min(...xs)-margin, Math.max(...xs)+margin, Math.min(...zs)-margin, Math.max(...zs)+margin];
  });
  const bounds = [];
  for (const { geo, matrices, layer } of batches.values()) {
    if (!(geo === tuft || (geo === stone && layer === layers.decor))) continue;
    if (!geo.boundingBox) geo.computeBoundingBox();
    for (const matrix of matrices) {
      const x = matrix.elements[12], z = matrix.elements[14];
      if (!regions.some(([left,right,back,front]) => x >= left && x <= right && z >= back && z <= front)) continue;
      bounds.push(geo.boundingBox.clone().applyMatrix4(matrix));
    }
  }
  return bounds;
}

export function wildlifeTrail(kind, cover) {
  const { points, length, width, clearance } = trails[kind];
  const curve = new CatmullRomCurve3(points.map(([x,z]) => new Vector3(x,0,z)), true);
  const distance = curve.getLength();
  const samples = [];
  for (let i = 0; i < steps; i++) {
    const { x: px, z: pz } = curve.getPointAt(i / steps);
    const { x: c, z: s } = curve.getTangentAt(i / steps);
    const front = bedHeight(px + length*c, pz + length*s);
    const back = bedHeight(px - length*c, pz - length*s);
    const slope = Math.max(-.36, Math.min(.36, (front-back)/(2*length)));
    let top = bedHeight(px, pz);
    for (const along of [-length, 0, length]) {
      for (const across of [-width, 0, width]) {
        top = Math.max(top, bedHeight(px + along*c - across*s, pz + along*s + across*c) - slope*along);
      }
    }
    for (const box of cover) {
      const dx = (box.min.x + box.max.x) / 2 - px, dz = (box.min.z + box.max.z) / 2 - pz;
      const hx = (box.max.x - box.min.x) / 2, hz = (box.max.z - box.min.z) / 2;
      if (Math.abs(dx*c + dz*s) <= length + hx*Math.abs(c) + hz*Math.abs(s) + .009 &&
          Math.abs(-dx*s + dz*c) <= width + hx*Math.abs(s) + hz*Math.abs(c) + .009) {
        const along = dx*c + dz*s;
        const reach = hx*Math.abs(c) + hz*Math.abs(s);
        top = Math.max(top, box.max.y - slope*along + Math.abs(slope)*reach);
      }
    }
    samples.push({ px, pz, c, s, slope, height: top + clearance });
  }
  // Round off abrupt changes in contact height without cutting through the high point.
  const heights = samples.map((sample, i) => {
    let height = sample.height;
    for (let j = -14; j <= 14; j++) {
      height = Math.max(height, samples[(i+j+steps)%steps].height - Math.abs(j)*distance/steps*.45);
    }
    return height;
  });
  return (animal, travelled) => {
    const index = ((travelled / distance) % 1) * steps;
    const i = Math.floor(index), next = (i+1) % steps, t = index-i;
    const a = samples[i], b = samples[next];
    const blend = (from,to) => from + t*(to-from);
    const heading = Math.atan2(blend(a.s,b.s), blend(a.c,b.c));
    const pitch = Math.atan(blend(a.slope,b.slope));
    animal.position.set(blend(a.px,b.px), blend(heights[i],heights[next]), blend(a.pz,b.pz));
    if (kind === "snail") animal.rotation.set(0, -heading, pitch, "YXZ");
    else animal.rotation.set(-pitch, Math.PI/2-heading, 0, "YXZ");
  };
}
