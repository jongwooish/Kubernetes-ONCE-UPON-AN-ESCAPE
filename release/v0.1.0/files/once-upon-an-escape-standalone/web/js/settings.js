// 플레이어 설정 (이 브라우저에만 저장)
const KEY = "escape.settings";
const DEFAULTS = { lang: null, speed: "normal", autoSkip: false, sens: 1.0, sound: true, gfx: "high", assist: false, seen: [] };
let mem = { ...DEFAULTS };
try { const raw = localStorage.getItem(KEY); if (raw) mem = { ...DEFAULTS, ...JSON.parse(raw) }; } catch { /* 기본값 */ }
function persist() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { /* 무시 */ } }
export const settings = new Proxy(mem, { set(o, k, v) { o[k] = v; persist(); return true; } });
export function markSeen(id) { if (!mem.seen.includes(id)) { mem.seen.push(id); persist(); } }
export const SPEEDS = { slow: 45, normal: 24, fast: 9, instant: 0 };
