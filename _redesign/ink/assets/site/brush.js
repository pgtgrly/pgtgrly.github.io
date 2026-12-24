// A brush, and an alphabet for it. There is no font file: every letter below is a set of strokes,
// each one a path of x, y and pressure, and the brush decides what they look like on paper.
//
// Units are hundredths of the letter size. y goes up from the baseline: x-height 50, capitals 75.
// "adv | x,y,p x,y,p ... | next stroke". p is how hard the brush is pressed, 0 to 10.

const BOWL = '37,42,5 24,50,6 7,37,8 4,17,10 14,1,8 27,7,5 38,26,3';
const HUMP = '7,25,2 20,46,5 34,46,8 38,26,10 37,7,9 47,3,2';
const STEM = '9,75,6 8,40,10 7,2,7';
const GLYPHS = {
  a: `53|${BOWL}|39,49,6 38,24,10 40,6,8 51,3,2`,
  b: '49|9,77,6 7,40,10 7,4,7|8,29,2 22,48,6 40,38,10 40,14,10 24,0,8 8,6,3',
  c: '43|38,41,8 25,50,5 8,37,9 5,16,10 17,1,8 40,10,2',
  d: `54|${BOWL}|41,78,6 39,32,10 41,6,8 52,3,2`,
  e: '45|8,24,4 26,28,5 38,38,5 28,50,6 10,40,9 5,18,10 17,1,8 41,11,2',
  f: '35|40,69,7 28,77,6 18,62,9 17,30,10 14,0,6|1,45,5 17,47,7 35,50,3',
  g: `50|${BOWL}|39,49,6 39,20,10 36,-13,9 20,-26,6 2,-17,2`,
  h: `50|9,77,6 7,38,10 6,2,7|${HUMP}`,
  i: '21|9,49,6 8,24,10 9,6,8 19,3,2|11,69,8 14,64,9',
  j: '26|18,49,6 18,10,10 13,-17,8 -4,-25,2|19,69,8 22,64,9',
  k: '47|9,77,6 7,38,10 7,2,7|39,48,6 22,30,6 9,23,3|16,28,4 28,12,9 46,0,4',
  l: '23|10,77,6 8,34,10 10,6,8 21,3,2',
  m: '69|7,49,6 7,24,10 6,2,7|7,27,2 18,46,5 28,44,8 31,24,10 30,3,7|31,27,2 43,46,5 54,44,8 57,24,10 57,7,8 67,3,2',
  n: `50|7,49,6 7,24,10 6,2,7|${HUMP}`,
  o: '49|27,50,5 9,40,8 5,18,10 18,1,8 36,7,8 44,28,9 35,46,7 20,49,3',
  p: '48|8,49,6 8,10,10 5,-25,6|8,29,2 22,48,6 40,38,10 40,14,10 24,0,8 9,6,3',
  q: `49|${BOWL}|39,49,6 38,10,10 38,-25,7`,
  r: '36|7,49,6 7,24,10 6,2,7|7,22,2 17,41,4 29,49,9 36,44,6',
  s: '38|33,42,7 20,50,6 8,40,8 17,28,9 32,17,10 29,4,8 15,0,6 2,8,4',
  t: '35|17,67,5 15,30,10 18,5,8 34,6,2|1,46,5 16,48,7 34,51,3',
  u: '52|7,49,6 6,20,10 14,2,8 27,7,5 37,25,3|39,49,6 37,22,10 39,6,8 50,3,2',
  v: '43|3,49,7 11,26,10 20,2,7|20,2,5 30,26,6 41,51,3',
  w: '63|3,49,7 10,24,10 17,2,7|17,2,4 25,22,5 32,42,3|32,42,6 38,22,10 44,2,7|44,2,4 53,26,6 62,51,3',
  x: '44|4,49,6 20,27,10 42,1,5|39,50,4 21,25,6 1,0,5',
  y: '43|4,49,6 11,28,9 21,15,6|41,51,6 27,14,9 13,-18,7 -1,-25,2',
  z: '44|5,46,5 21,47,7 37,48,7|37,48,5 19,22,5 4,3,7|4,3,6 21,3,8 43,7,2',
  A: '58|33,77,5 19,40,8 1,-1,7|33,77,6 44,40,10 57,-1,7|12,25,4 30,27,6 50,29,3',
  B: `54|${STEM}|3,71,4 24,77,6 41,64,9 33,47,6 11,40,3|11,41,3 37,41,6 49,22,10 37,3,8 5,1,4`,
  C: '57|52,61,8 37,76,6 15,61,9 5,33,10 15,6,9 34,-1,7 55,12,2',
  D: `61|${STEM}|2,72,4 28,75,6 53,55,10 53,24,10 33,3,8 4,1,4`,
  E: `50|${STEM}|7,73,5 24,74,7 44,77,3|8,39,4 22,40,6 38,43,3|7,3,6 26,2,8 48,7,2`,
  F: `46|${STEM}|7,73,5 24,74,7 46,77,3|8,38,4 22,39,6 39,42,3`,
  G: '63|52,61,8 37,76,6 15,61,9 5,33,10 15,5,9 34,-1,8 50,9,6 53,32,5|33,33,4 46,35,7 62,37,3',
  H: `58|${STEM}|49,77,6 49,40,10 48,0,7|8,38,4 28,39,6 50,41,4`,
  I: '22|11,76,6 10,40,10 9,0,7',
  J: '39|31,76,6 31,26,10 22,2,8 2,10,2',
  K: `56|${STEM}|50,77,5 28,50,7 9,35,3|20,43,4 35,22,9 57,-1,4`,
  L: `49|${STEM}|7,3,6 26,2,8 49,8,2`,
  M: '73|11,73,6 8,36,10 3,-1,7|11,74,5 23,44,9 35,17,7|62,77,5 47,46,6 35,17,5|62,77,6 65,36,10 69,-1,7',
  N: '61|9,73,6 8,36,9 5,-1,7|9,74,5 29,38,10 51,1,7|52,78,5 52,38,8 51,1,6',
  O: '66|35,76,5 13,62,8 5,34,10 16,5,9 36,-1,8 57,18,9 61,46,10 49,70,7 27,76,3',
  P: `51|${STEM}|3,71,4 26,77,6 47,63,10 41,42,8 10,34,3`,
  Q: '66|35,76,5 13,62,8 5,34,10 16,5,9 36,-1,8 57,18,9 61,46,10 49,70,7 27,76,3|36,21,5 49,7,9 65,-8,3',
  R: `55|${STEM}|3,71,4 26,77,6 46,63,10 39,43,8 10,35,3|21,37,4 34,18,9 55,-1,4`,
  S: '51|45,63,7 29,76,6 10,62,9 19,44,9 41,28,10 42,10,9 24,-1,7 1,10,3',
  T: '56|2,70,5 28,74,8 57,77,3|29,73,6 28,38,10 26,-1,7',
  U: '59|8,76,6 7,30,10 16,3,8 35,2,7 49,22,7 51,77,5',
  V: '56|3,76,7 15,38,10 27,0,7|27,0,5 40,40,6 55,78,3',
  W: '82|3,76,7 13,38,10 22,0,7|22,0,4 33,34,5 42,60,3|42,60,6 50,30,10 57,0,7|57,0,4 69,40,6 80,78,3',
  X: '56|4,76,6 26,41,10 54,-1,5|51,78,4 28,38,6 1,-1,5',
  Y: '52|3,76,6 13,54,9 26,38,6|51,78,5 36,50,7 26,38,6|26,39,6 25,20,10 24,-1,7',
  Z: '54|5,71,5 26,73,7 48,75,7|48,75,5 26,38,5 4,3,7|4,3,6 26,2,8 53,8,2',
  0: '51|28,74,5 10,60,8 5,34,10 13,6,9 29,-1,7 43,18,9 46,46,10 37,68,7 23,74,3',
  1: '27|4,58,3 13,67,5 18,75,7|18,75,7 17,38,10 16,0,7',
  2: '49|6,58,6 18,75,5 37,69,9 38,48,8 22,24,6 4,3,6|4,3,6 24,2,8 47,8,2',
  3: '47|7,65,5 22,76,6 37,64,9 31,46,6 17,40,4|17,41,4 36,38,7 42,18,10 27,0,8 3,8,3',
  4: '52|32,77,5 18,48,7 4,24,6|4,24,6 26,25,7 50,28,3|36,50,6 35,24,10 34,-1,7',
  5: '48|13,73,6 11,56,8 9,41,5|9,41,3 27,47,6 42,30,10 36,7,9 19,-1,7 2,8,3|12,73,5 27,74,7 45,78,3',
  6: '49|40,72,5 21,62,8 7,34,10 10,8,9 25,-1,8 42,12,9 40,34,8 24,42,6 8,26,3',
  7: '47|3,71,5 24,73,7 45,76,7|45,76,6 31,40,9 18,-1,7',
  8: '49|38,63,6 25,76,5 9,63,8 19,44,8 40,24,10 36,4,8 18,0,7 6,14,8 17,36,5 35,53,4 39,66,4',
  9: '49|41,64,5 24,76,6 7,60,9 11,40,8 27,37,6 41,54,3|42,72,6 41,40,10 31,-1,7',
  '.': '18|8,5,8 11,2,10', ',': '18|11,6,9 10,-3,8 3,-15,2', ':': '18|9,38,8 12,35,10|8,5,8 11,2,10', ';': '18|10,38,8 13,35,10|11,6,9 10,-3,8 3,-15,2',
  '!': '20|11,77,7 10,46,10 9,22,3|8,5,8 11,2,10', '?': '42|4,60,6 16,76,6 34,67,9 32,48,8 20,36,6 18,21,3|16,5,8 19,2,10',
  '’': '17|11,77,9 10,68,8 4,58,2', '‘': '17|10,58,9 6,66,8 12,77,2', '“': '30|10,58,9 6,66,8 12,77,2|23,58,9 19,66,8 25,77,2', '”': '30|11,77,9 10,68,8 4,58,2|24,77,9 23,68,8 17,58,2',
  '-': '32|3,29,6 14,30,8 29,32,4', '–': '46|3,29,6 22,30,8 43,32,4', '—': '66|3,29,6 32,30,8 63,33,3',
  '&': '62|56,28,4 42,10,7 22,-1,9 6,12,9 14,30,8 34,52,6 30,72,6 16,70,7 18,50,8 36,22,9 60,-1,3', '+': '42|3,31,5 20,32,7 38,34,4|21,51,5 20,32,9 19,12,5', '/': '38|36,80,5 19,38,8 0,-6,5',
  '(': '26|22,82,3 8,58,8 6,28,9 20,-10,3', ')': '26|5,82,3 19,58,8 20,28,9 5,-10,3', '#': '54|22,74,5 16,38,8 11,0,5|42,76,5 36,38,8 30,1,5|3,48,5 26,50,7 52,53,3|0,23,5 24,25,7 49,28,3',
};
GLYPHS["'"] = GLYPHS['’']; GLYPHS['"'] = GLYPHS['”']; GLYPHS['…'] = '46|8,5,8 11,2,10|22,5,8 25,2,10|36,5,8 39,2,10';
const FONT = {}; for (const k in GLYPHS) { const [adv, ...st] = GLYPHS[k].split('|'); FONT[k] = { adv: +adv, strokes: st.map(s => s.split(' ').map(p => p.split(',').map(Number))) }; }
const PAIRS = { Pr: -3, Ga: -3, AF: -4, FT: -1, Te: -9, Ta: -9, To: -9, Tr: -7, Wr: -5, Yo: -8, av: -3, va: -3, rg: -2, ra: -1, LA: 0, AV: -10, fo: -2, 'r.': -4, Fa: -5, Py: -2, Le: -2 };

export const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const canWrite = text => [...text].every(c => c === ' ' || c === ' ' || c === '\n' || FONT[c]);

// Smooth path through the points (Catmull-Rom), resampled evenly by length
function trace(pts, step) {
  const out = [], n = pts.length, P = i => pts[Math.max(0, Math.min(n - 1, i))]; if (n < 2) return out; let acc = 0, prev = null;
  for (let i = 0; i < n - 1; i++) { const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], m = Math.max(6, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step * 2));
    for (let j = 0; j <= m; j++) { const t = j / m, q = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t), p = [q(0), q(1), Math.max(0, q(2))];
      if (!prev) { out.push(p); prev = p; continue; } const l = Math.hypot(p[0] - prev[0], p[1] - prev[1]); acc += l; prev = p; if (acc >= step) { out.push(p); acc = 0; } } }
  out.push(prev); return out;
}
// The grain of the paper decides where a drying bristle still touches.
const capital = c => c && c >= 'A' && c <= 'Z', gap = (a, b) => (capital(a) && capital(b) ? 5 : 0) + (PAIRS[a + (b || '')] || 0);
const G = 256, grain = (() => { const R = rng(77), a = new Float32Array(G * G).map(() => R()), b = new Float32Array(G * G); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += a[((y + j + G) % G) * G + (x + i + G) % G]; b[y * G + x] = Math.max(0, Math.min(1, (s / 9 - .5) * 3.4 + .5)); } return b; })();
const tooth = (x, y) => grain[((y | 0) & 255) * G + ((x | 0) & 255)];

// One stroke, ready to be painted a little at a time.
//   pts: [x, y, pressure 0..1] in px; size: width of the brush at full pressure
export function stroke(pts, size, color, { seed = 1, dry = .5, lean = .62, alpha = .8, wet = 1, density = 1 } = {}) {
  const [r_, g_, b_] = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)); if (Math.max(r_, g_, b_) > 60) alpha *= .46; // coloured inks are thinner than soot, so layers stay bright
  const R = rng(seed), path = trace(pts, Math.max(1, size * .045)), N = path.length, len = N * Math.max(1, size * .045), n = Math.round(Math.max(16, Math.min(150, size * 1.35)) * density), B = [];
  // Hairs clump: each belongs to a lock, and a lock runs dry together, which is what leaves long white streaks.
  const locks = Array.from({ length: Math.max(5, Math.round(n / 7)) }, () => .5 + R() * .95);
  for (let i = 0; i < n; i++) { const r = Math.sqrt((i + .5) / n), a = i * 2.39996 + R() * .6, y = Math.sin(a) * r, lock = locks[Math.min(locks.length - 1, Math.floor((y * .5 + .5) * locks.length))]; B.push({ x: Math.cos(a) * r, y, r, ink: wet * (lock * .8 + R() * .35), a: alpha * (.7 + R() * .3), w: .85 + R() * .8, px: 0, py: 0, down: false, late: R() * .03 * r, off: 1 - R() * R() * .16 * (1 - r * .3), stray: R() < .05 ? 1 + R() * .1 : 1 }); }
  let i = 0, dir = null, lag = [path[0][0], path[0][1]];
  return { N, len, done: () => i >= N,
    paint(x, upto) {
      const end = Math.min(N, Math.ceil(upto)); if (i >= end) return; x.save(); x.globalCompositeOperation = 'multiply'; x.strokeStyle = color; x.lineCap = 'round'; const i0 = i, seg = [];
      // the tip trails behind the hand, so the tuft swings round corners instead of snapping
      for (; i < end; i++) { const p = path[i], q = path[Math.min(N - 1, i + 1)], o = path[Math.max(0, i - 1)], th = Math.atan2(q[1] - o[1], q[0] - o[0]); if (dir === null) dir = th; dir += Math.atan2(Math.sin(th - dir), Math.cos(th - dir)) * .3; lag = [lag[0] + (p[0] - lag[0]) * .72, lag[1] + (p[1] - lag[1]) * .72]; const t = i / (N - 1 || 1), run = i * size * .045, lift = len < size * 1.1 ? 1 : Math.min(1, (run + size * .10) / (size * .24)) * Math.min(1, ((N - 1 - i) * size * .045 + size * .05) / (size * .3)); seg.push([lag[0], lag[1], p[2] * (.35 + .65 * lift), dir, t]); }
      for (const b of B) {
        x.globalAlpha = b.a; x.lineWidth = Math.max(.55, size / Math.sqrt(n) * .5 * b.w * (b.r > .9 ? .62 : 1)); x.beginPath(); let any = false;
        for (let k = 0; k < seg.length; k++) { const [cx, cy, pr, d, t] = seg[k], rad = size * .5 * (.16 + .84 * pr), c = Math.cos(d), s = Math.sin(d), lx = b.x * rad * 1.12 - rad * .12, ly = b.y * rad * b.stray; // teardrop: longer along the pull
          const hx = Math.cos(-lean), hy = Math.sin(-lean), k2 = .82 + .18 * Math.abs(c * hy - s * hx); const X = cx + (lx * c - ly * s) * k2, Y = cy + (lx * s + ly * c) * k2;
          const left = b.ink - t * dry * Math.min(1.25, .3 + len / size * .13), touch = pr > b.r * .34 - .06, on = touch && t >= b.late && t <= b.off && left > (tooth(X * .8 + 31, Y * .8) * .9 - .1) * Math.min(1, .25 + t * 1.4) * (1.15 - pr * .35);
          if (on && b.down) { x.lineTo(X, Y); any = true; } else if (on) { x.moveTo(X, Y); x.lineTo(X + .01, Y); any = true; } b.down = on; b.px = X; b.py = Y; if (k === seg.length - 1) b.ex = X, b.ey = Y; }
        if (any) x.stroke(); b.down = false;
      }
      i = Math.max(i0, i - 1); if (end >= N) i = N; x.restore(); const X = seg.map(q => q[0]), Y = seg.map(q => q[1]); return [Math.min(...X) - size, Math.min(...Y) - size, Math.max(...X) + size, Math.max(...Y) + size]; // where it marked the paper
    } };
}

// Break text into lines that fit, and turn it into strokes in writing order.
export function measure(text, size, tracking = 0) { let w = 0; const c = [...text]; c.forEach((ch, i) => { w += ch === ' ' || ch === ' ' ? 27 : (FONT[ch] ? FONT[ch].adv : 0) + tracking + gap(ch, c[i + 1]); }); return w * size / 100; }
export function lines(text, size, width) { const out = []; let cur = ''; for (const w of text.trim().split(/[ \n]+/)) { const t = cur ? cur + ' ' + w : w; if (cur && measure(t, size) > width) { out.push(cur); cur = w; } else cur = t; } if (cur) out.push(cur); return out; }
export function script(text, x, y, size, color, { seed = 1, weight = 1, dry = .5, density = 1, wander = 1, flick = false } = {}) {
  dry *= Math.min(1, .35 + size / 170); let end = null;
  const out = [], R = rng(seed * 131 + 7), c = [...text]; let cx = x; const u = size / 100;
  c.forEach((ch, i) => {
    if (ch === ' ' || ch === ' ') { cx += 27 * u; return; } const g = FONT[ch]; if (!g) return; const dy = (R() - .5) * 2.6 * wander, rot = (R() - .5) * .035 * wander, sc = 1 + (R() - .5) * .035 * wander;
    // no two letters are the same: every point moves a little each time it is written
    g.strokes.forEach((s, j) => { const mx = (R() - .5) * 1.6 * wander, my = (R() - .5) * 1.6 * wander; const pts = s.map(([px, py, p]) => { const X = px * sc + mx + (R() - .5) * 1.7 * wander, Y = py * sc + dy + my + (R() - .5) * 1.7 * wander, S = X + Y * .075; return [cx + (S - Y * rot) * u, y - (Y + S * rot) * u, p / 10 * (.94 + R() * .12)]; }); end = pts; out.push(stroke(pts, size * .172 * weight, color, { seed: seed * 1000 + i * 17 + j, dry, density })); });
    cx += (g.adv + gap(ch, c[i + 1])) * u;
  });
  if (flick && end) { const [a, b] = end.slice(-2), th = Math.atan2(b[1] - a[1], b[0] - a[0]); let thrown = false; out.push({ N: 4, paint(x) { if (!thrown) splatter(x, b[0], b[1], size, th, color, seed + 3); thrown = true; return [b[0] - size * 1.3, b[1] - size * 1.3, b[0] + size * 1.3, b[1] + size * 1.3]; } }); }
  return out;
}
// Small drops thrown off when the brush lifts fast
export function splatter(x, px, py, size, angle, color, seed = 1) { const R = rng(seed); x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = color; for (let i = 0; i < 26; i++) { const d = size * (.12 + Math.pow(R(), 1.7) * .95), a = angle + (R() + R() - 1) * .62, r = size * .013 * (.25 + Math.pow(R(), 3) * 2.6), X = px + Math.cos(a) * d, Y = py + Math.sin(a) * d; x.globalAlpha = .75 + R() * .25; x.beginPath(); x.ellipse(X, Y, r * (1 + R() * 1.1), r, a, 0, 7); x.fill(); } x.restore(); }
export function paintAll(ctx, strokes) { for (const s of strokes) s.paint(ctx, Infinity); }

// Paints strokes over time, at the pace of a hand: long strokes take longer, and it lifts between them.
export function perform(ctx, strokes, seconds, done) {
  const total = strokes.reduce((a, s) => a + s.N + 26, 0), rate = total / seconds; let k = 0, at = 0;
  const go = dt => { let left = dt * rate; go.box = null; while (left > 0 && k < strokes.length) { const s = strokes[k], n = Math.min(left, s.N + 26 - at); at += n; left -= n; const t = Math.min(1, at / s.N); const b = s.paint(ctx, s.N * (t < 1 ? t * t * (3 - 2 * t) * .55 + t * .45 : 1)), o = go.box; if (b) go.box = o ? [Math.min(o[0], b[0]), Math.min(o[1], b[1]), Math.max(o[2], b[2]), Math.max(o[3], b[3])] : b; if (at >= s.N + 26 - 1e-6) { k++; at = 0; } } if (k >= strokes.length && done) { done(); done = null; } return k < strokes.length; }; return go;
}

// Headings on ordinary pages: write them on a canvas laid over the real text.
export function writeHeading(el, color, animate) {
  const text = el.textContent.replace(/\s+/g, ' ').trim(); if (!canWrite(text)) return false; const w = el.clientWidth, set = parseFloat(getComputedStyle(el).fontSize), size = Math.min(set, set * w / Math.max(...text.split(' ').map(t => measure(t, set) + set * .1))); if (!w) return false;
  const L = lines(text, size, w - size * .1), lh = size * 1.12, k = Math.min(devicePixelRatio || 1, 2), h = L.length * lh + size * .3; let cv = el.querySelector('canvas'); if (!cv) { const s = document.createElement('span'); s.className = 'real'; s.textContent = text; el.textContent = ''; el.append(s); cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); el.append(cv); }
  cv.width = Math.round((w + size * .4) * k); cv.height = Math.round(h * k); cv.style.cssText = `width:${w + size * .4}px;height:${h}px;margin-left:${-size * .1}px`; const x = cv.getContext('2d'); x.scale(k, k);
  const S = L.flatMap((t, i) => script(t, size * .1, size * .84 + i * lh, size, color, { seed: i + 3 + text.length, dry: .55 })); el.classList.add('written');
  if (!animate) { paintAll(x, S); return true; } const go = perform(x, S, Math.min(3.2, .5 + text.length * .06)); let last = 0; const f = t => { const more = go(Math.min(.05, last ? (t - last) / 1000 : .016)); last = t; if (more) requestAnimationFrame(f); }; requestAnimationFrame(f); return true;
}
