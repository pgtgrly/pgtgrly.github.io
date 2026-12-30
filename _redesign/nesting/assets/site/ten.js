/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Ten dolls that are the name. Each came out of the one before her. Here is how they are painted, and how they hop: every
// movement is worked out from the moment it began, so a picture can be taken at any second.
import { sin, cos, PI, TAU, clip, ease, mix, max } from './paintbox.js';
import { font } from './faces.js';
import { nameRows } from './words.js';
import { outline, halves } from './dolls.js';
import { turned, SKIN } from './lathe.js';
import { wrap } from './skins.js';
import {
  GOLD,
  CREAM,
  oval,
  down,
  glow,
  stroke,
  dots,
  bloom,
  leaf,
  berry,
  band,
  beads,
  scallops,
} from './flowers.js';
import { ROSE, PALE, FLAME, LAKE, MOSS, PINE } from './mother.js';

export const LETTERS = nameRows.flatMap((row, i) => [...row].map((letter) => ({ letter, row: i })));
export const GLYPHS = [...new Set(LETTERS.map((l) => l.letter))].slice(0, 6);
// belly, its shade, scarf, scarf's shade, the flower on it
const COATS = [
  ['#12727a', '#073a45', '#f08a24', '#a8420f', FLAME],
  ['#d9531e', '#8a230c', '#146a5c', '#07352f', LAKE],
  ['#4a3a9c', '#231a56', '#e8455c', '#8f1238', ROSE],
  ['#c8264a', '#74102f', '#f3b266', '#b45a24', PALE],
  ['#2c7a3f', '#103f26', '#d94a2a', '#86180f', FLAME],
  ['#b9700e', '#6a3506', '#3d2c86', '#1d1550', LAKE],
  ['#7d2c86', '#42114c', '#f2952c', '#a34a10', FLAME],
  ['#1a6aa6', '#0a315c', '#e2465a', '#8d1435', ROSE],
  ['#c03018', '#6f1009', '#1f7f72', '#0a3d3b', LAKE],
  ['#0f6a58', '#06352f', '#c22f6a', '#6f1040', ROSE],
];
export const SMALL = { head: 0.31, belly: 0.5, seam: -0.84, foot: -1.27, slim: 0.88, chin: 0.92 };
export const pips = outline(SMALL);
const CENTRE = -0.905; // the middle of the letter, below the crown

export function letterDoll(c, i, letter = LETTERS[i]?.letter ?? '') {
  const [belly, dark, scarf, shade, flower] = COATS[i % COATS.length];
  const zones = wrap(c, 1, pips.room);
  // a small one is painted without a rest
  const paint = { head: (f) => void [...zones.head(f)], belly: (f) => void [...zones.belly(f)] };
  const h = SMALL.head;
  paint.head((c, w, high, back) => {
    c.fillStyle = down(c, 0, high, scarf, scarf, shade);
    c.fillRect(-w, 0, 2 * w, high);
    dots(c, 40, (j) => [-w + ((j * 0.618) % 1) * 2 * w, ((j + 0.5) / 40) * high], 0.018, CREAM);
    if (back) return;
    for (const s of [-1, 1]) {
      leaf(c, s * h * 0.3, h * 0.5, h * 0.36, s * 1.9, MOSS);
      bloom(c, s * h * 1.18, h * 1.5, h * 0.27, 0.3, flower, [GOLD, '#4a1410'], 6);
    }
    bloom(c, 0, h * 0.4, h * 0.32, 0.2, flower, [GOLD, '#4a1410'], 6);
    const y = h * 1.55,
      W = h * 0.76,
      H = h * 0.72;
    oval(c, 0, y, W * 1.14, H * 1.14, dark);
    oval(c, 0, y, W * 1.09, H * 1.09, GOLD);
    oval(c, 0, y, W, H, glow(c, -W * 0.2, -H * 0.2 + y, H * 1.6, '#ffdcb2', '#f5b783', '#c87446'));
    c.save();
    c.beginPath();
    c.ellipse(0, y, W, H, 0, 0, TAU);
    c.clip();
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, y - H * 1.1);
      c.bezierCurveTo(s * W * 0.1, y - H * 0.5, s * W * 0.7, y - H * 0.5, s * W * 1.1, y + H * 0.12);
      c.lineTo(s * W * 1.1, y - H * 1.1);
      c.fillStyle = '#331520';
      c.fill();
      oval(c, s * W * 0.58, y + H * 0.38, W * 0.27, H * 0.25, '#ea4a3ec0');
    }
    c.restore();
    for (const s of [-1, 1]) {
      oval(c, s * W * 0.36, y + H * 0.08, W * 0.1, H * 0.15, '#25101a');
      oval(c, s * W * 0.36 - W * 0.035, y + H * 0.02, W * 0.036, H * 0.045, '#fffaf0');
    }
    stroke(c, [-W * 0.18, y + H * 0.46, 0, y + H * 0.66, W * 0.18, y + H * 0.46], H * 0.11, '#b3182a', {
      full: 0.5,
      from: 0.4,
      to: 0.4,
    });
  });
  paint.belly((c, w, high, back) => {
    const Y = (y) => pips.down(y);
    c.fillStyle = down(c, 0, high, belly, belly, dark);
    c.fillRect(-w, 0, 2 * w, high);
    band(c, w, Y(SMALL.seam), 0.018, dark);
    band(c, w, Y(SMALL.seam) - 0.012, 0.007, GOLD);
    band(c, w, Y(SMALL.seam) + 0.012, 0.007, GOLD);
    const foot = high - 0.13;
    band(c, w, foot + 0.07, 0.16, dark);
    scallops(c, w, foot, 0.034, [GOLD, dark]);
    band(c, w, foot - 0.006, 0.014, GOLD);
    beads(c, w, foot + 0.082, 0.014, 0.075, CREAM);
    if (back) return bloom(c, 0, Y(CENTRE), 0.2, 0, flower, [GOLD, '#4a1410']);
    for (const s of [-1, 1]) {
      leaf(c, s * 0.6, Y(CENTRE) + 0.06, 0.2, s * 0.5, PINE);
      leaf(c, s * 0.62, Y(CENTRE) + 0.06, 0.18, s * 2.4, PINE);
      bloom(c, s * 0.62, Y(CENTRE), 0.12, 0.2, flower, [GOLD, '#4a1410'], 6);
      berry(c, s * 0.5, Y(CENTRE) - 0.17, 0.024, FLAME);
    }
    glyph(c, letter, 0, Y(CENTRE), 0.52, dark);
  });
}
// cream paint with a dark edge and a stroke of gold beside it
export function glyph(c, letter, x, y, high, dark) {
  c.save();
  c.translate(x, y);
  c.font = font(100);
  c.textAlign = 'center';
  const m = c.measureText(letter || 'A'),
    tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 70,
    broad = m.actualBoundingBoxLeft + m.actualBoundingBoxRight || 60,
    k = Math.min(high / tall, (high * 1.12) / broad);
  c.scale(k, k);
  const at = [
    (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2,
    (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
  ];
  c.lineJoin = 'round';
  c.strokeStyle = dark;
  c.lineWidth = 13;
  c.strokeText(letter, ...at);
  c.save();
  c.translate(3.4, 4.2);
  c.strokeText(letter, ...at);
  c.restore();
  c.strokeStyle = GOLD;
  c.lineWidth = 6.5;
  c.strokeText(letter, ...at);
  c.fillStyle = down(c, -tall / 2, tall / 2, '#fffdf4', '#fff0cf', '#ffdca2');
  c.fillText(letter, ...at);
  c.restore();
}
export function onlyLetter(c, i) {
  if (GLYPHS[i]) glyph(c, GLYPHS[i], 0.5, 0.5, 0.78, '#4a0718');
}
export const smallHalves = (n) => halves(pips, n, 0.09);
// the same doll shut, with fewer corners, for a crowd
export function person(n) {
  const all = pips.points,
    foot = all.length - 1,
    every = all
      .filter((_, i) => i === foot || (i % 2 === 0 && i < foot - 1))
      .map(([r, y, v]) => [r, y - pips.seam, v]);
  return turned([{ kind: SKIN, points: every }], n);
}

/* ---- how wood moves ---- */
// a thing that was knocked over a little rocks on its round foot and comes to rest
export const rock = (t, much = 0.2, quick = 13) => (t < 0 ? 0 : much * Math.exp(-t * 4.2) * sin(t * quick));
// a lid that was thrown up: how high, how far it has spun, how much it leans
export function lid(t, high = 0.8, hang = 0.5) {
  if (t < 0) return [0, 0, 0];
  const up = (k) => 4 * k * (1 - k);
  // it comes to rest with the painting in one piece again
  const all = 9 * hang + 9 / 4.6,
    quick = (9 * TAU * max(1, Math.round(all / TAU))) / all;
  if (t < hang) return [high * up(t / hang), quick * t, 0.25 * sin((t / hang) * PI) * sin(t * 9)];
  const b = (t - hang) / (hang * 0.42);
  const spin = quick * hang + quick * ((1 - Math.exp(-(t - hang) * 4.6)) / 4.6);
  if (b < 1) return [high * 0.1 * up(b), spin, 0.07 * (1 - b) * sin(t * 40)];
  return [0, spin, 0.035 * Math.exp(-(t - hang) * 5) * sin(t * 34)];
}
// a hop from a to b. It lands with a squash that is over soon
export function hop(t, long, a, b, high) {
  const k = clip(t / long),
    arc = 4 * high * k * (1 - k);
  const after = max(0, t - long),
    squash = t < long ? 0.1 * sin(k * PI) : -0.2 * Math.exp(-after * 15) * cos(after * 32);
  return {
    x: mix(a[0], b[0], k),
    y: mix(a[1], b[1], k) + arc,
    z: mix(a[2], b[2], k),
    size: mix(a[3] ?? 1, b[3] ?? 1, ease(k * 1.5)),
    squash,
  };
}
