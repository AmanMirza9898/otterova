import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { addFur, LOW_END } from "./fur.js";
import { makeScreen } from "./screen.js";

export { makeScreen };

// Ottie as a high-end plush toy, built in code (no model file to download).
// Every soft part is a sphere reshaped in code. Per vertex it carries a colour (cocoa fur, cream
// face and belly), a fur amount (short on the face, parted along seams) and a seam dent, so the
// sewn panels pinch in slightly like a real stuffed toy. Fur shells are added on top (fur.js).
export const C = {
  fur: "#7b5843",
  furDark: "#634533",
  furDeep: "#47301f",
  cream: "#efe1c8",
  light: "#ddc6a6",
  ink: "#0b0909",
  nose: "#2c211d",
  thread: "#2a1c16",
  felt: "#a9aaae",
  feltDark: "#717277",
  feltStitch: "#8c8d92",
};

const col = (hex) => new THREE.Color(hex);
const smooth = THREE.MathUtils.smoothstep;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
// 1 at x = 0, fading to 0 at |x| = w: the profile of a seam
const band = (x, w) => 1 - smooth(Math.abs(x), w * 0.3, w);
const v = new THREE.Vector3();
const c = new THREE.Color();
const DETAIL = LOW_END ? 0.6 : 1;

/**
 * Sphere → plush panel.
 * paint(p, out): colour from the unit-sphere point p.  shape(p): may move the point.
 * extra.seam(p): 0..1 seam strength (pinches in, parts the fur, darkens a touch).
 * extra.fur(p): 0..1 fur length.
 */
function blob([sx, sy, sz], paint, shape, detail = [48, 36], extra = {}) {
  const g = new THREE.SphereGeometry(
    1,
    Math.max(16, Math.round(detail[0] * DETAIL)),
    Math.max(12, Math.round(detail[1] * DETAIL))
  );
  const pos = g.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const furMask = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const p = v.clone();
    paint(p, c);
    const seam = extra.seam ? clamp01(extra.seam(p)) : 0;
    c.multiplyScalar(1 - seam * 0.22);
    colors.set([c.r, c.g, c.b], i * 3);
    furMask[i] = (extra.fur ? extra.fur(p) : 1) * (1 - seam * 0.85);
    if (shape) shape(v);
    v.multiplyScalar(1 - seam * 0.03);
    pos.setXYZ(i, v.x * sx, v.y * sy, v.z * sz);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  g.setAttribute("furMask", new THREE.BufferAttribute(furMask, 1));
  g.computeVertexNormals();
  return g;
}

// Points on the surface of an (unshaped) blob, for thread lines that sit in its seams.
// `pts` are the two in-plane unit coordinates; `axis` is the one solved for (positive side).
function onBlob([sx, sy, sz], pts, axis = "y") {
  return pts.map(([a, b]) => {
    const h = Math.sqrt(Math.max(0, 1 - a * a - b * b));
    const p = axis === "y" ? [a, h, b] : axis === "z" ? [a, b, h] : [h, a, b];
    return [p[0] * sx, p[1] * sy, p[2] * sz];
  });
}

export function makeMaterials() {
  return {
    // Faux fur backing; the shells on top carry the fuzz
    plush: new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      vertexColors: true,
      roughness: 0.95,
      sheen: 1,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color("#f2dcc4"),
    }),
    plushDark: new THREE.MeshPhysicalMaterial({
      color: C.fur, roughness: 0.95, sheen: 1, sheenRoughness: 0.7, sheenColor: new THREE.Color("#e8cdb2"),
    }),
    // Safety-glass bead eyes
    ink: new THREE.MeshPhysicalMaterial({
      color: C.ink, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.4,
    }),
    // Velvety flocked nose
    nose: new THREE.MeshPhysicalMaterial({
      color: C.nose, roughness: 0.85, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color("#8a7266"),
    }),
    thread: new THREE.MeshStandardMaterial({ color: C.thread, roughness: 0.9 }),
    shine: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
    whisker: new THREE.MeshBasicMaterial({ color: "#f3ece2", transparent: true, opacity: 0.8 }),
  };
}

function mesh(geo, mat, [x, y, z] = [0, 0, 0], parent) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent?.add(m);
  return m;
}

function tube(points, radius, mat, parent, segments = 20) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return mesh(new THREE.TubeGeometry(curve, segments, radius, 6, false), mat, undefined, parent);
}

// Capsule between two points, for arms and legs
function limb(a, b, r, mat, parent) {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const dir = B.clone().sub(A);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, dir.length(), 10, 20), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  parent?.add(m);
  return m;
}

// Mitten paw: toes point along +x, top is +y; two stitched toe lines across the top
function paw(M, parent) {
  const g = new THREE.Group();
  const S = [0.26, 0.19, 0.25];
  const fur = col(C.fur), deep = col(C.furDark);
  const toes = (p) => (band(p.z - 0.34, 0.13) + band(p.z + 0.34, 0.13)) * smooth(p.x, 0.1, 0.4) * smooth(p.y, -0.2, 0.25);
  const m = mesh(
    blob(S, (p, out) => out.copy(fur).lerp(deep, smooth(-p.y, 0.1, 1) * 0.45), null, [56, 40], { seam: toes, fur: () => 0.55 }),
    M.plush, [0, 0, 0], g
  );
  m.userData.fur = 1;
  for (const z of [-0.34, 0.34]) tube(onBlob(S, [[0.3, z], [0.6, z], [0.88, z * 0.8]]), 0.009, M.thread, g, 8);
  parent?.add(g);
  return g;
}

// Big upright foot: sole faces +z, toes up; three toes stitched across the top of the sole
function foot(M, parent) {
  const g = new THREE.Group();
  const S = [0.33, 0.44, 0.21];
  const fur = col(C.fur), deep = col(C.furDark);
  const toes = (p) => (band(p.x - 0.32, 0.12) + band(p.x + 0.32, 0.12)) * smooth(p.y, 0.25, 0.5) * smooth(p.z, 0.15, 0.45);
  mesh(
    blob(S, (p, out) => out.copy(fur).lerp(deep, smooth(-p.z, 0.2, 1) * 0.35), null, [64, 48], {
      seam: toes,
      fur: (p) => 1 - smooth(p.z, 0.2, 0.7) * 0.55, // velvety short pile on the sole
    }),
    M.plush, [0, 0, 0], g
  );
  for (const x of [-0.32, 0.32]) tube(onBlob(S, [[x, 0.42], [x * 1.05, 0.66], [x * 1.1, 0.86]], "z"), 0.01, M.thread, g, 8);
  parent?.add(g);
  return g;
}

// ---------- Head: centred on the origin, facing +z ----------
const EYE = { x: 0.47, y: 0.13, z: 0.97 };

export function buildHead(M) {
  const head = new THREE.Group();
  const fur = col(C.fur), deep = col(C.furDark), cream = col(C.cream), light = col(C.light);
  const S = [1.32, 1.1, 1.12];

  // The cream face piece: muzzle and cheeks, with a brown stripe running down to the nose
  const creamOf = (p) => {
    const lower = smooth(-p.y, -0.22, 0.12);
    const front = smooth(p.z, -0.3, 0.25);
    const bridge = (1 - smooth(Math.abs(p.x), 0.1, 0.3)) * smooth(p.y, -0.4, -0.12);
    return clamp01(lower * front - bridge);
  };
  const eyeU = [EYE.x / S[0], EYE.y / S[1], EYE.z / S[2]];
  const eyeDist = (p) => Math.min(
    Math.hypot(p.x - eyeU[0], p.y - eyeU[1], p.z - eyeU[2]),
    Math.hypot(p.x + eyeU[0], p.y - eyeU[1], p.z - eyeU[2])
  );

  const skull = blob(
    S,
    (p, out) => {
      out.copy(fur).lerp(deep, smooth(p.y, 0.45, 1) * 0.3 + smooth(-p.z, 0.3, 1) * 0.2);
      out.lerp(light, creamOf(p) * 0.6).lerp(cream, creamOf(p) * smooth(p.z, 0.3, 0.8));
    },
    (p) => {
      // full, squishy cheeks
      const cheek = smooth(Math.abs(p.x), 0.35, 0.9) * smooth(-p.y, -0.3, 0.5);
      p.x *= 1 + cheek * 0.1;
      p.y *= 1 - cheek * 0.05;
    },
    [96, 72],
    {
      // seams: around the cream face piece, and down the middle of the crown
      seam: (p) => Math.max(
        band(creamOf(p) - 0.5, 0.16) * smooth(p.z, -0.3, 0.1),
        band(p.x, 0.06) * smooth(p.y, 0.3, 0.5) * (1 - smooth(p.z, 0.55, 0.85))
      ),
      fur: (p) => (1 - creamOf(p) * 0.35) * smooth(eyeDist(p), 0.15, 0.3),
    }
  );
  mesh(skull, M.plush, [0, 0, 0], head);

  // Muzzle: two puffy cream pads and a chin, short pile
  const cream2 = (p, out) => out.copy(light).lerp(cream, smooth(p.z, -0.4, 0.5));
  for (const s of [-1, 1]) {
    mesh(blob([0.38, 0.29, 0.32], cream2, null, [40, 30]), M.plush, [s * 0.23, -0.38, 0.96], head).userData.fur = 0.5;
  }
  mesh(blob([0.26, 0.17, 0.23], cream2, null, [32, 24]), M.plush, [0, -0.6, 0.93], head).userData.fur = 0.5;

  // Velvet nose: a soft rounded triangle
  const noseGeo = blob([0.25, 0.155, 0.16], (p, out) => out.set(1, 1, 1), (p) => {
    p.x *= 1 - smooth(-p.y, -0.2, 1) * 0.38;
    p.y *= 1 + smooth(p.y, 0.2, 1) * 0.05;
  }, [32, 24]);
  const nose = mesh(noseGeo, M.nose, [0, -0.2, 1.23], head);
  nose.rotation.x = -0.22;

  // Embroidered mouth: a short line down from the nose into a little smile
  tube([[0, -0.33, 1.27], [0, -0.45, 1.27]], 0.014, M.thread, head, 6);
  tube([[0, -0.45, 1.27], [-0.1, -0.51, 1.27], [-0.2, -0.45, 1.23]], 0.014, M.thread, head, 12);
  tube([[0, -0.45, 1.27], [0.1, -0.51, 1.27], [0.2, -0.45, 1.23]], 0.014, M.thread, head, 12);

  // Ears: small, soft, floppy (each on a pivot at its base)
  const ears = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(s * 1.0, 0.66, -0.12);
    head.add(pivot);
    ears.push(pivot);
    const ear = mesh(
      blob([0.27, 0.25, 0.14], (p, out) => out.copy(fur).lerp(col(C.furDeep), smooth(p.z, 0.1, 0.8) * 0.8), null, [36, 28]),
      M.plush, [s * 0.06, 0.1, 0], pivot
    );
    ear.rotation.set(0, s * 0.45, -s * 0.35);
    ear.userData.fur = 0.55;
  }

  // Eyes: glossy safety-glass beads with two catch-lights
  const look = new THREE.Group();
  head.add(look);
  const eyes = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(s * EYE.x, EYE.y, EYE.z);
    eye.rotation.y = s * 0.3;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), M.ink);
    ball.scale.set(0.17, 0.185, 0.12);
    eye.add(ball);
    const big = mesh(new THREE.SphereGeometry(1, 12, 10), M.shine, [0.05, 0.07, 0.105], eye);
    big.scale.set(0.045, 0.05, 0.02);
    const small = mesh(new THREE.SphereGeometry(1, 10, 8), M.shine, [-0.05, -0.065, 0.1], eye);
    small.scale.set(0.02, 0.02, 0.01);
    look.add(eye);
    eyes.push(eye);
  }

  // Happy eyes: little stitched arches
  const happy = new THREE.Group();
  for (const s of [-1, 1]) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.028, 10, 24, Math.PI), M.thread);
    arc.position.set(s * EYE.x, EYE.y - 0.04, EYE.z + 0.09);
    arc.rotation.y = s * 0.3;
    happy.add(arc);
  }
  happy.visible = false;
  head.add(happy);

  // Whiskers: fine, pale and a little curved, like clear nylon on a plush toy
  for (const s of [-1, 1]) {
    tube([[s * 0.42, -0.36, 1.18], [s * 0.95, -0.27, 1.1], [s * 1.5, -0.24, 0.9]], 0.006, M.whisker, head, 16);
    tube([[s * 0.42, -0.43, 1.18], [s * 0.98, -0.44, 1.1], [s * 1.55, -0.52, 0.88]], 0.006, M.whisker, head, 16);
    tube([[s * 0.41, -0.5, 1.15], [s * 0.9, -0.6, 1.06], [s * 1.38, -0.78, 0.86]], 0.005, M.whisker, head, 16);
  }

  return { head, look, eyes, happy, ears };
}

// ---------- Upright Ottie (peeking over things). Origin = head centre. ----------
export function buildUpright() {
  const M = makeMaterials();
  const root = new THREE.Group();
  const fur = col(C.fur), cream = col(C.cream), deep = col(C.furDark);

  const body = new THREE.Group();
  body.position.y = -1.55;
  const bellyOf = (p) => smooth(p.z, 0.3, 0.75) * (1 - smooth(Math.abs(p.x), 0.25, 0.7));
  const torso = blob(
    [1.0, 1.18, 0.82],
    (p, out) => {
      out.copy(fur).lerp(deep, smooth(-p.z, 0.2, 0.9) * 0.35);
      out.lerp(cream, bellyOf(p));
    },
    (p) => {
      const neck = smooth(p.y, 0.25, 1);
      p.x *= 1 - neck * 0.22;
      p.z *= 1 - neck * 0.15;
    },
    [64, 48],
    { seam: (p) => band(bellyOf(p) - 0.5, 0.18) * smooth(p.z, 0, 0.3) }
  );
  mesh(torso, M.plush, [0, 0, 0], body);
  root.add(body);

  const { head, look, eyes, happy, ears } = buildHead(M);
  root.add(head);

  const arms = {};
  for (const [side, s] of [["l", -1], ["r", 1]]) {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.6, -1.0, 0.5);
    limb([0, 0, 0], [0, -0.5, 0.05], 0.18, M.plushDark, pivot);
    const p = paw(M, pivot);
    p.position.set(0, -0.62, 0.08);
    p.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
    pivot.rotation.set(-0.35, 0, -s * 0.55);
    root.add(pivot);
    arms[side] = pivot;
  }

  addFur(root, [M.plush, M.plushDark]);
  return { root, head, look, eyes, happy, ears, body, arms, M };
}

// ---------- Plush laptop: grey felt, stitched edges, felt keys ----------
function stitchesAround(w, d, inset, mat, parent, transform) {
  // short dashes around a rounded rectangle (w × d), as an instanced mesh
  const pts = [];
  const hw = w / 2 - inset, hd = d / 2 - inset;
  const per = 2 * (hw + hd) * 2;
  const n = Math.round(per / 0.075);
  for (let i = 0; i < n; i++) {
    const u = (i / n) * per;
    let x, z, ang;
    if (u < 2 * hw) { x = -hw + u; z = -hd; ang = 0; }
    else if (u < 2 * hw + 2 * hd) { x = hw; z = -hd + (u - 2 * hw); ang = Math.PI / 2; }
    else if (u < 4 * hw + 2 * hd) { x = hw - (u - 2 * hw - 2 * hd); z = hd; ang = 0; }
    else { x = -hw; z = hd - (u - 4 * hw - 2 * hd); ang = Math.PI / 2; }
    pts.push([x, z, ang]);
  }
  const dash = new THREE.CapsuleGeometry(0.009, 0.03, 2, 6);
  dash.rotateZ(Math.PI / 2); // along x
  const inst = new THREE.InstancedMesh(dash, mat, pts.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1);
  pts.forEach(([x, z, ang], i) => {
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ang);
    const p = transform(x, z);
    m.compose(p, q, s);
    inst.setMatrixAt(i, m);
  });
  parent.add(inst);
  return inst;
}

function buildLaptop() {
  const laptop = new THREE.Group();
  const felt = new THREE.MeshPhysicalMaterial({
    color: C.felt, roughness: 1, sheen: 1, sheenRoughness: 0.8, sheenColor: new THREE.Color("#e4e4e8"),
  });
  const feltDark = new THREE.MeshPhysicalMaterial({ color: C.feltDark, roughness: 1, sheen: 0.6, sheenColor: new THREE.Color("#b9babf") });
  const stitch = new THREE.MeshStandardMaterial({ color: C.feltStitch, roughness: 1 });
  const W = 1.75, D = 1.15, T = 0.16;

  // Puffy base
  laptop.add(new THREE.Mesh(new RoundedBoxGeometry(W, T, D, 5, 0.07), felt));
  stitchesAround(W, D, 0.07, stitch, laptop, (x, z) => new THREE.Vector3(x, T / 2 + 0.012, z));

  // Felt keys sewn on
  const keyGeo = new RoundedBoxGeometry(0.12, 0.03, 0.1, 2, 0.012);
  const keys = new THREE.InstancedMesh(keyGeo, feltDark, 44);
  const m = new THREE.Matrix4();
  let n = 0;
  for (let r = 0; r < 4; r++) {
    for (let k = 0; k < 11; k++) {
      m.makeTranslation(-0.66 + k * 0.132, T / 2 + 0.018, -0.36 + r * 0.13);
      keys.setMatrixAt(n++, m);
    }
  }
  laptop.add(keys);
  const pad = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.02, 0.26, 2, 0.008), feltDark);
  pad.position.set(0, T / 2 + 0.014, 0.33);
  laptop.add(pad);

  // Puffy lid
  const hinge = new THREE.Group();
  hinge.position.set(0, T / 2 - 0.02, -D / 2 + 0.04);
  hinge.rotation.x = -0.16;
  const lid = new THREE.Mesh(new RoundedBoxGeometry(W, 1.18, 0.16, 5, 0.07), felt);
  lid.position.set(0, 0.6, -0.02);
  hinge.add(lid);
  stitchesAround(W, 1.18, 0.07, stitch, hinge, (x, z) => new THREE.Vector3(x, 0.6 + z, 0.072));

  // Screen panel sewn onto the lid
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(1.56, 0.98, 0.03, 3, 0.012), feltDark);
  bezel.position.set(0, 0.62, 0.065);
  hinge.add(bezel);
  const screen = makeScreen();
  const display = new THREE.Mesh(
    new THREE.PlaneGeometry(1.44, 0.88),
    new THREE.MeshBasicMaterial({ map: screen.tex, toneMapped: false, color: "#ececec" })
  );
  display.position.set(0, 0.62, 0.082);
  hinge.add(display);
  // Stitched cream "logo" patch on the back of the lid
  const logo = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 32), new THREE.MeshPhysicalMaterial({
    color: C.cream, roughness: 1, sheen: 1, sheenColor: new THREE.Color("#ffffff"),
  }));
  logo.rotation.x = Math.PI / 2;
  logo.position.set(0, 0.62, -0.115);
  hinge.add(logo);
  laptop.add(hinge);

  // Very short felt fuzz on the body and lid
  addFur(laptop, [felt], { length: 0.02, density: 110, gravity: 0, clump: 0.12, rim: "#bfc0c4", scatter: 0.05 });
  return { laptop, screen };
}

// ---------- Floating Ottie (hero): reclined on its back, laptop on the belly ----------
export function buildFloat() {
  const M = makeMaterials();
  const fur = col(C.fur), cream = col(C.cream), light = col(C.light), deep = col(C.furDark);

  const root = new THREE.Group();
  const bob = new THREE.Group();
  root.add(bob);

  // The body is built lying along x (head at -x, tail at +x, belly up), then reclined:
  // tipped towards the camera and with the head end raised, like the plush sitting back.
  const lift = new THREE.Group();
  lift.rotation.set(0.62, 0, -0.22);
  lift.position.set(0.15, 0.05, 0);
  bob.add(lift);

  // Round, squishy body with a big cream belly panel
  const bellyOf = (p) => smooth(p.y, 0.12, 0.5) * (1 - smooth(Math.abs(p.z), 0.45, 0.85)) * (1 - smooth(p.x, 0.55, 0.92));
  const torso = blob(
    [1.6, 1.05, 1.3],
    (p, out) => {
      out.copy(fur).lerp(deep, smooth(-p.y, 0.2, 0.9) * 0.35);
      const b = bellyOf(p);
      out.lerp(light, b).lerp(cream, b * smooth(p.y, 0.5, 0.9));
    },
    (p) => {
      const toTail = smooth(p.x, 0.15, 1.0);
      const k = 1 - toTail * 0.32;
      p.y *= k;
      p.z *= k;
    },
    [128, 80],
    {
      seam: (p) => band(bellyOf(p) - 0.5, 0.2) * smooth(p.y, -0.1, 0.2),
      fur: (p) => 1 + bellyOf(p) * 0.15, // the belly is extra fluffy
    }
  );
  const belly = mesh(torso, M.plush, [0.2, 0, 0], lift);

  // Chest and shoulders, cream continuing up to the chin
  const chestCream = (p) => smooth(p.y, -0.05, 0.45) * (1 - smooth(Math.abs(p.z), 0.45, 0.85));
  mesh(
    blob([0.98, 0.86, 1.02], (p, out) => out.copy(fur).lerp(light, chestCream(p)).lerp(cream, chestCream(p) * 0.6), null, [64, 48], {
      seam: (p) => band(chestCream(p) - 0.5, 0.2) * smooth(p.y, -0.2, 0.1),
    }),
    M.plush, [-1.25, 0.3, 0], lift
  );

  // Thick tapered tail
  const tail = new THREE.Group();
  tail.position.set(1.7, -0.08, 0);
  const tailMesh = mesh(
    blob(
      [1.2, 0.3, 0.44],
      (p, out) => out.copy(fur).lerp(deep, 0.35 + smooth(p.x, 0, 1) * 0.3),
      (p) => {
        const k = 1 - smooth(p.x, -0.8, 1) * 0.7;
        p.y *= k;
        p.z *= k;
      },
      [64, 32]
    ),
    M.plush, [0.95, 0, 0], tail
  );
  tailMesh.rotation.z = -0.12;
  tailMesh.userData.fur = 1.3;
  lift.add(tail);

  // Big feet up in the air, soles to the camera
  const feet = [];
  for (const [x, y, z, rz] of [[0.7, 0.62, 0.66, -0.3], [1.62, 0.52, 0.12, 0.22]]) {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    limb([0, 0, 0], [0.04, 0.32, 0.02], 0.22, M.plushDark, pivot);
    const f = foot(M, pivot);
    f.position.set(0.05, 0.66, 0.05);
    pivot.rotation.z = rz;
    pivot.userData.rz = rz;
    lift.add(pivot);
    feet.push(pivot);
  }

  // Plush laptop on the belly
  const { laptop, screen } = buildLaptop();
  laptop.position.set(0.38, 1.0, 0.08);
  laptop.rotation.set(0.06, -0.05, 0);
  laptop.userData.y = laptop.position.y;
  lift.add(laptop);

  // Chunky arms holding the keyboard
  const paws = [];
  for (const [z, reach] of [[0.62, [0.95, 0.34, -0.2]], [-0.42, [0.9, 0.34, 0.3]]]) {
    const pivot = new THREE.Group();
    pivot.position.set(-0.98, 0.72, z);
    pivot.userData.base = pivot.position.clone();
    limb([0, 0, 0], reach, 0.2, M.plushDark, pivot);
    const p = paw(M, pivot);
    p.position.set(reach[0] + 0.08, reach[1] + 0.04, reach[2]);
    p.rotation.set(0, 0, -0.25);
    lift.add(pivot);
    paws.push(pivot);
  }

  addFur(lift, [M.plush, M.plushDark]);

  // Head: kept outside the reclined body so it stays upright and faces the viewer
  lift.updateMatrix();
  const headMount = new THREE.Group();
  headMount.position.copy(new THREE.Vector3(-1.72, 1.02, 0.12).applyMatrix4(lift.matrix));
  headMount.rotation.set(0.05, 0.22, 0.14);
  bob.add(headMount);
  const { head, look, eyes, happy, ears } = buildHead(M);
  headMount.add(head);
  addFur(head, [M.plush, M.plushDark]);

  // Soft contact shadow: a tight dark core inside a wide soft falloff
  const radial = (stops) => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    const g = cv.getContext("2d");
    const grad = g.createRadialGradient(128, 128, 2, 128, 128, 128);
    stops.forEach(([o, cl]) => grad.addColorStop(o, cl));
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const shadow = new THREE.Group();
  const disc = (tex, sx, sz, x) => {
    const d = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })
    );
    d.rotation.x = -Math.PI / 2;
    d.scale.set(sx, sz, 1);
    d.position.x = x;
    shadow.add(d);
    return d;
  };
  const shadows = [
    disc(radial([[0, "rgba(60,36,22,.30)"], [0.5, "rgba(60,36,22,.12)"], [1, "rgba(60,36,22,0)"]]), 3.4, 1.5, 0.1),
    disc(radial([[0, "rgba(40,22,12,.55)"], [0.45, "rgba(40,22,12,.22)"], [1, "rgba(40,22,12,0)"]]), 2.2, 0.75, 0.25),
  ];
  shadow.position.y = -1.08;
  root.add(shadow);

  return { root, bob, lift, belly, head, look, eyes, happy, ears, tail, feet, paws, laptop, screen, shadow, shadows, M };
}

// ---------- Ottie at his desk (hero) ----------
// A low toy desk; Ottie sits behind it on a cushion, one paw typing on the plush laptop,
// the other resting by a mug (that's the one that waves). Origin = the floor under the desk.
function woodTexture() {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 128;
  const g = cv.getContext("2d");
  g.fillStyle = "#c79a70";
  g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 70; i++) {
    const y = Math.random() * 128;
    g.strokeStyle = `rgba(${Math.random() < 0.5 ? "120,78,46" : "230,196,160"},${0.08 + Math.random() * 0.12})`;
    g.lineWidth = 0.5 + Math.random() * 2;
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 2.5);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function buildDesk() {
  const M = makeMaterials();
  const fur = col(C.fur), cream = col(C.cream), light = col(C.light), deep = col(C.furDark);
  const root = new THREE.Group();

  // ----- Desk
  const DESK_Y = 1.76; // top surface
  const wood = new THREE.MeshPhysicalMaterial({ map: woodTexture(), roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  const desk = new THREE.Group();
  const top = new THREE.Mesh(new RoundedBoxGeometry(4.6, 0.16, 1.45, 4, 0.05), wood);
  top.position.set(0, DESK_Y - 0.08, 1.5);
  desk.add(top);
  for (const x of [-2.08, 2.08]) for (const z of [0.95, 2.05]) {
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.16, DESK_Y - 0.16, 0.16, 2, 0.04), wood);
    leg.position.set(x, (DESK_Y - 0.16) / 2, z);
    desk.add(leg);
  }
  root.add(desk);

  // Coffee mug (brand orange glaze) and a little plant
  const glaze = new THREE.MeshPhysicalMaterial({ color: "#c4552a", roughness: 0.3, clearcoat: 0.6 });
  const mug = new THREE.Group();
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.4, 32), glaze);
  cup.position.y = 0.2;
  mug.add(cup);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 10, 24), glaze);
  handle.position.set(0.21, 0.2, 0);
  mug.add(handle);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), new THREE.MeshStandardMaterial({ color: "#3b2418", roughness: 0.2 }));
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.37;
  mug.add(coffee);
  mug.position.set(-1.6, DESK_Y, 1.75);
  mug.rotation.y = -0.5;
  root.add(mug);

  const plant = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.32, 24), new THREE.MeshPhysicalMaterial({ color: "#e6d8c4", roughness: 0.8 }));
  pot.position.y = 0.16;
  plant.add(pot);
  const leafMat = new THREE.MeshPhysicalMaterial({ color: "#6e8f58", roughness: 0.7, sheen: 0.6, sheenColor: new THREE.Color("#b9d6a0") });
  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), leafMat);
    leaf.scale.set(0.07, 0.24, 0.035);
    const a = (i / 5) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.08, 0.48, Math.sin(a) * 0.08);
    leaf.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
    plant.add(leaf);
  }
  plant.position.set(-1.95, DESK_Y, 1.0);
  root.add(plant);

  // ----- Ottie (everything in here hops together)
  const otter = new THREE.Group();
  root.add(otter);

  // Floor cushion
  const cushion = new THREE.Mesh(
    new THREE.SphereGeometry(1, 48, 24),
    new THREE.MeshPhysicalMaterial({ color: "#c8673f", roughness: 1, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color("#f2b28e") })
  );
  cushion.scale.set(1.25, 0.24, 1.0);
  cushion.position.set(0, 0.22, 0.05);
  root.add(cushion); // stays on the floor when Ottie hops

  // Sitting body: pear shaped, cream chest panel
  const bellyOf = (p) => smooth(p.z, 0.25, 0.7) * (1 - smooth(Math.abs(p.x), 0.3, 0.75));
  const torso = blob(
    [1.05, 1.2, 0.78],
    (p, out) => {
      out.copy(fur).lerp(deep, smooth(-p.z, 0.2, 0.9) * 0.35);
      const b = bellyOf(p);
      out.lerp(light, b).lerp(cream, b * smooth(p.z, 0.5, 0.9));
    },
    (p) => {
      const neck = smooth(p.y, 0.3, 1);
      const hips = smooth(-p.y, 0, 1);
      p.x *= 1 - neck * 0.2 + hips * 0.1;
      p.z *= 1 - neck * 0.12 + hips * 0.06;
    },
    [96, 72],
    {
      seam: (p) => band(bellyOf(p) - 0.5, 0.18) * smooth(p.z, 0, 0.3),
      fur: (p) => 1 + bellyOf(p) * 0.15,
    }
  );
  const belly = mesh(torso, M.plush, [0, 1.38, 0], otter);

  // Feet poking out under the desk, soles to the camera
  const feet = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.45, 0.45, 0.35);
    limb([0, 0, 0], [s * 0.05, -0.02, 0.45], 0.24, M.plushDark, pivot);
    const f = foot(M, pivot);
    f.position.set(s * 0.06, 0.12, 0.62);
    f.scale.setScalar(0.85);
    pivot.userData.rz = 0;
    otter.add(pivot);
    feet.push(pivot);
  }

  // Tail curling out to the side along the floor
  const tail = new THREE.Group();
  tail.position.set(0.7, 0.3, -0.35);
  const tailMesh = mesh(
    blob(
      [1.05, 0.26, 0.38],
      (p, out) => out.copy(fur).lerp(deep, 0.35 + smooth(p.x, 0, 1) * 0.3),
      (p) => {
        const k = 1 - smooth(p.x, -0.8, 1) * 0.7;
        p.y *= k;
        p.z *= k;
        p.z += smooth(p.x, 0, 1) * 0.5; // curl towards the camera
      },
      [64, 32]
    ),
    M.plush, [0.85, 0, 0], tail
  );
  tailMesh.userData.fur = 1.3;
  tail.rotation.y = 0.35;
  otter.add(tail);

  // Arms: [0] rests by the mug (and waves), [1] types on the laptop
  const paws = [];
  for (const [s, reach] of [[-1, [-0.25, -0.3, 0.78]], [1, [0.3, -0.3, 0.74]]]) {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.68, 2.25, 0.28);
    pivot.userData.base = pivot.position.clone();
    limb([0, 0, 0], reach, 0.2, M.plushDark, pivot);
    const p = paw(M, pivot);
    p.position.set(reach[0], reach[1], reach[2] + 0.06);
    p.rotation.y = -Math.PI / 2; // toes forward
    otter.add(pivot);
    paws.push(pivot);
  }

  addFur(otter, [M.plush, M.plushDark]);

  // Head on top, facing the viewer
  const headMount = new THREE.Group();
  headMount.position.set(0, 3.05, 0.1);
  otter.add(headMount);
  const { head, look, eyes, happy, ears } = buildHead(M);
  headMount.add(head);
  addFur(head, [M.plush, M.plushDark]);

  // Plush laptop on the desk, turned towards Ottie (we see the back of the lid)
  const { laptop, screen } = buildLaptop();
  laptop.scale.setScalar(0.78);
  laptop.position.set(0.95, DESK_Y + 0.07, 1.3);
  laptop.rotation.y = Math.PI + 0.55;
  root.add(laptop);

  // Contact shadows on the hero card: under the desk, plus a darker core under Ottie
  const radial = (stops) => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    const g = cv.getContext("2d");
    const grad = g.createRadialGradient(128, 128, 2, 128, 128, 128);
    stops.forEach(([o, cl]) => grad.addColorStop(o, cl));
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const shadow = new THREE.Group();
  const disc = (tex, sx, sz, x, z) => {
    const d = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })
    );
    d.rotation.x = -Math.PI / 2;
    d.scale.set(sx, sz, 1);
    d.position.set(x, 0.005, z);
    shadow.add(d);
    return d;
  };
  const soft = radial([[0, "rgba(60,36,22,.28)"], [0.55, "rgba(60,36,22,.1)"], [1, "rgba(60,36,22,0)"]]);
  const dark = radial([[0, "rgba(40,22,12,.5)"], [0.45, "rgba(40,22,12,.2)"], [1, "rgba(40,22,12,0)"]]);
  disc(soft, 3.3, 1.5, 0, 1.2);
  for (const x of [-2.08, 2.08]) for (const z of [0.95, 2.05]) disc(dark, 0.3, 0.3, x, z);
  const shadows = [disc(dark, 1.5, 1.0, 0, 0.15)];
  root.add(shadow);

  return { root, otter, belly, head, look, eyes, happy, ears, tail, feet, paws, laptop, screen, shadows, M };
}
