/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The plan of the board, in millimetres. One for wide screens and one for tall ones; x runs to the right, z towards you.
import { rng, clamp } from './kit/shape.js';
import { Router } from './route.js';
import { write } from './kit/strokes.js';
import { tiles } from './speller.js';

/* where the camera stops: the middle of the view, how much of the board it must show, how far it leans */
export const STOPS = {
  wide: [
    { x: 1, z: 6, w: 164, h: 105, tilt: 25, yaw: 0, blur: 6 },
    { x: 156, z: 62, w: 118, h: 72, tilt: 31, yaw: -5 },
    { x: 132, z: 168, w: 158, h: 100, tilt: 23, yaw: 0, blur: 2.4 },
    { x: 8, z: 160, w: 124, h: 74, tilt: 29, yaw: 5 },
    { x: 8, z: 262, w: 126, h: 76, tilt: 27, yaw: 0 },
    { x: 134, z: 268, w: 128, h: 78, tilt: 31, yaw: -4 },
  ],
  tall: [
    { x: 0, z: 5, w: 65, h: 137, tilt: 17, yaw: 0, blur: 5 },
    { x: 0, z: 152, w: 62.5, h: 126, tilt: 21, yaw: 0 },
    { x: 0, z: 301, w: 64, h: 137, tilt: 14, yaw: 0, blur: 2 },
    { x: 0, z: 450, w: 62.5, h: 126, tilt: 19, yaw: 0 },
    { x: 0, z: 600, w: 62.5, h: 128, tilt: 17, yaw: 0 },
    // Split the spare space between the top row and the last socket on shorter screens.
    { x: -2, z: 758, w: 62.5, h: 126, tilt: 21, yaw: 0 },
  ],
};
/* the words: left, top, height above the board, width, size of the letters. Real text, laid on the board by the browser. */
export const TEXT = {
  wide: {
    bio: [-70.5, 40.6, 0, 86, 4.1],
    how: [20, 38.4, 0, 57, 2.02],
    chip: [124, 47, 4.4, 58, 2.6],
    shop: [63, 181, 0, 64, 2.22],
    next: [136.5, 145, 3.25, 61, 2.3],
    talks: [-39, 133.5, 5.5, 95, 2.7],
    blog: [-34.5, 237.6, 3.2, 87, 2.3],
    links: [76, 236, 0, 62, 8],
  },
  tall: {
    bio: [-28.6, 38.4, 0, 57, 4.2],
    how: [-28.6, 54.6, 0, 57, 2.6],
    chip: [-22, 130, 4.4, 45, 3],
    shop: [-28.6, 279.6, 0, 57.4, 2.6],
    next: [-26.6, 323.65, 3.25, 54, 2.56],
    talks: [-22.6, 424, 5.5, 46, 2.62],
    blog: [-19, 560.6, 3.2, 40.2, 2.56],
    links: [-28.6, 703, 0, 34, 7.2],
  },
};
// the letter tiles stand in a row of sockets: x, z, size. Five at full size, or more of them smaller
const FEW = Math.min(1, 5 / Math.max(1, tiles.length)),
  row = (x, z, step, size) =>
    tiles.map(({ i }) => [x + (i - (tiles.length - 1) / 2) * step * FEW, z, size * FEW]),
  // and the late ones lie about until they are plugged in: x, z, turn
  loose = (a, b) =>
    tiles
      .filter((l) => l.late)
      .map((_, i) => {
        const [x, z, r] = i % 2 ? b : a,
          pile = Math.floor(i / 2);
        return [x + pile * 2.5, z + pile * 9 * FEW, r - pile * 0.3];
      });
export const BIG = {
  wide: {
    chip: [152, 60, 70, 44],
    screen: [8, 158, 108, 60],
    memory: [8, 262, 110, 70],
    studio: [92, 149, 54],
    plate: [168, 168, 70, 92],
    tiles: row(165.2, 133, 13.5, 11.8),
    loose: loose([150.5, 201, 0.22], [165.5, 203.5, -0.16]),
    crew: [
      [176.4, 196.6, 0.74],
      [192.6, 192.4, 0.86],
    ],
    glow: [156, 180],
  },
  tall: {
    chip: [0, 146, 54, 58],
    screen: [0, 452, 57, 82],
    memory: [0, 599, 60, 100],
    studio: [-7.5, 259.5, 41],
    plate: [0, 340.5, 59, 58],
    tiles: row(0, 317.6, 11.2, 9.7),
    loose: tiles
      .filter((t) => t.late)
      .map((_, i) => [17.3 + (i % 2) * 8.2, 253.1 + Math.floor(i / 2) * FEW * 11.6, i % 2 ? -0.12 : 0.15]),
    crew: [
      [17.3, 274.7, 0.307],
      [26.4, 274.2, 0.34],
    ],
    glow: [0, 340],
  },
};
const EDGE = { wide: [-96, -64, 226, 330], tall: [-47, -78, 47, 838] };
const HUB = {
  wide: [
    [84, 34],
    [111, 34],
    [127.4, 172],
    [2, 197],
    [-62, 234],
    [120, 236],
  ],
  tall: [
    [-24, 72],
    [24, 192],
    [27, 276],
    [-24, 400],
    [24, 535],
    [-22, 684],
  ],
};
// the parts with a place of their own: kind, x, z, quarter turns, colour
const RUBY = '#ff2b3a',
  AMBER = '#ffa01e',
  LIME = '#7dff3a',
  MINT = '#2bffb0',
  ICE = '#4fd0ff',
  BLUE = '#3d6bff',
  VIOLET = '#b05cff',
  PINK = '#ff4fa3',
  WHITE = '#fff0d8';
export const HUES = [RUBY, AMBER, LIME, MINT, ICE, BLUE, VIOLET, PINK, WHITE];
const PLACED = {
  wide: [
    ['jack', 69, 7.5, 0],
    ['fuse', 44.5, 7.5, 0],
    ['seg', 67, 25.5, 0],
    ['valve', 39, 25, 0],
    ['led', 82, 24, 1, MINT],
    ['xtal', 108, 48, 1],
    ['elco', 107, 70, 1],
    ['elco', 107, 82, 1],
    ['coil', 203, 48, 0],
    ['drum', 204, 68, 0],
    ['led', 199, 82, 0, RUBY],
    ['led', 209, 82, 0, AMBER],
    ['axial', 140, 96, 0],
    ['axial1', 160, 96, 0],
    ['axial2', 180, 96, 0],
    ['tant', 128, 29, 0],
    ['so8', 146, 28, 0],
    ['so8', 160, 28, 0],
    ['tant', 176, 29, 0],
    ['trim', 193, 29, 0],
    ['elco', 127, 146, 1],
    ['led', 126, 160, 1, VIOLET],
    ['led', 62, 172, 1, PINK],
    ['elco', 211, 140, 1],
    ['led', 211, 156, 1, ICE],
    ['tant', 62, 122, 0],
    ['xtal', 122, 126, 0],
    ['mic', -55, 142, 1],
    ['tact', -54, 160, 0],
    ['tact', -54, 174, 0],
    ['trim', 30, 200, 0],
    ['axial', -20, 200, 0],
    ['axial2', -42, 199, 0],
    ['led', 46, 199, 0, LIME],
    ['so8', -58, 250, 1],
    ['so8', -58, 264, 1],
    ['xtal', -58, 284, 1],
    ['tant', 72, 250, 1],
    ['elco', 73, 266, 1],
    ['led', 73, 282, 1, BLUE],
    ['axial1', -20, 304, 0],
    ['axial', 6, 304, 0],
    ['axial2', 32, 304, 0],
    ['bulb', 179, 249, 0],
    ['coil', 151, 248, 1],
    ['usb', 84, 268, 0],
    ['hdr', 108, 268, 0],
    ['sma', 132, 268, 0],
    ['term', 156, 270, 0],
    ['din', 181, 272, 0],
    ['led', 194, 246, 1, RUBY],
  ],
  tall: [
    ['jack', 24, 18, 0],
    ['fuse', 4, 31.5, 0],
    ['seg', 6, 17, 0],
    ['valve', -20.5, 22.4, 1],
    ['coil', -15, 98, 1],
    ['elco', 7, 97, 0],
    ['elco', 21, 97, 0],
    ['drum', -21, 196, 0],
    ['xtal', -3, 194, 0],
    ['led', 13, 194, 0, AMBER],
    ['axial', -20, 184, 0],
    ['axial2', 2, 184, 0],
    ['elco', 23, 226, 1],
    ['led', -25, 230, 0, PINK],
    ['mic', -20, 394, 0],
    ['tact', -4, 393, 0],
    ['trim', 12, 393, 0],
    ['led', 25, 393, 0, LIME],
    ['axial1', -14, 503, 0],
    ['axial', 12, 503, 0],
    ['so8', -21, 541, 0],
    ['so8', -7, 541, 0],
    ['xtal', 8, 540, 0],
    ['tant', -20, 656, 0],
    ['elco', -4, 657, 0],
    ['axial2', 15, 656, 0],
    ['bulb', 15, 708, 0],
    ['usb', -19, 733, 0],
    ['hdr', -19, 750, 0],
    ['sma', -19, 766, 0],
    ['term', -19, 786, 0],
    ['din', -19, 805, 0],
    ['led', 24, 742, 1, RUBY],
    ['drum', 22, 780, 0],
  ],
};
export const PORTS = ['usb', 'hdr', 'sma', 'term', 'din'];

/* the name, as wide copper: every stroke goes straight or at a slant, the way traces do */
export function letters(layout) {
  const wide = layout === 'wide',
    rows = wide
      ? [
          ['PRANAV', -70.4, -36.6, 19.8, 32, 4.4, 3.05],
          ['GARG', -70.4, 3, 19.8, 32, 4.4, 3.05],
        ]
      : [
          ['PRANAV', -28.4, -54, 8.1, 30, 1.65, 1.32],
          ['GARG', -28.4, -19, 13, 30, 1.6, 1.85],
        ],
    out = [];
  let n = 0;
  for (const [word, X, Z, W, H, gap, hw] of rows)
    [...word].forEach((c, i) => {
      const w = W - hw * 2,
        h = H - hw * 2,
        x0 = X + i * (W + gap) + hw,
        z0 = Z + hw,
        b = Math.min(w * 0.3, h * 0.3),
        m = h * 0.55,
        k = w * 0.36,
        S = {
          P: [
            [
              [0, h],
              [0, 0],
              [w - b, 0],
              [w, b],
              [w, m - b],
              [w - b, m],
              [0, m],
            ],
          ],
          R: [
            [
              [0, h],
              [0, 0],
              [w - b, 0],
              [w, b],
              [w, m - b],
              [w - b, m],
              [0, m],
            ],
            [
              [w * 0.38, m],
              [w, m + Math.min(w * 0.62, (h - m) * 0.7)],
              [w, h],
            ],
          ],
          A: [
            [
              [0, h],
              [0, Math.max(k, h * 0.2)],
              [k, 0],
              [w - k, 0],
              [w, Math.max(k, h * 0.2)],
              [w, h],
            ],
            [
              [0, h * 0.62],
              [w, h * 0.62],
            ],
          ],
          N: [
            [
              [0, h],
              [0, 0],
              [w, h],
              [w, 0],
            ],
          ],
          V: [
            [
              [0, 0],
              [0, h * 0.34],
              [w / 2, h],
              [w, h * 0.34],
              [w, 0],
            ],
          ],
          G: [
            [
              [w, b + h * 0.07],
              [w, b],
              [w - b, 0],
              [b, 0],
              [0, b],
              [0, h - b],
              [b, h],
              [w - b, h],
              [w, h - b],
              [w, h * 0.54],
              [w * 0.5, h * 0.54],
            ],
          ],
        }[c];
      for (const s of S) out.push({ n, hw, pts: s.map((p) => [x0 + p[0], z0 + p[1]]) });
      n++;
    });
  return out;
}

const turned = (r, x, z) => (r === 1 ? [z, -x] : r === 2 ? [-x, -z] : r === 3 ? [-z, x] : [x, z]);
export class Board {
  // spec: what each kind of part measures and where its pins are
  constructor(layout, spec) {
    this.layout = layout;
    this.spec = spec;
    const E = (this.edge = EDGE[layout]),
      big = (this.big = BIG[layout]);
    this.hub = HUB[layout];
    this.stops = STOPS[layout];
    this.text = TEXT[layout];
    const R = (this.router = new Router(E[0], E[1], E[2] - E[0], E[3] - E[1]));
    this.letters = letters(layout);
    this.parts = [];
    this.nets = [];
    this.fans = [];
    this.keep = [];
    R.rect(E[0], (E[1] + E[3]) / 2, 2.4, 999, 1);
    R.rect(E[2], (E[1] + E[3]) / 2, 2.4, 999, 1);
    R.rect((E[0] + E[2]) / 2, E[1], 999, 2.4, 1);
    R.rect((E[0] + E[2]) / 2, E[3], 999, 2.4, 1);
    const L = this.letters,
      by = {};
    for (const l of L)
      for (const [x, z] of l.pts) {
        const b = (by[l.n] ||= [1e9, 1e9, -1e9, -1e9, l.hw]);
        b[0] = Math.min(b[0], x);
        b[1] = Math.min(b[1], z);
        b[2] = Math.max(b[2], x);
        b[3] = Math.max(b[3], z);
      }
    for (const b of Object.values(by))
      this.block(
        (b[0] + b[2]) / 2,
        (b[1] + b[3]) / 2,
        (b[2] - b[0]) / 2 + b[4] + 0.9,
        (b[3] - b[1]) / 2 + b[4] + 0.9,
      );
    for (const [k, w, d] of [
      ['chip', 6, 6],
      ['screen', 3, 5],
      ['memory', 5, 7],
      ['plate', 1, 1],
    ]) {
      const [x, z, a, b] = big[k];
      this.block(x, z, (a + w) / 2, (b + d) / 2);
    }
    this.block(big.studio[0], big.studio[1], big.studio[2] / 2 + 1.5, big.studio[2] / 2 + 1.5);
    if (layout === 'tall') for (const [x, z] of big.loose) this.block(x, z, 7, 7);
  }
  block(x, z, hw, hd) {
    this.router.rect(x, z, hw, hd, 1);
    this.keep.push([x - hw, z - hd, x + hw, z + hd]);
  }
  // the words are blocked out once the browser knows how tall they are
  words(list) {
    for (const [x, z, w, d] of list) this.block(x + w / 2, z + d / 2, w / 2 + 1.2, d / 2 + 1);
    this.fill();
    this.wire();
  }
  half(p) {
    const s = this.spec[p.kind];
    return p.r % 2 ? [s.d, s.w] : [s.w, s.d];
  }
  free(x, z, w, d, me, gap = 0, above = false) {
    const E = this.edge;
    if (x - w < E[0] + 3 || x + w > E[2] - 3 || z - d < E[1] + 3 || z + d > E[3] - 3) return false;
    for (const k of this.keep) if (x + w > k[0] && x - w < k[2] && z + d > k[1] && z - d < k[3]) return false;
    if (above) return true;
    for (const p of this.parts)
      if (p !== me) {
        const [a, b] = this.half(p);
        if (Math.abs(p.x - x) < a + w + gap && Math.abs(p.z - z) < b + d + gap) return false;
      }
    return true;
  }
  add(kind, x, z, r = 0, hue = null, fixed = false) {
    const p = {
      id: this.parts.length,
      kind,
      x,
      z,
      r,
      hue,
      X: x,
      Z: z,
      y: 0,
      vy: 0,
      tx: 0,
      tz: 0,
      sec: this.section(x, z),
      nets: [],
      fixed,
      on: 1,
      seed: Math.random(),
    };
    this.parts.push(p);
    return p;
  }
  section(x, z) {
    let b = 0,
      m = 1e9;
    this.stops.forEach((s, i) => {
      const d = Math.max(Math.abs(x - s.x) / s.w, Math.abs(z - s.z) / s.h);
      if (d < m) {
        m = d;
        b = i;
      }
    });
    return b;
  }
  fill() {
    // the big parts first, then small ones wherever there is room
    const r = rng(this.layout === 'wide' ? 11 : 5);
    for (const [k, x, z, t, c] of PLACED[this.layout]) {
      const p = this.add(k, x, z, t, c, ['jack'].includes(k) || PORTS.includes(k));
      p.seed = r();
    }
    const E = this.edge,
      wide = this.layout === 'wide',
      bag = [
        'res',
        'mlcc',
        'chipled',
        'res',
        'mlcc',
        'chipled',
        'res',
        'so8',
        'chipled',
        'mlcc',
        'axial',
        'tant',
        'led',
        'mlcc',
        'axial1',
        'res',
        'chipled',
        'axial2',
        'elco',
      ];
    let n = 0;
    for (let i = 0; i < (wide ? 2600 : 1800) && n < (wide ? 150 : 96); i++) {
      const k = bag[n % bag.length],
        x = E[0] + 6 + r() * (E[2] - E[0] - 12),
        z = E[1] + 6 + r() * (E[3] - E[1] - 12),
        t = r() < 0.5 ? 1 : 0,
        s = this.spec[k],
        w = t ? s.d : s.w,
        d = t ? s.w : s.d;
      if (this.parts.length && !this.free(x, z, w + 0.8, d + 0.8, null, 2.1)) continue;
      if (
        !this.stops.some((q) => Math.abs(q.x - x) < q.w * 0.72 && Math.abs(q.z - z) < q.h * 0.85) &&
        r() < 0.45
      )
        continue;
      const p = this.add(
        k,
        Math.round(x * 2) / 2,
        Math.round(z * 2) / 2,
        t,
        HUES[Math.floor(r() * HUES.length)],
      );
      p.seed = r();
      n++;
    }
    for (const p of this.parts) {
      const [a, b] = this.half(p);
      this.router.rect(p.x, p.z, a + 0.5, b + 0.5, 1);
    }
  }
  pin(e) {
    if (!e.p) return [e.x, e.z];
    const s = this.spec[e.p.kind].pins[e.i],
      [x, z] = turned(e.p.r, s[0], s[1]);
    return [e.p.x + x, e.p.z + z];
  }
  wire() {
    // the main line first, then every part joins the nearest thing already on its part of the board
    const H = this.hub.map((h) => ({ x: h[0], z: h[1] })),
      of = (k) => this.parts.find((p) => p.kind === k),
      jack = of('jack'),
      fuse = of('fuse'),
      lamp = of('bulb'),
      net = (a, b, o) => {
        const n = {
          id: this.nets.length,
          a,
          b,
          w: 0.3,
          bus: -1,
          sec: 0,
          cut: -1,
          front: 1e3,
          path: null,
          len: 0,
          dead: false,
          ...o,
        };
        this.nets.push(n);
        for (const e of [a, b]) if (e.p) e.p.nets.push(n);
        return n;
      };
    this.first = net({ p: jack, i: 0 }, { p: fuse, i: fuse.x < jack.x ? 1 : 0 }, { w: 0.75, sec: 0, bus: 0 });
    net({ p: fuse, i: fuse.x < jack.x ? 0 : 1 }, H[0], { w: 0.75, sec: 0, bus: 0 });
    for (let i = 1; i < 6; i++) net(H[i - 1], H[i], { w: 0.75, sec: i, bus: i });
    net(H[5], { p: lamp, i: 0 }, { w: 0.75, sec: 5 });
    for (let s = 0; s < 6; s++) {
      const got = [{ ...H[s], used: 0 }],
        left = this.parts
          .filter((p) => p.sec === s && p !== jack && p !== lamp && this.spec[p.kind].pins.length)
          .sort((a, b) => Math.hypot(a.x - H[s].x, a.z - H[s].z) - Math.hypot(b.x - H[s].x, b.z - H[s].z));
      for (const p of left) {
        const pins = this.spec[p.kind].pins.map((_, i) => ({ p, i, used: 0 }));
        if (p !== fuse) {
          let best = null,
            m = 1e9;
          for (const g of got) {
            const [gx, gz] = this.pin(g);
            for (const q of pins) {
              const [x, z] = this.pin(q),
                d = Math.hypot(x - gx, z - gz) + g.used * 9;
              if (d < m) {
                m = d;
                best = [g, q];
              }
            }
          }
          best[0].used++;
          best[1].used++;
          net(best[0], best[1], { sec: s });
        }
        got.push(...pins);
      }
    }
    for (const n of this.nets)
      n.w = n.bus >= 0 ? 0.75 : n.sec === 5 && n.b.p === lamp ? 0.75 : 0.24 + (0.16 * ((n.id * 7) % 3)) / 2;
    this.busy = [...this.nets];
    while (this.busy.length) this.route(this.busy.shift());
  }
  route(n, wild = 0) {
    if (n.cells) {
      this.router.lay(n.cells, -1);
      n.cells = null;
    }
    const [ax, az] = this.pin(n.a),
      [bx, bz] = this.pin(n.b),
      c =
        this.router.path(ax, az, bx, bz, n.bus >= 0 ? 4.4 : 3.2, n.bus >= 0 ? 120 : 40, wild) ||
        (n.id < 300 ? this.router.path(ax, az, bx, bz, 7, 150) : null);
    if (c && c.length > 1) {
      this.router.lay(c, 1);
      n.cells = c;
      n.pts = this.router.line(c, ax, az, bx, bz);
      n.air = false;
    } else {
      n.pts = [
        [ax, az],
        [bx, bz],
      ];
      n.air = true;
    }
    let L = 0;
    n.at = [0];
    for (let i = 1; i < n.pts.length; i++)
      n.at.push((L += Math.hypot(n.pts[i][0] - n.pts[i - 1][0], n.pts[i][1] - n.pts[i - 1][1])));
    n.len = L;
    return n;
  }
  // a part has moved: free where it stood, block where it is, and find new ways for its wires and for any it now sits on
  lift(p) {
    const [a, b] = this.half(p);
    this.router.rect(p.x, p.z, a + 0.5, b + 0.5, -1);
    p.up = true;
  }
  land(p) {
    const [a, b] = this.half(p);
    this.router.rect(p.x, p.z, a + 0.5, b + 0.5, 1);
    p.up = false;
    const hit = this.nets.filter(
      (n) =>
        !n.a.p?.up && !n.b.p?.up && n.a.p !== p && n.b.p !== p && this.under(n, p.x, p.z, a + 0.3, b + 0.3),
    );
    for (const n of [...p.nets, ...hit]) {
      this.route(n);
      n.front = Math.min(n.front, n.len * 0.3);
    }
    return hit.length;
  }
  // the nearest place where a part can really be put down
  spot(p) {
    const [a, b] = this.half(p),
      ok = (x, z) => this.free(x, z, a, b, p, 0.8);
    if (ok(p.x, p.z)) return;
    for (let q = 1; q < 40; q += 0.7)
      for (let i = 0; i < 24; i++) {
        const x = p.x + Math.cos(i * 0.2618) * q,
          z = p.z + Math.sin(i * 0.2618) * q;
        if (ok(x, z)) {
          p.x = x;
          p.z = z;
          return;
        }
      }
    if (p.home) [p.x, p.z] = p.home;
  }
  under(n, x, z, w, d) {
    for (let i = 1; i < n.pts.length; i++) {
      const [ax, az] = n.pts[i - 1],
        [bx, bz] = n.pts[i],
        k = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.6);
      for (let j = 0; j <= k; j++) {
        const t = k ? j / k : 0,
          X = ax + (bx - ax) * t,
          Z = az + (bz - az) * t;
        if (Math.abs(X - x) < w && Math.abs(Z - z) < d) return true;
      }
    }
    return false;
  }
  // the nearest wire to a point, and how far along it
  near(x, z, max = 1.6) {
    let best = null,
      m = max;
    for (const n of this.nets)
      for (let i = 1; i < n.pts.length; i++) {
        const [ax, az] = n.pts[i - 1],
          [bx, bz] = n.pts[i],
          dx = bx - ax,
          dz = bz - az,
          l = dx * dx + dz * dz || 1e-6,
          t = clamp(((x - ax) * dx + (z - az) * dz) / l),
          d = Math.hypot(x - ax - dx * t, z - az - dz * t) - n.w;
        if (d < m) {
          m = d;
          best = { n, s: n.at[i - 1] + Math.sqrt(l) * t, x: ax + dx * t, z: az + dz * t };
        }
      }
    return best;
  }
}

/* copper for the graphics card: every trace, pad and hole as one short stroke. x0 z0 x1 z1 | half width, kind * 320 + net, distance along, corner */
export const KIND = { trace: 0, pad: 1, via: 2, name: 3, fan: 4 };
export function copper(B, probe) {
  const o = [],
    seg = (a, b, hw, kind, net, s) => o.push(a[0], a[1], b[0], b[1], hw, kind * 320 + net, s, 0);
  let s = 0;
  for (const l of B.letters) {
    for (let i = 1; i < l.pts.length; i++) {
      seg(l.pts[i - 1], l.pts[i], l.hw, KIND.name, 319, s);
      s += Math.hypot(l.pts[i][0] - l.pts[i - 1][0], l.pts[i][1] - l.pts[i - 1][1]);
    }
  }
  B.nameLen = s;
  for (const n of [...B.nets, ...(probe?.pts ? [probe] : [])])
    if (!n.air)
      for (let i = 1; i < n.pts.length; i++) seg(n.pts[i - 1], n.pts[i], n.w, KIND.trace, n.id, n.at[i - 1]);
  for (const f of B.fans)
    for (let i = 1; i < f.pts.length; i++)
      seg(f.pts[i - 1], f.pts[i], 0.17, KIND.trace, 310 + f.k, f.at[i - 1]);
  for (const p of B.parts) {
    const S = B.spec[p.kind];
    for (const q of S.pins) {
      const [x, z] = turned(p.r, q[0], q[1]);
      if (!q[3]) seg([p.x + x, p.z + z], [p.x + x + 0.001, p.z + z], q[2], KIND.via, 0, 0);
      else pad(p.x + x, p.z + z, p.r % 2 ? q[3] : q[2], p.r % 2 ? q[2] : q[3]);
    }
  }
  for (const q of B.pads || []) pad(...q);
  for (const h of B.hub) seg(h, [h[0] + 0.001, h[1]], 1.5, KIND.via, 0, 0);
  for (const v of B.vias || []) seg(v, [v[0] + 0.001, v[1]], v[2] || 0.62, KIND.via, 0, 0);
  if (probe?.pts) {
    const e = probe.pts.at(-1);
    seg(e, [e[0] + 0.001, e[1]], 1.25, KIND.via, probe.id, 0);
  }
  function pad(x, z, a, b) {
    if (a > b) seg([x - a + b, z], [x + a - b + 0.001, z], b, KIND.pad, 0, 0);
    else seg([x, z - b + a], [x, z + b - a + 0.001], a, KIND.pad, 0, 0);
  }
  return new Float32Array(o);
}
/* white print: outlines round the parts and their numbers, in the thin letters that board makers use */
export function print(B) {
  const o = [],
    seg = (x0, z0, x1, z1, w = 0.11) => o.push(x0, z0, x1, z1, w, 0, 0, 0),
    say = (t, x, z, h, w = 0.13) => {
      for (const s of write(t, { height: h, gap: 0.3 }).strokes)
        for (let i = 1; i < s.length; i += s.length > 14 ? 3 : 1) {
          const a = s[i - 1],
            b = s[Math.min(s.length - 1, s.length > 14 ? i + 2 : i)];
          seg(x + a[0], z - a[1], x + b[0], z - b[1], w);
        }
    },
    n = {};
  for (const p of B.parts) {
    const S = B.spec[p.kind],
      [a, b] = B.half(p),
      x = p.x,
      z = p.z,
      k = Math.min(1.6, a * 0.5, b * 0.5);
    if (p.up) continue;
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]) {
      seg(x + i * (a + 0.45), z + j * (b + 0.45), x + i * (a + 0.45 - k), z + j * (b + 0.45));
      seg(x + i * (a + 0.45), z + j * (b + 0.45), x + i * (a + 0.45), z + j * (b + 0.45 - k));
    }
    n[S.tag] = (n[S.tag] || 0) + 1;
    say(S.tag + n[S.tag], x, z - b - 1.6, 1.15);
  }
  for (const q of B.lines || []) seg(...q);
  return new Float32Array(o);
}
