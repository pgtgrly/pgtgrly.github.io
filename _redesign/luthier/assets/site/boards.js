/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the words lie on: the back of a violin, a sheet of fresh spruce, the paper label, the front of the bench. They belong
// to the page and not to the room: one unit is UNIT px, y goes up, and a camera in front of the window moves with the page, so
// wood and words can't slip against each other. The page's own measure of a stop says how large each one is.
//
//   const b = boards(shop, full);
//   b.build(s)                 after a layout. Only what has changed is cut again
//   b.eye(s)                   the camera
//   b.place(s, k, more)        where the board of stop k is now
//   b.back, b.front, b.sheet, b.label, b.shades[k]
import { gather, cutting, tube, box, grid, at, on, scaled, ball, METAL, SHADE, CLOTH, Y } from './solids.js';
import { fhole } from './fiddle.js';
import { SHEET } from './sand.js';
import { seen } from './view.js';
import { max, min, abs, hypot, cos, sin, PI, TAU, ease, clip, mix } from './paintbox.js';

export const UNIT = 40; // px
const FAR = 44; // how far the eye is away, in units

const MAPLE = {
    dye: [0.45, 0.125, 0.05],
    grain: 0.3,
    flame: 1.5,
    gloss: 0.6,
    along: Y,
    fine: 0.8,
    tight: 2.3,
  },
  SPRUCE = { dye: [0.98, 0.88, 0.67], grain: 0.85, gloss: 0.18, along: Y, fine: 1.1 };

// a line round something, moved out by `far`, as a soft shadow
function shade(line, far, dark = 0.8) {
  const p = [],
    n = [],
    f = [],
    a = [],
    N = line.length;
  line.forEach(([x, y], i) => {
    const b = line[(i + N - 1) % N],
      c = line[(i + 1) % N],
      l = hypot(c[0] - b[0], c[1] - b[1]) || 1,
      nx = (c[1] - b[1]) / l,
      ny = -(c[0] - b[0]) / l;
    for (const [k, v] of [[-0.3, 1], [0.35, 0.62], [1, 0]]) (p.push(x + nx * far * k, y + ny * far * k, 0), n.push(0, 0, 1), a.push(v * dark)); // prettier-ignore
    const m = i * 3,
      q = ((i + 1) % N) * 3;
    f.push(m, m + 1, q, m + 1, q + 1, q, m + 1, m + 2, q + 1, m + 2, q + 2, q + 1);
  });
  let k = 0;
  return [
    { p, n, f },
    { dye: [0.12, 0.05, 0.1], kind: SHADE, shade: () => a[k++] },
  ];
}
// what lies flat and looks up, stood up to look at us
const facing = ({ p, n, f, rim }) => {
  const turned = (v) => v.map((_, i) => [v[i], -v[i + 1], v[i - 1]][i % 3]);
  return { p: turned(p), n: turned(n), f, rim };
};

// Where the figures of the third stop are drawn on their plank: how large one unit of the sheet is there, and its middle
export function drawing(f, W, H) {
  const broad = W > H && W >= 700,
    v = broad ? { x: W * 0.52, y: H * 0.06, w: W * 0.44, h: H * 0.86 } : f.view,
    k = min((v.w * 0.93) / SHEET.l, (v.h * (broad ? 0.54 : 0.56)) / SHEET.w) / UNIT;
  return {
    k,
    cx: (v.x + v.w / 2) / UNIT,
    cy: -(v.y + v.h - (broad ? 0.1 * v.h : 4)) / UNIT + (SHEET.w / 2) * k,
  };
}

export function boards(shop, full) {
  const made = {},
    keys = {};
  const b = { shades: {}, hole: null };

  // half the breadth of the back at y px under its top. The shoulders are round, however long it is
  function waist(y, h, half, round) {
    const end = min(y, h - y);
    if (end <= 0) return end;
    const e = end < round ? Math.sqrt(1 - (1 - end / round) ** 2) : 1,
      t = y / h,
      dip = t > 0.3 && t < 0.66 ? 0.5 - 0.5 * cos(((t - 0.3) / 0.36) * TAU) : 0,
      horn = 0.05 * (Math.exp(-(((t - 0.3) / 0.018) ** 2)) + Math.exp(-(((t - 0.66) / 0.018) ** 2)));
    return half * (e - 0.15 * dip + horn);
  }
  function* back(f, W) {
    const { x, w, y, h } = f.board,
      narrow = W < 760;
    const half = (narrow ? W * 0.64 : w * 0.72) / UNIT,
      up = narrow ? 74 : 92,
      top = y - up,
      long = (h + up + (narrow ? 96 : 84)) / UNIT,
      mid = (x + w / 2) / UNIT,
      round = (narrow ? 210 : 190) / UNIT;
    const far = (px, pz) => {
      const s = (waist(pz + 0.2, long, half, round) - waist(pz - 0.2, long, half, round)) / 0.4;
      return (abs(px) - waist(pz, long, half, round)) / hypot(1, min(5, abs(s)));
    };
    const high = (px, pz) =>
      0.55 * ease(clip(-far(px, pz) / 3.2)) - 0.1 * Math.exp(-(((-far(px, pz) - 0.55) / 0.2) ** 2));
    const g = gather(),
      step = full ? 0.22 : 0.34;
    const sheet = facing(yield* cutting({ x0: -half * 1.1, x1: half * 1.1, z0: -0.2, z1: long + 0.2, step, far, high, thick: 0.6, under: 0 })); // prettier-ignore
    const m = at(mid, -top / UNIT, -0.55);
    g.put(sheet, m, MAPLE);
    const line = (inset, n = full ? 110 : 60) => {
      const out = [];
      for (const s of [1, -1])
        for (let i = 0; i <= n; i++) {
          const k = s > 0 ? i / n : 1 - i / n,
            q = 0.5 - 0.5 * cos(PI * k),
            z = inset + q * (long - 2 * inset);
          out.push([s * max(0, waist((q * long), long, half, round) - inset), z]); // prettier-ignore
        }
      return out;
    };
    yield;
    for (const [inset, r, dye] of [[0.34, 0.035, [0.1, 0.04, 0.03]], [0.42, 0.03, [0.8, 0.5, 0.22]], [0.5, 0.035, [0.1, 0.04, 0.03]]]) // prettier-ignore
      g.put(tube(line(inset).map(([px, z]) => [px, -z, high(px, z) + 0.045]), r, 4, { closed: true }), m, { dye, gloss: 0.6 }); // prettier-ignore
    yield;
    // a thick round edge that the light runs along
    g.put(tube(line(0.02).map(([px, z]) => [px, -z, -0.16]), 0.2, 8, { closed: true }), m, { ...MAPLE, dye: [0.66, 0.24, 0.08] }); // prettier-ignore
    yield;
    const d = gather();
    d.put(...shade(line(0).map(([px, z]) => [px, -z]), 1.9), m); // prettier-ignore
    return [g, d];
  }

  /* The sheet: pale from side to side. Further down it has a sound hole, and that is the way on */
  function* sheet(f, W, H, next) {
    const g = gather(),
      wideAs = (W + 160) / UNIT,
      up = H * 0.16,
      free = next.top - f.end - H, // px between the last line of this stop and the first of the next
      long = max(300, H * 0.86),
      gap = f.high + free * 0.5 + H * 0.04;
    b.hole = { x: W / 2, y: gap, long };
    const x0 = -80 / UNIT,
      x1 = x0 + wideAs,
      top = up / UNIT,
      end = -(gap + H * 1.6) / UNIT,
      hx = W / 2 / UNIT,
      hy = -gap / UNIT,
      L = long / UNIT,
      cut = { x0: hx - L * 0.26, x1: hx + L * 0.26, y0: hy - L * 0.56, y1: hy + L * 0.56 };
    const flat = (a, c, e, h, many = 1) =>
      grid(1, many, (i, j) => [
        [mix(a, e, i), mix(c, h, j), 0],
        [0, 0, 1],
      ]);
    const wood = { ...SPRUCE, from: [2, 0, 5] };
    // the plank round the piece with the hole
    g.put(flat(x0, cut.y1, x1, top, 4), at(0, 0, 0), wood);
    g.put(flat(x0, end, x1, cut.y0), at(0, 0, 0), wood);
    g.put(flat(x0, cut.y0, cut.x0, cut.y1), at(0, 0, 0), wood);
    g.put(flat(cut.x1, cut.y0, x1, cut.y1), at(0, 0, 0), wood);
    yield;
    const hole = yield* cutting({
      x0: cut.x0 - hx,
      x1: cut.x1 - hx,
      z0: -(cut.y1 - hy),
      z1: -(cut.y0 - hy),
      step: L / (full ? 110 : 64),
      far: (x, z) => -fhole(x, z, L * 0.92),
      thick: 0.75,
      under: 0,
    });
    g.put(facing(hole), at(hx, hy, 0), { ...wood, from: [2 + hx * wood.fine, hy, 5] });
    // the end of the plank, where the years show
    g.put(box(wideAs, 0.75, 0.7, 0.05), at((x0 + x1) / 2, top - 0.3, -0.37), {
      ...wood,
      dye: [0.86, 0.66, 0.42],
    });
    // somebody has marked with a pencil how far the sand may go. The lines run past the corners, as they do
    const { k, cx, cy } = drawing(f, W, H),
      a = (SHEET.l / 2) * k + 0.03,
      c = (SHEET.w / 2) * k + 0.03,
      thin = 0.02,
      LEAD = { dye: [0.5, 0.45, 0.46], grain: 0.2, gloss: 0.1, along: Y };
    for (const [p, q, r, t] of [
      [-a - 0.5, c, a + 0.32, c],
      [-a - 0.28, -c, a + 0.55, -c],
      [-a, -c - 0.4, -a, c + 0.26],
      [a, -c - 0.24, a, c + 0.44],
    ])
      g.put(flat(cx + p - (p === r) * thin, cy + q - (q === t) * thin, cx + r + (p === r) * thin, cy + t + (q === t) * thin), at(0, 0, 0.012), LEAD); // prettier-ignore
    const d = gather();
    d.put(
      ...shade(
        [
          [x0, top],
          [x1, top],
          [x1, top - 3],
          [x0, top - 3],
        ],
        2.2,
      ),
      at(0, 0, -0.7),
    );
    return [g, d];
  }

  /* The label: paper, printed long ago, and it has come loose at the corners */
  function* label(f, W) {
    yield;
    const { x, w, y, h } = f.board,
      [a, c, e, d] = [
        (x + (W < 760 ? 9 : 0)) / UNIT,
        -(y - 6) / UNIT,
        (w - (W < 760 ? 18 : 0)) / UNIT,
        (h + 10) / UNIT,
      ];
    const bend = (i, j) => {
      const corner = (p, q) => max(0, 1 - hypot((i - p) * e, (j - q) * d) / 2.4) ** 2;
      return 0.9 * corner(1, 0) + 1.25 * corner(0, 1) + 0.35 * corner(0, 0) + 0.1 * corner(1, 1);
    };
    const rough = (k) => 0.035 * sin(k * 71) + 0.03 * sin(k * 173 + 1);
    const g = gather(),
      n = full ? 40 : 26;
    const paper = grid(n, n, (i, j) => {
      const z = bend(i, 1 - j),
        q = 0.01,
        dx = (bend(i + q, 1 - j) - bend(i - q, 1 - j)) / (2 * q * e),
        dy = -(bend(i, 1 - j - q) - bend(i, 1 - j + q)) / (2 * q * d),
        l = hypot(dx, dy, 1);
      return [
        [a + i * e + (i === 0 || i === 1 ? rough(j * 9) : 0) - z * 0.4 * (i - 0.5), c - (1 - j) * d + (j === 0 || j === 1 ? rough(i * 7) : 0), z], // prettier-ignore
        [-dx / l, dy / l, 1 / l],
      ];
    });
    g.put(paper, at(0, 0, 0), {
      dye: [0.97, 0.89, 0.7],
      kind: CLOTH,
      gloss: 0,
      grain: 0.16,
      along: Y,
      fine: 4,
    });
    // the printer's double line round it
    const ink = { dye: [0.45, 0.2, 0.1], gloss: 0, kind: CLOTH };
    for (const [q, r] of [
      [0.17, 0.028],
      [0.27, 0.012],
    ]) {
      const ring = [
        [a + q, c - q],
        [a + e - q, c - q],
        [a + e - q, c - d + q],
        [a + q, c - d + q],
      ];
      ring.forEach(([p0, q0], i) => {
        const [p1, q1] = ring[(i + 1) % 4];
        const line = Array.from({ length: 15 }, (_, k) => {
          const px = mix(p0, p1, k / 14),
            py = mix(q0, q1, k / 14);
          return [px, py, bend((px - a) / e, (c - py) / d) + 0.012];
        });
        g.put(tube(line, r, 4, { up: [0, 0, 1], flat: 0.3 }), at(0, 0, 0), ink);
      });
    }
    const s = gather();
    s.put(
      ...shade(
        [
          [a, c],
          [a + e, c],
          [a + e, c - d],
          [a, c - d],
        ],
        1.5,
        0.75,
      ),
      at(0.1, -0.2, -0.05),
    );
    return [g, s];
  }

  /* The front of the bench. The words are cut into it */
  function* front(f, W, H) {
    yield;
    const g = gather(),
      { y } = f.board,
      top = -(y - 16) / UNIT,
      long = (max(f.high - y, H) + 200) / UNIT,
      wideAs = (W + 240) / UNIT,
      mid = W / 2 / UNIT;
    const WALNUT = {
      dye: [0.36, 0.17, 0.11],
      grain: 0.75,
      gloss: 0.42,
      along: [1, 0, 0],
      fine: 0.45,
      from: [4, 1, 2],
    };
    g.put(box(wideAs, 0.9, 1.4, 0.24), at(mid, top - 0.2, 0), { ...WALNUT, dye: [0.6, 0.33, 0.2] });
    g.put(box(wideAs, long, 0.5, 0.02), at(mid, top - 0.6 - long / 2, -0.4), WALNUT);
    const s = gather();
    const x = wideAs / 2;
    s.put(
      ...shade(
        [
          [-x, 0],
          [x, 0],
          [x, -0.5],
          [-x, -0.5],
        ],
        1.1,
        0.8,
      ),
      at(mid, top - 0.45, -0.12),
    );
    // two screws of the vice, where there is room for them
    if (W >= 760)
      for (const q of W < 1300 ? [0.74, 0.93] : [0.62, 0.9]) g.put(ball(0.55, 20, 12), on(at((W * q) / UNIT, top - 3.4, 0), scaled(1, 1, 0.5)), { dye: [0.9, 0.66, 0.3], kind: METAL, gloss: 0.7 }); // prettier-ignore
    return [g, s];
  }

  const PIECES = { 1: ['back', back], 2: ['sheet', sheet], 3: ['label', label], 4: ['front', front] };
  return Object.assign(b, {
    *build(s) {
      for (const [k, [name, cut]] of Object.entries(PIECES)) {
        const f = s.frames[k];
        if (!f?.board) continue;
        const next = s.frames[+k + 1] ?? f,
          key = [s.W, s.H, f.board.x, f.board.y, f.board.w, f.board.h, f.high, next.top - f.end]
            .map(Math.round)
            .join();
        if (keys[k] === key) continue;
        keys[k] = key;
        const [g, d] = yield* cut(f, s.W, s.H, next);
        yield;
        const bytes = yield* g.work();
        yield;
        made[k] = b[name] = shop.make(bytes, made[k]);
        b.shades[k] = shop.make(d, b.shades[k]);
        f.e.classList.add('made'); // until then the page itself has something dark or pale under the words
        yield;
      }
    },
    eye: ({ W, H }) => seen([W / 2 / UNIT, -H / 2 / UNIT, FAR, 0, 0, W / 2 / UNIT / FAR, 0, 0], W, H),
    top: (s, k) => s.frames[k].top - s.y,
    // seen at all?
    near(s, k) {
      const f = s.frames[k],
        y = f.top - s.y;
      const above = { 1: 40, 2: s.H * 0.3, 3: 60, 4: 60 }[k],
        below = { 1: 140, 2: s.H * 9, 3: 60, 4: s.H }[k];
      return y + (k === 2 ? 0 : (f.board?.y ?? 0)) - above < s.H && y + f.high + below > 0;
    },
    place: (s, k) => at(0, -(s.frames[k].top - s.y) / UNIT, 0),
  });
}
