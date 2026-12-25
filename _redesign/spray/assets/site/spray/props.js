// The loose things, drawn once on one sheet: cans, roller, lamp, paper, a snail. No picture files.
import { rng, TAU, mix } from './gl.js';
import { MARK } from './mark.js';
export const PAINTS = [
  // name, colour, 0 plain, 1 chrome, .5 fluorescent
  ['Red', '#e62a1c', 0],
  ['Yellow', '#ffc814', 0],
  ['Turquoise', '#16b8b0', 0],
  ['Blue', '#1a49c8', 0],
  ['White', '#f7f3e8', 0],
  ['Black', '#121216', 0],
  ['Chrome', '#c6c7ca', 1],
  ['Glow pink', '#ff2f86', 0.5],
];
const SZ = 2048,
  CELLS = {};
let x, o;
const grad = (a, b, c, d, l) => {
  const g = x.createLinearGradient(a, b, c, d);
  l.forEach(([t, k]) => g.addColorStop(t, k));
  return g;
};
const cell = (n, X, Y, w, h, f) => {
  CELLS[n] = [X / SZ, Y / SZ, w / SZ, h / SZ, w / h];
  x.save();
  x.beginPath();
  x.rect(X, Y, w, h);
  x.clip();
  x.translate(X, Y);
  f(w, h);
  x.restore();
};
const path = (p) => {
  x.beginPath();
  p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q)));
  x.closePath();
};
const tube = (a, b, l = 1) =>
  grad(a, 0, b, 0, [
    [0, `rgba(0,0,0,${0.62 * l})`],
    [0.1, `rgba(0,0,0,${0.34 * l})`],
    [0.24, `rgba(255,255,255,${0.12 * l})`],
    [0.32, `rgba(255,255,255,${0.62 * l})`],
    [0.38, `rgba(255,255,255,${0.16 * l})`],
    [0.58, 'rgba(0,0,0,0)'],
    [0.86, `rgba(0,0,0,${0.42 * l})`],
    [0.95, `rgba(0,0,0,${0.6 * l})`],
    [1, `rgba(0,0,0,${0.44 * l})`],
  ]);
function can(c, k) {
  return (w, h) => {
    const a = 12,
      b = w - 12,
      m = w / 2,
      r = b - a,
      body = () => {
        x.beginPath();
        x.moveTo(a, 104);
        x.lineTo(a, h - 18);
        x.ellipse(m, h - 18, r / 2, 9, 0, Math.PI, 0, true);
        x.lineTo(b, 104);
        x.ellipse(m, 104, r / 2, 8, 0, 0, Math.PI, true);
        x.closePath();
      };
    // the tin, its paper, and a stripe of what is inside
    body();
    x.fillStyle = '#e9e6df';
    x.fill();
    x.save();
    x.clip();
    x.fillStyle = c;
    x.fillRect(0, 150, w, h - 210);
    x.beginPath();
    x.moveTo(0, 150);
    for (let i = 0; i <= 12; i++) x.lineTo((i / 12) * w, 150 + (i % 2 ? 22 : 2) + o() * 16);
    x.lineTo(w, 190);
    x.lineTo(w, 220);
    x.lineTo(0, 220);
    x.fill();
    x.fillStyle = '#17161c';
    x.fillRect(0, h - 74, w, 7);
    x.strokeStyle = 'rgba(255,255,255,.92)';
    x.lineWidth = 7;
    x.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const t = (i * Math.PI) / 3 + 0.2;
      x.beginPath();
      x.moveTo(m - Math.cos(t) * 20, 262 - Math.sin(t) * 20);
      x.lineTo(m + Math.cos(t) * 20, 262 + Math.sin(t) * 20);
      x.stroke();
    }
    x.fillStyle = k === 1 ? 'rgba(255,255,255,.4)' : c;
    for (let i = 0; i < 4; i++) {
      const u = 18 + o() * (w - 36),
        l = 30 + o() * 80;
      x.beginPath();
      x.roundRect(u, 96, 5 + o() * 4, l, 4);
      x.fill();
    }
    x.fillStyle = tube(a, b);
    x.fillRect(0, 0, w, h);
    x.restore();
    x.fillStyle = grad(a, 0, b, 0, [
      [0, '#4e4f52'],
      [0.3, '#fff'],
      [0.42, '#b9babd'],
      [0.8, '#6b6c70'],
      [1, '#8a8b8f'],
    ]);
    x.beginPath();
    x.ellipse(m, 104, r / 2 + 2, 9, 0, 0, TAU);
    x.fill();
    x.beginPath();
    x.moveTo(a + 3, 102);
    x.bezierCurveTo(a + 6, 72, m - 26, 72, m - 24, 60);
    x.lineTo(m + 24, 60);
    x.bezierCurveTo(m + 26, 72, b - 6, 72, b - 3, 102);
    x.ellipse(m, 102, r / 2 - 3, 7, 0, 0, Math.PI);
    x.fill();
    x.beginPath();
    x.ellipse(m, 60, 25, 6, 0, 0, TAU);
    x.fill();
    // the cap, stained with it
    x.fillStyle = '#efece4';
    x.beginPath();
    x.roundRect(m - 15, 22, 30, 38, 6);
    x.fill();
    x.fillStyle = c;
    x.globalAlpha = 0.85;
    x.beginPath();
    x.ellipse(m + 1, 36, 9, 8, 0, 0, TAU);
    x.fill();
    x.globalAlpha = 1;
    x.fillStyle = '#222';
    x.beginPath();
    x.arc(m + 1, 35, 2.6, 0, TAU);
    x.fill();
    x.save();
    x.beginPath();
    x.roundRect(m - 15, 22, 30, 38, 6);
    x.clip();
    x.fillStyle = tube(m - 15, m + 15, 0.8);
    x.fillRect(0, 0, w, 80);
    x.restore();
  };
}
const paper = (w, h, c, e = 5) => {
  const p = [];
  const side = (x0, y0, x1, y1) => {
    for (let i = 0; i < 12; i++)
      p.push([mix(x0, x1, i / 12) + (o() - 0.5) * e, mix(y0, y1, i / 12) + (o() - 0.5) * e]);
  };
  side(8, 8, w - 8, 8);
  side(w - 8, 8, w - 8, h - 8);
  side(w - 8, h - 8, 8, h - 8);
  side(8, h - 8, 8, 8);
  path(p);
  x.fillStyle = c;
  x.fill();
  x.save();
  path(p);
  x.clip();
  return () => {
    x.globalAlpha = 1;
    for (let i = 0; i < 5; i++) {
      const u = o() * w,
        v = o() * w - w / 2;
      x.strokeStyle = `rgba(60,50,40,${0.1 + o() * 0.12})`;
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(u, 0);
      x.quadraticCurveTo(u + v * 0.3, h / 2, u + v, h);
      x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.30)';
      x.beginPath();
      x.moveTo(u + 2.4, 0);
      x.quadraticCurveTo(u + v * 0.3 + 2.4, h / 2, u + v + 2.4, h);
      x.stroke();
    }
    x.restore();
  };
};
import { GLYPH } from '../kit/strokes.js';
const glyph = (c, cx, cy, s, lw, col) => {
  const g = GLYPH[c];
  x.strokeStyle = col;
  x.lineWidth = lw;
  x.lineCap = x.lineJoin = 'round';
  for (const l of g[1]) {
    x.beginPath();
    l.forEach((p, i) => {
      const X = cx + (p[0] - g[0] / 2) * s,
        Y = cy + (0.5 - p[1]) * s;
      i ? x.lineTo(X, Y) : x.moveTo(X, Y);
    });
    x.stroke();
  }
};
const tile = (c, gold) => (w, h) => {
  const end = paper(w, h, '#f3ead4');
  x.fillStyle = '#fbf4e2';
  x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(36,130,190,.38)';
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 24; j++) {
      x.beginPath();
      x.arc(i * 11 + (j % 2) * 5.5, j * 9.5, 1 + 2.6 * (j / 24), 0, TAU);
      x.fill();
    }
  const e = 26;
  x.fillStyle = gold ? '#b97806' : '#9fb4c6';
  x.beginPath();
  x.roundRect(e, e + 8, w - e * 2, h - e * 2, 34);
  x.fill();
  x.fillStyle = gold
    ? grad(0, e, 0, h - e, [
        [0, '#ffd95a'],
        [1, '#f5ab12'],
      ])
    : grad(0, e, 0, h - e, [
        [0, '#ffffff'],
        [1, '#e6eef4'],
      ]);
  x.beginPath();
  x.roundRect(e, e, w - e * 2, h - e * 2 - 4, 34);
  x.fill();
  x.fillStyle = 'rgba(255,255,255,.55)';
  x.beginPath();
  x.roundRect(e + 16, e + 10, w - e * 2 - 50, 10, 5);
  x.fill();
  glyph(c, w / 2, h / 2 + 2, h * 0.4, h * 0.125, '#132a5e');
  end();
};
function fizz(w, h, glad, cut = 1) {
  if (cut) {
    x.save();
    x.shadowColor = '#fffdf4';
    for (let i = 0; i < 16; i++) {
      x.shadowOffsetX = Math.cos((i / 16) * TAU) * 9;
      x.shadowOffsetY = Math.sin((i / 16) * TAU) * 9;
      x.shadowBlur = 0;
      if (i % 2) continue;
      fizz(w, h, glad, 0);
    }
    x.restore();
  }
  const m = w / 2;
  x.lineJoin = x.lineCap = 'round';
  const line = '#122a58';
  const E = (cx, cy, a, b, c, t = 0, s = 7) => {
    x.beginPath();
    x.ellipse(cx, cy, a, b, t, 0, TAU);
    x.fillStyle = c;
    x.fill();
    if (s) {
      x.lineWidth = s;
      x.strokeStyle = line;
      x.stroke();
    }
  };
  E(m - 34, h - 30, 27, 12, '#ffab1c');
  E(m + 34, h - 30, 27, 12, '#ffab1c');
  if (glad) {
    E(m - 82, h * 0.4, 17, 46, '#2f97ea', 0.75);
    E(m + 82, h * 0.4, 17, 46, '#2f97ea', -0.75);
  } else {
    E(m - 76, h * 0.6, 16, 50, '#2f97ea', 0.32);
    E(m + 76, h * 0.6, 16, 50, '#2f97ea', -0.32);
  }
  E(m, h * 0.54, 78, h * 0.385, '#3aa7f7');
  x.save();
  x.beginPath();
  x.ellipse(m, h * 0.54, 75, h * 0.375, 0, 0, TAU);
  x.clip();
  E(m, h * 0.66, 53, h * 0.27, '#fbfdff', 0, 0);
  E(m - 25, h * 0.37, 29, 34, '#fbfdff', 0, 0);
  E(m + 25, h * 0.37, 29, 34, '#fbfdff', 0, 0);
  x.fillStyle = 'rgba(18,60,130,.30)';
  for (let i = 0; i < 40; i++)
    for (let j = 0; j < 40; j++) {
      const X = i * 8 + (j % 2) * 4,
        Y = j * 7,
        d = (X - m) / 78 + 0.35 * (Y / h);
      if (d > 0.45) {
        x.beginPath();
        x.arc(X, Y, Math.min(3.4, (d - 0.45) * 5), 0, TAU);
        x.fill();
      }
    }
  x.restore();
  x.fillStyle = line;
  for (const s of [-1, 1]) {
    if (glad) {
      x.lineWidth = 7;
      x.strokeStyle = line;
      x.beginPath();
      x.arc(m + s * 24, h * 0.385, 11, Math.PI, 0);
      x.stroke();
    } else {
      x.beginPath();
      x.arc(m + s * 23, h * 0.37, 9.5, 0, TAU);
      x.fill();
    }
  }
  if (!glad) {
    x.fillStyle = '#fff';
    for (const s of [-1, 1]) {
      x.beginPath();
      x.arc(m + s * 23 - 3, h * 0.36, 3.2, 0, TAU);
      x.fill();
    }
  }
  path([
    [m - 17, h * 0.43],
    [m + 17, h * 0.43],
    [m, h * 0.505],
  ]);
  x.fillStyle = '#ffab1c';
  x.fill();
  x.lineWidth = 6;
  x.strokeStyle = line;
  x.stroke();
  x.beginPath();
  x.moveTo(m - 6, h * 0.165);
  x.quadraticCurveTo(m - 14, h * 0.06, m + 6, h * 0.05);
  x.moveTo(m + 2, h * 0.16);
  x.quadraticCurveTo(m + 6, h * 0.08, m + 22, h * 0.085);
  x.lineWidth = 8;
  x.stroke();
}
export function sheet() {
  const c = document.createElement('canvas');
  c.width = c.height = SZ;
  x = c.getContext('2d');
  o = rng(91);
  PAINTS.forEach((p, i) => cell('can' + i, i * 132, 0, 128, 400, can(p[1], p[2])));
  // a roller seen from behind the hand: the sleeve is a separate cell because it takes the colour of the paint
  cell('frame', 1070, 0, 300, 400, (w, h) => {
    x.lineCap = 'round';
    x.lineJoin = 'round';
    const wire = (a, c) => {
      x.strokeStyle = c;
      x.lineWidth = a;
      x.beginPath();
      x.moveTo(24, 48);
      x.lineTo(24, 100);
      x.quadraticCurveTo(24, 118, 44, 124);
      x.lineTo(130, 146);
      x.quadraticCurveTo(150, 152, 150, 176);
      x.lineTo(150, 226);
      x.stroke();
    };
    wire(13, '#55585c');
    wire(7, '#c9ccd0');
    x.fillStyle = '#a5271c';
    x.beginPath();
    x.roundRect(131, 214, 38, 170, 15);
    x.fill();
    x.fillStyle = tube(131, 169, 0.9);
    x.beginPath();
    x.roundRect(131, 214, 38, 170, 15);
    x.fill();
    x.fillStyle = 'rgba(0,0,0,.28)';
    for (let i = 0; i < 5; i++) x.fillRect(131, 262 + i * 18, 38, 5);
  });
  cell('sleeve', 1380, 0, 300, 90, (w, h) => {
    x.fillStyle = '#fff';
    x.beginPath();
    x.roundRect(6, 8, w - 12, h - 18, 13);
    x.fill();
    x.save();
    x.beginPath();
    x.roundRect(6, 8, w - 12, h - 18, 13);
    x.clip();
    x.fillStyle = grad(0, 8, 0, h - 10, [
      [0, 'rgba(0,0,0,.25)'],
      [0.25, 'rgba(255,255,255,.3)'],
      [0.5, 'rgba(0,0,0,.05)'],
      [1, 'rgba(0,0,0,.62)'],
    ]);
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      x.fillStyle = o() < 0.5 ? 'rgba(0,0,0,.12)' : 'rgba(255,255,255,.14)';
      x.fillRect(o() * w, 6 + o() * (h - 14), 2 + o() * 3, 2);
    }
    x.restore();
  });
  cell('lamp', 1380, 100, 300, 300, (w, h) => {
    const m = 150;
    x.lineCap = 'round';
    for (const [a, c] of [
      [15, '#17191b'],
      [9, '#4a4f52'],
      [3, '#8d9498'],
    ]) {
      x.strokeStyle = c;
      x.lineWidth = a;
      x.beginPath();
      x.moveTo(m, 0);
      x.lineTo(m, 96);
      x.stroke();
    }
    x.fillStyle = grad(40, 0, 260, 0, [
      [0, '#0c1713'],
      [0.25, '#3f6354'],
      [0.36, '#9fc4b2'],
      [0.5, '#2c4a3e'],
      [1, '#0a1410'],
    ]);
    x.beginPath();
    x.moveTo(m - 24, 84);
    x.lineTo(m + 24, 84);
    x.bezierCurveTo(m + 34, 130, m + 112, 140, m + 118, 194);
    x.lineTo(m - 118, 194);
    x.bezierCurveTo(m - 112, 140, m - 34, 130, m - 24, 84);
    x.fill();
    x.fillStyle = '#0a100e';
    x.beginPath();
    x.ellipse(m, 194, 118, 17, 0, 0, TAU);
    x.fill();
    x.fillStyle = '#d9d2bd';
    x.beginPath();
    x.ellipse(m, 192, 108, 12, 0, 0, TAU);
    x.fill();
    x.fillStyle = '#fff6df';
    x.beginPath();
    x.ellipse(m, 206, 26, 23, 0, 0, TAU);
    x.fill();
  });
  'CATER'.split('').forEach((l, i) => cell('t' + i, i * 260, 410, 256, 256, tile(l, i < 3)));
  cell('fizz0', 1310, 410, 240, 290, (w, h) => fizz(w, h, false));
  cell('fizz1', 1560, 410, 240, 290, (w, h) => fizz(w, h, true));
  // the card with the bomb cut out of it: what you see through the hole is the wall
  cell('card', 0, 710, 640, 640, (w, h) => {
    const s = 9.2,
      p = (k) => new Path2D(MARK[k][1]);
    const end = paper(w, h, '#b98f5e', 8);
    x.fillStyle = 'rgba(80,48,20,.12)';
    for (let i = 0; i < 80; i++) x.fillRect(0, i * 8 + o() * 3, w, 1.6);
    for (let i = 0; i < 240; i++) {
      x.fillStyle = `rgba(16,16,20,${0.1 + o() * 0.5})`;
      const a = o() * TAU,
        r = 120 + o() * 190;
      x.beginPath();
      x.arc(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, o() * o() * 9 + 1, 0, TAU);
      x.fill();
    }
    const g = x.createRadialGradient(w / 2, h / 2, 90, w / 2, h / 2, 300);
    g.addColorStop(0, 'rgba(14,14,18,.92)');
    g.addColorStop(0.6, 'rgba(14,14,18,.6)');
    g.addColorStop(1, 'rgba(14,14,18,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    end();
    x.save();
    x.translate(w / 2 - 32 * s, h / 2 - 32 * s);
    x.scale(s, s);
    x.globalCompositeOperation = 'destination-out';
    for (const k of [2, 3, 4, 5, 8]) x.fill(p(k));
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#8c6a40';
    for (const k of [6, 7, 9]) x.fill(p(k));
    x.restore();
    x.fillStyle = 'rgba(225,215,180,.86)';
    for (const [a, b, t] of [
      [60, 30, -0.7],
      [580, 34, 0.7],
      [60, 606, 0.7],
      [580, 600, -0.7],
    ]) {
      x.save();
      x.translate(a, b);
      x.rotate(t);
      x.fillRect(-52, -16, 104, 32);
      x.restore();
    }
  });
  cell('snail', 660, 710, 260, 170, (w, h) => {
    x.lineCap = 'round';
    x.fillStyle = grad(0, 100, 0, 160, [
      [0, '#9c8a6a'],
      [1, '#5b4a34'],
    ]);
    x.beginPath();
    x.moveTo(6, 152);
    x.quadraticCurveTo(60, 116, 120, 126);
    x.quadraticCurveTo(180, 136, 196, 88);
    x.quadraticCurveTo(206, 60, 226, 74);
    x.quadraticCurveTo(246, 92, 232, 130);
    x.quadraticCurveTo(224, 156, 190, 156);
    x.lineTo(10, 158);
    x.fill();
    x.strokeStyle = '#7a6a4c';
    for (const [a, b] of [
      [214, 26],
      [240, 30],
    ]) {
      x.lineWidth = 6;
      x.beginPath();
      x.moveTo(222, 78);
      x.quadraticCurveTo(a, 58, a, b);
      x.stroke();
      x.fillStyle = '#2a2118';
      x.beginPath();
      x.arc(a, b, 6, 0, TAU);
      x.fill();
    }
  });
  cell('shell', 930, 710, 170, 150, (w, h) => {
    const g = x.createRadialGradient(60, 48, 8, 84, 78, 80);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.5, '#cfcfcf');
    g.addColorStop(1, '#5e5e5e');
    x.fillStyle = g;
    x.beginPath();
    x.ellipse(84, 78, 74, 66, 0, 0, TAU);
    x.fill();
    x.strokeStyle = 'rgba(40,28,18,.62)';
    x.lineWidth = 6;
    x.lineCap = 'round';
    x.beginPath();
    for (let i = 0; i < 90; i++) {
      const a = i * 0.165,
        r = 4 + i * 0.72;
      x.lineTo(86 + Math.cos(a) * r, 80 + Math.sin(a) * r * 0.9);
    }
    x.stroke();
  });
  cell('moth', 1110, 710, 120, 100, (w) => {
    x.fillStyle = '#d8c7a4';
    for (const s of [-1, 1]) {
      x.beginPath();
      x.moveTo(60, 46);
      x.quadraticCurveTo(60 + s * 40, 0, 60 + s * 56, 28);
      x.quadraticCurveTo(60 + s * 50, 60, 60, 60);
      x.fill();
      x.fillStyle = '#b9a47c';
      x.beginPath();
      x.ellipse(60 + s * 20, 70, 18, 20, s * 0.5, 0, TAU);
      x.fill();
      x.fillStyle = '#d8c7a4';
    }
    x.fillStyle = '#6d5a3c';
    x.beginPath();
    x.ellipse(60, 58, 6, 26, 0, 0, TAU);
    x.fill();
  });
  for (let i = 0; i < 4; i++)
    cell('chip' + i, 1240 + i * 104, 710, 100, 100, () => {
      const n = 7,
        p = [];
      for (let k = 0; k < n; k++) {
        const a = ((k + o() * 0.8) / n) * TAU,
          r = 24 + o() * 24;
        p.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]);
      }
      path(p);
      x.fillStyle = '#fff';
      x.fill();
      x.strokeStyle = 'rgba(0,0,0,.35)';
      x.lineWidth = 3;
      x.stroke();
    });
  // slaps: blank stickers for the links
  [
    ['#f6f1e4', '#d8281c'],
    ['#f6f1e4', '#1b56c4'],
    ['#ffd21f', '#17161c'],
    ['#f6f1e4', '#17161c'],
    ['#f6f1e4', '#0f8f86'],
  ].forEach(([a, b], i) =>
    cell('slap' + i, i * 330, 1360, 320, 200, (w, h) => {
      x.save();
      x.fillStyle = '#fffdf6';
      x.beginPath();
      x.roundRect(6, 6, w - 12, h - 12, 26);
      x.fill();
      x.clip();
      x.fillStyle = b;
      x.fillRect(12, 12, w - 24, h - 24);
      x.fillStyle = a;
      x.beginPath();
      x.roundRect(18, 52, w - 36, h - 84, 10);
      x.fill();
      for (let j = 0; j < 4; j++) {
        x.fillStyle = 'rgba(255,255,255,.9)';
        x.beginPath();
        x.roundRect(110 + j * 28, 26, 16 - j * 2, 10, 5);
        x.fill();
      }
      x.strokeStyle = 'rgba(0,0,0,.10)';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(o() * w, 0);
      x.lineTo(o() * w, h);
      x.stroke();
      x.restore();
    }),
  );
  return c;
}
export { CELLS };
