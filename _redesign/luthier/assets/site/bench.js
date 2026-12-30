/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The bench under the evening window: a dark top with scars, a lamp with a tin shade, and what is needed to make a violin.
// The top of the bench is at BENCH, the sheet hangs above it at 0, held by one brass clamp in its middle.
import { gather, box, peg, ball, lathe, tube, card, grid, at, on, spin, scaled, METAL, LAMP, GLOW, PRINT, X, Y, Z } from './solids.js'; // prettier-ignore
import { SHEET } from './sand.js';
import { sin, cos, PI, TAU, mix, random, max, abs } from './paintbox.js';

export const BENCH = -2.4,
  LAMP_AT = [-15.5, 11, -11];
const WALNUT = { dye: [0.42, 0.25, 0.19], grain: 0.85, gloss: 0.5, along: X, fine: 0.35 },
  STEEL = { dye: [0.78, 0.8, 0.86], kind: METAL, gloss: 0.75 },
  BRASS = { dye: [0.95, 0.7, 0.3], kind: METAL, gloss: 0.7 },
  PEAR = { dye: [0.86, 0.45, 0.2], grain: 0.35, gloss: 0.6 },
  TIN = { dye: [0.1, 0.36, 0.36], gloss: 0.8 },
  GLASS = { dye: [0.62, 0.78, 0.86], gloss: 1 };

// a curl of wood from the plane, thin as paper
export function curl(turns, r, wideAs, n = 40) {
  return grid(3, n, (i, j) => {
    const a = j * turns * TAU,
      q = r * mix(1, 0.35, j),
      x = (i - 0.5) * wideAs + j * wideAs * 0.5;
    return [
      [x, q * cos(a) + r, q * sin(a)],
      [0, cos(a), sin(a)],
    ];
  });
}
// a round spot of light or shadow, dark in the middle
export function spot(r, { rx = 1, dark = 1, n = 24, lies = true } = {}) {
  const p = [0, 0, 0],
    q = [dark],
    f = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU;
    p.push(...(lies ? [r * rx * sin(a), 0, r * cos(a)] : [r * rx * sin(a), r * cos(a), 0]));
    q.push(0);
    if (i) f.push(0, ...(lies ? [i, i + 1] : [i + 1, i]));
  }
  const n3 = p.map((_, i) => (lies ? [0, 1, 0] : [0, 0, 1])[i % 3]);
  let k = 0;
  return { shape: { p, n: n3, f }, shade: () => q[k++ % q.length] };
}

export function* bench(shop, full) {
  const dice = random(1690);
  const g = gather();
  g.put(box(150, 2.4, 62, 0.35), at(0, BENCH - 1.2, -5), WALNUT);
  // under it, towards us, two drawers
  g.put(box(150, 40, 1, 0.1), at(0, BENCH - 22, 24.6), { ...WALNUT, dye: [0.3, 0.16, 0.12] });
  for (const x of [-13.5, 13.5]) {
    g.put(box(24, 6.6, 0.8, 0.25), at(x, BENCH - 7.4, 25.1), { ...WALNUT, dye: [0.5, 0.27, 0.18] });
    g.put(ball(0.8, 14, 10), at(x, BENCH - 7.4, 26.1), BRASS);
  }
  // a second board behind it, and a rail where the tools lean
  g.put(box(150, 1.5, 3, 0.3), at(0, BENCH + 0.75, -37.4), { ...WALNUT, dye: [0.34, 0.2, 0.17] });

  yield;

  /* the lamp: a foot, an arm with two joints, a tin shade */
  const l = gather(), // it throws no shadow: the light comes out of it
    [lx, ly, lz] = LAMP_AT;
  l.put(
    lathe(
      [
        [0.4, 1.3],
        [0.7, 0.9, 1],
        [2.7, 0.55],
        [2.9, 0],
      ],
      26,
    ),
    at(lx - 6, BENCH, lz - 4),
    TIN,
  );
  l.put(
    tube(
      [
        [lx - 6, BENCH, lz - 4],
        [lx - 7, 4, lz - 5],
        [lx - 7.4, 9, lz - 5.4],
      ],
      0.2,
      8,
    ),
    at(0, 0, 0),
    BRASS,
  );
  l.put(ball(0.5, 14, 10), at(lx - 7.4, 9.2, lz - 5.4), BRASS);
  l.put(
    tube(
      [
        [lx - 7.4, 9.2, lz - 5.4],
        [lx - 3.4, ly + 5.8, lz - 1.6],
        [lx - 1.7, ly + 3.8, lz + 0.35],
      ],
      0.2,
      8,
    ),
    at(0, 0, 0),
    BRASS,
  );
  const tilt = on(at(lx, ly, lz), spin(0.1, 0, 0.42));
  l.put(
    lathe(
      [
        [0, 4.05],
        [0.5, 3.9],
        [0.9, 3.6],
        [1.15, 2.6],
        [1.7, 2.1],
        [3.9, -0.6],
        [4, -0.8],
      ],
      30,
    ),
    tilt,
    TIN,
  );
  l.put(
    lathe(
      [
        [3.9, -0.8],
        [3.8, -0.6],
        [1.6, 2],
        [0, 2.2],
      ],
      30,
    ),
    tilt,
    { dye: [1, 0.78, 0.42], kind: LAMP },
  );
  l.put(ball(0.55, 14, 10), on(tilt, at(0, 4.1, 0)), BRASS);
  l.put(ball(1.05, 16, 10), on(tilt, at(0, 0.3, 0)), { dye: [1, 0.95, 0.75], kind: LAMP });

  /* what lies about */
  const early = gather(); // it is gone when the sheet is
  const lying = (x, z, turn, up = 0) => on(at(x, BENCH + up, z), spin(0, turn, 0));
  // a jar of the blue sand, tipped a little
  const jar = lying(13.2, -15.5, 0.3);
  g.put(
    lathe(
      [
        [0, 3.1],
        [1.9, 3.0],
        [2.02, 2.7],
        [2.02, 0.3],
        [1.8, 0],
      ],
      24,
    ),
    jar,
    { dye: [0.13, 0.2, 0.75], gloss: 0.9 },
  );
  g.put(
    lathe(
      [
        [2.05, 4.2],
        [2.12, 4.05],
        [2.1, 3.2],
        [2.02, 2.9],
      ],
      24,
    ),
    jar,
    GLASS,
  );
  g.put(peg(2.25, 0.6, 24, 0.2), on(at(16.8, BENCH, -12), spin(0, 0, 0)), PEAR);
  // the glue pot with its brush
  const pot = lying(-9.5, -25, 0);
  g.put(lathe([[1.9, 4], [2.15, 3.8], [2.2, 3.2], [2.6, 1.4], [2.3, 0.2], [2, 0]], 26), pot, { dye: [0.62, 0.3, 0.16], kind: METAL, gloss: 0.6 }); // prettier-ignore
  g.put(
    lathe(
      [
        [0, 3.55],
        [1.95, 3.5],
      ],
      22,
    ),
    pot,
    { dye: [0.55, 0.26, 0.06], gloss: 1 },
  );
  g.put(
    tube(
      [
        [0.6, 3.2, 0],
        [1.6, 6, -0.3],
        [2.6, 9, -0.6],
      ],
      0.2,
      8,
    ),
    pot,
    PEAR,
  );
  yield;
  // gouges in a row, blades to the wall
  for (let i = 0; i < 5; i++) {
    const m = lying(10.5 + i * 2.4, -24.5 - (i % 2), PI + 0.12 * (i - 2) + 0.05, 0.5);
    g.put(lathe([[0, 2.7], [0.5, 2.55], [0.62, 1.7], [0.42, 0.4], [0.5, -2.2], [0.36, -2.5], [0, -2.5]], 14), on(m, spin(PI / 2, 0, 0)), i % 2 ? PEAR : { ...PEAR, dye: [0.62, 0.24, 0.13] }); // prettier-ignore
    g.put(
      tube(
        [
          [0, 0, -2.4],
          [0, 0, -3.2],
          [0, 0, -7],
        ],
        (t) => 0.2 + 0.24 * t,
        8,
        { flat: 0.4 },
      ),
      m,
      STEEL,
    );
  }
  yield;
  // a pencil, and wood that has just come off
  early.put(peg(0.24, 8, 6, 0.02), on(lying(12.2, 5, 0.5, 0.24), spin(PI / 2, 0, 0)), {
    dye: [0.95, 0.62, 0.1],
    gloss: 0.7,
  });
  early.put(peg(0.24, 0.9, 6, 0.02, 0.05), on(lying(12.2, 5, 0.5, 0.24), spin(PI / 2, 0, 0), at(0, 8, 0)), { dye: [0.95, 0.82, 0.6] }); // prettier-ignore
  const PINE = { dye: [1, 0.86, 0.6], grain: 0.5, kind: 3, gloss: 0.3, along: X };
  for (let i = 0; i < (full ? 22 : 13); i++) {
    if (i % 4 === 3) yield;
    const a = dice() * TAU,
      d = 13 + dice() * 9,
      s = curl(1 + dice() * 1.6, 0.35 + dice() * 0.5, 0.8 + dice() * 0.8, 26),
      z = -4 + d * cos(a) * 1.25,
      side = d * sin(a) * 1.05,
      // to the left in front there may be words on the bench
      m = lying(z > -5 ? abs(side) : side, z, dice() * TAU, 0.05);
    // the place in front has to be free later on
    (m[11] > 0 ? early : g).put(s, m, PINE).put(backside(s), m, PINE);
  }

  /* light in the air, and the picture behind everything */
  const air = gather();
  const halo = spot(18, { lies: false, dark: 0.7 });
  // behind the shade, which stays dark before it
  air.put(halo.shape, on(at(lx + 1.5, ly - 2, lz - 5.5), spin(-0.5, 0, 0)), {
    dye: [1, 0.55, 0.2],
    kind: GLOW,
    shade: halo.shade,
  });
  const wall = gather();
  const back = card(300, 150);
  back.uv = [0, 0.25, 0.5, 0.25, 0, 0, 0.5, 0];
  wall.put(back, at(0, 52, -78), { dye: [1, 1, 1], kind: PRINT, gloss: 0 });
  // the wall behind us
  const behind = card(300, 150);
  behind.uv = [0.5, 0.25, 0, 0.25, 0.5, 0, 0, 0];
  wall.put(behind, on(at(0, 46, 96), spin(0, PI, 0)), { dye: [0.9, 0.85, 0.85], kind: PRINT, gloss: 0 });
  // and the roof, with a window in it. Whoever looks along the strings of a violin that stands looks up there
  const roof = card(260, 260, true);
  roof.uv = [0.5, 0.5, 1, 0.5, 0.5, 0, 1, 0];
  wall.put(roof, on(at(0, 112, 20), spin(PI, 0, 0)), { dye: [1, 1, 1], kind: PRINT, gloss: 0 });
  // what lies outside of them, for a window that is wide and low: the same dark everywhere
  const DARK = { dye: [0.9, 0.85, 0.95], kind: PRINT, gloss: 0 };
  for (const [w, h, m] of [
    [900, 420, at(0, 20, -79)],
    [420, 420, on(at(-190, 20, 20), spin(0, PI / 2, 0))],
    [420, 420, on(at(190, 20, 20), spin(0, -PI / 2, 0))],
  ]) {
    const plain = card(w, h);
    plain.uv = [0.488, 0.232, 0.488, 0.232, 0.488, 0.232, 0.488, 0.232];
    wall.put(plain, m, DARK);
  }

  yield;
  const s = early;
  // the clamp that holds the sheet
  s.put(peg(1.6, 0.5, 24, 0.2), at(0, BENCH, 0), BRASS);
  s.put(peg(0.42, 2.1, 14, 0.02), at(0, BENCH, 0), BRASS);
  s.put(plateShape(full), at(0, 0, 0), {
    dye: [0.97, 0.86, 0.64],
    grain: 1,
    gloss: 0.25,
    along: Z,
    fine: 1.4,
  });
  s.put(box(1.5, 0.5, 1.5, 0.2), at(0, -SHEET.thick - 0.25, 0), BRASS);
  yield;
  const table = yield* shop.build(g);
  yield;
  const sheet = yield* shop.build(s);
  yield;
  return { bench: table, sheet, lamp: shop.make(l), air: shop.make(air), wall: shop.make(wall) };
}
const backside = ({ p, n, f }) => ({
  p,
  n: n.map((v) => -v),
  f: f.map((_, i) => f[i - (i % 3) + [0, 2, 1][i % 3]]),
});
// the sheet has corners enough to swing, and round edges
function plateShape(full) {
  const { w, l, thick } = SHEET,
    [a, b] = full ? [40, 70] : [22, 38],
    top = grid(a, b, (i, j) => [
      [(i - 0.5) * w, 0, (0.5 - j) * l],
      [0, 1, 0],
    ]),
    p = top.p,
    n = top.n,
    f = top.f;
  const side = (from, to, m, many) => {
    const first = p.length / 3;
    for (let i = 0; i <= many; i++) {
      const x = mix(from[0], to[0], i / many),
        z = mix(from[1], to[1], i / many);
      p.push(x, 0, z, x, -thick, z);
      n.push(...m, ...m);
      if (i) f.push(...[0, 1, 2, 2, 1, 3].map((k) => first + (i - 1) * 2 + k));
    }
  };
  const [x, z] = [w / 2, l / 2];
  side([-x, z], [x, z], [0, 0, 1], a);
  side([x, z], [x, -z], [1, 0, 0], b);
  side([x, -z], [-x, -z], [0, 0, -1], a);
  side([-x, -z], [-x, z], [-1, 0, 0], b);
  return { p, n, f };
}

// the bow: 26 long, its own y runs along the stick, the hair looks to -z
export function* bow(shop) {
  const g = gather();
  const stick = Array.from({ length: 21 }, (_, i) => {
    const t = i / 20;
    return [0, mix(-13, 13, t), 1.05 - 0.62 * sin(PI * t) + 0.35 * max(0, t - 0.94) * 10];
  });
  g.put(
    tube(stick, (t) => mix(0.24, 0.17, t), 8),
    at(0, 0, 0),
    { dye: [0.6, 0.2, 0.08], grain: 0.4, gloss: 0.85 },
  );
  g.put(box(0.62, 1.9, 1.05, 0.14), at(0, -10.9, 0.5), { dye: [0.14, 0.1, 0.13], gloss: 0.85 });
  g.put(ball(0.2, 12, 8), on(at(0.31, -10.9, 0.5), scaled(0.3, 1, 1)), { dye: [0.95, 0.92, 0.86], gloss: 1 });
  g.put(peg(0.3, 1, 10, 0.1), at(0, -14, 1.05), { dye: [0.8, 0.8, 0.85], kind: METAL, gloss: 0.8 });
  g.put(box(0.42, 0.7, 1.3, 0.12), at(0, 12.6, 0.55), { dye: [0.6, 0.2, 0.08], gloss: 0.85 });
  g.put(box(0.5, 24, 0.1, 0.02), at(0, 0.6, 0), {
    dye: [1, 0.97, 0.88],
    gloss: 0.35,
    grain: 0.6,
    along: Y,
    fine: 6,
  });
  return yield* shop.build(g);
}

// The far end of the room, painted small and stretched, as an eye sees it that looks at something near
export function paintWall(size) {
  const small = document.createElement('canvas'),
    big = document.createElement('canvas');
  Object.assign(small, { width: 128, height: 64 });
  Object.assign(big, { width: size / 2, height: size / 4 });
  const c = small.getContext('2d'),
    dice = random(7);
  // 128 by 64 for 300 by 150: the floor of the picture is at the height of the bench
  const dusk = c.createLinearGradient(0, 0, 0, 64);
  dusk.addColorStop(0, '#120f1c');
  dusk.addColorStop(0.55, '#1a1528');
  dusk.addColorStop(0.9, '#2b1b1f');
  c.fillStyle = dusk;
  c.fillRect(0, 0, 128, 64);
  // the window: evening behind eight panes
  const sky = c.createLinearGradient(0, 16, 0, 52);
  sky.addColorStop(0, '#33498f');
  sky.addColorStop(0.55, '#7079bd');
  sky.addColorStop(1, '#eaa886');
  c.fillStyle = sky;
  c.fillRect(66, 17, 21, 32);
  c.fillStyle = '#151120';
  c.fillRect(75.8, 16, 1.2, 34);
  for (const y of [24.5, 32.5, 40.5]) c.fillRect(65, y, 23, 0.9);
  // beams under the roof
  for (const y of [4, 10.5]) {
    c.fillStyle = '#2a1a18';
    c.fillRect(0, y, 128, 2);
    c.fillStyle = '#4a2a1c';
    c.fillRect(0, y, 128, 0.5);
  }
  // violins on a line, seen as shapes
  for (const [x, k] of [
    [36, 1],
    [43.5, 1.05],
    [51, 0.95],
    [58, 1.02],
    [97, 1],
    [105, 1.05],
  ]) {
    c.fillStyle = `hsl(${14 + dice() * 12} 66% ${20 + dice() * 9}%)`;
    c.beginPath();
    c.ellipse(x, 28 * k, 2.1, 2.5, 0, 0, TAU);
    c.ellipse(x, 32.6 * k, 2.7, 3, 0, 0, TAU);
    c.rect(x - 1.5, 28 * k, 3, 4.6);
    c.rect(x - 0.4, 18, 0.8, 9);
    c.fill();
  }
  c.fillStyle = '#0d0a15';
  c.fillRect(31, 17.4, 32, 0.8);
  c.fillRect(92, 17.4, 20, 0.8);
  // a shelf with wood that dries for ten years, and jars that catch the light
  for (let i = 0; i < 40; i++) {
    c.fillStyle = `hsl(${24 + dice() * 14} ${34 + dice() * 20}% ${17 + dice() * 15}%)`;
    const x = 2 + i * 1.6;
    if (x < 64) c.fillRect(x, 43 - dice() * 3, 1.25, 11);
  }
  for (const [x, h] of [
    [91, 42],
    [95, 200],
    [99, 22],
    [103, 170],
    [108, 8],
  ]) {
    c.fillStyle = `hsl(${h} 55% 32%)`;
    c.fillRect(x, 43.5, 2.6, 5);
  }
  c.fillStyle = '#3a2119';
  c.fillRect(89, 48.6, 26, 1);
  const d = big.getContext('2d');
  d.imageSmoothingQuality = 'high';
  d.drawImage(small, 0, 0, big.width, big.height);
  return big;
}

// Under the roof, seen from below: beams, boards, and a skylight with the first stars
export function paintRoof(size) {
  const small = document.createElement('canvas'),
    big = document.createElement('canvas');
  Object.assign(small, { width: 128, height: 128 });
  Object.assign(big, { width: size / 2, height: size / 2 });
  const c = small.getContext('2d'),
    dice = random(11);
  for (let i = 0; i < 32; i++) {
    c.fillStyle = `hsl(${16 + dice() * 12} ${30 + dice() * 14}% ${7 + dice() * 5}%)`;
    c.fillRect(i * 4, 0, 4, 128);
  }
  const sky = c.createLinearGradient(0, 34, 0, 92);
  sky.addColorStop(0, '#8d86c8');
  sky.addColorStop(0.5, '#4a5fae');
  sky.addColorStop(1, '#2b3f86');
  c.fillStyle = '#4a2c1c';
  c.fillRect(33, 31, 62, 64);
  c.fillStyle = sky;
  c.fillRect(36, 34, 56, 58);
  c.fillStyle = '#ffffff';
  for (let i = 0; i < 26; i++) c.fillRect(37 + dice() * 54, 35 + dice() * 56, 0.7, 0.7);
  c.fillStyle = '#23150f';
  for (const x of [53.6, 72.4]) c.fillRect(x, 33, 1.8, 60);
  c.fillRect(35, 62, 58, 1.8);
  for (const y of [14, 106]) {
    c.fillStyle = '#331e14';
    c.fillRect(0, y, 128, 8);
    c.fillStyle = '#6a3a20';
    c.fillRect(0, y, 128, 1.2);
  }
  const d = big.getContext('2d');
  d.imageSmoothingQuality = 'high';
  d.drawImage(small, 0, 0, big.width, big.height);
  return big;
}
