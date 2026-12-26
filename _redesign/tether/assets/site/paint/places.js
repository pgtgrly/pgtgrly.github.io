/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The places they walk through after the name: a floating rock with grass on it, and what stands on each.
import { dice, mix, thin, shape, stroke, disc, shaky } from './guide.js';
import {
  wood,
  turf,
  paintLantern,
  paintLadder,
  paintPipe,
  paintTree,
  paintFlags,
  COLOURS as C,
} from './ground.js';

const ROCK = {
  base: '#54464f',
  lit: ['#a77a66', '#8f6b62', '#b98a6c'],
  dark: ['#3c3543', '#322e3c', '#463b48'],
  seam: '#2b2835',
};
const CLOTH = '#1d2b40';
const COVERS = ['#8c4a3e', '#3f6a68', '#c08a4a', '#5b4a63', '#a9b08a', '#33536a', '#b5644a', '#7a6a4a'];
const lerp = (a, b, k) => a + (b - a) * k;

/** A rock that floats, flat on top: slabs hanging side by side, the short ones in front. pits: [[left, right, floor]]. */
export const isle = (g, { x0, x1, y, pits = [], seed = 1, deep = 2.1 }) => {
  const r = dice(seed * 53);
  const slabs = [];
  const under = (x) => {
    const t = (x - x0) / (x1 - x0);
    const belly = Math.min(1, Math.min(t, 1 - t) * 5) ** 0.6;
    return (
      0.35 + belly * deep * (0.75 + 0.22 * Math.sin(x * 1.7 + seed) + 0.16 * Math.sin(x * 3.9 + seed * 2))
    );
  };
  const add = (from, to, top, more) => {
    for (const [every, much, layer] of [
      [0.34, 1.2, 0],
      [0.3, 0.8, 1],
      [0.36, 0.45, 2],
    ])
      for (let x = from; x < to - 0.12; x += every * r(0.7, 1.3)) {
        const w = Math.min(to - x, r(0.4, 0.95));
        slabs.push({ x, w, top, h: Math.max(0.3, (under(x + w / 2) * much + more) * r(0.72, 1.08)), layer });
      }
  };
  let from = x0;
  for (const [l, q, floor] of pits) {
    add(from, l, y, 0);
    add(l - 0.35, l, y, y - floor + 0.5);
    add(l, q, floor, -deep * 0.8);
    add(q, q + 0.45, y, y - floor + 0.6);
    from = q;
  }
  add(from, x1, y, 0);
  slabs.sort((a, b) => a.layer - b.layer);
  for (const { x, w, top, h, layer } of slabs) {
    const tone = (c, k) => mix(c, C.under, Math.min(0.9, k));
    const lay = (2 - layer) * 0.26;
    const [tip, l, q] = [x + w * r(0.35, 0.7), r(0.55, 0.82), r(0.6, 0.86)];
    const lean = r(-0.06, 0.06);
    const blunt = w * r(0.02, 0.26);
    shape(
      g,
      [
        [x - 0.03, top],
        [x + w + 0.05, top],
        [x + w + 0.05 + lean, top - h * q],
        [tip + 0.05 + blunt, top - h - 0.02],
        [tip - blunt, top - h - 0.05],
        [x - 0.03 + lean, top - h * l],
      ],
      tone(ROCK.seam, 0.25),
    );
    const face = g.createLinearGradient(0, top, 0, top - h);
    const c = ROCK.dark[Math.floor(r(3))];
    face.addColorStop(0, tone(mix(ROCK.base, ROCK.lit[1], 0.25), lay));
    face.addColorStop(0.45, tone(mix(ROCK.base, c, 0.35), lay + 0.12));
    face.addColorStop(1, tone(c, lay + 0.42));
    shape(
      g,
      [
        [x, top],
        [x + w, top],
        [x + w + lean, top - h * q],
        [tip + blunt, top - h + 0.03],
        [tip - blunt, top - h],
        [x + lean, top - h * l],
      ],
      face,
    );
    const light = g.createLinearGradient(0, top, 0, top - h);
    light.addColorStop(0, tone(ROCK.lit[Math.floor(r(3))], lay));
    light.addColorStop(0.7, tone(ROCK.lit[1], lay + 0.42));
    light.addColorStop(1, tone(ROCK.base, lay + 0.5));
    const e = r(0.2, 0.42);
    shape(
      g,
      [
        [x, top],
        [x + w * e, top],
        [x + w * (e + r(-0.08, 0.1)), top - h * r(0.3, 0.55)],
        [x + w * e * 0.8 + lean, top - h * l * 0.94],
        [x + lean, top - h * l],
      ],
      light,
    );
    for (let i = 0; i < 2; i++) {
      const v = top - h * r(0.2, 0.7);
      stroke(
        g,
        [
          [x + w * r(0, 0.3), v],
          [x + w * r(0.5, 1), v - r(-0.05, 0.12)],
        ],
        0.02,
        thin(ROCK.seam, 0.5),
      );
    }
  }
  for (const [l, q, floor] of pits)
    for (const [x, s] of [
      [l, 1],
      [q, -1],
    ])
      for (let i = 0; i < 9; i++)
        disc(
          g,
          x - s * r(0.02, 0.1),
          r(floor, y - 0.2),
          r(0.05, 0.13),
          r(0.04, 0.09),
          thin(s < 0 ? ROCK.lit[1] : ROCK.dark[1], 0.8),
        );
  for (let i = 0; i < (x1 - x0) * 1.3; i++) {
    const s = slabs[Math.floor(r(slabs.length))];
    const [x, v, h] = [s.x + s.w * 0.5, s.top - s.h * 0.9, r(0.2, 0.8)];
    stroke(
      g,
      [
        [x, v + 0.12],
        [x + r(-0.08, 0.08), v - h * 0.5],
        [x + r(-0.2, 0.2), v - h],
      ],
      r(0.012, 0.03),
      mix(C.root, C.under, r(0.6)),
    );
  }
  const top = [
    [x0, y - 0.3],
    [x0, y],
  ];
  for (const [l, q, floor] of pits) top.push([l, y], [l + 0.03, floor], [q - 0.03, floor], [q, y]);
  top.push([x1, y], [x1, y - 0.3]);
  turf(g, shaky(top, 0.012, r, 0.24), r);
};

const post = (g, x, y0, y1, w = 0.13) => {
  shape(
    g,
    [
      [x - w / 2, y0],
      [x + w / 2, y0],
      [x + w / 2, y1],
      [x - w / 2, y1],
    ],
    '#5b4248',
  );
  shape(
    g,
    [
      [x - w / 2, y0],
      [x - w / 6, y0],
      [x - w / 6, y1],
      [x - w / 2, y1],
    ],
    '#b98058',
  );
};
const beam = (g, a, b, w = 0.16) => {
  stroke(g, [a, b], w, '#4a3a42');
  stroke(
    g,
    [
      [a[0], a[1] + w * 0.24],
      [b[0], b[1] + w * 0.24],
    ],
    w * 0.4,
    '#a8714e',
  );
};

/* ---- the theatre ---- */

export const SCREEN = [4.35, 2.55];
export const paintTheatre = (g, { x0, x1, floor: y, stands }) => {
  const r = dice(301);
  isle(g, { x0, x1, y, seed: 3, pits: stands.filter((s) => s.pit).map((s) => s.pit), deep: 2 });
  const high = y + 6.35;
  const [w, h] = SCREEN;
  const ends = [stands[0].screen[0] - w / 2 - 0.42, ...stands.map((s) => s.screen[0] + w / 2 + 0.42)];
  for (const x of ends) post(g, x, y - 0.1, high + 0.35, 0.2);
  beam(g, [ends[0] - 0.3, high], [ends.at(-1) + 0.3, high], 0.22);
  for (const x of ends) {
    shape(
      g,
      [
        [x - 0.22, high + 0.35],
        [x + 0.22, high + 0.35],
        [x, high + 0.72],
      ],
      '#c05a3f',
    );
    paintLantern(g, x - 0.02, high - 0.15, 0.35, 0.8);
  }
  for (let i = 1; i < ends.length; i++)
    paintFlags(g, [ends[i - 1], high + 0.4], [ends[i], high + 0.4], 0.42, i);
  for (const s of stands) {
    const [cx, cy] = s.screen;
    for (const k of [-1, 1])
      stroke(
        g,
        [
          [cx + k * (w / 2 - 0.25), high],
          [cx + k * (w / 2 - 0.12), cy + h / 2],
        ],
        0.035,
        '#2a2530',
      );
    screen(g, cx, cy, w, h, r);
    curtain(g, cx - w / 2 - 0.2, high - 0.12, cy - h / 2 - 0.35, 1);
    curtain(g, cx + w / 2 + 0.2, high - 0.12, cy - h / 2 - 0.35, -1);
    if (s.beam) {
      const [a, b, v] = s.beam;
      for (const x of [a + 0.16, b - 0.16]) post(g, x, y - 0.05, v, 0.12);
      wood(
        g,
        [
          [a, v - 0.19],
          [b, v - 0.19],
          [b, v],
          [a, v],
        ],
        41,
      );
    }
    if (s.pit) paintLadder(g, [s.pit[1] - 0.15, s.pit[2] + 0.02], [s.pit[1] - 0.12, y - 1.5], 0.15); // the lower half of a ladder
    if (s.soil !== null) soil(g, s.soil, y, r);
    lantern(g, ...s.at);
  }
  for (let i = 0; i < 3; i++) bench(g, x0 + 0.62 + i * 0.02, y, 0.8);
  paintTree(g, x1 - 0.55, y - 0.05, 1.05, 12);
};
const screen = (g, x, y, w, h, r) => {
  const [a, b] = [w / 2, h / 2];
  shape(
    g,
    shaky(
      [
        [x - a - 0.12, y - b - 0.12],
        [x + a + 0.12, y - b - 0.12],
        [x + a + 0.12, y + b + 0.12],
        [x - a - 0.12, y + b + 0.12],
      ],
      0.012,
      r,
      0.4,
    ),
    '#6d4b44',
  );
  stroke(
    g,
    [
      [x - a - 0.1, y - b - 0.1],
      [x - a - 0.1, y + b + 0.1],
      [x + a + 0.1, y + b + 0.1],
    ],
    0.06,
    '#d39a66',
  );
  shape(
    g,
    [
      [x - a, y - b],
      [x + a, y - b],
      [x + a, y + b],
      [x - a, y + b],
    ],
    CLOTH,
  );
};
/** Where there is no room for a title on the cloth, the slide is a view of somewhere else, in brown and gold. */
const view = (g, x, y, [w, h], seed) => {
  const r = dice(seed * 31 + 7);
  const sun = [x + r(-0.25, 0.25) * w, y + r(0.02, 0.2) * h];
  disc(g, ...sun, 0.42, 0.42, '#fff3cf');
  for (let k = 0; k < 3; k++) {
    const top = [];
    const [a, b] = [r(0, 6), r(0, 6)];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      top.push([
        x + (t - 0.5) * w,
        y - h * (0.02 + k * 0.15) + Math.sin(t * (4 + k * 2) + a) * 0.17 + Math.sin(t * 11 + b) * 0.06,
      ]);
    }
    shape(g, [...top, [x + w / 2, y - h / 2], [x - w / 2, y - h / 2]], ['#d9a263', '#b97f4c', '#8f5b3c'][k]);
  }
  for (let i = 0; i < 5; i++) {
    const [px, py] = [x + r(-0.44, 0.44) * w, y - h * r(0.34, 0.42)];
    shape(
      g,
      [
        [px - 0.09, py],
        [px + 0.09, py],
        [px, py + r(0.35, 0.6)],
      ],
      '#6f4633',
    );
  }
};
/** The same cloth with the light on it. `picture`: which view, or nothing where words will be. */
export const litScreen = (g, x, y, picture = null) => {
  const [w, h] = SCREEN;
  const f = g.createRadialGradient(x, y, 0.3, x, y, w * 0.62);
  f.addColorStop(0, '#f8dfa8');
  f.addColorStop(0.7, '#efc985');
  f.addColorStop(1, '#dca763');
  shape(
    g,
    [
      [x - w / 2, y - h / 2],
      [x + w / 2, y - h / 2],
      [x + w / 2, y + h / 2],
      [x - w / 2, y + h / 2],
    ],
    f,
  );
  if (picture !== null) view(g, x, y, SCREEN, picture);
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    shape(
      g,
      [
        [0, 0],
        [-0.4 * a, 0],
        [0, -0.4 * b],
      ].map(([p, q]) => [x + (a * w) / 2 + p, y + (b * h) / 2 + q]),
      '#b98a5a',
    );
};
const curtain = (g, x, top, foot, s) => {
  for (let i = 0; i < 6; i++) {
    const k = i / 6;
    const w = 0.34 * (1 - k * 0.5);
    const p = [];
    for (let j = 0; j <= 8; j++)
      p.push([
        x + s * (k * 0.42 + Math.sin(j * 0.6 + i) * 0.02) * (1 - 0.55 * Math.sin((j / 8) * Math.PI * 0.75)),
        lerp(top, foot, j / 8),
      ]);
    stroke(g, p, w * 0.45, i % 2 ? '#8f3f38' : '#b8523c');
    if (i % 2 === 0)
      stroke(
        g,
        p.map(([a, b]) => [a - 0.03, b]),
        0.03,
        thin('#f0a06a', 0.7),
      );
  }
  disc(g, x + s * 0.12, lerp(top, foot, 0.62), 0.17, 0.05, '#e0b266');
};
/** The magic lantern: a box on three legs, looking up at its screen. */
const lantern = (g, x, y) => {
  for (const a of [-0.3, 0, 0.3])
    stroke(
      g,
      [
        [x + a * 0.35, y + 0.62],
        [x + a, y],
      ],
      0.055,
      a > 0 ? '#3e323c' : '#8f6248',
    );
  g.save();
  g.translate(x, y + 0.8);
  g.rotate(-0.42);
  shape(
    g,
    [
      [-0.34, -0.22],
      [0.34, -0.22],
      [0.34, 0.24],
      [-0.34, 0.24],
    ],
    '#3c4650',
  );
  shape(
    g,
    [
      [-0.34, 0.06],
      [0.34, 0.06],
      [0.34, 0.24],
      [-0.34, 0.24],
    ],
    '#6f8086',
  );
  shape(
    g,
    [
      [-0.62, -0.09],
      [-0.34, -0.14],
      [-0.34, 0.16],
      [-0.62, 0.12],
    ],
    '#c08a4a',
  );
  shape(
    g,
    [
      [-0.68, -0.13],
      [-0.6, -0.13],
      [-0.6, 0.16],
      [-0.68, 0.16],
    ],
    '#e7c27a',
  );
  shape(
    g,
    [
      [0.0, 0.24],
      [0.16, 0.24],
      [0.13, 0.46],
      [0.03, 0.46],
    ],
    '#2e2a36',
  );
  disc(g, 0.08, 0.49, 0.12, 0.05, '#4a4350');
  disc(g, 0.14, -0.02, 0.06, 0.06, '#e8935a');
  g.restore();
};
const soil = (g, x, y, r) => {
  disc(g, x, y - 0.04, 0.68, 0.16, '#3a2a2c');
  for (let i = 0; i < 46; i++)
    disc(
      g,
      x + r(-0.62, 0.62),
      y + r(-0.08, 0.12),
      r(0.03, 0.09),
      r(0.025, 0.06),
      ['#6b4a3c', '#54392f', '#8a614a', '#3f2c2a'][Math.floor(r(4))],
    );
};
const bench = (g, x, y, w) => {
  for (const a of [-1, 1])
    stroke(
      g,
      [
        [x + a * w * 0.38, y],
        [x + a * w * 0.38, y + 0.36],
      ],
      0.07,
      '#5b4248',
    );
  stroke(
    g,
    [
      [x - w / 2, y + 0.38],
      [x + w / 2, y + 0.38],
    ],
    0.1,
    '#a8714e',
  );
  stroke(
    g,
    [
      [x - w / 2, y + 0.42],
      [x + w / 2, y + 0.42],
    ],
    0.03,
    '#e3b07c',
  );
};

/* ---- the writing: a cliff of books, a lift, a bridge of pages ---- */

/** Books lying on top of each other from one height to another. */
const books = (g, x0, x1, y0, y1, seed) => {
  const r = dice(seed);
  let y = y0;
  let i = 0;
  while (y < y1 - 0.05) {
    const h = Math.min(y1 - y, r(0.42, 0.74));
    const last = y + h > y1 - 0.2;
    const t = last ? y1 : y + h;
    const [a, b] = last ? [x0, x1] : [x0 + r(0.0, 0.16), x1 - r(0.0, 0.2)];
    const c = COVERS[(i * 3 + seed) % COVERS.length];
    const back = i % 3 !== 1; // its back to us, or its pages
    shape(
      g,
      [
        [a + 0.16, y - 0.12],
        [b + 0.2, y - 0.12],
        [b + 0.2, t - 0.1],
        [a + 0.16, t - 0.1],
      ],
      '#2a2432',
    );
    if (back) {
      shape(
        g,
        shaky(
          [
            [a, y],
            [b, y],
            [b, t],
            [a, t],
          ],
          0.01,
          r,
          0.4,
        ),
        c,
      );
      stroke(
        g,
        [
          [a + 0.04, t - 0.05],
          [b - 0.04, t - 0.05],
        ],
        0.07,
        mix(c, '#ffe2b0', 0.5),
      );
      stroke(
        g,
        [
          [a + 0.04, y + 0.06],
          [b - 0.04, y + 0.06],
        ],
        0.1,
        mix(c, '#1b1c30', 0.5),
      );
      for (const k of [0.1, 0.16, 0.84, 0.9])
        stroke(
          g,
          [
            [lerp(a, b, k), y + 0.05],
            [lerp(a, b, k), t - 0.05],
          ],
          0.045,
          mix(c, '#f0c878', 0.72),
        );
      for (let j = 0; j < 9; j++)
        if (r() < 0.8)
          stroke(
            g,
            [
              [lerp(a, b, 0.3 + j * 0.045), (y + t) / 2 - 0.02],
              [lerp(a, b, 0.33 + j * 0.045), (y + t) / 2 - 0.02],
            ],
            0.1,
            mix(c, '#f5dca0', 0.6),
          ); // a title nobody can read from here
    } else {
      shape(
        g,
        [
          [a, y],
          [b, y],
          [b, t],
          [a, t],
        ],
        mix(c, '#241f2e', 0.2),
      );
      shape(
        g,
        [
          [a + 0.02, y + 0.08],
          [b - 0.1, y + 0.08],
          [b - 0.1, t - 0.08],
          [a + 0.02, t - 0.08],
        ],
        '#e6d6ae',
      );
      for (let j = 0; j < 7; j++)
        stroke(
          g,
          [
            [a + 0.05, lerp(y + 0.12, t - 0.1, j / 6)],
            [b - 0.14, lerp(y + 0.12, t - 0.1, j / 6) + r(-0.01, 0.01)],
          ],
          0.014,
          thin('#8d7567', 0.7),
        );
      if (r() < 0.7)
        shape(
          g,
          [
            [a + 0.5, y + 0.1],
            [a + 0.66, y + 0.1],
            [a + 0.66, y - 0.32],
            [a + 0.58, y - 0.22],
            [a + 0.5, y - 0.32],
          ],
          '#c05a3f',
        );
    }
    const light = g.createLinearGradient(a, 0, b, 0);
    light.addColorStop(0, thin('#ffc27a', 0.4));
    light.addColorStop(0.3, thin('#ffc27a', 0));
    light.addColorStop(1, thin('#232c4a', 0.55));
    g.fillStyle = light;
    g.fillRect(a, y, b - a, t - y);
    y = t;
    i++;
  }
};
const page = (g, [ax, ay], [bx, by], seed) => {
  const r = dice(seed + 5);
  const [dx, dy] = [bx - ax, by - ay];
  const at = (u, v) => [ax + dx * u + r(-0.012, 0.012), ay + dy * u + v];
  shape(g, [at(0.04, -0.13), at(0.98, -0.13), at(1.0, -0.06), at(0.06, -0.06)], '#4a4256');
  shape(g, [at(0.03, -0.1), at(0.97, -0.1), at(0.97, 0.01), at(0.03, 0.01)], '#f0e4c2');
  stroke(g, [at(0.05, 0.0), at(0.95, 0.0)], 0.03, '#fff6d8');
  // hanging over the front edge, so that one sees that it is written on
  const drop = r(0.34, 0.5);
  shape(
    g,
    [at(0.05, -0.08), at(0.95, -0.08), at(0.93, -drop), at(0.6, -drop + 0.05), at(0.08, -drop - 0.02)],
    seed % 3 ? '#dccda6' : '#cfc3a4',
  );
  for (let i = 0; i < 4; i++)
    stroke(
      g,
      [at(0.14, -0.15 - i * 0.08), at(0.14 + r(0.45, 0.72), -0.15 - i * 0.08)],
      0.022,
      thin('#4d4653', 0.75),
    );
};
export { page as paintPage };

export const paintWritingPlace = (g, { x0, floor: y, cliff, pages, post: ring, lifts: [lift] }) => {
  const [c, lip, top] = cliff;
  isle(g, { x0, x1: lip, y, seed: 7, deep: 2 });
  books(g, c, lip, y - 0.02, top, 2);
  const r = dice(88);
  // the frame of the lift: two posts and a beam with a wheel at each end
  const up = y + 5.9;
  const [ax, bx] = [lift.a[0] + lift.wide / 2, lift.b[0] + lift.wide / 2];
  for (const x of [ax - 1.05, bx + 1.0]) post(g, x, x > ax ? top - 0.1 : y - 0.1, up + 0.25, 0.17);
  beam(g, [ax - 1.3, up], [bx + 1.2, up], 0.24);
  stroke(
    g,
    [
      [ax - 1.05, up - 0.9],
      [ax - 0.3, up - 0.1],
    ],
    0.1,
    '#5b4248',
  );
  // the lip of the books, with grass from who knows where
  turf(
    g,
    [
      [c, top - 0.3],
      [lip, top - 0.3],
      [lip, top],
      [c, top],
    ],
    r,
  );
  post(g, ring[0], top - 0.05, ring[1] + 0.1, 0.17);
  disc(g, ring[0], ring[1], 0.17, 0.17, '#c08a4a');
  disc(g, ring[0], ring[1], 0.08, 0.08, '#4a3a42');
  // an ink pot and a pen as tall as a tree
  const ink = [x0 + 0.62, y];
  shape(
    g,
    [
      [ink[0] - 0.3, y],
      [ink[0] + 0.3, y],
      [ink[0] + 0.24, y + 0.46],
      [ink[0] - 0.24, y + 0.46],
    ],
    '#22384a',
  );
  shape(
    g,
    [
      [ink[0] - 0.27, y + 0.04],
      [ink[0] - 0.16, y + 0.04],
      [ink[0] - 0.14, y + 0.42],
      [ink[0] - 0.22, y + 0.42],
    ],
    '#7fa3a6',
  );
  shape(
    g,
    [
      [ink[0] - 0.15, y + 0.46],
      [ink[0] + 0.15, y + 0.46],
      [ink[0] + 0.15, y + 0.6],
      [ink[0] - 0.15, y + 0.6],
    ],
    '#8f6248',
  );
  const quill = [
    [ink[0], y + 0.5],
    [ink[0] + 0.12, y + 1.4],
    [ink[0] + 0.5, y + 2.6],
    [ink[0] + 1.1, y + 3.5],
  ];
  for (const [w, col, d] of [
    [0.5, '#8d8f98', 0],
    [0.36, '#e6dcc4', -0.05],
    [0.05, '#8f6248', 0],
  ])
    stroke(
      g,
      quill.slice(w > 0.1 ? 1 : 0).map(([a, b]) => [a + d, b]),
      w,
      col,
    );
  for (let i = 0; i < 9; i++)
    stroke(
      g,
      [
        [ink[0] + 0.3 + i * 0.09, y + 1.95 + i * 0.17],
        [ink[0] + 0.0 + i * 0.1, y + 2.2 + i * 0.19],
      ],
      0.03,
      thin('#5b5d6c', 0.7),
    );
  // the bridge
  const rail = pages.map((p) => [p.from[0], p.from[1] + 0.85]);
  rail.push([pages.at(-1).to[0], pages.at(-1).to[1] + 0.9]);
  for (const d of [0.1, -0.02])
    stroke(
      g,
      rail.map(([a, b]) => [a, b + d]),
      0.035,
      d ? '#6d4b44' : '#c08a5c',
    );
  pages.forEach((p, i) => {
    stroke(g, [p.from, [p.from[0], p.from[1] + 0.85]], 0.03, '#7a5a4c');
    if (!p.missing) page(g, p.from, p.to, i);
  });
  stroke(
    g,
    pages.map((p) => [p.from[0], p.from[1] - 0.1]).concat([[pages.at(-1).to[0], pages.at(-1).to[1] - 0.1]]),
    0.035,
    '#4a3a42',
  );
  for (const [x, v] of [
    [lip - 0.12, top],
    [pages.at(-1).to[0] + 0.1, pages.at(-1).to[1]],
  ])
    post(g, x, v - 0.1, v + 1.15, 0.18);
};
/** One floor of the lift: a big flat book on ropes. */
export const paintFloor = (g, x, y, w, seed) => {
  wood(
    g,
    [
      [x, y - 0.2],
      [x + w, y - 0.2],
      [x + w, y],
      [x, y],
    ],
    seed,
    { tins: seed % 2 ? ['#c05a3f', '#b8523c'] : ['#86aaa0', '#7b9f97'] },
  );
};
/** A grooved wheel. */
export const paintWheel = (g, x, y, r0) => {
  disc(g, x, y, r0, r0, '#3a2c34');
  disc(g, x, y, r0 * 0.86, r0 * 0.86, '#b98058');
  disc(g, x + 0.02, y - 0.02, r0 * 0.66, r0 * 0.66, '#7c5444');
  for (let i = 0; i < 5; i++)
    stroke(
      g,
      [
        [x, y],
        [x + Math.cos(i * 1.257) * r0 * 0.7, y + Math.sin(i * 1.257) * r0 * 0.7],
      ],
      r0 * 0.16,
      '#d9a06c',
    );
  disc(g, x, y, r0 * 0.2, r0 * 0.2, '#2e2a36');
};

/* ---- the studio ---- */

export const paintStudioPlace = (g, { x0, x1, floor: y, soils, bomb }) => {
  const r = dice(97);
  isle(g, { x0, x1, y, seed: 11, deep: 1.7 });
  // the workshop: crooked, mended more than once, somebody is up
  const [a, b] = [x0 + 0.55, x0 + 2.35];
  wood(
    g,
    [
      [a, y - 0.06],
      [b + 0.35, y - 0.06],
      [b + 0.42, y + 2.3],
      [a - 0.06, y + 2.45],
    ],
    77,
  );
  shape(
    g,
    [
      [a - 0.55, y + 2.2],
      [b + 0.95, y + 2.02],
      [b + 0.2, y + 3.75],
      [a + 0.35, y + 3.95],
    ].map(([u, v]) => [u + 0.16, v - 0.12]),
    '#241f2e',
  );
  const roof = [
    [a - 0.55, y + 2.2],
    [b + 0.95, y + 2.02],
    [b + 0.2, y + 3.75],
    [a + 0.35, y + 3.95],
  ];
  shape(g, roof, '#3a4a58');
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 11; j++) {
      const [u, v] = [(j + (i % 2) * 0.5) / 11, i / 8];
      const at = (p, q) => {
        const l = [lerp(roof[0][0], roof[3][0], q), lerp(roof[0][1], roof[3][1], q)];
        const m = [lerp(roof[1][0], roof[2][0], q), lerp(roof[1][1], roof[2][1], q)];
        return [lerp(l[0], m[0], Math.min(1, p)), lerp(l[1], m[1], Math.min(1, p))];
      };
      const c = mix(
        ['#4f6470', '#3f5563', '#5b6f74', '#7d5a52'][Math.floor(r(3.12))],
        '#ffb070',
        Math.max(0, 0.34 - u * 0.5),
      );
      shape(g, [at(u, v), at(u + 0.085, v), at(u + 0.08, v + 0.12), at(u + 0.005, v + 0.12)], c);
      stroke(g, [at(u, v), at(u + 0.085, v)], 0.03, '#26303c');
    }
  paintPipe(g, b - 0.1, y + 3.6, 0.95, 21);
  // door, window, and the light behind them
  shape(
    g,
    [
      [a + 0.22, y],
      [a + 0.95, y],
      [a + 0.95, y + 1.34],
      [a + 0.22, y + 1.36],
    ],
    '#4a3038',
  );
  shape(
    g,
    [
      [a + 0.29, y + 0.02],
      [a + 0.88, y + 0.02],
      [a + 0.88, y + 1.27],
      [a + 0.29, y + 1.29],
    ],
    '#ffcf7c',
  );
  shape(
    g,
    [
      [a + 0.29, y + 0.02],
      [a + 0.5, y + 0.02],
      [a + 0.42, y + 1.27],
      [a + 0.29, y + 1.29],
    ],
    '#7c4a38',
  );
  shape(
    g,
    [
      [b - 0.55, y + 0.72],
      [b + 0.12, y + 0.72],
      [b + 0.12, y + 1.42],
      [b - 0.55, y + 1.42],
    ],
    '#5a4450',
  );
  shape(
    g,
    [
      [b - 0.48, y + 0.79],
      [b + 0.05, y + 0.79],
      [b + 0.05, y + 1.35],
      [b - 0.48, y + 1.35],
    ],
    '#ffd98c',
  );
  stroke(
    g,
    [
      [b - 0.22, y + 0.79],
      [b - 0.22, y + 1.35],
    ],
    0.04,
    '#5a4450',
  );
  // tape across the corner of the house
  stroke(
    g,
    [
      [b + 0.02, y + 2.02],
      [b + 0.5, y + 1.7],
    ],
    0.16,
    C.tape,
  );
  for (const s of soils) soil(g, s.at[0], y, r);
  paintTree(g, x0 + 5.1, y - 0.05, 0.95, 31);
  // the cradle of the bomb
  stroke(
    g,
    [
      [bomb[0] - 0.52, y + 0.05],
      [bomb[0] + 0.52, y + 0.05],
    ],
    0.16,
    '#5b4248',
  );
  for (const k of [-0.42, 0.42])
    stroke(
      g,
      [
        [bomb[0] + k, y],
        [bomb[0] + k * 1.15, y + 0.3],
      ],
      0.12,
      '#a8714e',
    );
};
const ROCKS = 34;
const BOARDS = [
  [0.1, 0.42, 1.5, 0.5],
  [0.55, 0.7, 1.3, -0.35],
  [0.35, 0.18, 1.7, 0.12],
]; // how far along and up, how long, how it leans
/** What lies across the way: rocks as [x, y, size, number] and boards as [x, y, length, angle]. */
export const heap = (x0, x1, y, high) => {
  const r = dice(64);
  const rocks = Array.from({ length: ROCKS }, (_, i) => {
    const t = i / ROCKS;
    const v = y + (1 - Math.abs(r(-1, 1)) ** 2) * high * (0.05 + 0.9 * t);
    const half = ((x1 - x0) / 2) * (1.06 - 0.45 * ((v - y) / high) ** 2);
    return [(x0 + x1) / 2 + r(-1, 1) * half, v, r(0.34, 0.62) * (1.2 - 0.4 * t), i];
  });
  return { rocks, boards: BOARDS.map(([u, v, l, a]) => [lerp(x0, x1, u), y + v * high, l, a]) };
};
const rock = (g, [x, y, s, i], low = -Infinity) => {
  const r = dice(64 + i * 7);
  const p = Array.from({ length: 7 }, (_, k) => [
    x + Math.cos((k / 7) * 6.28 + i) * s * r(0.78, 1.08),
    Math.max(low, y + Math.sin((k / 7) * 6.28 + i) * s * 0.8 * r(0.8, 1.05)),
  ]);
  shape(
    g,
    p.map(([a, b]) => [a + 0.07, b - 0.06]),
    '#241f2e',
  );
  shape(g, p, mix(ROCK.base, ROCK.dark[i % 3], 0.4));
  shape(
    g,
    p.map(([a, b]) => [x + (a - x) * 0.72 - s * 0.16, y + (b - y) * 0.66 + s * 0.14]),
    ROCK.lit[i % 3],
  );
};
const board = (g, [x, y, l, a]) => {
  const d = [(Math.cos(a) * l) / 2, (Math.sin(a) * l) / 2];
  stroke(
    g,
    [
      [x - d[0], y - d[1]],
      [x + d[0], y + d[1]],
    ],
    0.2,
    '#5b4248',
  );
  stroke(
    g,
    [
      [x - d[0], y - d[1] + 0.04],
      [x + d[0], y + d[1] + 0.04],
    ],
    0.12,
    '#cdb487',
  );
};
export const paintRubble = (g, { rocks, boards }, y) => {
  rocks.forEach((q) => rock(g, q, y - 0.05));
  boards.forEach((q) => board(g, q));
};
/** For when it flies: `BITS` rocks and then a board, side by side, each in a square of 2 units. */
export const BITS = 6;
export const paintBits = (g) => {
  for (let i = 0; i < BITS; i++) rock(g, [i * 2 + 1, 1, 0.78, i]);
  board(g, [BITS * 2 + 1, 1, 1.6, 0]);
};

/* ---- the end ---- */

export const paintEndPlace = (g, { x0, x1, floor: y, bells, seat }) => {
  isle(g, { x0, x1, y, seed: 15, deep: 1.8 });
  const [a, b] = [bells[0].at[0] - 0.85, bells.at(-1).at[0] + 0.85];
  const high = bells[0].at[1] + 0.95;
  for (const x of [a, b]) {
    post(g, x, y - 0.1, high + 0.1, 0.22);
    stroke(
      g,
      [
        [x, high - 0.75],
        [x + (x === a ? 0.6 : -0.6), high - 0.05],
      ],
      0.1,
      '#5b4248',
    );
  }
  beam(g, [a - 0.35, high], [b + 0.35, high], 0.26);
  const roof = [
    [a - 0.6, high + 0.15],
    [b + 0.6, high + 0.15],
    [b + 0.1, high + 0.75],
    [a - 0.1, high + 0.75],
  ];
  shape(g, roof, '#7c4038');
  for (let i = 0; i < (b - a) * 3.4; i++)
    stroke(
      g,
      [
        [lerp(roof[0][0], roof[1][0], i / ((b - a) * 3.4)), high + 0.18],
        [lerp(roof[3][0], roof[2][0], i / ((b - a) * 3.4)), high + 0.72],
      ],
      0.13,
      i % 2 ? '#c05a3f' : '#d9764c',
    );
  stroke(
    g,
    [
      [roof[3][0], high + 0.77],
      [roof[2][0], high + 0.77],
    ],
    0.08,
    '#ffd9a0',
  );
  bench(g, seat[0] - 1.0, y, 0.1);
};
/** A bell on its hook at [x, y], hanging from y + 0.55. */
export const paintBell = (g, x, y) => {
  stroke(
    g,
    [
      [x, y + 0.9],
      [x, y + 0.4],
    ],
    0.05,
    '#4a3a42',
  );
  const p = [
    [-0.36, -0.3],
    [-0.29, -0.2],
    [-0.24, 0.12],
    [-0.16, 0.34],
    [0, 0.42],
    [0.16, 0.34],
    [0.24, 0.12],
    [0.29, -0.2],
    [0.36, -0.3],
  ];
  shape(
    g,
    p.map(([a, b]) => [x + a + 0.04, y + b - 0.03]),
    '#3a2c34',
  );
  shape(
    g,
    p.map(([a, b]) => [x + a, y + b]),
    '#c98a3e',
  );
  shape(
    g,
    [
      [-0.27, -0.22],
      [-0.2, 0.12],
      [-0.12, 0.32],
      [-0.03, 0.36],
      [-0.08, 0.1],
      [-0.12, -0.22],
    ].map(([a, b]) => [x + a, y + b]),
    '#ffe0a0',
  );
  shape(
    g,
    [
      [0.12, 0.3],
      [0.2, 0.1],
      [0.28, -0.24],
      [0.14, -0.24],
    ].map(([a, b]) => [x + a, y + b]),
    '#8a5230',
  );
  stroke(
    g,
    [
      [x - 0.35, y - 0.29],
      [x + 0.35, y - 0.29],
    ],
    0.07,
    '#e7b05c',
  );
  disc(g, x, y - 0.38, 0.08, 0.08, '#4a3a42');
};

/* ---- an app ---- */

/** A small island with a sign on two posts. `picture(g, x, y, size)` fills the app's outline. */
export const paintAppPlace = (g, picture) => {
  isle(g, { x0: -1.95, x1: 1.95, y: 0, seed: 23, deep: 1.1 });
  for (const x of [-1.05, 1.05]) post(g, x, -0.1, 0.9, 0.17);
  const board = (y, h, seed) =>
    wood(
      g,
      [
        [-1.42, y],
        [1.42, y + 0.03],
        [1.4, y + h],
        [-1.4, y + h - 0.03],
      ],
      seed,
      { tins: ['#c9a06a', '#bf9560', '#d3ab74'] },
    );
  board(0.5, 0.9, 3);
  board(1.42, 0.9, 8);
  board(2.34, 0.62, 5);
  g.fillStyle = '#4a2f36';
  picture(g, 0.05, 1.71, 2.05);
  g.fillStyle = '#f6ebcf';
  picture(g, 0, 1.76, 2.05);
  for (const [x, y] of [
    [-1.28, 0.62],
    [1.28, 0.64],
    [-1.27, 2.82],
    [1.27, 2.84],
  ])
    disc(g, x, y, 0.045, 0.045, '#4a3a42');
  paintLantern(g, 1.62, 2.3, 0.2, 0.8);
  stroke(
    g,
    [
      [1.3, 2.36],
      [1.66, 2.36],
    ],
    0.07,
    '#5b4248',
  );
};
