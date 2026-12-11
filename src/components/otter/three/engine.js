import * as THREE from "three";
import gsap from "gsap";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildUpright, buildFloat, buildDesk } from "./otterModel.js";

// One WebGL renderer draws every 3D Ottie on the page. Each Ottie has its own 2D canvas;
// the shared renderer draws a frame and copies it across. This keeps us to a single
// WebGL context no matter how many otters are on screen.

let renderer = null;
let failed = false;
const instances = new Set();
const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = gsap.utils.clamp;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

function getRenderer() {
  if (renderer || failed) return renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.localClippingEnabled = true;
    renderer.setPixelRatio(1);
  } catch {
    failed = true;
  }
  return renderer;
}

export function webglAvailable() {
  return !!getRenderer();
}

// Soft studio reflections, generated once and shared by every scene
let envMap = null;
function getEnvMap() {
  if (!envMap) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  }
  return envMap;
}

// Soft three-point studio setup: warm key, cool fill, crisp back rim that lights up the fur tips
function addLights(scene) {
  scene.environment = getEnvMap();
  scene.environmentIntensity = 0.3;
  scene.add(new THREE.HemisphereLight("#fff3e8", "#6b4a36", 0.5));
  const key = new THREE.DirectionalLight("#ffe2c4", 2.0);
  key.position.set(3, 6, 6);
  scene.add(key);
  const fill = new THREE.DirectionalLight("#d4e0ff", 0.55);
  fill.position.set(-6, 1, 4);
  scene.add(fill);
  const rim = new THREE.DirectionalLight("#fff3e6", 3.2);
  rim.position.set(-3, 5, -6);
  scene.add(rim);
  const rim2 = new THREE.DirectionalLight("#ffd2b0", 1.4);
  rim2.position.set(5, 2, -5);
  scene.add(rim2);
}

// ---------- render loop ----------
let last = 0;
let ticking = false;
const size = new THREE.Vector2();

function draw(inst) {
  const { canvas, ctx } = inst;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);
  if (!w || !h) return;
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    inst.camera.aspect = w / h;
    inst.camera.updateProjectionMatrix();
  }
  renderer.getSize(size);
  if (size.x < w || size.y < h) renderer.setSize(Math.max(size.x, w), Math.max(size.y, h), false);
  const H = renderer.domElement.height;
  renderer.setViewport(0, 0, w, h);
  renderer.setScissor(0, 0, w, h);
  renderer.setScissorTest(true);
  renderer.clear();
  renderer.render(inst.scene, inst.camera);
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(renderer.domElement, 0, H - h, w, h, 0, 0, w, h);
}

function tick() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - (last || now));
  last = now;
  const still = reduce();
  for (const inst of instances) {
    if (!inst.visible) continue;
    if (still && !inst.dirty) continue;
    inst.t += still ? 0 : dt;
    inst.update(still ? 0 : dt, inst.t);
    draw(inst);
    inst.dirty = false;
  }
}

function start() {
  if (ticking) return;
  ticking = true;
  gsap.ticker.add(tick);
  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  }, { passive: true });
}

// Pointer position relative to a canvas, roughly -1..1 across the viewport
function aim(canvas, yBias = 0.4) {
  const r = canvas.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height * yBias;
  return {
    x: clamp(-1, 1, ((pointer.x - cx) / window.innerWidth) * 2.2),
    y: clamp(-1, 1, ((pointer.y - cy) / window.innerHeight) * 2.2),
  };
}

function blinker() {
  let next = 1 + Math.random() * 2;
  let phase = -1;
  let double = false;
  return (dt) => {
    next -= dt;
    if (phase < 0 && next <= 0) { phase = 0; double = Math.random() < 0.25; }
    if (phase >= 0) {
      phase += dt;
      const d = 0.16;
      const p = phase / d;
      const s = p < 1 ? 1 - Math.sin(p * Math.PI) * 0.9 : 1;
      if (p >= 1) {
        if (double) { double = false; phase = 0; return 1; }
        phase = -1;
        next = 2 + Math.random() * 3;
      }
      return s;
    }
    return 1;
  };
}

// Now and then one ear gives a quick flick
function earTwitcher() {
  let next = 2 + Math.random() * 4;
  let phase = -1;
  let side = 0;
  const out = [0, 0];
  return (dt) => {
    next -= dt;
    if (phase < 0 && next <= 0) { phase = 0; side = Math.random() < 0.5 ? 0 : 1; }
    out[0] = out[1] = 0;
    if (phase >= 0) {
      phase += dt;
      const p = phase / 0.28;
      if (p >= 1) { phase = -1; next = 3 + Math.random() * 5; }
      else out[side] = Math.sin(p * Math.PI * 2) * (1 - p) * 0.45;
    }
    return out;
  };
}

function register(canvas, inst) {
  if (!getRenderer()) return null;
  start();
  inst.canvas = canvas;
  inst.ctx = canvas.getContext("2d");
  inst.t = 0;
  inst.visible = false;
  inst.dirty = true;
  const io = new IntersectionObserver(([e]) => {
    inst.visible = e.isIntersecting;
    inst.dirty = true;
  }, { rootMargin: "100px" });
  io.observe(canvas);
  const ro = new ResizeObserver(() => { inst.dirty = true; });
  ro.observe(canvas);
  instances.add(inst);
  inst.ready = true;
  inst.destroy = () => {
    io.disconnect();
    ro.disconnect();
    instances.delete(inst);
    inst.scene.traverse((o) => {
      if (o.isMesh) {
        o.geometry?.dispose();
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
  };
  return inst;
}

// ---------- Upright Ottie ----------
export function mountUpright(canvas) {
  const scene = new THREE.Scene();
  addLights(scene);
  const o = buildUpright();
  scene.add(o.root);

  const camera = new THREE.PerspectiveCamera(30, 200 / 230, 0.1, 50);
  camera.position.set(0, -0.5, 7.2);
  camera.lookAt(0, -0.5, 0);

  const blink = blinker();
  const twitch = earTwitcher();
  const fx = { shake: 0, hop: 0 };
  let yaw = 0, pitch = 0;

  const inst = {
    scene,
    camera,
    update(dt, t) {
      const a = aim(canvas);
      yaw = damp(yaw, a.x * 0.55, 6, dt || 1);
      pitch = damp(pitch, a.y * 0.35, 6, dt || 1);
      o.head.rotation.y = yaw;
      o.head.rotation.x = pitch;
      o.head.rotation.z = Math.sin(t * 1.2) * 0.035 - yaw * 0.12 + fx.shake;
      o.look.position.x = yaw * 0.06;
      o.look.position.y = -pitch * 0.05;
      o.body.rotation.y = yaw * 0.25;
      o.body.scale.y = 1 + Math.sin(t * 3.2) * 0.018;
      o.root.position.y = fx.hop;
      const s = blink(dt);
      for (const e of o.eyes) e.scale.y = s;
      const tw = twitch(dt);
      o.ears.forEach((ear, i) => { ear.rotation.z = (i ? -1 : 1) * (Math.sin(t * 1.2 + i) * 0.04 + tw[i]); });
    },
    setMood(mood) {
      const happy = mood === "happy";
      o.happy.visible = happy;
      o.look.visible = !happy;
      inst.dirty = true;
    },
    wave(side = "r", times = 3) {
      const pivot = o.arms[side];
      const s = side === "r" ? 1 : -1;
      const rest = -s * 0.55;
      const up = s * 2.5;
      return gsap.timeline()
        .to(pivot.rotation, { z: up, x: -0.1, duration: 0.35, ease: "back.out(2)" })
        .to(pivot.rotation, { z: up - s * 0.4, duration: 0.16, yoyo: true, repeat: times * 2 - 1, ease: "sine.inOut" })
        .to(pivot.rotation, { z: rest, x: -0.35, duration: 0.5, ease: "power3.inOut" });
    },
    shake() {
      return gsap.fromTo(fx, { shake: 0 }, { shake: 0.18, duration: 0.09, yoyo: true, repeat: 5, ease: "sine.inOut", onComplete: () => { fx.shake = 0; } });
    },
    hop() {
      return gsap.to(fx, { hop: 0.35, duration: 0.22, ease: "power2.out", yoyo: true, repeat: 1 });
    },
  };
  return register(canvas, inst);
}

// Damped spring for floppy secondary motion: call with a target each frame, get the lagging value
function spring(stiffness = 70, damping = 7) {
  let x = 0, vel = 0;
  return (target, dt) => {
    if (!dt) return x;
    const h = Math.min(dt, 1 / 30);
    vel += (stiffness * (target - x) - damping * vel) * h;
    x += vel * h;
    return x;
  };
}

// ---------- Floating Ottie (hero) ----------
export function mountFloat(canvas) {
  const scene = new THREE.Scene();
  addLights(scene);
  const o = buildFloat();
  scene.add(o.root);

  const camera = new THREE.PerspectiveCamera(30, 520 / 330, 0.1, 60);
  camera.position.set(0.1, 1.9, 11.2);
  camera.lookAt(0.1, 0.35, 0);

  const blink = blinker();
  const twitch = earTwitcher();
  const fx = { jump: 0, spin: 0, wave: 0, squash: 0 };
  let yaw = 0, pitch = 0, rootYaw = 0, lastY = 0, lastSpin = 0;
  // Plush parts swing on springs and lag behind the body: ears, feet, tail, head
  const earS = spring(90, 6), footS = spring(55, 5), tailS = spring(40, 4.5), headS = spring(60, 7);

  const inst = {
    scene,
    camera,
    update(dt, t) {
      const a = aim(canvas, 0.35);
      yaw = damp(yaw, a.x * 0.45, 5, dt || 1);
      pitch = damp(pitch, a.y * 0.25, 5, dt || 1);
      rootYaw = damp(rootYaw, a.x * 0.12, 2.5, dt || 1);

      // Body: gentle float, squash & stretch from the click bounce
      const y = Math.sin(t * 1.6) * 0.06 + fx.jump;
      const vy = dt ? (y - lastY) / dt : 0;
      const spinV = dt ? (fx.spin - lastSpin) / dt : 0;
      lastY = y;
      lastSpin = fx.spin;
      o.bob.position.y = y;
      o.bob.rotation.y = rootYaw + fx.spin;
      o.bob.rotation.z = Math.sin(t * 1.3) * 0.025;
      o.bob.rotation.x = Math.sin(t * 1.1 + 1) * 0.02;
      const sq = fx.squash;
      o.bob.scale.set(1 + sq * 0.07, 1 - sq * 0.12, 1 + sq * 0.07);

      // Breathing: the belly (and the laptop on it) gently rises and falls
      const breath = Math.sin(t * 2.1);
      o.belly.scale.set(1, 1 + breath * 0.022, 1 + breath * 0.012);
      o.laptop.position.y = o.laptop.userData.y + breath * 0.014;

      // Floppy bits: they trail the body's vertical motion and spin
      const kick = THREE.MathUtils.clamp(-vy * 0.12, -0.6, 0.6);
      const ear = earS(kick + 0, dt);
      const ft = footS(kick * 0.8, dt);
      const tl = tailS(kick * 0.7 + THREE.MathUtils.clamp(spinV * 0.02, -0.3, 0.3), dt);
      const hd = headS(kick * 0.25, dt);

      o.head.rotation.y = yaw;
      o.head.rotation.x = pitch - hd;
      o.head.rotation.z = Math.sin(t * 1.4) * 0.04;
      o.look.position.x = yaw * 0.06;
      const s = blink(dt);
      for (const e of o.eyes) e.scale.y = s;
      const tw = twitch(dt);
      o.ears.forEach((e, i) => {
        const side = i ? -1 : 1;
        e.rotation.z = side * (Math.sin(t * 1.4 + i) * 0.05 + tw[i] + ear * 0.8);
        e.rotation.x = -ear * 0.5;
      });

      o.tail.rotation.y = Math.sin(t * 1.8) * 0.16;
      o.tail.rotation.z = Math.sin(t * 1.5) * 0.07 + tl;
      o.feet.forEach((f, i) => {
        f.rotation.x = Math.sin(t * 2.6 + i * 1.4) * 0.12 + ft;
        f.rotation.z = f.userData.rz + ft * (i ? -0.4 : 0.4);
      });

      // Typing (paused while waving); the near paw lifts off the keyboard to wave
      const typing = t % 7 < 3 && fx.wave < 0.01;
      // The soft shoulder comes forward and the paw waves in front of the cheek, so the head never hides it
      // (pose found by projecting the paw to the screen for a grid of angles)
      const arm = o.paws[0];
      arm.position.set(arm.userData.base.x, arm.userData.base.y + fx.wave * 0.3, arm.userData.base.z + fx.wave * 0.6);
      arm.rotation.z = (typing ? Math.max(0, Math.sin(t * 22)) * 0.06 : 0) + fx.wave * (1.0 + Math.sin(t * 15) * 0.16);
      arm.rotation.x = 0;
      o.paws[1].rotation.z = typing ? Math.max(0, Math.sin(t * 22 + 1.6)) * 0.06 : 0;
      o.screen.draw(t);

      // Contact shadow tightens and darkens as Ottie settles, spreads and fades as it rises
      const lift = Math.max(0, y);
      const k = 1 / (1 + lift * 0.6);
      o.shadow.scale.set(k * (1 + sq * 0.1), 1, k * (1 + sq * 0.1));
      o.shadows.forEach((d, i) => { d.material.opacity = Math.min(1, k * k * (i ? 1 : 0.9)); });
    },
    jump() {
      return gsap.timeline()
        .to(fx, { squash: 0.55, duration: 0.12, ease: "power2.out" })                      // crouch
        .to(fx, { squash: -0.45, jump: 0.95, duration: 0.32, ease: "power2.out" })          // stretch up
        .to(fx, { spin: "+=" + Math.PI * 2, duration: 0.72, ease: "power2.inOut" }, 0.12)
        .to(fx, { squash: 0, duration: 0.22, ease: "sine.out" }, 0.44)
        .to(fx, { jump: 0, duration: 0.36, ease: "power2.in" }, 0.44)                       // fall
        .to(fx, { squash: 0.6, duration: 0.07, ease: "power2.out" }, 0.8)                   // squish on landing
        .to(fx, { squash: 0, duration: 0.7, ease: "elastic.out(1, 0.35)" }, 0.87)
        .add(() => { fx.spin = 0; lastSpin = 0; });
    },
    wave() {
      return gsap.timeline()
        .to(fx, { wave: 1, duration: 0.4, ease: "back.out(1.8)" })
        .to(fx, { wave: 0, duration: 0.55, ease: "power3.inOut" }, "+=1.1");
    },
  };
  return register(canvas, inst);
}

// ---------- Ottie at his desk (hero) ----------
export function mountDesk(canvas) {
  const scene = new THREE.Scene();
  addLights(scene);
  const o = buildDesk();
  scene.add(o.root);

  const camera = new THREE.PerspectiveCamera(30, 520 / 330, 0.1, 60);
  camera.position.set(0, 4.5, 11.8);
  camera.lookAt(0, 2.0, 0.8);

  const blink = blinker();
  const twitch = earTwitcher();
  const fx = { hop: 0, squash: 0, wave: 0 };
  let yaw = 0, pitch = 0, lastY = 0;
  const earS = spring(90, 6), tailS = spring(40, 4.5), headS = spring(60, 7), footS = spring(55, 5);

  const inst = {
    scene,
    camera,
    update(dt, t) {
      const a = aim(canvas, 0.3);
      yaw = damp(yaw, a.x * 0.5, 5, dt || 1);
      pitch = damp(pitch, a.y * 0.3, 5, dt || 1);

      // Hop with squash & stretch (the desk stays put)
      const y = fx.hop;
      const vy = dt ? (y - lastY) / dt : 0;
      lastY = y;
      const sq = fx.squash;
      o.otter.position.y = y;
      o.otter.scale.set(1 + sq * 0.06, 1 - sq * 0.1, 1 + sq * 0.06);
      o.otter.rotation.z = Math.sin(t * 1.1) * 0.012;

      // Breathing
      const breath = Math.sin(t * 2.1);
      o.belly.scale.set(1 + breath * 0.008, 1 + breath * 0.016, 1 + breath * 0.014);

      // Floppy bits trail the hop
      const kick = THREE.MathUtils.clamp(-vy * 0.12, -0.6, 0.6);
      const ear = earS(kick, dt);
      const hd = headS(kick * 0.25, dt);
      const tl = tailS(kick * 0.6, dt);
      const ft = footS(kick * 0.7, dt);

      o.head.rotation.y = yaw;
      o.head.rotation.x = pitch - hd;
      o.head.rotation.z = Math.sin(t * 1.3) * 0.04 - yaw * 0.1;
      o.look.position.x = yaw * 0.06;
      o.look.position.y = -pitch * 0.05;
      const s = blink(dt);
      for (const e of o.eyes) e.scale.y = s;
      const tw = twitch(dt);
      o.ears.forEach((e, i) => {
        const side = i ? -1 : 1;
        e.rotation.z = side * (Math.sin(t * 1.4 + i) * 0.05 + tw[i] + ear * 0.8);
        e.rotation.x = -ear * 0.5;
      });

      o.tail.rotation.y = 0.35 + Math.sin(t * 1.6) * 0.18;
      o.tail.rotation.z = tl;
      o.feet.forEach((f, i) => { f.rotation.x = Math.sin(t * 2.2 + i * 1.7) * 0.08 - ft; });

      // Typing paw (pauses while the other one waves)
      const typing = t % 7 < 3.5 && fx.wave < 0.01;
      o.paws[1].rotation.x = typing ? -Math.max(0, Math.sin(t * 20)) * 0.07 : 0;
      o.paws[1].rotation.z = typing ? Math.max(0, Math.sin(t * 20 + 1.6)) * 0.04 : 0;
      // Waving paw: the soft shoulder shifts out and up, and the paw rises beside the cheek
      // (pose found by projecting the paw for a grid of angles, with a ray test against the head)
      const arm = o.paws[0], base = arm.userData.base;
      arm.position.set(base.x - fx.wave * 0.4, base.y + fx.wave * 0.25, base.z);
      arm.rotation.x = -fx.wave * 1.6;
      arm.rotation.z = -fx.wave * (0.8 + Math.sin(t * 15) * 0.2);
      o.screen.draw(t);

      // Shadow under Ottie lightens as he hops
      o.shadows[0].material.opacity = 1 / (1 + y * 1.5);
    },
    jump() {
      return gsap.timeline()
        .to(fx, { squash: 0.5, duration: 0.12, ease: "power2.out" })
        .to(fx, { squash: -0.4, hop: 0.45, duration: 0.28, ease: "power2.out" })
        .to(fx, { squash: 0, duration: 0.2, ease: "sine.out" }, 0.4)
        .to(fx, { hop: 0, duration: 0.3, ease: "power2.in" }, 0.4)
        .to(fx, { squash: 0.55, duration: 0.07, ease: "power2.out" }, 0.7)
        .to(fx, { squash: 0, duration: 0.7, ease: "elastic.out(1, 0.35)" }, 0.77);
    },
    wave() {
      return gsap.timeline()
        .to(fx, { wave: 1, duration: 0.4, ease: "back.out(1.8)" })
        .to(fx, { wave: 0, duration: 0.55, ease: "power3.inOut" }, "+=1.1");
    },
  };
  return register(canvas, inst);
}
