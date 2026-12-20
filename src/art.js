// Pul Qal'a — original izometrik SVG san'ati.
import { CATEGORIES } from './format.js';

const TW = 22, TH = 11, OX = 180, OY = 112, N = 8;
export const iso = (i, j) => [OX + (i - j) * TW, OY + (i + j) * TH];
const P = (pts) => pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
const up = (p, h) => [p[0], p[1] - h];
const off = (cx, cy, di, dj) => [cx + (di - dj) * TW, cy + (di + dj) * TH];

const BEIGE = { top: '#f3e0bb', left: '#dcbc8d', right: '#bd976b' };
const BRICKC = { top: '#e9c9a0', left: '#c99a6b', right: '#a87b52' };
const TILE = { top: '#5fc7d4', left: '#1f9bb0', right: '#16798a' };

function corners(cx, cy, u, v) {
  return {
    n: [cx - u * TW + v * TW, cy - u * TH - v * TH],
    e: [cx + u * TW + v * TW, cy + u * TH - v * TH],
    s: [cx + u * TW - v * TW, cy + u * TH + v * TH],
    w: [cx - u * TW - v * TW, cy - u * TH + v * TH],
  };
}
function box(cx, cy, u, v, h, c, z0 = 0) {
  const { n, e, s, w } = corners(cx, cy - z0, u, v);
  return `<polygon points="${P([w, s, up(s, h), up(w, h)])}" fill="${c.left}"/>` +
    `<polygon points="${P([s, e, up(e, h), up(s, h)])}" fill="${c.right}"/>` +
    `<polygon points="${P([up(n, h), up(e, h), up(s, h), up(w, h)])}" fill="${c.top}"/>`;
}
// Yuzalardagi nuqta: t — chekka bo'ylab (0..1), z — balandlik
const faceL = (cx, cy, u, v) => (t, z) => { const { s, w } = corners(cx, cy, u, v); return [w[0] + (s[0] - w[0]) * t, w[1] + (s[1] - w[1]) * t - z]; };
const faceR = (cx, cy, u, v) => (t, z) => { const { s, e } = corners(cx, cy, u, v); return [s[0] + (e[0] - s[0]) * t, s[1] + (e[1] - s[1]) * t - z]; };
const quad = (f, t0, t1, z0, z1, fill) => `<polygon points="${P([f(t0, z0), f(t1, z0), f(t1, z1), f(t0, z1)])}" fill="${fill}"/>`;
function arch(f, t0, t1, z0, zs, zt, fill) {
  const pts = [f(t0, z0), f(t1, z0), f(t1, zs)];
  for (let k = 1; k < 10; k++) {
    const a = (k / 10) * Math.PI;
    pts.push(f((t0 + t1) / 2 + (Math.cos(a) * (t1 - t0)) / 2, zs + (zt - zs) * (1 - Math.pow(Math.abs(Math.cos(a)), 1.5))));
  }
  pts.push(f(t0, zs));
  return `<polygon points="${P(pts)}" fill="${fill}"/>`;
}
function dome(x, y, r, h, fill = 'url(#gDome)') {
  return `<rect x="${x - r * 0.8}" y="${y - h * 0.25}" width="${r * 1.6}" height="${h * 0.25}" fill="#dcbc8d"/>` +
    `<path d="M${x - r},${y - h * 0.22} C${x - r},${y - h} ${x - r * 0.2},${y - h * 1.02} ${x},${y - h * 1.25} C${x + r * 0.2},${y - h * 1.02} ${x + r},${y - h} ${x + r},${y - h * 0.22} Z" fill="${fill}"/>` +
    `<path d="M${x - r * 0.45},${y - h * 0.3} C${x - r * 0.45},${y - h * 0.8} ${x - r * 0.1},${y - h * 0.95} ${x},${y - h * 1.15}" stroke="#bdeff4" stroke-width="1" fill="none" opacity=".7"/>` +
    `<line x1="${x}" y1="${y - h * 1.25}" x2="${x}" y2="${y - h * 1.25 - 5}" stroke="#c99a2e" stroke-width="1.4"/>`;
}
function tree(x, y, s = 1, fruit = false) {
  let g = `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 7 * s}" stroke="#7a4b2a" stroke-width="${1.6 * s}"/>` +
    `<circle cx="${x}" cy="${y - 10 * s}" r="${5.5 * s}" fill="#3f9d4a"/><circle cx="${x - 1.5 * s}" cy="${y - 11.5 * s}" r="${2.5 * s}" fill="#6cc46f"/>`;
  if (fruit) g += `<circle cx="${x + 2 * s}" cy="${y - 9 * s}" r="1.2" fill="#e0453a"/><circle cx="${x - 2.5 * s}" cy="${y - 8 * s}" r="1.2" fill="#f0a020"/>`;
  return g;
}
function minaret(x, y, s = 1) {
  const h = 58 * s, r1 = 7 * s, r2 = 4.5 * s;
  let g = `<polygon points="${P([[x - r1, y], [x - r2, y - h], [x + r2, y - h], [x + r1, y]])}" fill="url(#gMin)"/>`;
  for (const k of [0.25, 0.5, 0.75]) {
    const yy = y - h * k, r = r1 - (r1 - r2) * k;
    g += `<path d="M${x - r},${yy} Q${x},${yy + 2.6 * s} ${x + r},${yy}" stroke="#1f9bb0" stroke-width="${2.2 * s}" fill="none"/>`;
  }
  g += `<rect x="${x - 6 * s}" y="${y - h - 7 * s}" width="${12 * s}" height="${7 * s}" fill="#dcbc8d"/>` +
    `<rect x="${x - 4 * s}" y="${y - h - 6 * s}" width="${2 * s}" height="${4 * s}" fill="#24436b"/><rect x="${x - 1 * s}" y="${y - h - 6 * s}" width="${2 * s}" height="${4 * s}" fill="#24436b"/><rect x="${x + 2 * s}" y="${y - h - 6 * s}" width="${2 * s}" height="${4 * s}" fill="#24436b"/>` +
    `<ellipse cx="${x}" cy="${y - h - 7 * s}" rx="${7 * s}" ry="${2 * s}" fill="#bd976b"/>` + dome(x, y - h - 7 * s, 4.5 * s, 8 * s);
  return g;
}
function portal(f, t0, t1, h) {
  return quad(f, t0, t1, 0, h, '#f3e0bb') + quad(f, t0 + 0.03, t1 - 0.03, 0, h - 2, '#1f9bb0') +
    arch(f, t0 + 0.08, t1 - 0.08, 0, h * 0.55, h * 0.85, '#24436b') +
    quad(f, t0 + 0.03, t1 - 0.03, h - 4, h - 2.5, '#e9c46a');
}

const ART = {
  uy(x, y) {
    const L = faceL(x, y, 0.32, 0.32), R = faceR(x, y, 0.32, 0.32);
    return tree(x - 14, y - 2, 0.8, true) + box(x, y, 0.32, 0.32, 15, BEIGE) + box(x, y, 0.32, 0.32, 2, { top: '#e9d2a8', left: '#c9a77a', right: '#a8875f' }, 15) +
      quad(R, 0.55, 0.82, 0, 9, '#6b3f22') + quad(L, 0.3, 0.6, 6, 11, '#2c6e8f') + quad(L, 0.3, 0.6, 5.4, 6, '#f3e0bb');
  },
  tandir(x, y) {
    return box(x, y, 0.38, 0.38, 3, { top: '#cfc6b8', left: '#a99f90', right: '#8c8272' }) +
      `<path d="M${x - 9},${y - 3} C${x - 10},${y - 13} ${x - 6},${y - 19} ${x - 5},${y - 20} L${x + 5},${y - 20} C${x + 6},${y - 19} ${x + 10},${y - 13} ${x + 9},${y - 3} Z" fill="#c87b45"/>` +
      `<path d="M${x - 9},${y - 3} C${x - 10},${y - 13} ${x - 6},${y - 19} ${x - 5},${y - 20} L${x - 1},${y - 20} C${x - 3},${y - 15} ${x - 5},${y - 9} ${x - 4},${y - 3} Z" fill="#dc9a64"/>` +
      `<ellipse cx="${x}" cy="${y - 20}" rx="5" ry="2" fill="#3a1d0e"/><ellipse class="glow" cx="${x}" cy="${y - 20}" rx="3" ry="1.2" fill="#ff9b3b"/>` +
      `<circle class="smoke" cx="${x}" cy="${y - 25}" r="3" fill="#ddd"/><circle class="smoke s2" cx="${x + 2}" cy="${y - 25}" r="2.4" fill="#ddd"/>` +
      `<circle cx="${x + 13}" cy="${y - 4}" r="3.2" fill="#d9a35a" stroke="#a8743a" stroke-width=".8"/><circle cx="${x + 13}" cy="${y - 4}" r="1" fill="#a8743a"/>`;
  },
  choyxona(x, y) {
    const R = faceR(x, y, 0.42, 0.42), L = faceL(x, y, 0.42, 0.42);
    let g = box(x, y, 0.42, 0.42, 2, { top: '#b07a4a', left: '#8a5a33', right: '#6f4626' }) + box(x, y, 0.42, 0.42, 13, BEIGE, 2);
    g += quad(R, 0.08, 0.92, 2, 13, '#3b2a1f');
    for (const t of [0.08, 0.36, 0.64, 0.92]) { const a = R(t, 2), b = R(t, 15); g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#8a5a33" stroke-width="2"/>`; }
    g += quad(L, 0.35, 0.65, 6, 11, '#2c6e8f');
    g += box(x, y, 0.5, 0.5, 3, { top: '#4c8f6b', left: '#2f6b4d', right: '#245540' }, 15);
    const [sx, sy] = off(x, y, 0.62, 0.1);
    g += box(sx, sy, 0.16, 0.24, 4, { top: '#c0392b', left: '#922b21', right: '#7b241c' });
    g += `<ellipse cx="${sx}" cy="${sy - 6}" rx="2.4" ry="2" fill="#2c6e8f"/><rect x="${sx - 0.6}" y="${sy - 9}" width="1.2" height="1.5" fill="#2c6e8f"/>`;
    return g;
  },
  guzar(x, y) {
    const L = faceL(x, y, 0.45, 0.45), R = faceR(x, y, 0.45, 0.45);
    let g = box(x, y, 0.45, 0.45, 20, BEIGE) + arch(L, 0.32, 0.68, 0, 8, 14, '#24436b') + quad(L, 0.1, 0.9, 17, 18.5, '#1f9bb0') + quad(R, 0.1, 0.9, 17, 18.5, '#1f9bb0');
    const c = R(0.5, 11);
    g += `<circle cx="${c[0]}" cy="${c[1]}" r="3.6" fill="#fff" stroke="#c99a2e" stroke-width="1"/><line x1="${c[0]}" y1="${c[1]}" x2="${c[0]}" y2="${c[1] - 2.4}" stroke="#333" stroke-width=".7"/><line x1="${c[0]}" y1="${c[1]}" x2="${c[0] + 1.8}" y2="${c[1]}" stroke="#333" stroke-width=".7"/>`;
    g += dome(x, y - 20, 8, 13);
    const [fx, fy] = off(x, y, 0.45, -0.45);
    g += `<line x1="${fx}" y1="${fy - 20}" x2="${fx}" y2="${fy - 38}" stroke="#666" stroke-width="1"/><path class="flag" d="M${fx},${fy - 38} q5,-2 10,0 v6 q-5,-2 -10,0 Z" fill="#1f9bb0"/>`;
    return g;
  },
  bozor(x, y) {
    let g = '';
    const cols = [['#c0392b', '#f4d03f'], ['#27ae60', '#f8f5e8'], ['#2e86c1', '#f4d03f']];
    [-0.32, 0, 0.32].forEach((di, k) => {
      const [sx, sy] = off(x, y, di, 0);
      const R = faceR(sx, sy, 0.13, 0.36);
      g += box(sx, sy, 0.13, 0.36, 9, BRICKC) + quad(R, 0.1, 0.9, 1, 7, '#5a3b24');
      const a = R(0, 11), b = R(1, 11), c2 = [b[0] + 4, b[1] + 6], d = [a[0] + 4, a[1] + 6];
      g += `<polygon points="${P([a, b, c2, d])}" fill="${cols[k][0]}"/>`;
      g += `<polygon points="${P([R(0.33, 11), R(0.66, 11), [R(0.66, 11)[0] + 4, R(0.66, 11)[1] + 6], [R(0.33, 11)[0] + 4, R(0.33, 11)[1] + 6]])}" fill="${cols[k][1]}"/>`;
      const f = R(0.5, 1);
      g += `<circle cx="${f[0] + 3}" cy="${f[1] - 1}" r="1.5" fill="#f39c12"/><circle cx="${f[0] + 6}" cy="${f[1] - 2}" r="1.5" fill="#e74c3c"/>`;
    });
    return g;
  },
  madrasa(x, y) {
    const u = 0.48, v = 0.48;
    let g = box(x, y, u, v, 22, BEIGE);
    const R = faceR(x, y, u, v);
    for (const t of [0.15, 0.4, 0.65]) g += arch(R, t, t + 0.18, 6, 12, 16, '#24436b');
    const L = faceL(x, y, u, v);
    g += quad(L, 0.05, 0.95, 19, 20.5, '#1f9bb0');
    const [d1x, d1y] = off(x, y, -0.22, -0.1), [d2x, d2y] = off(x, y, 0.2, -0.2);
    g += dome(d1x, d1y - 22, 7, 12) + dome(d2x, d2y - 22, 5.5, 9);
    g += portal(L, 0.25, 0.75, 32);
    const a = L(0.25, 32), b = L(0.75, 32);
    g += `<rect x="${a[0] - 2}" y="${a[1] - 6}" width="3" height="6" fill="#1f9bb0"/><rect x="${b[0] - 1}" y="${b[1] - 6}" width="3" height="6" fill="#1f9bb0"/>`;
    return g;
  },
  minora(x, y) {
    return box(x, y, 0.3, 0.3, 4, BRICKC) + minaret(x, y - 4, 1.05);
  },
  ansambl(x, y) {
    let g = `<polygon points="${P(Object.values(corners(x, y, 1, 1)))}" fill="#e4d3b0"/>`;
    for (let k = -0.5; k <= 0.5; k += 0.5) {
      const a = off(x, y, k, -0.9), b = off(x, y, k, 0.9);
      g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#cdb88f" stroke-width=".6"/>`;
    }
    // orqa burchakdagi gumbazli bino
    const [bx, by] = off(x, y, -0.62, -0.62);
    g += box(bx, by, 0.3, 0.3, 26, BEIGE) + dome(bx, by - 26, 10, 18, 'url(#gDome2)');
    // chap blok (pishtoq o'ngga, maydonga qaragan)
    const [lx, ly] = off(x, y, -0.65, 0.3);
    g += box(lx, ly, 0.3, 0.68, 24, BEIGE) + dome(...off(lx, ly - 24, 0, 0.3), 6, 10) + portal(faceR(lx, ly, 0.3, 0.68), 0.28, 0.72, 36);
    // o'ng blok (pishtoq chapga, maydonga qaragan)
    const [rx, ry] = off(x, y, 0.3, -0.65);
    g += box(rx, ry, 0.68, 0.3, 24, BEIGE) + dome(...off(rx, ry - 24, 0.3, 0), 6, 10) + portal(faceL(rx, ry, 0.68, 0.3), 0.28, 0.72, 36);
    const w = off(x, y, -0.92, 0.92), e = off(x, y, 0.92, -0.92);
    g += minaret(w[0], w[1], 0.7) + minaret(e[0], e[1], 0.7);
    g += `<circle cx="${x + 6}" cy="${y + 8}" r="3" fill="#5fc7d4" stroke="#1f9bb0"/>`;
    return g;
  },
};

const SLOTS = { uy: [6, 6], tandir: [4, 6], choyxona: [6, 3], guzar: [2, 6], bozor: [2, 2], madrasa: [5, 1], minora: [1, 3], ansambl: [3.5, 3.5] };
const DISTRICTS = { kommunal: [0, 0], transport: [7, 0], uy: [7, 5], kongil: [5, 7], oziq: [0, 7], boshqa: [0, 4.5] };

const DIST_ART = {
  oziq: (x, y) => `<polygon points="${P(Object.values(corners(x, y, 0.48, 0.48)))}" fill="#7cbf5a"/>` + tree(x - 8, y - 1, 0.8, true) + tree(x + 7, y - 2, 0.8, true) + tree(x, y + 4, 0.8, true),
  transport: (x, y) => {
    const a = off(x, y, -0.5, 0), b = off(x, y, 0.5, 0);
    return `<polygon points="${P(Object.values(corners(x, y, 0.5, 0.25)))}" fill="#5d6470"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#fff" stroke-dasharray="3 3" stroke-width=".8"/>` +
      `<g class="bus">${box(x, y, 0.22, 0.1, 7, { top: '#f6c344', left: '#d99a1c', right: '#b87c10' })}<polygon points="${P([faceR(x, y, 0.22, 0.1)(0.1, 3.5), faceR(x, y, 0.22, 0.1)(0.9, 3.5), faceR(x, y, 0.22, 0.1)(0.9, 6), faceR(x, y, 0.22, 0.1)(0.1, 6)])}" fill="#bfe3f2"/></g>`;
  },
  kommunal: (x, y) => {
    let g = '';
    for (const dx of [-5, 5]) g += `<line x1="${x + dx}" y1="${y}" x2="${x + dx * 0.6}" y2="${y - 14}" stroke="#7b8794" stroke-width="1.2"/>`;
    g += `<rect x="${x - 7}" y="${y - 24}" width="14" height="10" rx="2" fill="#2a7fc1"/><ellipse cx="${x}" cy="${y - 24}" rx="7" ry="2.4" fill="#5fa8dc"/>`;
    g += `<line x1="${x + 13}" y1="${y + 2}" x2="${x + 13}" y2="${y - 14}" stroke="#555" stroke-width="1"/><circle class="lamp" cx="${x + 13}" cy="${y - 15}" r="2.4" fill="#ffd54a"/>`;
    return g;
  },
  uy: (x, y) => { const [ax, ay] = off(x, y, -0.2, 0.15), [bx, by] = off(x, y, 0.2, -0.15); return box(ax, ay, 0.2, 0.2, 9, BRICKC) + box(bx, by, 0.2, 0.2, 11, BEIGE) + quad(faceR(bx, by, 0.2, 0.2), 0.4, 0.75, 0, 6, '#6b3f22'); },
  kongil: (x, y) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="6" fill="#1f9bb0"/><ellipse cx="${x}" cy="${y - 1}" rx="9" ry="4.4" fill="#8fdbe4"/>` +
    `<line x1="${x}" y1="${y - 1}" x2="${x}" y2="${y - 9}" stroke="#ccc" stroke-width="1.5"/><g class="spray"><circle cx="${x - 3}" cy="${y - 10}" r="1.4" fill="#bfefff"/><circle cx="${x + 3}" cy="${y - 10}" r="1.4" fill="#bfefff"/><circle cx="${x}" cy="${y - 12}" r="1.4" fill="#bfefff"/></g>` +
    `<circle class="balloon" cx="${x + 13}" cy="${y - 16}" r="3" fill="#e74c8c"/><line x1="${x + 13}" y1="${y - 13}" x2="${x + 12}" y2="${y - 3}" stroke="#999" stroke-width=".5"/>`,
  boshqa: (x, y) => box(x, y, 0.28, 0.28, 11, { top: '#d2d5dc', left: '#a5aab5', right: '#868b97' }) + quad(faceR(x, y, 0.28, 0.28), 0.15, 0.85, 7, 10, '#c99a2e') +
    box(...off(x, y, 0.45, 0.3), 0.1, 0.1, 4, { top: '#c9a06b', left: '#a37b4a', right: '#86613a' }),
};

function scaffold(x, y, id) {
  const r = id === 'ansambl' ? 30 : id === 'minora' ? 10 : 14, h = id === 'minora' ? 60 : id === 'ansambl' ? 45 : 24;
  let g = '';
  for (const dx of [-r, 0, r]) g += `<line x1="${x + dx}" y1="${y + 2}" x2="${x + dx}" y2="${y - h}" stroke="#8a6a3a" stroke-width="1"/>`;
  for (let k = 8; k < h; k += 9) g += `<line x1="${x - r}" y1="${y - k}" x2="${x + r}" y2="${y - k}" stroke="#8a6a3a" stroke-width=".8"/>`;
  return g;
}

export function citySVG(st, budgets, season) {
  const items = [];
  // zamin
  let ground = '';
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const [x, y] = iso(i, j);
    const plaza = i >= 2 && i <= 5 && j >= 2 && j <= 5;
    const fill = plaza ? ((i + j) % 2 ? '#eadcbd' : '#e4d3b0') : ((i + j) % 2 ? '#9fd17a' : '#93c96d');
    ground += `<polygon points="${P([[x, y - TH], [x + TW, y], [x, y + TH], [x - TW, y]])}" fill="${fill}" stroke="#00000010" stroke-width=".5"/>`;
  }
  const [gx, gy] = iso(7, 7), [lx, ly] = iso(0, 7), [rx, ry] = iso(7, 0);
  ground = `<polygon points="${P([[lx - TW, ly], [gx, gy + TH], [rx + TW, ry], [rx + TW, ry + 8], [gx, gy + TH + 8], [lx - TW, ly + 8]])}" fill="#b98b5a"/>` + ground;

  // mahallalar (toifalar)
  for (const c of CATEGORIES) {
    const [i, j] = DISTRICTS[c.id];
    const [x, y] = iso(i, j);
    const spent = st.month.spent[c.id], b = budgets[c.id] || 0;
    const over = b > 0 && spent > b;
    const badge = over ? `<g class="badge"><circle cx="${x}" cy="${y - 30}" r="6" fill="#c0392b"/><text x="${x}" y="${y - 27.5}" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">!</text></g>` : '';
    items.push({ d: i + j, svg: `<g class="district ${over ? 'faded' : 'lively'}" data-cat="${c.id}"><title>${c.district}: ${over ? 'byudjetdan oshgan' : 'byudjet doirasida'}</title>${DIST_ART[c.id](x, y)}</g>${badge}<text class="dlabel" x="${x}" y="${y + 17}" text-anchor="middle">${c.name}</text>` });
  }
  // binolar
  for (const b of st.buildings) {
    const [i, j] = SLOTS[b.id];
    const [x, y] = iso(i, j);
    let svg;
    if (b.done) svg = `<g class="bld done" data-b="${b.id}"><title>${b.name} — qurilgan</title>${ART[b.id](x, y)}</g>`;
    else if (st.current && st.current.id === b.id) {
      const pct = Math.floor(b.progress * 100);
      svg = `<g class="bld building" data-b="${b.id}"><title>${b.name} — ${pct}% qurilmoqda</title><g opacity=".35">${ART[b.id](x, y)}</g>${scaffold(x, y, b.id)}` +
        `<rect x="${x - 16}" y="${y + 4}" width="32" height="5" rx="2.5" fill="#00000030"/><rect x="${x - 16}" y="${y + 4}" width="${(32 * b.progress).toFixed(1)}" height="5" rx="2.5" fill="${st.paused ? '#c0392b' : '#c99a2e'}"/></g>`;
    } else {
      const s = b.id === 'ansambl' ? 1 : 0.42;
      svg = `<g class="bld locked"><polygon points="${P(Object.values(corners(x, y, s, s)))}" fill="none" stroke="#7a6a4a" stroke-dasharray="2 2" stroke-width=".8"/><line x1="${x}" y1="${y}" x2="${x}" y2="${y - 8}" stroke="#7a6a4a"/><path d="M${x},${y - 8} l5,1.5 l-5,1.5z" fill="#c99a2e"/></g>`;
    }
    items.push({ d: i + j + 0.01, svg });
  }
  // bayram bezaklari
  let sky = '', front = '';
  if (season === 'navruz') {
    const spots = [[1, 1], [6, 1], [3, 7], [7, 3], [1, 5], [4, 0], [6, 7], [0, 2]];
    for (const [i, j] of spots) { const [x, y] = iso(i, j); front += tulip(x - 6, y + 3, '#e0453a') + tulip(x + 5, y + 4, '#f4c430') + tulip(x, y + 6, '#e85d9c'); }
    sky = `<g class="banner"><path d="M70,22 h220 l-10,10 l10,10 h-220 l10,-10 z" fill="#2e8b57"/><text x="180" y="36" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">Navro'z muborak!</text></g>`;
  } else if (season === 'hayit') {
    sky = `<path d="M318,24 a14,14 0 1,0 10,24 a11,11 0 1,1 -10,-24z" fill="#f4d03f"/>` +
      [40, 80, 120, 250, 280].map((x, k) => `<circle cx="${x}" cy="${14 + (k % 2) * 10}" r="1.4" fill="#fff"/>`).join('') +
      `<path d="M20,52 Q180,82 340,52" stroke="#c99a2e" fill="none" stroke-width="1"/>` +
      [60, 110, 160, 210, 260, 310].map((x) => { const yy = 52 + 30 * (1 - Math.pow((x - 180) / 160, 2)) * 0.98; return `<g class="lantern"><line x1="${x}" y1="${yy - 1}" x2="${x}" y2="${yy + 3}" stroke="#c99a2e"/><rect x="${x - 3}" y="${yy + 3}" width="6" height="8" rx="2" fill="#e67e22"/><rect x="${x - 1.5}" y="${yy + 5}" width="3" height="4" fill="#ffe08a"/></g>`; }).join('') +
      `<text x="180" y="40" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">Ramazon hayiti muborak!</text>`;
  }
  items.sort((a, b) => a.d - b.d);
  const skyGrad = season === 'hayit' ? ['#1b2a55', '#5a4a8a'] : ['#bfe6f5', '#eef8fb'];
  const label = `Shahar: ${st.builtCount} ta bino qurilgan, ${st.bricks} g'isht. ${st.paused ? "Qurilish to'xtatilgan." : ''}`;
  return `<svg class="city ${st.paused ? 'paused' : ''}" viewBox="0 0 360 300" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyGrad[0]}"/><stop offset="1" stop-color="${skyGrad[1]}"/></linearGradient>
<linearGradient id="gDome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fe0ea"/><stop offset="1" stop-color="#16798a"/></linearGradient>
<linearGradient id="gDome2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6fb7f0"/><stop offset=".5" stop-color="#1f9bb0"/><stop offset="1" stop-color="#0f5f73"/></linearGradient>
<linearGradient id="gMin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e9c9a0"/><stop offset="1" stop-color="#a87b52"/></linearGradient>
</defs>
<rect width="360" height="300" fill="url(#gSky)"/>
${season !== 'hayit' ? `<g class="cloud"><ellipse cx="60" cy="30" rx="18" ry="6" fill="#fff" opacity=".9"/><ellipse cx="72" cy="26" rx="10" ry="6" fill="#fff" opacity=".9"/></g><g class="cloud c2"><ellipse cx="280" cy="50" rx="16" ry="5" fill="#fff" opacity=".8"/></g>` : ''}
${sky}
${ground}
${items.map((i) => i.svg).join('\n')}
${front}
</svg>`;
}

function tulip(x, y, c) {
  return `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 5}" stroke="#2e8b57" stroke-width=".8"/><path d="M${x - 2},${y - 5} q0,-3 2,-4 q2,1 2,4 z" fill="${c}"/>`;
}

export const ICON_SVG = `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#0d2b52"/><rect x="206" y="206" width="100" height="44" fill="#dcbc8d"/><path d="M196 214 C196 150 236 128 256 104 C276 128 316 150 316 214 Z" fill="#2fb3c4"/><rect x="250" y="80" width="12" height="30" rx="4" fill="#e9c46a"/><path d="M120 400 V250 h28 v-24 h28 v24 h28 v-24 h28 v24 h48 v-24 h28 v24 h28 v-24 h28 v24 h28 V400 Z" fill="#e9c46a"/><path d="M216 400 V320 C216 290 236 272 256 262 C276 272 296 290 296 320 V400 Z" fill="#0d2b52"/></svg>`;
