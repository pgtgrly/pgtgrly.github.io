/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The telescope catches the light of a passing meteor. At the foot of its dome the last service has just arrived.
import { random, paper, place, brush, line, oval, sin, PI, wash, bloom, ease, clip } from './paintbox.js';
import { fine, circle, bolt, pen, box, polygon, badge, navy, ivory, red, gold, black } from './press.js';

const FROST = '#a2e2e2',
  COBALT = '#29315c',
  STEEL = '#5666a0';
function rock(c) {
  const r = random(451);
  const shape = new Path2D(
    'M-514 484L-413 383L-376 299L-342 302L-303 224L-278 223L-252 159L-220 171L-198 117L122 93L237 157L267 154L312 193L338 184L374 245L388 232L427 301L466 279L510 389L631 486L787 904L-809 906Z',
  );
  brush(c, shape, wash(c, 0, 150, 0, 580, '#242951', '#11152d', '#11234b'));
  c.save();
  c.clip(shape);
  polygon(
    c,
    '#354678',
    [-603, 497, -231, 106, -197, 195, -236, 303, -220, 299, -277, 348, -296, 439, -321, 384, -474, 540],
  );
  polygon(
    c,
    STEEL,
    [
      -327, 369, -206, 272, -252, 298, -223, 228, -193, 135, -174, 185, -208, 205, -158, 166, -206, 368, -238,
      303, -267, 391, -276, 320,
    ],
  );
  polygon(c, COBALT, [212, 127, 383, 212, 460, 457, 322, 350, 291, 269]);
  polygon(
    c,
    '#4b6097',
    [209, 115, 319, 166, 342, 215, 369, 214, 425, 326, 381, 284, 359, 310, 326, 249, 304, 260],
  );
  polygon(
    c,
    '#87bada',
    [-373, 313, -230, 119, -102, 89, -198, 166, -250, 225, -262, 205, -315, 314, -325, 266],
  );
  for (let i = 0; i < 134; i++) {
    const x = (r() - 0.5) * 880,
      y = 154 + r() * 321;
    const a = x < 0 ? -1 : 1;
    polygon(c, r() < 0.68 ? '#7095cf4d' : '#02073757', [
      x,
      y,
      x - 14 * a,
      y + r() * 42,
      x + 64 * a,
      y + r() * 140,
    ]);
  }
  c.restore();
  // The snow has a blue lip and a bright upper edge.
  brush(
    c,
    'M-261 166Q-221 128 -172 126L180 114L272 163L208 179L198 202L168 185L134 220L108 201L52 226L-91 206L-144 228L-178 178L-212 194Z',
    '#598aca',
  );
  brush(
    c,
    'M-258 153L-216 128L-179 102L161 96L242 138L286 168L180 158L124 197L101 178L12 196L-72 190L-99 211L-159 172L-219 187L-204 164Z',
    FROST,
  );
  brush(
    c,
    'M-238 145L-213 123L-170 98L173 95L231 120L260 145L207 147L126 167L62 163L-11 180L-98 168L-163 179Z',
    ivory,
  );
}
function lodge(c) {
  box(c, -217, 2, 179, 135, COBALT, 1, black, 5);
  box(c, -214, 20, 106, 106, STEEL);
  polygon(c, '#222543', [-292, 31, -200, -60, -49, -61, 32, 33, -115, 46, -193, -28, -266, 47]);
  polygon(c, red, [-198, -59, -29, -65, 48, 23, -116, 32]);
  pen(c, '#f18749', 5, -115, 26, 40, 18);
  pen(c, FROST, 12, -283, 31, -196, -65, -35, -68, 37, 14);
  for (let i = 0; i < 3; i++) {
    const x = -209 + i * 24;
    box(c, x, 48, 16, 36, '#f18c37', 3, black, 3);
    box(c, x + 3, 49, 10, 22, gold, 2);
    pen(c, COBALT, 3, x, 63, x + 16, 63);
  }
  box(c, -269, -15, 17, 151, navy);
  circle(c, -261, -20, 18, black);
  circle(c, -261, -20, 10, '#ff8456');
}
function dome(c) {
  c.save();
  c.translate(40, 0);
  const cup = new Path2D('M-147 -36V-53A147 147 0 0 1 147 -53V-36Z');
  brush(
    c,
    cup,
    wash(c, -142, -43, 151, -70, '#56668a', '#31516a', '#207881', '#4daba4', '#0f3451', '#101635'),
    black,
    7,
  );
  for (let i = -4; i <= 4; i++) {
    const rx = i * 29;
    const rib = new Path2D();
    rib.moveTo(-1, -200);
    rib.quadraticCurveTo(rx, -174, rx * 1.16, -45);
    line(c, rib, navy, 5);
    line(c, rib, '#79b2ad', 1.4);
  }
  line(c, 'M-147 -45A150 150 0 0 1 143 -89', '#94c7cb', 5);
  box(c, -162, -55, 325, 28, navy, 8, black, 3);
  box(c, -158, -52, 318, 7, FROST, 3);
  box(
    c,
    -149,
    -26,
    303,
    169,
    wash(c, -145, 0, 140, 0, '#d0aa7e', '#f1cb96', '#a15b51', '#7f4846', '#442a43'),
    4,
    black,
    5,
  );
  for (let i = 0; i <= 8; i++) {
    const x = -126 + i * 32;
    box(c, x - 8, 0, 19, 55, black, 8);
    box(c, x - 4, 6, 11, 44, i === 7 ? red : gold, 4);
    box(c, x - 3, 9, 7, 22, ivory, 2);
    pen(c, COBALT, 3, x - 8, 28, x + 8, 28);
  }
  box(c, -157, 66, 316, 12, navy);
  box(c, -153, 65, 310, 4, ivory);
  for (let i = 0; i < 5; i++) {
    const x = -124 + i * 60;
    box(c, x - 7, 91, 22, 45, COBALT, 5, black, 3);
    box(c, x - 4, 97, 14, 19, gold, 4);
    pen(c, red, 3, x - 3, 107, x + 10, 107);
  }
  for (const x of [-152, 152]) {
    pen(c, navy, 5, x, -68, x, -7);
    pen(c, navy, 2, x - 10, -64, x + 10, -64);
  }
  box(c, -175, 135, 347, 13, navy, 4);
  pen(c, '#da8452', 3, -148, 128, 142, 128);
  pen(c, FROST, 6, -184, 144, 225, 144);
  c.restore();
}
function tube(c, t, v) {
  const a = -0.74 + sin(t * 0.42) * 0.13 - v * 0.3;
  place(c, 0, -124, a, 1, () => {
    box(c, -63, -45, 193, 89, navy, 19, black, 7);
    box(
      c,
      -20,
      -32,
      257,
      61,
      wash(c, 0, -32, 0, 23, '#ebad5f', '#ffe6b0', '#ba6e3b', '#82412b'),
      7,
      black,
      4,
    );
    for (let i = 0; i < 4; i++) {
      box(c, 27 + i * 55, -36, 16, 71, COBALT, 4, black, 4);
      box(c, 29 + i * 55, -34, 5, 64, '#60869e');
      bolt(c, 37 + i * 55, -2, 4);
    }
    box(c, 207, -47, 50, 92, '#ac6242', 4, black, 4);
    pen(c, ivory, 6, 209, -42, 250, -42);
    oval(c, 254, 0, 17, 49, '#14304e', 0, black, 5);
    oval(c, 256, 0, 11, 42, '#44a4bb');
    oval(c, 256, -9, 7, 30, FROST, 0.02);
    badge(c, -21, 0, 32, gold, navy);
    if (v > 0.01) {
      circle(c, 268, 0, 102, bloom(c, 267, 0, 109, '#ffe1ac8c', '#f2994000'));
      pen(c, ivory, 4, 265, -17 * v, 265, v * 17);
      pen(c, ivory, 4, 230, 0, 314 * v + 232 * (1 - v), 0);
    }
  });
}
function tail(c, x, y, k, a) {
  place(c, x, y, a, k, () => {
    brush(c, 'M0 -4L-265 15L0 5Z', wash(c, -261, 15, 0, 2, '#ffc07600', '#ffdd81', '#fffedc'));
    circle(c, 0, 0, 46, bloom(c, 0, 0, 46, '#ffc472ed', '#ffc47200'));
    polygon(c, ivory, [0, -21, 5, -6, 31, 0, 5, 5, 0, 19, -4, 6, -21, 0, -4, -5]);
  });
}
export function summit() {
  const building = paper(
    1080,
    1060,
    (c) => {
      c.translate(540, 260);
      rock(c);
      lodge(c);
      dome(c);
    },
    fine,
  );
  let start = -30,
    count = 0;
  function call(s) {
    start = s.t;
    count++;
    document.dispatchEvent(new CustomEvent('noise', { detail: 'meteor' }));
  }
  function draw(s) {
    const { c, t, calm } = s;
    const elapsed = t - start,
      flash = calm ? count % 2 : ease(elapsed / 0.68) * (1 - ease((elapsed - 1.2) / 1.8));
    if (!calm) tail(c, -257 + 57 * sin(t * 0.32), -214 - 27 * sin(t * 0.24), 0.61, 0.27);
    if (flash > 0)
      for (let i = 0; i < 6; i++) {
        const p = calm ? i * 0.115 + 0.18 : clip((elapsed - i * 0.17) / 0.96);
        const scale = sin(p * PI) * (0.55 + ((i * 7) % 4) * 0.18);
        if (scale > 0.005) tail(c, 372 - 777 * p, -286 + i * 28 + 154 * p, scale, PI - 0.22);
      }
    c.drawImage(building, -540, -260, 1080, 1060);
    tube(c, t, flash);
    for (let j = 0; j < 4; j++) {
      const glow = 0.65 + 0.31 * sin(t * 1.76 + j);
      const x = [-261, -175, 62, 155][j],
        y = [-20, 67, 26, 30][j];
      circle(c, x, y, 99, bloom(c, x, y, 99, 'rgba(255,171,60,' + glow * 0.46 + ')', '#f99b4100'));
    }
  }
  return { draw, call };
}
