// Barrier-grid animation. Each picture holds N drawings cut into strips and laid side by side;
// a sheet of black bars shows one drawing at a time. Sliding the sheet plays them. The pictures never change.

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });
const N = 4, TAU = Math.PI * 2;
const INK = '#0b0b0b', PAPER = '#ffffff', FIRE = '#ff5a00';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(location.search);
const root = document.documentElement;
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rng = s => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------------------------------------------------------------- letters: heavy caps, drawn for wide slits (no thin horizontals)
const G = {
  A: [100, 'M0 100V50C0-16 100-16 100 50V100H64V80H36V100ZM36 58H64V48C64 26 36 26 36 48Z'],
  B: [98, 'M0 0H56C82 0 92 12 92 26C92 38 86 45 77 49C91 53 98 62 98 74C98 92 86 100 60 100H0ZM36 22V40H52C60 40 60 22 52 22ZM36 60V79H56C65 79 65 60 56 60Z'],
  C: [98, 'M98 38C98-12 0-12 0 38V62C0 112 98 112 98 62H62C62 80 36 80 36 62V38C36 20 62 20 62 38Z'],
  D: [100, 'M0 0H50C86 0 100 20 100 50C100 80 86 100 50 100H0ZM36 24V76H46C60 76 64 66 64 50C64 34 60 24 46 24Z'],
  E: [86, 'M0 0H86V26H36V38H78V62H36V74H86V100H0Z'],
  F: [84, 'M0 0H84V26H36V40H76V66H36V100H0Z'],
  G: [100, 'M100 36C100-12 0-12 0 38V62C0 112 100 112 100 62V46H52V68H65C62 80 36 78 36 62V38C36 20 64 20 64 36Z'],
  H: [100, 'M0 0H36V36H64V0H100V100H64V64H36V100H0Z'],
  I: [36, 'M0 0H36V100H0Z'],
  J: [84, 'M48 0H84V64C84 112 0 112 0 64V58H34C34 78 48 78 48 64Z'],
  K: [104, 'M0 0H36V34L60 0H102L68 48L104 100H62L36 62V100H0Z'],
  L: [82, 'M0 0H36V72H82V100H0Z'],
  M: [130, 'M0 100V0H40L65 44L90 0H130V100H94V54L75 86H55L36 54V100Z'],
  N: [102, 'M0 100V0H38L66 48V0H102V100H64L36 52V100Z'],
  O: [102, 'M102 38C102-12 0-12 0 38V62C0 112 102 112 102 62ZM66 62C66 80 36 80 36 62V38C36 20 66 20 66 38Z'],
  P: [98, 'M0 0H54C86 0 98 14 98 36C98 58 86 72 54 72H36V100H0ZM36 25V47H50C60 47 62 43 62 36C62 29 60 25 50 25Z'],
  Q: [104, 'M102 38C102-12 0-12 0 38V62C0 90 26 102 58 98L66 110H104L88 88C98 82 102 74 102 62ZM66 62C66 80 36 80 36 62V38C36 20 66 20 66 38Z'],
  R: [102, 'M0 0H54C86 0 98 13 98 34C98 49 92 58 82 63L102 100H62L47 68H36V100H0ZM36 24V45H50C60 45 62 41 62 35C62 28 60 24 50 24Z'],
  S: [96, 'M92 30C90-10 2-14 2 30C2 64 60 52 60 70C60 82 37 80 35 68H0C2 110 96 114 96 68C96 34 38 46 38 30C38 18 56 20 58 30Z'],
  T: [96, 'M0 0H96V28H66V100H30V28H0Z'],
  U: [100, 'M0 0H36V62C36 78 64 78 64 62V0H100V62C100 112 0 112 0 62Z'],
  V: [108, 'M0 0H38L54 58L70 0H108L74 100H34Z'],
  W: [160, 'M0 0H36L50 56L63 0H97L110 56L124 0H160L132 100H93L80 50L67 100H28Z'],
  X: [108, 'M0 0H42L54 28L67 0H108L77 49L108 100H67L54 70L41 100H0L31 49Z'],
  Y: [106, 'M0 0H41L53 32L66 0H106L71 64V100H35V64Z'],
  Z: [96, 'M3 0H95V28L46 72H96V100H0V72L49 28H3Z'],
  0: [102, 'M102 38C102-12 0-12 0 38V62C0 112 102 112 102 62ZM66 62C66 80 36 80 36 62V38C36 20 66 20 66 38Z'],
  4: [102, 'M48 0H86V58H102V84H86V100H50V84H0V58ZM50 58V32L34 58Z'],
};
const GAP = 7, path = {};
for (const k in G) path[k] = new Path2D(G[k][1]);
const widthOf = s => [...s].reduce((w, ch) => w + (ch === ' ' ? 38 : G[ch][0] + GAP), -GAP);
function word(c, s, x, y, w, h, each) {           // stretched to fill its box, like wood type cut to measure
  const kx = w / widthOf(s), ky = h / 100; let at = 0, i = 0;
  for (const ch of s) {
    if (ch === ' ') { at += 38; continue; }
    c.save(); c.translate(x + at * kx, y); each ? each(ch, i++, G[ch][0] * kx, h, kx, ky) : (c.scale(kx, ky), c.fill(path[ch], 'evenodd')); c.restore();
    at += G[ch][0] + GAP;
  }
}

// ---------------------------------------------------------------- drawing helpers
const dot = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const line = (c, pts, w, col, cap = 'round') => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap; c.lineJoin = cap === 'round' ? 'round' : 'miter'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const flood = (c, w, h, f) => { c.fillStyle = f; c.fillRect(0, 0, w, h); };
function burst(c, x, y, r, n, t, a) { c.fillStyle = a; for (let i = 0; i < n; i++) { const p = (i + t) / n * TAU; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, p, p + TAU / n / 2); c.fill(); } }
function rings(c, x, y, max, step, t, w, col, a0 = 0, a1 = TAU) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; for (let r = step * t; r < max; r += step) if (r > w / 2) { c.beginPath(); c.arc(x, y, r, a0, a1); c.stroke(); } }

// One person. p in turns: half a turn swaps the legs, so N drawings of half a turn loop without a seam.
function person(c, x, y, h, p, { run = 0, col = INK, dir = 1, arm = null, halo = null, lean = run * .24 } = {}) {
  const u = h / 100, th = 25 * u, sh = 25 * u, up = 34 * u, bob = Math.abs(Math.cos(p * TAU)) * (run ? -5 : -2) * u;
  const hip = [x, y - th - sh + 3 * u + bob], nk = [hip[0] + dir * Math.sin(lean) * up, hip[1] - Math.cos(lean) * up];
  const limb = (o, a, la, b, lb) => { const k = [o[0] + dir * Math.sin(a) * la, o[1] + Math.cos(a) * la]; return [o, k, [k[0] + dir * Math.sin(b) * lb, k[1] + Math.cos(b) * lb]]; };
  const parts = [];
  for (const s of [0, .5]) {
    const q = (p + s) * TAU, a = (run ? .72 : .46) * Math.sin(q) + run * .16, flex = (run ? .35 : .08) + (run ? 1.35 : .95) * Math.max(0, Math.cos(q)) ** 1.2;
    const l = limb(hip, a, th, a - flex, sh), f = a - flex + 1.45;
    l.push([l[2][0] + dir * Math.sin(f) * 8 * u, l[2][1] + Math.cos(f) * 8 * u]); parts.push([l, 9.5 * u]);
    if (arm && s === 0) continue;
    const b = -(run ? .85 : .5) * Math.sin(q); parts.push([limb([nk[0], nk[1] + 5 * u], b, 17 * u, b + (run ? 1.5 : .35), 16 * u), 7 * u]);
  }
  if (arm) parts.push([limb([nk[0], nk[1] + 5 * u], arm[0], 17 * u, arm[1], 17 * u), 7 * u]);
  parts.push([[hip, [nk[0], nk[1] + 7 * u]], 17 * u]);
  const head = [nk[0] + dir * Math.sin(lean) * 12 * u, nk[1] - 10 * u];
  for (const [col2, grow] of halo ? [[halo, 9 * u], [col, 0]] : [[col, 0]]) { for (const [pts, w] of parts) line(c, pts, w + grow, col2); dot(c, head[0], head[1], 9.5 * u + grow / 2, col2); }
  return { hand: parts[parts.length - 2][0][2], head };
}
const gear = (c, x, y, r, teeth, a, col, hub) => {
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < teeth; i++) for (const [f, k] of [[-.27, .86], [-.17, 1.06], [.17, 1.06], [.27, .86]]) { const p = a + (i + f) / teeth * TAU; c.lineTo(x + Math.cos(p) * r * k, y + Math.sin(p) * r * k); }
  c.closePath(); const n = 5; for (let i = 0; i < n; i++) { const p = a + i / n * TAU; const px = x + Math.cos(p) * r * .5, py = y + Math.sin(p) * r * .5; c.moveTo(px + r * .17, py); c.arc(px, py, r * .17, 0, TAU, true); }
  c.moveTo(x + r * .12, y); c.arc(x, y, r * .12, 0, TAU, true); c.fill('evenodd'); if (hub) dot(c, x, y, r * .06, hub);
};

// Lettering that ripples: every strip of the picture is shifted by a wave that has moved on in the next strip.
function ripple(c, w, h, P, s, dpr, amp, wave, paint) {
  const o = document.createElement('canvas'); o.width = Math.ceil(w * dpr); o.height = Math.ceil(h * dpr); const g = o.getContext('2d'); g.scale(dpr, dpr); paint(g);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const S = Math.round(s * dpr);
  for (let y = 0, i = 0; y < o.height; y += S, i++) { const t = (i % N) / N, dx = Math.round(amp * dpr * Math.sin(TAU * (y / dpr / wave - t))); c.drawImage(o, 0, y, o.width, S, dx, y, o.width, S); }
  c.restore();
}
const letters = (g, rows, halo, col = INK, hw = 12) => { for (const [s, x, y, w, h] of rows) { if (halo) { g.fillStyle = g.strokeStyle = halo; g.lineJoin = 'round'; word(g, s, x, y, w, h, (ch, i, lw, lh, kx, ky) => { const q = new Path2D(); q.addPath(path[ch], new DOMMatrix([kx, 0, 0, ky, 0, 0])); g.lineWidth = hw * 2; g.stroke(q); }); } g.fillStyle = col; word(g, s, x, y, w, h); } };

// ---------------------------------------------------------------- the pictures. draw(c, w, h, t): one drawing at time t in 0..1. over(): rippling lettering.
const tall = (w, h) => w < 700;
const SCENES = {
  name: {
    draw(c, w, h, t, K) { flood(c, w, h, PAPER); burst(c, w * .5, K.top + (h - K.top - K.bottom) * .5, Math.hypot(w, h), tall(w) ? 14 : 22, t, FIRE); },
    over(c, w, h, K) {
      const m = w * .035, top = K.top, bot = K.bottom, H = h - top - bot, g = H * .045, wide = w - m * 2;
      ripple(c, w, h, K.P, K.s, K.dpr, Math.min(17, w * .02), H * .62, o => letters(o, [['PRANAV', m, top, wide, (H - g) / 2], ['GARG', m, top + (H + g) / 2, wide, (H - g) / 2]], PAPER, INK, Math.max(7, w * .009)));
    },
  },
  magnet: {
    draw(c, w, h, t) {
      flood(c, w, h, FIRE); const v = tall(w), mx = v ? w * .5 : w * .8, my = v ? h * .425 : h * .37, R = v ? w * .21 : Math.min(h * .235, w * .16), T = R * .52;
      // pull: arcs closing in on the poles
      const px = v ? mx : mx - R * 1.5, py = v ? my + R * 1.5 : my;
      rings(c, px, py, Math.hypot(w, h), R * .42, 1 - t, R * .1, PAPER, v ? .06 : Math.PI * .52, v ? Math.PI - .06 : Math.PI * 1.48);
      const shape = (grow, col) => { c.strokeStyle = col; c.lineWidth = T + grow; c.lineCap = 'butt'; c.beginPath(); if (v) { c.moveTo(mx - R * .74, my + R * 1.15 + grow / 2); c.lineTo(mx - R * .74, my); c.arc(mx, my, R * .74, Math.PI, 0); c.lineTo(mx + R * .74, my + R * 1.15 + grow / 2); } else { c.moveTo(mx - R * 1.15 - grow / 2, my - R * .74); c.lineTo(mx, my - R * .74); c.arc(mx, my, R * .74, -Math.PI / 2, Math.PI / 2); c.lineTo(mx - R * 1.15 - grow / 2, my + R * .74); } c.stroke(); };
      const shake = Math.sin(t * TAU) * R * .02; c.save(); c.translate(shake, 0); shape(R * .13, PAPER); shape(0, INK);
      c.fillStyle = PAPER; for (const s of [-1, 1]) v ? c.fillRect(mx + s * R * .74 - T / 2, my + R * .72, T, R * .43) : c.fillRect(mx - R * 1.15, my + s * R * .74 - T / 2, R * .43, T); c.restore();
      // the crowd runs to it: each runner ends the loop where the next began, then leaves the ground
      const rows = v ? 3 : 3, ph = v ? h * .14 : h * .235, gap = ph * .66;
      for (let r = 0; r < rows; r++) for (let i = -2; i < w / gap + 2; i++) {
        const x = (i + r * .37 + t) * gap, base = h * (v ? .77 : .76) + r * ph * .42; if (v) { if (x > w + gap) continue; person(c, x, base, ph, (t + i) / 2, { run: 1, halo: FIRE }); continue; }
        const f = clamp((x - w * .3) / (px - w * .33), 0, 1.02); if (f > 1.01) continue; const e = f * f * (3 - 2 * f), y = lerp(base, my + ph * .5 + (r - 1) * R * .62, e);
        person(c, x, y, ph * (1 - e * .3), (t + i) / 2, { run: 1, halo: FIRE, lean: .24 + e * .95 });
      }
    },
    over(c, w, h, K) { const v = tall(w), m = w * .035; ripple(c, w, h, K.P, K.s, K.dpr, w * .008, h * .3, o => v ? letters(o, [['MAGNET', m, h * .035, w - 2 * m, h * .1], ['MOB', m, h * .148, w * .5, h * .1]], PAPER, INK, 5) : letters(o, [['MAGNET', m, h * .07, w * .56, h * .2], ['MOB', m, h * .3, w * .3, h * .2]], PAPER, INK, 9)); },
  },
  sand: {
    draw(c, w, h, t) {
      flood(c, w, h, PAPER); const v = tall(w), cx = v ? w * .5 : w * .3, top = v ? h * .2 : h * .1, neck = v ? h * .44 : h * .47, W = v ? w * .43 : w * .22, nk = v ? 9 : 15, floor = v ? h * .7 : h * .86, r = v ? 3.4 : 5.4;
      const side = y => lerp(W, nk, clamp((y - top) / (neck - top), 0, 1) ** .9);
      // sand in the funnel slides inward and down, one grain's spacing a loop
      const R = rng(7); c.fillStyle = FIRE; c.beginPath(); c.moveTo(cx - side(top + 60), top + 60); for (let i = 0; i <= 20; i++) { const x = lerp(-1, 1, i / 20); c.lineTo(cx + x * side(top + 60), top + 60 + (1 - Math.abs(x)) * (v ? 26 : 46)); } for (let i = 0; i <= 20; i++) { const y = lerp(top + 60, neck, i / 20); c.lineTo(cx + side(y), y); } for (let i = 20; i >= 0; i--) { const y = lerp(top + 60, neck, i / 20); c.lineTo(cx - side(y), y); } c.fill();
      for (let i = 0; i < 230; i++) { const q = R(), a = R() * 1.8 - .9, y0 = lerp(top + 90, neck, q), y = y0 + t * 34; if (y < neck) dot(c, cx + a * side(y), y, r * .62, i % 3 ? INK : PAPER); }
      line(c, [[cx - W - 14, top], [cx - nk - 12, neck], [cx - nk - 12, neck + 40]], v ? 9 : 16, INK); line(c, [[cx + W + 14, top], [cx + nk + 12, neck], [cx + nk + 12, neck + 40]], v ? 9 : 16, INK);
      // falling: columns of grains that move down one step a loop, spreading as they drop
      const step = v ? 17 : 26; for (let k = 0; k < 7; k++) { const j = (k * .37) % 1; for (let i = 0; i < 60; i++) { const y = neck + 30 + (i + j + t) * step; if (y > floor + 20) break; const f = (y - neck) / (floor - neck); dot(c, cx + (k - 3) * (3 + f * (v ? 5 : 9)), y, r * (1 - f * .2), k % 3 === 1 ? INK : FIRE); } }
      // the heap, its slopes running down
      const hw = v ? w * .46 : w * .27, hh = v ? h * .13 : h * .22, base = h; c.fillStyle = FIRE; c.beginPath(); c.moveTo(cx - hw - (base - floor) * 1.2, base); c.quadraticCurveTo(cx - hw * .3, floor + hh * .1, cx, floor - hh * .1); c.quadraticCurveTo(cx + hw * .3, floor + hh * .1, cx + hw + (base - floor) * 1.2, base); c.fill();
      for (let i = 0; i < 26; i++) for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const q = (i + t + j * .29) / 26, x = cx + s * q * hw * 1.3, y = floor + 10 + (q ** 1.25) * (base - floor + hh * .5) * .95 + j * (v ? 13 : 22) + 6; dot(c, x, y, r * .75, j % 2 ? PAPER : INK); }
      // splashes thrown up at the top of the heap
      for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, q = (t + i * .173) % 1, x = cx + s * q * (30 + i * 9) * (v ? .6 : 1), y = floor - 4 - Math.sin(q * Math.PI) * (24 + (i * 37 % 50)) * (v ? .6 : 1); dot(c, x, y, r * .7, FIRE); }
    },
    over(c, w, h, K) { const v = tall(w), m = w * .035; ripple(c, w, h, K.P, K.s, K.dpr, w * .006, h * .34, o => v ? letters(o, [['DRIZZL', m, h * .035, w - 2 * m, h * .125]], PAPER, INK, 5) : letters(o, [['DRIZZL', w * .56, h * .1, w * .405, h * .34]], PAPER, INK, 9)); },
  },
  orbit: {
    draw(c, w, h, t) {
      flood(c, w, h, INK); const v = tall(w), cx = v ? w * .5 : w * .67, cy = v ? h * .46 : h * .5, R = v ? w * .44 : Math.min(h * .43, w * .3);
      const n = 9, k = 4, at = i => { const a = (i * k) / n * TAU - Math.PI / 2; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; };
      c.strokeStyle = PAPER; c.lineWidth = v ? 5 : 9; c.setLineDash([v ? 16 : 30, v ? 13 : 24]); c.lineDashOffset = -t * (v ? 29 : 54); c.beginPath(); c.arc(cx, cy, R * 1.07, 0, TAU); c.stroke(); c.setLineDash([]);
      for (let i = 0; i < n; i++) line(c, [at(i), at(i + 1)], v ? 1.6 : 2.6, PAPER);
      // balls chase each other along the star path; every wall hit rings
      for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1); for (let q = 0; q < 2; q++) { const f = (q + t) / 2; for (let g = 5; g >= 0; g--) { const e = f - g * .035; if (e < 0) continue; dot(c, lerp(a[0], b[0], e), lerp(a[1], b[1], e), (v ? 7 : 13) * (1 - g * .13), g ? FIRE : PAPER); } }
        c.strokeStyle = FIRE; c.lineWidth = v ? 3 : 5; c.beginPath(); c.arc(a[0], a[1], (v ? 6 : 10) + ((t * 2) % 1) * (v ? 16 : 34), 0, TAU); c.stroke(); }
      const p = R * .4; dot(c, cx, cy, p + (v ? 6 : 12), INK); dot(c, cx, cy, p, FIRE); c.save(); c.beginPath(); c.arc(cx, cy, p, 0, TAU); c.clip(); c.fillStyle = INK;
      for (let i = -1; i < 9; i++) { const a = (i + t) / 8 * Math.PI, b = (i + .5 + t) / 8 * Math.PI, x0 = cx - Math.cos(a) * p, x1 = cx - Math.cos(b) * p; c.fillRect(x0, cy - p, Math.max(0, x1 - x0), 2 * p); } c.restore();
    },
    over(c, w, h, K) { const v = tall(w), m = w * .035; ripple(c, w, h, K.P, K.s, K.dpr, w * .006, h * .3, o => v ? letters(o, [['AFTERARC', m, h * .03, w - 2 * m, h * .125]], INK, PAPER, 5) : letters(o, [['AFTER', m, h * .08, w * .36, h * .24], ['ARC', m, h * .36, w * .24, h * .24]], INK, PAPER, 9)); },
  },
  words: {
    draw(c, w, h, t) {
      flood(c, w, h, PAPER); const v = tall(w), rows = v ? ['LEX', 'ORA'] : ['LEXORA'], m = w * .06, H = v ? h * .25 : h * .5, sway = (i, j) => Math.sin(TAU * (t + (i + j * 3) / 6)) * 1.12;
      c.fillStyle = FIRE; const n = v ? 9 : 15, sw = w / n; for (let i = -1; i <= n; i++) c.fillRect((i + t) * sw, 0, sw * .5, h);
      rows.forEach((s, j) => { const y = (v ? h * .06 : h * .11) + j * H * 1.12;
        word(c, s, m, y, w - 2 * m, H, (ch, i, lw, lh, kx, ky) => { const a = sway(i, j), cs = Math.cos(a), sn = Math.sin(a), D = lw * .34, n = Math.ceil(Math.abs(sn) * D / 1.5) + 1; const q = path[ch], gw = G[ch][0];
          const put = (dx, grow, col) => { c.save(); c.translate(lw / 2 + dx, 0); c.scale(cs * kx, ky); c.translate(-gw / 2, 0); c.fillStyle = c.strokeStyle = col; if (grow) { c.lineWidth = grow * 2 / Math.sqrt(kx * ky); c.lineJoin = 'round'; c.stroke(q); } c.fill(q, 'evenodd'); c.restore(); };
          for (let e = 0; e <= n; e++) put((e / n - .5) * sn * D, v ? 5 : 11, PAPER); for (let e = 0; e < n; e++) put((e / n - .5) * sn * D, 0, '#8a3200'); put(.5 * sn * D, 0, INK); }); });
    },
  },
  talk: {
    draw(c, w, h, t) {
      flood(c, w, h, FIRE); const v = tall(w), H = v ? h * .5 : h * .74, x = v ? w * .5 : w * .7, floor = v ? h * .66 : h * .9;
      rings(c, x + H * .1, floor - H * .86, Math.hypot(w, h), v ? 46 : 84, t, v ? 14 : 26, PAPER);
      c.fillStyle = INK; c.fillRect(0, floor, w, h - floor); const st = v ? 62 : 120; c.fillStyle = PAPER; for (let i = -1; i < w / st + 2; i++) { const a = (i - t) * st; c.beginPath(); c.moveTo(a, floor + 14); c.lineTo(a + st * .5, floor + 14); c.lineTo(a + st * .32, floor + (v ? 34 : 46)); c.lineTo(a - st * .18, floor + (v ? 34 : 46)); c.fill(); }
      person(c, x, floor, H, t / 2, { halo: FIRE, arm: [1.25 + Math.sin(t * TAU) * .16, 2.1 + Math.sin(t * TAU) * .3] });
      // an audience of heads, nodding
      if (!v) for (let i = 0; i < 26; i++) { const hx = i * w / 24 - 10, r = h * .052 * (1 + (i * 7 % 5) * .05), y = h * .985 + Math.sin(TAU * (t + i * .21)) * r * .22 + (i % 2) * 14; dot(c, hx, y, r + 5, FIRE); dot(c, hx, y, r, INK); }
    },
    over(c, w, h, K) { const v = tall(w), m = w * .035; ripple(c, w, h, K.P, K.s, K.dpr, w * .008, h * .3, o => letters(o, [v ? ['TALKS', m, h * .03, w - 2 * m, h * .115] : ['TALKS', m, h * .08, w * .46, h * .3]], PAPER, INK, v ? 5 : 9)); },
  },
  book: {
    draw(c, w, h, t) {
      flood(c, w, h, FIRE); const v = tall(w), cx = v ? w * .46 : w * .275, cy = v ? h * .285 : h * .9, L = v ? w * .32 : Math.min(w * .25, h * .46), D = L * .32, n = 5;
      const leaf = (a, col, edge, k = 1) => { const x = cx + Math.cos(a) * L * k, y = cy - Math.sin(a) * L * k * .86, bx = cx + Math.cos(a) * L * .55 * k - Math.sin(a) * L * .13 * Math.sin(a), by = cy - Math.sin(a) * L * .55 * k - Math.abs(Math.cos(a)) * L * .1; c.beginPath(); c.moveTo(cx, cy); c.quadraticCurveTo(bx, by, x, y); c.lineTo(x + D * .4, y - D); c.quadraticCurveTo(bx + D * .4, by - D, cx + D * .4, cy - D); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = edge; c.lineWidth = v ? 4 : 8; c.lineJoin = 'round'; c.stroke();
        for (let i = 1; i < 4; i++) { const f = i / 4; c.beginPath(); for (let q = .16; q <= .9; q += .74 / 8) { const u = 1 - q, px = 2 * u * q * bx + q * q * x + u * u * cx + D * .4 * f, py = 2 * u * q * by + q * q * y + u * u * cy - D * f; q > .17 ? c.lineTo(px, py) : c.moveTo(px, py); } c.lineWidth = v ? 2.4 : 5; c.stroke(); } };
      leaf(.02, INK, INK, 1.08); leaf(Math.PI - .02, INK, INK, 1.08);
      const turn = Array.from({ length: n }, (_, i) => Math.PI * ((i + t) / n)); for (const a of turn.filter(a => a > Math.PI / 2).sort((a, b) => b - a)) leaf(a, PAPER, INK); for (const a of turn.filter(a => a <= Math.PI / 2)) leaf(a, PAPER, INK);
    },
    over(c, w, h, K) { const v = tall(w), m = w * .035; ripple(c, w, h, K.P, K.s, K.dpr, w * .006, h * .3, o => letters(o, [v ? ['WRITING', m, h * .03, w - 2 * m, h * .115] : ['WRITING', m, h * .1, w * .53, h * .27]], PAPER, INK, v ? 5 : 9)); },
  },
  gears: {
    draw(c, w, h, t) {
      flood(c, w, h, FIRE); const v = tall(w), u = v ? w / 470 : w / 1440;
      // a real train: tooth counts set the radii and speeds, and every wheel moves on one tooth a loop
      const m = (v ? 15.5 : 24) * u, chain = v ? [[14, 118, 142, 0], [9, 0, 0, .72], [22, 0, 0, 1.7], [11, 0, 0, .1], [16, 0, 0, 1.2]] : [[13, 120, 660, 0], [9, 0, 0, -.95], [19, 0, 0, -1.02], [23, 0, 0, .74], [10, 0, 0, -.62], [17, 0, 0, -.12], [12, 0, 0, .8]];
      let px, py, pz, pa; chain.forEach(([z, x, y, dir], i) => { const r = z * m / 2; let a; if (!i) { px = x * u; py = y * u; a = t / z * TAU; } else { const R = pz * m / 2 + r * 1.0, nx = px + Math.cos(dir) * R, ny = py + Math.sin(dir) * R; a = dir + Math.PI + Math.PI / z - (pa - dir) * pz / z; px = nx; py = ny; } gear(c, px, py, r, z, a, INK); dot(c, px, py, r * .07, PAPER); pz = z; pa = a; });
    },
    over(c, w, h, K) { },
  },
  blog: { draw(c, w, h, t) { flood(c, w, h, PAPER); burst(c, w * .5, h * 1.1, Math.hypot(w, h) * 1.3, tall(w) ? 22 : 44, t, FIRE); }, over(c, w, h, K) { const v = tall(w), m = w * .035; ripple(c, w, h, K.P, K.s, K.dpr, w * .012, h * .6, o => letters(o, [['BLOG', m, h * .16, w - 2 * m, h * .76]], PAPER, INK, v ? 6 : 12)); } },
  lost: { draw(c, w, h, t) { flood(c, w, h, FIRE); rings(c, w * .5, h * .4, Math.hypot(w, h), tall(w) ? 50 : 96, t, tall(w) ? 16 : 32, PAPER); }, over(c, w, h, K) { const m = w * .035; ripple(c, w, h, K.P, K.s, K.dpr, w * .02, h * .5, o => letters(o, [['404', m, h * .13, w - 2 * m, h * (tall(w) ? .4 : .5)]], PAPER, INK, 12)); } },
  // a band for each post, chosen and tuned by its title
  post: { draw(c, w, h, t, K) { const R = rng(K.seed), k = K.seed % 3; flood(c, w, h, k === 1 ? FIRE : PAPER); const col = k === 1 ? PAPER : FIRE;
    if (k === 0) { burst(c, w * (.55 + R() * .4), h * (.3 + R() * .5), Math.hypot(w, h), 16 + (R() * 16 | 0), t, col); const x = w * .82; rings(c, x, h * .5, h * .42, h * .14, t, h * .07, INK); }
    else if (k === 1) { rings(c, w * (.6 + R() * .3), h * .5, w, h * .2, t, h * .08, col); const z = 11, m = h * .036, x = w * .76; gear(c, x, h * .5, z * m, z, t / z * TAU, INK); gear(c, x + (z + 7) * m * 1.0, h * .5, 7 * m, 7, Math.PI + Math.PI / 7 - t / 7 * TAU, INK); }
    else { const n = 9; for (let j = 0; j < 7; j++) for (let i = -1; i < w / (h / 3.5) + 2; i++) { const s = h / 3.5, x = (i + (j % 2 ? t : -t) + j * .5) * s; dot(c, x, (j + .5) * h / 7, h * .055, j % 3 ? col : INK); } } } },
};

// ---------------------------------------------------------------- cutting the strips
const boxes = [...document.querySelectorAll('[data-scene]')].map(el => {
  const art = document.createElement('canvas'), bars = document.createElement('div'); art.className = 'art'; bars.className = 'bars'; art.setAttribute('aria-hidden', 'true'); bars.setAttribute('aria-hidden', 'true');
  el.prepend(art, bars); return { el, art, bars, scene: SCENES[el.dataset.scene], seen: false, drawn: '' };
});
let s, P, dpr;
function measure() { dpr = Math.min(window.devicePixelRatio || 1, 2.5); const real = window.devicePixelRatio || 1, want = innerWidth < 700 ? 1.7 : innerWidth < 1700 ? 2.2 : 3; s = Math.max(1, Math.round(want * real)) / real; P = s * N; root.style.setProperty('--s', s + 'px'); root.style.setProperty('--p', P + 'px'); }
function interlace(c, w, h, S, scene, K) {
  for (let i = 0; i < N; i++) { c.save(); c.beginPath(); for (let y = i * S; y < h; y += S * N) c.rect(0, y, w, S); c.clip(); scene.draw(c, w, h, i / N, K); c.restore(); }
  scene.over?.(c, w, h, K);
}
function draw(b) {
  const w = b.el.clientWidth, h = b.el.clientHeight, id = [w, h, dpr, P].join(); if (b.drawn === id || !w) return; b.drawn = id;
  const real = window.devicePixelRatio || 1; dpr = real > 2.5 ? real / 2 : real; b.art.width = Math.round(w * dpr); b.art.height = Math.round(h * dpr);
  const c = b.art.getContext('2d'); c.scale(dpr, dpr);
  const nav = b.el.querySelector('.nav'), copy = b.el.querySelector('.clear'), box = b.el.getBoundingClientRect();
  const K = { P, s, dpr, seed: [...(document.title)].reduce((a, ch) => Math.imul(a, 31) + ch.charCodeAt(0) >>> 0, 7), top: (nav ? nav.getBoundingClientRect().bottom - box.top : 0) + w * .03, bottom: copy ? box.bottom - copy.getBoundingClientRect().top + w * .03 : 0 };
  interlace(c, w, h, s, b.scene, K); b.el.classList.add('cut');
}
const drop = b => { if (b.drawn) { b.drawn = ''; b.art.width = b.art.height = 1; } };

// ---------------------------------------------------------------- the sheet
let phase = 0, speed = 1, running = !still, lift = 0, lifted = false, held = null, intro = 0, last = 0, lastScroll = scrollY, raf = 0;
let sliderSeen = false; const GEAR = 9, slider = document.querySelector('[data-slide]'); if (slider) new IntersectionObserver(es => { sliderSeen = es.at(-1).isIntersecting; }).observe(slider);
measure();
const place = () => { const off = ((phase % P) + P) % P; for (const b of boxes) if (b.seen) b.bars.style.transform = `translate3d(0, ${(off - P + (lift ? lift * (b.el.clientHeight + P) : 0)).toFixed(2)}px, 0)`; if (slider && sliderSeen && document.activeElement !== slider) slider.value = off / P * 100; };
function tick(now) {
  const dt = clamp((now - last) / 1000 || 0, 0, .05); last = now; const y = scrollY; const ds = y - lastScroll; lastScroll = y;
  if (!still) phase += clamp(ds, -240, 240) / GEAR;
  if (running && !held && !lifted) phase += P * dt / 1.5 * speed;
  const goal = lifted ? 1 : 0; lift += (goal - lift) * Math.min(1, dt * 5); if (Math.abs(goal - lift) < .001) lift = goal;
  if (intro < 1 && !still) { intro = Math.min(1, intro + dt / 1.5); if (!lifted) lift = (1 - intro) ** 3; }
  place(); const busy = running && !lifted || held != null || ds || intro < 1 && !still || lift !== goal; raf = document.hidden || !busy ? 0 : requestAnimationFrame(tick); // nothing moving, nothing to do
}
const go = () => { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
addEventListener('scroll', go, { passive: true });
const io = new IntersectionObserver(es => { for (const e of es) { const b = boxes.find(b => b.el === e.target); b.seen = e.isIntersecting; if (b.seen) draw(b); } place(); }, { rootMargin: '60% 0px' });
const far = new IntersectionObserver(es => { for (const e of es) if (!e.isIntersecting) drop(boxes.find(b => b.el === e.target)); }, { rootMargin: '250% 0px' });
boxes.forEach(b => { io.observe(b.el); far.observe(b.el); });
root.classList.add('kine');
if (!still) lift = 1;
let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { measure(); boxes.forEach(b => { if (b.seen) draw(b); else b.drawn = ''; }); place(); }, 160); });
document.addEventListener('visibilitychange', () => { go(); });
raf = requestAnimationFrame(n => { last = n; tick(n); });

// hands: drag the sheet, stop it, take it off
for (const { el } of boxes) {
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || e.button || e.target.closest('a, button, input, .clear')) return; held = e.clientY; go(); el.setPointerCapture(e.pointerId); root.classList.add('grab'); e.preventDefault(); });
  el.addEventListener('pointermove', e => { if (held == null) return; phase += (e.clientY - held) / 2; held = e.clientY; });
  for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, () => { held = null; root.classList.remove('grab'); });
}
const stop = document.querySelector('[data-stop]'), off = [...document.querySelectorAll('[data-lift]')];
const slimBar = matchMedia('(max-width: 46rem)'), label = () => { const s = slimBar.matches; if (stop) stop.textContent = s ? (running ? 'Stop' : 'Slide') : running ? 'Stop the sheet' : 'Let it slide'; for (const b of off) b.textContent = s && b.closest('.hands') ? (lifted ? 'Sheet on' : 'Sheet off') : lifted ? 'Put the sheet back' : 'Take the sheet off'; }; slimBar.addEventListener('change', label); label();
stop?.addEventListener('click', () => { running = !running; label(); go(); });
off.forEach(b => b.addEventListener('click', () => { lifted = !lifted; intro = 1; label(); go(); }));
slider?.addEventListener('input', () => { running = false; phase = slider.value / 100 * P; label(); place(); });
label();

// a copy on paper: the picture on one sheet, the bars for a transparency on the next
document.querySelector('[data-print]')?.addEventListener('click', () => {
  document.querySelector('.plates')?.remove(); const box = document.createElement('div'); box.className = 'plates'; const w = 900, h = 600, S = 2.5, k = 3, a = document.createElement('canvas'); a.width = w * k; a.height = h * k; const c = a.getContext('2d'); c.scale(k, k);
  interlace(c, w, h, S, SCENES.name, { P: S * N, s: S, dpr: k, top: 24, bottom: 24 });
  let r = ''; for (let y = 0; y < h; y += S * N) r += `<rect y="${y + S}" width="${w}" height="${S * (N - 1)}"/>`;
  box.innerHTML = '<figure><p>Print this on paper.</p></figure><figure><p>Print this on clear film. Lay it over the picture and slide it.</p></figure>'; box.children[0].append(a); box.children[1].insertAdjacentHTML('beforeend', `<svg viewBox="0 0 ${w} ${h}">${r}</svg>`); document.body.append(box); print();
});
window.__kine = { get phase() { return phase; }, get P() { return P; }, get lift() { return lift; }, get running() { return running; }, set(v) { running = false; phase = v * P; place(); }, ready: true };
