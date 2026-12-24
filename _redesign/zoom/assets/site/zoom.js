// One picture, eight levels deep, and the last level contains the first. Every level is drawn in its own units inside a
// "door" in the level above, so the camera only ever multiplies: nothing is swapped, it is all really in there.

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });

const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t;
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- a small kit for drawing flat shapes ---------- */
let g, K = 1, T = 0; // context, pixels per unit at this level, seconds
const store = new Map(), P2 = d => store.get(d) || (store.set(d, new Path2D(d)), store.get(d));
const R = (x, y, w, h, c, r = 0) => { g.fillStyle = c; if (!r) return g.fillRect(x, y, w, h); g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const C = (x, y, r, c, ry = r, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, a, 0, TAU); g.fill(); };
const F = (d, c) => { g.fillStyle = c; g.fill(P2(d)); };
const S = (d, c, w, cap = 'round') => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.stroke(P2(d)); };
const LN = (pts, c, w, cap = 'round') => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const PG = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const ARC = (x, y, r, a, b, c, w, cap = 'butt') => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = cap; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
const at = (x, y, s, a, f) => { g.save(); g.translate(x, y); a && g.rotate(a); s !== 1 && g.scale(s, s); const k = K; K *= s; f(); K = k; g.restore(); };

/* ---------- lettering: centre lines, drawn fat with square ends ---------- */
const O = 'M6.8 6.6A3.4 3.4 0 1 1 0 6.6A3.4 3.4 0 1 1 6.8 6.6', B = 'M10 5A5 5 0 1 1 0 5A5 5 0 1 1 10 5', W0 = 2.7;
const GL = {
  a: [6.8, O + 'M6.8 3.2V10'], b: [6.8, O + 'M0 0V10'], c: [5.8, 'M5.5 4A3.4 3.4 0 1 0 5.5 9.2'], d: [6.8, O + 'M6.8 0V10'], e: [6.8, 'M1.4 6.9H6.8A3.4 3.4 0 1 0 5.7 9.1'], f: [3.6, 'M4.2 0H3.6A2 2 0 0 0 1.6 2V10M0 3.4H3.8'],
  g: [6.8, O + 'M6.8 3.2V10.4A3 3 0 0 1 3.8 13.4H1.4'], h: [6, 'M0 0V10M0 6.2A3 3 0 0 1 6 6.2V10'], i: [0, 'M0 3.6V10M0 -.35V-.25'], j: [1.4, 'M1.4 3.6V11.4A2 2 0 0 1 -.6 13.4M1.4 -.35V-.25'], k: [6, 'M0 0V10M5.2 3.2L1 7L5.6 10'], l: [0, 'M0 0V10'],
  m: [11.4, 'M0 3.2V10M0 6A2.85 2.85 0 0 1 5.7 6V10M5.7 6A2.85 2.85 0 0 1 11.4 6V10'], n: [6, 'M0 3.2V10M0 6.2A3 3 0 0 1 6 6.2V10'], o: [6.8, O], p: [6.8, O + 'M0 3.2V13.4'], q: [6.8, O + 'M6.8 3.2V13.4'], r: [3.6, 'M0 3.2V10M0 6.2A3 3 0 0 1 3 3.2H3.4'],
  s: [5.4, 'M5.2 3.3H2.1A1.65 1.65 0 0 0 2.1 6.6H3.5A1.7 1.7 0 0 1 3.5 10H.2'], t: [3.8, 'M1.4 .8V8A2 2 0 0 0 3.4 10H3.8M0 3.4H3.8'], u: [6, 'M0 3.2V7A3 3 0 0 0 6 7V3.2M6 3.2V10'], v: [6.6, 'M.2 3.2L3.3 9.6L6.4 3.2'], w: [10.8, 'M.2 3.2L2.8 9.6L5.4 4.2L8 9.6L10.6 3.2'],
  x: [6, 'M.2 3.2L5.8 10M5.8 3.2L.2 10'], y: [6.6, 'M.2 3.2L3.4 9.6M6.4 3.2L2.4 13'], z: [5.6, 'M0 3.2H5.2L.4 10H5.6'],
  A: [8.6, 'M.2 10L4.3 .5L8.4 10M2 7.4H6.6'], B: [6.4, 'M0 0V10H3.6A2.7 2.7 0 0 0 3.6 4.6H0M0 0H3.1A2.3 2.3 0 0 1 3.1 4.6'], C: [8.2, 'M8 1A5 5 0 1 0 8 9'], D: [7.6, 'M0 0V10H2.6A5 5 0 0 0 2.6 0Z'], E: [5.4, 'M5.2 0H0V10H5.4M0 5H4.4'], F: [5.2, 'M5.2 0H0V10M0 5H4.2'],
  G: [9.6, 'M8.4 1.2A5 5 0 1 0 9.6 6V5.4H6.4'], H: [7, 'M0 0V10M7 0V10M0 5H7'], I: [0, 'M0 0V10'], J: [4.4, 'M4.4 0V7A3 3 0 0 1 1.4 10H0'], K: [6.8, 'M0 0V10M6.2 .2L1 5.4L6.6 10'], L: [5, 'M0 0V10H5'], M: [9.4, 'M0 10V0L4.7 6L9.4 0V10'], N: [7.4, 'M0 10V.2L7.4 9.8V0'], O: [10, B],
  P: [6.9, 'M0 10V0H3.7A3.2 3.2 0 0 1 3.7 6.4H0'], Q: [10, B + 'M6.6 7L9.4 10'], R: [6.8, 'M0 10V0H3.5A3 3 0 0 1 3.5 6H0M3.4 6L6.4 10'], S: [6.2, 'M6 0H2.5A2.5 2.5 0 0 0 2.5 5H3.7A2.5 2.5 0 0 1 3.7 10H.2'], T: [7.6, 'M0 0H7.6M3.8 0V10'], U: [7.2, 'M0 0V6.4A3.6 3.6 0 0 0 7.2 6.4V0'],
  V: [8, 'M.2 0L4 9.4L7.8 0'], W: [12.8, 'M.2 0L3.4 9.4L6.4 2L9.4 9.4L12.6 0'], X: [7, 'M.2 0L6.8 10M6.8 0L.2 10'], Y: [7.4, 'M.2 0L3.7 5V10M7.2 0L3.7 5'], Z: [6.8, 'M0 0H6.4L.4 10H6.8'],
  0: [6.6, 'M3.3 0A3.3 5 0 1 0 3.3 10A3.3 5 0 1 0 3.3 0'], 1: [2.6, 'M0 .8L2.6 0V10'], 2: [6.2, 'M.2 0H3.3A2.6 2.6 0 0 1 5.4 4.4L.4 10H6.2'], 3: [6, 'M.4 0H3.4A2.4 2.4 0 0 1 3.4 4.8H2M3.4 4.8A2.6 2.6 0 0 1 3.4 10H.2'], 4: [6.8, 'M5 10V0L.4 7H6.8'],
  5: [6, 'M5.6 0H.6V4.4H3.2A2.8 2.8 0 0 1 3.2 10H.2'], 6: [6.4, 'M4.6 0C1.6 .8 0 3.6 0 6.8A3.2 3.2 0 1 0 .6 5'], 7: [6, 'M0 0H5.8L2 10'], 8: [6.2, 'M3.1 4.8A2.4 2.4 0 1 1 3.2 4.8A2.8 2.6 0 1 1 3.1 4.8'], 9: [6.4, 'M1.8 10C4.8 9.2 6.4 6.4 6.4 3.2A3.2 3.2 0 1 0 5.8 5'],
  '.': [0, 'M0 9.9V10'], ',': [.4, 'M.4 9.8L0 11.4'], ':': [0, 'M0 4.4V4.5M0 9.9V10'], '!': [0, 'M0 0V5.8M0 9.9V10'], '?': [5, 'M0 .4H2.6A2.4 2.4 0 0 1 4 4.4L2.4 5.6V6.2M2.4 9.9V10'], '-': [2.6, 'M0 6H2.6'], '–': [4.4, 'M0 6H4.4'], '’': [.4, 'M.4 0L0 1.6'], '+': [5.6, 'M0 5H5.6M2.8 2.2V7.8'], '&': [7.6, 'M7.4 10L1.6 3C.4 1 1.8 0 3 0C4.6 0 5.4 2 3.8 3.2L1.6 5C-1 7.2 .6 10 3 10C5.4 10 7 8 7 5.8'], '/': [4, 'M4 0L0 10'], '#': [6.4, 'M2.2 0L1.2 10M5.4 0L4.4 10M0 3.2H6.4M0 6.8H6.4'], '*': [5, 'M2.5 0V5.6M0 1.4L5 4.2M5 1.4L0 4.2'], ' ': [2.2, '']
};
const lit = s => [...s].every(c => GL[c]);
function line(s, w = W0) { let x = 0; const out = []; for (const c of s) { const [a, d] = GL[c] || GL[' ']; out.push([x + w / 2, d]); x += a + w + (w > 2 ? .75 : 1.15); } return { w: x - (w > 2 ? .75 : 1.15), out }; }
// size is the height of a capital, x and y its top left. Too small to read is drawn as a bar.
function word(s, x, y, size, c, w = W0, align = 0) { const k = size / (10 + w), L = line(s, w); x -= align * L.w * k; if (size * K < 3.2) { if (size * K > .4) { g.globalAlpha *= .75; R(x, y + size * .35, L.w * k, size * .55, c); g.globalAlpha /= .75; } return L.w * k; }
  g.save(); g.translate(x, y + w / 2 * k); g.scale(k, k); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'square'; g.lineJoin = 'miter'; g.miterLimit = 3; for (const [gx, d] of L.out) { g.save(); g.translate(gx, 0); g.stroke(P2(d)); g.restore(); } g.restore(); return L.w * k; }

/* ---------- people, in one flat style ---------- */
const SKIN = ['#8a5230', '#a8683c', '#6b3d22', '#c08552', '#7a4527'];
function person(x, y, h, o = {}) { // y is the ground
  at(x, y, h, 0, () => { const { shirt = '#fff', legs = '#1b1b2f', skin = SKIN[1], hair = '#140f12', step = 0, arm = [.35, .35], back = false, face = 1 } = o, a = Math.sin(step) * .2, bob = Math.abs(Math.cos(step)) * -.02;
    LN([[-.045, -.44], [-.05 + a * .5, -.22], [-.05 + a + (a < 0 ? -.02 : 0), a < 0 ? -.05 : 0]], legs, .09); LN([[.045, -.44], [.05 - a * .5, -.22], [.05 - a + (a > 0 ? .02 : 0), a > 0 ? -.05 : 0]], legs, .09);
    const armTo = (side, v) => LN([[side * .1, -.72 + bob], [side * (.17 + .04 * Math.cos(v)), -.6 + bob + .02 * Math.sin(v)], [side * (.17 + .13 * Math.cos(v)), -.56 + bob + .15 * Math.sin(v)]], skin, .055);
    armTo(-1, arm[0]); armTo(1, arm[1]); R(-.13, -.8 + bob, .26, .4, shirt, .08); LN([[-.12, -.72 + bob], [-.16, -.62 + bob]], shirt, .075); LN([[.12, -.72 + bob], [.16, -.62 + bob]], shirt, .075);
    R(-.03, -.86 + bob, .06, .1, skin); C(0, -.92 + bob, .085, skin); g.fillStyle = hair; g.beginPath(); if (back) g.arc(0, -.93 + bob, .092, 0, TAU); else { g.arc(0, -.935 + bob, .092, Math.PI * .95, TAU * 1.02); } g.fill(); if (!back && K * h > 60) { C(face * .035 - .02, -.915 + bob, .009, '#120d0d'); C(face * .035 + .035, -.915 + bob, .009, '#120d0d'); } });
}
const magnet = (x, y, s, a, body = '#e6263c', tip = '#fff') => at(x, y, s, a, () => { S('M-.3 .42V0A.3 .3 0 0 1 .3 0V.42', body, .24, 'butt'); R(-.42, .4, .24, .16, tip); R(.18, .4, .24, .16, tip); });

/* ---------- 0. The name ---------- */
const NAME = (() => { const k = .62 / (10 + 2.35), a = line('Pranav', 2.35), b = line('Garg', 2.35), x = -a.w * k / 2; return { k, a, b, x, y: -.72, y2: .04, x2: x + (a.w - b.w) * k, w: a.w * k }; })();
function drawName() {
  R(-3, -3, 6, 6, '#e8432e');
  if (K > 30) { g.fillStyle = '#d93a26'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(1.9, 1.75, .35 + i * .34, 0, TAU); g.arc(1.9, 1.75, .18 + i * .34, 0, TAU, true); g.fill(); } }
  const { k, a, b, x, y, x2, y2 } = NAME;
  for (const [L, X, Y] of [[a, x, y], [b, x2, y2]]) { g.save(); g.translate(X, Y + 2.35 / 2 * k); g.scale(k, k); g.lineCap = 'square'; g.lineJoin = 'miter'; g.miterLimit = 3; g.lineWidth = 2.35; g.strokeStyle = '#fff'; for (const [gx, d] of L.out) { g.save(); g.translate(gx, 0); g.stroke(P2(d)); g.restore(); } g.restore(); }
  if (K < 60) return;
  const L = i => x + (a.out[i][0] - 1.17) * k, top = y + 3.2 * k; // things that live on the letters
  at(L(3) + .2, top, .16, 0, () => { C(0, -.2, .42, '#20140f', .24); C(.42, -.36, .17, '#20140f'); PG([[.3, -.46], [.34, -.66], [.44, -.5]], '#20140f'); PG([[.44, -.5], [.54, -.66], [.57, -.44]], '#20140f'); S(`M-.38 -.16Q-.7 ${-.1 + Math.sin(T * 1.6) * .1} -.62 ${.22 + Math.sin(T * 1.6 + .6) * .12}`, '#20140f', .1); });
  for (const [bx, s] of [[L(5) + .02, 1], [L(5) + .33, -1]]) at(bx, top - .005, .11 * s, 0, () => { g.scale(1, s); C(0, -.36, .3, '#20140f', .2, -.35); C(.26, -.58 + (Math.sin(T * 3 + s) > .93 ? .08 : 0), .13, '#20140f'); PG([[.36, -.62], [.58, -.55], [.36, -.5]], '#ffc21a'); LN([[-.02, -.2], [-.02, 0]], '#20140f', .04); LN([[.09, -.2], [.09, 0]], '#20140f', .04); });
  { const lx = x2 - .2, by = y2 + .62; LN([[lx - .1, by], [lx + .06, y2 - .02]], '#ffc21a', .018); LN([[lx + .06, by], [lx + .22, y2 - .02]], '#ffc21a', .018); for (let i = 1; i < 9; i++) { const t = i / 9; LN([[lx - .1 + .16 * t, by - .64 * t], [lx + .06 + .16 * t, by - .64 * t]], '#ffc21a', .013); }
    person(lx + .1, y2 + .21, .34, { shirt: '#ffc21a', legs: '#26324d', arm: [.8, -.3 + Math.sin(T * 1.4) * .35], back: true }); LN([[lx + .19, y2 - .02], [lx + .3, y2 + .0 + Math.sin(T * 1.4) * .05]], '#26324d', .012); R(lx + .28, y2 - .05 + Math.sin(T * 1.4) * .05, .045, .1, '#fff', .02); }
  { const kx = .95 + Math.sin(T * .6) * .06, ky = -1.05 + Math.cos(T * .8) * .05, hx = L(1) + .1; g.strokeStyle = '#fff'; g.lineWidth = .006; g.beginPath(); g.moveTo(hx, top - .17); g.quadraticCurveTo(.5, -.72, kx, ky); g.stroke(); person(hx - .04, top, .2, { shirt: '#26324d', legs: '#ffc21a', arm: [.3, -.9] }); at(kx, ky, .13, .5 + Math.sin(T) * .1, () => { PG([[0, -1], [.75, 0], [0, 1], [-.75, 0]], '#ffc21a'); PG([[0, -1], [.75, 0], [0, 0]], '#26324d'); PG([[0, 1], [-.75, 0], [0, 0]], '#26324d'); for (let i = 1; i < 5; i++) C(Math.sin(T * 2 - i) * .16, 1 + i * .34, .09, i % 2 ? '#fff' : '#ffc21a'); }); }
}

/* ---------- 1. A room in Bangalore ---------- */
const bloom = (() => { const r = seeded(4), o = []; for (let i = 0; i < 90; i++) { const a = r() * TAU, d = Math.sqrt(r()); o.push([Math.cos(a) * d * .52, Math.sin(a) * d * .36 - .1, .05 + r() * .07, i % 3]); } return o; })();
const phone = { x: .16, y: .335, hw: .082, hh: .164 };
function drawRoom() {
  R(-4, -4, 8, 8, '#0f8b8d'); if (K > 40) { g.fillStyle = '#0d8082'; for (let i = -16; i < 16; i += 2) g.fillRect(i * .2, -4, .2, 8); }
  R(-4, 1.42, 8, 4, '#0a3b47'); R(-4, 1.36, 8, .07, '#f7fbf8');
  // the window
  g.save(); g.beginPath(); g.rect(.62, -1.35, 1.5, 1.5); g.clip(); R(.6, -1.4, 1.6, 1.6, '#aee9f7'); C(1.86, -1.08, .16, '#ffd23f');
  for (const [cx, cy, s] of [[.95, -1.1, 1], [1.55, -.86, .8]]) { const d = (T * .012 + cx) % 1.9 + .4; C(d, cy, .13 * s, '#fff', .05 * s); C(d + .1 * s, cy - .03, .1 * s, '#fff', .06 * s); }
  for (const [x, w, h, c] of [[.62, .3, .62, '#5fc4de'], [.9, .24, .86, '#46afcd'], [1.18, .36, .5, '#5fc4de'], [1.7, .28, .74, '#46afcd'], [1.94, .3, .52, '#5fc4de']]) { R(x, .2 - h, w, h, c); if (K > 90) for (let i = 0; i < w / .07 - 1; i++) for (let j = 0; j < h / .1 - 1; j++) R(x + .03 + i * .07, .24 - h + j * .1, .035, .05, (i * 7 + j * 3) % 5 ? '#c9f1fa' : '#ffd23f'); }
  R(.96, .2 - .96, .12, .1, '#33333f'); S('M1.52 .3C1.5 0 1.55 -.1 1.5 -.3M1.51 -.1L1.3 -.34M1.52 -.16L1.74 -.36', '#4a2c2a', .035); for (const [x, y, r, c] of bloom) if (K > 60 || c === 0) C(1.52 + x + Math.sin(T * .8 + y * 5) * .008, -.36 + y, r, ['#f58fb8', '#ee6aa0', '#fbb7d2'][c]);
  g.restore(); S('M.62 -1.35H2.12V.15H.62ZM1.37 -1.35V.15M.62 -.6H2.12', '#f7fbf8', .05, 'butt'); R(.52, .15, 1.7, .07, '#f7fbf8');
  for (const s of [0, 1]) { const x = s ? 2.12 : .62, d = s ? -1 : 1, w = .2 + Math.sin(T * .7 + s) * .015; F(`M${x - d * .12} -1.45H${x + d * w}C${x + d * (w - .06)} -.9 ${x + d * (w + .05)} -.4 ${x + d * (w - .02)} .5H${x - d * .12}Z`, '#ff6b4a'); if (K > 80) for (const q of [.02, .09]) LN([[x + d * q, -1.42], [x + d * (q + .01), .48]], '#e4532f', .012); } R(.4, -1.49, 1.95, .05, '#ffd23f');
  // shelves with four things that matter later
  R(-2.15, -.62, 1.5, .055, '#f7fbf8'); R(-2.15, -1.2, 1.5, .055, '#f7fbf8');
  const bk = ['#ffd23f', '#e6263c', '#f7fbf8', '#f58fb8', '#0a3b47', '#ff6b4a', '#ffd23f', '#aee9f7']; let bx = -2.08; bk.forEach((c, i) => { const w = .05 + (i * 37 % 5) * .008, h = .26 + (i * 53 % 7) * .02; if (i === 6) at(bx + .1, -1.2, 1, .28, () => R(-.03, -h, w, h, c)); else R(bx, -1.2 - h, w, h, c); bx += w + .008; });
  magnet(-1.2, -1.42, .3, 0); C(-.86, -1.35, .11, '#ff9d2e'); S('M-1.03 -1.31C-.98 -1.24 -.7 -1.33 -.69 -1.4', '#f7fbf8', .022); R(-.88, -1.24, .04, .05, '#0a3b47');
  g.save(); g.beginPath(); g.roundRect(-2.02, -.95, .24, .33, .05); g.clip(); R(-2.1, -1, .4, .4, '#d7f4f3'); for (const [y, c] of [[-.84, '#ffd23f'], [-.78, '#e6263c'], [-.71, '#ff9d2e'], [-.66, '#5a3fc0']]) F(`M-2.1 ${y}Q-1.96 ${y - .03} -1.9 ${y}T-1.7 ${y}V-.5H-2.1Z`, c); g.restore(); R(-2.04, -.99, .28, .05, '#0a3b47', .01);
  R(-1.62, -.88, .3, .26, '#ffd23f'); R(-1.62, -.88, .05, .26, '#0a3b47'); word('Aa', -1.52, -.81, .11, '#0a3b47'); at(-1.0, -.62, .3, 0, () => { R(-.22, -.42, .44, .42, '#ff6b4a', .06); for (const [a, l] of [[-.9, .7], [-.4, .9], [.1, 1], [.55, .85], [1, .6]]) F(`M0 -.4Q${Math.sin(a - .3) * l * .6} ${-.4 - Math.cos(a - .3) * l * .6} ${Math.sin(a) * l} ${-.4 - Math.cos(a) * l}Q${Math.sin(a + .3) * l * .6} ${-.4 - Math.cos(a + .3) * l * .6} 0 -.4`, '#8fd14f'); });
  // the clock keeps Bangalore time
  { const d = new Date(Date.now() + 198e5), h = frozen ? 10 : d.getUTCHours() + d.getUTCMinutes() / 60, m = frozen ? 9 : d.getUTCMinutes(), s = frozen ? 0 : d.getUTCSeconds(); at(-.02, -1.02, .22, 0, () => { C(0, 0, 1, '#f7fbf8'); C(0, 0, .86, '#0a3b47'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; LN([[Math.sin(a) * .66, Math.cos(a) * .66], [Math.sin(a) * .76, Math.cos(a) * .76]], '#f7fbf8', .05); } const ha = h / 12 * TAU, ma = m / 60 * TAU, sa = s / 60 * TAU; LN([[0, 0], [Math.sin(ha) * .4, -Math.cos(ha) * .4]], '#f7fbf8', .11); LN([[0, 0], [Math.sin(ma) * .62, -Math.cos(ma) * .62]], '#f7fbf8', .08); LN([[0, 0], [Math.sin(sa) * .68, -Math.cos(sa) * .68]], '#ffd23f', .035); C(0, 0, .08, '#ffd23f'); }); }
  R(-.37, -.62, .56, .3, '#ffd23f'); word('* * * * *', -.09, -.53, .11, '#0a3b47', 2.2, .5);
  // the desk
  R(-1.7, .62, .08, .82, '#d98a00'); R(1.55, .62, .08, .82, '#d98a00'); R(.72, .62, .76, .5, '#f2a516'); R(.78, .68, .64, .17, '#ffc244'); R(.78, .89, .64, .17, '#ffc244'); C(1.1, .765, .02, '#0a3b47'); C(1.1, .975, .02, '#0a3b47'); R(-1.85, .53, 3.6, .1, '#ffc244');
  R(-1.02, .1, .72, .43, '#0a3b47', .025); R(-.98, .14, .64, .35, '#12263f'); if (K > 70) { const r = seeded(9), n = 9; for (let i = 0; i < n; i++) { let x = -.95 + (i % 4 === 0 ? 0 : i % 3 * .035); const tot = 2 + r() * 3 | 0; for (let j = 0; j < tot; j++) { const w = .03 + r() * .09, c = ['#ffd23f', '#f58fb8', '#8fd14f', '#aee9f7'][r() * 4 | 0]; const typed = i === n - 1 ? clamp((T * .5 % 3) - j) : 1; R(x, .165 + i * .034, w * typed, .013, c); x += w + .015; } } } R(-1.1, .515, .88, .022, '#c9d8d8');
  R(-1.45, .36, .11, .17, 'rgba(255,255,255,.4)'); R(-1.44, .41, .09, .12, '#c96f2b'); if (K > 80) for (const i of [0, 1]) { const q = T * .25 + i * .5; S(`M${-1.42 + i * .05} .33Q${-1.45 + i * .05 + Math.sin(q * 5) * .02} .27 ${-1.42 + i * .05} .21T${-1.42 + i * .05} .1`, 'rgba(255,255,255,.65)', .012); }
  PG([[1.02, -.02], [.58, .53], [1.58, .53]], 'rgba(255,236,150,.35)'); R(1.3, .49, .22, .04, '#e6263c', .01); LN([[1.41, .5], [1.5, .2], [1.12, -.06]], '#e6263c', .028); at(1.09, -.05, .2, -.5, () => F('M-.55 .32A.55 .55 0 0 1 .55 .32Z', '#e6263c'));
  PG([[.06, .53], [.26, .53], [.2, .4], [.12, .4]], '#e6263c'); R(phone.x - .1, phone.y - .19, .2, .38, '#14141c', .028);
  // the cat has the chair
  R(-.98, 1.36, .5, .05, '#14141c'); LN([[-.73, 1.36], [-.73, 1.08]], '#14141c', .05); for (const x of [-.96, -.5]) C(x, 1.42, .035, '#14141c'); R(-1.06, 1.0, .66, .1, '#e6263c', .05); R(-1.04, .66, .1, .4, '#e6263c', .05);
  at(-.68, 1.0, .5, 0, () => { S(`M.34 -.08C.66 -.06 .62 ${-.4 + Math.sin(T * 1.3) * .08} ${.76 + Math.sin(T * 1.3) * .06} -.46`, '#ff9d2e', .08); C(.08, -.16, .32, '#ff9d2e', .18); C(-.24, -.3, .15, '#ff9d2e'); PG([[-.37, -.36], [-.36, -.55], [-.25, -.43]], '#ff9d2e'); PG([[-.24, -.43], [-.13, -.55], [-.11, -.36]], '#ff9d2e'); for (const x of [0, .12, .24]) LN([[x, -.33], [x + .02, -.22]], '#e4751a', .035); const wink = Math.sin(T * .9) > .96; for (const x of [-.3, -.19]) wink ? LN([[x - .02, -.3], [x + .02, -.3]], '#14141c', .015) : C(x, -.3, .02, '#14141c'); });
}

/* ---------- 2. Magnet Mob, running on the phone ---------- */
const mob = (() => { const r = seeded(21), o = []; for (let i = 0; i < 74; i++) { const d = Math.pow(r(), .8); o.push({ d, x: (r() * 2 - 1) * (.88 - .25 * d), p: r() * TAU }); } return o.sort((a, b) => b.d - a.d); })();
const foes = (() => { const r = seeded(5), o = []; for (let i = 0; i < 30; i++) o.push({ x: r() * 2 - 1, d: r(), p: r() * TAU }); return o.sort((a, b) => b.d - a.d); })();
const HERO = { x: 0, y: 1.08, h: .62 };
function runner(x, y, h, c, p, back) { person(x, y, h, { shirt: c, legs: c, skin: c, hair: c, step: p, arm: [.4 + Math.sin(p) * .9, .4 - Math.sin(p) * .9], back }); }
function drawGame() {
  R(-1, -1.6, 2, 3.2, '#3fb950'); R(-1, -1.6, 2, 1.12, '#66cdf5'); for (const [x, y, s] of [[-.42, -.92, 1], [.36, -.78, .8]]) { C(x, y, .13 * s, '#fff', .045 * s); C(x + .07, y - .03, .08 * s, '#fff', .05 * s); }
  for (const [x, h] of [[-.55, .16], [-.38, .24], [.3, .2], [.5, .28]]) PG([[x - .2, -.48], [x, -.48 - h], [x + .2, -.48]], '#2f9e63');
  const Y = d => 1.32 - 1.8 * (1 - Math.pow(1 - d, 1.7)), W = y => .12 + (y + .48) * .3; PG([[-.12, -.48], [.12, -.48], [.72, 1.4], [-.72, 1.4]], '#eef2f7');
  for (let i = 0; i < 12; i++) { const a = ((i + T * .9) % 12) / 12, y0 = -.48 + 1.9 * a ** 1.9, y1 = -.48 + 1.9 * Math.min(1, a + .035) ** 1.9; for (const s of [-1, 1]) PG([[s * W(y0), y0], [s * W(y0) * 1.09, y0], [s * W(y1) * 1.09, y1], [s * W(y1), y1]], i % 2 ? '#e6263c' : '#fff'); }
  if (K > 45) for (const f of foes) runner(f.x * .13, -.36 - f.d * .1, .11 - f.d * .03, '#e6263c', T * 9 + f.p);
  { const m = Math.sin(T * .9) * .12, mx = .2 + m; g.strokeStyle = 'rgba(230,38,60,.55)'; g.lineWidth = .012; for (let i = 0; i < 4; i++) { const q = (T * .7 + i / 4) % 1; g.globalAlpha = 1 - q; g.beginPath(); g.ellipse(mx, -.42 + q * .42, .05 + q * .13, .03 + q * .05, 0, 0, Math.PI); g.stroke(); } g.globalAlpha = 1; for (let i = 0; i < 4; i++) { const q = (T * .28 + i / 4) % 1; at(mx + Math.sin(q * 6 + i * 2) * .06, .02 - q * .42, 1, Math.sin(T * 3 + i) * .7, () => runner(0, .06, .13 - q * .04, '#1b62f2', T * 14 + i)); } magnet(mx, -.62, .3, Math.sin(T * .9) * -.12); }
  for (const [s, c, t] of [[-1, '#1b62f2', '+20'], [1, '#8b3fe0', '2']]) { const x = s * .165; g.globalAlpha = .82; R(x - .15, -.06, .3, .24, c, .015); g.globalAlpha = 1; R(x - .165, -.09, .02, .32, '#fff'); R(x + .145, -.09, .02, .32, '#fff'); if (s < 0) word(t, x, 0, .12, '#fff', W0, .5); else { LN([[x - .075, .035], [x - .02, .09]], '#fff', .024, 'butt'); LN([[x - .02, .035], [x - .075, .09]], '#fff', .024, 'butt'); word(t, x + .05, 0, .12, '#fff', W0, .5); } }
  for (const m of mob) { const y = 1.02 - m.d * .72, w = W(y); if (Math.abs(m.x * w) < .15 && y > .55) continue; runner(m.x * w * .95, y, .3 - m.d * .17, m.p > 5.4 ? '#4d88ff' : '#1b62f2', T * 11 + m.p, true); }
  R(-.44, -1.12, .88, .3, '#1b2a6b', .05); word('Magnet Mob', 0, -1.03, .1, '#fff', 2.4, .5);
  runner(HERO.x, HERO.y, HERO.h, '#1b62f2', T * 9, true); { const bob = Math.abs(Math.cos(T * 9)) * -.02 * HERO.h; void bob; }
}

/* ---------- 3. Drizzl, printed on a shirt ---------- */
const sand = ['#ff8a3d', '#ffc93c', '#12b5a6', '#ea3b74', '#6a3fd0'];
const grains = (() => { const r = seeded(33), o = []; for (let tries = 0; o.length < 230 && tries < 9000; tries++) { const q = { x: (r() * 2 - 1) * .8, y: .52 + r() * .5, r: .017 + r() * .02 }; if (Math.hypot(q.x - .2, q.y - .74) < q.r + .046) continue; if (o.every(p => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 > (p.r + q.r) ** 2)) { q.c = r() * 5 | 0; o.push(q); } } return o; })();
const GRAIN = { x: .2, y: .74, r: .042 }, wave = (x, a, p) => Math.sin(x * 2.1 + p) * a + Math.sin(x * 4.7 + p * 2.3) * a * .4;
function drawSand() {
  R(-4, -4, 8, 8, '#ffd6da'); if (K > 30) for (let i = 0; i < 7; i++) R(-4, -2.4 + i * .36, 8, .012, '#ffc2c9');
  const layer = (y, a, p, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(-4, 4); for (let x = -4; x <= 4; x += .08) g.lineTo(x, y + wave(x, a, p)); g.lineTo(4, 4); g.fill(); };
  // a pail tips sand from above; the heap under it breathes a little as it builds
  const px = -1.24, heap = .3 + Math.sin(T * .5) * .012; F(`M${px - .75} .42Q${px - .2} .3 ${px} ${heap - .16}Q${px + .2} .3 ${px + .8} .42Z`, '#ea3b74');
  if (K > 26) { const n = 60, r = seeded(8); for (let i = 0; i < n; i++) { const u = (T * .8 + r()) % 1, sx = (r() - .5) * .07; C(px + sx + .03 * (1 - u), -1.02 + (heap + .86) * u * u, .009 + r() * .008, r() > .3 ? '#ea3b74' : '#ff6f9b'); } }
  at(px + .26, -1.16, .42, -1.95 + Math.sin(T * .5) * .05, () => { S('M-.5 -.4C-.5 -1.2 .5 -1.2 .5 -.4', '#6a3fd0', .05); PG([[-.5, -.42], [.5, -.42], [.38, .5], [-.38, .5]], '#12b5a6'); R(-.54, -.5, 1.08, .14, '#0c8f84', .05); PG([[-.38, .05], [.42, .05], [.38, .5], [-.36, .5]], '#0fa396'); });
  layer(.42, .05, 0, sand[0]); layer(.52, .035, 1.4, sand[1]);
  { const wx = 1.25; g.fillStyle = '#4fc3f7'; g.beginPath(); g.moveTo(wx - .55, .43); for (let i = 0; i <= 20; i++) g.lineTo(wx - .55 + i * .055, .43 + Math.sin(i * .9 + T * 3) * .008); g.quadraticCurveTo(wx + .4, .72, wx, .73); g.quadraticCurveTo(wx - .42, .7, wx - .55, .43); g.fill(); for (let i = 0; i < 3; i++) { const q = (T * .5 + i / 3) % 1; g.strokeStyle = `rgba(255,255,255,${1 - q})`; g.lineWidth = .012; g.beginPath(); g.ellipse(wx, .455, q * .4, q * .035, 0, 0, TAU); g.stroke(); } const q = (T * .5) % 1; C(wx, -.9 + 1.35 * q * q, .03, '#4fc3f7', .042); }
  layer(1.08, .06, 2.2, sand[2]); layer(1.5, .07, .6, sand[3]); layer(1.95, .06, 3.1, sand[4]);
  if (K > 30) for (const q of grains) { C(q.x, q.y, q.r, ['#ff6f1f', '#fff0b8', '#12b5a6', '#ea3b74', '#e59a00'][q.c]); if (K > 260) C(q.x - q.r * .3, q.y - q.r * .35, q.r * .28, 'rgba(255,255,255,.6)'); }
  if (K > 40) { const r = seeded(12); for (let i = 0; i < 200; i++) { const x = (r() * 2 - 1) * 2.2, y = 1.2 + r() * 1.1; C(x, y, .012 + r() * .012, r() > .5 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.16)'); } }
  // the name is a row of glass tubes with the same sand in them
  const y = -.56, size = .7, k = size / (10 + W0), L = line('Drizzl'), x = -L.w * k / 2 + .12; const gr = g.createLinearGradient(0, -1.4, 0, 11.4); let u = 0; for (const [c, h] of [['#ffffff', .2], [sand[4], .17], [sand[3], .15], [sand[2], .19], [sand[1], .14], [sand[0], .15]]) { gr.addColorStop(u, c); u = Math.min(1, u + h); gr.addColorStop(u, c); }
  g.save(); g.translate(x, y + W0 / 2 * k); g.scale(k, k); g.lineCap = 'square'; g.lineJoin = 'miter'; g.miterLimit = 3; for (const [w, c] of [[W0, '#4a1230'], [W0 - .75, gr]]) for (const [gx, d] of L.out) { g.save(); g.translate(gx, 0); g.lineWidth = w; g.strokeStyle = c; g.stroke(P2(d)); g.restore(); } g.restore();
}

/* ---------- 4. AFTERARC, on one grain ---------- */
const stars = (() => { const r = seeded(77); return Array.from({ length: 150 }, () => [(r() * 2 - 1) * 2.3, (r() * 2 - 1) * 2.3, .004 + r() * .012, r()]); })(), BOARD = { x: 0, y: -.545, hw: .085, hh: .05 };
// the ball's path is worked out once: it bounces between the planet and a wall of arcs
const shot = (() => { let x = .7, y = .2, vx = -.6, vy = .74; const o = []; const l = Math.hypot(vx, vy); vx /= l; vy /= l; for (let i = 0; i < 900; i++) { x += vx * .012; y += vy * .012; const d = Math.hypot(x, y); if (d < .47 && x * vx + y * vy < 0 || d > .95 && x * vx + y * vy > 0) { const nx = x / d, ny = y / d, q = 2 * (vx * nx + vy * ny); vx -= q * nx; vy -= q * ny; } o.push([x, y]); } return o; })();
function drawOrbit() {
  R(-4, -4, 8, 8, '#20145c'); for (const r of [1.9, 1.55, 1.25]) C(0, 0, r, r > 1.8 ? '#271a6e' : r > 1.5 ? '#2f2180' : '#382a93'); if (K > 30) for (const [x, y, r, p] of stars) C(x, y, r * (1 + .3 * Math.sin(T * 2 + p * 9)), p > .8 ? '#ffd23f' : '#fff');
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + T * .12; ARC(0, 0, .985, a, a + .5, ['#c8f031', '#35d6ed', '#ff5fa2'][i % 3], .05, 'round'); }
  ARC(0, 0, .72, 0, TAU, 'rgba(255,255,255,.22)', .006); at(Math.cos(T * .5 + 2.4) * .72, Math.sin(T * .5 + 2.4) * .72, .1, .4, () => { C(0, 0, .6, '#35d6ed'); C(-.15, -.1, .42, '#7ce9f7'); S('M-1 .3C-.5 .75 .8 .1 1 -.4', '#fff', .1); });
  C(0, 0, .44, '#ff5a4e'); g.save(); g.beginPath(); g.arc(0, 0, .44, 0, TAU); g.clip(); C(.12, .12, .44, '#ff7a5c'); C(-.17, -.12, .3, '#ff9a72'); if (K > 60) for (const [x, y, r] of [[-.2, .1, .07], [.14, -.16, .09], [.22, .16, .05], [-.02, .27, .06], [-.3, -.1, .035], [.02, .02, .04]]) { C(x, y, r, '#e4412f'); C(x + r * .18, y + r * .18, r * .8, '#f0573f'); } g.restore();
  if (K > 90) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; if (Math.abs(((a + Math.PI * .5) % TAU + Math.PI) % TAU - Math.PI) < .3) continue; at(Math.cos(a) * .435, Math.sin(a) * .435, .06, a + Math.PI / 2, () => { if (i % 3) { R(-.3, -.6, .6, .62, ['#fff', '#ffd23f', '#35d6ed'][i % 3]); PG([[-.4, -.58], [0, -1], [.4, -.58]], '#20145c'); R(-.08, -.3, .16, .3, '#20145c'); } else { R(-.05, -.5, .1, .5, '#20145c'); C(0, -.7, .32, '#c8f031'); } }); }
  { const n = (T * 60 | 0) % 860; for (let i = 30; i > 0; i--) { const p = shot[Math.max(0, n - i)]; g.globalAlpha = 1 - i / 31; C(p[0], p[1], .016 * (1 - i / 40), '#ffd23f'); } g.globalAlpha = 1; C(...shot[n], .024, '#fff'); }
  { const w = 'AFTERARC', r = 1.2, k = .235 / (10 + W0), L = line(w), sp = L.w * k / r; g.lineCap = 'square'; g.lineJoin = 'miter'; g.miterLimit = 3; L.out.forEach(([gx, d], i) => { const wide = GL[w[i]][0], a = -Math.PI / 2 - sp / 2 + (gx + wide / 2) * k / r; g.save(); g.rotate(a + Math.PI / 2); g.translate(0, -r - .235); g.scale(k, k); g.translate(-wide / 2, W0 / 2); g.lineWidth = W0; g.strokeStyle = '#fff'; g.stroke(P2(d)); g.restore(); }); }
  LN([[-.05, -.42], [-.05, -.5]], '#fff', .012, 'butt'); LN([[.05, -.42], [.05, -.5]], '#fff', .012, 'butt'); R(-.093, -.603, .186, .116, '#fff');
}

/* ---------- 5. Lexora, on a billboard ---------- */
const HARD = 'tenacious', LEX = (() => { const L = line(HARD), k = 1.52 / L.w; return { L, k, x: -.76, y: -.42 }; })(), EYE = (() => { const i = HARD.indexOf('o'), { L, k, x, y } = LEX; return { x: x + (L.out[i][0] + 3.4) * k, y: y + (W0 / 2 + 6.6) * k, r: (3.4 - W0 / 2) * k }; })();
function card(x, y, a, c, w = .62, h = .42) { at(x, y, 1, a, () => { R(-w / 2 + .02, -h / 2 + .025, w, h, '#d99b00', .04); R(-w / 2, -h / 2, w, h, c, .04); }); }
function drawWords() {
  R(-4, -4, 8, 8, '#ffcf3f'); if (K > 30) for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) C(-2.4 + i * .44 + (j % 2) * .22, -1.9 + j * .48, .03, '#f5bd1c');
  // easy cards leave to the right; the hard one goes round and comes back
  const bend = [[-.2, 1.02], [-1.5, 1.02], [-1.9, -.3], [-1.14, -.36]], path = u => { const v = 1 - u, c = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; return [0, 1].map(q => bend.reduce((n, p, i) => n + p[q] * c[i], 0)); }; S('M-.2 1.02C-1.5 1.02 -1.9 -.3 -1.2 -.355', '#151515', .03); PG([[-1.22, -.47], [-1.01, -.36], [-1.21, -.24]], '#151515');
  for (let i = 0; i < 4; i++) { const u = (T * .06 + i / 4) % 1, x = .8 + u * 2.4, y = .55 + Math.sin(u * 4 + i) * .1 - u * .5; card(x, y, .1 + u * .5, '#11a36e', .46, .32); at(x, y, 1, .1 + u * .5, () => S('M-.09 0L-.02 .07L.1 -.07', '#fff', .035)); }
  { const u = (T * .09 + .3) % 1, [x, y] = path(u); card(x, y, (u - .5) * .8, '#ff4f58', .46, .32); at(x, y, 1, (u - .5) * .8, () => S('M.07 -.04A.08 .08 0 1 0 .08 .03M.1 -.1V-.03H.03', '#fff', .025)); }
  for (let i = 5; i > 0; i--) R(-.98 + i * .012, -.62 + i * .028, 1.96, 1.06, i % 2 ? '#e8e4da' : '#c9c3b4', .06); R(-.98, -.62, 1.96, 1.06, '#fff', .06); R(-.98, -.62, 1.96, .06, '#ff4f58', .03);
  const { L, k, x, y } = LEX; word(HARD, x, y, (10 + W0) * k, '#151515'); word('holding on, and not letting go', x, y + .36, .078, '#151515', 1.7); word('again tomorrow', x, y + .62, .078, '#c9283a', 1.9);
  word('Lexora', 0, -1.36, .42, '#151515', W0, .5);
}

/* ---------- 6. A talk ---------- */
const crowd = (() => { const r = seeded(14), o = []; for (let j = 0; j < 4; j++) for (let i = -7; i <= 7; i++) o.push({ x: (i + (j % 2) * .5) * (.27 + j * .05) + (r() - .5) * .05, y: 1.02 + j * .3, s: .2 + j * .055, h: r() * 6 | 0, c: ['#0e4d3a', '#123f55', '#4c1d46', '#6b2323', '#1d3a2a'][r() * 5 | 0], j, p: r() * 9 }); return o; })(), LID = { x: 0, y: 1.285, hw: .21, hh: .131 };
function drawTalk() {
  R(-4, -4, 8, 8, '#0b6b4c'); for (let i = -14; i < 14; i++) F(`M${i * .22} -3H${i * .22 + .11}Q${i * .22 + .13} -1 ${i * .22 + .11} .5H${i * .22}Z`, '#0a5e43'); PG([[-4, .42], [4, .42], [4, 1.2], [-4, 1.2]], '#f0a04b'); R(-4, .66, 8, .5, '#c9742a'); if (K > 40) for (let i = -12; i < 12; i++) LN([[i * .2, .42], [i * .28, .66]], '#dc8b38', .01);
  for (const [x, a] of [[-1.5, .42], [1.6, -.12]]) { PG([[x, -1.75], [x + a * 5.2 - .35, .5], [x + a * 5.2 + .35, .5]], 'rgba(255,244,190,.16)'); at(x, -1.78, .16, a > 0 ? -.7 : .7, () => { R(-.4, -.5, .8, .9, '#10231c', .12); C(0, .42, .42, '#fff3b8', .16); }); } R(-4, -1.98, 8, .05, '#10231c');
  R(-1.3, -1.02, 1.95, 1.24, '#0a3b2b'); R(-1.26, -.98, 1.87, 1.16, '#fff'); word('Talks', -1.12, -.86, .27, '#0b3d91');
  { const swap = (T * .32) % 1, out = clamp((swap - .35) * 4), inn = clamp((swap - .62) * 4), box = (x, y, c, a = 1) => { g.globalAlpha = a; R(x, y, .27, .17, c, .02); R(x + .27, y + .06, .035, .05, c); g.globalAlpha = 1; }; R(.0, -.5, .42, .54, '#0b3d91', .03); for (const y of [-.42, -.2, .02]) R(-.02, y - .02, .05, .09, '#fff'); if (K > 60) for (const y of [-.38, -.29, -.2, -.11, -.02]) R(.1, y, .24, .03, '#5f8ae0'); box(-.32, -.46, '#ff4f58'); box(-.32, -.03, '#ffcf3f'); box(-.32 - out * .55, -.245, '#9aa7bd', 1 - out); box(-.87 + inn * .55, -.245, '#11a36e', inn); if (K > 60) { R(-1.12, -.42, .44, .035, '#b8c4d6'); R(-1.12, -.34, .36, .035, '#b8c4d6'); R(-1.12, -.26, .1 + .3 * inn, .035, '#11a36e'); } }
  const wav = Math.sin(T * 2.2) * .4; person(1.1, .56, .74, { shirt: '#ff4f58', legs: '#1b2440', skin: SKIN[1], arm: [-.55 + wav * .5, .7], face: -1 }); PG([[1.2, .1], [1.62, .1], [1.56, .56], [1.26, .56]], '#8a4a1a'); R(1.16, .06, .5, .06, '#a65c22'); LN([[1.36, .07], [1.3, -.05]], '#10231c', .014); C(1.3, -.06, .022, '#10231c');
  for (const c of crowd) { if (c.j === 0 && Math.abs(c.x) < .26 || c.j === 1 && Math.abs(c.x) < .3) continue; const y = c.y + Math.sin(T * 1.2 + c.p) * .006, s = c.s; g.fillStyle = c.c; g.beginPath(); g.roundRect(c.x - s * .55, y + s * .32, s * 1.1, 2, s * .35); g.fill(); C(c.x, y, s * .36, '#1a1016'); if (c.h === 1) C(c.x, y - s * .38, s * .16, '#1a1016'); if (c.h === 2) R(c.x - s * .34, y, s * .68, s * .5, '#1a1016', s * .1); if (c.h === 3) { C(c.x, y - s * .06, s * .39, '#2f6fd6', s * .32); } }
  // the one taking notes
  R(-.24, 1.13, .48, .315, '#cfd8e3', .02); R(-.3, 1.44, .6, .03, '#aab6c6', .012); at(0, 1.6, 1, 0, () => { R(-.27, .02, .54, 2, '#3a1f63', .16); LN([[-.24, .12], [-.17, -.1]], '#3a1f63', .1); LN([[.24, .12], [.17, -.1]], '#3a1f63', .1); C(0, .08, .125, '#1a1016'); });
}

/* ---------- 7. The page they have open ---------- */
// the picture on the last page is the first page, so it takes the shape of the window it will have to fill
const PIC = { x: .92, y: .02, hw: .56, hh: .31, reach: 1.65 }, frame7 = tall => Object.assign(PIC, tall ? { y: .24, hw: .34, hh: .62, reach: 3.3 } : { y: .02, hw: .56, hh: .31, reach: 1.65 }); let titles = [];
function drawPage() {
  R(-4, -4, 8, 8, '#eaf0ff'); R(-2.1, -1.4, 4.2, .2, '#c5d3f7'); for (const [x, c] of [[-1.98, '#ff4f58'], [-1.88, '#ffcf3f'], [-1.78, '#11a36e']]) C(x, -1.3, .032, c); R(-1.2, -1.355, 2.4, .11, '#fff', .05); word('pranavgarg.in/blog', -1.12, -1.328, .058, '#27418f', 1.8);
  word('Writing', -1.66, -1.04, .42, '#101a3a'); let y = -.36; titles.forEach(([t, d], i) => { const u = t.split(' '), L = ['']; for (const w of u) (L[L.length - 1] + ' ' + w).length > 27 && L[L.length - 1] ? L.push(w) : L[L.length - 1] = (L[L.length - 1] + ' ' + w).trim(); for (const l of L.slice(0, 3)) { word(l, -1.66, y, .084, i ? '#101a3a' : '#1f4fe0', 2); y += .115; } word(d, -1.66, y, .058, '#4b5a86', 1.7); y += .16; });
  R(PIC.x - PIC.hw - .04, PIC.y - PIC.hh - .04, PIC.hw * 2 + .08, PIC.hh * 2 + .08, '#101a3a'); if (K > 40) for (let i = 0; i < 6; i++) R(PIC.x - PIC.hw, PIC.y + PIC.hh + .14 + i * .1, [1.04, .98, 1.02, .9, 1, .5][i], .036, '#b3c1e6');
  if (Math.sin(T * 5) > 0) R(PIC.x - PIC.hw + .54, PIC.y + PIC.hh + .62, .012, .08, '#1f4fe0'); const cx = .1 + Math.sin(T * .5) * .16, cy = .62 + Math.cos(T * .37) * .12; at(cx, cy, .16, 0, () => { PG([[0, 0], [0, 1], [.26, .78], [.42, 1.12], [.56, 1.05], [.4, .72], [.72, .7]], '#101a3a'); });
}

/* ---------- the doors ----------
   Each level says how it is drawn, which part of it to frame when the camera rests, and the outline it is seen through in the level above. */
const kP = NAME.k, bowl = { x: NAME.x + 1.175 * kP + 1.175 * kP, y: NAME.y + 2.35 * kP, w: 3.7 * kP - 1.175 * kP, r: (3.2 - 1.175) * kP };
const LEVELS = [
  { draw: drawName, box: [-1.32, -.86, 2.64, 1.72], side: 'low', door: { get x() { return PIC.x; }, get y() { return PIC.y; }, get s() { return PIC.hh / PIC.reach; }, a: 0, shape: () => { const w = PIC.hw / PIC.hh * PIC.reach; g.rect(-w, -PIC.reach, 2 * w, 2 * PIC.reach); }, in: (x, y) => Math.abs(x) < PIC.hw / PIC.hh * PIC.reach && Math.abs(y) < PIC.reach } },
  { draw: drawRoom, box: [-1.35, -.85, 2.7, 2.0], door: (() => { const s = bowl.r / 2.05, w = bowl.w / s; return { x: bowl.x + bowl.w * .84, y: bowl.y + bowl.r, s, a: 0, shape: () => { const l = -w * .84, r = w * .16; g.moveTo(l, -2.05); g.lineTo(r, -2.05); g.arc(r, 0, 2.05, -Math.PI / 2, Math.PI / 2); g.lineTo(l, 2.05); g.closePath(); }, in: (x, y) => Math.abs(y) < 2.05 && x > -w * .84 && (x < w * .16 || Math.hypot(x - w * .16, y) < 2.05) }; })() },
  { draw: drawGame, box: [-.66, -1.26, 1.32, 2.52], door: { x: phone.x, y: phone.y, s: phone.hh / 1.2, a: 0, shape: () => g.roundRect(-.6, -1.2, 1.2, 2.4, .1), in: (x, y) => Math.abs(x) < .56 && Math.abs(y) < 1.16 } },
  { draw: drawSand, box: [-1.35, -1.1, 2.7, 2.2], door: { x: HERO.x, y: HERO.y - HERO.h * .6, s: .058 / 2.2, a: -.06, shape: () => g.roundRect(-2.2, -2.2, 4.4, 4.4, .3), in: (x, y) => Math.abs(x) < 2.1 && Math.abs(y) < 2.1 } },
  { draw: drawOrbit, box: [-1.36, -1.5, 2.72, 2.62], door: { x: GRAIN.x, y: GRAIN.y, s: GRAIN.r / 2.25, a: .2, shape: () => g.arc(0, 0, 2.25, 0, TAU), in: (x, y) => Math.hypot(x, y) < 2.25 } },
  { draw: drawWords, box: [-1.5, -1.42, 3.0, 2.5], door: { x: BOARD.x, y: BOARD.y, s: BOARD.hh / 1.55, a: -.05, shape: () => g.rect(-BOARD.hw / BOARD.hh * 1.55, -1.55, BOARD.hw / BOARD.hh * 3.1, 3.1), in: (x, y) => Math.abs(x) < 2.6 && Math.abs(y) < 1.55 } },
  { draw: drawTalk, box: [-1.42, -1.1, 3.0, 2.4], door: { x: EYE.x, y: EYE.y, s: EYE.r / 2.3, a: .1, shape: () => g.arc(0, 0, 2.3, 0, TAU), in: (x, y) => Math.hypot(x, y) < 2.3 } },
  { draw: drawPage, box: [-1.72, -1.1, 3.25, 2.15], door: { x: LID.x, y: LID.y, s: LID.hh / 1.4, a: 0, shape: () => g.rect(-LID.hw / LID.hh * 1.4, -1.4, LID.hw / LID.hh * 2.8, 2.8), in: (x, y) => Math.abs(x) < 2.24 && Math.abs(y) < 1.4 } }
], N = LEVELS.length;

/* ---------- the camera ---------- */
let frozen = false;
function rest(i, w, h) { // frame the level's box in the part of the window the words leave free
  const L = LEVELS[i], [bx, by, bw, bh] = L.box, tall = w < h * .95, f = tall ? [w * .02, h * .075, w * .96, h * .5] : L.side === 'low' ? [w * .04, h * .1, w * .92, h * .62] : [w * .37, h * .05, w * .57, h * .9];
  if (tall && L.side === 'low') f.splice(0, 4, w * .075, h * .1, w * .85, h * .42); const k = Math.min(f[2] / bw, f[3] / bh); return { x: bx + bw / 2 - (f[0] + f[2] / 2 - w / 2) / k, y: by + bh / 2 - (f[1] + f[3] / 2 - h / 2) / k, k, a: 0 }; }
function toParent(c, d) { const s = Math.sin(d.a), q = Math.cos(d.a); return { x: d.x + d.s * (c.x * q - c.y * s), y: d.y + d.s * (c.x * s + c.y * q), k: c.k / d.s, a: c.a + d.a }; }
function toChild(c, d) { const s = Math.sin(-d.a), q = Math.cos(d.a), x = (c.x - d.x) / d.s, y = (c.y - d.y) / d.s; return { x: x * q - y * s, y: x * s + y * q, k: c.k * d.s, a: c.a - d.a }; }
function between(i, t, w, h) { const a = rest(i, w, h), b = toParent(rest((i + 1) % N, w, h), LEVELS[(i + 1) % N].door), k = a.k * Math.pow(b.k / a.k, t), u = b.k === a.k ? t : (1 / a.k - 1 / k) / (1 / a.k - 1 / b.k); return { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), k, a: mix(a.a, b.a, t * t * (3 - 2 * t)) }; }
function paint(ctx, z, w, h, dpr, time) {
  g = ctx; T = time; let i = Math.floor(z), c = between((i % N + N) % N, z - i, w, h);
  const inside = (c, L) => { const s = Math.sin(c.a), q = Math.cos(c.a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([u, v]) => { const x = u * w / 2 / c.k, y = v * h / 2 / c.k; return L.door.in(c.x + x * q - y * s, c.y + x * s + y * q); }); };
  let up = 0; while (up < 3 && !inside(c, LEVELS[((i % N) + N) % N])) { c = toParent(c, LEVELS[((i % N) + N) % N].door); i--; up++; }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.translate(w / 2, h / 2); g.rotate(-c.a); g.scale(c.k, c.k); g.translate(-c.x, -c.y); g.save(); let k = c.k;
  for (let n = 0; n < 8; n++) { const L = LEVELS[((i + n) % N + N) % N]; if (n) { const d = L.door; g.translate(d.x, d.y); g.rotate(d.a); g.scale(d.s, d.s); k *= d.s; if (k * 2 < 1.2) break; g.beginPath(); d.shape(); g.clip(); } K = k; g.save(); L.draw(); g.restore(); if (off(k, LEVELS[((i + n + 1) % N + N) % N].door)) break; }
  g.restore();
  function off(k, d) { const m = g.getTransform(), x = m.a * d.x + m.c * d.y + m.e, y = m.b * d.x + m.d * d.y + m.f, r = 3.4 * d.s * k * dpr; return x + r < 0 || y + r < 0 || x - r > w * dpr || y - r > h * dpr; }
}
const DEPTH = LEVELS.map((_, i) => { let m = 1; for (let j = 1; j <= i; j++) m /= LEVELS[j].door.s; return m; }), ROUND = () => DEPTH[N - 1] / LEVELS[0].door.s;

/* ---------- the page ---------- */
const root = document.documentElement, still = new URLSearchParams(location.search).has('still'), calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches; frozen = still;
const stops = [...document.querySelectorAll('[data-stop]')], canvas = document.createElement('canvas'); titles = [...document.querySelectorAll('[data-title-of]')].slice(0, 4).map(e => [e.textContent.trim(), e.dataset.titleOf]).filter(([t, d]) => lit(t.replace(/ /g, '')) && lit(d));
const mast = document.querySelector('[data-title]');
if (stops.length === N && canvas.getContext('2d')) front(); else { root.classList.remove('deep'); if (mast) inner(); }

function fit(c, w, h, cap) { const d = Math.min(devicePixelRatio || 1, cap); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } return d; }
function front() {
  canvas.className = 'view'; canvas.setAttribute('aria-hidden', 'true'); document.body.prepend(canvas); root.classList.add('deep'); const ctx = canvas.getContext('2d', { alpha: false }), ruler = document.querySelector('.ruler'), mark = ruler.querySelector('[data-mark]'), much = ruler.querySelector('[data-much]');
  let w, h, step, cap = 2, z = 0, goal = 0, last = 0, slow = 0, on = -1, running = false, seen = 0, need = true;
  const measure = () => { w = innerWidth; h = innerHeight; frame7(w < h * .95); step = stops[0].offsetHeight; root.style.setProperty('--n', N); need = true; wake(); };
  // the camera dwells at each level so there is time to read, then dives
  const depthAt = y => { const q = Math.max(0, y) / step, i = Math.floor(q), f = clamp((q - i - .13) / .74), e = f * f * (3 - 2 * f); return i + mix(f, e, .7); };
  const yAt = i => Math.round(i * step);
  function frame(now) { running = false; if (document.hidden) return; const gap = now - last, dt = Math.min(100, gap); last = now; if (seen++ > 8 && gap < 1500) { slow = slow * .95 + dt * .05; if (slow > 26 && cap > 1) { cap = Math.max(1, cap - .35); slow = 14; } }
    goal = depthAt(scrollY); if (goal >= N - .0004) goal = N; let d = goal - z; if (d > N / 2) z += N; else if (d < -N / 2) z -= N; d = goal - z; z = calm || Math.abs(d) > 1.6 ? goal : z + d * (1 - Math.exp(-dt / 90)); if (Math.abs(goal - z) < .0002) z = goal;
    const shown = calm ? Math.round(z) : z; paint(ctx, shown, w, h, fit(canvas, w, h, cap), still ? 2.6 : calm ? 2.6 : now / 1000);
    const q = scrollY / step, i = Math.round(q) % N, near = Math.abs(q - Math.round(q)); const open = near < .24; if (open ? on !== i : on !== -1) { on = open ? i : -1; stops.forEach((s, j) => s.classList.toggle('on', j === on)); [...ruler.querySelectorAll('a')].forEach((a, j) => j === i ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')); root.dataset.level = i; }
    const u = ((shown % N) + N) % N, m = DEPTH[Math.floor(u)] * Math.pow((DEPTH[Math.floor(u) + 1] || ROUND()) / DEPTH[Math.floor(u)], u % 1); mark.style.transform = `translateY(${u / N * 100}%)`; much.textContent = m < 10 ? 'Actual size' : big(m) + ' times closer';
    window.__zoom = { z, ready: true, m, on, cap }; if (!calm || z !== goal) wake(); }
  const big = m => { const p = Math.pow(10, Math.floor(Math.log10(m)) - 1), v = Math.round(m / p) * p; for (const [n, s] of [[1e15, 'quadrillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']]) if (v >= n) return +(v / n).toPrecision(2) + ' ' + s; return v.toLocaleString('en'); };
  const wake = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  // the end is the beginning
  const end = () => step * N; let lastY = scrollY;
  addEventListener('scroll', () => { const y = scrollY; if (y >= end() - 1 && y > lastY) { scrollTo({ top: Math.max(1, y - end()), behavior: 'instant' }); z -= N; } lastY = scrollY; wake(); }, { passive: true });
  addEventListener('wheel', e => { if (scrollY <= 0 && e.deltaY < 0 && !e.ctrlKey) { scrollTo({ top: end() - 2, behavior: 'instant' }); z += N; lastY = scrollY; } }, { passive: true });
  // reading by keyboard: moving the focus moves the camera
  stops.forEach((s, i) => s.addEventListener('focusin', () => { if (on !== i) scrollTo({ top: yAt(i), behavior: 'instant' }); }));
  ruler.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); const i = +a.dataset.to; scrollTo({ top: yAt(i), behavior: calm ? 'instant' : 'smooth' }); history.replaceState(null, '', a.hash); });
  // drag the picture up to go in, down to come out
  let from = null; canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || e.button) return; from = [e.clientY, scrollY]; canvas.setPointerCapture(e.pointerId); root.classList.add('held'); }); canvas.addEventListener('pointermove', e => { if (from) scrollTo({ top: from[1] + (from[0] - e.clientY) * 2.2, behavior: 'instant' }); }); const drop = () => { from = null; root.classList.remove('held'); }; canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  addEventListener('resize', measure); document.addEventListener('visibilitychange', wake); measure(); const i = stops.findIndex(s => '#' + s.id === location.hash); if (i > 0) scrollTo({ top: yAt(i), behavior: 'instant' }); z = goal = depthAt(scrollY); wake();
}
// Inner pages: a fixed look into one level, and the title in the same letters.
function inner() {
  const t = mast.textContent.trim(), head = document.querySelector('.mast'), hold = document.createElement('div'); hold.className = 'porthole'; hold.setAttribute('aria-hidden', 'true'); hold.append(canvas); head.append(hold); const ctx = canvas.getContext('2d'); let seed = 0; for (const c of location.pathname) seed = (seed * 31 + c.charCodeAt(0)) >>> 0; const level = document.body.classList.contains('index') ? 7 : document.body.classList.contains('lost') ? 4 : 1 + seed % 6; root.dataset.level = level; let busy = false;
  const y0 = () => clamp(scrollY / Math.max(300, head.offsetHeight)); const draw = now => { busy = false; const w = hold.clientWidth, h = hold.clientHeight; if (!w || document.hidden) return; const keep = LEVELS.map(l => l.side); paint(ctx, level + (level === 1 ? .17 : 0) + y0() * (level === 1 ? .83 : 1), w, h, fit(canvas, w, h, 2), calm ? 2.6 : now / 1000); void keep; if (!calm && scrollY < head.offsetHeight + 100) kick(); }, kick = () => { if (!busy) { busy = true; requestAnimationFrame(draw); } }; addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick);
  if (lit(t.replace(/\s/g, ''))) { const c = document.createElement('canvas'); c.className = 'lettered'; c.setAttribute('aria-hidden', 'true'); mast.after(c); mast.classList.add('vh'); const x = c.getContext('2d'), set = () => { const w = head.querySelector('.mast-in').clientWidth - parseFloat(getComputedStyle(head.querySelector('.mast-in')).paddingLeft) * 2, size = clamp(w / (t.length > 34 ? 15 : 9), 25, t.length < 6 ? 150 : 62), k = size / (10 + 2.35), L = ['']; for (const q of t.split(/\s+/)) { const n = (L[L.length - 1] + ' ' + q).trim(); if (line(n, 2.35).w * k > w && L[L.length - 1]) L.push(q); else L[L.length - 1] = n; } const H = L.length * size * 1.38 + size * .3, d = fit(c, w, H, 2); c.style.width = w + 'px'; c.style.height = H + 'px'; g = x; K = 100; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, H); L.forEach((l, i) => word(l, 0, i * size * 1.38 + size * .08, size, getComputedStyle(head).color, 2.35)); }; set(); addEventListener('resize', set); }
  kick(); window.__zoom = { ready: true };
}
