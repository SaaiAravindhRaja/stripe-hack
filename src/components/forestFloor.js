import * as T from "three";

const cushions = [
  [-0.46, 0.14, 0.27, 0.34], [0.12, -0.40, 0.24, 0.40],
  [0.54, 0.15, 0.20, 0.28], [-0.22, -0.58, 0.18, 0.28],
  [-0.22, 0.42, 0.16, 0.23], [0.44, -0.41, 0.14, 0.22],
];

export function bedHeight(x, z) {
  const hill = cushions.reduce((sum, [cx, cz, peak, width]) =>
    sum + peak * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (width * width)), 0);
  const ripple = Math.sin(18*x + 2*Math.cos(13*z)) * Math.cos(17*z - x) * 0.014;
  const pillows = .035 * Math.cos(15*x + Math.sin(9*z)) * Math.cos(14*z + Math.cos(8*x));
  return 0.365 + (hill + ripple + pillows) * Math.min(1, Math.max(0, (0.98 - Math.hypot(x,z)) * 10));
}

function pathAt(x, z) {
  return Math.abs(x - 0.24 + 0.19*Math.sin(4*z)) < 0.13 + 0.06*z + 0.02*Math.sin(23*z) && z > -0.3;
}

export function buildBed(radius, moss, trail) {
  const vertices = [], uvs = [], indices = [[], []];
  const rings = 44, slices = 120;
  for (let i = 0; i <= rings; i++) {
    for (let j = 0; j <= slices; j++) {
      const angle = Math.PI * 2 * j / slices;
      const x = Math.cos(angle) * radius * i/rings, z = Math.sin(angle) * radius * i/rings;
      vertices.push(x, bedHeight(x,z), z);
      uvs.push((x + 1) * 1.45, (z + 1) * 1.45);
      if (i && j) {
        const a = i*(slices+1)+j, b = a-slices-1;
        indices[Number(pathAt(x,z))].push(b-1,b,a, b-1,a,a-1);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices.flat());
  geometry.addGroup(0,indices[0].length,0);
  geometry.addGroup(indices[0].length,indices[1].length,1);
  geometry.computeVertexNormals();
  return new T.Mesh(geometry,[moss,trail]);
}

export function mossTuft() {
  const positions = [], colours = [];
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, x = Math.cos(a), z = Math.sin(a), h = 0.6 + 0.4 * (i%3)/2;
    positions.push(x*.09-z*.12,0,z*.09+x*.12, x*.09+z*.12,0,z*.09-x*.12, x*.58,h,z*.58);
    colours.push(.28,.38,.16, .35,.44,.17, .90,1,.50);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute("color",new T.Float32BufferAttribute(colours,3));
  geometry.computeVertexNormals();
  return geometry;
}

export function populateBed(random, scatter, stone, tuft, ground) {
  const greens = ["#526f37","#67803b","#83a24b","#a5af53"];
  const groundColours = { sand: ["#d6c39b","#bcab87"], bark: ["#583d28","#705136"], slate: ["#4e5551","#676a61"] };
  for (let i = 0; i < 11500; i++) {
    const angle = random()*Math.PI*2, radius = 0.96*Math.sqrt(random());
    const x = Math.cos(angle)*radius, z = Math.sin(angle)*radius;
    const y = bedHeight(x,z), spin = random()*6.28;
    if (pathAt(x,z)) {
      if (i % 4) continue;
      const size = (0.3 + random()) * (ground === "sand" ? 0.010 : 0.032);
      scatter(stone,groundColours[ground][i%2],x,y+size*.11,z,size,size*.35,size*.7,.1,spin,.2);
    } else {
      const patch = .50 + .25*Math.sin(9*x+2*Math.sin(8*z)) + .25*Math.cos(11*z-4*x);
      const tint = Math.min(3,Math.floor(3.15*patch + .8*random()));
      const size = .011 + .018*random() + .020*patch;
      scatter(tuft,greens[tint],x,y-.002,z,size,size*(.76+random()),size,.16*patch,spin,.08);
    }
  }
}
