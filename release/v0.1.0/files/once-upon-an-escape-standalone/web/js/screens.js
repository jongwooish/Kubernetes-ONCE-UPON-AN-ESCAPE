// 메뉴 화면: 언어, 타이틀, 로비(테마·상점·랭킹·방 현황·설정), 예약 대기, 일시정지, 결과
import { t, LANGS, setLang, getLang } from "./i18n.js";
import { settings } from "./settings.js";
import { api, setPlayer, OFFLINE } from "./api.js";
import { mountPreview, SKINS } from "./avatar.js";
import { poster } from "./posters.js";
import { sfx, stopAmbient } from "./sfx.js";
import { fmt, toast } from "./hud.js";

const $ = (id) => document.getElementById(id);
const stars = (n, max = 5, ch = "★") => ch.repeat(n) + "☆".repeat(Math.max(0, max - n));

export function show(html, { clear = false } = {}) {
  const s = $("screen"); s.innerHTML = html; s.classList.remove("hidden"); s.classList.toggle("clear-bg", clear);
  s.scrollTop = 0; return s;
}
export function hide() { $("screen").classList.add("hidden"); }

// ---------------------------------------------------------------- 언어
export function languageScreen(onPick) {
  const s = show(`<div class="center"><div class="logo">ONCE UPON<br>AN ESCAPE</div>
    <div class="col" style="margin-top:40px">${LANGS.map(([c, n]) => `<button class="btn" data-l="${c}">${n}</button>`).join("")}</div></div>`);
  s.querySelectorAll("[data-l]").forEach((b) => (b.onclick = async () => { sfx.click(); settings.lang = b.dataset.l; await setLang(b.dataset.l); onPick(); }));
}

// ---------------------------------------------------------------- 닉네임
export function loginScreen(onLogin) {
  const s = show(`<div class="center"><div class="logo" style="font-size:52px">ONCE UPON<br>AN ESCAPE</div>
    <div class="panel" style="margin-top:30px;padding:26px 30px;min-width:360px;text-align:center">
      <div class="m-title">${t("login_title")}</div>
      <input class="hint-in" id="nm" maxlength="16" style="width:100%;font-size:22px;text-align:center" autocomplete="nickname">
      <div style="font-size:13px;color:var(--dim);margin:10px 0 16px">${t("login_hint")}</div>
      <button class="btn primary" id="go">${t("login_btn")}</button></div></div>`, { clear: true });
  const inp = s.querySelector("#nm"); setTimeout(() => inp.focus(), 50);
  const go = async () => {
    const r = await api.login(inp.value.trim()).catch(() => ({ ok: false }));
    if (!r.ok) { sfx.wrong(); toast(t("bad_name")); return; }
    sfx.unlock(); setPlayer(r.pid);
    toast(t(r.new ? "welcome_new" : "welcome_back", { name: r.profile.name }), 4000);
    onLogin(r);
  };
  s.querySelector("#go").onclick = go;
  inp.onkeydown = (e) => { if (e.key === "Enter") go(); };
}

// ---------------------------------------------------------------- 타이틀
export function titleScreen({ onStart, onLang }) {
  const s = show(`<div class="center"><div class="logo">ONCE UPON<br>AN ESCAPE<small>A FAIRY-TALE ESCAPE GAME</small></div>
    <div class="tagline">${t("tagline")}</div>
    <div class="col"><button class="btn primary" id="st">${t("menu_start")}</button><button class="btn" id="lg">${t("menu_language")} · ${LANGS.find(([c]) => c === getLang())?.[1]}</button></div>
    <div class="foot">${t("credits")}</div></div>`, { clear: true });
  s.querySelector("#st").onclick = () => { sfx.click(); onStart(); };
  s.querySelector("#lg").onclick = () => { sfx.click(); onLang(); };
}

// ---------------------------------------------------------------- 로비
const L = { tab: "themes", data: null };

export async function lobbyScreen(ctx, tab) {
  if (tab) L.tab = tab;
  try { L.data = await api.lobby(); } catch (e) { if (e.code === 401) { setPlayer(null); return ctx.relogin(); } show(`<div class="center"><div class="loading">${t("server_error")}<br><small>${e.message}</small></div><button class="btn" onclick="location.reload()">↻</button></div>`); return; }
  const p = L.data.profile;
  if (!L.data.ok) { setPlayer(null); return ctx.relogin(); }
  const tabs = ["themes", "shop", "profile", "achievements", "ranking", "rooms", "settings"];
  const achN = Object.keys(p.achievements || {}).length;
  const s = show(`<div class="lobby">
    <div class="lobby-head"><div class="logo">ONCE UPON AN ESCAPE<small>${t("lobby_title")}</small></div>
      <div class="pcard"><b>${esc(p.name)}</b><small>${p.title ? t("title_" + p.title) : t("title_none")} · ${t("ach_progress", { n: achN, t: L.data.achievements.length })}</small>
        <button class="btn small" id="lo">${t("logout")}</button></div>
      <div class="purse">🗝 ${p.coins}</div></div>
    <div class="tabs">${tabs.map((k) => `<button class="tab ${L.tab === k ? "on" : ""}" data-t="${k}">${t("tab_" + k)}</button>`).join("")}</div>
    <div id="tab-body"></div></div>`);
  s.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { sfx.click(); lobbyScreen(ctx, b.dataset.t); }));
  s.querySelector("#lo").onclick = () => { setPlayer(null); ctx.relogin(); };
  if (L.preview && L.tab !== "profile") { L.preview.dispose(); L.preview = null; }
  const body = s.querySelector("#tab-body");
  ({ themes: themesTab, shop: shopTab, profile: profileTab, achievements: achTab, ranking: rankingTab, rooms: roomsTab, settings: settingsTab })[L.tab](body, ctx);
}

function themesTab(body, ctx) {
  const { themes, profile } = L.data;
  const bar = OFFLINE ? `<div class="joinbar">🌐 ${t("offline_note")}</div>` : `<div class="joinbar">🤝 ${t("party_join_title")} <input class="hint-in" id="jc" maxlength="4" placeholder="ABCD" style="width:110px">
      <button class="btn small primary" id="jb">${t("party_join")}</button><small>${t("party_join_help")}</small></div>`;
  body.innerHTML = `${bar}<div class="cards">${themes.map((c) => `
    <div class="card" data-id="${c.id}">${poster(c.poster || c.id)}
      ${c.clears ? `<div class="done">✓ ${t("clears_n", { n: c.clears })}</div>` : ""}
      <div class="body"><h3>${c.title}</h3><div class="genre">${c.genre || ""} · ${t("minutes", { m: c.minutes })}</div>
        <div class="genre" style="margin-top:4px">📜 ${t("diaries_found", { n: c.found_diaries || 0, t: c.diary_total || 0 })} · 🎭 ${t("endings_seen", { n: (c.seen_endings || []).length, t: (c.endings || []).length })}</div>
        <div class="stars"><span>${t("difficulty")}</span><b>${stars(c.difficulty)}</b><span>${t("fear")}</span><b>${stars(c.fear, 5, "👻").replace(/☆/g, "·")}</b><span>${t("activity")}</span><b>${stars(c.activity)}</b></div></div>
      ${c.unlocked ? "" : `<div class="lockveil"><div class="ic">🔒</div><div>${t("unlock_by", { n: c.unlock?.clears || 0 })}</div>
        ${c.ticket_price ? `<button class="btn small" data-buy="${c.id}">${t("buy_ticket", { p: c.ticket_price })}</button>` : ""}</div>`}
    </div>`).join("")}</div>`;
  const jc = body.querySelector("#jc");
  if (jc) body.querySelector("#jb").onclick = () => { if (jc.value.trim().length === 4) { sfx.door(); ctx.join(jc.value.trim()); } };
  if (jc) jc.onkeydown = (e) => { if (e.key === "Enter") body.querySelector("#jb").click(); };
  body.querySelectorAll("[data-buy]").forEach((b) => (b.onclick = async (e) => {
    e.stopPropagation();
    const r = await api.buy("ticket_" + b.dataset.buy);
    if (r.ok) { sfx.unlock(); toast(t("bought")); lobbyScreen(ctx); } else { sfx.wrong(); toast(t(r.reason === "no_coins" ? "not_enough" : "owned")); }
  }));
  body.querySelectorAll(".card").forEach((c) => (c.onclick = () => {
    const card = themes.find((x) => x.id === c.dataset.id);
    if (!card.unlocked) { sfx.wrong(); toast(t("locked_theme")); return; }
    sfx.click(); detailScreen(card, profile, ctx);
  }));
}

function detailScreen(c, profile, ctx) {
  const cons = profile.consumables || {};
  const s = show(`<div class="lobby"><div class="detail">
    <div>${poster(c.poster || c.id)}</div>
    <div><h2>${c.title}</h2><div class="tag">${c.tagline || ""}</div>
      <div class="story">${c.story || ""}</div>
      <div class="card" style="cursor:default;margin-top:14px;background:none;border:0"><div class="stars" style="font-size:14px">
        <span>${t("difficulty")}</span><b>${stars(c.difficulty)}</b><span>${t("fear")}</span><b>${stars(c.fear)}</b>
        <span>${t("activity")}</span><b>${stars(c.activity)}</b><span>⏱</span><b>${t("minutes", { m: c.minutes })}</b>
        <span>${t("best")}</span><b>${c.best ? `${fmt(c.best.time)} · ${c.best.grade}` : t("not_cleared")}</b></div></div>
      <div style="margin-top:12px;font-size:14px;color:var(--dim)">🗺 ${t("zones")}: ${(c.zones || []).join(" → ")}</div>
      <div class="endings">${(c.endings || []).map((e) => { const seen = (c.seen_endings || []).includes(e.id);
        return `<span class="end ${e.kind} ${seen ? "seen" : ""}">${seen ? e.title : "？？？"} <small>${t("ending_" + e.kind)}</small></span>`; }).join("")}</div>
      <h3 style="font-family:var(--serif);color:var(--gold);margin:18px 0 4px">${t("briefing_title")}</h3>
      <ul class="rules"><li>${t("rule_force")}</li><li>${t("rule_hint")}</li><li>${t("rule_time")}</li><li>${t("rule_items")}</li></ul>
      <div style="font-size:13px;color:var(--dim)">${t("bring_items")}</div>
      <div class="bring">
        <label><input type="number" min="0" max="${cons.hint_ticket || 0}" value="0" id="b-ht" style="width:48px"> 📞 ${t("shop_hint_ticket")} (${cons.hint_ticket || 0})</label>
        <label><input type="number" min="0" max="${cons.hourglass || 0}" value="0" id="b-hg" style="width:48px"> ⏳ ${t("shop_hourglass")} (${cons.hourglass || 0})</label>
      </div>
      <div style="display:flex;gap:10px"><button class="btn primary" id="go">${t("enter")}</button><button class="btn" id="bk">${t("cancel")}</button></div>
    </div></div></div>`);
  s.querySelector("#bk").onclick = () => { sfx.click(); lobbyScreen(ctx); };
  s.querySelector("#go").onclick = () => {
    const clamp = (id, max) => Math.max(0, Math.min(max || 0, +s.querySelector(id).value || 0));
    const use = {}; const a = clamp("#b-ht", cons.hint_ticket), b = clamp("#b-hg", cons.hourglass);
    if (a) use.hint_ticket = a; if (b) use.hourglass = b;
    sfx.door(); ctx.book(c.id, use);
  };
}

function shopTab(body, ctx) {
  const { shop, profile } = L.data;
  const groups = [["consumable", (i) => i.kind === "consumable"], ["perk", (i) => i.kind === "perk"],
                  ["lantern", (i) => i.slot === "lantern"], ["hands", (i) => i.slot === "hands"], ["outfit", (i) => i.slot === "outfit"]];
  const descOf = (i) => (i.kind === "cosmetic" ? t("shop_cosmetic_d") : t("shop_" + i.id + "_d"));
  body.innerHTML = groups.map(([cat, f]) => `<div class="shop-cat">${t("cat_" + cat)}</div><div class="shop-grid">${shop.filter(f).map((i) => {
    let status = "", btn = i.reward_only ? `<small style="color:var(--dim)">🏆 ${t("reward_only")}</small>` : `<button class="btn small primary" data-buy="${i.id}">${t("buy")} · 🗝${i.price}</button>`;
    if (cat === "consumable") status = t("have_n", { n: profile.consumables?.[i.id] || 0 });
    if (cat === "perk" && profile.perks.includes(i.id)) btn = `<span style="color:var(--green)">✓ ${t("owned")}</span>`;
    if (i.slot && profile.cosmetics.includes(i.id))
      btn = profile.look[i.slot] === i.id ? `<button class="btn small" data-eq="${i.slot}" data-v="">✓ ${t("equipped")}</button>` : `<button class="btn small" data-eq="${i.slot}" data-v="${i.id}">${t("equip")}</button>`;
    return `<div class="shop-item"><div class="ic">${i.icon}</div><div style="flex:1"><h4>${t("shop_" + i.id)}</h4><p>${descOf(i)}</p>
      <div style="display:flex;gap:10px;align-items:center">${btn}<small style="color:var(--dim)">${status}</small></div></div></div>`;
  }).join("")}</div>`).join("");
  body.querySelectorAll("[data-buy]").forEach((b) => (b.onclick = async () => {
    const r = await api.buy(b.dataset.buy);
    if (r.ok) { sfx.pickup(); toast(t("bought")); achToasts(r.new_achievements); lobbyScreen(ctx); } else { sfx.wrong(); toast(t(r.reason === "no_coins" ? "not_enough" : "owned")); }
  }));
  body.querySelectorAll("[data-eq]").forEach((b) => (b.onclick = async () => { sfx.click(); await api.look({ [b.dataset.eq]: b.dataset.v || null }); lobbyScreen(ctx); }));
}

export function achToasts(list) { (list || []).forEach((a, i) => setTimeout(() => { sfx.reveal(); toast(t("new_achievement", { a: t("ach_" + a) }), 3500); }, 600 + i * 3700)); }
const esc = (x) => String(x ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function profileTab(body, ctx) {
  const p = L.data.profile, look = { ...p.look };
  const owned = (slot) => L.data.shop.filter((i) => i.slot === slot && p.cosmetics.includes(i.id));
  const opt = (slot, base) => `<select data-k="${slot}">${base}${owned(slot).map((i) => `<option value="${i.id}" ${look[slot] === i.id ? "selected" : ""}>${i.icon} ${t("shop_" + i.id)}</option>`).join("")}</select>`;
  body.innerHTML = `<div class="detail" style="grid-template-columns:340px 1fr">
    <div><canvas id="pv" style="width:340px;height:460px;border:1px solid var(--line);border-radius:8px;background:radial-gradient(circle at 50% 40%, #3a2a3a, #120a12)"></canvas>
      <div style="text-align:center;font-size:12px;color:var(--dim)">${t("drag_rotate")}</div></div>
    <div class="look">
      <div class="set-row"><span>${t("look_skin")}</span><div>${SKINS.map((c, i) => `<button class="sw ${look.skin === i ? "on" : ""}" data-skin="${i}" style="background:${c}"></button>`).join("")}</div></div>
      <div class="set-row"><span>${t("look_hair")}</span><div>${[0, 1, 2, 3, 4, 5].map((i) => `<button class="btn small ${look.hair === i ? "primary" : ""}" data-hair="${i}">${i + 1}</button>`).join(" ")}</div></div>
      <div class="set-row"><span>${t("look_hair_color")}</span><input type="color" data-c="hair_color" value="${look.hair_color}"></div>
      <div class="set-row"><span>${t("look_eyes")}</span><input type="color" data-c="eyes" value="${look.eyes}"></div>
      <div class="set-row"><span>${t("look_outfit")}</span>${opt("outfit", `<option value="outfit_traveler">🎒 ${t("outfit_traveler")}</option>`)}</div>
      <div class="set-row"><span>${t("look_outfit_color")}</span><input type="color" data-c="outfit_color" value="${look.outfit_color}"></div>
      <div class="set-row"><span>${t("look_hands")}</span>${opt("hands", `<option value="">${t("none")}</option>`)}</div>
      <div class="set-row"><span>${t("look_lantern")}</span>${opt("lantern", `<option value="">${t("none")}</option>`)}</div>
      <div class="set-row"><span>${t("look_title")}</span><select data-k="title"><option value="">${t("title_none")}</option>${(p.titles || []).map((x) => `<option value="${x}" ${p.title === x ? "selected" : ""}>${t("title_" + x)}</option>`).join("")}</select></div>
      <button class="btn primary" id="sv" style="margin-top:14px">${t("save_look")}</button></div></div>`;
  L.preview?.dispose();
  L.preview = mountPreview(body.querySelector("#pv"), look);
  const upd = () => L.preview.update(look);
  body.querySelectorAll("[data-skin]").forEach((b) => (b.onclick = () => { look.skin = +b.dataset.skin; body.querySelectorAll("[data-skin]").forEach((x) => x.classList.toggle("on", x === b)); upd(); }));
  body.querySelectorAll("[data-hair]").forEach((b) => (b.onclick = () => { look.hair = +b.dataset.hair; body.querySelectorAll("[data-hair]").forEach((x) => x.classList.toggle("primary", x === b)); upd(); }));
  body.querySelectorAll("[data-c]").forEach((b) => (b.oninput = () => { look[b.dataset.c] = b.value; upd(); }));
  body.querySelectorAll("select[data-k]").forEach((b) => (b.onchange = () => { look[b.dataset.k] = b.value || null; upd(); }));
  body.querySelector("#sv").onclick = async () => {
    const r = await api.look(look);
    if (r.ok) { sfx.unlock(); toast(t("saved")); achToasts(r.new_achievements); L.data.profile = r.profile; }
  };
}

function achTab(body) {
  const have = L.data.profile.achievements || {};
  const titleOf = (tid) => L.data.themes.find((x) => x.id === tid)?.title || tid;
  body.innerHTML = `<div class="ach-grid">${L.data.achievements.map((a) => {
    const got = have[a.id];
    const name = a.theme ? t("ach_diaries", { t: titleOf(a.theme) }) : t("ach_" + a.id);
    const desc = a.theme ? t("ach_diaries_d") : t("ach_" + a.id + "_d");
    const rw = [a.reward.coins ? `🗝${a.reward.coins}` : "", a.reward.title ? `「${t("title_" + a.reward.title)}」` : "", a.reward.cosmetic ? t("shop_" + a.reward.cosmetic) : ""].filter(Boolean).join(" · ");
    return `<div class="ach ${got ? "got" : ""}"><div class="ic">${a.icon}</div><div><h4>${name}</h4><p>${desc}</p><small>${t("reward")}: ${rw}${got ? ` · ✓ ${got}` : ""}</small></div></div>`;
  }).join("")}</div>`;
}

async function rankingTab(body) {
  body.innerHTML = `<div class="loading">${t("loading")}</div>`;
  const r = await api.leaderboard().catch(() => null);
  if (!r) { body.innerHTML = t("server_error"); return; }
  const tt = (x) => (x ? `<small style="color:var(--dim)">「${t("title_" + x)}」</small>` : "");
  body.innerHTML = `<div class="shop-cat">${t("ranking_overall")}</div>
    <table class="rec"><tr><th>#</th><th>${t("rank_name")}</th><th>${t("rank_clears")}</th><th>${t("rank_endings")}</th><th>${t("rank_ach")}</th></tr>
    ${r.overall.map((x, i) => `<tr><td>${["🥇", "🥈", "🥉"][i] || i + 1}</td><td><b>${esc(x.name)}</b> ${tt(x.title)}</td><td>${x.clears}</td><td>${x.endings}</td><td>${x.achievements}</td></tr>`).join("")}</table>
    ${Object.entries(r.themes).map(([tid, rows]) => `<div class="shop-cat">${r.titles[tid]}</div>${rows.length ? `<table class="rec"><tr><th>#</th><th>${t("rank_name")}</th><th>${t("rec_time")}</th><th>${t("rec_hints")}</th><th>${t("rec_items")}</th><th>${t("rec_grade")}</th><th>${t("rec_date")}</th></tr>
      ${rows.map((x, i) => `<tr><td>${["🥇", "🥈", "🥉"][i] || i + 1}</td><td><b>${esc(x.name)}</b> ${tt(x.title)}</td><td>${fmt(x.time)}</td><td>${x.hints}</td><td>${x.items ? "🧪 " + x.items : "—"}</td><td><b>${x.grade}</b>${x.ending === "true" ? " 💎" : ""}</td><td>${x.date}</td></tr>`).join("")}</table>` : `<p style="color:var(--dim)">${t("no_records")}</p>`}`).join("")}`;
}

function recordsTab(body) {
  const { themes, profile } = L.data;
  body.innerHTML = themes.map((c) => {
    const recs = profile.records?.[c.id] || [];
    return `<div class="shop-cat">${c.title}</div>${recs.length ? `<table class="rec"><tr><th>#</th><th>${t("rec_time")}</th><th>${t("rec_hints")}</th><th>${t("rec_items")}</th><th>${t("rec_grade")}</th><th>${t("rec_date")}</th></tr>
      ${recs.map((r, i) => `<tr><td>${["🥇", "🥈", "🥉"][i] || i + 1}</td><td>${fmt(r.time)}</td><td>${r.hints}</td><td>${r.items ? "🧪 " + r.items : "—"}</td><td><b>${r.grade}</b></td><td>${r.date}</td></tr>`).join("")}</table>`
      : `<p style="color:var(--dim)">${t("no_records")}</p>`}`;
  }).join("");
}

async function roomsTab(body) {
  body.innerHTML = `<div class="shop-cat">${t("rooms_title")}</div><div id="rl" class="loading" style="text-align:left">${t("loading")}</div>`;
  let r; try { r = await api.rooms(); } catch { r = { pods: [] }; }
  const sess = L.data.session;
  body.querySelector("#rl").outerHTML = (sess ? `<p>${sess.mode === "pod" ? t("room_assigned", { pod: sess.pod, node: sess.node }) : t("room_local")}</p>` : "") +
    (r.pods?.length ? `<table class="rec"><tr><th>Pod</th><th>${t("rank_name")}</th><th>Theme</th><th>Phase</th><th>Node</th><th>IP</th></tr>${r.pods.map((p) => `<tr><td>${p.name}</td><td>${esc(p.player || "—")}</td><td>${p.theme}</td><td>${p.phase}</td><td>${p.node || "—"}</td><td>${p.ip || "—"}</td></tr>`).join("")}</table>`
      : `<p style="color:var(--dim)">${t("rooms_empty")}</p>`);
}

function settingsTab(body, ctx) {
  const opt = (k, vals, label) => `<div class="set-row"><span>${label}</span><div>${vals.map(([v, n]) => `<button class="btn small ${String(settings[k]) === String(v) ? "primary" : ""}" data-k="${k}" data-v="${v}">${n}</button>`).join(" ")}</div></div>`;
  body.innerHTML = `
    ${opt("speed", [["slow", t("speed_slow")], ["normal", t("speed_normal")], ["fast", t("speed_fast")], ["instant", t("speed_instant")]], t("text_speed"))}
    ${opt("autoSkip", [[true, t("on")], [false, t("off")]], t("auto_skip_seen"))}
    ${opt("sound", [[true, t("on")], [false, t("off")]], t("sound"))}
    ${opt("assist", [[true, t("on")], [false, t("off")]], t("assist_lock"))}
    ${opt("gfx", [["low", t("gfx_low")], ["medium", t("gfx_medium")], ["high", t("gfx_high")]], t("gfx_quality"))}
    <div style="font-size:12px;color:var(--dim);margin-top:-6px">${t("gfx_note")}</div>
    <div class="set-row"><span>${t("mouse_sens")}</span><input type="range" min="0.3" max="2.5" step="0.1" value="${settings.sens}" id="sens"></div>
    ${opt("lang", LANGS.map(([c, n]) => [c, n]), t("menu_language"))}
    <div class="set-row" style="margin-top:30px"><span></span><button class="btn" id="rst" style="border-color:#a33;color:#f88">${t("reset_profile")}</button></div>`;
  body.querySelectorAll("[data-k]").forEach((b) => (b.onclick = async () => {
    const k = b.dataset.k, v = b.dataset.v;
    settings[k] = v === "true" ? true : v === "false" ? false : v;
    if (k === "lang") await setLang(v);
    if (k === "gfx") ctx.setGfx?.(v);
    sfx.click(); lobbyScreen(ctx);
  }));
  body.querySelector("#sens").oninput = (e) => { settings.sens = +e.target.value; ctx.world.sens = settings.sens; };
  body.querySelector("#rst").onclick = async () => { if (confirm(t("confirm_reset"))) { await api.reset(); lobbyScreen(ctx, "themes"); } };
}

// ---------------------------------------------------------------- 예약 대기
export function bookingScreen() {
  show(`<div class="center"><div class="spinner"></div><div class="loading">${t("booking")}</div></div>`);
}

// ---------------------------------------------------------------- 일시정지
export function pauseScreen({ onResume, onGiveUp }) {
  const s = show(`<div class="center"><div class="logo" style="font-size:48px">${t("pause_title")}</div>
    <div class="col" style="margin-top:30px">
      <button class="btn primary" id="rs">${t("resume")}</button>
      <div class="set-row" style="min-width:260px"><span>${t("mouse_sens")}</span><input type="range" min="0.3" max="2.5" step="0.1" value="${settings.sens}" id="sens"></div>
      <button class="btn" id="snd">${t("sound")}: ${settings.sound ? t("on") : t("off")}</button>
      <button class="btn" id="gu" style="border-color:#a33;color:#f88">${t("give_up")}</button></div></div>`, { clear: true });
  s.querySelector("#rs").onclick = () => { hide(); onResume(); };
  s.querySelector("#sens").oninput = (e) => (settings.sens = +e.target.value);
  s.querySelector("#snd").onclick = (e) => { settings.sound = !settings.sound; if (!settings.sound) stopAmbient(); e.target.textContent = `${t("sound")}: ${settings.sound ? t("on") : t("off")}`; };
  s.querySelector("#gu").onclick = () => { if (confirm(t("confirm_give_up"))) onGiveUp(); };
}

// ---------------------------------------------------------------- 결과 (폴라로이드)
export function resultScreen(res, theme, { onLobby, onRetry }) {
  const r = res || { escaped: false, grade: "F", coins: 0, badges: [], newly_unlocked: [], elapsed: 0, hints: 0 };
  const head = r.escaped ? t("result_escaped") : r.remaining > 0 ? t("result_abandoned") : t("result_failed");
  const s = show(`<div class="center">
    <div class="polaroid" style="position:relative">${poster(theme.poster || theme.id)}
      <div class="cap"><h2>${head}</h2><div class="t">${theme.title} · ${new Date().toLocaleDateString(getLang())}</div>
        <div class="res-row"><div><small>${t("rec_time")}</small><b>${fmt(r.elapsed)}</b></div><div><small>${t("rec_hints")}</small><b>${r.hints}</b></div>
          <div><small>${t("grade")}</small><div class="gradeBig">${r.grade}</div></div></div>
        <div class="badges">${(r.badges || []).map((b) => `<span>${t("badge_" + b)}</span>`).join("")}</div></div></div>
    ${r.ending ? `<div class="end-card ${r.ending.kind}"><small>${t("ending_" + r.ending.kind)}${r.new_ending ? " · " + t("new_ending") : ""}</small><b>${r.ending.title}</b></div>` : ""}
    <div style="margin-top:8px;color:var(--dim)">📜 ${t("diaries_found", { n: r.diaries || 0, t: r.diary_total || 0 })}</div>
    <div class="res-coins">${t("coins_earned", { n: r.coins })}</div>
    ${(r.new_achievements || []).map((a) => `<div style="margin-top:6px;color:var(--gold)">${t("new_achievement", { a: t("ach_" + a) })}</div>`).join("")}
    ${(r.newly_unlocked || []).map((id) => `<div style="margin-top:8px;color:var(--green)">🔓 ${t("newly_unlocked", { t: L.data?.themes?.find((x) => x.id === id)?.title || id })}</div>`).join("")}
    <div style="display:flex;gap:12px;margin-top:24px"><button class="btn primary" id="lb">${t("back_lobby")}</button><button class="btn" id="rt">${t("retry")}</button></div></div>`, { clear: true });
  s.querySelector("#lb").onclick = () => { sfx.click(); onLobby(); };
  s.querySelector("#rt").onclick = () => { sfx.click(); onRetry(); };
}

// ---------------------------------------------------------------- 튜토리얼 (첫 플레이)
export function tutorialScreen(onDone) {
  let i = 1; const N = 7;
  const draw = () => {
    const s = show(`<div class="center"><div class="panel tut">
      <div class="m-title">${t("tut_title")} <small style="color:var(--dim)">${i}/${N}</small></div>
      <div class="tut-ic">${["🖱", "🔍", "🔒", "✋", "⚗", "📞", "🎭"][i - 1]}</div>
      <div class="m-text">${t("tut_" + i)}</div>
      <div class="m-actions"><button class="btn" id="sk">${t("tut_skip")}</button><button class="btn primary" id="nx">${i < N ? t("tut_next") : t("tut_done")}</button></div></div></div>`, { clear: true });
    s.querySelector("#sk").onclick = () => { hide(); onDone(); };
    s.querySelector("#nx").onclick = () => { sfx.click(); if (i < N) { i++; draw(); } else { hide(); onDone(); } };
  };
  draw();
}
