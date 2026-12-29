/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Curly maple top, six nylon strings and a rosewood bridge. The scale is
// 1440 units long. A fret halves what remains of a string every octave.
import words from './words.js';
import {
  sin,
  cos,
  min,
  max,
  PI,
  TAU,
  ease,
  mix,
  place,
  oval,
  line,
  brush,
  wash,
  bloom,
  random,
} from './paintbox.js';
import {
  wood,
  ray,
  reed,
  fill,
  highlight,
  metal,
  pearl,
  black,
  bright,
  bark,
  ink,
  wine,
  ebony,
  gold,
  flax,
  milk,
} from './tonewood.js';
import { scallop, rosette, tendril, motif } from './marquetry.js';

const bridgeX = 199,
  nutX = bridgeX - 1440;
const top =
  'M-534 0C-534-248-369-402-162-318C-75-279-46-275 51-321C261-436 521-373 543-67Q554 0 543 67C521 373 261 436 51 321C-46 275-75 279-162 318C-369 402-534 248-534 0Z';
function ribs(c, p) {
  // A narrow glimpse of the matching sides immediately below the binding.
  c.save();
  c.translate(9, 48);
  for (let i = 0; i < 6; i++) line(c, p, '#14091523', 74 - i * 9);
  c.translate(-1, -2);
  brush(
    c,
    p,
    wash(c, -527, 0, 547, 0, '#1f1215', '#8c411c', '#381616', '#190e10', '#48191c', '#ae5127', '#34151a'),
    ink,
    23,
  );
  line(c, p, metal(c, -505, 33, 1005, 0), 4.3);
  c.translate(-2, -8);
  line(c, p, wine, 6);
  c.translate(-6, -28);
  line(c, p, '#321112', 18);
  c.restore();
}
function arch(c, p) {
  wood(c, p, -559, -390, 1118, 780, 'maple', 0.92, true);
  c.save();
  c.clip(p);
  // Shade the perimeter before bringing the polish back along the grain.
  c.translate(13, 26);
  c.scale(1.32, 0.87);
  reed(c, 0, 0, 568, bloom(c, 0, 0, 557, '#fff4c048', '#ffd38042', '#c569232d', '#6c1c187d', '#521917e3'));
  c.restore();
  c.save();
  c.clip(p);
  // Match the rays across the centre seam.
  const r = random(140);
  c.beginPath();
  for (let j = 0; j < 282; j++) {
    const y = r() * 770 - 385;
    const x = r() * 1121 - 561;
    c.moveTo(x, y);
    c.lineTo(x + 107 * r(), y + r() * 0.4);
  }
  c.lineWidth = 1.1;
  c.strokeStyle = '#4513193d';
  c.stroke();
  line(c, 'M-532 .5H544', '#4a241a61', 2.4);
  c.restore();
  scallop(c, p);
  line(c, 'M-528-22C-516-248-364-385-164-311Q-61-257 66-322C204-391 415-398 509-177', '#ffefb9be', 3);
  place(c, -75, 0, 0, 1, () => rosette(c));
}
function fingerboard(c) {
  const finger = 'M-1284-58L-195-76L-178-69Q-201 0-178 69L-195 76L-1284 58Z';
  place(c, 0, 12, 0, 1, () => brush(c, finger, '#4e190fc0'));
  wood(c, finger, -1288, -79, 1118, 158, 'ebony', 0.25);
  line(c, finger, ebony, 7);
  line(c, finger, '#a36633', 2.2);
  for (let j = 1; j <= 20; j++) {
    const x = bridgeX - 1440 * 2 ** (-j / 12);
    const half = 57 + (19 * (x - nutX)) / (bridgeX - nutX);
    const w = j === 20 ? 5 : 7;
    fill(c, x - 2, -half, w + 3, 2 * half, ink);
    fill(c, x, -half, w, 2 * half, bright(c, x, -half, w, 3));
    fill(c, x + 2, -half, 2, half * 1.8, '#fcfacce0');
    if ([5, 7, 9, 12, 15, 17, 19].includes(j)) {
      const y0 = j === 12 ? [30, -30] : [0],
        u = x - 0.54 * 1440 * (2 ** (-(j - 1) / 12) - 2 ** (-j / 12));
      for (const y of y0)
        place(c, u, y, 0, j > 17 ? 0.71 : 1, () => {
          brush(c, 'M-9 0Q-3-3 0-15Q4-5 10 0Q2 3 0 14Q-3 3-9 0Z', pearl(c, -6, -6, 14, 17), ebony, 1.8);
        });
    }
  }
  fill(c, nutX - 6, -60, 16, 120, pearl(c, nutX - 6, 0, 16, 0));
}
function bridge(c) {
  const foot = 'M162-143L233-133L252-83V83L233 133L162 143L177 73V-73Z';
  place(c, 4, 6, 0, 1, () => brush(c, foot, '#65311595', wine, 3));
  wood(c, foot, 153, -168, 103, 336, 'rose', 0.47);
  line(c, foot, ebony, 6);
  line(c, 'M164-138L230-129L251-75V81L228 131M171 122L184 75V-73M234-127L225-96', flax, 2.3);
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(1, sign);
    brush(c, 'M184 131L193 96L225 116Z', pearl(c, 178, 109, 45, 27), ink, 3.2);
    reed(c, 202, 114, 6, ebony);
    line(c, 'M183 102L208 108L223 95', gold, 3);
    c.restore();
  }
  fill(c, 174, -88, 79, 176, ebony);
  fill(c, 178, -83, 71, 166, black(c, 177, 0, 70, 0));
  fill(c, 219, -77, 29, 154, pearl(c, 221, 0, 25, 163));
  fill(c, 223, -75, 21, 150, black(c, 224, 0, 22, 0));
  fill(c, 199, -75, 16, 150, wine);
  const saddle = 'M192-74H206L202 74H188Z';
  brush(c, saddle, pearl(c, 192, 0, 10, 0), ebony, 2);
  for (let i = 0; i < 6; i++) {
    const y = (i - 2.5) * 25.4;
    oval(c, 225, y, 9, 9, '#080a0f', 0, '#c98e4a', 2);
    line(c, `M196 ${y}L250 ${y}q-4-13-16-2q-13 9 17 8`, i < 3 ? '#f7d49d' : milk, i < 3 ? 3.2 : 2.3);
  }
}
function signature(c) {
  // Deliberately cut the lettering into bare wood. A small lip of light
  // around the inlay keeps serifs crisp on the smallest soundboard.
  const name = (words.name || '').trim();
  c.save();
  c.font = '400 154px Oranienbaum,Georgia,serif';
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  if ('letterSpacing' in c) c.letterSpacing = '0.57px';
  const m = c.measureText(name),
    a = m.actualBoundingBoxAscent,
    b = m.actualBoundingBoxDescent;
  const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const k = min(1.32, 705 / max(1, w));
  const q = min(k, 122 / max(1, a + b));
  c.translate(47 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) * k * 0.5, 217 + (a - b) * q * 0.5);
  c.scale(k, q);
  c.lineWidth = 8;
  c.strokeStyle = '#ffedb487';
  c.strokeText(name, 0, 3);
  c.lineWidth = 3.4;
  c.strokeStyle = '#70341c';
  c.strokeText(name, 0, 1.3);
  c.fillStyle = bark;
  c.fillText(name, 0, 1.3);
  c.strokeStyle = '#3c1810';
  c.lineWidth = 2.4;
  c.strokeText(name, 0, 0);
  c.fillStyle = wash(c, 14, -a, 0, b, '#120b14', '#240f0d', '#160e12', '#4d2417', '#27120e');
  c.fillText(name, 0, 0);
  c.restore();
  place(c, 191, 333, 0, 0.5, () => motif(c, 0, 0));
  place(c, -321, 199, -1.41, 0.51, () => tendril(c));
  place(c, 424, 186, -0.679, 0.48, () => tendril(c));
}
function filigree(c) {
  const path =
    'M-127-182Q36-226 108-138Q130-123 144-148Q178-197 249-179Q331-169 350-258Q287-193 221-241Q150-289 88-215Q41-161-62-195Z';
  wood(c, path, -127, -249, 485, 131, 'nut', 0.32);
  line(c, path, '#783019', 2);
  line(c, 'M-115-187Q40-226 108-147Q133-139 145-154Q179-204 242-186Q326-174 345-247', milk, 2.3);
  line(c, 'M74-204C143-289 250-210 176-194Q124-190 175-225', milk, 3.2);
  line(c, 'M93-213Q71-180 9-161M192-246Q252-190 286-229', wine, 5);
  place(c, 255, -202, -0.16, 0.79, () => tendril(c));
}
function soundbox(c) {
  const p = new Path2D(top);
  ribs(c, p);
  arch(c, p);
  filigree(c);
  signature(c);
  c.save();
  c.clip(p);
  ray(c, -300, -88, 196, 768, 0.398, 0.8);
  ray(c, -403, -113, 31, 821, 0.398, 1);
  ray(c, 373, -112, 227, 705, 0.398, 0.53);
  ray(c, 476, -96, 50, 701, 0.398, 0.6);
  c.restore();
  fingerboard(c);
  bridge(c);
}
function pick(c) {
  const mask = 'M-42-49Q-8-81 36-56Q77-28 15 60Q4 77-9 60Q-71-14-42-49Z';
  wood(c, mask, -53, -73, 111, 147, 'teal', 0.45);
  line(c, mask, ebony, 6);
  line(c, mask, flax, 2.5);
  brush(
    c,
    'M-34-35Q-8-56 31-36Q47-21 20 5Q-9 23-32-1Z',
    wash(c, -27, -45, 28, -7, '#4f8d7f', '#17423c', '#163a38'),
    ebony,
    3,
  );
  line(c, 'M-35-12Q-29-36-14-37Q6-43 24-30', pearl(c, -25, -34, 48, 28), 3.8);
  brush(c, 'M-9-17L2-41L12-18L2-2Z', pearl(c, -7, -39, 18, 38), ebony, 1.2);
  line(c, 'M-21 24Q-8 47 0 52', flax, 2.4);
}
// These six intervals match the rake in the score, in open E minor.
// Keep the frequencies low enough to see each string's motion. Its
// first three spatial harmonics are fixed between the nut and saddle.
const intervals = [1, 2 ** (7 / 12), 2, 2 ** (15 / 12), 2 ** (19 / 12), 4];
const nodes = Array.from({ length: 36 }, (_, i) => {
  const u = (i + 1) / 37;
  return {
    x: mix(nutX, bridgeX, u),
    spread: mix(17.2, 25.4, u),
    fundamental: sin(PI * u),
    second: sin(TAU * u),
    third: sin(PI * u * 3),
  };
});
const heights = new Float32Array(nodes.length);
function wire(c, y, live, offset) {
  c.beginPath();
  c.moveTo(nutX, 17.2 * y + offset);
  if (live) for (let j = 0; j < nodes.length; j++) c.lineTo(nodes[j].x, heights[j] + offset);
  c.lineTo(bridgeX, 25.4 * y + offset);
}
function chord(c, index, life, t, cool) {
  const bass = index < 3;
  const Y = index - 2.5;
  const live = life >= 0 && life < 2.34 && !cool;
  const size = 4.67 - index * 0.433;
  const range = live ? (21 - index * 1.47) * Math.exp(-1.9 * life) : 0;
  const ink = bass ? flax : milk;
  if (live) {
    const time = life * 16.45 * intervals[index];
    const a = range * sin(time);
    const b = -0.75 * range * sin(time * 2) * Math.exp(-0.81 * life);
    const d = 0.28 * range * sin(time * 3) * Math.exp(-1.73 * life);
    for (let j = 0; j < nodes.length; j++) {
      const v = nodes[j];
      heights[j] = Y * v.spread + a * v.fundamental + b * v.second + d * v.third;
    }
  }
  wire(c, Y, live, 7);
  c.strokeStyle = '#1d0c0960';
  c.lineWidth = size + 1;
  c.stroke();
  wire(c, Y, live, 0);
  c.lineWidth = size + 1.4;
  c.strokeStyle = '#35261b';
  c.stroke();
  c.lineWidth = size;
  c.strokeStyle = bass ? '#a1794f' : '#e2c497';
  c.stroke();
  c.lineWidth = size * 0.54;
  c.strokeStyle = ink;
  c.stroke();
  if (live) {
    const x = -104 + 24 * sin(t);
    haloString(c, x, Y * 24, 0.4 * range);
  }
}
function haloString(c, x, y, r) {
  if (r < 0.15) return;
  highlight(c, x, y, 7 * r, '#fffad660');
  oval(c, x, y, r, 1.67, milk);
}
export function strings(stock) {
  const plate = stock(1913, 878, soundbox, 1299, 419);
  const plectrum = stock(145, 164, pick);
  const ringing = new Float64Array(6).fill(-100);
  let last = 0,
    from = -1,
    swing = -1;
  return (c, t, age, count, still) => {
    plate(c);
    const on = count % 2 === 1;
    const u = age < 0 || still ? 1 : ease(age / 0.54);
    if (last !== count) {
      from = swing;
      last = count;
    }
    swing = mix(from, on ? 1 : -1, u);
    for (let j = 0; j < 6; j++) {
      const wait = 0.166 + (on ? j : 5 - j) * 0.039;
      if (age >= wait && !still) ringing[j] = t - (age - wait);
      chord(c, j, t - ringing[j], t, still);
    }
    const dip = 1 - swing * swing;
    const y = swing * 144 + 3.6 * cos(t * 0.84);
    const x = 2 + dip * 26 + sin(t * 1.03) * 8;
    const a = -0.74 + 0.61 * swing - 0.37 * dip;
    oval(c, x + 8, y + 7, 46, 39, '#39122245', a);
    plectrum(c, x, y, a, 0.81);
  };
}
