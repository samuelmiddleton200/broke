// Little pictures for the shop.
const svg = body => `<svg viewBox="0 0 80 56" aria-hidden="true">${body}</svg>`;
const wheel = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#20262b"/><circle cx="${x}" cy="${y}" r="${r / 2.5}" fill="#b9c0c6"/>`;
const r = (x, y, w, h, fill, rx = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const line = (d, c = '#20262b', w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

export const PIC = {
  push: svg(line('M34 34 L14 8 H8') + r(28, 30, 38, 12, '#8d9298') + r(38, 22, 16, 9, '#4a5056') + wheel(33, 44) + wheel(61, 44)),
  self: svg(line('M34 34 L14 8 H8') + r(26, 29, 44, 14, '#d33b2f') + r(38, 18, 18, 12, '#2c2c2c') + wheel(32, 45) + wheel(64, 45)),
  w36: svg(line('M30 30 L10 12 H5') + r(22, 30, 54, 13, '#2f7d48') + r(30, 15, 20, 16, '#2c2c2c') + r(52, 22, 10, 9, '#ffc91f') + wheel(27, 44, 9) + wheel(68, 46, 6)),
  s48: svg(r(16, 36, 62, 9, '#ffc91f') + r(34, 18, 22, 19, '#2c2c2c') + line('M28 30 V8 H20') + r(14, 46, 18, 4, '#20262b') + wheel(32, 42, 10) + wheel(70, 46, 6)),
  z60: svg(r(10, 36, 66, 9, '#d33b2f') + r(16, 20, 22, 17, '#2c2c2c') + r(42, 12, 9, 22, '#20262b') + r(42, 30, 20, 6, '#20262b') + line('M58 30 V16', '#20262b', 3) + wheel(24, 41, 12) + wheel(68, 46, 6)),
  trim: svg(line('M14 10 L60 44') + r(8, 5, 17, 13, '#e2852f', 4) + `<circle cx="62" cy="46" r="8" fill="#4a5056"/>` + line('M50 50 Q62 40 74 50', '#8fce66', 2) + line('M30 22 l-6 8', '#20262b', 3)),
  blow: svg(r(12, 16, 30, 26, '#e2852f', 8) + line('M38 30 L72 44', '#20262b', 8) + line('M20 16 Q26 4 36 16') + line('M70 36 h8 M72 52 h7', '#8fb8d8', 2)),
  snow: svg(line('M30 30 L14 8 H8') + r(24, 24, 24, 18, '#d33b2f') + r(46, 30, 26, 18, '#d33b2f', 6) + line('M52 26 V14 h10', '#d33b2f', 6) + wheel(30, 45, 9) + `<circle cx="66" cy="10" r="2" fill="#8fb8d8"/><circle cx="73" cy="16" r="2" fill="#8fb8d8"/>`),
  plow: svg(r(8, 18, 36, 22, '#00674a', 4) + r(14, 22, 14, 9, '#cfe8f3') + line('M44 34 H56') + `<path d="M56 14 Q76 30 62 50 L54 48 Q62 30 52 18 Z" fill="#ffc91f"/>` + wheel(18, 43) + wheel(38, 43)),
  bike: svg(`<g fill="none" stroke="#20262b" stroke-width="3"><circle cx="50" cy="40" r="11"/><circle cx="72" cy="40" r="7"/></g>` + line('M50 40 L58 22 L68 40 H56 L52 22 h-5 M58 22 h9') + r(6, 28, 28, 14, '#8a6a45') + line('M34 38 H50') + wheel(20, 45)),
  pickup: svg(r(6, 24, 38, 18, '#2f6fb5') + `<path d="M42 42 V14 h16 l8 12 h8 v16 Z" fill="#2f6fb5"/>` + r(46, 18, 11, 9, '#cfe8f3') + wheel(18, 43) + wheel(62, 43)),
  rig: svg(r(26, 22, 26, 17, '#00674a') + `<path d="M50 39 V14 h14 l6 11 h7 v14 Z" fill="#00674a"/>` + r(54, 18, 9, 8, '#cfe8f3') + r(2, 34, 22, 6, '#4a5056') + r(6, 24, 13, 10, '#d33b2f') + wheel(12, 43, 6) + wheel(36, 42) + wheel(66, 42)),
  box: svg(r(4, 6, 46, 36, '#f4f4f0') + `<path d="M52 42 V16 h13 l8 12 h4 v14 Z" fill="#d33b2f"/>` + r(56, 20, 8, 9, '#cfe8f3') + `<rect x="4" y="6" width="46" height="36" rx="2" fill="none" stroke="#9aa0a6" stroke-width="2"/>` + wheel(16, 44) + wheel(64, 44)),
  letters: svg(r(8, 14, 64, 28, '#00674a', 5) + `<text x="40" y="33" font-size="13" font-weight="900" text-anchor="middle" fill="#fff">LAWNS</text>`),
  station: svg(r(14, 8, 26, 42, '#d33b2f', 3) + r(19, 13, 16, 12, '#fff') + line('M40 20 h10 v22 q0 6 6 6 t6 -6 V20 l-6 -8') + r(10, 49, 34, 4, '#4a5056')),
  can: svg(`<path d="M20 14 h26 l12 10 v26 h-38 Z" fill="#d33b2f"/>` + line('M22 14 V8 h16 v6', '#8d1f17', 4) + line('M52 20 L66 8', '#20262b', 5) + line('M27 24 L51 46 M51 24 L27 46', '#a82c22', 3)),
  oil: svg(`<path d="M28 18 l6 -8 v-6 h10 v6 l8 8 v34 h-24 Z" fill="#2c2c2c"/>` + r(31, 26, 18, 16, '#ffc91f') + `<text x="40" y="38" font-size="9" font-weight="900" text-anchor="middle" fill="#20262b">OIL</text>`),
  blade: svg(`<path d="M6 24 h24 q10 -10 20 0 h24 l-5 10 h-19 q-10 8 -20 0 H6 Z" fill="#9aa0a6"/>` + `<circle cx="40" cy="29" r="4" fill="#20262b"/>` + line('M8 34 h18 M54 24 h18', '#e8ecef', 2)),
};
