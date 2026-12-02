// 캐릭터: 1인칭 손(+랜턴)과 로비용 3D 캐릭터 미리보기
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export const SKINS = ["#f6d7c3", "#eac2a0", "#d6a47c", "#b57d55", "#8a5a3a", "#5e3b26"];
const GLOVES = {
  hands_leather: { color: 0x5a3720, roughness: 0.7, metalness: 0 },
  hands_lace: { color: 0xf3efe8, roughness: 0.9, metalness: 0 },
  hands_knight: { color: 0x9aa3ad, roughness: 0.3, metalness: 0.9 },
  hands_gold: { color: 0xd8b04a, roughness: 0.25, metalness: 1 },
};
const LANTERN_FRAME = { lantern_gold: 0xc9a04a, lantern_rose: 0xb76a7c, lantern_mint: 0x5f9c86, lantern_moon: 0x8ea0c9 };
const FLAME = { lantern_gold: 0xffc34d, lantern_rose: 0xff8fb5, lantern_mint: 0x8fffd5, lantern_moon: 0xa9c8ff };

const std = (o) => new THREE.MeshStandardMaterial(o);

// ------------------------------------------------------------------ 손
function hand(mat, side) {
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.025, 0.09), mat); palm.geometry.translate(0, 0, -0.03); g.add(palm);
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.045, 4, 8), mat);
    f.rotation.x = Math.PI / 2 + 0.35; f.position.set(-0.028 + i * 0.0185, -0.008, -0.095 - (i === 1 || i === 2 ? 0.006 : 0)); g.add(f);
  }
  const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.035, 4, 8), mat);
  th.rotation.set(Math.PI / 2, 0, side * 0.9); th.position.set(side * 0.045, -0.005, -0.04); g.add(th);
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.12, 12), mat);
  wrist.rotation.x = Math.PI / 2; wrist.position.z = 0.05; g.add(wrist);
  return g;
}

function lanternMesh() {
  const g = new THREE.Group();
  const frame = std({ color: 0x8a6a3a, metalness: 0.85, roughness: 0.35 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, roughness: 0.08, thickness: 0.01, transparent: true, opacity: 0.35 });
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.02, 12), frame)).position.y = -0.07;
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 12, 1, true), glass));
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.04, 12), frame); top.position.y = 0.08; g.add(top);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.004, 6, 16), frame); ring.position.y = 0.115; g.add(ring);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.13, 0.005), frame); const a = i * Math.PI / 2; b.position.set(Math.cos(a) * 0.042, 0, Math.sin(a) * 0.042); g.add(b); }
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffc070 })); fl.scale.y = 1.8; g.add(fl);
  return { g, frame, flame: fl };
}

export function buildHands() {
  const group = new THREE.Group();
  const skin = std({ color: SKINS[1], roughness: 0.6 });
  const R = hand(skin, -1), Lh = hand(skin, 1);
  R.position.set(0.2, -0.2, -0.32); R.rotation.set(-0.15, 0.1, 0.25);
  Lh.position.set(-0.22, -0.23, -0.34); Lh.rotation.set(-0.1, -0.1, -0.5);
  group.add(R, Lh);
  const lan = lanternMesh();
  lan.g.position.set(-0.2, -0.17, -0.42); group.add(lan.g);
  const lanternSocket = new THREE.Group(); lanternSocket.position.copy(lan.g.position); group.add(lanternSocket);
  group.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.renderOrder = 10; } });
  let reachT = 0;
  return {
    group, lanternSocket,
    apply(look) {
      const gl = GLOVES[look.hands];
      skin.color.set(gl ? gl.color : SKINS[look.skin ?? 1]); skin.roughness = gl ? gl.roughness : 0.6; skin.metalness = gl ? gl.metalness : 0;
      lan.frame.color.set(LANTERN_FRAME[look.lantern] || 0x8a6a3a);
      lan.flame.material.color.set(FLAME[look.lantern] || 0xffc070);
    },
    reach() { reachT = 1; },
    update(dt, t, speed, visible) {
      group.visible = visible;
      const bob = Math.sin(t * 7) * 0.006 * Math.min(1, speed), sway = Math.sin(t * 1.3) * 0.004;
      reachT = Math.max(0, reachT - dt * 3.5);
      const k = Math.sin(reachT * Math.PI);
      R.position.set(0.2 - k * 0.06, -0.2 + bob + k * 0.08, -0.32 - k * 0.18);
      Lh.position.y = -0.23 + bob * 0.8 + sway;
      lan.g.position.y = -0.17 + bob * 0.8 + sway; lan.g.rotation.z = Math.sin(t * 1.7) * 0.06;
      lanternSocket.position.copy(lan.g.position);
      lan.flame.scale.set(1, 1.6 + Math.sin(t * 17) * 0.25, 1);
    },
  };
}

// ------------------------------------------------------------------ 전신 캐릭터 (로비·결과 사진)
export function buildAvatar(look) {
  const L = { skin: 1, hair: 0, hair_color: "#4a2f1d", eyes: "#3b6ea5", outfit: "outfit_traveler", outfit_color: "#6b4a2b", ...look };
  const g = new THREE.Group();
  const skin = std({ color: SKINS[L.skin], roughness: 0.55 });
  const hair = std({ color: L.hair_color, roughness: 0.65 });
  const cloth = std({ color: L.outfit_color, roughness: 0.85 });
  const dark = std({ color: 0x2a1f18, roughness: 0.8 });
  const gold = std({ color: 0xd4a843, metalness: 1, roughness: 0.3 });
  const steel = std({ color: 0xaab2bb, metalness: 0.95, roughness: 0.28 });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };
  const o = L.outfit;
  const gown = o === "outfit_apron" || o === "outfit_royal" || o === "outfit_witch";

  // 다리·신발
  if (!gown) { for (const s of [-1, 1]) { add(new THREE.CapsuleGeometry(0.075, 0.7, 6, 12), o === "outfit_knight" ? steel : dark, s * 0.11, 0.48, 0); add(new THREE.BoxGeometry(0.13, 0.08, 0.24), dark, s * 0.11, 0.04, 0.04); } }
  else add(new THREE.ConeGeometry(0.42, 1.0, 28, 1, true), cloth, 0, 0.52, 0).material.side = THREE.DoubleSide;
  // 몸통
  const torso = add(new THREE.CapsuleGeometry(0.2, 0.42, 8, 16), o === "outfit_knight" ? steel : cloth, 0, 1.22, 0);
  torso.scale.set(1, 1, 0.75);
  add(new THREE.CylinderGeometry(0.215, 0.215, 0.06, 20), o === "outfit_royal" ? gold : dark, 0, 1.0, 0); // 벨트
  // 팔
  for (const s of [-1, 1]) {
    add(new THREE.CapsuleGeometry(0.06, 0.5, 6, 12), o === "outfit_knight" ? steel : cloth, s * 0.29, 1.2, 0, 0, 0, s * 0.12);
    add(new THREE.SphereGeometry(0.055, 12, 10), L.hands && L.hands !== "none" ? std({ color: (GLOVES[L.hands] || {}).color || SKINS[L.skin] }) : skin, s * 0.33, 0.88, 0);
  }
  // 머리
  add(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 12), skin, 0, 1.57, 0);
  const head = add(new THREE.SphereGeometry(0.15, 28, 22), skin, 0, 1.74, 0); head.scale.set(0.92, 1.05, 0.95);
  for (const s of [-1, 1]) {
    add(new THREE.SphereGeometry(0.022, 12, 10), std({ color: 0xffffff, roughness: 0.2 }), s * 0.05, 1.76, 0.125);
    add(new THREE.SphereGeometry(0.013, 10, 8), std({ color: L.eyes, roughness: 0.1 }), s * 0.05, 1.76, 0.142);
  }
  add(new THREE.SphereGeometry(0.018, 8, 6), skin, 0, 1.72, 0.145);
  // 머리 모양 0~5
  const cap = add(new THREE.SphereGeometry(0.158, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, 0, 1.76, -0.005);
  cap.scale.set(0.95, 1.05, 1);
  if (L.hair === 1) add(new THREE.CapsuleGeometry(0.13, 0.35, 6, 14), hair, 0, 1.55, -0.07).scale.set(1.05, 1, 0.55);        // 긴 머리
  if (L.hair === 2) add(new THREE.SphereGeometry(0.075, 16, 12), hair, 0, 1.86, -0.12);                                      // 올림머리
  if (L.hair === 3) { add(new THREE.CapsuleGeometry(0.045, 0.3, 6, 10), hair, 0, 1.55, -0.17, 0.3); }                         // 포니테일
  if (L.hair === 4) add(new THREE.CylinderGeometry(0.17, 0.165, 0.2, 24, 1, true), hair, 0, 1.69, -0.01).material.side = THREE.DoubleSide; // 단발
  if (L.hair === 5) { for (let i = 0; i < 7; i++) add(new THREE.SphereGeometry(0.05, 10, 8), hair, Math.cos(i) * 0.13, 1.82 + Math.sin(i * 2) * 0.03, Math.sin(i) * 0.1 - 0.03); } // 곱슬
  // 의상 장식
  if (o === "outfit_cloak") { const c = add(new THREE.ConeGeometry(0.45, 1.25, 24, 1, true, Math.PI * 0.1, Math.PI * 1.8), std({ color: 0x2d3a52, roughness: 0.9, side: THREE.DoubleSide }), 0, 0.95, -0.02); c.rotation.y = Math.PI; add(new THREE.SphereGeometry(0.19, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), c.material, 0, 1.75, -0.03); }
  if (o === "outfit_apron") add(new THREE.BoxGeometry(0.3, 0.6, 0.02), std({ color: 0xf4efe6, roughness: 0.9 }), 0, 0.85, 0.22, 0.12);
  if (o === "outfit_knight") { add(new THREE.SphereGeometry(0.1, 14, 10), steel, -0.27, 1.43, 0); add(new THREE.SphereGeometry(0.1, 14, 10), steel, 0.27, 1.43, 0); }
  if (o === "outfit_witch") { add(new THREE.ConeGeometry(0.17, 0.42, 24), std({ color: 0x241b33 }), 0, 2.1, -0.02, -0.15); add(new THREE.CylinderGeometry(0.28, 0.28, 0.015, 32), std({ color: 0x241b33 }), 0, 1.89, 0); }
  if (o === "outfit_royal") { const cr = add(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 10, 1, true), gold, 0, 1.92, 0); cr.material.side = THREE.DoubleSide; add(new THREE.SphereGeometry(0.02, 8, 6), std({ color: 0xc0182e, emissive: 0x400010 }), 0, 1.93, 0.1); }
  if (o === "outfit_traveler") add(new THREE.BoxGeometry(0.06, 0.5, 0.02), dark, 0.07, 1.25, 0.16, 0, 0, 0.6); // 가방끈
  return g;
}

/** canvas 에 캐릭터를 띄우고 천천히 돌린다. 반환: {update(look), dispose()} */
export function mountPreview(canvas, look) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(canvas.clientWidth, canvas.clientHeight, false);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true;
  const sc = new THREE.Scene();
  sc.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; sc.environmentIntensity = 0.5;
  const cam = new THREE.PerspectiveCamera(30, canvas.clientWidth / canvas.clientHeight, 0.1, 20);
  cam.position.set(0, 1.25, 4.2); cam.lookAt(0, 1.05, 0);
  const key = new THREE.DirectionalLight(0xfff0d8, 2.2); key.position.set(2, 3, 2); key.castShadow = true; sc.add(key);
  const rim = new THREE.DirectionalLight(0x9fb8ff, 1.2); rim.position.set(-2, 2, -2); sc.add(rim);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(0.8, 40), std({ color: 0x2a1d14, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  let av = buildAvatar(look); sc.add(av);
  let alive = true, drag = null, rot = 0.4;
  canvas.onpointerdown = (e) => { drag = e.clientX; };
  addEventListener("pointerup", () => (drag = null));
  canvas.onpointermove = (e) => { if (drag !== null) { rot += (e.clientX - drag) * 0.01; drag = e.clientX; } };
  const loop = () => { if (!alive) return; if (drag === null) rot += 0.004; av.rotation.y = rot; r.render(sc, cam); requestAnimationFrame(loop); };
  loop();
  return {
    update(l) { sc.remove(av); av = buildAvatar(l); sc.add(av); },
    dispose() { alive = false; r.dispose(); },
  };
}
