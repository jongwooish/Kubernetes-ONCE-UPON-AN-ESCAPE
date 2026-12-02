// 대사 초상화: 화자마다 SVG 흉상. 플레이어는 내 캐릭터 외형(피부·머리·의상 색)을 그대로 쓴다
import { SKINS } from "./avatar.js";

const W = 220, H = 260;
const wrap = (inner, bg = "#2a1d2e") => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="gl" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs>
  <ellipse cx="110" cy="120" rx="105" ry="120" fill="${bg}" opacity=".55"/><ellipse cx="110" cy="110" rx="100" ry="110" fill="url(#gl)"/>${inner}</svg>`;

// 공통 사람 흉상
function human({ skin = "#eac2a0", hair = "#4a2f1d", style = 0, outfit = "#6b4a2b", eyes = "#3b6ea5", extra = "", beard = false, mouth = "smile" }) {
  const hairBack = {
    0: `<path d="M62 112 Q60 40 110 38 Q160 40 158 112 L150 100 Q148 62 110 60 Q72 62 70 100Z" fill="${hair}"/>`,
    1: `<path d="M58 118 Q52 36 110 34 Q168 36 162 118 L168 210 Q140 190 150 120 Q146 66 110 62 Q74 66 70 120 Q80 190 52 210Z" fill="${hair}"/>`,
    2: `<circle cx="110" cy="40" r="24" fill="${hair}"/><path d="M62 108 Q60 44 110 42 Q160 44 158 108 L150 96 Q146 64 110 62 Q74 64 70 96Z" fill="${hair}"/>`,
    3: `<path d="M150 70 Q190 90 176 170 Q166 120 150 100Z" fill="${hair}"/><path d="M62 108 Q60 42 110 40 Q160 42 158 108 L150 96 Q146 64 110 62 Q74 64 70 96Z" fill="${hair}"/>`,
    4: `<path d="M56 140 Q50 40 110 38 Q170 40 164 140 L150 140 Q150 66 110 62 Q70 66 70 140Z" fill="${hair}"/>`,
    5: `${[60, 80, 100, 120, 140, 160].map((x, i) => `<circle cx="${x}" cy="${58 + (i % 2) * 10}" r="20" fill="${hair}"/>`).join("")}<circle cx="64" cy="96" r="16" fill="${hair}"/><circle cx="156" cy="96" r="16" fill="${hair}"/>`,
  }[style] || "";
  return `
   <path d="M30 260 Q34 196 80 182 L140 182 Q186 196 190 260Z" fill="${outfit}"/><path d="M30 260 Q34 196 80 182 L140 182 Q186 196 190 260Z" fill="url(#sh)"/>
   <rect x="96" y="150" width="28" height="38" rx="10" fill="${skin}"/>
   ${hairBack}
   <ellipse cx="110" cy="112" rx="44" ry="52" fill="${skin}"/>
   <ellipse cx="92" cy="114" rx="7" ry="8" fill="#fff"/><ellipse cx="128" cy="114" rx="7" ry="8" fill="#fff"/>
   <circle cx="93" cy="115" r="4.5" fill="${eyes}"/><circle cx="129" cy="115" r="4.5" fill="${eyes}"/>
   <circle cx="94" cy="113" r="1.4" fill="#fff"/><circle cx="130" cy="113" r="1.4" fill="#fff"/>
   <path d="M84 102 Q92 98 100 102 M120 102 Q128 98 136 102" stroke="${hair}" stroke-width="3" fill="none" stroke-linecap="round"/>
   <ellipse cx="86" cy="132" rx="7" ry="4" fill="#ff8a8a" opacity=".25"/><ellipse cx="134" cy="132" rx="7" ry="4" fill="#ff8a8a" opacity=".25"/>
   ${mouth === "smile" ? `<path d="M100 140 Q110 148 120 140" stroke="#8a3a3a" stroke-width="3" fill="none" stroke-linecap="round"/>` : `<path d="M100 144 L120 144" stroke="#6a2a2a" stroke-width="3" stroke-linecap="round"/>`}
   ${style === 0 || style === 2 || style === 3 ? `<path d="M68 96 Q80 66 110 64 Q140 66 152 96 Q130 78 110 82 Q90 78 68 96Z" fill="${hair}"/>` : ""}
   ${style === 1 || style === 4 ? `<path d="M66 100 Q76 62 110 60 Q146 62 154 100 Q128 76 104 84 Q84 86 66 100Z" fill="${hair}"/>` : ""}
   ${beard ? `<path d="M68 120 Q70 200 110 214 Q150 200 152 120 Q140 160 110 160 Q80 160 68 120Z" fill="#eeeae2"/>` : ""}
   ${extra}`;
}

const P = {
  player: (look = {}) => wrap(human({ skin: SKINS[look.skin ?? 1], hair: look.hair_color || "#4a2f1d", style: look.hair ?? 0, outfit: look.outfit_color || "#6b4a2b", eyes: look.eyes || "#3b6ea5",
    extra: look.outfit === "outfit_witch" ? `<path d="M60 74 L110 -6 L160 74Z" fill="#241b33"/><ellipse cx="110" cy="74" rx="70" ry="10" fill="#241b33"/>` : look.outfit === "outfit_royal" ? `<path d="M84 58 L90 38 L100 52 L110 32 L120 52 L130 38 L136 58Z" fill="#d4a843"/>` : "" }), "#2b2340"),
  raven: () => wrap(`<path d="M50 230 Q40 140 90 100 Q100 60 140 64 Q176 70 172 108 L200 120 L168 126 Q170 190 140 230Z" fill="#14161e"/>
    <path d="M150 70 Q130 90 140 120" stroke="#2c3346" stroke-width="5" fill="none"/><circle cx="150" cy="96" r="7" fill="#e8c77a"/><circle cx="151" cy="96" r="3" fill="#000"/>
    <path d="M70 160 Q100 150 130 170 M66 190 Q100 178 134 196" stroke="#2c3346" stroke-width="4" fill="none"/>`, "#1c2a3c"),
  beast: () => wrap(`<path d="M28 260 Q30 190 76 176 L144 176 Q190 190 192 260Z" fill="#3a2a5a"/>
    <path d="M56 70 Q40 30 66 20 Q70 50 84 62Z M164 70 Q180 30 154 20 Q150 50 136 62Z" fill="#d9cfb6"/>
    <ellipse cx="110" cy="116" rx="62" ry="66" fill="#6b4a2e"/><path d="M48 120 Q40 170 70 190 L150 190 Q180 170 172 120 Q160 160 110 166 Q60 160 48 120Z" fill="#5a3c22"/>
    <ellipse cx="110" cy="146" rx="26" ry="18" fill="#8a6a4a"/><ellipse cx="110" cy="134" rx="10" ry="7" fill="#2a1a10"/>
    <ellipse cx="88" cy="108" rx="8" ry="6" fill="#ffd27a"/><ellipse cx="132" cy="108" rx="8" ry="6" fill="#ffd27a"/><circle cx="88" cy="108" r="3" fill="#000"/><circle cx="132" cy="108" r="3" fill="#000"/>
    <path d="M100 156 L104 166 L108 156 M112 156 L116 166 L120 156" fill="#f4efe6"/>`, "#2a1d2e"),
  mirror: () => wrap(`<ellipse cx="110" cy="124" rx="78" ry="104" fill="#d4a843"/><ellipse cx="110" cy="124" rx="66" ry="92" fill="#9fb8d8"/>
    <ellipse cx="110" cy="124" rx="66" ry="92" fill="url(#gl)"/><ellipse cx="110" cy="112" rx="30" ry="38" fill="#e6f0ff" opacity=".55"/>
    <ellipse cx="98" cy="106" rx="6" ry="3" fill="#1c2440"/><ellipse cx="122" cy="106" rx="6" ry="3" fill="#1c2440"/><path d="M100 130 Q110 136 120 130" stroke="#1c2440" stroke-width="2.5" fill="none"/>
    <circle cx="110" cy="26" r="10" fill="#d4a843"/>`, "#1c2440"),
  witch: () => wrap(human({ skin: "#cfd8c4", hair: "#c8ccd4", style: 1, outfit: "#3a1f4a", eyes: "#7a2a8a", mouth: "flat",
    extra: `<path d="M50 70 L104 -10 Q120 30 170 70Z" fill="#1c1426"/><ellipse cx="110" cy="72" rx="80" ry="12" fill="#1c1426"/><path d="M122 140 Q126 150 120 152" stroke="#6a5a5a" stroke-width="2" fill="none"/>` }), "#241830"),
  queen: () => wrap(human({ skin: "#f4e2d6", hair: "#1a1214", style: 4, outfit: "#4a1630", eyes: "#4a2a6a", mouth: "flat",
    extra: `<path d="M78 60 L84 30 L96 50 L110 22 L124 50 L136 30 L142 60Z" fill="#d4a843"/><circle cx="110" cy="40" r="5" fill="#c0182e"/><path d="M52 190 Q110 150 168 190 L168 200 Q110 168 52 200Z" fill="#e8e0d0"/>` }), "#2a1424"),
  godmother: () => wrap(human({ skin: "#f6e0d2", hair: "#f2f2ff", style: 2, outfit: "#6a8ad8", eyes: "#3a6ac8",
    extra: `<circle cx="110" cy="110" r="100" fill="#bfe8ff" opacity=".08"/>${[[40, 50], [176, 70], [60, 200], [170, 180], [30, 130]].map(([x, y]) => `<path d="M${x} ${y - 8} L${x + 2} ${y - 2} L${x + 8} ${y} L${x + 2} ${y + 2} L${x} ${y + 8} L${x - 2} ${y + 2} L${x - 8} ${y} L${x - 2} ${y - 2}Z" fill="#fff6c0"/>`).join("")}` }), "#22304a"),
  dwarf: () => wrap(human({ skin: "#e8b896", hair: "#8a6a4a", style: 0, outfit: "#4a6a3a", beard: true,
    extra: `<path d="M60 92 Q70 20 110 18 Q150 20 160 92 Q110 70 60 92Z" fill="#a8322e"/><circle cx="110" cy="134" r="9" fill="#e09a80"/>` }), "#2a2418"),
  prince: () => wrap(human({ skin: "#efcfb4", hair: "#c89a4a", style: 0, outfit: "#2a3a6a",
    extra: `<path d="M70 188 L110 214 L150 188" stroke="#d4a843" stroke-width="5" fill="none"/>` }), "#1c2a3c"),
  sister: () => wrap(human({ skin: "#f2d4c0", hair: "#b8642a", style: 2, outfit: "#c86a9a", mouth: "flat",
    extra: `<path d="M86 124 Q90 132 86 140" stroke="#7ab8e8" stroke-width="2" fill="none" opacity=".8"/>` }), "#2e1c28"),
  boy: () => wrap(human({ skin: "#eec4a2", hair: "#d8a84a", style: 0, outfit: "#4a6a8a" }), "#1c2a24"),
};

/** speakers: 테마 speakers ({KEY:{name,color,portrait}}), look: 내 외형 → {KEY: svg} */
export function portraitsFor(speakers = {}, look = {}) {
  const out = {};
  for (const [k, sp] of Object.entries(speakers)) {
    const kind = sp.portrait; if (!kind || !P[kind]) continue;
    out[k] = kind === "player" ? P.player(look) : P[kind]();
  }
  return out;
}
