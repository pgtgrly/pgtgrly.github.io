/* A pop-up book. Every piece is a flat polygon of coloured card, and every fold is solved from one number: the angle between two pages.
   Three mechanisms carry it all: V-folds (figures that stand up across the spine), floating layers (shelves held parallel to the pages) and flaps on pull tabs. */

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });

const Q = new URLSearchParams(location.search), STILL = Q.has('still'), calm = STILL || matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t, PI = Math.PI;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, wob = a => (rnd() - .5) * a;

const C = { coral: '#ef5b45', brick: '#c93f33', blush: '#f9a592', mustard: '#f4b23c', straw: '#fbd27c', ochre: '#cf8a1d', teal: '#1f9d94', deep: '#12454d', aqua: '#9ddbd0', white: '#fbfaf4', cloud: '#e4ebe4' };

/* ---- Letters cut with scissors: straight snips only. Outline first, then holes. 14 units tall ---- */
const GL = {
  A: '0,0 4,14 8,14 12,0 8.4,0 7.6,3 4.4,3 3.6,0|5.1,5.6 6.9,5.6 6,9.6', B: '0,0 0,14 6.5,14 9,12.3 9,9 7.6,7.4 9.8,5.6 9.8,1.8 7.2,0|3.5,8.8 3.5,11 5.6,11 5.6,8.8|3.5,3 3.5,5.8 6.2,5.8 6.2,3', C: '10,9.6 10,11.4 7.6,14 3,14 0,11 0,3 3,0 7.6,0 10,2.6 10,4.8 6.6,4.8 6.6,3.6 5.9,3 4.3,3 3.5,3.8 3.5,10.2 4.3,11 5.9,11 6.6,10.4 6.6,9.6',
  D: '0,0 0,14 6,14 10,10.6 10,3.4 6,0|3.5,3.2 3.5,10.8 4.9,10.8 6.5,9.2 6.5,4.8 4.9,3.2', E: '0,0 0,14 9,14 9,10.8 3.5,10.8 3.5,8.7 7.8,8.7 7.8,5.6 3.5,5.6 3.5,3.2 9.2,3.2 9.2,0', F: '0,0 0,14 9,14 9,10.8 3.5,10.8 3.5,8.4 7.8,8.4 7.8,5.2 3.5,5.2 3.5,0', G: '10.4,9.8 10.2,11.5 7.8,14 3,14 0,11 0,3 3,0 10.4,0 10.4,7.4 5.6,7.4 5.6,4.6 7.1,4.6 7.1,3 4.3,3 3.5,3.8 3.5,10.2 4.3,11 6.1,11 6.9,10.4 6.9,9.8',
  H: '0,0 0,14 3.5,14 3.5,8.8 6.7,8.8 6.7,14 10.2,14 10.2,0 6.7,0 6.7,5.4 3.5,5.4 3.5,0', I: '0,0 0,14 3.7,14 3.7,0', J: '3.7,14 7.4,14 7.4,3 4.8,0 .6,0 0,3.4 3,3.4 3.7,4.2', K: '0,0 0,14 3.5,14 3.5,9 6.4,14 10.4,14 6.6,7.6 10.8,0 6.6,0 4.4,4.4 3.5,3 3.5,0', L: '0,0 0,14 3.5,14 3.5,3.3 8.6,3.3 8.6,0', M: '0,0 0,14 3.6,14 6.5,8.4 9.4,14 13,14 13,0 9.6,0 9.6,7.2 6.9,2.6 6.1,2.6 3.4,7.2 3.4,0',
  N: '0,0 0,14 3.4,14 7.3,6.6 7.3,14 10.7,14 10.7,0 7.4,0 3.4,7.6 3.4,0', O: '0,3.4 0,10.6 3.2,14 7.6,14 10.8,10.6 10.8,3.4 7.6,0 3.2,0|3.5,4.6 3.5,9.4 4.7,10.8 6.1,10.8 7.3,9.4 7.3,4.6 6.1,3.2 4.7,3.2', P: '0,0 0,14 6.8,14 9.8,11.4 9.8,7 6.8,4.4 3.5,4.4 3.5,0|3.6,7.5 3.6,10.9 5.4,10.9 6.3,10.1 6.3,8.3 5.4,7.5', Q: '0,3.4 0,10.6 3.2,14 7.6,14 10.8,10.6 10.8,3.4 10,2.4 11.4,.6 9,-1.6 7.2,0 3.2,0|3.5,4.6 3.5,9.4 4.7,10.8 6.1,10.8 7.3,9.4 7.3,4.6 6.1,3.2 4.7,3.2',
  R: '0,0 0,14 6.8,14 9.8,11.4 9.8,7.6 7.8,5.6 10.2,0 6.5,0 4.7,4.8 3.5,4.8 3.5,0|3.6,7.9 3.6,11 5.4,11 6.3,10.2 6.3,8.7 5.4,7.9', S: '.2,0 .2,3.2 5.6,3.2 6.2,3.8 6.2,4.7 5.6,5.3 2.6,5.3 0,7.8 0,11.5 2.6,14 9,14 9,10.8 4.1,10.8 3.5,10.2 3.5,9.2 4.1,8.6 7,8.6 9.7,6.2 9.7,2.5 7,0', T: '3.3,0 3.3,10.7 0,10.7 0,14 10.1,14 10.1,10.7 6.8,10.7 6.8,0', U: '0,14 3.5,14 3.5,4.2 4.4,3.2 6,3.2 6.9,4.2 6.9,14 10.4,14 10.4,3.2 7.4,0 3,0 0,3.2',
  V: '0,14 3.8,14 6,5 8.2,14 12,14 7.8,0 4.2,0', W: '0,14 3.6,14 5,6.4 6.8,12 9.2,12 11,6.4 12.4,14 16,14 12.8,0 9.4,0 8,4.6 6.6,0 3.2,0', X: '0,14 4,14 5.6,10.4 7.2,14 11.2,14 7.7,7 11.2,0 7.2,0 5.6,3.6 4,0 0,0 3.5,7', Y: '0,14 4,14 5.7,9.6 7.4,14 11.4,14 7.5,5.4 7.5,0 3.9,0 3.9,5.4', Z: '0,0 0,3 5,10.7 .3,10.7 .3,14 9.6,14 9.6,11 4.6,3.3 9.8,3.3 9.8,0',
  0: '0,3.2 0,10.8 2.8,14 7,14 9.8,10.8 9.8,3.2 7,0 2.8,0|3.5,4.4 3.5,9.6 4.4,10.8 5.4,10.8 6.3,9.6 6.3,4.4 5.4,3.2 4.4,3.2', 1: '1.6,0 1.6,9.8 0,9 0,12 3,14 5.2,14 5.2,0', 2: '0,0 0,3 5.6,8.6 5.6,10.4 5,11 3.7,11 3.2,10.4 3.2,9.4 0,9.4 0,11.6 2.4,14 6.6,14 9,11.6 9,7.9 4.6,3.2 9.2,3.2 9.2,0', 3: '.2,0 .2,3.1 5.3,3.1 6,3.7 6,5 5.3,5.6 2.4,5.6 2.4,8.6 5,8.6 5.6,9.2 5.6,10.4 5,11 .4,11 .4,14 6.6,14 9,11.8 9,8.4 7.8,7.1 9.4,5.7 9.4,2.2 7,0',
  4: '5.4,0 5.4,2.8 0,2.8 0,5.8 4.6,14 8.6,14 8.6,5.8 10.2,5.8 10.2,2.8 8.6,2.8 8.6,0|3.4,5.8 5.4,5.8 5.4,9.6', 5: '0,0 0,3.1 5.2,3.1 6,3.8 6,5.4 5.2,6 .2,6 .2,14 8.8,14 8.8,10.9 3.5,10.9 3.5,9 6.8,9 9.5,6.8 9.5,2.4 6.8,0', 6: '9,14 9,11 4.6,11 3.5,10 3.5,8.6 7,8.6 9.6,6.4 9.6,2.3 7,0 2.8,0 0,2.8 0,11 3,14|3.5,3 3.5,5.7 5.5,5.7 6.2,5 6.2,3.6 5.5,3', 7: '1.6,0 5.2,10.8 0,10.8 0,14 9.2,14 9.2,11.4 5.3,0',
  8: '0,2.4 0,5.6 1.5,7.2 .4,8.6 .4,11.8 2.8,14 7,14 9.4,11.8 9.4,8.6 8.3,7.2 9.8,5.6 9.8,2.4 7.2,0 2.6,0|3.5,3 3.5,5.4 6.3,5.4 6.3,3|3.7,8.6 3.7,11 6.1,11 6.1,8.6', 9: '.6,0 .6,3 5,3 6.1,4 6.1,5.4 2.6,5.4 0,7.6 0,11.7 2.6,14 6.8,14 9.6,11.2 9.6,3 6.6,0|6.1,11 6.1,8.3 4.1,8.3 3.4,9 3.4,10.4 4.1,11',
  '.': '0,0 0,3.4 3.4,3.4 3.4,0', ',': '.4,0 0,3.4 3.4,3.4 3.4,.8 1.6,-2.4 0,-2.4', ':': '0,1 0,4.4 3.4,4.4 3.4,1/0,7.6 0,11 3.4,11 3.4,7.6', '!': '0,0 0,3.2 3.4,3.2 3.4,0/.3,4.4 0,14 3.4,14 3.1,4.4', '?': '2.6,0 2.6,3.2 6,3.2 6,0/2.6,4.4 2.6,6.6 5.4,9.2 5.4,10.8 3.2,10.8 3.2,9.4 0,9.4 0,11.6 2.4,14 6.6,14 9,11.6 9,8.4 6,5.8 6,4.4', '-': '0,5.4 0,8.4 5.6,8.4 5.6,5.4', "'": '.4,9.4 0,14 3.2,14 2.4,9.4', '+': '3,2.6 3,5.6 0,5.6 0,8.6 3,8.600 3,11.6 6.200,11.6 6.200,8.6 9.2,8.6 9.2,5.6 6.200,5.6 6.200,2.6', '&': '7.6,0 6.6,1.2 5,0 2.4,0 0,2.2 0,5 2.2,7.2 1.2,9 1.2,11.8 3.2,14 6,14 7.8,12.2 7.8,9.6 5.6,7.6 6.8,5.8 8,7.4 10.6,6 8.8,3.4 11.4,0|3.2,3.2 3,4.4 4,5.2 5.2,3.4 4.2,2.8|4.2,9.6 3.9,10.6 4.6,11.4 5.2,10.8 5,9.8', '/': '0,-1 5,15 8,15 3,-1', '(': '3,-2 0,2.500 0,11.500 3,16 6,16 3.4,11 3.4,3 6,-2', ')': '3,-2 6,2.500 6,11.500 3,16 0,16 2.600,11 2.600,3 0,-2',
};
const parse = s => s.trim().split(/\s+/).map(p => p.split(',').map(Number));
/* a word as shapes: [outline, ...holes] per piece, with every corner a hair off, as scissors leave it */
function word(text, { h = .3, x = 0, y = 0, gap = 1.5, col = C.white, back = null, z = 0, tilt = 0, lift = null } = {}) {
  const k = h / 14, out = []; let w = 0; const items = []; for (const ch of text.toUpperCase()) { if (ch === ' ') { w += 5; continue; } if (!GL[ch]) return null; const parts = GL[ch].split('/').map(p => p.split('|').map(parse)), gw = Math.max(...parts.flat(2).map(p => p[0])); items.push([parts, w, gw]); w += gw + gap; } w -= gap;
  items.forEach(([parts, gx, gw], i) => { const a = wob(tilt), up = (lift ? lift(i, items.length) : 0) + y, cx = gx + gw / 2; const put = p => { const dx = p[0] + wob(.22) - gw / 2, dy = p[1] + wob(.22) - 7; return [x + (cx - w / 2 + dx * Math.cos(a) - dy * Math.sin(a)) * k, up + (7 + dx * Math.sin(a) + dy * Math.cos(a)) * k]; };
    for (const p of parts) { const s = p.map(r => r.map(put)), c = Array.isArray(col) ? col[i % col.length] : col; if (back) out.push({ s: [grow(s[0], h * .055).map(q => [q[0] + h * .035, q[1] - h * .03])], c: back, z }); out.push({ s, c, z: z + (back ? 1 : 0) }); } });
  out.width = w * k; return out;
}
/* push an outline outwards */
function grow(p, d) { const n = p.length, area = p.reduce((s, a, i) => { const b = p[(i + 1) % n]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), sg = area > 0 ? 1 : -1; return p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n]; let n1 = [q[1] - a[1], a[0] - q[0]], n2 = [b[1] - q[1], q[0] - b[0]]; const l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1; n1 = [n1[0] / l1, n1[1] / l1]; n2 = [n2[0] / l2, n2[1] / l2]; let mx = n1[0] + n2[0], my = n1[1] + n2[1]; const m = mx * mx + my * my || 1, f = Math.min(2 / m, 2.2) * d * sg; return [q[0] + mx * f, q[1] + my * f]; }); }

/* ---- Shapes ---- */
const ring = (x, y, rx, ry = rx, n = 40, a0 = 0, a1 = 2 * PI) => Array.from({ length: n + (a1 - a0 < 6.28 ? 1 : 0) }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], card = (x, y, w, h, r = .02) => [...ring(x + w - r, y + r, r, r, 4, -PI / 2, 0), ...ring(x + w - r, y + h - r, r, r, 4, 0, PI / 2), ...ring(x + r, y + h - r, r, r, 4, PI / 2, PI), ...ring(x + r, y + r, r, r, 4, PI, PI * 1.5)];
const S = (c, s, z = 0, ...holes) => ({ s: [s, ...holes], c, z }), hill = (x0, x1, base, f, n = 48) => [[x1, base], ...Array.from({ length: n + 1 }, (_, i) => { const x = mix(x1, x0, i / n); return [x, f(x)]; }), [x0, base]];
const star = (x, y, r, n = 5, k = .45) => Array.from({ length: n * 2 }, (_, i) => { const a = PI / 2 + i * PI / n, q = i % 2 ? r * k : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
const drop = (x, y, r) => [...ring(x, y, r, r, 18, -PI * 1.18, PI * .18), [x, y + r * 2.3]];
/* a chain of paper people holding hands */
function dolls(n, w, h, col, y = 0, z = 0) {
  const p = w / n, top = [], bot = [], heads = []; for (let i = 0; i < n; i++) { const x = -w / 2 + p * (i + .5), a = p / 2, H = h * (1 + .05 * Math.sin(i * 2.1)); heads.push(S(col, ring(x, y + H * .86, h * .125, h * .14, 14), z)); top.push([x - a, y + H * .56], [x - a * .42, y + H * .7], [x - h * .05, y + H * .72], [x - h * .05, y + H * .8], [x + h * .05, y + H * .8], [x + h * .05, y + H * .72], [x + a * .42, y + H * .7], [x + a, y + H * .56]); bot.unshift([x + a, y + H * .47], [x + a * .4, y + H * .54], [x + a * .36, y + H * .3], [x + a * .62, y], [x + a * .2, y], [x, y + H * .22], [x - a * .2, y], [x - a * .62, y], [x - a * .36, y + H * .3], [x - a * .4, y + H * .54], [x - a, y + H * .47]); }
  return [S(col, [...top, ...bot], z), ...heads];
}

/* ---- The book. V: [distance down the spine, splay in degrees, which way it falls, shapes, shelf height]. Float: [height, shapes]. Flap: hinged on one page, raised by the tab ---- */
const V = (z, g, fall, art, o = {}) => ({ k: 'v', z, g: g * PI / 180, fall, art: art.flat(9), ...o }), Float = (h, art, o = {}) => ({ k: 'f', h, art: art.flat(9), ...o }), Flat = (art, o = {}) => ({ k: 'f', h: 0, art: art.flat(9), ...o }), Flap = (z, art, o = {}) => ({ k: 'p', z, art: art.flat(9), ...o });
const PW = 1.06, PH = .74; /* half the book's width, half its depth */
const cloud = (x, y, k, c = C.white, z = 0) => [S(c, [...ring(x + .13 * k, y + .03 * k, .07 * k, .06 * k, 10, -PI / 2, PI / 2), ...ring(x + .03 * k, y + .08 * k, .09 * k, .09 * k, 12, .3, PI - .5), ...ring(x - .12 * k, y + .04 * k, .08 * k, .07 * k, 12, PI * .55, PI * 1.5)], z)];
const BOOK = [
  { page: C.coral, make: () => [
    Flat([S(C.brick, ring(0, -.12, .98, .46, 60)), S(C.blush, ring(0, -.14, .84, .37, 60), 1)]),
    V(-.52, 80, 1, [S(C.straw, star(0, .36, .56, 22, .8)), S(C.mustard, ring(0, .36, .4), 1), cloud(-.66, .42, 1.25, C.white, 1), S(C.white, rect(-.68, 0, .03, .44)), cloud(.7, .54, 1.05, C.white, 1), S(C.white, rect(.69, 0, .03, .56))]),
    V(-.27, 82, 1, [S(C.deep, hill(-1, 1, 0, x => .19 + .03 * Math.cos(x * 5))), S(C.teal, hill(-1, 1, 0, x => .11 + .03 * Math.cos(x * 7 + 1)), 1), word('Pranav', { h: .4, y: .17, gap: 1.2, back: C.deep, z: 1, tilt: .05 })]),
    V(.24, 80, 1, [S(C.teal, hill(-.98, .98, 0, x => .07 + .03 * Math.sin(x * 6 + 1))), word('Garg', { h: .37, y: .06, gap: 1.4, col: C.mustard, back: C.deep, z: 1, tilt: .05 })]),
    V(.5, 78, -1, [S(C.aqua, hill(-.9, .9, 0, x => .05 + .025 * Math.cos(x * 9))), ...[-.7, -.45, .4, .62, .8].map((x, i) => [S(C.deep, rect(x, .03, .012, .12 + .03 * (i % 3)), 1), S(i % 2 ? C.white : C.mustard, star(x + .006, .17 + .03 * (i % 3), .055, 6, .5), 2)])]),
  ] },
  { page: C.mustard, tab: 'Pull the tab and the mob grows', make: () => [
    Flat([[.96, .8, .64].map((r, i) => S(i % 2 ? C.mustard : C.straw, ring(0, -.06, r, r * .64, 60), i))]),
    V(-.5, 82, 1, [...[-1, 1].map(s => [0, 1, 2].map(i => S(C.white, [[s * (.56 + i * .13), .1 + i * .1], [s * (.60 + i * .13), .1 + i * .1], [s * (.70 + i * .13), .36 + i * .06], [s * (.60 + i * .13), .62 + i * .02], [s * (.56 + i * .13), .62 + i * .02], [s * (.66 + i * .13), .36 + i * .06]]))), S(C.deep, rect(-.47, 0, .2, .2)), S(C.deep, rect(.27, 0, .2, .2)), (() => { const o = [...ring(0, .52, .475, .475, 30, 0, PI), [-.475, .13], [-.255, .13], ...ring(0, .52, .255, .255, 24, PI, 0), [.255, .13], [.475, .13]]; return [S(C.deep, grow(o, .022)), S(C.coral, o, 1), S(C.white, rect(-.475, .13, .22, .15), 2), S(C.white, rect(.255, .13, .22, .15), 2), S(C.blush, [...ring(0, .52, .415, .415, 20, 1.75, 2.85), ...ring(0, .52, .375, .375, 20, 2.85, 1.75)], 2)]; })()]),
    V(-.1, 80, 1, dolls(9, 1.72, .34, C.teal)), V(.16, 80, 1, dolls(11, 1.5, .27, C.white)), V(.38, 78, 1, dolls(9, 1.1, .22, C.deep)),
    Flap(.58, dolls(5, .74, .25, C.coral), { x: -.53 }), Flap(.58, dolls(5, .74, .25, C.coral), { x: .53 }),
  ] },
  { page: C.teal, tab: 'Pull the tab to pour', make: () => { const heap = (k, x = 0) => Array.from({ length: 56 }, (_, i) => { const a = i / 56 * 2 * PI, r = 1 + .06 * Math.sin(a * 3 + k * 4) + .04 * Math.cos(a * 5); return [x + Math.cos(a) * .86 * k * r, .1 + Math.sin(a) * .46 * k * r]; }); return [
    Flat([S(C.aqua, ring(0, -.1, .99, .56, 60)), S(C.teal, ring(0, -.1, .93, .51, 60), 1), ...[-.86, -.7, .78, .9].map((x, i) => S(C.white, drop(x, .5 - (i % 2) * .16, .035)))]),
    V(-.5, 82, 1, [S(C.deep, grow([[-.5, 1.02], [.5, 1.02], [.5, .92], [.09, .56], [.09, .4], [-.09, .4], [-.09, .56], [-.5, .92]], .02)), S(C.white, [[-.5, 1.02], [.5, 1.02], [.5, .92], [.09, .56], [.09, .4], [-.09, .4], [-.09, .56], [-.5, .92]], 2, [[-.43, .97], [.43, .97], [.42, .9], [.05, .58], [-.05, .58], [-.42, .9]]), S(C.mustard, [[-.05, .55], [.05, .55], [.4, .87], ...Array.from({ length: 9 }, (_, i) => [.4 - (i + 1) * .08, .89 + .035 * Math.sin(i * 1.3)]), [-.4, .87]], 1), S(C.mustard, rect(-.045, 0, .09, .56), 0), S(C.white, rect(-.47, 0, .05, .93)), S(C.white, rect(.42, 0, .05, .93)), cloud(-.78, .62, 1.1, C.aqua), S(C.aqua, rect(-.8, 0, .03, .64)), cloud(.78, .74, .9, C.aqua), S(C.aqua, rect(.77, 0, .03, .76))]),
    ...[1, .82, .65, .49, .34, .2].map((k, i) => Float(.075 * (i + .35), [S(i % 2 ? C.straw : C.mustard, heap(k))], { grow: 1 })),
    V(.5, 80, -1, [S(C.deep, hill(-.98, .98, 0, x => .08 + .03 * Math.sin(x * 14))), S(C.aqua, hill(-.98, .98, 0, x => .045 + .025 * Math.sin(x * 14 + 2)), 1)]), ]; } },
  { page: C.deep, tab: 'Pull the tab to swing the ball round', make: () => [
    Flat([...Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = .25 + .12 * Math.sqrt(i) * 1.25; return S(i % 4 ? C.aqua : C.mustard, star(Math.cos(a) * r * 1.05, Math.sin(a) * r * .72, .014 + .012 * (i % 3), 4, .35)); }).filter(s => s.s[0].every(p => Math.abs(p[0]) < 1 && Math.abs(p[1]) < .7))]),
    V(-.58, 80, 1, [[-.88, .5, .09], [-.62, .82, .13], [-.38, 1.0, .07], [.42, .94, .1], [.7, .7, .14], [.9, .42, .08]].map(([x, y, r]) => [S(C.aqua, rect(x - .008, 0, .016, y)), S(C.white, star(x, y, r, 5, .42), 1)])),
    ...[42, 66, 90, 114, 138].map((g, i) => V(-.06, g, 1, [S([C.coral, C.blush, C.coral, C.blush, C.coral][i], ring(0, .43, .4, .4, 40)), S(C.brick, rect(-.05, 0, .1, .08))])),
    Float(.4, [S(C.mustard, ring(0, .06, .98, .56, 64), 0, ring(0, .06, .7, .38, 60)), S(C.straw, ring(0, .06, .9, .5, 64), 1, ring(0, .06, .82, .45, 60))]),
    { k: 'orb', h: .4 },
  ] },
  { page: C.white, tab: 'Pull the tab and the hard word comes back', make: () => [
    Flat([...[-.92, -.62, .22, .52].flatMap((x, i) => [.5, .4, .3, -.5, -.4].map((y, j) => S(i % 2 ? C.aqua : C.cloud, rect(x, y, .16 + .07 * ((i + j) % 3), .045))))]),
    V(-.5, 82, 1, [S(C.deep, rect(-.98, 0, 1.96, .06)), [['A', -.8, .62, C.aqua], ['Z', .8, .68, C.blush]].map(([t, x, h, c]) => word(t, { h, x, y: .05, col: c, z: 1 })), S(C.straw, card(-.44, .05, .88, 1.08, .06), 0), S(C.white, card(-.4, .09, .8, 1.0, .05), 1), ...[.98, .89, .8].map((y, i) => S(C.aqua, rect(-.3, y, .6 - i * .12, .045), 2))]),
    V(-.27, 82, 1, [S(C.deep, rect(-.9, 0, 1.8, .22)), S(C.teal, rect(-.9, .03, 1.8, .05), 1), word('Lex', { h: .42, y: .2, gap: 1.6, col: C.coral, back: C.deep, z: 1, tilt: .07 })]),
    V(.17, 82, 1, [S(C.teal, rect(-.8, 0, 1.6, .08)), word('ora', { h: .4, y: .07, gap: 1.6, col: C.mustard, back: C.deep, z: 1, tilt: .07 })]),
    ...[-.54, .54].map((x, i) => Flap(.54, [S(C.deep, card(-.34, 0, .68, .27, .04)), S(C.white, card(-.32, .02, .64, .23, .03), 1), S(i ? C.coral : C.teal, rect(-.24, .15, .48, .05), 2), S(C.aqua, rect(-.24, .07, .34, .035), 2)], { x })),
  ] },
  { page: C.aqua, tab: 'Pull the tab to raise a hand', make: () => { const curtain = s => [[s * .98, 0], [s * .98, .98], [s * .5, .98], [s * .54, .7], [s * .62, .48], [s * .78, .34], [s * .7, .2], [s * .66, 0]]; return [
    Flat([S(C.cloud, rect(-.98, -.66, 1.96, 1.32)), ...[-.8, -.48, -.16, .16, .48, .8].map(x => S(C.aqua, rect(x - .07, -.62, .14, .56), 1))]),
    V(-.62, 84, 1, [S(C.deep, rect(-.96, 0, 1.92, 1.0)), S(C.white, card(-.76, .3, .68, .5, .02), 1), S(C.teal, rect(-.70, .38, .56, .015), 2), ...[.12, .22, .17, .3, .26].map((h, i) => S([C.coral, C.mustard, C.teal, C.coral, C.mustard][i], rect(-.67 + i * .108, .395, .07, h), 2))]),
    V(-.5, 84, 1, [...[-1, 1].map(s => [S(C.coral, curtain(s)), ...[.68, .8, .92].map((x, i) => S(C.brick, [[s * x, .02], [s * (x + .02), .02], [s * (x + .02 - .02 * (3 - i)), .96], [s * (x - .02 - .05 * (3 - i)), .96]], 1)).filter((_, i) => i === 2), S(C.mustard, rect(Math.min(s * .74, s * .86), .33, .12, .035), 2)]), S(C.brick, [[-1, 1.08], [-1, .84], ...Array.from({ length: 9 }, (_, i) => ring(-.888 + i * .222, .84, .111, .07, 8, PI, 2 * PI)).flat(), [1, .84], [1, 1.08]], 2), S(C.mustard, rect(-1, 1.04, 2, .05), 3)]),
    Float(.13, [S(C.mustard, rect(-.96, .02, 1.92, .5)), ...[-.72, -.48, -.24, 0, .24, .48, .72].map(x => S(C.ochre, rect(x - .004, .02, .008, .5), 1))]),
    V(-.02, 88, 1, [S(C.ochre, rect(-.97, 0, 1.94, .13)), S(C.mustard, rect(-.97, .1, 1.94, .035), 1)]),
    V(-.26, 84, 1, [S(C.teal, [[.2, 0], [.2, .13], [.23, .32], [.28, .38], [.41, .38], [.46, .32], [.48, .1], [.46, 0]]), S(C.blush, ring(.345, .475, .078, .088, 20), 1), S(C.deep, [...ring(.345, .49, .086, .09, 14, .1, PI - .1)], 2), S(C.blush, [[.32, .36], [.37, .36], [.37, .41], [.32, .41]], 0), S(C.brick, [[.03, 0], [.05, .26], [.0, .29], [.0, .31], [.24, .31], [.24, .29], [.19, .26], [.21, 0]], 3), S(C.white, star(.12, .15, .045, 5, .45), 4), S(C.deep, [[.14, .3], [.15, .3], [.2, .4], [.19, .405]], 4), S(C.deep, ring(.2, .405, .02, .02, 10), 4)], { h: .13, arm: 1 }),
    ...[[.2, 7, 1.74, .19, C.deep], [.42, 6, 1.5, .2, C.teal], [.6, 7, 1.8, .16, C.deep]].map(([z, n, w, h, c]) => V(z, 82, z > .5 ? -1 : 1, [S(c, [[w / 2, 0], ...Array.from({ length: n }, (_, i) => { const x = w / 2 - (i + .5) * w / n, q = w / n / 2; return [[x + q, h * .3], [x + q * .8, h * .48], [x + q * .35, h * .56], ...ring(x, h * .8, q * .42, h * .26, 10, -.7, PI + .7), [x - q * .35, h * .56], [x - q * .8, h * .48], [x - q, h * .3]]; }).flat(), [-w / 2, 0]])])),
  ]; } },
  { page: C.straw, tab: 'Pull the tab to take the letter out', make: () => [
    Flat([S(C.mustard, ring(0, -.08, .96, .56, 60)), ...[-.8, .56].map((x, i) => S(C.white, rect(x, .4, .24, .17))), S(C.coral, rect(-.62, .5, .04, .05), 1), S(C.coral, rect(.74, .5, .04, .05), 1)]),
    V(-.44, 82, 1, [S(C.deep, grow([[-.74, 0], [.74, 0], [.74, .5], [0, .92], [-.74, .5]], .02)), S(C.cloud, [[-.74, 0], [.74, 0], [.74, .5], [0, .92], [-.74, .5]], 1)], { slide: [S(C.white, rect(-.62, .06, 1.24, .74), 2), S(C.coral, rect(-.52, .7, .5, .045), 3), ...[.6, .52, .44, .36, .28].map((y, i) => S(C.aqua, rect(-.52, y, [1.02, .94, 1.04, .86, .98][i], .03), 3))], front: [S(C.white, [[-.74, 0], [.74, 0], [.74, .5], [0, .13], [-.74, .5]], 4), S(C.cloud, [[-.74, 0], [.74, 0], [0, .31]], 5), S(C.coral, ring(0, .27, .085, .085, 24), 6), S(C.blush, star(0, .27, .05, 5, .45), 7)] }),
    ...[0, 1, 2, 3].map(i => Float(.035 * (i + 1), [S(i % 2 ? C.white : C.cloud, [[-.42, -.02], [.42, -.02], [.42, -.42], [-.42, -.42]].map(([x, y]) => { const a = .06 * (i % 2 ? 1 : -1) * (i + 1); return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }))])),
    V(.3, 82, 1, [S(C.deep, [[.24, .5], [.44, .5], [.5, .3], [.34, .0], [.18, .3]]), S(C.mustard, [[.255, .485], [.425, .485], [.48, .3], [.34, .035], [.2, .3]], 1), S(C.deep, ring(.34, .27, .03, .03, 14), 2), S(C.deep, rect(.334, .05, .012, .22), 2), S(C.coral, rect(.25, .48, .18, .12), 1), S(C.teal, card(-.62, 0, .36, .28, .05)), S(C.deep, rect(-.53, .27, .18, .07)), S(C.white, card(-.56, .07, .24, .12, .02), 1), S(C.deep, drop(-.44, .12, .02), 2)]),
    V(.6, 80, -1, [S(C.teal, hill(-.9, .9, 0, x => .05 + .02 * Math.sin(x * 11)))]),
  ] },
];

/* ---- Triangles ---- */
const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }, cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function triangles(outer, ...holes) {
  let p = area(outer) > 0 ? outer.slice() : outer.slice().reverse();
  for (let h of holes.map(h => area(h) < 0 ? h.slice() : h.slice().reverse()).sort((a, b) => Math.max(...b.map(q => q[0])) - Math.max(...a.map(q => q[0])))) { /* bridge each hole to the outline */
    let m = 0; h.forEach((q, i) => { if (q[0] > h[m][0]) m = i; }); let best = -1, bd = 1e9; const M = h[m], hit = (a, b, c, d) => cross(a, b, c) * cross(a, b, d) < -1e-14 && cross(c, d, a) * cross(c, d, b) < -1e-14;
    p.forEach((q, i) => { const d = (q[0] - M[0]) ** 2 + (q[1] - M[1]) ** 2; if (d < bd && !p.some((a, j) => hit(M, q, a, p[(j + 1) % p.length])) && !h.some((a, j) => hit(M, q, a, h[(j + 1) % h.length]))) { bd = d; best = i; } });
    p = [...p.slice(0, best + 1), ...h.slice(m), ...h.slice(0, m + 1), ...p.slice(best)];
  }
  const idx = p.map((_, i) => i), out = []; let guard = p.length * p.length;
  while (idx.length > 3 && guard-- > 0) { let cut = false; for (let i = 0; i < idx.length; i++) { const a = p[idx[(i + idx.length - 1) % idx.length]], b = p[idx[i]], c = p[idx[(i + 1) % idx.length]]; if (cross(a, b, c) <= 1e-12) { if (Math.abs(cross(a, b, c)) <= 1e-12) { idx.splice(i, 1); cut = true; break; } continue; } let ok = true; for (const j of idx) { const q = p[j]; if (q === a || q === b || q === c || (q[0] === a[0] && q[1] === a[1]) || (q[0] === b[0] && q[1] === b[1]) || (q[0] === c[0] && q[1] === c[1])) continue; if (cross(a, b, q) >= 0 && cross(b, c, q) >= 0 && cross(c, a, q) >= 0) { ok = false; break; } } if (ok) { out.push([a, b, c]); idx.splice(i, 1); cut = true; break; } } if (!cut) break; }
  if (idx.length === 3) out.push(idx.map(i => p[i])); return out;
}
const TH = .0055, hex = c => [1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2);
/* card with thickness. side: keep only what's left (-1) or right (1) of the fold at x = 0 */
function build(shapes, side = 0) {
  const v = []; const put = (x, y, z, n, c, e) => v.push(x, y, z, ...n, ...c, e), keep = t => { if (!side) return [t]; const o = []; for (let i = 0; i < t.length; i++) { const a = t[i], b = t[(i + 1) % t.length], A = a[0] * side >= -1e-9, B = b[0] * side >= -1e-9; if (A) o.push(a); if (A !== B) { const k = a[0] / (a[0] - b[0]); o.push([0, a[1] + (b[1] - a[1]) * k]); } } const r = []; for (let i = 1; i + 1 < o.length; i++) r.push([o[0], o[i], o[i + 1]]); return r; };
  for (const { s, c, z } of shapes) {
    const col = hex(c), z0 = (z - .5) * TH, z1 = (z + .5) * TH, rim = col.map(q => mix(q, .92, .55)); for (const t of triangles(...s)) for (const q of keep(t)) { if (Math.abs(cross(...q)) < 1e-10) continue; for (const p of q) put(p[0], p[1], z1, [0, 0, 1], col, 0); if (z === 0) for (const p of [q[2], q[1], q[0]]) put(p[0], p[1], z0, [0, 0, -1], col, 0); }
    s.forEach((loop, li) => { const L = (area(loop) > 0) === (li === 0) ? loop : loop.slice().reverse(); for (let i = 0; i < L.length; i++) { let a = L[i], b = L[(i + 1) % L.length]; if (side) { const A = a[0] * side >= 0, B = b[0] * side >= 0; if (!A && !B) continue; if (A !== B) { const k = a[0] / (a[0] - b[0]), m = [0, a[1] + (b[1] - a[1]) * k]; if (A) b = m; else a = m; } } const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-7) continue; const n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0]; for (const [p, h] of [[a, z0], [b, z0], [b, z1], [a, z0], [b, z1], [a, z1]]) put(p[0], p[1], h, n, rim, 1); } });
  }
  return new Float32Array(v);
}

/* ---- Vectors ---- */
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = a => mul(a, 1 / (Math.hypot(...a) || 1));
const mm = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const look = (e, t, u) => { const z = nrm(add(e, t, -1)), x = nrm(cr(u, z)), y = cr(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
const persp = (f, asp, n, r, sx, sy) => new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, -sx, -sy, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]), ortho = (s, n, f) => new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 c; uniform mat4 vp, lp; uniform vec3 O, X, Y, Z; out vec3 w, m, l, q; out vec4 k;
void main(){ w = O + X*p.x + Y*p.y + Z*p.z; m = X*n.x + Y*n.y + Z*n.z; k = c; l = p; vec4 s = lp*vec4(w + normalize(m)*.004, 1.); q = s.xyz*.5 + .5; gl_Position = vp*vec4(w, 1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow; in vec3 w, m, l, q; in vec4 k; out vec4 o; uniform sampler2DShadow sh; uniform vec3 eye, sun; uniform float mat, up, seed; uniform vec4 fade;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5453); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + 1.), f.x), f.y); }
float shade(){ if(q.z > .998 || abs(q.x - .5) > .495 || abs(q.y - .5) > .495) return 1.; float s = 0., a = h(gl_FragCoord.xy)*6.283; for(int i = 0; i < 12; i++){ float r = sqrt((float(i) + .5)/12.)*.0042, t = a + float(i)*2.39996; s += texture(sh, vec3(q.xy + r*vec2(cos(t), sin(t)), q.z - .0012)); } return s/12.; }
void main(){ vec3 n = normalize(m); if(!gl_FrontFacing) n = -n; vec3 col = k.rgb; float d = dot(n, sun), lit = smoothstep(-.05, .25, d)*shade(); vec3 v = normalize(eye - w);
  if(mat > .5){ /* the cutting mat */ vec2 g = w.xz/.2; vec2 a = abs(fract(g - .5) - .5)/fwidth(g), b = abs(fract(g*5. - .5) - .5)/fwidth(g*5.); float major = 1. - min(min(a.x, a.y), 1.), minor = 1. - min(min(b.x, b.y), 1.); float far = smoothstep(7., 2., length(w.xz)); col = vec3(.0040, .046, .030)*(1. + .10*ns(w.xz*160.)); col += vec3(.03, .115, .07)*(major*.34 + minor*.06)*far; }
  else { vec2 g = l.xy + seed; float grain = ns(g*260.)*.55 + ns(g*vec2(90., 420.))*.45; float fibre = smoothstep(.80, .96, ns(g*vec2(38., 300.) + 9.)*.6 + ns(g*vec2(300., 44.))*.5); col *= .955 + .08*grain; col = mix(col, col*1.12 + .02, fibre*.5); if(up > .5) col *= mix(.70, 1., smoothstep(0., .16, l.y)); }
  float wrap = .5 + .5*n.y; vec3 amb = mix(vec3(.30, .33, .32), vec3(.60, .63, .68), wrap); float through = (mat > .5 ? 0. : .10)*smoothstep(.1, -.6, d); vec3 c = col*(amb*.62 + vec3(1.18, 1.08, .94)*(lit*max(d*.62 + .38, 0.) + through)); c += .03*pow(1. - max(dot(n, v), 0.), 4.)*(mat > .5 ? 0. : 1.);
  if(mat > .5) c *= 1. - .55*smoothstep(1.4, 5.5, length(w.xz - vec2(.2, .2)));
  o = vec4(pow(c, vec3(1./2.2)), 1.); }`;

class Paper {
  constructor(cv) {
    const gl = this.gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return; this.cv = cv;
    const mk = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
    this.main = mk(VS, FS); this.depth = mk(VS, `#version 300 es\nprecision mediump float; void main(){}`); const N = this.N = 2048; this.map = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.map); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, N, N); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.map, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.enable(gl.DEPTH_TEST);
  }
  mesh(data) { const gl = this.gl, va = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); for (const [i, n, o] of [[0, 3, 0], [1, 3, 12], [2, 4, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); } return { va, n: data.length / 10, seed: rnd() * 9 }; }
  draw(list, cam) {
    const gl = this.gl, sun = nrm([-.62, 1.0, .95]), lp = mm(ortho(1.75, 1, 8), look(add([0, .3, 0], sun, 4), [0, .3, 0], [0, 1, 0])); const pass = (g, sha) => { gl.useProgram(g.p); gl.uniformMatrix4fv(g.u.vp, false, sha ? lp : cam.vp); if (!sha) { gl.uniformMatrix4fv(g.u.lp, false, lp); gl.uniform3fv(g.u.eye, cam.eye); gl.uniform3fv(g.u.sun, sun); gl.uniform1i(g.u.sh, 0); } for (const d of list) { if (sha && d.mat) continue; gl.uniform3fv(g.u.O, d.O); gl.uniform3fv(g.u.X, d.X); gl.uniform3fv(g.u.Y, d.Y); gl.uniform3fv(g.u.Z, d.Z || cr(d.X, d.Y)); if (!sha) { gl.uniform1f(g.u.mat, d.mat ? 1 : 0); gl.uniform1f(g.u.up, d.up ? 1 : 0); gl.uniform1f(g.u.seed, d.m.seed); } gl.bindVertexArray(d.m.va); gl.drawArrays(gl.TRIANGLES, 0, d.m.n); } };
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.N, this.N); gl.clear(gl.DEPTH_BUFFER_BIT); pass(this.depth, true); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clearColor(.03, .15, .12, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, this.map); pass(this.main, false);
  }
}

/* ---- Folding ---- */
const u = a => [Math.cos(a), Math.sin(a), 0];
/* where a V-fold's two halves stand when its pages are at angles L and R */
function vfold(L, R, z, g, fall, h) {
  if (g > PI / 2) { g = PI - g; fall = -fall; } const half = (L - R) / 2, b = u((L + R) / 2), open = [0, 0, fall > 0 ? -1 : 1], arm = a => add(mul(open, Math.cos(g)), u(a), Math.sin(g)), phi = Math.atan2(Math.cos(g), -Math.sin(g) * Math.cos(half));
  const c = nrm(add(mul(open, Math.cos(phi)), b, Math.sin(phi))), O = add([0, 0, z], b, h), dl = arm(L), dr = arm(R); const tidy = d => nrm(add(c, d, -dot(c, d)));
  return [{ O, X: mul(dl, -1), Y: tidy(dl) }, { O, X: dr, Y: tidy(dr) }];
}

/* the same letters, laid flat on ordinary headings: a colour card behind, a card in front */
const NS = 'http://www.w3.org/2000/svg';
function letter(el, front = C.white, back = C.deep) {
  const real = el.textContent.trim().replace(/\s+/g, ' '), text = real.replace(/[’‘]/g, "'").replace(/[–—]/g, '-').replace(/[“”"]/g, "'").toUpperCase(); if (![...text].every(c => c === ' ' || GL[c])) return false;
  const size = parseFloat(getComputedStyle(el).fontSize) * .78, room = el.clientWidth - 6, wide = t => { let w = 0; for (const c of t) w += c === ' ' ? 5 : Math.max(...GL[c].split(/[|/]/).flatMap(p => parse(p).map(q => q[0]))) + 1.5; return w * size / 14; }; const lines = []; let line = ''; for (const w of text.split(' ')) { const n = line ? line + ' ' + w : w; if (line && wide(n) > room) { lines.push(line); line = w; } else line = n; } lines.push(line); seed = 5;
  const sv = document.createElementNS(NS, 'svg'), lead = size * 1.42, W = Math.max(...lines.map(wide)) + 8, H = lead * (lines.length - 1) + size * 1.22; sv.setAttribute('viewBox', `-4 0 ${W} ${H}`); sv.setAttribute('width', W); sv.setAttribute('height', H); sv.setAttribute('aria-hidden', 'true'); const d = s => s.map(p => 'M' + p.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z').join('');
  sv.innerHTML = lines.map((l, i) => { const sh = word(l, { h: size, tilt: .04, col: front, back }), w = sh.width, f = p => [p[0] + w / 2, size * 1.06 + i * lead - p[1]]; return sh.map(s => `<path fill-rule="evenodd" fill="${s.c}" d="${d(s.s.map(q => q.map(f)))}"/>`).join(''); }).join(''); sv.style.cssText = 'display:block;max-width:100%;height:auto;overflow:visible';
  const sr = document.createElement('span'); sr.className = 'vh'; sr.textContent = real; el.replaceChildren(sr, sv); return true;
}
/* no WebGL: the same cut-outs, stacked flat */
function flatten(spread) { const parts = spread.make().filter(p => p.k === 'v'), y0 = p => p.z * .42, all = parts.map(p => [...p.art, ...(p.slide || []), ...(p.front || [])].map(s => `<path fill-rule="evenodd" fill="${s.c}" d="${s.s.map(q => 'M' + q.map(([x, y]) => `${(x * 100).toFixed(1)} ${(-(y + (p.h || 0)) * 100 + y0(p) * 100).toFixed(1)}`).join('L') + 'Z').join('')}"/>`).join('')).join(''); return `<svg viewBox="-108 -132 216 168" aria-hidden="true"><path fill="${spread.page}" d="M-106 -30H106V34H-106Z"/>${all}</svg>`; }

/* ---- Reading it ---- */
function start() {
  for (const h of document.querySelectorAll('[data-cut]')) letter(h, C[h.dataset.cut] || C.white, C[h.dataset.back] || C.deep);
  for (const h of document.querySelectorAll('[data-title]')) letter(h, C.white, C.brick);
  const cv = document.querySelector('canvas[data-book]'), root = document.documentElement; if (!cv) return;
  const secs = [...document.querySelectorAll('[data-spread]')]; let P = null; try { P = new Paper(cv); } catch (e) { console.error(e); }
  if (!P?.gl) { root.classList.remove('popped'); root.classList.add('flat'); secs.forEach((s, i) => { seed = 7; if (BOOK[i]) { const d = document.createElement('div'); d.className = 'cut'; d.innerHTML = flatten(BOOK[i]); s.prepend(d); } }); return; }
  root.classList.add('popped'); seed = 7; const gl = P.gl;
  /* cut everything out */
  const spreads = BOOK.map(b => ({ ...b, parts: b.make().map(p => { if (p.k === 'orb') return { ...p, ball: [0, 1, 2].map(() => P.mesh(build([S(C.white, ring(0, 0, .085, .085, 24))]))), stem: P.mesh(build([S(C.straw, rect(.0, -.02, .1, .04))])) }; if (p.k === 'p') return { ...p, m: P.mesh(build(p.art)) }; const q = { ...p, l: P.mesh(build(p.art, -1)), r: P.mesh(build(p.art, 1)) }; for (const n of ['slide', 'front']) if (p[n]) q[n] = [P.mesh(build(p[n], -1)), P.mesh(build(p[n], 1))]; if (p.arm) q.hand = P.mesh(build([S(C.teal, [[-.03, 0], [.03, 0], [.026, .2], [-.026, .2]]), S(C.blush, ring(0, .22, .034, .036, 14), 1)])); return q; }) }));
  const N = BOOK.length, leafs = Array.from({ length: N + 1 }, (_, j) => { const t = j === 0 || j === N ? .018 : .010, a = j ? BOOK[j - 1].page : C.teal, b = j < N ? BOOK[j].page : C.teal, W = PW + (j === 0 || j === N ? .02 : 0), H = PH + (j === 0 || j === N ? .02 : 0); const mk = (col, z) => { const s = build([S(col, [[0, -H], [W - .04, -H], [W, -H + .04], [W, H - .04], [W - .04, H], [0, H]])]); for (let i = 2; i < s.length; i += 10) s[i] = s[i] > 0 ? t / 2 * (z > 0 ? 1 : 0) : t / 2 * (z > 0 ? 0 : -1); return P.mesh(s); }; return { t, top: mk(a, 1), bot: mk(b, -1) }; });
  const cover = [P.mesh(build([S(C.white, card(-.42, -.5, .84, 1.0, .03)), S(C.coral, card(-.39, -.47, .78, .94, .02), 1), ...word('Pranav', { h: .15, y: .14, col: C.white, z: 2, tilt: .05 }), ...word('Garg', { h: .15, y: -.08, col: C.mustard, z: 2, tilt: .05 }), S(C.teal, hill(-.36, .36, -.44, x => -.3 + .04 * Math.sin(x * 9)), 2)])), P.mesh(build([S(C.white, ring(0, 0, .2, .2, 40)), S(C.coral, ring(0, 0, .17, .17, 40), 1), S(C.mustard, star(0, 0, .12, 8, .55), 2)]))];
  const mat = P.mesh((() => { const s = build([S('#0f4034', rect(-26, -26, 52, 52))]); return s; })()), scraps = Array.from({ length: 9 }, (_, i) => { const a = [[-.95, 1.0], [-.72, 1.14], [1.42, .86], [1.5, -.5], [1.32, -.72], [.3, 1.02], [-.3, 1.1], [1.2, 1.08], [.72, 1.12]][i], c = [C.coral, C.mustard, C.white, C.teal, C.blush, C.aqua, C.straw, C.coral, C.white][i], t = rnd() * 6; return { m: P.mesh(build([S(c, i % 3 ? [[0, 0], [.11 + wob(.05), .02], [.06, .1 + wob(.04)]] : [[0, 0], [.17, .03], [.16, .06], [0, .04]])])), O: [a[0], .004, a[1]], X: [Math.cos(t), 0, Math.sin(t)], Y: [Math.sin(t), 0, -Math.cos(t)] }; }), tab = P.mesh(build([S(C.white, card(-.2, -.075, .38, .15, .03)), S(C.coral, [[.09, -.035], [.15, 0], [.09, .035]], 1), S(C.coral, rect(.0, -.012, .09, .024), 1)]));
  const tabs = spreads.map(s => s.tab ? { v: 0, want: 0, in: null } : null); tabs.forEach((t, i) => { if (!t) return; const e = document.createElement('input'); e.type = 'range'; e.min = 0; e.max = 100; e.value = 0; e.className = 'tab'; e.setAttribute('aria-label', BOOK[i].tab); e.tabIndex = -1; document.querySelector('.tabs').append(e); e.addEventListener('input', () => { t.want = e.value / 100; t.touched = true; wake(); }); t.in = e; });
  let vw, vh, wide, q = Math.min(devicePixelRatio || 1, 2), T = -1, goal = 0, intro = calm ? 1 : 0, lx = 0, ly = 0, px = 0, py = 0, awake = 0, last = 0, slow = 0, vis = -1, tug = null, since = 0;
  const wake = (n = 40) => { awake = Math.max(awake, n); };
  const size = () => { vw = cv.clientWidth; vh = cv.clientHeight; wide = vw > 820; cv.width = Math.round(vw * q); cv.height = Math.round(vh * q); wake(); };
  /* scroll to page: rest on a spread, then turn */
  let tops = []; const measure = () => { tops = secs.map(s => { const r = s.getBoundingClientRect(); return [r.top + scrollY, r.height]; }); };
  function where() { const y = scrollY + 1; let i = 0; while (i < tops.length - 1 && y >= tops[i + 1][0]) i++; const f = clamp((y - tops[i][0]) / tops[i][1]); const g = i + (i < tops.length - 1 ? ease(clamp((f - .42) / .5)) : 0); return calm ? Math.round(g) : g; }

  function pose(t) { /* t = 2.5 means the leaf between spread 2 and spread 3 is upright */
    const list = [{ m: mat, O: [0, -.012, 0], X: [1, 0, 0], Y: [0, 0, -1], mat: 1 }, ...scraps.filter(s => wide || s.O[2] < .8)]; const angle = j => PI * ease(clamp(t - j + 1)); /* leaf j is over once t >= j */
    const ang = leafs.map((_, j) => angle(j)); let below = 0; const total = leafs.reduce((s, l) => s + l.t, 0), root = mix(-.54, 0, clamp(t + 1)) + mix(0, .54, clamp(t - N + 1));
    /* leaves rest on the pile they're leaving or joining */
    const pivot = []; { let hr = 0; for (let j = N; j >= 0; j--) { pivot[j] = hr + leafs[j].t / 2; hr += leafs[j].t; } let hl = 0; for (let j = 0; j <= N; j++) { const k = ang[j] / PI; pivot[j] = mix(pivot[j], hl + leafs[j].t / 2, k); hl += leafs[j].t; } }
    leafs.forEach((l, j) => { const X = u(ang[j]), O = [root, pivot[j], 0]; for (const m of [l.top, l.bot]) list.push({ m, O, X, Y: [0, 0, -1] }); });
    if (ang[0] < PI * .98) list.push({ m: cover[0], O: add([root, pivot[0], 0], add(mul(u(ang[0]), .54), u(ang[0] + PI / 2), .012)), X: u(ang[0]), Y: [0, 0, -1] });
    if (ang[N] > .02) list.push({ m: cover[1], O: add([root, pivot[N], 0], add(mul(u(ang[N]), .54), u(ang[N] - PI / 2), .012)), X: mul(u(ang[N]), -1), Y: [0, 0, -1] });
    spreads.forEach((s, i) => {
      const L = ang[i], R = ang[i + 1], open = (L - R) / PI; if (open < .015) return; const tb = tabs[i], v = tb ? tb.v : 0, base = [root, Math.max(pivot[i], pivot[i + 1]) + .006, 0], put = (m, f, up, extra) => list.push({ m, O: add(add(f.O, base), extra || [0, 0, 0]), X: f.X, Y: f.Y, up });
      for (const p of s.parts) {
        if (p.k === 'v') { const [l, r] = vfold(L, R, p.z, p.g, p.fall, p.h || 0); put(p.l, l, 1); put(p.r, r, 1); if (p.slide) { const d = .42 * v; put(p.slide[0], l, 0, mul(l.Y, d)); put(p.slide[1], r, 0, mul(r.Y, d)); put(p.front[0], l, 1); put(p.front[1], r, 1); } if (p.hand) { const a = mix(-2.5, -.35, v), z = cr(r.X, r.Y), O = add(add(add(r.O, r.X, .45), r.Y, .335), z, .012); put(p.hand, { O, X: add(mul(r.X, Math.cos(a)), r.Y, Math.sin(a)), Y: add(mul(r.X, -Math.sin(a)), r.Y, Math.cos(a)) }, 0); } }
        else if (p.k === 'f') { const h = p.h * (p.grow ? mix(.34, 1.15, v) : 1), O = mul(u((L + R) / 2), h); put(p.l, { O, X: mul(u(L), -1), Y: [0, 0, -1] }, 0); put(p.r, { O, X: u(R), Y: [0, 0, -1] }, 0); }
        else if (p.k === 'p') { const a = v * PI * .5 * clamp(open * 1.6 - .6), pg = p.x < 0 ? L : R, n = u(pg + (p.x < 0 ? -PI / 2 : PI / 2)), X = p.x < 0 ? mul(u(L), -1) : u(R); put(p.m, { O: add(add([0, 0, p.z], u(pg), Math.abs(p.x)), n, .008), X, Y: add(mul([0, 0, -1], Math.cos(a)), n, Math.sin(a)) }, 0); }
        else if (p.k === 'orb') { const a = mix(-1.35, 1.35, v), O = add(add(mul(u((L + R) / 2), p.h + .012), u(R), Math.cos(a) * .84), [0, 0, 1], -.06 - Math.sin(a) * .47), n = u(R + PI / 2); const c = add(O, n, .075); p.ball.forEach((m, k) => { const b = k * PI / 3, X = add(mul(u(R), Math.cos(b)), [0, 0, 1], Math.sin(b)); put(m, { O: c, X, Y: n }, 0); }); }
      }
      if (tb) { const d = tb.v * .16 + (tb.touched || calm ? 0 : .012 * Math.max(0, Math.sin((performance.now() - since) / 420))), O = add(add([0, -.012, .32], u(R), PW + .02 + d), base), k = clamp(open * 8 - 7); if (k > 0) list.push({ m: tab, O, X: u(R), Y: [0, 0, -1] }); tb.at = [O, k]; }
    });
    return list;
  }
  function camera() { const el = .60 + ly * .10 + (1 - intro) * .5, az = lx * .30, d = wide ? 4.35 : 5.0, t = [0, .30, .02], eye = [t[0] + Math.sin(az) * Math.cos(el) * d, t[1] + Math.sin(el) * d, t[2] + Math.cos(az) * Math.cos(el) * d], asp = vw / vh; const f = wide ? Math.min(3.45, 2.12 * asp) : Math.min(3.55 * asp, 2.7); return { eye, vp: mm(persp(f, asp, .5, 60, wide ? .285 : 0, wide ? -.02 : .43), look(eye, t, [0, 1, 0])) }; }
  const project = (p, m) => { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(1 + (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w) / 2 * vw, (1 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) / 2 * vh]; };
  function paint() {
    const t = mix(-1, T, ease(intro)), cam = camera(); P.draw(pose(t), cam); const now = Math.round(t); tabs.forEach((tb, i) => { if (!tb) return; const on = i === now && tb.at && Math.abs(t - i) < .08 && intro > .98; tb.in.style.display = on ? '' : 'none'; tb.in.tabIndex = on ? 0 : -1; if (on) { const O = add(tb.at[0], [1, 0, 0], -tb.v * .16), a = project(add(O, [-.05, 0, 0]), cam.vp), b = project(add(O, [.36, 0, 0]), cam.vp); tb.in.style.transform = `translate(${a[0].toFixed(1)}px,${((a[1] + b[1]) / 2 - 26).toFixed(1)}px)`; tb.in.style.width = Math.max(64, b[0] - a[0]).toFixed(1) + 'px'; } });
    if (!wide) secs.forEach((s, i) => { const up = scrollY + vh - tops[i][0] - tops[i][1], o = up > 0 ? clamp(1 - up / (vh * .1)).toFixed(2) : ''; const e = s.querySelector('.say'); if (e && e.style.opacity !== o) e.style.opacity = o; }); /* on a phone the words fade before they reach the book */
    if (now !== vis) { vis = now; secs.forEach((s, i) => s.classList.toggle('on', i === clamp(now, 0, secs.length - 1))); }
  }
  function frame(now) {
    requestAnimationFrame(frame); const gap = now - last, dt = Math.min(gap / 1000, .12); last = now; if (document.hidden) return; goal = where(); if (STILL) { lx = ly = 0; }
    const k = calm ? 1 : 1 - Math.exp(-9 * dt); let move = Math.abs(goal - T); T = move < .0004 ? goal : T + (goal - T) * k; lx += (px - lx) * (1 - Math.exp(-5 * dt)); ly += (py - ly) * (1 - Math.exp(-5 * dt)); if (intro < 1) { intro = Math.min(1, intro + dt / 2.1); wake(); } for (const t of tabs) if (t) { const d = t.want - t.v; t.v += d * (calm ? 1 : 1 - Math.exp(-14 * dt)); move += Math.abs(d); }
    const tb = tabs[Math.round(T)]; if (tb !== tug) { tug = tb; since = now; } if (!calm && tb && !tb.touched && now - since < 7900) wake(2); /* the tab nods three times, then waits */ if (move + Math.abs(px - lx) + Math.abs(py - ly) > .002) wake(8); if (awake <= 0) return; awake--; paint();
    slow = slow * .93 + (gap > 30 && gap < 400 ? .07 : 0); if (slow > .7 && q > .8) { q = Math.max(.8, q * .8); slow = 0; size(); paint(); }
  }
  if (!calm) addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; px = (e.clientX / innerWidth - .5) * 2; py = (e.clientY / innerHeight - .5) * 2; wake(); }, { passive: true });
  addEventListener('scroll', () => wake(), { passive: true }); addEventListener('resize', () => { measure(); size(); paint(); }); new ResizeObserver(() => { measure(); wake(); }).observe(document.body);
  measure(); size(); T = goal = where(); if (T > .5) intro = 1; paint(); requestAnimationFrame(t => { last = t; frame(t); });
  window.__popup = { tabs, get T() { return T; }, get intro() { return intro; }, get calls() { return pose(T).length; }, vfold };
}
start();
