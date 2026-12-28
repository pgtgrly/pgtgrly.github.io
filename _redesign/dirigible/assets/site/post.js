/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Pneumatic letters lift away while the courier tests a wing on the handle.
import { line, brush, place, oval, wash, cos, sin, ease, clip, TAU } from './paintbox.js';
import {
  red,
  navy,
  shade,
  brass,
  smoke,
  gilt,
  ivory,
  box,
  mount,
  rod,
  stud,
  porthole,
  metal,
  wheel,
  swallow,
  flare,
} from './foundry.js';

function barrel(c) {
  // The copper airway, just visible through the rack.
  for (const d of [-1, 1]) {
    const elbow =
      'M' + d * 71 + ' 186Q' + d * 247 + ' 245 ' + d * 279 + ' 122Q' + d * 332 + ' -54 ' + d * 245 + ' -194';
    line(c, elbow, navy, 96);
    line(c, elbow, shade, 88);
    line(c, elbow, brass, 65);
    line(c, elbow, gilt, 31);
    line(c, elbow, '#fff5cd', 16);
    for (let j = 0; j < 5; j++) {
      const a = d * (-0.56 + 0.31 * j);
      place(c, d * (286 - 10 * (j - 2) ** 2), -149 + 67 * j, a, 1, () => {
        box(c, -54, -14, 108, 28, metal(c, -14, 29, true), navy, 5, 3);
        stud(c, -35, -4, 4);
        stud(c, 34, -4, 4);
      });
    }
    rod(c, d * 239, 214, d * 227, 292, 29, true);
    rod(c, d * 195, 298, d * 265, 298, 24);
    box(c, d * 168 - 33, -228, 67, 432, metal(c, -228, 432, true), navy, 24, 6);
    rod(c, d * 167, -204, d * 167, 116, 21);
  }
  const chimney = 'M-217 167L-217 -252Q-11 -294 217 -252V167Z';
  brush(
    c,
    chimney,
    wash(c, -217, 0, 217, 0, '#192d47ba', '#5a949fb4', '#aceaed8f', '#225570bf', '#18334fc7'),
    navy,
    6,
  );
  line(c, 'M-142 79V-210M-127 -159V-209M177 -49V-175', '#e4fff88e', 7);
  for (const y of [-248, 90]) {
    box(c, -243, y - 24, 486, 48, metal(c, y - 24, 48), navy, 13, 5);
    for (let k = -5; k <= 5; k++) stud(c, k * 41, y + 9, 6);
  }
  // The upper slit takes the previous packet as a fresh one rises.
  box(c, -201, -263, 402, 15, shade, navy, 6, 3);
  box(c, -189, -259, 378, 7, navy, '', 3);
  line(c, 'M-172 -266H172', ivory, 3);
  // A red enamel base with a letter slot.
  box(c, -322, 120, 644, 149, wash(c, 0, 120, 0, 269, '#e15b37', red, '#8c2c20'), navy, 23, 6);
  box(c, -275, 138, 550, 91, metal(c, 139, 90, true), navy, 14, 4);
  box(c, -251, 157, 502, 52, wash(c, 0, 155, 0, 208, '#151d2c', navy, shade), navy, 11, 4);
  rod(c, -330, 247, 330, 247, 16);
  for (const d of [-1, 1]) {
    porthole(c, d * 280, 172, 31, true);
    rod(c, d * 294, 142, d * 356, 92, 35, true);
    box(c, d * 273 - 31, -177, 62, 47, metal(c, -177, 47, true), navy, 9);
  }
}
function envelope(c) {
  box(c, -194, -117, 388, 235, wash(c, -164, -115, 148, 107, '#fff5ce', '#f9dfab', '#f3c28c'), navy, 8, 5);
  c.save();
  c.clip(new Path2D('M-190 -113H190V114H-190Z'));
  c.setLineDash([34, 26]);
  line(c, 'M-193 -112H186V111H-186V-115', red, 17);
  c.lineDashOffset = 30;
  c.setLineDash([20, 40]);
  line(c, 'M-193 -112H186V111H-186V-115', '#357285', 17);
  c.restore();
  brush(c, 'M-180 102L-18 -22Q0 -37 25 -23L181 102Z', '#f5d2a0', shade, 2.4);
  brush(c, 'M-182 -103L-24 52Q-1 71 26 55L185 -103Z', '#9e532b75');
  brush(c, 'M-182 -102L-17 22Q0 36 18 23L182 -102Z', wash(c, 0, -95, 0, 28, '#fff7d1', '#ffe2a6'), shade, 3);
  line(c, 'M-157 -96L-20 13M22 11L165 -97', ivory, 5);
  oval(c, 0, 22, 48, 47, wash(c, 0, -27, 7, 66, '#ed5e46', red, '#862520'), -0.1, shade, 4);
  oval(c, 0, 22, 39, 39, null, 0, '#8d261d', 3.5);
  oval(c, 0, 24, 36, 36, null, 0, '#ef7451', 2.5);
  swallow(c, 6, 22, -0.36, 0.79, 0.53, ivory);
  line(c, 'M-151 87H-103M141 86H95', gilt, 2);
}
function courier(c) {
  // A crop of white plumage, wrapped at the base by a red scarf.
  const feather = wash(c, -88, -88, 53, 79, '#e6faf2', '#8fb7c5', '#6c90a8', navy);
  brush(c, 'M-140 98L-198 131L-170 132L-180 152L-101 137Z', smoke, navy, 4);
  brush(
    c,
    'M-149 128Q-56 40 -67 -23C-76 -119 67 -134 74 -47Q76 2 68 38C125 128 25 162 -49 139Z',
    feather,
    navy,
    5,
  );
  brush(c, 'M34 -45Q76 -8 67 29Q111 127 17 127Q49 70 -6 25Z', ivory);
  for (let i = 0; i < 3; i++) line(c, 'M' + (-41 + i * 15) + ' 1q6 15 17 5', '#297376', 5);
  brush(c, 'M-62 11Q16 37 74 9L85 40Q21 70 -75 41Z', red, navy, 4);
  line(c, 'M-62 33Q7 58 71 35', gilt, 5);
  brush(c, 'M-66 24L-153 -3L-127 25L-175 31L-125 54Q-110 64 -66 38Z', red, navy, 4);
  brush(c, 'M56 -41L126 -22L59 -4Q46 -24 56 -41Z', gilt, navy, 4);
  line(c, 'M65 -20H113', shade, 3);
  oval(c, 62, -33, 6, 4, shade);
  oval(c, 26, -44, 20, 21, ivory, 0, navy, 3);
  oval(c, 34, -44, 11, 14, navy);
  oval(c, 34, -51, 3.7, 3.7, ivory);
  // Postman's cap, tipped against the wind.
  brush(
    c,
    'M-67 -33L-98 -64Q-105 -82 -72 -96L13 -130Q61 -131 52 -85L-1 -66Z',
    wash(c, -29, -121, 2, -61, '#7baab7', '#286883', '#193145'),
    navy,
    5,
  );
  brush(c, 'M-75 -58L47 -102L107 -97Q116 -75 54 -78L-66 -37Z', navy, navy, 4);
  line(c, 'M-64 -47L42 -88', gilt, 4);
  oval(c, -16, -84, 16, 15, metal(c, -99, 30), 0, navy, 3);
  brush(c, 'M-27 -87h21l-9 10Z', navy);
}
function wing(c) {
  brush(
    c,
    'M21 -8Q-3 -36 -40 -25Q-111 -6 -140 55L-114 51L-121 67L-94 63L-100 76Q38 69 21 -8Z',
    wash(c, -19, -32, 0, 63, '#efedd6', '#89a6b7', '#477089'),
    navy,
    4,
  );
  line(c, 'M-105 49Q-59 23 -30 15M-85 60Q-37 42 -7 18', navy, 3);
  line(c, 'M-72 9Q-84 20 -58 56M-87 16Q-92 35 -73 56', navy, 6);
  brush(c, 'M-37 -8Q-47 14 -60 15Q-37 13 -37 -8Z', ivory);
}
const slot = new Path2D('M-244 -258H273V181H-244Z');
// Three packets lift in succession and peel away toward their routes.
function delivery(c, mail, age, still, open, t) {
  for (let i = 0; i < 3; i++) {
    const d = i - 1;
    const u = still ? open * 0.52 : clip((age - 0.47 - i * 0.176) / 1.46);
    if (u <= 0 || u >= 1) continue;
    const sway = sin(u * Math.PI);
    const x = 58 * d + u * d * 332 + 20 * sin(2.81 * t + i);
    const y = -261 - 154 * u + 25 * Math.abs(d) * sway;
    c.save();
    c.globalAlpha *= ease(u / 0.18) * (1 - ease((u - 0.61) / 0.39));
    place(c, x, y, d * (0.18 + 0.28 * u) + 0.045 * sin(3 * t), 0.24 - 0.107 * u, () => {
      line(c, 'M-119 89V214M14 106V254M113 72V165', gilt, 16);
      line(c, 'M-119 89V202M14 106V211M113 72V145', ivory, 9);
      mail(c);
    });
    c.restore();
  }
}
export function post() {
  const boxwork = mount(805, 659, barrel, 1.04);
  const mail = mount(407, 251, envelope, 1.44);
  const bird = mount(420, 339, courier, 1.16);
  const sweep = mount(316, 176, wing, 1.12);
  let start = -99,
    count = 0;
  return {
    send(s) {
      start = s.t;
      count++;
    },
    draw({ c, t, calm }) {
      const age = t - start;
      const open = count % 2;
      const k = calm ? open : ease(age / 0.185) * (1 - ease((age - 0.97) / 0.51));
      const spin = calm ? k : clip(age / 1.4);
      boxwork(c);
      const chain = 'M-275 -177V-311Q-275 -333 -248 -333L0 -304Q295 -333 288 -178';
      line(c, chain, navy, 7);
      line(c, chain, gilt, 3);
      for (const d of [-1, 1]) {
        wheel(c, d * 273, -160, 48, d * (t * 0.26 + spin * TAU * 2));
        wheel(c, d * 285, -85, 29, -d * (t * 0.445 + spin * TAU * 3.25));
        wheel(c, d * 351, 88, 68, d * (t * 0.18 + spin * TAU));
        flare(c, d * 280, 172, 45 + 45 * k);
      }
      // Two pieces of mail follow the slot, one replacing the other.
      delivery(c, mail, age, calm, open, t);
      const lift = calm ? 0 : ease(age / 0.9);
      if (lift < 1) {
        c.save();
        c.clip(slot);
        place(
          c,
          33 * (1 - lift),
          44 - lift * 417 + 7 * sin(t * 1.3) - 75 * (calm ? open : 0),
          -0.074 * (1 - lift) + (calm ? 0.21 * open : 0),
          1.09 - lift * 0.188,
          () => mail(c),
        );
        c.restore();
      }
      if (lift > 0.1 && !calm) {
        const next = ease((age - 0.215) / 1.1);
        c.save();
        c.clip(slot);
        place(c, 33, 44 + 7 * sin(t * 1.3) + (1 - next) * 222, -0.074 + 0.178 * (1 - next), 1.09, () =>
          mail(c),
        );
        c.restore();
      }
      // Trip cord and lever.
      const knobX = -194 - 13 * k,
        knobY = 172 - 31 * k;
      rod(c, -245, 22, knobX, knobY, 17);
      rod(c, -348, 181, knobX, knobY, 17, true);
      oval(c, knobX, knobY, 17, 16, red, 0, navy, 3);
      oval(c, knobX - 4, knobY - 6, 6, 4, ivory, -0.27);
      const y = -18 - 36 * k + 4 * cos(1.57 * t);
      for (const x of [-317, -258]) {
        rod(c, x, y + 112, x - 15, 131, 12);
        rod(c, x - 21, 138, x + 8, 138, 12);
      }
      place(c, -290, y, 0.05 - 0.19 * k, 1.02, () => {
        bird(c);
        place(c, -25, 62, 0.26 + sin(t * 2.1) * 0.042 + k * 1.39, 1, () => sweep(c));
      });
      if (k > 0.1) {
        for (let i = 0; i < 5; i++) {
          const a = -0.75 - i * 0.38;
          flare(c, 64 + 305 * cos(a), -61 + 190 * sin(a), k * (23 + i * 2));
        }
      }
    },
  };
}
