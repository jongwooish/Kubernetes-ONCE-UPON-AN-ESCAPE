// 테마별 벽·바닥 재질 (코드로 그린 텍스처)
import * as THREE from "three";

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function cv(w, h = w) { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; }
function tex(c, rep = [1, 1], color = true) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace; return t;
}

const PAINT = {
  stone(g, r) {
    g.fillStyle = "#5b5650"; g.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 8; row++) {
      const off = row % 2 ? 64 : 0;
      for (let col = -1; col < 5; col++) {
        const x = col * 128 + off, y = row * 64, v = 70 + r() * 40;
        g.fillStyle = `rgb(${v + 10},${v + 4},${v - 4})`; g.fillRect(x + 3, y + 3, 122, 58);
        for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.15})`; g.fillRect(x + r() * 122, y + r() * 58, 3, 3); }
      }
    }
  },
  wood(g, r) {
    for (let i = 0; i < 8; i++) {
      const v = 70 + r() * 30; g.fillStyle = `rgb(${v + 40},${v + 12},${v - 20})`; g.fillRect(i * 64, 0, 64, 512);
      for (let k = 0; k < 30; k++) { g.strokeStyle = `rgba(40,20,5,${0.1 + r() * 0.2})`; g.beginPath(); const x = i * 64 + r() * 64; g.moveTo(x, 0); g.bezierCurveTo(x + 8, 170, x - 8, 340, x + 4, 512); g.stroke(); }
      g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(i * 64, 0, 2, 512);
    }
  },
  wallpaper(g, r) {
    g.fillStyle = "#5a1f2e"; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "rgba(232,199,122,.18)";
    for (let y = 0; y < 512; y += 128) for (let x = (y / 128) % 2 ? 64 : 0; x < 576; x += 128) {
      g.beginPath(); g.ellipse(x, y + 64, 22, 40, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(x, y + 20); g.lineTo(x + 30, y + 64); g.lineTo(x, y + 108); g.lineTo(x - 30, y + 64); g.closePath(); g.strokeStyle = "rgba(232,199,122,.25)"; g.stroke();
    }
    g.fillStyle = "#3a1218"; g.fillRect(0, 400, 512, 112); g.fillStyle = "#b8923f"; g.fillRect(0, 396, 512, 6);
  },
  candy(g, r) {
    const cols = ["#f7c6d9", "#fbe3b4", "#c9eef7", "#f7c6d9"];
    for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % 4]; g.fillRect(i * 32, 0, 32, 512); }
    g.fillStyle = "rgba(90,40,20,.35)"; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#f6efe2";
    for (let x = 0; x < 512; x += 32) { g.beginPath(); g.arc(x + 16, 60, 18, 0, Math.PI); g.fill(); }
    g.fillRect(0, 0, 512, 60);
    for (let k = 0; k < 120; k++) { g.fillStyle = ["#ff5a8a", "#7ad7ff", "#ffe66a", "#9cff7a"][k % 4]; g.fillRect(r() * 512, 80 + r() * 420, 6, 3); }
    g.fillStyle = "#6b3a1e"; g.fillRect(0, 430, 512, 82);
  },
  mirror(g, r) {
    g.fillStyle = "#1a2a44"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4; i++) { const x = i * 128; const gr = g.createLinearGradient(x, 0, x + 128, 512); gr.addColorStop(0, "#9fbbe0"); gr.addColorStop(.5, "#304a70"); gr.addColorStop(1, "#7f9cc8"); g.fillStyle = gr; g.fillRect(x + 10, 20, 108, 440); g.strokeStyle = "#c9a24a"; g.lineWidth = 6; g.strokeRect(x + 10, 20, 108, 440); }
    g.fillStyle = "#0e1626"; g.fillRect(0, 470, 512, 42);
  },
  marble(g, r, dark) {
    g.fillStyle = dark ? "#14161c" : "#e9e4da"; g.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 18; k++) {
      g.strokeStyle = dark ? `rgba(160,180,220,${0.08 + r() * 0.12})` : `rgba(120,110,95,${0.12 + r() * 0.18})`; g.lineWidth = 1 + r() * 2;
      g.beginPath(); let x = r() * 512, y = 0; g.moveTo(x, y);
      while (y < 512) { x += (r() - 0.5) * 60; y += 20 + r() * 30; g.lineTo(x, y); } g.stroke();
    }
    g.strokeStyle = dark ? "rgba(0,0,0,.6)" : "rgba(80,70,60,.35)"; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512);
  },
  palace(g, r) {
    g.fillStyle = "#efe3c8"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2; i++) { const x = i * 256; g.strokeStyle = "#c9a24a"; g.lineWidth = 6; g.strokeRect(x + 30, 50, 196, 300); g.lineWidth = 2; g.strokeRect(x + 44, 64, 168, 272); }
    g.fillStyle = "#3a3a6b"; g.fillRect(0, 400, 512, 112); g.fillStyle = "#c9a24a"; g.fillRect(0, 392, 512, 10);
  },
  tile(g, r) {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#2a1a14" : "#c9b48c"; g.fillRect(x * 64, y * 64, 64, 64); }
    for (let k = 0; k < 600; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.2})`; g.fillRect(r() * 512, r() * 512, 3, 3); }
  },
};

const cache = {};
export function surface(kind, rep = [1, 1]) {
  const key = kind + rep.join("x");
  if (cache[key]) return cache[key];
  const [c, g] = cv(512);
  const r = rng(kind.length * 97 + 13);
  if (kind === "marble_dark") PAINT.marble(g, r, true);
  else (PAINT[kind] || PAINT.stone)(g, r);
  const opts = {
    stone: { roughness: 0.95, metalness: 0 }, wood: { roughness: 0.8, metalness: 0 }, wallpaper: { roughness: 0.85, metalness: 0 },
    candy: { roughness: 0.6, metalness: 0 }, mirror: { roughness: 0.08, metalness: 0.9 }, marble: { roughness: 0.25, metalness: 0.05 },
    marble_dark: { roughness: 0.15, metalness: 0.2 }, palace: { roughness: 0.6, metalness: 0.05 }, tile: { roughness: 0.4, metalness: 0 },
  }[kind] || { roughness: 0.8, metalness: 0 };
  return (cache[key] = new THREE.MeshStandardMaterial({ map: tex(c, rep), ...opts }));
}

export function skyTexture(kind) {
  const [c, g] = cv(512, 512);
  const r = rng(5);
  const grad = g.createLinearGradient(0, 0, 0, 512);
  if (kind === "storm") { grad.addColorStop(0, "#1a1426"); grad.addColorStop(1, "#3a2a40"); }
  else { grad.addColorStop(0, "#081030"); grad.addColorStop(1, "#2b2060"); }
  g.fillStyle = grad; g.fillRect(0, 0, 512, 512);
  if (kind !== "storm") for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`; const s = r() * 2.2; g.fillRect(r() * 512, r() * 400, s, s); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function canvasTexture(w, h, draw) {
  const [c, g] = cv(w, h); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
