import * as THREE from "three";

// Laptop screen, drawn on a 2D canvas: code being typed -> the website -> "Deployed".
// A fine fabric weave is laid over each frame so it reads as printed on the plush laptop.
export function makeScreen() {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 420;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  // Fabric weave, drawn once and laid over every frame
  const weave = document.createElement("canvas");
  weave.width = 640;
  weave.height = 420;
  const w = weave.getContext("2d");
  for (let y = 0; y < 420; y += 3) {
    w.fillStyle = `rgba(0,0,0,${0.05 + Math.random() * 0.04})`;
    w.fillRect(0, y, 640, 1);
  }
  for (let x = 0; x < 640; x += 3) {
    w.fillStyle = `rgba(255,255,255,${0.03 + Math.random() * 0.03})`;
    w.fillRect(x, 0, 1, 420);
  }
  const vignette = w.createRadialGradient(320, 210, 120, 320, 210, 400);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,.22)");
  w.fillStyle = vignette;
  w.fillRect(0, 0, 640, 420);

  const code = [
    [0, 190, "#ff8a5c"], [44, 290, "#8fa3ff"], [44, 220, "#5fd394"],
    [88, 250, "#e6c9ad"], [44, 160, "#8fa3ff"], [0, 120, "#ff8a5c"],
  ];
  const rr = (x, y, w, h, r, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };
  const chrome = (bg) => {
    rr(0, 0, 640, 44, 0, bg);
    ["#ff6b5b", "#ffc34d", "#4fd17a"].forEach((cl, i) => rr(22 + i * 26, 15, 14, 14, 7, cl));
  };

  let lastKey = "";
  function draw(t) {
    const cycle = t % 7;
    const phase = cycle < 3 ? "code" : cycle < 4.6 ? "site" : "done";
    const typed = phase === "code" ? Math.min(code.length, Math.floor(cycle / 0.45) + 1) : code.length;
    const caretOn = Math.floor(t * 2.2) % 2 === 0;
    const key = `${phase}-${typed}-${phase === "code" ? caretOn : ""}`;
    if (key === lastKey) return;
    lastKey = key;

    if (phase === "code") {
      ctx.fillStyle = "#1e1714";
      ctx.fillRect(0, 0, 640, 420);
      chrome("#2a201c");
      ctx.font = "500 18px ui-monospace, monospace";
      code.slice(0, typed).forEach(([x, w, cl], i) => {
        ctx.fillStyle = "rgba(255,255,255,.2)";
        ctx.fillText(String(i + 1), 24, 92 + i * 50);
        rr(70 + x, 76 + i * 50, w, 20, 10, cl);
      });
      if (caretOn) {
        const i = typed - 1;
        const [x, w] = code[i];
        ctx.fillStyle = "#fff";
        ctx.fillRect(78 + x + w, 72 + i * 50, 4, 28);
      }
    } else {
      ctx.fillStyle = "#fffaf4";
      ctx.fillRect(0, 0, 640, 420);
      chrome("#f3ebe3");
      rr(130, 12, 380, 20, 10, "#fff");
      rr(40, 76, 300, 40, 10, "#2b211c");
      rr(40, 128, 230, 18, 9, "#c9a98d");
      rr(40, 156, 190, 18, 9, "#e3cdb8");
      rr(40, 194, 130, 40, 20, "#bf4b1c");
      const grad = ctx.createLinearGradient(380, 76, 600, 240);
      grad.addColorStop(0, "#f7b98f");
      grad.addColorStop(1, "#bf4b1c");
      rr(380, 76, 220, 158, 16, grad);
      for (let i = 0; i < 3; i++) rr(40 + i * 190, 266, 170, 120, 14, "#f6e4d4");
      if (phase === "done") {
        ctx.fillStyle = "rgba(43,33,28,.25)";
        ctx.fillRect(0, 0, 640, 420);
        rr(170, 168, 300, 84, 42, "#2f9e5b");
        ctx.fillStyle = "#fff";
        ctx.font = "700 38px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Deployed ✓", 320, 211);
        ctx.textAlign = "start";
        ctx.textBaseline = "alphabetic";
      }
    }
    ctx.drawImage(weave, 0, 0);
    tex.needsUpdate = true;
  }
  draw(0);
  return { tex, draw };
}
