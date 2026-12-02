// 게임 흐름: 언어 → 닉네임 → 타이틀 → 로비 → 예약(방 Pod) → (튜토리얼) → 인트로 → 플레이(구역 이동·대화·일기) → 엔딩 → 결과
import { setLang, t, applyDom } from "./i18n.js";
import { settings, markSeen } from "./settings.js";
import { api, getPlayer, OFFLINE } from "./api.js";
import { sfx, ambient, stopAmbient, fxs } from "./sfx.js";
import { playScene } from "./story.js";
import { World } from "./world.js";
import { loadIndex } from "./assets.js";
import { portraitsFor } from "./portraits.js";
import { Euler as THREE_Euler } from "three";
import * as S from "./screens.js";
import { mountViewer, hud, toast, setTimer, setHints, renderInventory, renderHolding, inspectModal, lockModal, hintModal, bossModal, openModal, closeModal } from "./hud.js";

const $ = (id) => document.getElementById(id);
let world = null;

const G = {
  theme: null, objs: {}, st: null, deadline: 0, playing: false, ending: false, invMode: false, quietUnlock: false,
  profile: null, boss: null, syncT: null, tickT: null, lastBook: null, pending: [], busy: false, journal: {}, zone: -1, startedAt: 0,
};

// ================================================================= 시작
async function boot() {
  await loadIndex();
  world = new World($("world"), settings.gfx || "high");
  world.sens = settings.sens;
  bindWorld();
  if (settings.lang) await setLang(settings.lang); else await setLang("en");
  const next = () => (getPlayer() ? title() : S.loginScreen(() => title()));
  if (!settings.lang) S.languageScreen(next); else next();
  const auto = sessionStorage.getItem("escape.autobook");
  if (auto && getPlayer()) { sessionStorage.removeItem("escape.autobook"); const a = JSON.parse(auto); book(a.themeId, a.use); }
}

async function title() {
  showHud(false);
  try { const th = await api.theme("tower"); world.load(th); world.setMode("menu"); } catch { /* 배경 없이 */ }
  S.titleScreen({ onStart: () => lobby(), onLang: () => S.languageScreen(title) });
}

const ctx = {
  get world() { return world; },
  book: (id, use) => book(id, use),
  join: (code) => join(code),
  relogin: () => S.loginScreen(() => lobby()),
  setGfx: () => {},
};
function lobby(tab) { showHud(false); stopLoops(); stopAmbient(); world.setMode("menu"); S.lobbyScreen(ctx, tab); }
function showHud(on) { $("hud").classList.toggle("hidden", !on); if (!on) $("click-to-play").classList.add("hidden"); }

// ================================================================= 예약
async function book(themeId, use) {
  G.lastBook = { themeId, use };
  // 그래픽 품질을 바꿨다면 새로 고침 후 바로 이어서 예약
  if ((settings.gfx || "high") !== world.quality) {
    sessionStorage.setItem("escape.autobook", JSON.stringify(G.lastBook)); location.reload(); return;
  }
  S.bookingScreen();
  let r;
  try { r = await api.book(themeId, use); } catch (e) { toast(t("server_error") + " " + e.message); return lobby(); }
  if (!r.ok) { toast(t(r.reason === "locked" ? "locked_theme" : "server_error")); return lobby(); }
  return enterRoom(r, themeId);
}

// 협동: 친구가 알려 준 참가 코드로 같은 방(같은 Pod)에 들어간다
async function join(code) {
  S.bookingScreen();
  const r = await api.join(code).catch(() => ({ ok: false }));
  if (!r.ok) { toast(t(r.reason === "party_full" ? "party_full" : r.reason === "offline_coop" ? "offline_note" : "bad_code")); return lobby(); }
  G.lastBook = { themeId: r.session.theme, use: {} };
  return enterRoom(r, r.session.theme, true);
}

async function enterRoom(r, themeId, joined = false) {
  const lob = await api.lobby().catch(() => ({ profile: {} }));
  G.profile = lob.profile || {};
  const theme = await api.theme(themeId);
  G.theme = theme; G.objs = Object.fromEntries(theme.objects.map((o) => [o.id, o]));
  G.portraits = portraitsFor(theme.speakers, G.profile.look);
  G.left = Object.entries(theme.speakers || {}).filter(([, v]) => v.portrait === "player").map(([k]) => k);
  hud.items = theme.items || {}; hud.holding = null;
  world.load(theme, { perks: r.state.perks || [], look: G.profile.look });
  world.sens = settings.sens;
  G.ending = false; G.boss = null; G.pending = []; G.journal = {}; G.zone = -1; G.startedAt = Date.now();
  applyState(r.state);

  const sess = r.session || {};
  $("room-info").textContent = sess.mode === "pod" ? t("room_assigned", { pod: sess.pod, node: sess.node }) : t("room_local");
  G.code = sess.code; showParty(sess.party || []); $("party").classList.toggle("hidden", OFFLINE);
  if (OFFLINE) $("room-info").textContent = t("room_browser");
  $("theme-name").textContent = theme.title;
  $("minimap").classList.toggle("hidden", !(r.state.perks || []).includes("map"));

  S.hide();
  world.setMode("cutscene");
  if (!G.profile.tutorial_done && !joined) {
    await new Promise((res) => S.tutorialScreen(res));
    api.tutorialDone().catch(() => {});
  }
  const seen = settings.seen.includes(themeId + ":intro") || joined && r.state.opened.length > 0;
  if (!(settings.autoSkip && seen)) await scene({ title: theme.title, subtitle: theme.tagline, lines: theme.intro || [] });
  markSeen(themeId + ":intro");
  await sync();
  startPlay();
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const scene = (sc) => playScene({ ...sc, summary: (sc.lines || []).map((l) => l.text) }, { speakers: G.theme?.speakers || {}, portraits: G.portraits || {}, left: G.left || [] });

// ================================================================= 플레이
function startPlay() {
  G.playing = true;
  showHud(true); applyDom($("hud"));
  world.setMode("play");
  askLock();
  stopLoops();
  G.tickT = setInterval(tick, 250);
  G.syncT = setInterval(sync, 5000);
  if (!OFFLINE) G.posT = setInterval(sendPos, 300);
}
function stopLoops() { clearInterval(G.tickT); clearInterval(G.syncT); clearInterval(G.posT); world?.clearPeers?.(); }

function showParty(names) {
  const el = $("party");
  el.innerHTML = `🤝 ${t("party_code")} <b>${G.code || "—"}</b>${names.length > 1 ? ` · ${names.join(", ")}` : ` · <small>${t("party_share")}</small>`}`;
}

// 협동: 내 위치를 보내고 다른 사람 위치를 받는다. 누군가 퍼즐을 풀면(rev 변화) 전체 상태를 다시 받는다
async function sendPos() {
  if (!G.playing || G.ending) return;
  const c = world.camera, e = new THREE_Euler().setFromQuaternion(c.quaternion, "YXZ");
  try {
    const r = await api.run("pos", { x: c.position.x, z: c.position.z, yaw: e.y, name: G.profile.name, look: G.profile.look });
    if (!r.ok) return;
    world.setPeers(r.players || {});
    const names = [G.profile.name, ...Object.values(r.players || {}).map((p) => p.name)];
    if (names.join() !== G.partyNames) { G.partyNames = names.join(); showParty(names); if (names.length > (G.partyN || 1)) toast(t("party_joined", { n: names[names.length - 1] })); G.partyN = names.length; }
    if (G.st && r.rev !== G.st.rev) sync();
    if (r.status && r.status !== "playing" && !G.ending) sync();
  } catch { /* 다음 주기 */ }
}
function askLock() { $("click-to-play").classList.remove("hidden"); }

function bindWorld() {
  $("click-to-play").addEventListener("click", () => { world.sens = settings.sens; world.lock(); });
  world.on("lock", () => { $("click-to-play").classList.add("hidden"); S.hide(); G.quietUnlock = false; });
  world.on("unlock", () => {
    if (!G.playing || G.ending || G.quietUnlock || hud.modalOpen || G.busy) return;
    S.pauseScreen({ onResume: askLock, onGiveUp: giveUp });
  });
  world.on("prompt", (oid) => {
    const o = G.objs[oid]; if (!o) return null;
    const name = o.name || oid;
    if (hud.holding) return `${t("act_use", { item: hud.items[hud.holding]?.name || hud.holding })} → ${name}`;
    if (canGo(o)) return `${t("go_through")} · ${name}`;
    return `${t("act_inspect")} · ${name}`;
  });
  world.on("interact", interact);
}

function tick() {
  if (!G.st || G.ending) return;
  const left = Math.max(0, Math.round((G.deadline - Date.now()) / 1000));
  setTimer(left, G.st.limit);
  if (left <= 60 && left > 0 && left % 10 === 0 && tick.last !== left) { tick.last = left; sfx.tick(); }
  if (left <= 0 && G.st.status === "playing") sync();
  if (G.theme && world.perks.includes("map")) world.drawMinimap($("minimap"), new Set(Object.keys(G.objs)));
  // 현재 구역 이름
  const p = world.camera.position;
  const rm = G.theme?.rooms.find((r) => Math.abs(p.x - r.origin[0]) < r.size[0] / 2 && Math.abs(p.z - r.origin[1]) < r.size[1] / 2);
  if (rm) objective(rm);
  if (rm && rm.zone !== undefined && rm.zone !== G.zone) {
    G.zone = rm.zone;
    ambient(rm.ambience || []);
    const el = $("zone-label"); el.textContent = t("zone_enter", { z: G.theme.zones?.[rm.zone] || "" });
    el.classList.add("show"); clearTimeout(tick.z); tick.z = setTimeout(() => el.classList.remove("show"), 2600);
  }
  // 5분 넘게 힌트를 안 썼으면 한 번 안내
  if (!tick.hinted && Date.now() - G.startedAt > 300000 && G.st.hints_used === 0) { tick.hinted = true; toast(t("tip_hint"), 4000); }
}

// 지금 구역에서 아직 열지 않은 장치 수와 찾은 기록 수
function objective(rm) {
  if (!G.st || tick.objT && Date.now() - tick.objT < 800) return; tick.objT = Date.now();
  const st = G.st, inRoom = Object.values(G.objs).filter((o) => o.room === rm.id && !o.deco);
  const visible = (o) => (!o.hidden || st.revealed.includes(o.id)) && !st.taken.includes(o.id);
  const left = inRoom.filter((o) => (o.lock || o.use) && visible(o) && !st.opened.includes(o.id)).length;
  const dz = inRoom.filter((o) => o.diary), found = dz.filter((o) => st.diaries.includes(o.diary)).length;
  const el = $("objective");
  el.classList.toggle("done", left === 0);
  el.innerHTML = `${left ? t("obj_left", { n: `<b>${left}</b>` }) : `<b>${t("obj_done")}</b>`}${dz.length ? ` · 📜 ${t("obj_diary", { a: found, b: dz.length })}` : ""}`;
}

async function sync() {
  try { const st = await api.run("state"); if (st && st.status) applyState(st); } catch { /* 다음 주기 */ }
}

function applyState(st) {
  if (!st || !st.status) return;
  const before = G.st?.inventory?.length || 0;
  G.st = st;
  G.deadline = Date.now() + st.remaining * 1000;
  world.applyState(st);
  setTimer(st.remaining, st.limit);
  setHints(st.hints_used, st.hint_quota);
  renderInventory(st.inventory);
  if (G.playing && st.inventory.length > before) {
    if (st.inventory.length === 1 && !settings.seen.includes("tip_hold")) { markSeen("tip_hold"); setTimeout(() => toast(t("tip_hold"), 4500), 1500); }
    if (st.inventory.length >= 2 && !settings.seen.includes("tip_combine")) { markSeen("tip_combine"); setTimeout(() => toast(t("tip_combine"), 4500), 1500); }
  }
  if (st.boss && !st.boss.done && !G.boss && G.playing) openBoss(st.boss);
  if (st.status !== "playing" && G.playing && !G.ending) endGame(st.status === "escaped");
}

// 서버 응답 처리. 컷신·순간이동은 모아 두었다가 창이 닫힌 뒤 차례로 실행
function handle(res) {
  if (!res) return res;
  if (res.state) applyState(res.state);
  for (const e of res.effects || []) {
    if (e.msg) toast(e.msg, 4200);
    if (e.give) { sfx.pickup(); toast(t("picked", { item: hud.items[e.give]?.name || e.give })); }
    if (e.reveal) sfx.reveal();
    if (e.open || e.anim) sfx.door();
    if (e.fx) { if (e.fx.lights) world.lightFx(e.fx.lights); if (e.fx.sound) fxs[e.fx.sound]?.(); if (e.fx.shake) world.shake(e.fx.shake); }
    if (e.scene) G.pending.push({ scene: e });
    if (e.goto) G.pending.push({ goto: e.goto });
    if (e.boss && res.state?.boss) openBoss(res.state.boss);
  }
  if (res.reason === "room_unreachable") toast(t("server_error"));
  return res;
}

async function runPending() {
  if (!G.pending.length || G.busy || G.ending) return false;
  G.busy = true; G.quietUnlock = true; world.unlock(); world.setMode("cutscene");
  while (G.pending.length) {
    const p = G.pending.shift();
    if (p.scene) await scene({ title: p.scene.title, lines: p.scene.lines });
    if (p.goto) { sfx.door(); await sleep(800); await world.goto(p.goto); }   // 문이 열리는 모습을 본 뒤 이동
  }
  G.busy = false;
  if (!G.ending) { world.setMode("play"); relock(); }
  return true;
}

// ================================================================= 상호작용
const canGo = (o) => o.goto && (G.st?.opened?.includes(o.id) || (!o.lock && !o.use && !o.inspect?.on_inspect));

async function interact(oid) {
  if (!G.playing || hud.modalOpen || G.busy) return;
  const o = G.objs[oid]; if (!o) return;
  sfx.click();
  if (hud.holding) {
    const item = hud.holding;
    const r = handle(await api.run("use", { item, obj: oid }));
    if (r.ok) { sfx.unlock(); world.burst(oid); hud.holding = null; renderHolding(); runPending(); }
    else { sfx.wrong(); world.shake(0.2); toast(r.msg || t("nothing")); }
    return;
  }
  if (canGo(o)) { G.busy = true; sfx.door(); await world.goto(o.goto); G.busy = false; return; }
  if (o.toggle) {
    const r = handle(await api.run("toggle", { obj: oid }));
    if (r.ok) { sfx.dial(); if ((r.effects || []).some((e) => e.reveal)) world.burst(oid, 0xb9d4ff); const s = r.state?.toggles?.[oid] ?? 0; toast(t("facing", { name: o.name, dir: t("dir_" + (s % 4)) })); runPending(); }
    return;
  }
  openInspect(oid);
}

async function openInspect(oid) {
  const r = handle(await api.run("inspect", { obj: oid }));
  if (!r.ok) { toast(t("nothing")); return; }
  if (r.diary) G.journal[r.diary.id] = r.diary;
  modalUnlock(); world.focus(oid);
  if (r.diary) { showDiary(r.diary, r); return; }
  const o = G.objs[oid];
  r.viewer = !!(o.back_text || VIEW_KINDS.has(o.kind));
  inspectModal(r, {
    onClose: modalDone,
    onTake: async () => {
      const x = handle(await api.run("take", { obj: oid }));
      if (x.ok) { sfx.pickup(); toast(t("picked", { item: hud.items[x.item]?.name || x.item })); }
      closeModal(); modalDone();
    },
    onLock: (lock) => openLock(oid, r.name, lock, r.hint_code),
    onRotate: async () => {
      const x = handle(await api.run("toggle", { obj: oid }));
      if (x.ok) { sfx.dial(); toast(t("facing", { name: r.name, dir: t("dir_" + ((x.state?.toggles?.[oid] ?? 0) % 4)) })); }
    },
  });
  if (r.viewer && G.viewerOk !== false) {
    const cv = document.getElementById("vw");
    try {
      G.viewer = mountViewer(cv, world.props[oid].group, () => {
        if (!o.back_text) return;
        sfx.reveal(); const b = document.getElementById("vback");
        if (b) { b.textContent = "🔍 " + o.back_text; b.classList.remove("hidden"); }
      });
    } catch { G.viewerOk = false; cv?.parentElement?.remove(); }
  }
  if (r.talk) {
    const acts = document.querySelector("#modal-box .m-actions");
    const b = document.createElement("button"); b.className = "btn primary"; b.textContent = "💬 " + t("talk");
    b.onclick = () => openTalk(oid); acts.prepend(b);
  }
}

const VIEW_KINDS = new Set(["note", "book", "pickup", "jewel_box", "music_box", "puzzle_box"]);

// 자물쇠 (여러 단계 장치면 단계마다 다시 연다)
function openLock(oid, name, lock, code) {
  lockModal(name, lock, {
    code, onClose: modalDone,
    onTry: async (val) => {
      const x = handle(await api.run("unlock", { obj: oid, code: val, assist: !!settings.assist }));
      if (x.ok && x.stage) {
        sfx.unlock(); world.burst(oid, 0xb9d4ff);
        setTimeout(() => { closeModal(); modalUnlock(); openLock(oid, name, { ...x.next, stage: x.stage, stages: x.stages }, code); }, 900);
        return true;
      }
      if (x.ok) { sfx.unlock(); world.burst(oid); setTimeout(() => { closeModal(); modalDone(); }, 900); return true; }
      sfx.wrong(); world.shake(0.25);
      toast(x.msg || (x.correct !== undefined ? t("correct_n", { n: x.correct }) : t("lock_wrong")));
      return false;
    },
  });
}

function showDiary(d, r) {
  if (d.new) { sfx.reveal(); toast(t("diary_new", { t: d.title }), 3500); }
  openModal(`<div class="diary"><h3>📜 ${d.title}</h3>${d.text}</div>
    ${r?.text ? `<div class="m-text" style="font-size:16px;color:var(--dim);margin-top:10px">${r.text}</div>` : ""}
    <div class="m-actions"><button class="btn" data-close>${t("close")}</button></div>`, { onClose: modalDone });
}

// ---------------------------------------------------------------- 대화
async function openTalk(oid) {
  const r = handle(await api.run("talk", { obj: oid }));
  if (!r.ok) { toast(t("nothing")); return; }
  const SP = G.theme.speakers || {};
  const lineHtml = (l) => {
    const sp = SP[l.who] || { name: "", color: "#cdbfa6" }, pt = G.portraits?.[l.who];
    return `<div class="talk-line">${pt ? `<div class="tp">${pt}</div>` : ""}<div>${sp.name ? `<b style="color:${sp.color}">${sp.name}</b>` : ""}${l.text}</div></div>`;
  };
  const box = openModal(`<div class="m-title">💬 ${G.objs[oid]?.name || ""}</div><div id="tl">${(r.lines || []).map(lineHtml).join("")}</div>
    <div class="talk-choices" id="tc">${(r.choices || []).map((c) => `<button class="btn" data-c="${c.id}">▸ ${c.label}${c.final ? ` <small class="final">🔒 ${t("choice_final")}</small>` : ""}</button>`).join("")}</div>
    <div class="m-actions"><button class="btn" data-close>${t("close")}</button></div>`, { onClose: modalDone });
  sfx.hint();
  box.querySelectorAll("[data-c]").forEach((b) => (b.onclick = async () => {
    const x = handle(await api.run("choose", { obj: oid, node: r.node, choice: b.dataset.c }));
    box.querySelector("#tc").innerHTML = "";
    if (x.ok) { sfx.click(); box.querySelector("#tl").insertAdjacentHTML("beforeend", `<hr style="border-color:var(--line)">` + (x.lines || []).map(lineHtml).join("")); }
  }));
}

// 모달이 열릴 때 마우스 잠금을 '조용히' 풀고, 닫힐 때 다시 잠근다
function modalUnlock() { G.quietUnlock = true; world.unlock(); }
function modalDone() {
  world.unfocus(); G.viewer?.dispose(); G.viewer = null;
  if (G.ending || !G.playing || G.boss) return;
  setTimeout(async () => { if (hud.modalOpen) return; if (!(await runPending())) relock(); }, 60);
}
function relock() {
  if (hud.modalOpen || G.invMode || !G.playing) return;
  G.quietUnlock = false; world.lock();
  setTimeout(() => { if (!world.controls.isLocked && !hud.modalOpen && G.playing && !G.busy) askLock(); }, 400);
}

// ================================================================= 인벤토리 / 조합
hud.onSlot = async (id) => {
  if (!G.invMode) { hud.holding = hud.holding === id ? null : id; renderInventory(G.st.inventory); return; }
  if (!hud.combineFrom) { hud.combineFrom = id; toast(t("combine_pick")); return; }
  if (hud.combineFrom === id) { hud.combineFrom = null; return; }
  const r = handle(await api.run("combine", { a: hud.combineFrom, b: id }));
  hud.combineFrom = null;
  if (r.ok) { sfx.combine(); toast(t("combined", { item: hud.items[r.item]?.name || r.item })); }
  else { sfx.wrong(); toast(t("no_combo")); }
};

function setInvMode(on) {
  G.invMode = on; hud.combineFrom = null;
  $("inventory").classList.toggle("inv-mode", on);
  if (on) { modalUnlock(); toast(t("combine_pick")); } else relock();
}

// ================================================================= 힌트폰 / 수첩 / 도움말
function openHint() {
  modalUnlock();
  const cons = G.profile?.consumables || {};
  hintModal({
    quotaText: t("hints_left", { u: G.st.hint_quota - G.st.hints_used, q: G.st.hint_quota }),
    consumables: cons, onClose: modalDone,
    onCode: async (code) => {
      if (!code) return "";
      const r = handle(await api.run("hint", { code: code.toUpperCase() }));
      if (r.ok) { sfx.hint(); return `<small>${t("hint_level", { l: r.level, t: r.total })}</small><br>${r.text}`; }
      sfx.wrong(); return r.reason === "no_quota" ? t("hint_noquota") : t("hint_bad");
    },
    onConsume: async (kind) => {
      const r = handle(await api.consume(kind));
      if (r.ok) { sfx.reveal(); cons[kind] = Math.max(0, (cons[kind] || 0) - 1); closeModal(); openHint(); }
      else { sfx.wrong(); toast(t("not_enough")); }
    },
  });
}

function openJournal() {
  modalUnlock();
  const list = Object.values(G.journal);
  const box = openModal(`<div class="m-title">📖 ${t("journal")} <small style="color:var(--dim)">${t("diaries_found", { n: G.st?.diaries?.length || 0, t: G.st?.diary_total || 0 })}</small></div>
    ${list.length ? list.map((d, i) => `<button class="btn small" data-d="${i}" style="margin:3px">📜 ${d.title}</button>`).join("") : `<div class="m-text">${t("journal_empty")}</div>`}
    <div id="jd" style="margin-top:12px"></div><div class="m-actions"><button class="btn" data-close>${t("close")}</button></div>`, { onClose: modalDone });
  box.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => { const d = list[+b.dataset.d]; box.querySelector("#jd").innerHTML = `<div class="diary"><h3>${d.title}</h3>${d.text}</div>`; }));
}

function openHelp() {
  modalUnlock();
  openModal(`<div class="m-title">❔ ${t("help_title")}</div><div class="m-text" style="font-size:17px">${t("help_keys")}</div>
    <ol style="font-size:15px;line-height:1.7;margin-top:14px">${[1, 2, 3, 4, 5, 6, 7].map((i) => `<li>${t("tut_" + i)}</li>`).join("")}</ol>
    <div class="m-actions"><button class="btn" data-close>${t("close")}</button></div>`, { onClose: modalDone });
}

// ================================================================= 보스전
function openBoss(b) {
  if (G.boss || G.ending) return;
  modalUnlock(); sfx.boss();
  G.boss = bossModal(b, {
    onAnswer: async (code) => {
      const r = handle(await api.run("boss", { code }));
      if (r.done) { sfx.hit(); world.shake(1); world.burst("witch", 0xc77dff); toast(t("boss_hit")); closeModal(); G.boss = null; modalDone(); return; }
      if (r.ok) { sfx.hit(); world.shake(0.7); toast(t("boss_hit")); }
      else if (r.reason === "wrong") { sfx.wrong(); world.shake(0.4); toast(t("boss_wrong")); }
      else if (r.reason === "timeout") { sfx.wrong(); toast(t("boss_timeout")); }
      if (r.boss && G.boss) G.boss.update(r.boss);
    },
    onTimeout: async () => {
      const r = handle(await api.run("boss_timeout"));
      sfx.wrong(); toast(t("boss_timeout"));
      if (r.boss && G.boss) G.boss.update(r.boss);
    },
  });
}

// ================================================================= 키보드
addEventListener("keydown", (e) => {
  if (!G.playing || G.ending || G.busy) return;
  if (e.target.tagName === "INPUT") return;
  if (e.code === "F1") { e.preventDefault(); if (!hud.modalOpen) openHelp(); return; }
  if (e.code === "Tab") { e.preventDefault(); if (!hud.modalOpen) setInvMode(!G.invMode); return; }
  if (hud.modalOpen) return;
  if (e.code === "KeyH") { e.preventDefault(); openHint(); return; }
  if (e.code === "KeyJ") { e.preventDefault(); openJournal(); return; }
  if (e.code === "KeyQ") { hud.holding = null; renderInventory(G.st.inventory); return; }
  if (/^Digit[1-8]$/.test(e.code)) {
    const id = G.st?.inventory?.[+e.code.slice(5) - 1];
    if (id) { hud.holding = hud.holding === id ? null : id; renderInventory(G.st.inventory); sfx.click(); }
  }
});

// ================================================================= 끝
// 포기: 서버가 마지막 사람일 때만 방을 끝낸다 (협동 중이면 나만 빠지고 방은 계속)
async function giveUp() { endGame(false); }

async function endGame(escaped) {
  if (G.ending) return;
  G.ending = true; G.playing = false;
  stopLoops(); stopAmbient(); closeModal(); G.boss = null; G.invMode = false; G.pending = [];
  world.setMode("cutscene"); showHud(false); S.hide();
  let res = null;
  try { res = (await api.finish()).result; } catch { /* 결과 없이 */ }
  if (escaped) {
    sfx.escape();
    const en = res?.ending;
    await scene({ title: en ? en.title : G.theme.title, subtitle: en ? t("ending_" + en.kind) : t("result_escaped"), lines: en ? en.lines : (G.theme.outro || []) });
  } else sfx.fail();
  world.setMode("menu");
  S.resultScreen(res, G.theme, { onLobby: () => lobby("themes"), onRetry: () => book(G.lastBook.themeId, {}) });
  S.achToasts(res?.new_achievements);
}

boot();
