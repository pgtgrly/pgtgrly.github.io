/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Each shoe stays on one pedal and each hand stays on the brake hood.
// Solve the two triangles from their moving endpoints. The near knee
// passes in front of the frame, the other goes behind it.
import { PI, sin, cos, max, atan2, hypot, place, brush, line, oval, wash } from './paintbox.js';
import {
  cutouts,
  rect,
  dot,
  label,
  chevron,
  graphic,
  night,
  navy,
  ink,
  blue,
  white,
  chalk,
  steel,
  dust,
} from './paint.js';
import { bicycle, hubX, hubY, throwLength } from './cycles.js';

const thighLength = 217,
  shinLength = 225,
  upperLength = 156,
  foreLength = 166;
const shoulderX = 195,
  shoulderY = -139;
function leg(c, k) {
  const skin =
    'M106-44C141-44 166-20 198-27Q232-35 242-12Q250 14 235 22C216 38 201 21 173 31C114 53 64 49 29 17Z';
  graphic(c, skin, k.skin, 5);
  brush(c, 'M126 12Q158 27 201 13Q231 31 242 4C245 44 221 17 177 30L108 43Z', k.tint);
  line(c, 'M177-20Q212-28 222-15', k.light, 9);
  const shorts = 'M-37 15Q-59-26-6-45C25-57 94-56 159-43L172 33C116 47 53 65-11 44Q-32 40-37 15Z';
  graphic(c, shorts, navy, 6);
  brush(c, 'M-16 4Q49 39 168 4L172 31Q119 55 20 46Q-6 37-16 4Z', night);
  brush(c, 'M-19-26Q22-55 91-45L136-37Q86-41 9-14Z', steel);
  line(c, 'M9-32Q28-50 124-42', dust, 4.1);
  brush(c, 'M135-47L160-44L171 29L146 40Z', k.coat);
  line(c, 'M133-43L142 36M157-39L167 28', k.seam, 4);
  for (let i = 0; i < 3; i++) chevron(c, 63 + 18 * i, -6, 14, 11, k.seam);
}
function calf(c, k) {
  const muscle =
    'M-18-15Q-15-40 14-27Q105-48 156-24L221-23Q247-16 240 6Q233 24 195 22L134 26C101 23 98 42 51 25Q15 15-8 21Z';
  graphic(c, muscle, k.skin, 5);
  brush(c, 'M14 11Q70 2 95-10Q129 17 194 6L150 23Q130 18 94 28C62 39 55 15 14 11Z', k.tint);
  line(c, 'M19-20Q72-39 122-24', k.light, 8);
  const sock = 'M129-30L219-24L237-12V9L222 24L121 28Z';
  graphic(c, sock, chalk, 4.7);
  brush(c, 'M128 6Q185 14 228 3L225 18L125 24Z', dust);
  brush(c, 'M132-26H146L142 23L125 25ZM155-24L163-25L160 24L150 24Z', k.coat);
  line(c, 'M205-14L175-15', white, 5);
}
function shoe(c, k) {
  const cut = 'M-55-8Q-58-32-46-40L-32-44L-21-34Q9-39 33-16Q62-13 68 4C72 23 33 18 5 18H-34Q-61 18-55-8Z';
  graphic(c, cut, k.seam, 5.7);
  brush(c, 'M-52-30L-32-39L-28-11L9 9H-41Z', k.mark);
  brush(c, 'M-53 1Q9 14 66 4Q71 23 33 18H-42Z', night);
  line(c, 'M-13-23L7-7M3-25L23-11', navy, 6.3);
  brush(c, 'M29-10Q48-16 61-2Q45-5 33-2Z', k.shade);
  dot(c, -4, -18, 6, k.coat);
  rect(c, -19, 10, 39, 10, steel);
}
function arm(c, k) {
  const upper = 'M-31-13Q-18-52 37-41Q94-28 136-24Q172-26 179 1Q182 27 149 28Q115 39 38 43Q-37 40-31-13Z';
  graphic(c, upper, k.skin, 6);
  brush(c, 'M74 4Q80 18 103 17L142 10Q160 25 177 3Q174 26 148 25Q103 38 59 40Z', k.tint);
  line(c, 'M105-19L141-15', k.light, 5);
  const sleeve = 'M-36-20Q-15-59 21-47Q63-43 98-32L110 39Q34 56 5 46C-23 38-51 21-36-20Z';
  graphic(c, sleeve, k.coat, 5.7);
  brush(c, 'M-23 2Q31 37 88 12L107 34Q46 51 4 41Z', k.shade);
  brush(c, 'M60-37L91-34L102 39L67 44Z', k.mark);
  line(c, 'M53-37L62 43M84-32L94 38', k.seam, 5.6);
  line(c, 'M-15-23Q15-48 47-31', white, 5.2);
  dot(c, 23, 0, 21, night);
  brush(c, 'M4-2L24-13H39L14 13H11L18 1Z', k.seam);
}
function forearm(c, k) {
  const skin = 'M-8-24Q-46 3-1 26Q30 27 59 24C128 14 151 23 172 16L177-17C158-21 141-7 112-16Q54-49-8-24Z';
  graphic(c, skin, k.skin, 5);
  brush(c, 'M-12 11C22 19 77-7 122 3L174 8L173 14Q163 22 122 15L13 24Z', k.tint);
  line(c, 'M25-25Q49-34 83-21', k.light, 6.3);
  graphic(c, 'M124-19L148-18L149 22L123 21Z', night, 4);
  line(c, 'M136-17L134 5', k.seam, 5);
}
function hand(c, k) {
  const hand = 'M-32-19Q-14-39 2-28Q37-35 33-12Q31-4 22 1L17 27L4 31Q-19 22-33 13Z';
  graphic(c, hand, navy, 5.6);
  brush(c, 'M-27-15Q-9-34 18-26L30-16Q10-17-2-8Q-6 13-28 10Z', k.coat);
  line(c, 'M-18-5L10-16', chalk, 6);
  line(c, 'M4-7L17-2M1 0L14 5M-5 7L10 13', k.skin, 5);
}
function eye(c, k) {
  // A wraparound lens and the open vents make a low profile in the wind.
  const visor = 'M5-20Q42-20 63-8Q60 5 40 21Q22 16 14 3L-18-18Z';
  graphic(c, visor, wash(c, 13, -19, 62, 14, k.visor, white, k.visor, blue), 4.3);
  line(c, 'M-17-20Q4-26 58-13', night, 7);
  line(c, 'M34-11L23 6M49-9L43 10', white, 3.9);
}
function portrait(c, k) {
  const skin = 'M-62 17L-41-38Q-20-71 35-39L52-21Q46 2 57 15L66 27L49 29L42 45Q40 60 20 63L-13 47L-60 34Z';
  graphic(c, skin, k.skin, 5);
  brush(c, 'M-57 20L-49-22Q-29-31 0 4Q19 44 27 47L43 41Q34 70 10 52Z', k.tint);
  line(c, 'M30 34L44 40', night, 3.4);
  line(c, 'M45 18L53 24M22 19L10 17', k.light, 5.6);
  if (k.bib === 34) {
    const braid = 'M-62-25C-106-32-102-6-148-18Q-189-34-211-12Q-170-26-153 1Q-94 18-64-11Z';
    graphic(c, braid, k.hair, 5);
    line(c, 'M-173-13Q-119 14-74-20', steel, 4);
  }
  graphic(c, 'M-74 2Q-81-24-100-34Q-60-42-35-32L-17-1L-14 24Q-25 19-30 7L-42 27Q-68 19-74 2Z', k.hair, 5);
  const strap = 'M-41-31L-8 24L26 58L-27 30L-64-22Z';
  brush(c, strap, navy);
  oval(c, -16, 0, 18, 25, k.skin, -0.3, night, 4);
  line(c, 'M-24-3Q-14-19-7 3L-14 11', k.tint, 4.9);
  eye(c, k);
  const lid = 'M-112-42Q-74-93-18-89Q41-90 68-42Q78-24 58-19Q21-20-11-22L-43-5Q-87-5-112-42Z';
  graphic(c, lid, k.helmet, 6.4);
  brush(c, 'M-105-42Q-63-47-22-22L-38-9Q-79-9-105-42Z', k.shade);
  brush(c, 'M-94-47Q-62-75-24-79Q1-82 24-68Q-28-78-59-47Z', white);
  for (const [x, y, w] of [
    [-76, -52, 21],
    [-45, -64, 22],
    [-9, -64, 22],
    [25, -53, 17],
  ]) {
    place(c, x, y, 0.38, 1, () => {
      brush(c, `M${-w} 0Q0-17 ${w} 3Q0 16 ${-w} 0Z`, night);
      line(c, `M${7 - w} 4Q0 11 ${w - 4} 4`, k.mark, 2.3);
    });
  }
  graphic(c, 'M-71-32L-34-37Q8-48 60-26L-10-25L-41-11Z', navy, 3.3);
  line(c, 'M-32-23L13-29', white, 4.1);
}
function torso(c, k) {
  const bib = 'M-46-27Q-36-81 57-143C145-202 202-212 250-180L262-132Q250-100 173-65Q75-26 33 9L-25 14Z';
  graphic(c, bib, k.coat, 6.3);
  brush(c, 'M95-89Q202-143 224-180L254-162Q256-111 180-75L44-9Z', k.shade);
  line(c, 'M-36-32Q-19-85 83-147Q147-187 213-186', k.seam, 10.3);
  line(c, 'M26-57Q96-132 171-152M58-57Q132-106 174-116', k.mark, 11);
  brush(c, 'M-39 18L-48-30L25-117L61-54L103-41L25 15L-24 37Z', navy);
  line(c, 'M-16-66L17-87Q28-66 47-52', blue, 8);
  graphic(c, 'M183-161Q210-182 252-192L278-154L236-117Z', k.tint, 5);
  place(c, 72, -113, -0.567, 1, () => {
    graphic(c, 'M-49-32H47L50 35H-52Z', white, 4.2);
    rect(c, -45, -27, 84, 11, k.mark);
    label(c, k.bib, -3, 24, 58, ink, 81);
    for (const x of [-39, 37]) dot(c, x, -22, 3, night);
  });
  place(c, 287, -167, -0.056, 1, () => portrait(c, k));
}
// Circle intersection, choosing the front branch for the knee and the
// rear branch for the elbow. A fully straight limb never produces NaN.
function joint(ax, ay, bx, by, ra, rb, side, out) {
  const x = bx - ax,
    y = by - ay,
    length = max(1, hypot(x, y));
  const along = (ra * ra - rb * rb + length * length) / (2 * length);
  const rise = side * Math.sqrt(max(0, ra * ra - along * along));
  out[0] = ax + (along * x + rise * y) / length;
  out[1] = ay + (along * y - rise * x) / length;
}
export function runner(stock, k, parts, grade) {
  // Frame at the top, rider and shoes below, then each pair of limbs.
  const part = cutouts(stock, 625, 1175, grade);
  const bike = bicycle(part, k, parts);
  function piece(left, top, w, h, x, y, paint, back = false) {
    return part(left, top, w, h, x, y, (c) => {
      paint(c, k);
      if (back) {
        c.globalCompositeOperation = 'source-atop';
        rect(c, -x, -y, w, h, '#1a124677');
      }
    });
  }
  const body = piece(0, 439, 445, 340, 74, 280, torso);
  const glove = piece(455, 625, 90, 83, 44, 42, hand);
  const leaner = piece(333, 1025, 251, 123, 54, 59, arm);
  const wrist = piece(0, 1081, 224, 94, 42, 48, forearm);
  const legs = Array.from({ length: 2 }, (_, i) => [
    piece(0, 789 + i * 146, 323, 136, 61, 64, leg, i === 0),
    piece(333, 789 + i * 118, 286, 108, 35, 59, calf, i === 0),
    piece(455, 439 + i * 93, 146, 83, 68, 52, shoe, i === 0),
  ]);
  const point = [0, 0];
  return (c, phase, boost = 0) => {
    const sway = cos(phase * 2);
    const hip = -137 + 5 * cos(phase) + 38 * boost;
    const saddle = -334 + 4 * sway - 21 * boost;
    const pitch = 0.007 * sway + 0.091 * boost;
    const sx = hip + shoulderX * cos(pitch) - shoulderY * sin(pitch);
    const sy = saddle + shoulderX * sin(pitch) + shoulderY * cos(pitch);
    // Shadow and far leg, followed by the frame and near side.
    oval(c, 0, 170, 392, 19, '#160e3745', -0.007);
    for (let i = 0; i < 2; i++) {
      const p = phase + (1 - i) * PI;
      const [trunk, calf, foot] = legs[i];
      const x = hubX + throwLength * cos(p),
        y = hubY + throwLength * sin(p);
      const a = 0.153 + 0.183 * cos(p - 0.2);
      const ankleX = x - 38 * cos(a) + 26 * sin(a),
        ankleY = y - 38 * sin(a) - 26 * cos(a);
      joint(hip, saddle, ankleX, ankleY, thighLength, shinLength, 1, point);
      const [kx, ky] = point;
      trunk(c, hip, saddle, atan2(ky - saddle, kx - hip));
      calf(c, kx, ky, atan2(ankleY - ky, ankleX - kx));
      foot(c, x, y, a);
      if (i === 0) {
        bike(c, phase);
        body(c, hip, saddle, pitch);
      }
    }
    const gripX = 244,
      gripY = -273;
    joint(sx, sy, gripX, gripY, upperLength, foreLength, -1, point);
    const [ex, ey] = point;
    wrist(c, ex, ey, atan2(gripY - ey, gripX - ex));
    leaner(c, sx, sy, atan2(ey - sy, ex - sx));
    glove(c, gripX, gripY, 0.27);
  };
}
