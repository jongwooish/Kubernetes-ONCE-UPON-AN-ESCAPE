// 3D 소품: 오브젝트 kind → 모델 + 열림 애니메이션 (코드로 만든 로우폴리 동화풍)
import * as THREE from "three";
import { canvasTexture } from "./materials.js";

const mats = {};
function M(name, color, o = {}) {
  if (!mats[name]) mats[name] = new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...o });
  return mats[name];
}
const W = () => M("wood", 0x6b4226, { roughness: 0.75 });
const WD = () => M("woodDark", 0x3d2414, { roughness: 0.8 });
const WL = () => M("woodLight", 0x9c6a3c, { roughness: 0.7 });
const GOLD = () => M("gold", 0xd4a843, { metalness: 0.9, roughness: 0.3 });
const IRON = () => M("iron", 0x2c2c30, { metalness: 0.8, roughness: 0.45 });
const STONE = () => M("stone", 0x6d6760, { roughness: 0.95 });
const RED = () => M("red", 0x7a1626, { roughness: 0.9 });
const PAPER = () => M("paper", 0xf1e6cc, { roughness: 0.95 });
const GLASS = () => M("glass", 0xcfe8ff, { transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, depthWrite: false });
const MIRROR = () => M("mirrorS", 0xb8cde8, { metalness: 1, roughness: 0.04 });
const glow = (c, i = 2) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: c, emissiveIntensity: i });

function mesh(geo, mat, p, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m;
}
const box = (p, w, h, d, mat, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), mat, p, x, y, z);
const cyl = (p, rt, rb, h, mat, x, y, z, seg = 20) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, p, x, y, z);
const sph = (p, r, mat, x, y, z) => mesh(new THREE.SphereGeometry(r, 18, 14), mat, p, x, y, z);
function pivot(p, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; }
function flame(p, x, y, z, lights) {
  const f = mesh(new THREE.ConeGeometry(0.025, 0.07, 8), glow(0xffb347, 6), p, x, y + 0.035, z); f.castShadow = false;
  if (lights) { const l = new THREE.PointLight(0xffa64d, 1.6, 4, 2); l.position.set(x, y + 0.12, z); p.add(l); l.userData.flicker = true; }
  return f;
}

function clockFace(time) {
  const [h, m] = (time || "12:00").split(":").map(Number);
  return canvasTexture(256, 256, (g) => {
    g.fillStyle = "#f3e8cc"; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#3a2410"; g.lineWidth = 8; g.stroke();
    g.fillStyle = "#3a2410"; g.font = "bold 28px serif"; g.textAlign = "center"; g.textBaseline = "middle";
    ["XII", "III", "VI", "IX"].forEach((s, i) => { const a = i * Math.PI / 2 - Math.PI / 2; g.fillText(s, 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); });
    const hand = (ang, len, w) => { g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(ang) * len, 128 + Math.sin(ang) * len); g.stroke(); };
    hand(((h % 12) + m / 60) / 12 * Math.PI * 2 - Math.PI / 2, 58, 9);
    hand(m / 60 * Math.PI * 2 - Math.PI / 2, 88, 5);
  });
}

function textPlane(p, text, w, h, opts = {}) {
  const t = canvasTexture(512, Math.round(512 * h / w), (g, cw, ch) => {
    g.clearRect(0, 0, cw, ch);
    if (opts.bg) { g.fillStyle = opts.bg; g.fillRect(0, 0, cw, ch); }
    g.fillStyle = opts.color || "#3a2410"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `${opts.weight || "bold"} ${opts.size || 64}px ${opts.font || "Georgia, serif"}`;
    const lines = String(text).split("\n");
    lines.forEach((l, i) => g.fillText(l, cw / 2, ch / 2 + (i - (lines.length - 1) / 2) * (opts.size || 64) * 1.2));
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.9, emissive: opts.emissive || 0x000000, emissiveIntensity: opts.ei || 0, emissiveMap: opts.emissive ? t : null }));
  p.add(m); return m;
}

// ---------------------------------------------------------------- 소품
const B = {
  desk(g) { box(g, 1.6, 0.06, 0.8, W(), 0, 0.78, 0); [[-0.72, -0.34], [0.72, -0.34], [-0.72, 0.34], [0.72, 0.34]].forEach(([x, z]) => box(g, 0.08, 0.76, 0.08, WD(), x, 0.38, z)); box(g, 1.5, 0.2, 0.7, WD(), 0, 0.64, -0.02); },
  drawer(g) { const d = pivot(g, 0, 0, 0); box(d, 0.6, 0.16, 0.06, WL(), 0, 0, 0.02); box(d, 0.14, 0.04, 0.04, GOLD(), 0, 0, 0.07); const lk = box(d, 0.08, 0.1, 0.03, GOLD(), 0.22, 0, 0.065); return { anim: (k) => { d.position.z = k * 0.35; lk.visible = k < 0.5; } }; },
  table(g, o) { const s = o.small ? 0.6 : 1; box(g, 1.4 * s, 0.06, 0.9 * s, W(), 0, 0.82, 0); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => cyl(g, 0.04, 0.05, 0.8, WD(), x * 0.6 * s, 0.4, z * 0.38 * s, 8)); box(g, 1.44 * s, 0.03, 0.94 * s, RED(), 0, 0.86, 0); },
  chair(g) { box(g, 0.5, 0.05, 0.5, W(), 0, 0.46, 0); box(g, 0.5, 0.6, 0.05, W(), 0, 0.78, -0.23); },
  wardrobe(g) {
    box(g, 1.3, 2.2, 0.62, WD(), 0, 1.1, 0); box(g, 1.4, 0.1, 0.7, W(), 0, 2.25, 0);
    const L = pivot(g, -0.62, 1.1, 0.32), R = pivot(g, 0.62, 1.1, 0.32);
    box(L, 0.6, 2.0, 0.04, W(), 0.3, 0, 0); box(R, 0.6, 2.0, 0.04, W(), -0.3, 0, 0);
    sph(L, 0.03, GOLD(), 0.55, 0, 0.04); sph(R, 0.03, GOLD(), -0.55, 0, 0.04);
    box(g, 1.2, 2.0, 0.02, RED(), 0, 1.1, -0.25);
    return { anim: (k) => { L.rotation.y = -k * 1.9; R.rotation.y = k * 1.9; } };
  },
  bed(g) { box(g, 1.2, 0.35, 2.0, WD(), 0, 0.3, 0); box(g, 1.1, 0.18, 1.9, M("mattress", 0xe9dfcc), 0, 0.55, 0); box(g, 1.25, 1.0, 0.1, W(), 0, 0.6, -1.0); box(g, 0.7, 0.12, 0.35, M("pillow", 0xf6efe2), 0, 0.7, -0.75); },
  chest(g) { box(g, 1.0, 0.5, 0.6, W(), 0, 0.25, 0); [-0.4, 0.4].forEach((x) => box(g, 0.06, 0.52, 0.62, IRON(), x, 0.26, 0)); const lid = pivot(g, 0, 0.5, -0.3); mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.0, 16, 1, false, 0, Math.PI), W(), lid, 0, 0, 0.3).rotation.z = Math.PI / 2; const lk = box(g, 0.12, 0.16, 0.05, GOLD(), 0, 0.42, 0.32); return { anim: (k) => { lid.rotation.x = -k * 1.6; lk.visible = k < 0.4; } }; },
  jewel_box(g) { box(g, 0.34, 0.14, 0.22, M("jbox", 0x4a1f4a), 0, 0.07, 0); const lid = pivot(g, 0, 0.14, -0.11); box(lid, 0.36, 0.06, 0.24, M("jbox", 0x4a1f4a), 0, 0.03, 0.11); box(lid, 0.37, 0.015, 0.25, GOLD(), 0, 0.065, 0.11); return { anim: (k) => { lid.rotation.x = -k * 1.8; } }; },
  music_box(g) { box(g, 0.3, 0.14, 0.2, WL(), 0, 0.07, 0); const lid = pivot(g, 0, 0.14, -0.1); box(lid, 0.31, 0.03, 0.21, WL(), 0, 0.015, 0.1); const bal = cyl(g, 0.01, 0.01, 0.1, GOLD(), 0, 0.2, 0, 6); bal.visible = false; const dancer = sph(g, 0.03, M("pink", 0xffb3c7), 0, 0.26, 0); dancer.visible = false; return { anim: (k, t) => { lid.rotation.x = -k * 1.9; bal.visible = dancer.visible = k > 0.6; dancer.position.x = Math.sin(t * 3) * 0.01; } }; },
  // 여러 단계 장치 상자: 단계마다 황동 고리가 돌아가 맞물리고, 마지막에 뚜껑이 열리며 빛난다
  puzzle_box(g) {
    box(g, 0.46, 0.3, 0.46, WD(), 0, 0.15, 0);
    [0.04, 0.26].forEach((y) => box(g, 0.48, 0.03, 0.48, GOLD(), 0, y, 0));
    const rings = [0, 1, 2].map((i) => { const r = mesh(new THREE.TorusGeometry(0.07 - i * 0.018, 0.008, 8, 24), GOLD(), g, 0, 0.16, 0.235); r.userData.base = i; return r; });
    const sym = [0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2, m = box(g, 0.05, 0.05, 0.01, IRON(), Math.sin(a) * 0.236, 0.16, Math.cos(a) * 0.236); m.rotation.y = a; return m; });
    const lid = pivot(g, 0, 0.3, -0.23); box(lid, 0.47, 0.05, 0.47, WD(), 0, 0.025, 0.23); box(lid, 0.2, 0.012, 0.2, GOLD(), 0, 0.056, 0.23);
    const shine = sph(g, 0.06, new THREE.MeshBasicMaterial({ color: 0xffe9a8 }), 0, 0.24, 0); shine.visible = false;
    let stage = 0;
    return {
      stage: (n) => { stage = n; },
      anim: (k) => { lid.rotation.x = -k * 1.7; shine.visible = k > 0.3; },
      idle: (t) => { rings.forEach((r, i) => { const want = (i < stage ? 1 : 0) * Math.PI / 2 + i * 0.4; r.rotation.z += (want - r.rotation.z) * 0.08; }); sym.forEach((m) => (m.visible = true)); shine.scale.setScalar(1 + Math.sin(t * 5) * 0.1); },
    };
  },
  bookshelf(g) {
    box(g, 1.4, 2.4, 0.4, WD(), 0, 1.2, 0);
    const cols = [0x7a1626, 0x1f4a3a, 0x2a3a6b, 0x6b4a17, 0x4a1f4a, 0x8a6a2a];
    for (let s = 0; s < 4; s++) { box(g, 1.3, 0.04, 0.36, W(), 0, 0.3 + s * 0.55, 0.02); let x = -0.6; while (x < 0.58) { const w = 0.05 + Math.random() * 0.05, h = 0.32 + Math.random() * 0.14; box(g, w, h, 0.26, M("book" + (Math.floor(x * 100) % 6 + 6) % 6, cols[(Math.floor(x * 100) % 6 + 6) % 6]), x + w / 2, 0.32 + s * 0.55 + h / 2, 0.04); x += w + 0.01; } }
  },
  book(g) { box(g, 0.28, 0.05, 0.2, RED(), 0, 0.025, 0); box(g, 0.26, 0.04, 0.19, PAPER(), 0.01, 0.025, 0); },
  note(g) { box(g, 0.24, 0.005, 0.32, PAPER(), 0, 0.003, 0); },
  pickup(g, o) {
    const m = (o.model_kind || o.model);
    if (m === "key") { cyl(g, 0.05, 0.05, 0.015, M("silver", 0xdfe6ee, { metalness: 1, roughness: 0.2 }), 0, 0.02, 0); box(g, 0.14, 0.015, 0.02, M("silver", 0xdfe6ee), 0.09, 0.02, 0); }
    else if (m === "jug") { cyl(g, 0.07, 0.1, 0.24, M("clay", 0xb5714a), 0, 0.12, 0); cyl(g, 0.05, 0.07, 0.06, M("clay", 0xb5714a), 0, 0.27, 0); }
    else if (m === "letter") { box(g, 0.22, 0.01, 0.15, PAPER(), 0, 0.005, 0); sph(g, 0.025, RED(), 0, 0.015, 0); }
    else if (m === "cloth") { box(g, 0.9, 0.06, 1.2, M("sheet", 0xf6efe2), 0, 0.03, 0); }
    else sph(g, 0.08, GOLD(), 0, 0.08, 0);
    const sp = mesh(new THREE.SphereGeometry(0.03, 8, 6), glow(0xfff2b0, 4), g, 0, 0.3, 0); sp.castShadow = false;
    return { anim: () => {}, idle: (t) => { sp.position.y = 0.3 + Math.sin(t * 3) * 0.04; } };
  },
  grandfather_clock(g, o) {
    box(g, 0.6, 2.2, 0.4, WD(), 0, 1.1, 0); box(g, 0.68, 0.12, 0.46, W(), 0, 2.26, 0);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.22, 32), new THREE.MeshStandardMaterial({ map: clockFace(o.clock), roughness: 0.6 }));
    face.position.set(0, 1.8, 0.205); g.add(face);
    box(g, 0.36, 0.9, 0.02, GLASS(), 0, 0.9, 0.21);
    const pend = pivot(g, 0, 1.4, 0.15); cyl(pend, 0.01, 0.01, 0.7, GOLD(), 0, -0.35, 0, 6); cyl(pend, 0.08, 0.08, 0.02, GOLD(), 0, -0.72, 0).rotation.x = Math.PI / 2;
    return { idle: (t) => { pend.rotation.z = o.clock === "08:20" ? 0 : Math.sin(t * 2.2) * 0.25; } };
  },
  rug(g) { const m = mesh(new THREE.CircleGeometry(1.5, 40), M("rug", 0x6b1a2a, { roughness: 1 }), g, 0, 0.01, 0); m.rotation.x = -Math.PI / 2; const r2 = mesh(new THREE.RingGeometry(1.2, 1.32, 40), M("rugGold", 0xc9a24a, { roughness: 1 }), g, 0, 0.012, 0); r2.rotation.x = -Math.PI / 2;
    const arrows = textPlane(g, "↑ ↑ → ↓", 1.4, 0.4, { color: "#e8c77a", size: 90 }); arrows.rotation.x = -Math.PI / 2; arrows.position.y = 0.015; },
  window(g, o, ctx) {
    const sky = new THREE.Mesh(new THREE.CircleGeometry(0.6, 40), new THREE.MeshBasicMaterial({ map: ctx.sky })); sky.position.z = -0.02; g.add(sky);
    const ring = mesh(new THREE.TorusGeometry(0.62, 0.07, 10, 40), STONE(), g, 0, 0, 0);
    box(g, 1.5, 0.1, 0.3, STONE(), 0, -0.68, 0.1);
    const l = new THREE.PointLight(0x8fa8ff, 1.5, 4, 2); l.position.set(0, 0, 0.6); g.add(l);
  },
  bars(g) { const grp = pivot(g, 0, 0, 0.04); for (let i = -2; i <= 2; i++) cyl(grp, 0.02, 0.02, 1.2, IRON(), i * 0.2, 0, 0, 6); cyl(grp, 0.025, 0.025, 1.0, IRON(), 0, 0.3, 0, 6).rotation.z = Math.PI / 2; cyl(grp, 0.025, 0.025, 1.0, IRON(), 0, -0.3, 0, 6).rotation.z = Math.PI / 2; box(grp, 0.12, 0.14, 0.05, GOLD(), 0.32, 0, 0.03); return { anim: (k) => { grp.position.x = -k * 0.9; grp.rotation.y = k * 1.4; } }; },
  telescope(g) { [0, 2.1, 4.2].forEach((a) => { const leg = cyl(g, 0.015, 0.015, 1.1, WD(), Math.cos(a) * 0.2, 0.5, Math.sin(a) * 0.2, 6); leg.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); }); const tube = cyl(g, 0.05, 0.08, 0.9, GOLD(), 0, 1.15, 0, 16); tube.rotation.z = 1.1; },
  painting(g, o) {
    const frame = box(g, 1.0, 1.25, 0.06, GOLD(), 0, 0, 0);
    const pic = canvasTexture(256, 320, (c) => { const gr = c.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, "#2a1d3a"); gr.addColorStop(1, "#5a3a4a"); c.fillStyle = gr; c.fillRect(0, 0, 256, 320);
      c.fillStyle = "#e8d2b0"; c.beginPath(); c.ellipse(128, 130, 46, 58, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#3a1a2a"; c.beginPath(); c.moveTo(60, 320); c.quadraticCurveTo(128, 170, 196, 320); c.fill();
      c.fillStyle = "#2a1a10"; c.beginPath(); c.ellipse(128, 100, 50, 36, 0, Math.PI, 0); c.fill(); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.1), new THREE.MeshStandardMaterial({ map: pic, roughness: 0.9 })); p.position.z = 0.035; g.add(p);
  },
  candelabra(g, o, ctx) {
    const base = o.floor ? 0 : 0; const h = o.floor ? 1.4 : 0.35;
    cyl(g, 0.12, 0.16, 0.04, GOLD(), 0, base + 0.02, 0); cyl(g, 0.02, 0.025, h, GOLD(), 0, base + h / 2, 0, 8);
    [-0.16, 0, 0.16].forEach((x, i) => { cyl(g, 0.018, 0.018, 0.12, PAPER(), x, base + h + 0.06, 0, 8); flame(g, x, base + h + 0.12, 0, i === 1 && ctx.lightBudget()); });
    if (o.floor) box(g, 0.36, 0.02, 0.02, GOLD(), 0, base + h, 0);
  },
  chandelier(g, o, ctx) {
    const s = o.big ? 1.6 : 1;
    cyl(g, 0.01, 0.01, 1.2, IRON(), 0, 0.6, 0, 4);
    mesh(new THREE.TorusGeometry(0.5 * s, 0.03, 8, 30), GOLD(), g, 0, 0, 0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; flame(g, Math.cos(a) * 0.5 * s, 0.03, Math.sin(a) * 0.5 * s, false); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const c = mesh(new THREE.OctahedronGeometry(0.03), M("crystalD", 0xdff3ff, { metalness: 0.2, roughness: 0.05, emissive: 0x334455 }), g, Math.cos(a) * 0.45 * s, -0.12, Math.sin(a) * 0.45 * s); c.castShadow = false; }
    if (ctx.lightBudget()) { const l = new THREE.PointLight(0xffd59a, o.big ? 10 : 5, o.big ? 16 : 9, 2); l.position.y = -0.2; g.add(l); }
  },
  door(g, o) {
    const w = 1.8, h = 2.5;
    [-1, 1].forEach((s) => box(g, 0.16, h + 0.16, 0.3, STONE(), s * (w / 2 + 0.08), (h + 0.16) / 2, 0)); box(g, w + 0.32, 0.16, 0.3, STONE(), 0, h + 0.08, 0);
    const L = pivot(g, -w / 2, 0, 0), R = pivot(g, w / 2, 0, 0);
    box(L, w / 2, h, 0.1, W(), w / 4, h / 2, 0); box(R, w / 2, h, 0.1, W(), -w / 4, h / 2, 0);
    [0.4, 1.25, 2.1].forEach((y) => { box(L, w / 2, 0.06, 0.12, IRON(), w / 4, y, 0); box(R, w / 2, 0.06, 0.12, IRON(), -w / 4, y, 0); });
    sph(L, 0.05, GOLD(), w / 2 - 0.12, 1.15, 0.08); sph(R, 0.05, GOLD(), -w / 2 + 0.12, 1.15, 0.08);
    const lk = box(g, 0.14, 0.2, 0.08, GOLD(), 0, 1.15, 0.12);
    return { anim: (k) => { L.rotation.y = -k * 1.5; R.rotation.y = k * 1.5; lk.visible = k < 0.3; } };
  },
  grand_door(g) {
    const w = 2.2, h = 3.2;
    [-1, 1].forEach((s) => box(g, 0.24, h + 0.3, 0.4, M("ivory", 0xefe3c8), s * (w / 2 + 0.12), (h + 0.3) / 2, 0)); box(g, w + 0.5, 0.3, 0.4, GOLD(), 0, h + 0.15, 0);
    const L = pivot(g, -w / 2, 0, 0), R = pivot(g, w / 2, 0, 0);
    const pm = M("doorBlue", 0x2a2f6b, { roughness: 0.5 });
    box(L, w / 2, h, 0.1, pm, w / 4, h / 2, 0); box(R, w / 2, h, 0.1, pm, -w / 4, h / 2, 0);
    [L, R].forEach((P, i) => { const s = i ? -1 : 1; box(P, w / 2 - 0.2, h - 0.4, 0.02, GOLD(), s * w / 4, h / 2, 0.06); box(P, w / 2 - 0.3, h - 0.5, 0.025, pm, s * w / 4, h / 2, 0.065); });
    const lk = sph(g, 0.08, GOLD(), 0, 1.4, 0.1);
    return { anim: (k) => { L.rotation.y = -k * 1.5; R.rotation.y = k * 1.5; lk.visible = k < 0.3; } };
  },
  fireplace(g, o, ctx) {
    box(g, 1.8, 1.3, 0.6, STONE(), 0, 0.65, 0); box(g, 2.0, 0.12, 0.7, M("mantle", 0x4a3020), 0, 1.36, 0);
    box(g, 1.1, 0.85, 0.62, M("soot", 0x0d0806), 0, 0.42, 0.02);
    const fire = new THREE.Group(); fire.position.set(0, 0.1, 0.1); g.add(fire);
    for (let i = 0; i < 5; i++) { const f = mesh(new THREE.ConeGeometry(0.1, 0.35 + Math.random() * 0.2, 8), glow(i % 2 ? 0xff7a1a : 0xffc04a, 5), fire, (i - 2) * 0.12, 0.2, 0); f.castShadow = false; }
    box(g, 0.8, 0.08, 0.2, M("log", 0x3a2410), 0, 0.06, 0.1);
    const l = new THREE.PointLight(0xff8a3a, 6, 7, 2); l.position.set(0, 0.6, 0.8); g.add(l); l.userData.flicker = true;
    return { anim: (k) => { fire.scale.setScalar(Math.max(0.001, 1 - k)); l.intensity = 6 * (1 - k); }, idle: (t) => { fire.children.forEach((f, i) => { f.scale.y = 0.8 + Math.sin(t * 9 + i) * 0.25; }); } };
  },
  rose_dome(g) {
    cyl(g, 0.4, 0.5, 0.9, M("pedestal", 0xd9cfbf, { roughness: 0.4 }), 0, 0.45, 0); cyl(g, 0.32, 0.32, 0.06, GOLD(), 0, 0.93, 0);
    cyl(g, 0.008, 0.008, 0.28, M("stem", 0x2f6a3a), 0, 1.1, 0, 6);
    const rose = sph(g, 0.06, M("roseR", 0xc2184f, { emissive: 0x5a0a1a, emissiveIntensity: 0.8 }), 0, 1.27, 0);
    const dome = pivot(g, 0, 0.96, 0); mesh(new THREE.SphereGeometry(0.26, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), GLASS(), dome, 0, 0.2, 0); mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.2, 24, 1, true), GLASS(), dome, 0, 0.1, 0);
    const l = new THREE.PointLight(0xff4a7a, 2.5, 3, 2); l.position.set(0, 1.4, 0.3); g.add(l);
    return { anim: (k) => { dome.position.y = 0.96 + k * 1.2; dome.visible = k < 0.98; rose.visible = k < 0.5; } };
  },
  altar(g) { box(g, 1.4, 0.9, 0.8, STONE(), 0, 0.45, 0); const lid = box(g, 1.5, 0.12, 0.9, M("altarTop", 0x9a9086), 0, 0.96, 0); const hollow = sph(g, 0.08, glow(0xff5a8a, 2), 0, 0.9, 0); hollow.visible = false; return { anim: (k) => { lid.position.x = k * 0.9; lid.position.y = 0.96 - k * 0.3; hollow.visible = k > 0.5; } }; },
  stained_window(g) { const t = canvasTexture(256, 512, (c) => { const cols = ["#c2184f", "#2a5aa8", "#e8c77a", "#2f8a4a", "#7a3aa8"]; for (let i = 0; i < 40; i++) { c.fillStyle = cols[i % 5]; c.beginPath(); c.moveTo(Math.random() * 256, Math.random() * 512); c.lineTo(Math.random() * 256, Math.random() * 512); c.lineTo(Math.random() * 256, Math.random() * 512); c.fill(); } c.strokeStyle = "#111"; c.lineWidth = 6; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(Math.random() * 256, 0); c.lineTo(Math.random() * 256, 512); c.stroke(); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.0), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.6 })); g.add(m); },
  petals(g) { for (let i = 0; i < 9; i++) { const p = mesh(new THREE.CircleGeometry(0.05, 6), M("petal", 0xc2184f, { side: THREE.DoubleSide }), g, (Math.random() - 0.5) * 1.6, 0.012, (Math.random() - 0.5) * 1.6); p.rotation.x = -Math.PI / 2; p.castShadow = false; } },
  witch_sleeping(g) {
    box(g, 0.7, 0.08, 0.7, W(), 0, 0.45, 0); box(g, 0.7, 0.9, 0.08, W(), 0, 0.9, -0.33); mesh(new THREE.TorusGeometry(0.5, 0.03, 6, 20, Math.PI), WD(), g, 0, 0.05, 0).rotation.y = Math.PI / 2;
    const robe = M("robe", 0x1f1a2a); cyl(g, 0.22, 0.35, 0.7, robe, 0, 0.8, -0.05); sph(g, 0.15, M("skin", 0x9ab38a), 0, 1.25, -0.02);
    const hat = mesh(new THREE.ConeGeometry(0.2, 0.5, 14), robe, g, 0, 1.55, -0.04); hat.rotation.x = 0.3; cyl(g, 0.32, 0.32, 0.02, robe, 0, 1.33, -0.02);
    return { idle: (t) => { g.rotation.x = Math.sin(t * 0.8) * 0.04; } };
  },
  witch_boss(g) {
    const robe = M("robeB", 0x2a1040, { emissive: 0x200030, emissiveIntensity: 0.6 });
    cyl(g, 0.25, 0.7, 1.6, robe, 0, 0.8, 0, 16); sph(g, 0.18, M("skinB", 0xb0c8a0), 0, 1.8, 0);
    const hat = mesh(new THREE.ConeGeometry(0.28, 0.8, 16), robe, g, 0, 2.3, 0); cyl(g, 0.45, 0.45, 0.03, robe, 0, 1.95, 0);
    [-0.06, 0.06].forEach((x) => mesh(new THREE.SphereGeometry(0.025, 8, 6), glow(0xd27aff, 6), g, x, 1.83, 0.16));
    const orb = mesh(new THREE.SphereGeometry(0.14, 16, 12), glow(0xc77dff, 4), g, 0.55, 1.3, 0.2);
    const l = new THREE.PointLight(0xc77dff, 6, 8, 2); l.position.set(0.5, 1.5, 0.6); g.add(l);
    g.scale.setScalar(0.001);
    return { anim: (k) => { g.scale.setScalar(Math.max(0.001, k)); }, idle: (t) => { orb.position.y = 1.3 + Math.sin(t * 2) * 0.1; g.position.y = (g.userData.baseY || 0) + Math.sin(t * 1.3) * 0.08; hat.rotation.z = Math.sin(t) * 0.05; }, revealAnim: true };
  },
  oven(g) {
    box(g, 1.3, 1.3, 1.0, IRON(), 0, 0.65, 0); cyl(g, 0.15, 0.15, 1.2, IRON(), 0.35, 1.9, -0.2, 10);
    const door = pivot(g, 0, 0.3, 0.51); box(door, 0.8, 0.6, 0.06, M("ovenDoor", 0x1a1a1e, { metalness: 0.8 }), 0, 0.3, 0); box(door, 0.4, 0.04, 0.06, GOLD(), 0, 0.5, 0.05);
    const dial = cyl(g, 0.08, 0.08, 0.05, GOLD(), 0.45, 1.1, 0.52, 16); dial.rotation.x = Math.PI / 2;
    const glowIn = box(g, 0.75, 0.5, 0.02, glow(0xff5a1a, 2), 0, 0.6, 0.45);
    return { anim: (k) => { door.rotation.x = k * 1.4; glowIn.material.emissiveIntensity = 2 - k * 1.5; } };
  },
  crumbs(g) { const pts = [[-0.9, 0], [-0.6, 0], [-0.3, 0], [-0.3, -0.3], [0, -0.3], [0.3, -0.3]]; pts.forEach(([x, z], i) => { const c = mesh(new THREE.DodecahedronGeometry(0.04), M("crumb", 0xc08a4a), g, x, 0.02, z); c.castShadow = false; });
    const t = textPlane(g, "← ← ↑ →", 1.0, 0.25, { color: "#c08a4a", size: 80 }); t.rotation.x = -Math.PI / 2; t.position.set(0, 0.012, 0.35); },
  rune(g) { const t = textPlane(g, "ᛟ", 0.8, 0.5, { color: "#ff2a2a", size: 220, emissive: 0xff2a2a, ei: 2 }); return { anim: (k) => { t.material.opacity = 1 - k; t.visible = k < 0.98; }, idle: (t2) => { t.material.emissiveIntensity = 1.5 + Math.sin(t2 * 4) * 1; } }; },
  cage(g) { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; cyl(g, 0.015, 0.015, 1.3, IRON(), Math.cos(a) * 0.55, 0.65, Math.sin(a) * 0.55, 6); } cyl(g, 0.6, 0.6, 0.05, IRON(), 0, 1.3, 0, 24); cyl(g, 0.6, 0.6, 0.05, IRON(), 0, 0.02, 0, 24); box(g, 0.12, 0.06, 0.24, M("shoe", 0x6b3a1e), 0.1, 0.07, 0.05); },
  chart(g) { const t = textPlane(g, "", 0.7, 0.9, { bg: "#f1e6cc" }); const cols = [0xd23a3a, 0x3a6ad2, 0x3aa85a, 0xe8c83a]; cols.forEach((c, i) => box(g, 0.14, 0.14, 0.01, M("chip" + i, c), -0.24 + i * 0.16, 0, 0.01)); [0, 1, 2].forEach((i) => box(g, 0.04, 0.01, 0.01, M("ink", 0x222222), -0.16 + i * 0.16, 0, 0.012)); },
  jar_shelf(g) {
    box(g, 1.8, 2.0, 0.4, WD(), 0, 1.0, 0);
    [0.5, 1.1, 1.7].forEach((y) => box(g, 1.7, 0.04, 0.36, W(), 0, y - 0.12, 0.02));
    const order = [[0xe8c83a, "T"], [0xd23a3a, "S"], [0x3aa85a, "L"], [0x3a6ad2, "A"]];
    order.forEach(([c, l], i) => { const x = -0.6 + i * 0.4; cyl(g, 0.12, 0.12, 0.3, M("jar" + i, c, { transparent: true, opacity: 0.8, roughness: 0.2 }), x, 1.13, 0.05); const lbl = textPlane(g, l, 0.16, 0.16, { bg: "#f1e6cc", size: 300 }); lbl.position.set(x, 1.13, 0.18); });
    for (let i = 0; i < 5; i++) cyl(g, 0.08, 0.08, 0.22, M("jarX", 0x6b5636, { transparent: true, opacity: 0.7 }), -0.7 + i * 0.35, 0.49, 0.05);
  },
  cabinet(g) { box(g, 1.0, 1.8, 0.5, W(), 0, 0.9, 0); const d = pivot(g, -0.48, 0.9, 0.26); box(d, 0.94, 1.7, 0.04, WL(), 0.47, 0, 0); box(d, 0.14, 0.12, 0.05, GOLD(), 0.85, 0, 0.04); return { anim: (k) => { d.rotation.y = -k * 1.8; } }; },
  barrel(g) { cyl(g, 0.32, 0.28, 0.9, W(), 0, 0.45, 0, 16); [0.15, 0.75].forEach((y) => cyl(g, 0.335, 0.335, 0.04, IRON(), 0, y, 0, 16)); },
  wall_text(g, o) { textPlane(g, o.text || "", 2.4, 0.7, { color: "#e8f2ff", size: 140, font: "Georgia, serif", emissive: 0x88aaff, ei: 0.6 }); },
  standing_mirror(g) { box(g, 1.1, 2.3, 0.08, GOLD(), 0, 1.25, 0); const m = box(g, 0.95, 2.1, 0.02, MIRROR(), 0, 1.25, 0.05); box(g, 0.8, 0.1, 0.4, GOLD(), 0, 0.05, 0);
    const t = textPlane(g, "APPLE", 0.8, 0.25, { color: "#ffffff", size: 120, emissive: 0xaaccff, ei: 0.5 }); t.position.set(0, 1.6, 0.07); },
  vanity(g) { box(g, 1.3, 0.8, 0.5, M("vanity", 0xe9dfcc), 0, 0.4, 0); box(g, 0.9, 1.0, 0.05, GOLD(), 0, 1.4, -0.22); box(g, 0.8, 0.9, 0.02, MIRROR(), 0, 1.4, -0.19); },
  rot_mirror(g) {
    cyl(g, 0.2, 0.25, 0.1, GOLD(), 0, 0.05, 0); cyl(g, 0.03, 0.03, 0.9, GOLD(), 0, 0.5, 0, 8);
    const head = pivot(g, 0, 1.05, 0); box(head, 0.6, 0.6, 0.05, GOLD(), 0, 0, 0); box(head, 0.52, 0.52, 0.02, MIRROR(), 0, 0, 0.03);
    const arrow = mesh(new THREE.ConeGeometry(0.06, 0.16, 8), glow(0x9fd0ff, 2), head, 0, 0.42, 0); arrow.rotation.x = Math.PI / 2;
    return { toggle: (s) => { head.userData.target = -s * Math.PI / 2; }, idle: () => { const tg = head.userData.target || 0; head.rotation.y += (tg - head.rotation.y) * 0.15; } };
  },
  crystal(g) { cyl(g, 0.3, 0.35, 0.3, STONE(), 0, 0.15, 0); const c = mesh(new THREE.OctahedronGeometry(0.25), M("crys", 0xbfe3ff, { metalness: 0.3, roughness: 0.05, emissive: 0x3a6aa8, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }), g, 0, 0.65, 0); c.scale.y = 1.8; return { idle: (t) => { c.rotation.y = t * 0.6; }, flag: (on) => { c.material.emissiveIntensity = on ? 4 : 0.6; } }; },
  floor_tiles(g) { for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) { const m = mesh(new THREE.PlaneGeometry(0.58, 0.58), M("blacktile", 0x05060a, { roughness: 0.1, metalness: 0.3 }), g, (x - 1) * 0.6, 0.008, (z - 1) * 0.6); m.rotation.x = -Math.PI / 2; } },
  wall_safe(g) { box(g, 0.7, 0.7, 0.3, IRON(), 0, 0, -0.1); const d = pivot(g, -0.33, 0, 0.06); box(d, 0.62, 0.62, 0.06, M("safeDoor", 0x4a4a52, { metalness: 0.9, roughness: 0.3 }), 0.31, 0, 0); const dial = cyl(d, 0.1, 0.1, 0.04, GOLD(), 0.31, 0, 0.05, 16); dial.rotation.x = Math.PI / 2; g.scale.setScalar(0.001); return { anim: (k) => { d.rotation.y = -k * 1.7; }, revealAnim: true, reveal: (k) => g.scale.setScalar(Math.max(0.001, k)) }; },
  cracked_mirror(g) {
    box(g, 1.8, 3.0, 0.12, GOLD(), 0, 1.6, 0); const m = box(g, 1.6, 2.8, 0.02, MIRROR(), 0, 1.6, 0.07);
    const crack = textPlane(g, "", 1.6, 2.8, {}); crack.position.set(0, 1.6, 0.085);
    const hole = mesh(new THREE.PlaneGeometry(0.35, 0.45), glow(0x0a1a3a, 1), g, 0.25, 1.9, 0.09);
    const portal = mesh(new THREE.PlaneGeometry(1.6, 2.8), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0 }), g, 0, 1.6, 0.1);
    return { anim: (k) => { portal.material.opacity = k * 0.9; hole.visible = k < 0.2; } };
  },
  display_case(g) { box(g, 1.2, 0.9, 0.7, M("caseBase", 0xefe3c8), 0, 0.45, 0); const lid = pivot(g, 0, 0.9, 0); box(lid, 1.15, 0.6, 0.65, GLASS(), 0, 0.3, 0);
    [-0.35, 0, 0.35].forEach((x, i) => { const s = mesh(new THREE.SphereGeometry(0.09, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M("slip", 0xbfe3ff, { transparent: true, opacity: 0.8, metalness: 0.4, roughness: 0.05 }), g, x, 0.92, 0); s.scale.set(1, 0.6, 1.8 + i * 0.1); });
    return { anim: (k) => { lid.position.y = 0.9 + k * 0.9; lid.visible = k < 0.98; } }; },
  tapestry(g) { const t = textPlane(g, "🌙 = 1\n⭐ = 2\n🌹 = 3\n👑 = 4", 1.6, 2.4, { bg: "#3a1a4a", color: "#e8c77a", size: 70 }); cyl(g, 0.03, 0.03, 1.8, GOLD(), 0, 1.25, 0.02, 8).rotation.z = Math.PI / 2; },
  throne(g) { box(g, 1.2, 0.5, 1.0, M("throneR", 0x6b1a2a), 0, 0.25, 0); box(g, 1.2, 2.2, 0.2, GOLD(), 0, 1.3, -0.45); box(g, 1.0, 1.9, 0.05, M("throneR", 0x6b1a2a), 0, 1.3, -0.33); cyl(g, 0.25, 0.3, 0.6, M("ivory", 0xefe3c8), 0, 0.3, 0.9); const hol = mesh(new THREE.CircleGeometry(0.18, 20), glow(0x9fd0ff, 1.5), g, 0, 0.61, 0.9); hol.rotation.x = -Math.PI / 2; return { anim: (k) => { hol.material.emissiveIntensity = 1.5 + k * 4; } }; },
  pillar(g) { cyl(g, 0.35, 0.4, 6.4, M("ivory", 0xefe3c8, { roughness: 0.5 }), 0, 3.2, 0, 20); box(g, 1.0, 0.3, 1.0, GOLD(), 0, 0.15, 0); box(g, 1.0, 0.3, 1.0, GOLD(), 0, 6.3, 0); },
};

// 충돌 반경 (0 = 통과)
const RADIUS = { puzzle_box: 0.3, desk: 0.75, wardrobe: 0.75, bed: 1.0, chest: 0.6, grandfather_clock: 0.4, bookshelf: 0.75, table: 0.7, fireplace: 0.9,
  telescope: 0.35, witch_sleeping: 0.6, oven: 0.75, cage: 0.65, jar_shelf: 0.9, cabinet: 0.6, barrel: 0.35, standing_mirror: 0.5, vanity: 0.7,
  rot_mirror: 0.35, crystal: 0.4, cracked_mirror: 0.6, display_case: 0.7, throne: 1.0, witch_boss: 0.7, pillar: 0.55, altar: 0.8, rose_dome: 0.55 };

export function buildProp(o, ctx) {
  const g = new THREE.Group();
  g.position.set(o.pos[0], o.pos[1] || 0, o.pos[2]);
  g.rotation.y = THREE.MathUtils.degToRad(o.rot || 0);
  g.userData.baseY = o.pos[1] || 0;
  const fn = B[o.kind];
  const api = (fn ? fn(g, o, ctx) : (box(g, 0.4, 0.4, 0.4, GOLD(), 0, 0.2, 0), null)) || {};
  let r = RADIUS[o.kind] || 0;
  if (o.kind === "table" && o.small) r = 0.45;
  if (o.kind === "candelabra" && o.floor) r = 0.3;
  return { group: g, radius: o.collider ?? r, ...api };
}
