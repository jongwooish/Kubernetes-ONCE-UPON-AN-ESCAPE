// 대사 플레이어: 타이핑, 건너뛰기(요약), 자동 진행, 로그
import { t } from "./i18n.js";
import { settings, SPEEDS } from "./settings.js";

const BASE = { NARR: { name: "", color: "#cdbfa6" }, SYSTEM: { name: "SYSTEM", color: "#e8c77a" } };
const $ = (id) => document.getElementById(id);

/** scene: {title, subtitle, lines:[{who,text,fx}], summary:[...]}, speakers: {KEY:{name,color}} */
export function playScene(scene, { speakers = {}, autoSkip = false, onFx = () => {}, portraits = {}, left = [] } = {}) {
  return new Promise((resolve) => {
    const SP = { ...BASE, ...speakers };
    const root = $("dialogue"), box = $("dlg-box"), title = $("dlg-title");
    const speakerEl = $("dlg-speaker"), textEl = $("dlg-text");
    const logEl = $("dlg-log"), logBody = $("dlg-log-body"), summaryEl = $("dlg-summary");
    const history = [];
    let i = -1, typing = false, timer = null, auto = false, autoTimer = null, mode = "lines", full = "";

    root.classList.remove("hidden"); box.classList.remove("hidden");
    // 화자 초상화 (왼쪽 = 나, 오른쪽 = 상대)
    const pts = $("dlg-portraits"), slot = { L: pts.querySelector(".left"), R: pts.querySelector(".right") };
    const shown = { L: null, R: null };
    slot.L.innerHTML = slot.R.innerHTML = ""; slot.L.className = "pt left"; slot.R.className = "pt right";
    function portrait(who) {
      const svg = portraits[who];
      if (!svg) { slot.L.classList.remove("active"); slot.R.classList.remove("active"); return; }
      const side = left.includes(who) ? "L" : "R", other = side === "L" ? "R" : "L";
      if (shown[side] !== who) {
        shown[side] = who; slot[side].innerHTML = svg + `<span>${(SP[who] || {}).name || ""}</span>`;
        slot[side].classList.remove("enter"); void slot[side].offsetWidth; slot[side].classList.add("enter", "on");
      }
      slot[side].classList.add("active"); slot[other].classList.remove("active");
    }
    summaryEl.classList.add("hidden"); logEl.classList.add("hidden");
    title.innerHTML = `${scene.title || ""}${scene.subtitle ? `<small>${scene.subtitle}</small>` : ""}`;
    requestAnimationFrame(() => title.classList.add("show"));

    function finish() {
      clearTimeout(timer); clearTimeout(autoTimer);
      window.removeEventListener("keydown", onKey, true);
      box.removeEventListener("click", advance); summaryEl.removeEventListener("click", finish);
      title.classList.remove("show"); root.classList.add("hidden");
      slot.L.className = "pt left"; slot.R.className = "pt right";
      resolve();
    }
    function showSummary() {
      clearTimeout(timer); clearTimeout(autoTimer); mode = "summary";
      box.classList.add("hidden");
      summaryEl.innerHTML = `<b>── ${t("skipped")} ──</b><ul>${(scene.summary || []).map((s) => `<li>${s}</li>`).join("")}</ul>`;
      summaryEl.classList.remove("hidden"); summaryEl.addEventListener("click", finish);
      if (!(scene.summary || []).length) finish();
    }
    function typeLine(line) {
      const sp = SP[line.who] || { name: line.who, color: "#fff" };
      speakerEl.textContent = sp.name; speakerEl.style.color = sp.color;
      portrait(line.who);
      textEl.className = line.who === "NARR" ? "narr" : "";
      box.style.borderTopColor = sp.color;
      if (line.fx) { onFx(line.fx); if (line.fx === "glitch") { box.classList.remove("fx-glitch"); void box.offsetWidth; box.classList.add("fx-glitch"); } }
      full = line.text;
      history.push(`<div><b style="color:${sp.color}">${sp.name}</b> ${full}</div>`);
      const delay = SPEEDS[settings.speed] ?? 24;
      if (!delay) { textEl.textContent = full; typing = false; scheduleAuto(); return; }
      typing = true; let n = 0; textEl.textContent = "";
      const step = () => { n++; textEl.textContent = full.slice(0, n); if (n < full.length) timer = setTimeout(step, delay); else { typing = false; scheduleAuto(); } };
      step();
    }
    function scheduleAuto() { clearTimeout(autoTimer); if (auto) autoTimer = setTimeout(advance, Math.max(1500, full.length * 60)); }
    function advance() {
      if (mode !== "lines") return;
      if (typing) { clearTimeout(timer); textEl.textContent = full; typing = false; scheduleAuto(); return; }
      i++; if (i >= scene.lines.length) { finish(); return; }
      typeLine(scene.lines[i]);
    }
    function flash(msg) { const el = $("toast"); el.textContent = msg; el.classList.remove("hidden"); clearTimeout(flash.t); flash.t = setTimeout(() => el.classList.add("hidden"), 1200); }
    function onKey(e) {
      const k = e.key.toLowerCase(); e.stopPropagation();
      if (mode === "summary") { if (k === "enter" || k === " ") { e.preventDefault(); finish(); } return; }
      if (mode === "log") { if (["enter", " ", "l", "escape"].includes(k)) { e.preventDefault(); logEl.classList.add("hidden"); mode = "lines"; } return; }
      if (k === "enter" || k === " ") { e.preventDefault(); advance(); }
      else if (k === "s") showSummary();
      else if (k === "a") { auto = !auto; flash(t(auto ? "auto_on" : "auto_off")); if (auto && !typing) scheduleAuto(); else clearTimeout(autoTimer); }
      else if (k === "l") { logBody.innerHTML = history.join(""); logEl.classList.remove("hidden"); mode = "log"; }
    }
    window.addEventListener("keydown", onKey, true);
    box.addEventListener("click", advance);
    if (autoSkip) showSummary(); else setTimeout(advance, 600);
  });
}
