// 테마 포스터 (SVG, 외부 이미지 없음)
const stars = (n, seed, h = 240) => {
  let s = seed, out = "";
  for (let i = 0; i < n; i++) {
    s = (s * 9301 + 49297) % 233280; const x = (s / 233280) * 300;
    s = (s * 9301 + 49297) % 233280; const y = (s / 233280) * h;
    s = (s * 9301 + 49297) % 233280; const r = 0.4 + (s / 233280) * 1.4;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${(0.4 + r / 3).toFixed(2)}"/>`;
  }
  return out;
};

const frame = (id, inner, title) => `
<svg viewBox="0 0 300 400" xmlns="http://www.w3.org/2000/svg">
  <defs>${inner.defs || ""}</defs>
  ${inner.body}
  <rect x="8" y="8" width="284" height="384" fill="none" stroke="#e8c77a" stroke-width="1.5" opacity=".7"/>
  <rect x="14" y="14" width="272" height="372" fill="none" stroke="#e8c77a" stroke-width=".6" opacity=".45"/>
  <text x="150" y="372" text-anchor="middle" font-family="Cinzel, serif" font-size="11" letter-spacing="4" fill="#e8c77a" opacity=".85">${title}</text>
</svg>`;

const P = {
  tower: () => frame("tower", {
    defs: `<linearGradient id="tw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1440"/><stop offset="1" stop-color="#3b2a6b"/></linearGradient>
           <radialGradient id="tw-moon"><stop offset="0" stop-color="#fff6d8"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>`,
    body: `<rect width="300" height="400" fill="url(#tw-sky)"/>${stars(70, 3)}
      <circle cx="225" cy="80" r="70" fill="url(#tw-moon)" opacity=".5"/><circle cx="225" cy="80" r="26" fill="#fff3cc"/>
      <path d="M0 330 Q60 300 110 320 T220 310 T300 320 V400 H0Z" fill="#0a1a12"/>
      <path d="M118 340 L126 120 L174 120 L182 340Z" fill="#3d3550"/><path d="M110 125 L150 60 L190 125Z" fill="#5a2a48"/>
      <rect x="118" y="118" width="64" height="10" fill="#2a2338"/>
      <circle cx="150" cy="160" r="14" fill="#ffcf7a"/><circle cx="150" cy="160" r="14" fill="none" stroke="#2a2338" stroke-width="3"/>
      <path d="M150 174 C140 210 165 240 148 280 C135 310 160 330 150 360" stroke="#f2c14e" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M0 360 Q80 340 150 355 T300 350 V400 H0Z" fill="#050d09"/>`,
  }, "THE HIGH TOWER"),

  rose: () => frame("rose", {
    defs: `<radialGradient id="ro-bg" cx=".5" cy=".45"><stop offset="0" stop-color="#5a1a35"/><stop offset="1" stop-color="#12060c"/></radialGradient>
           <linearGradient id="ro-glass" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient>`,
    body: `<rect width="300" height="400" fill="url(#ro-bg)"/>
      <circle cx="150" cy="190" r="110" fill="#ff5a8a" opacity=".12"/>
      <rect x="95" y="290" width="110" height="18" rx="3" fill="#3a2418"/><rect x="85" y="306" width="130" height="10" rx="3" fill="#2a180f"/>
      <path d="M150 285 L150 200" stroke="#2f6a3a" stroke-width="4"/><path d="M150 245 q-22 -6 -26 -20 q18 2 26 20" fill="#2f6a3a"/>
      <g transform="translate(150 190)"><circle r="22" fill="#c2184f"/><path d="M-16 -4 q16 -26 32 0 q-16 12 -32 0" fill="#e0336b"/><path d="M-8 -8 q8 -12 16 0 q-8 6 -16 0" fill="#ff5a8a"/></g>
      <path d="M100 290 V170 a50 50 0 0 1 100 0 V290" fill="url(#ro-glass)" stroke="#fff" stroke-opacity=".4"/>
      <path d="M128 265 q4 -8 10 -6 q-2 8 -10 6" fill="#c2184f"/><path d="M168 278 q5 -7 10 -4 q-3 7 -10 4" fill="#c2184f"/>
      ${stars(25, 11, 120)}`,
  }, "THE CURSED ROSE"),

  candy: () => frame("candy", {
    defs: `<linearGradient id="ca-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#160a10"/><stop offset="1" stop-color="#3a1414"/></linearGradient>
           <radialGradient id="ca-win"><stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient>`,
    body: `<rect width="300" height="400" fill="url(#ca-bg)"/>
      <path d="M0 120 L20 60 L35 120 M260 130 L280 50 L300 130" fill="#0a0507"/>
      <path d="M60 300 V190 L150 110 L240 190 V300Z" fill="#8a4a2a"/>
      <path d="M50 195 L150 100 L250 195" stroke="#f6e7d0" stroke-width="12" fill="none" stroke-linecap="round"/>
      ${[0, 1, 2, 3, 4].map((i) => `<circle cx="${75 + i * 37}" cy="190" r="8" fill="${["#ff5a8a", "#7ad7ff", "#ffe66a", "#9cff7a", "#ff5a8a"][i]}"/>`).join("")}
      <rect x="125" y="230" width="50" height="70" rx="25" fill="#3a1a0a"/><circle cx="165" cy="268" r="3" fill="#e8c77a"/>
      <rect x="78" y="215" width="34" height="30" fill="#ffcc66"/><rect x="188" y="215" width="34" height="30" fill="#ffcc66"/>
      <circle cx="95" cy="230" r="40" fill="url(#ca-win)" opacity=".6"/><circle cx="205" cy="230" r="40" fill="url(#ca-win)" opacity=".6"/>
      <path d="M190 220 q8 10 16 0" stroke="#3a1a0a" stroke-width="3" fill="none"/>
      ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${60 + i * 30}" y="300" width="20" height="8" rx="4" fill="#f6e7d0" opacity=".8" transform="rotate(${i * 13} ${70 + i * 30} 304)"/>`).join("")}
      <path d="M0 320 Q150 300 300 330 V400 H0Z" fill="#0a0507"/>`,
  }, "THE CANDY HOUSE"),

  mirror: () => frame("mirror", {
    defs: `<linearGradient id="mi-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d1a33"/><stop offset="1" stop-color="#05070f"/></linearGradient>
           <linearGradient id="mi-gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe6ff"/><stop offset=".5" stop-color="#5a7aa8"/><stop offset="1" stop-color="#9fc4ff"/></linearGradient>`,
    body: `<rect width="300" height="400" fill="url(#mi-bg)"/>
      <ellipse cx="150" cy="185" rx="78" ry="110" fill="#c9a24a"/><ellipse cx="150" cy="185" rx="66" ry="98" fill="url(#mi-gl)"/>
      <path d="M150 120 L138 160 L162 175 L146 230 M138 160 L110 150 M162 175 L196 190" stroke="#fff" stroke-width="1.6" fill="none" opacity=".85"/>
      <path d="M160 120 L178 118 L170 140Z" fill="#05070f"/>
      <path d="M150 300 a12 12 0 1 0 0.1 0" fill="#c2184f"/><path d="M150 286 q4 -8 10 -10" stroke="#2f6a3a" stroke-width="3" fill="none"/>
      ${[[50, 90], [250, 110], [60, 300], [240, 290]].map(([x, y]) => `<path d="M${x} ${y - 8} L${x + 3} ${y} L${x} ${y + 8} L${x - 3} ${y}Z" fill="#cfe6ff" opacity=".8"/>`).join("")}
      <text x="150" y="335" text-anchor="middle" font-family="Cinzel, serif" font-size="14" fill="#cfe6ff" opacity=".6" transform="scale(-1 1) translate(-300 0)">TRUTH</text>`,
  }, "HALL OF MIRRORS"),

  midnight: () => frame("midnight", {
    defs: `<radialGradient id="md-bg" cx=".5" cy=".35"><stop offset="0" stop-color="#2b2a6b"/><stop offset="1" stop-color="#07061a"/></radialGradient>`,
    body: `<rect width="300" height="400" fill="url(#md-bg)"/>${stars(60, 21, 400)}
      <circle cx="150" cy="150" r="78" fill="#e8c77a"/><circle cx="150" cy="150" r="70" fill="#1a1440"/>
      ${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<rect x="148" y="86" width="4" height="10" fill="#e8c77a" transform="rotate(${i * 30} 150 150)"/>`; }).join("")}
      <line x1="150" y1="150" x2="150" y2="95" stroke="#e8c77a" stroke-width="4" stroke-linecap="round"/>
      <line x1="150" y1="150" x2="146" y2="104" stroke="#fff3cc" stroke-width="2" stroke-linecap="round"/>
      <circle cx="150" cy="150" r="5" fill="#e8c77a"/>
      <path d="M118 300 q8 -36 40 -40 q14 -2 22 8 l10 18 q-30 6 -40 16 q-14 12 -32 -2z" fill="#bfe3ff" opacity=".85"/>
      <path d="M128 296 q6 -24 30 -28" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>
      <path d="M40 360 q110 -40 220 0" stroke="#c77dff" stroke-width="1.5" fill="none" opacity=".5"/>`,
  }, "THE MIDNIGHT BALL"),
};

export function poster(id) { return (P[id] || P.tower)(); }
