// 효과음: 외부 파일 없이 Web Audio 로 합성
import { settings } from "./settings.js";
let ctx = null;
function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return ctx; }

function tone(freq, dur, { type = "sine", vol = 0.15, slide = 0, delay = 0 } = {}) {
  if (!settings.sound) return;
  const a = ac(), t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, { vol = 0.12, freq = 800, delay = 0 } = {}) {
  if (!settings.sound) return;
  const a = ac(), t = a.currentTime + delay;
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = "bandpass"; f.frequency.value = freq; g.gain.value = vol;
  s.buffer = buf; s.connect(f).connect(g).connect(a.destination); s.start(t);
}

export const sfx = {
  click: () => tone(900, 0.05, { type: "square", vol: 0.05 }),
  dial: () => tone(1400, 0.03, { type: "triangle", vol: 0.06 }),
  unlock: () => { tone(660, 0.12, { type: "triangle" }); tone(990, 0.25, { type: "triangle", delay: 0.1 }); noise(0.08, { freq: 3000, vol: 0.08 }); },
  wrong: () => { tone(160, 0.25, { type: "sawtooth", vol: 0.08 }); tone(120, 0.3, { type: "sawtooth", vol: 0.08, delay: 0.12 }); },
  pickup: () => { tone(880, 0.08, { type: "sine" }); tone(1320, 0.18, { type: "sine", delay: 0.07 }); },
  door: () => { noise(0.9, { freq: 260, vol: 0.18 }); tone(90, 0.9, { type: "sawtooth", vol: 0.04, slide: -30 }); },
  combine: () => { [523, 659, 784].forEach((f, i) => tone(f, 0.15, { delay: i * 0.07 })); },
  reveal: () => { [392, 523, 659, 1046].forEach((f, i) => tone(f, 0.3, { type: "triangle", vol: 0.1, delay: i * 0.09 })); },
  hint: () => { tone(440, 0.12, { type: "square", vol: 0.05 }); tone(440, 0.12, { type: "square", vol: 0.05, delay: 0.25 }); },
  tick: () => tone(2000, 0.02, { type: "square", vol: 0.03 }),
  boss: () => { tone(110, 0.8, { type: "sawtooth", vol: 0.1, slide: -40 }); noise(0.6, { freq: 400, vol: 0.12 }); },
  hit: () => { tone(300, 0.1, { type: "square", vol: 0.08, slide: 600 }); noise(0.15, { freq: 2000 }); },
  escape: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.5, { type: "triangle", vol: 0.12, delay: i * 0.12 })); },
  fail: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, { type: "sine", vol: 0.1, delay: i * 0.18 })); },
};

// ------------------------------------------------------------------ 구역별 환경음 (바람·벽난로·물방울·시계·저음·무도회)
let amb = null;
export function ambient(kinds = []) {
  stopAmbient();
  if (!settings.sound || !kinds.length) return;
  const a = ac(), master = a.createGain(); master.gain.value = 0; master.connect(a.destination);
  master.gain.linearRampToValueAtTime(0.9, a.currentTime + 2);
  const nodes = [], timers = [];
  const loopNoise = (filterType, freq, vol, q = 1) => {
    const buf = a.createBuffer(1, a.sampleRate * 4, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(); s.buffer = buf; s.loop = true;
    const f = a.createBiquadFilter(); f.type = filterType; f.frequency.value = freq; f.Q.value = q;
    const g = a.createGain(); g.gain.value = vol;
    s.connect(f).connect(g).connect(master); s.start(); nodes.push(s);
    return { f, g };
  };
  for (const k of kinds) {
    if (k === "wind") {
      const w = loopNoise("bandpass", 400, 0.05, 0.7);
      const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 0.08; lg.gain.value = 250;
      lfo.connect(lg).connect(w.f.frequency); lfo.start(); nodes.push(lfo);
    }
    if (k === "fire") {
      loopNoise("lowpass", 500, 0.04);
      timers.push(setInterval(() => { if (Math.random() < 0.6) { const t = a.currentTime; const o = a.createBufferSource(); const b = a.createBuffer(1, 600, a.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); o.buffer = b; const g = a.createGain(); g.gain.value = 0.08 * Math.random(); o.connect(g).connect(master); o.start(t); } }, 140));
    }
    if (k === "drip") timers.push(setInterval(() => { if (Math.random() < 0.35) { const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(1400 + Math.random() * 900, t); o.frequency.exponentialRampToValueAtTime(400, t + 0.12); g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g).connect(master); o.start(t); o.stop(t + 0.25); } }, 700));
    if (k === "clock") timers.push(setInterval(() => { const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = "square"; o.frequency.value = 2400; g.gain.setValueAtTime(0.012, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03); o.connect(g).connect(master); o.start(t); o.stop(t + 0.04); }, 1000));
    if (k === "drone") for (const fr of [55, 82.4]) { const o = a.createOscillator(), g = a.createGain(); o.type = "sawtooth"; o.frequency.value = fr; const f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 180; g.gain.value = 0.025; o.connect(f).connect(g).connect(master); o.start(); nodes.push(o); }
    if (k === "ball") {
      const chords = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]]; let i = 0;
      const play = () => { const t = a.currentTime; for (const fr of chords[i++ % 4]) { const o = a.createOscillator(), g = a.createGain(); o.type = "triangle"; o.frequency.value = fr; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.018, t + 0.4); g.gain.linearRampToValueAtTime(0.0001, t + 2.6); o.connect(g).connect(master); o.start(t); o.stop(t + 2.7); } };
      play(); timers.push(setInterval(play, 2600));
    }
    if (k === "birds") timers.push(setInterval(() => { if (Math.random() < 0.3) { const t = a.currentTime; for (let j = 0; j < 3; j++) { const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(2600 + Math.random() * 800, t + j * 0.09); o.frequency.exponentialRampToValueAtTime(1800, t + j * 0.09 + 0.07); g.gain.setValueAtTime(0.015, t + j * 0.09); g.gain.exponentialRampToValueAtTime(0.0001, t + j * 0.09 + 0.08); o.connect(g).connect(master); o.start(t + j * 0.09); o.stop(t + j * 0.09 + 0.1); } } }, 1500));
  }
  amb = { master, nodes, timers };
}
export function stopAmbient() {
  if (!amb) return;
  const { master, nodes, timers } = amb; amb = null;
  timers.forEach(clearInterval);
  try { master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8); } catch { /* 무시 */ }
  setTimeout(() => { nodes.forEach((n) => { try { n.stop(); } catch { /* 이미 멈춤 */ } }); master.disconnect(); }, 900);
}
// 돌발 연출용 효과음
export const fxs = {
  thunder: () => { noise(1.6, { vol: 0.35, freq: 120 }); noise(0.4, { vol: 0.2, freq: 600, delay: 0.05 }); },
  creak: () => tone(110, 0.9, { type: "sawtooth", vol: 0.05, slide: -40 }),
  whisper: () => { noise(1.2, { vol: 0.06, freq: 2400 }); tone(300, 1.2, { type: "sine", vol: 0.02, slide: -120 }); },
  chime: () => { [1320, 1760, 2093].forEach((f, i) => tone(f, 0.6, { type: "sine", vol: 0.06, delay: i * 0.12 })); },
  bell: () => { [0, 1.1, 2.2].forEach((d) => { tone(196, 2.2, { type: "sine", vol: 0.12, delay: d }); tone(392, 1.6, { type: "sine", vol: 0.05, delay: d }); }); },
};
