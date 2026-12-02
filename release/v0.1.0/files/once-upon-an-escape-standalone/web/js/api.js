import { getLang } from "./i18n.js";
import { offlineCall } from "./offline.js";

// 웹판(GitHub Pages): 서버 없이 브라우저 안에서 돈다
export const OFFLINE = !!window.ESCAPE_STATIC;

// 이 브라우저의 플레이어 (닉네임 로그인 후 서버가 준 pid)
let PID = null;
try { PID = localStorage.getItem("escape.pid"); } catch { /* 저장소 없음 */ }
export function setPlayer(pid) { PID = pid; try { pid ? localStorage.setItem("escape.pid", pid) : localStorage.removeItem("escape.pid"); } catch { /* 무시 */ } }
export function getPlayer() { return PID; }

async function call(method, path, body) {
  if (OFFLINE) return offlineCall(method, path, body || {}, PID, getLang());
  const sep = path.includes("?") ? "&" : "?";
  const headers = body ? { "Content-Type": "application/json" } : {};
  if (PID) headers["X-Player"] = encodeURIComponent(PID);
  const res = await fetch(`${path}${sep}lang=${encodeURIComponent(getLang())}`, {
    method, headers, body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) { const e = new Error("no_player"); e.code = 401; throw e; }
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

export const api = {
  login: (name) => call("POST", "/api/login", { name }),
  lobby: () => call("GET", "/api/lobby"),
  theme: (id) => call("GET", `/api/theme/${id}`),
  rooms: () => call("GET", "/api/rooms"),
  leaderboard: () => call("GET", "/api/leaderboard"),
  buy: (item) => call("POST", "/api/buy", { item }),
  look: (look) => call("POST", "/api/look", look),
  tutorialDone: () => call("POST", "/api/tutorial_done", {}),
  reset: () => call("POST", "/api/reset", {}),
  book: (theme, use) => call("POST", "/api/book", { theme, use }),
  join: (code) => call("POST", "/api/party/join", { code }),
  finish: () => call("POST", "/api/finish", {}),
  consume: (kind) => call("POST", "/api/consume", { kind }),
  run: (action, body = {}) => call("POST", `/api/run/${action}`, body),
};
