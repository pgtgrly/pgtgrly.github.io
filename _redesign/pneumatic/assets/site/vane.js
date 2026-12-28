/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Weather-watch. The air from an incoming capsule spins the weather
// vane around its mast and sends folded planes out over the roofs.
import { paper, oval, line, brush, place, sin, cos, abs, min, bloom, random } from './paintbox.js';
import { Duct } from './duct.js';
import {
  brass,
  copper,
  enamel,
  rail,
  bolt,
  plate,
  reed,
  wings,
  night,
  amber,
  rust,
  red,
  ivory,
} from './metal.js';
import { tube, shine, slide } from './glass.js';
import { bird, wingbeat } from './heron.js';
import { handle, pipe, steam } from './plumbing.js';

const WIND = new Duct(
  [
    [-446, 316],
    [-297, 316],
    [-297, 218],
    [315, 218],
    [315, 316],
    [446, 316],
  ],
  43,
  49,
);

function mast(c) {
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    reed(c, 177, 208, 55, 144, enamel);
    rail(c, 166, 333, 77, 27);
    reed(c, 340, 321, 33, 33, brass);
    rail(c, 279, 276, 125, 60, true);
    pipe(
      c,
      [
        [27, 126],
        [27, 276],
        [215, 276],
        [215, 224],
      ],
      22,
      34,
      true,
    );
    pipe(
      c,
      [
        [41, 291],
        [145, 291],
        [145, 245],
        [187, 245],
      ],
      11,
      18,
    );
    c.restore();
  }
  tube(c, WIND);
}

function bearing(c) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let i = 0; i < 3; i++) {
      plate(c, 182 + 23 * i, 183, 19, 68, brass(c, 182 + 23 * i, 0, 19, 0), 3, night, 1.8);
      bolt(c, 192 + 23 * i, 192, 4);
    }
    for (const j of [0, 1]) rail(c, 303 + j * 89, 286, 16, 59);
    c.restore();
  }
  reed(c, -40, 49, 80, 128, brass);
  for (let j = 0; j < 5; j++) rail(c, -44 - j * 7, 111 + 14 * j, 88 + j * 14, 14, j === 4);
  reed(c, -92, 178, 184, 128, enamel);
  reed(c, -123, 295, 246, 52, copper);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let j = 0; j < 4; j++) reed(c, 50 + 14 * j, 164, 11, 130, brass);
    rail(c, 28, 269, 119, 26);
    for (const x of [68, 92, 116]) bolt(c, x, 310, 7);
    c.restore();
  }
  rail(c, -175, 326, 350, 31);
  rail(c, -195, 349, 390, 16, true);
  wings(c, 0, 217, 0.87);
}

function aeroplane(c) {
  brush(c, 'M-92 -52L101 -4L-51 36L-32 9Z', ivory, rust, 2);
  brush(c, 'M101 -4L-68 5L-32 9L-51 36Z', '#c88c52', rust, 1.7);
  brush(c, 'M101 -4L-64 6L-93 -53Z', '#fffcd5', rust, 1.8);
  brush(c, 'M101 -4L-66 6L-39 15Z', '#835038', rust, 1.7);
  line(c, 'M-75 -41L-57 -14L-43 -12L-57 -37', red, 3);
}
const seq = random(71);
const routes = Array.from({ length: 11 }, (_, j) => ({
  x: -740 - 132 * seq(),
  y: -319 + j * 49 + seq() * 75,
  a: 0.58 * seq(),
  k: 0.32 * seq() + 0.21,
}));

function planes(c, b, state) {
  const gust = state.planes;
  if (gust < 0 || gust > 1) return;
  const alpha = c.globalAlpha;
  for (let i = 0; i < routes.length; i++) {
    const r = routes[i],
      u = (gust - i * 0.034) * 1.58;
    if (u < 0 || u > 1) continue;
    const a = r.a * 4,
      dy = r.y + 75 * sin(6 * u + a);
    c.save();
    c.translate(state.start * (r.x + u * 1594), dy);
    c.scale(state.start, 1);
    c.rotate(0.28 * cos(u * 6 + a));
    c.scale(r.k, r.k);
    c.globalAlpha = alpha * min(1, u * 8, (1 - u) * 7);
    c.drawImage(b.plane, -112, -64, 224, 124);
    c.restore();
  }
}

export function rooftop(sharp) {
  return {
    body: bird(sharp),
    tube: paper(
      930,
      199,
      (c) => {
        c.translate(465, -170);
        mast(c);
      },
      sharp,
    ),
    pipe: paper(
      930,
      184,
      (c) => {
        c.translate(465, -177);
        shine(c, WIND, [0.026, 0.181, 0.742, 0.932]);
      },
      sharp,
    ),
    cap: paper(
      904,
      348,
      (c) => {
        c.translate(452, -39);
        bearing(c);
      },
      sharp,
    ),
    plane: paper(
      224,
      124,
      (c) => {
        c.translate(112, 64);
        aeroplane(c);
      },
      sharp,
    ),
  };
}

export function weather(c, b, t, state, mail) {
  const a = state.turn + 0.135 * sin(t * 1.28),
    x = cos(a);
  const fluct = state.air;
  const pass = ((t * 98 + state.wind * 3 + 340) % 1540) / 1540;
  place(c, pass * 1569 - 731, -175 + 45 * sin(9 * pass), 0.29 * cos(9 * pass), 0.52, () => {
    c.drawImage(b.plane, -112, -64, 224, 124);
  });
  c.drawImage(b.tube, -465, 170, 930, 199);
  const d = ((t * 151 + state.wind + 599) % (WIND.length + 173)) - 88;
  slide(c, WIND, d, mail[1], false, state.air > 0.42);
  slide(c, WIND, ((d + 718) % (WIND.length + 173)) - 88, mail[0]);
  c.drawImage(b.pipe, -465, 177, 930, 184);
  c.drawImage(b.cap, -452, 39, 904, 348);
  c.save();
  c.transform(x, 0.072 * sin(a), 0, 1, 0, 0);
  if (abs(x) > 0.005) wingbeat(c, b.body, t, fluct);
  c.restore();
  oval(c, 0, 103, 17 + 29 * abs(sin(a)), 17, bloom(c, -3, 96, 39, ivory, amber, rust), 0, night, 1.5);
  bolt(c, 0, 103, 8);
  for (const side of [-1, 1]) {
    handle(c, 217 * side, 217, 0.61, t * 0.62 + state.turn * side);
    steam(c, 385 * side, 276, fluct * 0.68, t, side * 0.78);
  }
  planes(c, b, state);
}
