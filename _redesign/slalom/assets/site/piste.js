/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The opening poster and the race. The white lines are cut in
// perspective. A turn takes the athlete from one edge to the other.
import {
  backedBy,
  min,
  max,
  PI,
  sin,
  cos,
  abs,
  ease,
  random,
  place,
  oval,
  brush,
  line,
  paper,
  wash,
} from './paintbox.js';
import { range, fir, grain } from './ridge.js';
import { racer, snow, ink, blue, fire, wine, aqua, ice } from './racer.js';
import { font } from './faces.js';
import words from './words.js';

const fresh = '#f6fbfa';
function headline(c, w, h, tall) {
  const names = words.name.trim().toUpperCase().split(/\s+/);
  const rows = tall && names.length > 1 ? [names[0], names.slice(1).join(' ')] : [names.join(' ')];
  const pitch = min(h * (tall ? 0.115 : 0.156), w * 0.161);
  const size = 1.36 * pitch;
  const limit = w * (tall ? 0.9 : 0.85);
  c.font = font(size);
  c.textBaseline = 'alphabetic';
  c.textAlign = 'center';
  const lengths = rows.map((n) => c.measureText(n));
  const k = min(
    1.4,
    limit / max(...lengths.map((v) => max(v.width, v.actualBoundingBoxLeft + v.actualBoundingBoxRight))),
  );
  const high = rows.length === 2 ? h * 0.182 : h * 0.155;
  // The underline is printed at the same angle as the lettering.
  place(c, w * 0.5, high, -0.046, 1, () => {
    const n = lengths.length;
    for (let i = 0; i < n; i++) {
      const b = lengths[i],
        s = min(k * (i ? 1.14 : 1), limit / max(1, b.width));
      const height = b.actualBoundingBoxAscent + b.actualBoundingBoxDescent;
      const dy = min(1, (pitch * 0.874) / max(1, height));
      c.save();
      c.translate(0, (i - 0.5 * (n - 1)) * pitch);
      c.scale(s, dy);
      const x = (b.actualBoundingBoxLeft - b.actualBoundingBoxRight) * 0.5;
      const y = (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) * 0.5;
      c.lineJoin = 'round';
      c.lineWidth = 0.084 * size;
      c.strokeStyle = fire;
      c.strokeText(rows[i], x - 2.7 / s, y + size * 0.042);
      c.strokeStyle = snow;
      c.strokeText(rows[i], x, y);
      c.fillStyle = ink;
      c.fillText(rows[i], x, y);
      c.restore();
    }
  });
}
export function flag(c, x, y, k, right) {
  const red = right < 0;
  const base = red ? fire : aqua;
  const dark = red ? wine : blue;
  place(c, x, y, -right * 0.063, k, () => {
    if (right < 0) c.scale(-1, 1);
    oval(c, 30, 4, 59, 5, '#14558236', 0.079);
    line(c, 'M0-167V0M82-163V2', ink, 6);
    line(c, 'M0-166V-3M82-162V1', base, 4);
    line(c, 'M0-39V-28M82-38V-26', snow, 4.5);
    brush(c, 'M-4-151Q38-155 86-145V-89Q22-100 -4-93Z', dark, ink, 1.7);
    brush(c, 'M0-151L66-148L53-132L82-138V-96L43-93L12-102L-4-95Z', base);
    brush(c, 'M14-125L39-143L65-125L57-119L39-132L22-119ZM14-107L39-125L65-107L57-102L39-114L22-102Z', snow);
  });
}
function piste(c, w, h, tall, low) {
  const y = h * (tall ? 0.635 : 0.6);
  const k = min(w * 0.0017, h * 0.0015);
  range(c, w, h, y);
  c.save();
  c.translate(0, y);
  c.scale(w * 0.001, (h - y) * 0.0025);
  c.fillStyle = wash(c, 0, 0, 0, 397, snow, '#c9ecf4', fresh);
  brush(c, 'M-10 5Q340 63 1010-22V413H-10Z', c.fillStyle);
  brush(
    c,
    'M-10 67L220 91L360 78L39 84L276 84L86 68ZM-10 141L167 163L12 161L-10 155ZM1009 52L685 88L846 62L735 73L1003 27ZM1007 201L706 244L815 207L752 217L1008 148Z',
    '#7eb8d9',
  );
  brush(
    c,
    'M-30 165L230 180L171 186L322 219L12 178ZM1005 109L803 157L858 135L648 157L1008 87ZM362 358L810 309L754 325L1012 286L1012 322L803 328L879 319Z',
    snow,
  );
  c.restore();
  const r = random(454);
  const count = tall ? 7 : 13;
  for (let i = count - 1; i >= 0; i--) {
    const u = i / count;
    const height = (64 + 136 * (1 - u)) * (0.44 + r() * 0.69) * k;
    fir(c, w * u * 0.23, y + (0.027 + 0.062 * (1 - u)) * (h - y), height, blue, '#c5f2ef');
    fir(c, w * (1 - u * 0.26), y + (-0.039 + 0.083 * (1 - u)) * (h - y), height * 0.75, '#104378', snow);
  }
  for (let j = 0; j < 4; j++) {
    const k1 = k * (0.147 + 0.077 * j);
    flag(
      c,
      (0.5 + (j % 2 ? 1 : -1) * (0.141 + j * 0.042)) * w,
      y + h * (0.025 + 0.021 * j),
      k1,
      j % 2 ? 1 : -1,
    );
  }
  grain(c, w, h, low ? 1074 : 4708, 19);
  headline(c, w, h, tall);
}
// The arc of a powder cloud, broken at the outside edge.
export function powder(c, t, k, low) {
  c.save();
  c.scale(k, 1);
  brush(c, 'M37 5Q113-65 220-89L157-48L290-76L184-28L258-31Q122 28 14 18Z', '#bbecf7');
  brush(
    c,
    'M27 12Q69-59 164-105L108-47L241-112L165-61L212-73L143-34L299-60L177-8L248-9Q169 37 33 20Z',
    '#ffffff',
  );
  const n = low ? 29 : 77;
  const stride = 2.247;
  for (let i = 0; i < n; i++) {
    const u = (i * 0.31549 + t * (0.83 + 0.26 * sin(i))) % 1;
    const dx = 24 + u * (147 + 150 * (1 + sin(i * stride)) * 0.5);
    const dy = -144 * u * (1 - 0.25 * u) * (0.55 + 0.83 * sin(i * 4.862)) - 0.1 * dx + 14;
    const r = 2.96 * (1 - u) + 1.22 * (1 + cos(i * 9.2));
    c.fillStyle = i % 6 === 1 ? ice : '#ffffff';
    c.fillRect(dx, dy, r * 2, r);
  }
  c.restore();
}
function tracks(c, w, h, x, y, k, slant) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const a = -slant * 503;
  for (const q of [-32, 36]) {
    c.beginPath();
    c.moveTo(q, 4);
    c.bezierCurveTo(q + a * 0.13, -93, a - 136 * slant, -83, ((w * 0.5 - x) * 0.43) / k, (-h * 0.169) / k);
    c.strokeStyle = '#8bc2d9';
    c.lineWidth = 4;
    c.stroke();
    c.strokeStyle = snow;
    c.lineWidth = 2;
    c.stroke();
  }
  c.restore();
}

export function downhill(s) {
  const w = s.W,
    { h, y } = s.frame(0);
  const tall = w / h < 1.079;
  const d = min(s.sharp, Math.sqrt((s.low ? 465000 : 1670000) / (w * h)));
  const tile = paper(w, h, (c) => piste(c, w, h, tall, s.low), d);
  const k = min(w * 0.001573, h * (tall ? 0.001296 : 0.001563));
  const E = tall ? 0.145 : 0.177;
  function draw(c, t, age, count) {
    const target = count % 2 ? 1 : -1;
    const progress = ease(age * 0.784);
    const bend = sin(PI * progress);
    const turn = target * (2 * progress - 1);
    const lean = -0.682 * turn + 0.064 * sin(t * 1.8);
    const x = w * (0.5 + E * turn + 0.009 * cos(t * 1.51));
    const base = h * (tall ? 0.834 : 0.817);
    const push = 34 * k * bend;
    const shaft = k * (1.0 + 0.035 * bend);
    const Y = base - push + 4 * k * sin(t * 0.76);
    c.save();
    c.translate(0, y - h * 0.5);
    c.beginPath();
    c.rect(0, 0, w, h);
    c.clip();
    c.drawImage(tile, 0, 0, w, h);
    tracks(c, w, h, x, Y, k, lean);
    for (const j of [-1, 1]) {
      const xc = w * (0.5 + j * (tall ? 0.347 : 0.32));
      const zh = base + shaft * (j === 1 ? 5 : 11);
      flag(c, xc, zh, shaft * (tall ? 0.928 : 1.36), j);
    }
    place(c, x, base, 0, k, () => {
      oval(c, -41 * turn, 24, 139 + 23 * abs(lean), 12, '#17639759', lean * -0.089);
      oval(c, -turn * 55, 21, 114, 7, '#16589537', lean * -0.11);
      if (bend < 0.8) powder(c, t + progress, -lean * 1.27, s.low);
    });
    place(c, x, Y, 0, shaft, () => racer(c, t, lean, bend));
    c.restore();
  }
  return backedBy(draw, tile);
}
