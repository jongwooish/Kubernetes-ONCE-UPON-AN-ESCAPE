// 게임 중 화면: 타이머, 인벤토리, 조사 창, 자물쇠, 힌트폰, 보스전, 알림
import { t } from "./i18n.js";
import { sfx } from "./sfx.js";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// 단서 짝 기호: 같은 힌트 코드(단서와 자물쇠)는 같은 기호·색으로 표시된다
const SYMS = ["✦", "☾", "❀", "♜", "✧", "♛", "☀", "❖", "✿", "♞"], COLS = ["#ffd27a", "#9fd0ff", "#ff9fc0", "#b8f0a0", "#d8b0ff", "#ffb070", "#a0f0e8", "#f0f0a0"];
export function clueSym(code) {
  if (!code) return "";
  let h = 0; for (const c of code) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return `<span class="csym" style="color:${COLS[h % COLS.length]};border-color:${COLS[h % COLS.length]}">${SYMS[h % SYMS.length]} ${code}</span>`;
}

/** 물건 3D 뷰어: 드래그로 돌려 보며, 뒷면까지 돌리면 숨은 글씨가 드러난다 */
export function mountViewer(canvas, src, onBack) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(canvas.clientWidth, canvas.clientHeight, false);
  r.toneMapping = THREE.ACESFilmicToneMapping;
  const sc = new THREE.Scene(); sc.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xfff0d8, 2.4); key.position.set(1, 2, 2); sc.add(key);
  const obj = src.clone(true); obj.position.set(0, 0, 0); obj.rotation.set(0, 0, 0); obj.scale.setScalar(1);
  obj.traverse((m) => { if (m.isLight) m.visible = false; if (m.isMesh && m.geometry?.type === "SphereGeometry" && m.material?.isMeshBasicMaterial && m.scale.x < 1.01 && m.geometry.parameters.radius < 0.04) m.visible = false; });
  const bb = new THREE.Box3().setFromObject(obj), size = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
  const pivotG = new THREE.Group(); obj.position.sub(c); pivotG.add(obj); sc.add(pivotG);
  const cam = new THREE.PerspectiveCamera(35, canvas.clientWidth / canvas.clientHeight, 0.01, 50);
  cam.position.set(0, 0, Math.max(size.x, size.y, size.z) * 2.4 + 0.1);
  let rx = 0.3, ry = 0.5, drag = null, alive = true, spun = 0, told = false;
  canvas.onpointerdown = (e) => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointerup = () => (drag = null);
  canvas.onpointermove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY];
    ry += dx * 0.012; rx = Math.max(-1.5, Math.min(1.5, rx + dy * 0.012)); spun += Math.abs(dx) + Math.abs(dy);
    if (!told && (spun > 420 || Math.abs(rx) > 1.1)) { told = true; onBack?.(); }
  };
  const loop = () => { if (!alive) return; pivotG.rotation.set(rx, ry, 0); r.render(sc, cam); requestAnimationFrame(loop); };
  loop();
  return { dispose() { alive = false; r.dispose(); } };
}

const $ = (id) => document.getElementById(id);
export const hud = { holding: null, combineFrom: null, items: {}, onSlot: () => {}, modalOpen: false };

export function toast(msg, ms = 2800) {
  if (!msg) return;
  const el = $("toast"); el.textContent = msg; el.classList.remove("hidden");
  el.style.animation = "none"; void el.offsetWidth; el.style.animation = "";
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.add("hidden"), ms);
}

export function fmt(sec) { sec = Math.max(0, sec | 0); return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`; }

export function setTimer(sec, limit) {
  const el = $("timer"); el.querySelector("b").textContent = fmt(sec);
  el.classList.toggle("warn", sec <= Math.min(300, limit * 0.15));
}

export function setHints(used, quota) { $("hint-count").textContent = "📞 " + t("hints_left", { u: quota - used, q: quota }); }

let lastInv = [];
export function renderInventory(inv) {
  const box = $("inventory"); box.innerHTML = "";
  const fresh = inv.filter((x) => !lastInv.includes(x)); lastInv = [...inv];
  if (hud.holding && !inv.includes(hud.holding)) hud.holding = null;
  inv.forEach((id, i) => {
    const it = hud.items[id] || { icon: "❔", name: id, desc: "" };
    const s = document.createElement("div");
    s.className = "slot" + (hud.holding === id ? " sel" : "") + (fresh.includes(id) ? " new" : ""); s.dataset.id = id;
    s.innerHTML = `<span class="num">${i + 1}</span>${it.icon}<div class="tip"><b>${it.name}</b>${it.desc}</div>`;
    s.onclick = (e) => { e.stopPropagation(); hud.onSlot(id); };
    box.appendChild(s);
  });
  renderHolding();
}

export function renderHolding() {
  const el = $("holding");
  if (hud.holding) { el.textContent = t("holding", { item: hud.items[hud.holding]?.name || hud.holding }); el.classList.remove("hidden"); }
  else el.classList.add("hidden");
  const inv = [...$("inventory").children];
  inv.forEach((el) => el.classList.toggle("sel", !!hud.holding && el.dataset.id === hud.holding));
}

// ---------------------------------------------------------------- 모달 공통
export function openModal(html, { onClose } = {}) {
  if (hud._key) window.removeEventListener("keydown", hud._key, true);   // 이전 창의 Esc 처리기 정리
  hud._lockToken = (hud._lockToken || 0) + 1;                           // 이전 자물쇠 키보드 처리기 무효화
  hud.modalOpen = true;
  const box = $("modal-box"); box.innerHTML = html;
  $("modal").classList.remove("hidden");
  const close = () => { closeModal(); onClose?.(); };
  box.querySelectorAll("[data-close]").forEach((b) => (b.onclick = close));
  const key = (e) => { if (e.key === "Escape" && !$("modal").classList.contains("hidden")) { e.preventDefault(); e.stopPropagation(); close(); } };
  window.addEventListener("keydown", key, true);
  hud._key = key; hud._onClose = onClose;
  return box;
}
export function closeModal() {
  hud.modalOpen = false;
  $("modal").classList.add("hidden");
  if (hud._key) window.removeEventListener("keydown", hud._key, true);
  clearInterval(hud._bossTimer);
}

// ---------------------------------------------------------------- 조사
export function inspectModal(r, { onTake, onLock, onRotate, onClose }) {
  const box = openModal(`
    <div class="m-title">${r.name || ""}</div>
    <div class="m-text">${r.text || ""}</div>
    ${r.uv_text ? `<div class="m-uv">${t("uv_reveal")}: ${r.uv_text}</div>` : ""}
    ${r.viewer ? `<div class="viewer"><canvas id="vw"></canvas><small>↻ ${t("rotate_hint")}</small><div id="vback" class="m-uv hidden"></div></div>` : ""}
    ${r.hint_code ? `<div class="m-tag">${clueSym(r.hint_code)} 📞 ${t("hint_code_tag", { c: r.hint_code })}</div>` : ""}
    <div class="m-actions">
      ${r.can_take ? `<button class="btn primary" id="m-take">${t("take")}</button>` : ""}
      ${r.lock ? `<button class="btn primary" id="m-lock">🔒 ${t("open_lock")}</button>` : ""}
      ${r.toggle ? `<button class="btn" id="m-rot">↻ ${t("rotate")}</button>` : ""}
      <button class="btn" data-close>${t("close")}</button>
    </div>`, { onClose });
  box.querySelector("#m-take")?.addEventListener("click", onTake);
  box.querySelector("#m-lock")?.addEventListener("click", () => onLock(r.lock));
  box.querySelector("#m-rot")?.addEventListener("click", onRotate);
}

// ---------------------------------------------------------------- 자물쇠
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export function lockModal(name, lock, { onTry, onClose, code }) {
  const n = lock.length || 4;
  let vals = Array(n).fill(0), seq = [];
  const isDir = lock.type === "direction", isLet = lock.type === "letters";
  const title = t(isDir ? "lock_direction" : isLet ? "lock_letters" : "lock_digits");
  const box = openModal(`
    <div class="padlock" id="pl"><div class="shackle"></div><div class="lbody"><i></i></div></div>
    <div class="m-title" style="text-align:center">${name} ${code ? clueSym(code) : ""}</div><div class="m-text" style="font-size:16px;color:var(--dim);text-align:center">${title}${lock.stages > 1 ? ` · <b style="color:var(--gold)">${t("stage_n", { i: lock.stage + 1, n: lock.stages })}</b>` : ""}</div>
    <div class="lock-wrap" id="lk">
      ${isDir ? `<div class="dir-seq" id="seq">${"·".repeat(n)}</div>
        <div class="dpad"><span></span><button data-d="U">↑</button><span></span><button data-d="L">←</button><button id="clr" style="font-size:13px">${t("lock_clear")}</button><button data-d="R">→</button><span></span><button data-d="D">↓</button><span></span></div>`
      : `<div class="dials">${vals.map((_, i) => `<div class="dial"><button data-i="${i}" data-s="1">▲</button><div class="val" id="v${i}">${isLet ? "A" : 0}</div><button data-i="${i}" data-s="-1">▼</button></div>`).join("")}</div>`}
    </div>
    <div class="m-actions"><button class="btn primary" id="try">${t("open_lock")}</button><button class="btn" data-close>${t("close")}</button></div>`, { onClose });
  const ARROW = { U: "↑", D: "↓", L: "←", R: "→" };
  const draw = () => {
    if (isDir) box.querySelector("#seq").textContent = seq.map((d) => ARROW[d]).join(" ") + " " + "·".repeat(n - seq.length);
    else vals.forEach((v, i) => (box.querySelector("#v" + i).textContent = isLet ? ALPHA[v] : v));
  };
  const mod = isLet ? 26 : 10;
  box.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { const i = +b.dataset.i; vals[i] = (vals[i] + +b.dataset.s + mod) % mod; sfx.dial(); draw(); }));
  box.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { if (seq.length < n) { seq.push(b.dataset.d); sfx.dial(); draw(); } }));
  box.querySelector("#clr")?.addEventListener("click", () => { seq = []; draw(); });
  // 키보드 입력도 지원
  let cursor = 0;
  const myToken = hud._lockToken;
  const kh = (e) => {
    if ($("modal").classList.contains("hidden") || myToken !== hud._lockToken) return window.removeEventListener("keydown", kh, true);
    const k = e.key;
    if (isDir) { const m = { ArrowUp: "U", ArrowDown: "D", ArrowLeft: "L", ArrowRight: "R" }[k]; if (m && seq.length < n) { seq.push(m); sfx.dial(); draw(); e.preventDefault(); } if (k === "Backspace") { seq.pop(); draw(); } }
    else if (isLet && /^[a-zA-Z]$/.test(k)) { vals[cursor] = ALPHA.indexOf(k.toUpperCase()); cursor = (cursor + 1) % n; sfx.dial(); draw(); }
    else if (!isLet && /^[0-9]$/.test(k)) { vals[cursor] = +k; cursor = (cursor + 1) % n; sfx.dial(); draw(); }
    if (k === "Enter") { e.preventDefault(); attempt(); }
  };
  window.addEventListener("keydown", kh, true);
  const attempt = async () => {
    const code = isDir ? seq.join("") : vals.map((v) => (isLet ? ALPHA[v] : v)).join("");
    const ok = await onTry(code);
    if (ok) { box.querySelector("#pl").classList.add("open"); box.querySelector("#lk").classList.add("solved"); return; }
    { const w = box.querySelector("#lk"); w.classList.remove("shake"); void w.offsetWidth; w.classList.add("shake"); if (isDir) { seq = []; draw(); } }
  };
  box.querySelector("#try").onclick = attempt;
}

// ---------------------------------------------------------------- 힌트폰
export function hintModal({ quotaText, consumables, onCode, onConsume, onClose }) {
  const box = openModal(`
    <div class="m-title">📞 ${t("hint_phone")}</div>
    <div class="m-text" style="font-size:16px;color:var(--dim)">${t("hint_enter")} · ${quotaText}</div>
    <div style="display:flex;gap:10px;margin-top:14px;align-items:center"><input class="hint-in" id="hc" maxlength="4" placeholder="A1"><button class="btn primary" id="send">${t("hint_send")}</button></div>
    <div id="hres"></div>
    <div class="m-actions">
      <button class="btn small" id="c-ht" ${consumables.hint_ticket ? "" : "disabled"}>${t("use_hint_ticket", { n: consumables.hint_ticket || 0 })}</button>
      <button class="btn small" id="c-hg" ${consumables.hourglass ? "" : "disabled"}>${t("use_hourglass", { n: consumables.hourglass || 0 })}</button>
      <button class="btn" data-close>${t("close")}</button></div>`, { onClose });
  const inp = box.querySelector("#hc"); setTimeout(() => inp.focus(), 30);
  const send = async () => { const r = await onCode(inp.value.trim()); box.querySelector("#hres").innerHTML = r ? `<div class="hint-box">${r}</div>` : ""; };
  box.querySelector("#send").onclick = send;
  inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") send(); if (e.key === "Escape") { closeModal(); onClose?.(); } });
  box.querySelector("#c-ht").onclick = () => onConsume("hint_ticket");
  box.querySelector("#c-hg").onclick = () => onConsume("hourglass");
}

// ---------------------------------------------------------------- 보스전
const SYM = { moon: "🌙", star: "⭐", rose: "🌹", crown: "👑" };
export function bossModal(boss, { onAnswer, onTimeout }) {
  const render = (b) => {
    const box = $("modal-box");
    box.innerHTML = `
      <div class="m-title" style="color:#c77dff">🔮 ${t("boss_title")} <span style="font-size:16px;color:var(--dim)">${t("boss_phase", { p: b.phase + 1, t: b.phases })}</span></div>
      <div class="boss-syms">${b.symbols.map((s) => SYM[s] || s).join("")}</div>
      <div class="boss-bar"><i id="bb" style="width:100%"></i></div>
      <div class="m-text" style="font-size:16px;color:var(--dim);text-align:center">${t("boss_input")}</div>
      <div style="display:flex;gap:10px;justify-content:center;margin-top:12px"><input class="hint-in" id="ba" maxlength="${b.symbols.length}" inputmode="numeric"><button class="btn primary" id="bs">⚔</button></div>`;
    const inp = box.querySelector("#ba"); setTimeout(() => inp.focus(), 30);
    const go = () => onAnswer(inp.value.trim());
    box.querySelector("#bs").onclick = go;
    inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") go(); });
    let left = b.seconds_left; const total = Math.max(1, b.seconds_left);
    clearInterval(hud._bossTimer);
    hud._bossTimer = setInterval(() => {
      left -= 0.25; const bar = box.querySelector("#bb"); if (bar) bar.style.width = `${Math.max(0, left / total * 100)}%`;
      if (left <= 0) { clearInterval(hud._bossTimer); onTimeout(); }
    }, 250);
  };
  hud.modalOpen = true;
  $("modal").classList.remove("hidden");
  render(boss);
  return { update: render };
}
