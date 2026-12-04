// 3D 세계: 테마 데이터로 방을 짓고, 1인칭 이동·충돌·조사·연출을 담당
import * as THREE from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { OutlinePass } from "three/addons/postprocessing/OutlinePass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { surface, skyTexture } from "./materials.js";
import { buildProp } from "./props.js";
import { attachModel, pbr, hdri, PBR_FOR, setAniso } from "./assets.js";
import { buildAvatar } from "./avatar.js";

const EYE = 1.62;
const LANTERN = { lantern_gold: 0xffc34d, lantern_rose: 0xff8fb5, lantern_mint: 0x8fffd5, lantern_moon: 0xa9c8ff };
const DOOR_H = { door: 2.6, grand_door: 3.5 };
const SNAP_KINDS = new Set(["note", "book", "pickup", "jewel_box", "music_box"]);
const isChildOf = (o, g) => { while (o) { if (o === g) return true; o = o.parent; } return false; };

export class World {
  constructor(container, quality = "high") {
    this.mode = "menu";
    this.keys = {};
    this.vel = new THREE.Vector3();
    this.h = { interact: () => {}, lock: () => {}, unlock: () => {}, prompt: () => "" };
    this.props = {};
    this.clock = new THREE.Clock();
    this.state = null;
    this.perks = [];

    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" }));
    r.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    r.setSize(window.innerWidth, window.innerHeight);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    setAniso(r.capabilities.getMaxAnisotropy());
    container.appendChild(r.domElement);
    this.quality = quality;

    this.scene = new THREE.Scene();
    this.pmrem = new THREE.PMREMGenerator(r);
    this.defaultEnv = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.defaultEnv;
    this.scene.environmentIntensity = 0.18;
    this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.05, 80);
    this.scene.add(this.camera);
    // 순수 1인칭: 손은 그리지 않고, 랜턴 불빛만 머리 위 약간 뒤에서 비춘다 (눈부심 방지)
    this.lanternSocket = new THREE.Group(); this.lanternSocket.position.set(0.1, 0.25, 0.35);
    this.camera.add(this.lanternSocket);
    this.lantern = new THREE.PointLight(0xffe2b8, 1.6, 8, 1.8);
    this.lantern.castShadow = quality === "high";
    this.lantern.shadow.mapSize.set(512, 512); this.lantern.shadow.bias = -0.004; this.lantern.shadow.radius = 4;
    this.lanternSocket.add(this.lantern);
    this.fx = [];          // 반짝임 파티클
    this.shakeT = 0;
    this.baseFov = 70;

    this.controls = new PointerLockControls(this.camera, r.domElement);
    this.controls.addEventListener("lock", () => this.h.lock());
    this.controls.addEventListener("unlock", () => this.h.unlock());

    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    if (quality === "high") {
      // 모서리·틈의 그늘 (앰비언트 오클루전) — 실사 느낌의 핵심
      const ao = new GTAOPass(this.scene, this.camera, innerWidth, innerHeight);
      ao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.4, thickness: 1, scale: 1.2 });
      ao.blendIntensity = 0.9;
      this.composer.addPass(ao);
    }
    // 조준한 물건의 은은한 금빛 윤곽선 — 조사할 수 있는 것과 장식을 구분해 준다
    if (quality !== "low") {
      const op = (this.outline = new OutlinePass(new THREE.Vector2(innerWidth, innerHeight), this.scene, this.camera));
      op.edgeStrength = 2.6; op.edgeGlow = 0.6; op.edgeThickness = 1.4; op.pulsePeriod = 2.4;
      op.visibleEdgeColor.set(0xffd98a); op.hiddenEdgeColor.set(0x5a4420);
      this.composer.addPass(op);
    }
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.45, 0.6, 0.6));
    this.composer.addPass(new OutputPass());
    if (quality !== "low") this.composer.addPass(new SMAAPass(innerWidth * r.getPixelRatio(), innerHeight * r.getPixelRatio()));

    this.ray = new THREE.Raycaster(); this.ray.far = 2.8;
    addEventListener("resize", () => { this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix(); r.setSize(innerWidth, innerHeight); this.composer.setSize(innerWidth, innerHeight); });
    addEventListener("keydown", (e) => { this.keys[e.code] = true; if (e.code === "KeyE" && this.mode === "play" && this.controls.isLocked) this.interact(); });
    addEventListener("keyup", (e) => { this.keys[e.code] = false; });
    r.domElement.addEventListener("mousedown", (e) => { if (this.mode === "play" && this.controls.isLocked && e.button === 0) this.interact(); });
    r.setAnimationLoop(() => this.tick());
  }

  on(name, fn) { this.h[name] = fn; }

  // ---------------------------------------------------------------- 짓기
  load(theme, { perks = [], lantern = null, look = null } = {}) {
    if (this.root) this.scene.remove(this.root);
    this.loadToken = (this.loadToken || 0) + 1; const token = this.loadToken;

    this.theme = theme; this.perks = perks; this.props = {}; this.state = null;
    const root = (this.root = new THREE.Group());
    const pal = theme.palette;
    this.scene.background = new THREE.Color(pal.fog);
    this.scene.fog = new THREE.FogExp2(pal.fog, pal.horror ? 0.07 : 0.03);
    root.add(new THREE.HemisphereLight(pal.ambient, 0x0a0606, pal.horror ? 0.35 : 0.55));
    this.scene.environment = this.defaultEnv; this.scene.environmentIntensity = 0.18;
    if (pal.hdri) hdri(pal.hdri, this.pmrem).then((env) => { if (env && token === this.loadToken) { this.scene.environment = env; this.scene.environmentIntensity = pal.env ?? (pal.horror ? 0.12 : 0.3); } });
    const floorMat = (rm, rep) => pbr(rm.pbr_floor || PBR_FOR.floor[rm.floor], rep) || surface(rm.floor, rep);
    this.lantern.color.set(LANTERN[lantern || look?.lantern] || 0xffe2b8);
    this.fx = []; this.focusTo = null; this.peers = {}; this.camera.fov = this.baseFov; this.camera.updateProjectionMatrix();
    this.dusts = [];
    this.lantern.intensity = pal.horror ? 3.2 : 2.2;
    let budget = 0;
    const ctx = { sky: skyTexture(pal.sky), lightBudget: () => budget++ < 5 };
    this.flicker = [];

    // 방: 바닥·천장·벽(문 구멍 포함)·조명
    this.walk = [];
    for (const rm of theme.rooms) {
      const [ox, oz] = rm.origin, [w, d] = rm.size, h = rm.h;
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat(rm, [w / 2, d / 2]));
      floor.rotation.x = -Math.PI / 2; floor.position.set(ox, 0, oz); floor.receiveShadow = true; root.add(floor);
      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), pbr(rm.pbr_ceil || "dark_wooden_planks", [w / 2, d / 2], { color: 0x8a7a6a }) || new THREE.MeshStandardMaterial({ color: 0x1a1210, roughness: 1 }));
      ceil.rotation.x = Math.PI / 2; ceil.position.set(ox, h, oz); ceil.receiveShadow = true; root.add(ceil);
      const wallId = rm.pbr_wall || PBR_FOR.wall[rm.wall];
      const sides = { n: [ox, oz - d / 2, w, 0], s: [ox, oz + d / 2, w, Math.PI], w: [ox - w / 2, oz, d, Math.PI / 2], e: [ox + w / 2, oz, d, -Math.PI / 2] };
      for (const [side, [cx, cz, len, ry]] of Object.entries(sides)) {
        const gaps = (rm.doors || []).filter((g) => g.wall === side).map((g) => {
          const kind = theme.objects.find((o) => o.id === g.obj)?.kind;
          return { a: g.offset - g.width / 2, b: g.offset + g.width / 2, top: DOOR_H[kind] || 2.6 };
        }).sort((x, y) => x.a - y.a);
        let cur = -len / 2;
        const seg = (a, b, y0, y1) => {
          if (b - a < 0.01 || y1 - y0 < 0.01) return;
          const rep = [(b - a) / 2.2, (y1 - y0) / 2.2];
          let m = pbr(wallId, rep);
          if (!m) { const wm = surface(rm.wall, [1, 1]); m = wm.clone(); m.map = wm.map.clone(); m.map.needsUpdate = true; m.map.repeat.set((b - a) / 2.6, (y1 - y0) / 2.6); }
          const p = new THREE.Mesh(new THREE.PlaneGeometry(b - a, y1 - y0), m);
          p.receiveShadow = true;
          const mid = (a + b) / 2;
          const dx = side === "n" || side === "s" ? (side === "n" ? mid : -mid) : 0;
          const dz = side === "w" || side === "e" ? (side === "w" ? -mid : mid) : 0;
          p.position.set(cx + dx, (y0 + y1) / 2, cz + dz); p.rotation.y = ry; root.add(p);
        };
        for (const g of gaps) { seg(cur, g.a, 0, h); seg(g.a, g.b, g.top, h); cur = g.b; }
        seg(cur, len / 2, 0, h);
      }
      const L = new THREE.PointLight(rm.light || pal.light, rm.light_power ?? Math.min(14, w * d * 0.18), Math.max(w, d) * 1.4, 2);
      L.position.set(ox, h - 0.5, oz); root.add(L);
      if (this.quality === "high" && !rm.no_shadow) { L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.003; L.shadow.radius = 5; }
      // 걸레받이 몰딩 (벽과 바닥 경계)
      const trim = pbr("dark_wooden_planks", [4, 0.1]) || new THREE.MeshStandardMaterial({ color: 0x2a1a10 });
      for (const [tx, tz, tw, td] of [[ox, oz - d / 2 + 0.03, w, 0.06], [ox, oz + d / 2 - 0.03, w, 0.06], [ox - w / 2 + 0.03, oz, 0.06, d], [ox + w / 2 - 0.03, oz, 0.06, d]]) {
        const t = new THREE.Mesh(new THREE.BoxGeometry(tw, 0.16, td), trim); t.position.set(tx, 0.08, tz); t.receiveShadow = true; root.add(t);
      }
      this.dust(root, ox, oz, w, d, h);
      if (pal.horror) this.flicker.push({ light: L, base: L.intensity });
      this.walk.push({ x0: ox - w / 2 + 0.35, x1: ox + w / 2 - 0.35, z0: oz - d / 2 + 0.35, z1: oz + d / 2 - 0.35 });
    }
    // 문 통로
    this.passages = [];
    for (const rm of theme.rooms) for (const g of rm.doors || []) {
      const [ox, oz] = rm.origin, [w, d] = rm.size;
      const hw = g.width / 2 - 0.2;
      if (g.wall === "n" || g.wall === "s") { const z = g.wall === "n" ? oz - d / 2 : oz + d / 2; this.passages.push({ obj: g.obj, x0: ox + g.offset - hw, x1: ox + g.offset + hw, z0: z - 0.9, z1: z + 0.9 }); }
      else { const x = g.wall === "w" ? ox - w / 2 : ox + w / 2; this.passages.push({ obj: g.obj, x0: x - 0.9, x1: x + 0.9, z0: oz + g.offset - hw, z1: oz + g.offset + hw }); }
    }

    // 소품
    const waits = [], snapList = [];
    for (const o of theme.objects) {
      const p = buildProp(o, ctx);
      p.o = o; p.k = 0; p.target = 0; p.rk = o.hidden ? 0 : 1;
      p.group.traverse((m) => {
        if (m.isPointLight && m.userData.flicker) this.flicker.push({ light: m, base: m.intensity });
        if (m.isMesh && !m.material?.transparent) { m.castShadow = true; m.receiveShadow = true; }
      });
      // 실사 모델이 지정된 소품: 받아 둔 모델이 있으면 절차적 모양을 숨기고 교체
      if (o.model) {
        const keep = [...p.group.children];
        waits.push(attachModel(p.group, o.model, { fit: o.fit, rot: o.model_rot || 0 }).then((ok) => {
          if (ok && o.model_replace !== false) keep.forEach((c) => { if (!c.isLight && c !== p.sparkle) c.visible = false; });
        }));
      }
      if (SNAP_KINDS.has(o.kind) && o.pos[1] > 0.3 && o.pos[1] < 1.3) snapList.push(p.group);
      if (!o.deco) p.group.userData.oid = o.id;
      if (!o.hidden) root.add(p.group);
      this.props[o.id] = p;
      if (!o.deco) {
        const sp = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 0.9 }));
        const bb = new THREE.Box3().setFromObject(p.group);
        sp.position.set(0, Math.max(0.2, bb.max.y - p.group.position.y) + 0.12, 0);
        sp.visible = false; p.group.add(sp); p.sparkle = sp;
      }
    }
    // 장식용 실사 소품 (조사 불가, 충돌만)
    this.decor = [];
    for (const d of theme.decor || []) {
      const g = new THREE.Group();
      g.position.set(d.pos[0], d.pos[1] || 0, d.pos[2]); g.rotation.y = THREE.MathUtils.degToRad(d.rot || 0);
      root.add(g);
      waits.push(attachModel(g, d.model, { fit: d.fit }));
      if ((d.pos[1] || 0) > 0.3 && (d.pos[1] || 0) < 1.3) snapList.push(g);
      if (d.radius) this.decor.push({ x: d.pos[0], z: d.pos[2], r: d.radius });
    }
    this.scene.add(root);
    this.respawn();
    // 모델이 모두 들어온 뒤, 탁자 위 물건들을 표면에 맞춰 내려놓는다
    Promise.all(waits).then(() => { if (token !== this.loadToken) return; root.updateMatrixWorld(true); for (const g of snapList) this.snap(g, g); });
    setTimeout(() => { if (token === this.loadToken) { root.updateMatrixWorld(true); for (const g of snapList) this.snap(g, g); } }, 50);
  }

  // 공중에 떠다니는 먼지 (빛에 비쳐 보이는 입자)
  dust(root, ox, oz, w, d, h) {
    const n = Math.round(w * d * 6), pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = ox + (Math.random() - 0.5) * w; pos[i * 3 + 1] = Math.random() * h; pos[i * 3 + 2] = oz + (Math.random() - 0.5) * d; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffe9c4, size: 0.012, transparent: true, opacity: 0.55, depthWrite: false }));
    pts.userData.dust = { h, base: pos.slice() };
    root.add(pts); (this.dusts ||= []).push(pts);
  }

  // 구역 이동 (계단·사다리·비밀 통로): 화면을 어둡게 한 뒤 순간 이동
  goto(g) {
    return new Promise((res) => {
      const fade = document.getElementById("fade");
      fade.classList.add("on");
      setTimeout(() => {
        const [fx, fz] = this.nearestFree(g.pos[0], g.pos[1]);   // 도착 지점이 막혀 있으면 가장 가까운 빈자리로
        this.camera.position.set(fx, EYE, fz);
        this.camera.rotation.set(0, THREE.MathUtils.degToRad(g.yaw || 0), 0, "YXZ");
        this.vel.set(0, 0, 0);
        this.hover = null; this.setPrompt(null); if (this.outline) this.outline.selectedObjects = [];
        setTimeout(() => { fade.classList.remove("on"); res(); }, 350);
      }, 700);
    });
  }

  reach() {}

  // 협동: 다른 플레이어를 캐릭터로 그리고 이름표를 띄운다
  setPeers(players) {
    this.peers ||= {};
    for (const [pid, p] of Object.entries(players)) {
      let peer = this.peers[pid];
      if (!peer) {
        const g = buildAvatar(p.look || {}); g.scale.setScalar(0.95);
        const cv = document.createElement("canvas"); cv.width = 256; cv.height = 64;
        const c2 = cv.getContext("2d"); c2.font = "bold 30px sans-serif"; c2.textAlign = "center"; c2.fillStyle = "rgba(10,6,12,.7)"; c2.fillRect(0, 8, 256, 48);
        c2.fillStyle = "#ffd98a"; c2.fillText(p.name || "?", 128, 44);
        const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false }));
        tag.scale.set(0.8, 0.2, 1); tag.position.y = 2.15; g.add(tag);
        g.traverse((m) => { if (m.isMesh) m.userData.noSnap = true; });
        this.root.add(g); peer = this.peers[pid] = { g, x: p.x, z: p.z, yaw: p.yaw };
        g.position.set(p.x, 0, p.z);
      }
      Object.assign(peer, { tx: p.x, tz: p.z, tyaw: p.yaw, seen: performance.now() });
    }
    for (const [pid, peer] of Object.entries(this.peers)) {
      if (!players[pid]) { this.root?.remove(peer.g); delete this.peers[pid]; }
    }
  }
  clearPeers() { for (const p of Object.values(this.peers || {})) this.root?.remove(p.g); this.peers = {}; }

  // ---------------------------------------------------------------- 연출
  // 탁자 위 물건을 아래 표면에 정확히 내려놓기 (떠 보이는 문제 방지)
  snap(group, skip) {
    const from = group.position.clone(); from.y += 0.6;
    const ray = new THREE.Raycaster(from, new THREE.Vector3(0, -1, 0), 0, 1.6);
    const hits = ray.intersectObjects(this.root.children, true).filter((h) => h.object.isMesh && h.object.visible && !isChildOf(h.object, skip) && !h.object.userData.noSnap);
    if (hits.length) group.position.y = hits[0].point.y;
  }

  // 반짝이는 가루가 터지는 효과 (자물쇠·발견)
  burst(oid, color = 0xffd27a) {
    const p = this.props[oid]; if (!p || !p.group.parent) return;
    const bb = new THREE.Box3().setFromObject(p.group), c = bb.getCenter(new THREE.Vector3());
    const n = 60, pos = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) { pos.set([c.x, c.y, c.z], i * 3); vel.push(new THREE.Vector3((Math.random() - 0.5) * 2, Math.random() * 1.8, (Math.random() - 0.5) * 2)); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.04, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.userData.noSnap = true;
    this.root.add(pts); this.fx.push({ pts, vel, t: 0 });
  }

  shake(power = 0.6) { this.shakeT = power; }

  // 방 조명 연출: flicker(깜빡임) / dim(어두워짐) / flash(번쩍)
  lightFx(kind) {
    const lights = []; this.root.traverse((o) => { if (o.isPointLight || o.isHemisphereLight) lights.push(o); });
    const base = lights.map((l) => l.intensity);
    const set = (k) => lights.forEach((l, i) => (l.intensity = base[i] * k));
    if (kind === "flash") { set(4); setTimeout(() => set(0.2), 90); setTimeout(() => set(3), 180); setTimeout(() => set(1), 320); }
    if (kind === "flicker") { let n = 0; const iv = setInterval(() => { set(Math.random() < 0.5 ? 0.15 : 1); if (++n > 14) { clearInterval(iv); set(1); } }, 90); }
    if (kind === "dim") { set(0.35); setTimeout(() => set(1), 4000); }
  }

  // 조사할 때 카메라가 물건 쪽으로 살짝 다가가며 확대
  focus(oid) {
    const p = this.props[oid]; if (!p) return;
    const c = new THREE.Box3().setFromObject(p.group).getCenter(new THREE.Vector3());
    const d = c.sub(this.camera.position);
    this.focusTo = { yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)), fov: 52 };
  }
  unfocus() { this.focusTo = { fov: this.baseFov }; }

  respawn() {
    const s = this.theme.spawn;
    const [fx, fz] = this.nearestFree(s.pos[0], s.pos[1]);
    this.camera.position.set(fx, EYE, fz);
    this.camera.rotation.set(0, s.yaw, 0, "YXZ");
    this.vel.set(0, 0, 0);
  }

  // ---------------------------------------------------------------- 상태 반영
  applyState(st) {
    this.state = st;
    const opened = new Set([...(st.opened || []), ...(st.animated || [])]);
    for (const [id, p] of Object.entries(this.props)) {
      p.target = opened.has(id) ? 1 : 0;
      const hidden = p.o.hidden && !st.revealed.includes(id);
      const taken = st.taken.includes(id);
      const shouldShow = !hidden && !taken;
      if (shouldShow && !p.group.parent) { this.root.add(p.group); p.rk = p.revealAnim ? 0 : 1; }
      if (!shouldShow && p.group.parent && !p.fly) {
        if (taken) { p.fly = { t: 0, from: p.group.position.clone(), s: p.group.scale.x }; this.burst(id, 0xfff0c0); }
        else this.root.remove(p.group);
      }
      if (p.toggle && st.toggles && id in st.toggles) p.toggle(st.toggles[id]);
      if (p.stage) p.stage((st.animated || []).filter((a) => a.startsWith(id + "#")).length);
      if (p.flag) p.flag((st.flags || []).length > 0);
    }
    this.perks = st.perks || this.perks;
  }

  // ---------------------------------------------------------------- 조작
  setMode(m) { this.mode = m; if (m !== "play" && this.controls.isLocked) this.controls.unlock(); this.setPrompt(null); }
  lock() { this.controls.pointerSpeed = this.sens || 1; try { this.controls.lock(); } catch { /* 사용자 제스처 필요 */ } }
  unlock() { if (this.controls.isLocked) this.controls.unlock(); }
  setPrompt(text) { const p = document.getElementById("prompt"); if (text) { p.textContent = text; p.classList.remove("hidden"); } else p.classList.add("hidden"); }

  interact() { if (this.hover) { this.reach(); this.h.interact(this.hover); } }

  interactables() { return Object.values(this.props).filter((p) => !p.o.deco && p.group.parent).map((p) => p.group); }

  updateHover() {
    this.ray.setFromCamera(new THREE.Vector2(0, 0), this.camera);
    const hits = this.ray.intersectObjects(this.interactables(), true);
    let id = null;
    for (const h of hits) {
      // 숨겨진 메시(실사 모델로 교체된 절차적 모양 등)는 조준 판정에서 제외
      let o = h.object, shown = true;
      while (o && !o.userData.oid) { if (!o.visible) shown = false; o = o.parent; }
      if (o && shown && h.object.visible) { id = o.userData.oid; break; }
    }
    if (id !== this.hover) {
      this.hover = id; this.setPrompt(id ? this.h.prompt(id) : null);
      if (this.outline) this.outline.selectedObjects = id && this.props[id] ? [this.props[id].group] : [];
    }
  }

  // 지금 서 있는 곳을 막고 있는 가구 (순간이동 직후 겹쳤을 때 빠져나갈 수 있게 무시)
  overlapping(x, z) {
    const out = new Set();
    for (const c of this.decor || []) { const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < c.r * c.r) out.add(c); }
    for (const p of Object.values(this.props)) {
      if (!p.radius || !p.group.parent) continue;
      const dx = x - p.group.position.x, dz = z - p.group.position.z;
      if (dx * dx + dz * dz < p.radius * p.radius) out.add(p);
    }
    return out;
  }

  // 가장 가까운 빈자리 찾기 (나선형으로 0.1m 씩 넓혀 가며)
  nearestFree(x, z) {
    if (this.walkable(x, z)) return [x, z];
    for (let r = 0.1; r <= 2.5; r += 0.1) {
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 12) {
        const nx = x + Math.cos(a) * r, nz = z + Math.sin(a) * r;
        if (this.walkable(nx, nz)) return [nx, nz];
      }
    }
    return [x, z];
  }

  walkable(x, z, ignore = null) {
    const opened = new Set(this.state?.opened || []);
    const inRect = (r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1;
    if (!this.walk.some(inRect) && !this.passages.some((p) => opened.has(p.obj) && inRect(p))) return false;
    for (const c of this.decor || []) { if (ignore?.has(c)) continue; const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < c.r * c.r) return false; }
    for (const p of Object.values(this.props)) {
      if (!p.radius || !p.group.parent || ignore?.has(p)) continue;
      const dx = x - p.group.position.x, dz = z - p.group.position.z;
      if (dx * dx + dz * dz < p.radius * p.radius) return false;
    }
    return true;
  }

  move(dt) {
    const k = this.keys;
    const speed = k.ShiftLeft || k.ShiftRight ? 4.2 : 2.4;
    const f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
    const s = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0);
    const tgt = new THREE.Vector3(s, 0, f);
    if (tgt.lengthSq()) tgt.normalize().multiplyScalar(speed);
    this.vel.lerp(tgt, Math.min(1, dt * 10));
    const p = this.camera.position, before = p.clone();
    this.controls.moveRight(this.vel.x * dt); this.controls.moveForward(this.vel.z * dt);
    const nx = p.x, nz = p.z;
    p.x = before.x; p.z = before.z;
    const stuck = this.overlapping(before.x, before.z);   // 이미 겹쳐 있으면 그 가구는 무시하고 빠져나가게
    const ign = stuck.size ? stuck : null;
    if (this.walkable(nx, before.z, ign)) p.x = nx;
    if (this.walkable(p.x, nz, ign)) p.z = nz;
    this.bob = (this.bob || 0) + dt * this.vel.length() * 3;
    p.y = EYE + Math.sin(this.bob * 2) * 0.022 * Math.min(1, this.vel.length());
  }

  // ---------------------------------------------------------------- 매 프레임
  tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05), t = this.clock.elapsedTime;
    if (this.root) {
      const magnify = this.perks.includes("magnifier");
      const opened = new Set(this.state?.opened || []);
      for (const p of Object.values(this.props)) {
        if (p.anim) { p.k += (p.target - p.k) * Math.min(1, dt * 2.2); p.anim(p.k, t); }
        if (p.revealAnim && p.group.parent && p.rk < 1) { p.rk = Math.min(1, p.rk + dt * 0.8); (p.reveal || p.anim)?.(p.rk, t); }
        if (p.idle && p.group.parent) p.idle(t);
        if (p.sparkle) { p.sparkle.visible = magnify && !opened.has(p.o.id); p.sparkle.material.opacity = 0.4 + Math.sin(t * 4) * 0.4; }
      }
      for (const p of Object.values(this.peers || {})) {
        if (p.tx === undefined) continue;
        const k = Math.min(1, dt * 8);
        p.g.position.x += (p.tx - p.g.position.x) * k; p.g.position.z += (p.tz - p.g.position.z) * k;
        let dy = p.tyaw + Math.PI - p.g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p.g.rotation.y += dy * k;
        p.g.position.y = Math.abs(Math.sin(t * 8)) * 0.02 * Math.min(1, Math.hypot(p.tx - p.g.position.x, p.tz - p.g.position.z) * 10);
      }
      for (const ds of this.dusts || []) {
        if (!ds.parent) continue;
        const a = ds.geometry.attributes.position, b = ds.userData.dust.base, H = ds.userData.dust.h;
        for (let i = 0; i < a.count; i++) { a.array[i * 3] = b[i * 3] + Math.sin(t * 0.21 + i) * 0.15; a.array[i * 3 + 1] = (b[i * 3 + 1] + t * 0.03 + Math.sin(t * 0.4 + i * 1.7) * 0.05) % H; }
        a.needsUpdate = true;
      }
      // 집어 든 물건이 카메라 쪽으로 빨려 들어오는 연출
      for (const p of Object.values(this.props)) {
        if (!p.fly) continue;
        p.fly.t = Math.min(1, p.fly.t + dt * 2.2);
        const k = p.fly.t * p.fly.t, target = this.camera.localToWorld(new THREE.Vector3(0, -0.25, -0.4));
        p.group.position.lerpVectors(p.fly.from, target, k);
        p.group.scale.setScalar(p.fly.s * (1 - k * 0.85));
        p.group.rotation.y += dt * 6;
        if (p.fly.t >= 1) { this.root.remove(p.group); p.fly = null; p.group.scale.setScalar(1); }
      }
      for (const f of this.fx) {
        f.t += dt; const a = f.pts.geometry.attributes.position;
        for (let i = 0; i < f.vel.length; i++) { f.vel[i].y -= dt * 2.2; a.array[i * 3] += f.vel[i].x * dt; a.array[i * 3 + 1] += f.vel[i].y * dt; a.array[i * 3 + 2] += f.vel[i].z * dt; }
        a.needsUpdate = true; f.pts.material.opacity = Math.max(0, 1 - f.t / 1.2);
        if (f.t > 1.2) { this.root.remove(f.pts); f.done = true; }
      }
      this.fx = this.fx.filter((f) => !f.done);
      for (const f of this.flicker) f.light.intensity = f.base * (0.85 + Math.sin(t * 13 + f.base) * 0.08 + (Math.random() < 0.01 ? -0.5 : 0));
      if (this.mode === "play" && this.controls.isLocked) { this.move(dt); this.updateHover(); }
      if (this.focusTo) {
        const f = this.focusTo, k = Math.min(1, dt * 6), cam = this.camera;
        if (f.yaw !== undefined) {
          let dy = f.yaw - cam.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
          cam.rotation.set(cam.rotation.x + (f.pitch - cam.rotation.x) * k, cam.rotation.y + dy * k, 0, "YXZ");
        }
        cam.fov += (f.fov - cam.fov) * k; cam.updateProjectionMatrix();
        if (Math.abs(cam.fov - f.fov) < 0.05 && f.yaw === undefined) this.focusTo = null;
      }
      if (this.shakeT > 0) { this.shakeT = Math.max(0, this.shakeT - dt * 1.8); const a = this.shakeT * 0.02; this.camera.position.x += (Math.random() - 0.5) * a; this.camera.position.y += (Math.random() - 0.5) * a; }
      else if (this.mode === "menu") {
        const s = this.theme.spawn, a = t * 0.07;
        this.camera.position.set(s.pos[0] + Math.sin(a) * 0.6, EYE + 0.15, s.pos[1] + Math.cos(a) * 0.4);
        this.camera.rotation.set(-0.05, s.yaw + Math.sin(a * 0.7) * 0.5, 0, "YXZ");
      }
    }
    this.composer.render();
  }

  // 미니맵 (상점 '테마 지도')
  drawMinimap(canvas, inspected) {
    const g = canvas.getContext("2d"), W = canvas.width;
    const xs = this.theme.rooms.flatMap((r) => [r.origin[0] - r.size[0] / 2, r.origin[0] + r.size[0] / 2]);
    const zs = this.theme.rooms.flatMap((r) => [r.origin[1] - r.size[1] / 2, r.origin[1] + r.size[1] / 2]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const sc = (W - 20) / Math.max(x1 - x0, z1 - z0);
    const P = (x, z) => [10 + (x - x0) * sc, 10 + (z - z0) * sc];
    g.clearRect(0, 0, W, W);
    g.strokeStyle = "#e8c77a"; g.lineWidth = 1.5;
    for (const r of this.theme.rooms) { const [a, b] = P(r.origin[0] - r.size[0] / 2, r.origin[1] - r.size[1] / 2); g.strokeRect(a, b, r.size[0] * sc, r.size[1] * sc); }
    for (const p of Object.values(this.props)) {
      if (p.o.deco || !p.group.parent) continue;
      const [a, b] = P(p.group.position.x, p.group.position.z);
      g.fillStyle = inspected.has(p.o.id) ? "rgba(232,199,122,.35)" : "#ffe08a";
      g.beginPath(); g.arc(a, b, 3, 0, Math.PI * 2); g.fill();
    }
    const [cx, cz] = P(this.camera.position.x, this.camera.position.z);
    const dir = new THREE.Vector3(); this.camera.getWorldDirection(dir);
    g.fillStyle = "#7dffb0"; g.beginPath(); g.moveTo(cx + dir.x * 9, cz + dir.z * 9); g.lineTo(cx - dir.z * 5, cz + dir.x * 5); g.lineTo(cx + dir.z * 5, cz - dir.x * 5); g.fill();
  }
}
