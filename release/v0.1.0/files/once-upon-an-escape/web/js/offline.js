// 웹판(GitHub Pages)용: 서버 없이 브라우저 안에서 게임 서버를 흉내 낸다.
// server/run.py · store.py · achievements.py 를 옮긴 것. 저장은 이 브라우저(localStorage)에만.
const LANGS = ["ko", "en", "ja", "zh-CN", "es", "fr"];
const now = () => Date.now() / 1000;
const cache = {};
let ids = null;

export function tr(v, lang) {
  if (v && typeof v === "object" && !Array.isArray(v) && LANGS.some((l) => l in v)) return v[lang] || v.en || v.ko || "";
  if (Array.isArray(v)) return v.map((x) => tr(x, lang));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tr(x, lang)]));
  return v;
}
async function themeIds() {
  if (!ids) ids = await (await fetch("data/themes/index.json")).json();
  return ids;
}
async function load(id) {
  if (!cache[id]) { const r = await fetch(`data/themes/${id}.json`); if (!r.ok) throw new Error("not_found"); cache[id] = await r.json(); }
  return cache[id];
}
async function allThemes() { const out = []; for (const id of await themeIds()) out.push(await load(id)); return out.sort((a, b) => (a.order ?? 99) - (b.order ?? 99)); }

function publicTheme(t0, lang) {
  const t = JSON.parse(JSON.stringify(t0));
  for (const o of t.objects) {
    if (o.lock) { delete o.lock.answer; delete o.lock.on_open; (o.lock.stages || []).forEach((s) => { delete s.answer; delete s.on_stage; }); }
    for (const k of ["use", "inspect"]) if (o[k]) delete o[k].on_use;
    if (o.boss) o.boss = { phases: o.boss.phases, phase_seconds: o.boss.phase_seconds, legend: o.boss.legend };
    (o.talk || []).forEach((n) => { delete n.effects; (n.choices || []).forEach((c) => { delete c.effects; delete c.reply; }); });
  }
  t.diaries = Object.fromEntries(Object.entries(t.diaries || {}).map(([k, v]) => [k, { title: v.title }]));
  t.endings = (t.endings || []).map((e) => ({ id: e.id, title: e.title, kind: e.kind || "normal" }));
  for (const k of ["scenes", "hints", "solution", "combos", "expect_ending"]) delete t[k];
  (t.toggle_groups || []).forEach((g) => { delete g.solution; delete g.on_solve; });
  return tr(t, lang);
}
function card(t, lang) {
  const c = {};
  for (const k of ["id", "order", "title", "tagline", "story", "difficulty", "fear", "activity", "minutes", "unlock", "ticket_price", "poster", "genre", "zones"]) c[k] = tr(t[k], lang);
  c.diary_total = Object.keys(t.diaries || {}).length;
  c.endings = (t.endings || []).map((e) => ({ id: e.id, title: tr(e.title, lang), kind: e.kind || "normal" }));
  return c;
}

// ------------------------------------------------------------------ 한 판 (run.py)
const DIRS = { "↑": "U", "↓": "D", "←": "L", "→": "R" };
const norm = (code, kind) => { code = String(code).trim().toUpperCase().replace(/ /g, ""); return kind === "direction" ? [...code].map((c) => DIRS[c] || c).join("") : code; };

class Run {
  constructor(t, perks, lang) {
    Object.assign(this, { t, theme_id: t.id, lang, started: now(), limit: t.minutes * 60, status: "playing", inventory: [], perks: new Set(perks || []),
      opened: new Set(), revealed: new Set(), taken: new Set(), flags: new Set(), inspected: new Set(), animated: new Set(),
      solved_groups: new Set(), hint_levels: {}, hints_used: 0, hint_quota: 3, items_used: [], wrong: 0, boss: null, finished_at: null,
      diaries: [], talked: new Set(), choices: {}, ending: null, events: [], stage: {}, rev: 0 });
    this.objs = Object.fromEntries(t.objects.map((o) => [o.id, o]));
    this.toggles = Object.fromEntries(t.objects.filter((o) => o.toggle).map((o) => [o.id, 0]));
  }
  remaining() { return Math.max(0, Math.floor(this.limit - ((this.finished_at || now()) - this.started))); }
  tick() { if (this.status === "playing" && this.remaining() <= 0) { this.status = "failed"; this.finished_at = now(); } }
  visible(id) { const o = this.objs[id]; return !!o && (!o.hidden || this.revealed.has(id)) && !this.taken.has(id); }
  bossPublic() { const b = this.boss; return b ? { phase: b.phase, phases: b.phases, symbols: b.symbols, seconds_left: Math.max(0, Math.floor(b.deadline - now())), done: !!b.done } : null; }
  state() {
    this.tick();
    return { theme: this.theme_id, status: this.status, remaining: this.remaining(), limit: this.limit, inventory: [...this.inventory],
      opened: [...this.opened], revealed: [...this.revealed], taken: [...this.taken], flags: [...this.flags], animated: [...this.animated],
      toggles: { ...this.toggles }, hints_used: this.hints_used, hint_quota: this.hint_quota, items_used: [...this.items_used], perks: [...this.perks],
      boss: this.bossPublic(), diaries: [...this.diaries], choices: { ...this.choices }, ending: this.ending, events: [...this.events],
      diary_total: Object.keys(this.t.diaries || {}).length, rev: this.rev };
  }
  has(f) {
    if (f.startsWith("!")) return !this.has(f.slice(1));
    return this.flags.has(f) || this.opened.has(f) || this.diaries.includes(f) || this.inventory.includes(f);
  }
  needsOk(spec) { return (spec.needs || []).every((f) => this.has(f)); }
  pickEnding() { for (const e of this.t.endings || []) if ((e.needs || []).every((f) => this.has(f)) && this.diaries.length >= (e.min_diaries || 0)) return e.id; return null; }
  apply(effects) {
    const out = [], L = this.lang;
    for (const e of effects || []) {
      if (e.open) { this.opened.add(e.open); out.push(e); }
      if (e.anim) { this.animated.add(e.anim); out.push(e); }
      if (e.reveal) { this.revealed.add(e.reveal); out.push(e); }
      if (e.give && !this.inventory.includes(e.give)) { this.inventory.push(e.give); out.push(e); }
      if (e.flag) { this.flags.add(e.flag); out.push(e); }
      if (e.unflag) { this.flags.delete(e.unflag); out.push(e); }
      if (e.remove) { this.taken.add(e.remove); out.push(e); }
      if (e.msg) out.push({ msg: tr(e.msg, L) });
      if (e.boss) { this.bossStart(e.boss); out.push({ boss: e.boss }); }
      if (e.goto) out.push({ goto: e.goto });
      if (e.scene) { const sc = (this.t.scenes || {})[e.scene] || {}; out.push({ scene: e.scene, title: tr(sc.title || "", L), lines: tr(sc.lines || [], L) }); }
      if (e.event) this.events.push(e.event);
      if (e.fx) out.push({ fx: e.fx });
      if (e.escape) { this.status = "escaped"; this.finished_at = now(); this.ending = this.pickEnding(); out.push({ escape: true, ending: this.ending }); }
    }
    return out;
  }
  guard(id) { this.tick(); if (this.status !== "playing") return { ok: false, reason: this.status }; if (id !== undefined && !this.visible(id)) return { ok: false, reason: "not_here" }; return null; }
  lockNow(id) { const lk = this.objs[id].lock || {}; if (!lk.stages) return [lk, 0, 1]; const i = this.stage[id] || 0; return [lk.stages[Math.min(i, lk.stages.length - 1)], i, lk.stages.length]; }
  talkNode(id) { const ns = this.objs[id].talk || []; for (let i = ns.length - 1; i >= 0; i--) { const n = ns[i]; if ((n.needs || []).every((f) => this.has(f)) && !(n.once && this.talked.has(n.id))) return n; } return null; }

  inspect(id) {
    const g = this.guard(id); if (g) return g;
    const o = this.objs[id], ins = o.inspect || {}, L = this.lang;
    const r = { ok: true, name: tr(o.name, L), text: tr(ins.text || "", L) };
    if (this.opened.has(id) && ins.open_text) r.text = tr(ins.open_text, L);
    if (ins.uv_text && (this.perks.has("uv") || this.inventory.includes("uv_lamp"))) r.uv_text = tr(ins.uv_text, L);
    if (ins.hint_code) r.hint_code = ins.hint_code;
    if (o.lock && !this.opened.has(id)) { const [lk, i, n] = this.lockNow(id); r.lock = { type: lk.type, length: lk.length }; if (n > 1) Object.assign(r.lock, { stage: i, stages: n }); }
    if (o.pickup) r.can_take = true;
    if (o.use && !this.opened.has(id)) r.usable = true;
    if (o.toggle) r.toggle = true;
    if (o.diary) { const d = (this.t.diaries || {})[o.diary] || {}; r.diary = { id: o.diary, title: tr(d.title || "", L), text: tr(d.text || "", L), new: !this.diaries.includes(o.diary) }; if (r.diary.new) this.diaries.push(o.diary); }
    if (o.talk && this.talkNode(id)) r.talk = true;
    if (!this.inspected.has(id)) { this.inspected.add(id); r.effects = this.apply(ins.on_inspect); }
    return r;
  }
  take(id) {
    const g = this.guard(id); if (g) return g;
    const p = this.objs[id].pickup; if (!p || !this.needsOk(p)) return { ok: false, reason: "cant_take" };
    this.taken.add(id); if (!this.inventory.includes(p.item)) this.inventory.push(p.item);
    return { ok: true, item: p.item, effects: this.apply(p.on_take) };
  }
  use(item, id) {
    const g = this.guard(id); if (g) return g;
    if (!this.inventory.includes(item)) return { ok: false, reason: "no_item" };
    const u = this.objs[id].use;
    if (!u || u.item !== item || (this.opened.has(id) && !u.repeat)) return { ok: false, reason: "nothing" };
    if (!this.needsOk(u)) return { ok: false, reason: "not_yet", msg: tr(u.not_yet_msg || "", this.lang) };
    if (u.consume !== false) this.inventory.splice(this.inventory.indexOf(item), 1);
    this.opened.add(id);
    return { ok: true, effects: [{ open: id }, ...this.apply(u.on_use)] };
  }
  unlock(id, code, assist) {
    const g = this.guard(id); if (g) return g;
    const o = this.objs[id]; if (!o.lock || this.opened.has(id)) return { ok: false, reason: "no_lock" };
    const [lk, i, n] = this.lockNow(id);
    if (!this.needsOk(o.lock)) return { ok: false, reason: "not_yet", msg: tr(o.lock.not_yet_msg || "", this.lang) };
    const got = norm(code, lk.type), want = norm(lk.answer, lk.type);
    if (got !== want) { this.wrong++; const r = { ok: false, reason: "wrong" }; if (assist) r.correct = [...want].filter((c, k) => got[k] === c).length; return r; }
    if (i + 1 < n) { this.stage[id] = i + 1; this.animated.add(`${id}#${i + 1}`); const nx = o.lock.stages[i + 1]; return { ok: true, stage: i + 1, stages: n, next: { type: nx.type, length: nx.length }, effects: this.apply(lk.on_stage) }; }
    this.opened.add(id);
    return { ok: true, effects: [{ open: id }, ...this.apply(o.lock.on_open)] };
  }
  combine(a, b) {
    const g = this.guard(); if (g) return g;
    if (!this.inventory.includes(a) || !this.inventory.includes(b) || a === b) return { ok: false, reason: "no_item" };
    for (const c of this.t.combos || []) {
      if ((c.a === a && c.b === b) || (c.a === b && c.b === a)) {
        this.inventory = this.inventory.filter((x) => x !== a && x !== b); this.inventory.push(c.result); this.events.push("combo");
        return { ok: true, item: c.result };
      }
    }
    return { ok: false, reason: "no_combo" };
  }
  toggle(id) {
    const g = this.guard(id); if (g) return g;
    const o = this.objs[id]; if (!o.toggle) return { ok: false, reason: "nothing" };
    this.toggles[id] = (this.toggles[id] + 1) % o.toggle.states;
    let effects = [];
    for (const grp of this.t.toggle_groups || []) {
      if (this.solved_groups.has(grp.id)) continue;
      if (grp.objects.every((x, k) => this.toggles[x] === grp.solution[k])) { this.solved_groups.add(grp.id); effects = effects.concat(this.apply(grp.on_solve)); }
    }
    return { ok: true, effects };
  }
  hint(code) {
    const g = this.guard(); if (g) return g;
    code = String(code).trim().toUpperCase();
    const hs = (this.t.hints || {})[code]; if (!hs) return { ok: false, reason: "bad_code" };
    const lvl = this.hint_levels[code] || 0;
    if (lvl >= hs.length) return { ok: true, level: lvl, total: hs.length, text: tr(hs[hs.length - 1], this.lang), repeat: true };
    if (this.hints_used >= this.hint_quota) return { ok: false, reason: "no_quota" };
    this.hint_levels[code] = lvl + 1; this.hints_used++;
    return { ok: true, level: lvl + 1, total: hs.length, text: tr(hs[lvl], this.lang) };
  }
  consumable(kind) {
    const g = this.guard(); if (g) return g;
    if (kind === "hourglass") this.limit += 300; else if (kind === "hint_ticket") this.hint_quota++; else return { ok: false, reason: "unknown" };
    this.items_used.push(kind); return { ok: true };
  }
  bossStart(id) { const b = this.objs[id].boss; this.boss = { obj: id, phase: 0, phases: b.phases, spec: b }; this.bossRound(); }
  bossRound() { const s = this.boss.spec, syms = Object.keys(s.legend); this.boss.symbols = Array.from({ length: s.length || 3 }, () => syms[Math.floor(Math.random() * syms.length)]); this.boss.deadline = now() + s.phase_seconds; }
  bossAnswer(code) {
    const g = this.guard(); if (g) return g;
    if (!this.boss || this.boss.done) return { ok: false, reason: "no_boss" };
    const s = this.boss.spec;
    if (now() > this.boss.deadline) { this.limit -= s.penalty ?? 180; this.bossRound(); return { ok: false, reason: "timeout", boss: this.bossPublic() }; }
    const want = this.boss.symbols.map((x) => String(s.legend[x])).join("");
    if (norm(code, "digits") !== want) { this.limit -= s.wrong_penalty ?? 30; return { ok: false, reason: "wrong", boss: this.bossPublic() }; }
    this.boss.phase++;
    if (this.boss.phase >= this.boss.phases) { this.boss.done = true; this.events.push("boss_win"); return { ok: true, done: true, effects: this.apply(s.on_win), boss: this.bossPublic() }; }
    this.bossRound(); return { ok: true, boss: this.bossPublic() };
  }
  bossTimeout() { if (this.boss && !this.boss.done && now() > this.boss.deadline) { this.limit -= this.boss.spec.penalty ?? 180; this.bossRound(); } return { ok: true, boss: this.bossPublic() }; }
  talk(id) {
    const g = this.guard(id); if (g) return g;
    const n = this.talkNode(id); if (!n) return { ok: false, reason: "nothing" };
    this.talked.add(n.id);
    const r = { ok: true, node: n.id, who: n.who || "NPC", lines: tr(n.lines || [], this.lang), effects: this.apply(n.effects) };
    if (n.choices && !(n.id in this.choices)) r.choices = n.choices.map((c) => ({ id: c.id, label: tr(c.label, this.lang), final: !!c.effects }));
    return r;
  }
  choose(id, nid, cid) {
    const g = this.guard(id); if (g) return g;
    const n = (this.objs[id].talk || []).find((x) => x.id === nid), c = (n?.choices || []).find((x) => x.id === cid);
    if (!c || nid in this.choices) return { ok: false, reason: "nothing" };
    if (c.effects) this.choices[nid] = cid;
    return { ok: true, lines: tr(c.reply || [], this.lang), effects: this.apply(c.effects) };
  }
  abandon() { if (this.status === "playing") { this.status = "abandoned"; this.finished_at = now(); } return { ok: true }; }
  dispatch(a, b) {
    this.lang = b.lang || this.lang;
    const fn = {
      state: () => this.state(), inspect: () => this.inspect(b.obj), take: () => this.take(b.obj), use: () => this.use(b.item, b.obj),
      unlock: () => this.unlock(b.obj, b.code, b.assist), combine: () => this.combine(b.a, b.b), toggle: () => this.toggle(b.obj), hint: () => this.hint(b.code),
      consumable: () => this.consumable(b.kind), boss: () => this.bossAnswer(b.code), boss_timeout: () => this.bossTimeout(), abandon: () => this.abandon(),
      talk: () => this.talk(b.obj), choose: () => this.choose(b.obj, b.node, b.choice), pos: () => ({ ok: true, players: {}, rev: this.rev, status: this.status, remaining: this.remaining() }),
    }[a];
    if (!fn) return { ok: false, reason: "unknown_action" };
    const r = fn();
    if (a === "pos") return r;
    if (a !== "state") { if (r.ok) this.rev++; r.state = this.state(); }
    return r;
  }
}

// ------------------------------------------------------------------ 프로필·상점·업적 (store.py, achievements.py)
const SHOP = [
  { id: "hint_ticket", kind: "consumable", price: 80, icon: "📞" }, { id: "hourglass", kind: "consumable", price: 120, icon: "⏳" },
  { id: "magnifier", kind: "perk", price: 300, icon: "🔍" }, { id: "uv", kind: "perk", price: 400, icon: "🔦" }, { id: "map", kind: "perk", price: 250, icon: "🗺" },
  { id: "lantern_gold", kind: "cosmetic", slot: "lantern", price: 150, icon: "🏮" }, { id: "lantern_rose", kind: "cosmetic", slot: "lantern", price: 150, icon: "🌹" },
  { id: "lantern_mint", kind: "cosmetic", slot: "lantern", price: 150, icon: "🍃" }, { id: "lantern_moon", kind: "cosmetic", slot: "lantern", price: 300, icon: "🌙" },
  { id: "hands_leather", kind: "cosmetic", slot: "hands", price: 120, icon: "🧤" }, { id: "hands_lace", kind: "cosmetic", slot: "hands", price: 160, icon: "🤍" },
  { id: "hands_knight", kind: "cosmetic", slot: "hands", price: 260, icon: "🛡" }, { id: "hands_gold", kind: "cosmetic", slot: "hands", price: 0, icon: "✨", reward_only: true },
  { id: "outfit_cloak", kind: "cosmetic", slot: "outfit", price: 200, icon: "🧥" }, { id: "outfit_apron", kind: "cosmetic", slot: "outfit", price: 150, icon: "👗" },
  { id: "outfit_knight", kind: "cosmetic", slot: "outfit", price: 350, icon: "⚔" }, { id: "outfit_witch", kind: "cosmetic", slot: "outfit", price: 350, icon: "🧙" },
  { id: "outfit_royal", kind: "cosmetic", slot: "outfit", price: 0, icon: "👑", reward_only: true },
];
const THEMES5 = ["tower", "rose", "candy", "mirror", "midnight"];
const TITLES = ["novice", "sharp_mind", "swift", "daredevil", "archivist", "truth_seeker", "taleweaver", "witch_slayer", "regular", "legend"];
const nDiaries = (p) => Object.values(p.diaries || {}).reduce((a, v) => a + v.length, 0);
const ACH = [
  ["first_escape", "🗝", (p) => Object.keys(p.clears).length >= 1, { coins: 100, title: "novice" }],
  ["three_tales", "📚", (p) => Object.keys(p.clears).length >= 3, { coins: 200 }],
  ["all_tales", "👑", (p) => Object.keys(p.clears).length >= 5, { coins: 500, title: "taleweaver" }],
  ["no_hint", "🧠", (p, c) => !!(c && c.escaped && c.hints === 0), { coins: 150, title: "sharp_mind" }],
  ["speedrun", "⚡", (p, c) => !!(c && c.escaped && c.remaining >= c.limit * 0.5), { coins: 150, title: "swift" }],
  ["grade_s", "🌟", (p, c) => !!(c && c.grade === "S"), { coins: 200, cosmetic: "hands_gold" }],
  ["pure", "🕊", (p, c) => !!(c && c.escaped && !c.items.length), { coins: 80 }],
  ["last_second", "⏱", (p, c) => !!(c && c.escaped && c.remaining <= 60), { coins: 120, title: "daredevil" }],
  ["first_diary", "📜", (p) => nDiaries(p) >= 1, { coins: 50 }],
  ["archivist", "📖", (p) => nDiaries(p) >= 20, { coins: 300, title: "archivist" }],
  ["true_ending", "💎", (p) => Object.values(p.ending_kinds).some((v) => v.includes("true")), { coins: 250, title: "truth_seeker" }],
  ["bad_ending", "🥀", (p) => Object.values(p.ending_kinds).some((v) => v.includes("bad")), { coins: 60 }],
  ["all_true", "🏰", (p) => THEMES5.every((t) => (p.ending_kinds[t] || []).includes("true")), { coins: 1000, title: "legend", cosmetic: "outfit_royal" }],
  ["alchemist", "⚗", (p) => p.stats.combos >= 10, { coins: 100 }],
  ["witch_slayer", "🔮", (p) => p.stats.boss_wins >= 1, { coins: 300, title: "witch_slayer" }],
  ["persistent", "🔁", (p) => p.stats.fails >= 3, { coins: 100 }],
  ["regular", "☕", (p) => p.plays >= 10, { coins: 200, title: "regular" }],
  ["shopper", "🛍", (p) => p.cosmetics.length >= 3, { coins: 100 }],
  ...THEMES5.map((t) => [`diaries_${t}`, "📜", (p) => (p._dt?.[t] || 0) > 0 && (p.diaries[t] || []).length >= p._dt[t], { coins: 150 }, t]),
].map(([id, icon, check, reward, theme]) => ({ id, icon, check, reward, theme }));

function evaluate(p, ctx) {
  const got = [];
  for (const a of ACH) {
    if (p.achievements[a.id]) continue;
    let ok = false; try { ok = a.check(p, ctx); } catch { ok = false; }
    if (!ok) continue;
    p.achievements[a.id] = new Date().toISOString().slice(0, 10);
    p.coins += a.reward.coins || 0;
    if (a.reward.title && !p.titles.includes(a.reward.title)) p.titles.push(a.reward.title);
    if (a.reward.cosmetic && !p.cosmetics.includes(a.reward.cosmetic)) p.cosmetics.push(a.reward.cosmetic);
    got.push(a.id);
  }
  return got;
}
const KEY = "escape.offline.players";
const db = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const dbSave = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* 저장 불가 */ } };
const LOOK = { skin: 1, hair: 0, hair_color: "#4a2f1d", eyes: "#3b6ea5", outfit: "outfit_traveler", outfit_color: "#6b4a2b", hands: null, lantern: null };
const fresh = (name) => ({ name, coins: 200, perks: [], consumables: { hint_ticket: 1, hourglass: 0 }, tickets: [], cosmetics: [], look: { ...LOOK }, title: null, titles: [],
  clears: {}, records: {}, plays: 0, achievements: {}, diaries: {}, endings: {}, ending_kinds: {}, stats: { combos: 0, boss_wins: 0, fails: 0, hints: 0, escapes: 0 }, tutorial_done: false });
const pidOf = (n) => n.trim().toLowerCase().replace(/[^\p{L}\p{N}_-]/gu, "_").slice(0, 24);
async function profile(pid) {
  const p = db()[pid]; if (!p) return null;
  const q = { ...fresh(p.name), ...p, look: { ...LOOK, ...(p.look || {}) } };
  q._dt = Object.fromEntries((await allThemes()).map((t) => [t.id, Object.keys(t.diaries || {}).length]));
  return q;
}
function put(pid, p) { const d = db(); const { _dt, ...rest } = p; d[pid] = rest; dbSave(d); }
const strip = (p) => { const { _dt, ...rest } = p; return rest; };
async function unlocked(p, id) { const t = await load(id); return ((t.unlock || {}).clears || 0) <= Object.keys(p.clears).length || p.tickets.includes(id); }
function grade(esc, rem, lim, h) { if (!esc) return "F"; const f = rem / Math.max(1, lim); if (h === 0 && f >= 0.4) return "S"; if (h <= 1 && f >= 0.25) return "A"; return f >= 0.1 ? "B" : "C"; }

// ------------------------------------------------------------------ API 흉내
const SESS = {};
export async function offlineCall(method, path, body = {}, pid, lang) {
  const u = new URL(path, location.href), p = u.pathname.replace(/^.*\/api\//, "/api/");
  if (p === "/api/health") return { ok: true, version: "0.1.0", offline: true };
  if (p === "/api/login") {
    const name = String(body.name || "").trim();
    if (!/^[\p{L}\p{N} ._-]{2,16}$/u.test(name)) return { ok: false, reason: "bad_name" };
    const id = pidOf(name), d = db(), isNew = !d[id];
    if (isNew) { d[id] = fresh(name); dbSave(d); }
    return { ok: true, pid: id, new: isNew, profile: strip(await profile(id)) };
  }
  if (p.startsWith("/api/theme/")) return publicTheme(await load(p.split("/").pop()), lang);
  if (p === "/api/leaderboard") {
    const rows = Object.keys(db()).map((k) => db()[k]), themes = await allThemes(), out = {};
    for (const t of themes) out[t.id] = rows.filter((r) => (r.records || {})[t.id]?.length).map((r) => ({ name: r.name, title: r.title, ...r.records[t.id][0] })).sort((a, b) => (a.items > 0) - (b.items > 0) || a.time - b.time).slice(0, 10);
    return { ok: true, themes: out, titles: Object.fromEntries(themes.map((t) => [t.id, tr(t.title, lang)])),
      overall: rows.map((r) => ({ name: r.name, title: r.title, clears: Object.keys(r.clears || {}).length, achievements: Object.keys(r.achievements || {}).length, endings: Object.values(r.endings || {}).reduce((a, v) => a + v.length, 0) })).sort((a, b) => b.clears - a.clears || b.endings - a.endings || b.achievements - a.achievements) };
  }
  if (p === "/api/rooms") { const s = SESS[pid]; return { ok: true, pods: s ? [{ name: "(browser)", theme: s.theme, player: s.player, phase: "Running", node: "this browser", ip: null }] : [] }; }
  const prof = pid && await profile(pid);
  if (p === "/api/lobby") {
    if (!prof) return { ok: false, reason: "no_player" };
    const cards = [];
    for (const t of await allThemes()) {
      const c = card(t, lang); c.unlocked = await unlocked(prof, t.id); c.clears = prof.clears[t.id] || 0; c.best = (prof.records[t.id] || [])[0] || null;
      c.found_diaries = (prof.diaries[t.id] || []).length; c.seen_endings = prof.endings[t.id] || []; cards.push(c);
    }
    return { ok: true, profile: strip(prof), themes: cards, shop: SHOP, achievements: ACH.map((a) => ({ id: a.id, icon: a.icon, reward: a.reward, theme: a.theme })), titles: TITLES, session: sessPublic(pid), offline: true };
  }
  if (p === "/api/session") return { session: sessPublic(pid) };
  if (!prof) { const e = new Error("no_player"); e.code = 401; throw e; }
  const mut = (fn) => { const r = fn(prof); if (r.ok) { r.new_achievements = evaluate(prof, null); put(pid, prof); r.profile = strip(prof); } return r; };
  if (p === "/api/buy") return mut((q) => {
    const id = body.item; let price, kind, tid;
    if (id.startsWith("ticket_")) { tid = id.slice(7); price = cache[tid]?.ticket_price ?? 500; if (q.tickets.includes(tid)) return { ok: false, reason: "owned" }; kind = "ticket"; }
    else { const it = SHOP.find((s) => s.id === id); if (!it || it.reward_only) return { ok: false, reason: "unknown" }; price = it.price; kind = it.kind;
      if ((kind === "perk" && q.perks.includes(id)) || (kind === "cosmetic" && q.cosmetics.includes(id))) return { ok: false, reason: "owned" }; }
    if (q.coins < price) return { ok: false, reason: "no_coins" };
    q.coins -= price;
    if (kind === "ticket") q.tickets.push(tid); else if (kind === "perk") q.perks.push(id);
    else if (kind === "cosmetic") { q.cosmetics.push(id); q.look[SHOP.find((s) => s.id === id).slot] = id; } else q.consumables[id] = (q.consumables[id] || 0) + 1;
    return { ok: true };
  });
  if (p === "/api/look") return mut((q) => {
    for (const k of ["skin", "hair"]) if (k in body) q.look[k] = Math.max(0, Math.min(5, +body[k] || 0));
    for (const k of ["hair_color", "eyes", "outfit_color"]) if (/^#[0-9a-f]{6}$/i.test(body[k] || "")) q.look[k] = body[k];
    for (const s of ["lantern", "hands", "outfit"]) if (s in body) { const v = body[s]; if (!v || v === "outfit_traveler" || q.cosmetics.includes(v)) q.look[s] = v || LOOK[s]; }
    if ("title" in body && (body.title === null || q.titles.includes(body.title))) q.title = body.title;
    return { ok: true };
  });
  if (p === "/api/tutorial_done") return mut((q) => { q.tutorial_done = true; return { ok: true }; });
  if (p === "/api/reset") { const q = fresh(prof.name); put(pid, q); delete SESS[pid]; return { ok: true, profile: q }; }
  if (p === "/api/party/join") return { ok: false, reason: "offline_coop" };
  if (p === "/api/book") {
    if (!(await unlocked(prof, body.theme))) return { ok: false, reason: "locked" };
    SESS[pid] = { theme: body.theme, mode: "browser", player: prof.name, code: null, run: new Run(await load(body.theme), prof.perks, lang) };
    for (const [k, n] of Object.entries(body.use || {})) for (let i = 0; i < +n; i++) if ((prof.consumables[k] || 0) > 0) { prof.consumables[k]--; SESS[pid].run.consumable(k); }
    put(pid, prof);
    return { ok: true, session: sessPublic(pid), state: SESS[pid].run.state() };
  }
  if (p === "/api/consume") {
    const s = SESS[pid]; if (!s || (prof.consumables[body.kind] || 0) <= 0) return { ok: false, reason: "no_items" };
    prof.consumables[body.kind]--; put(pid, prof); return s.run.dispatch("consumable", { ...body, lang });
  }
  if (p.startsWith("/api/run/")) { const s = SESS[pid]; if (!s) return { ok: false, reason: "no_session" }; return s.run.dispatch(p.split("/").pop(), { ...body, lang }); }
  if (p === "/api/finish") {
    const s = SESS[pid]; if (!s) return { ok: false, reason: "no_session" };
    if (s.run.status === "playing") s.run.abandon();
    const st = s.run.state(); delete SESS[pid];
    return { ok: true, result: await finish(pid, prof, s.run.t, st, lang) };
  }
  return { ok: false, error: "unknown" };
}
function sessPublic(pid) { const s = SESS[pid]; return s ? { theme: s.theme, mode: s.mode, player: s.player, code: null, party: [s.player] } : null; }

async function finish(pid, p, t, st, lang) {
  const esc = st.status === "escaped", { limit, remaining } = st, elapsed = limit - remaining;
  let ending = null;
  if (esc) { const en = (t.endings || []).find((e) => e.id === st.ending) || (t.endings || []).slice(-1)[0]; if (en) ending = { id: en.id, kind: en.kind || "normal", title: tr(en.title, lang), lines: tr(en.lines || [], lang) }; }
  const before = new Set(); for (const x of await allThemes()) if (await unlocked(p, x.id)) before.add(x.id);
  p.plays++; const first = esc && !(t.id in p.clears), badges = [];
  p.stats.hints += st.hints_used; p.stats.combos += st.events.filter((e) => e === "combo").length; p.stats.boss_wins += st.events.filter((e) => e === "boss_win").length;
  const got = (p.diaries[t.id] ||= []); for (const d of st.diaries) if (!got.includes(d)) got.push(d);
  let coins, newEnding = false;
  if (esc) {
    p.stats.escapes++; coins = t.difficulty * 60 + Math.floor(remaining / 60) * 4;
    if (st.hints_used === 0) { coins += 80; badges.push("no_hint"); }
    if (!st.items_used.length) badges.push("no_item");
    if (first) { coins += 150; badges.push("first_clear"); }
    if (remaining >= limit * 0.5) badges.push("speedrun");
    if (ending) {
      const seen = (p.endings[t.id] ||= []); if (!seen.includes(ending.id)) { seen.push(ending.id); newEnding = true; coins += 100; }
      const kinds = (p.ending_kinds[t.id] ||= []); if (!kinds.includes(ending.kind)) kinds.push(ending.kind);
      if (ending.kind === "true") badges.push("true_ending");
    }
    p.clears[t.id] = (p.clears[t.id] || 0) + 1;
    const rec = { time: elapsed, hints: st.hints_used, items: st.items_used.length, grade: grade(true, remaining, limit, st.hints_used), date: new Date().toISOString().slice(0, 10), ending: ending?.kind || null };
    p.records[t.id] = [...(p.records[t.id] || []), rec].sort((a, b) => (a.items > 0) - (b.items > 0) || a.time - b.time).slice(0, 5);
  } else { p.stats.fails++; coins = 20; }
  p.coins += coins;
  const ctx = { escaped: esc, hints: st.hints_used, remaining, limit, items: st.items_used, grade: grade(esc, remaining, limit, st.hints_used), theme: t.id };
  const newAch = evaluate(p, ctx);
  const newly = []; for (const x of await allThemes()) if ((await unlocked(p, x.id)) && !before.has(x.id)) newly.push(x.id);
  put(pid, p);
  return { escaped: esc, elapsed, remaining, limit, hints: st.hints_used, items: st.items_used, grade: ctx.grade, coins, badges, first, newly_unlocked: newly,
    ending, new_ending: newEnding, diaries: got.length, diary_total: Object.keys(t.diaries || {}).length, new_achievements: newAch, profile: strip(p) };
}
