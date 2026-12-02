// 실사 에셋(Poly Haven CC0): 빌드 때 받은 것만 index.json 에 있다. 없으면 null → 절차적 폴백
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";

let index = { models: {}, textures: {}, hdris: {} };
const gltf = new GLTFLoader();
const tex = new THREE.TextureLoader();
const modelCache = {}, texCache = {};
export let maxAniso = 8;

export async function loadIndex() {
  try { const r = await fetch("assets/index.json", { cache: "no-cache" }); if (r.ok) index = await r.json(); } catch { /* 에셋 없음 */ }
  return index;
}
export const has = { model: (id) => !!index.models[id], texture: (id) => !!index.textures[id], hdri: (id) => !!index.hdris[id] };
export function setAniso(n) { maxAniso = n; }

// ------------------------------------------------------------------ 모델
function loadGltf(id) {
  if (!modelCache[id]) {
    modelCache[id] = new Promise((res) => {
      gltf.load(index.models[id].gltf, (g) => {
        g.scene.traverse((m) => {
          if (m.isMesh) {
            m.castShadow = true; m.receiveShadow = true;
            const ms = Array.isArray(m.material) ? m.material : [m.material];
            ms.forEach((mt) => { for (const k of ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap"]) if (mt[k]) mt[k].anisotropy = maxAniso; });
          }
        });
        res(g.scene);
      }, undefined, () => res(null));
    });
  }
  return modelCache[id];
}

/** 모델 하나를 group 에 붙인다. fit: 목표 높이(m) 또는 [w,h,d] 상자에 맞춤. 성공하면 true */
export async function attachModel(group, id, { fit = null, y = 0, rot = 0, center = true } = {}) {
  if (!has.model(id)) return false;
  const src = await loadGltf(id);
  if (!src) return false;
  const m = src.clone(true);
  const bb = new THREE.Box3().setFromObject(m), size = bb.getSize(new THREE.Vector3());
  let s = 1;
  if (Array.isArray(fit)) s = Math.min(fit[0] / size.x || 1, fit[1] / size.y || 1, fit[2] / size.z || 1);
  else if (fit) s = fit / size.y;
  m.scale.setScalar(s);
  const c = bb.getCenter(new THREE.Vector3());
  m.position.set(center ? -c.x * s : 0, -bb.min.y * s + y, center ? -c.z * s : 0);
  m.rotation.y = THREE.MathUtils.degToRad(rot);
  const holder = new THREE.Group(); holder.add(m); holder.userData.model = id;
  group.add(holder);
  return true;
}

// ------------------------------------------------------------------ 재질 (PBR)
function loadTex(url, srgb) {
  const key = url + srgb;
  if (!texCache[key]) {
    const t = tex.load(url);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    texCache[key] = t;
  }
  return texCache[key];
}

/** PBR 재질. 반복(rep)은 텍스처를 복제해 각자 갖는다 */
export function pbr(id, rep = [1, 1], opts = {}) {
  const e = index.textures[id];
  if (!e) return null;
  const clone = (u, srgb) => { const t = loadTex(u, srgb).clone(); t.repeat.set(rep[0], rep[1]); t.needsUpdate = true; return t; };
  const m = new THREE.MeshStandardMaterial({ map: clone(e.diff, true), roughness: 1, metalness: 0, ...opts });
  if (e.nor) { m.normalMap = clone(e.nor, false); m.normalScale = new THREE.Vector2(1, 1); }
  if (e.arm) { const t = clone(e.arm, false); m.aoMap = t; m.roughnessMap = t; m.metalnessMap = t; m.metalness = 1; }
  else if (e.rough) m.roughnessMap = clone(e.rough, false);
  return m;
}

// ------------------------------------------------------------------ HDRI 환경광
export function hdri(id, pmrem) {
  return new Promise((res) => {
    if (!has.hdri(id)) return res(null);
    new RGBELoader().load(index.hdris[id].hdr, (t) => {
      t.mapping = THREE.EquirectangularReflectionMapping;
      const env = pmrem.fromEquirectangular(t).texture; t.dispose(); res(env);
    }, undefined, () => res(null));
  });
}

// 절차적 재질 종류 → 기본 실사 재질 (테마에서 room.pbr_floor / pbr_wall 로 덮어쓸 수 있음)
export const PBR_FOR = {
  floor: { stone: "cobblestone_floor_01", wood: "dark_wooden_planks", marble: "marble_01", marble_dark: "granite_tile",
           tile: "floor_tiles_06", palace: "diagonal_parquet", candy: "brick_floor", mirror: "marble_01", wallpaper: "diagonal_parquet", grass: "forest_ground_06" },
  wall: { stone: "castle_brick_07", wood: "brown_planks_05", wallpaper: "decrepit_wallpaper", marble: "marble_01", marble_dark: "medieval_blocks_02",
          palace: "beige_wall_001", tile: "clay_plaster", candy: "damaged_plaster", mirror: "castle_wall_slates" },
};
