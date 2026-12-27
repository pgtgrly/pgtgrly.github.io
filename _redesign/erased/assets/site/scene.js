/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One sheet of paper, one stick of charcoal, one blue pastel, a rag and a rubber. Nothing is ever cleared: every beat is drawn over the last.
import { gl, open, waitForCoal, soft, clamp, mix, smooth, rng } from './coal/gl.js';
import { Paper } from './coal/sheet.js';
import { Marks, length } from './coal/marks.js';
import * as F from './coal/figures.js';
import { write, nameLines } from './kit/strokes.js';
import { apps } from './apps.js';
import { spelling } from './words.js';
import { hatch } from './coal/pastel.js';
const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  q = new URLSearchParams(location.search),
  pinned = q.has('u'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('still'),
  title = document.title;
const canvas = $('.view');
open(canvas);
canvas.addEventListener('webglcontextlost', () => root.classList.remove('deep', 'lit'));
const paper = new Paper(),
  marks = new Marks(),
  stops = $$('.stop'),
  texts = stops.map((s) => s.querySelector('.text')),
  N = stops.length,
  POSTS = $$('.writing li a').map((a) => a.textContent.trim());
await waitForCoal();
root.classList.add('deep');
let W = 0,
  H = 0,
  K = 1,
  slim = false,
  tops = [],
  now = -1,
  beats = 0,
  last = 0,
  wait = 0,
  dirty = true,
  script = [],
  actor = null,
  rag = null,
  seed = 0,
  all = 0,
  allWant = 0,
  pace = 20,
  slow = 0;
const calm = stops.map(() => ({ r: [0, 0, 0, 0], k: 0 })),
  face = { x: 0, y: 0, on: 0 };

/* ---- laying out the sheet ---- */
function lay() {
  W = root.clientWidth;
  H = innerHeight;
  slim = W < 760;
  root.style.setProperty('--studio-text', texts[1].offsetHeight + 'px');
  tops = stops.map((s) => s.offsetTop).concat(root.scrollHeight);
  const want = Math.min(
    devicePixelRatio || 1,
    2,
    Math.sqrt((soft ? (pinned || still ? 5.4e6 : 6.5e5) : 5.5e6) / (W * H)),
  );
  K = want;
  const cw = Math.round(W * K),
    ch = Math.round(H * K);
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
  }
  paper.size(W, H, K);
  marks.size(W, H);
  dirty = true;
}
const r = rng(5),
  wob = (P, a) => P.map(([x, y]) => [x + (r() - 0.5) * a, y + (r() - 0.5) * a]);
// letters as paths on the sheet
function letters(lines, cx, cy, w, h, { gap = 0.3, lead = 1.32, tall = 1.5 } = {}) {
  const T = write(lines, { height: 1, gap, lead });
  let sx = w / T.box.w,
    sy = h / T.box.h;
  sy = Math.min(sy, sx * tall);
  sx = Math.min(sx, sy * 1.2);
  return {
    sx,
    sy,
    w: T.box.w * sx,
    h: T.box.h * sy,
    of: T.of,
    paths: T.strokes.map((s) => s.map(([x, y]) => [cx + x * sx, cy - y * sy])),
  };
}
const put = (P, at, secs, width, how = 1, ink = 'r', thin = 0) =>
  script.push({ P, at, secs, width, how, ink, thin, seed: 1 + r() * 999, u: 0 });
const line = (a, b, n = 12, bow = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n,
      k = Math.sin(u * Math.PI) * bow;
    return [mix(a[0], b[0], u) - (b[1] - a[1]) * k, mix(a[1], b[1], u) + (b[0] - a[0]) * k];
  });

let impression = 0;
function describe() {
  const light = $('[data-light]');
  if (light) light.textContent = spelling(apps.app).after ? 'Light it' : 'Draw it again';
}
describe();

/* ---- the six drawings ---- */
const SCENES = [
  {
    // the name, and someone who walks in front of it
    start(a) {
      const floor = H * (slim ? 0.7 : 0.8),
        size = (H * (slim ? 0.238 : 0.6)) / 1.86,
        box = slim ? [W * 0.5, H * 0.285, W * 0.86, H * 0.4] : [W * 0.5, H * 0.36, W * 0.9, H * 0.52];
      a.at = [0, floor];
      a.size = size;
      a.T = letters(nameLines({ narrow: slim, oneLine: !slim }), ...box, {
        tall: slim ? 1.75 : 3.1,
        gap: slim ? 0.34 : 0.36,
        lead: 1.36,
      });
      a.x = ((slim ? 0.2 : 0.4) * W) / size;
      a.step = 0.1;
      a.on = 1.2;
      a.go = 1;
      a.away = 0;
      const g = a.T,
        wide = Math.min(g.sx, g.sy) * (slim ? 0.33 : 0.36),
        top = box[1] - g.h / 2,
        bot = box[1] + g.h / 2;
      a.wide = wide;
      for (const y of slim ? [] : [top - wide * 0.5, bot + wide * 0.5])
        put(wob(line([-20, y + 3], [W + 20, y - 4], 20), 3), 0.05 + r() * 0.3, 0.6, 3, 0.34);
      g.paths.forEach((P, i) => {
        put(wob(P, 7), -0.3, 0.25, slim ? 2.8 : 3.8, 0.7);
        put(wob(P, 9), 0.12 + i * 0.019, 0.23, 2, 0.38);
      });
      let s = 0.75;
      for (const P of g.paths) {
        const d = clamp(length(P) / (slim ? 1500 : 2300), 0.06, 0.34);
        put(P, s, d, wide, 1);
        put(
          wob(
            P.map(([x, y]) => [x + wide * 0.46, y + wide * 0.08]),
            2,
          ),
          s + d * 0.8,
          d,
          4,
          0.95,
        );
        s += d * 0.92;
      }
      a.done = s;
      a.back = g.paths.map(() => 0);
      put(line([-10, floor + 4], [W + 10, floor + 7], 30), 0.5, 0.8, 7, 0.4);
    },
    move(a, dt) {
      if (a.t < a.on) return false;
      const v = 0.66;
      a.step += dt * v;
      if (a.away > 0) {
        a.away -= dt;
        if (a.away <= 0) a.x = -1.1;
        return false;
      }
      a.x += dt * v * 1.033;
      // whatever he has rubbed out is drawn again as soon as he is past it
      a.T.paths.forEach((P, i) => {
        const past = Math.max(...P.map(([x]) => x)) < (a.x - 0.95) * a.size;
        if (past && !a.back[i]) put(P, a.t + 0.1, 0.3, a.wide, 0.95);
        a.back[i] = past;
      });
      if (a.x > W / a.size + 1.2) a.away = 4.2;
      return true;
    },
    cast(a) {
      const w = F.walker(a.step, { x: a.x });
      return { ...w, scene: 1, foot: a.x, gone: a.beat % 5 ? 0.95 : 0.7, fade: 0.02, hold: 0 };
    },
  },
  {
    // the bomb: a lot of charcoal, and then all of it
    start(a) {
      const free = Math.max(140, H - texts[1].offsetHeight - 45);
      const b = slim ? [W * 0.5, free * 0.54] : [W * 0.695, H * 0.506];
      a.size = slim ? Math.min(W * 0.278, free * 0.43) : Math.min(W * 0.16, H * 0.318);
      a.app = apps.app;
      a.word = spelling(a.app).after;
      a.at = b;
      a.bomb = a.word ? F.bomb() : { bones: [] };
      a.on = 0;
      a.fuse = -1;
      a.bang = -1;
      a.kind = 0;
      const [x, y] = b,
        z = a.size,
        P = (u, v) => [x + u * z, y - v * z];
      a.P = P;
      if (!a.word) {
        if (a.app) hatch(a.app, b, z * 1.62, put, impression);
        put(line(P(-1.66, -0.86), P(1.64, -0.85), 28), 0.03, 0.27, z * 0.062, 0.72);
        put(wob(line(P(-1.4, -0.9), P(1.43, -0.87)), z * 0.042), 0.1, 0.4, z * 0.043, 0.47);
        return;
      }
      a.path = [
        [1.05, 0.98],
        [0.94, 1.05],
        [0.8, 1.05],
        [0.68, 0.97],
        [0.6, 0.84],
      ].map((p) => P(...p));
      put(
        wob(
          Array.from({ length: 60 }, (_, i) => P(0.84 * Math.cos(i / 7.4), 0.84 * Math.sin(i / 7.4))),
          z * 0.06,
        ),
        0.05,
        0.7,
        2,
        0.4,
      );
      put(line(P(-1.5, -0.86), P(1.7, -0.84), 20), 0.3, 0.5, z * 0.12, 0.5);
      a.burn = 0;
    },
    move(a, dt) {
      if (a.bang >= 0) {
        a.bang += dt;
        if (a.bang > 11) {
          again(1);
          return false;
        }
        return a.bang < 0.85;
      }
      if (a.fuse >= 0) {
        a.fuse += dt;
        if (a.fuse > 1.5) {
          a.fuse = -1;
          a.bang = 0;
          a.hold = 1;
          bang(a);
        }
      }
      return a.t < 1.3;
    },
    extra(a) {
      if (!a.word || a.bang >= 0 || a.t < 1.2) return;
      const L = length(a.path) * clamp(a.fuse / 1.5),
        z = a.size;
      let i = 1,
        l = L;
      while (i < a.path.length - 1 && l > a.path.long[i]) i++;
      const u = clamp((l - a.path.long[i - 1]) / (a.path.long[i] - a.path.long[i - 1])),
        x = mix(a.path[i - 1][0], a.path[i][0], u) + z * 0.1 * (a.fuse < 0 ? 1 : 1 - clamp(a.fuse * 3)),
        y = mix(a.path[i - 1][1], a.path[i][1], u) - z * 0.02;
      marks.dot(...(a.was || [x, y]), z * 0.27, 0.9, 'g');
      a.was = [x, y];
      const big = z * (a.fuse < 0 ? 0.22 : 0.2 + 0.1 * r());
      for (let k = 0; k < 3; k++) {
        const g = (k * Math.PI) / 3 + 0.52 + (a.fuse < 0 ? 0.05 * Math.sin(a.beat + k) : r());
        marks.drag(
          [
            [x - Math.cos(g) * big, y - Math.sin(g) * big],
            [x, y],
            [x + Math.cos(g) * big, y + Math.sin(g) * big],
          ],
          0,
          1,
          z * 0.085,
          1,
          'b',
          k + a.beat,
        );
      }
      const P = a.P;
      if (!a.crack && a.t > 1.25) {
        a.crack = 1;
        marks.drag(
          [P(-0.62, 0.3), P(-0.4, 0.18), P(-0.47, -0.02), P(-0.22, -0.12), P(-0.3, -0.32)],
          0,
          1,
          z * 0.05,
          1,
          'g',
          3,
        );
      }
    },
    cast(a) {
      return a.bang >= 0
        ? {
            bones: [],
            scene: 6,
            lamp: [0.3 + a.bang * a.bang * 11 + a.bang * 3, 0],
            gone: 0,
            line: 0,
            hold: 1,
            build: 1,
          }
        : {
            ...a.bomb,
            // whose studio it is: one waves, one waits for something to fetch
            bones: [
              ...a.bomb.bones,
              ...F.botch(a.t, slim ? -1.2 : -1.27, -0.84, slim ? 0.66 : 0.84),
              ...F.fetch(a.t, slim ? 1.24 : 1.25, -0.84, slim ? 0.68 : 0.82),
            ],
            scene: 4,
            gone: 0,
            hold: 1,
          };
    },
  },
  {
    // a night with one lamp in it
    start(a) {
      a.size = H * (slim ? 0.25 : 0.27);
      a.at = [W * 0.5, H * (slim ? 0.69 : 0.845)];
      const h = W / 2 / a.size;
      a.x = slim ? -0.55 : 0.1;
      a.lim = [slim ? -h * 0.55 : -h * 0.3, slim ? h * 0.45 : h * 0.8];
      a.step = 0.2;
      a.face = 1;
      a.on = 0;
      a.turn = 0;
    },
    move(a, dt) {
      if (a.t < 0.9) return true;
      const v = 0.62;
      a.step += dt * v;
      a.x += dt * v * 1.033 * a.face * Math.cos(a.turn > 1.57 ? Math.PI - a.turn : a.turn);
      if (a.x > a.lim[1]) a.face = -1;
      if (a.x < a.lim[0]) a.face = 1;
      const to = a.face > 0 ? 0 : Math.PI;
      a.turn += clamp(to - a.turn, -dt * 4, dt * 4);
      return true;
    },
    cast(a) {
      const w = F.walker(a.step, { x: a.x, turn: a.turn, lift: 0.1 * Math.sin(a.t * 0.9) });
      return { ...w, scene: 2, night: 1, gone: 0.55, hold: a.t < 1.2 ? 1 : 0, line: 0.35 };
    },
  },
  {
    // someone who cannot talk without their arms
    start(a) {
      a.size = slim ? H * 0.245 : H * 0.46;
      a.at = slim ? [W * 0.5, H * 0.485] : [W * 0.715, H * 0.93];
      a.on = 0;
      const [x, y] = a.at,
        z = a.size;
      for (let i = 0; i < 9; i++) {
        const g = -0.2 - i * 0.33,
          R = z * (1.0 + 0.25 * r());
        put(
          wob(
            line(
              [x + Math.cos(g) * z * 0.5, y - z * 1.1 + Math.sin(g) * z * 0.5],
              [x + Math.cos(g) * R, y - z * 1.1 + Math.sin(g) * R],
              8,
              0.06,
            ),
            4,
          ),
          0.2 + i * 0.07,
          0.2,
          z * 0.05,
          0.3,
        );
      }
    },
    move() {
      return true;
    },
    cast(a) {
      const [x, y] = a.at,
        z = a.size,
        h = [(face.x - x) / z, (y - face.y) / z],
        near = face.on && Math.abs(h[0]) < 1.6 && h[1] > 0.3 && h[1] < 2.2,
        s = near ? (h[0] > 0 ? 1 : 0) : -1,
        S = F.speaker(a.t),
        out = near ? [undefined, undefined] : null;
      a.r ||= [null, null];
      if (near) {
        const d = Math.hypot(h[0] - (s ? 0.3 : -0.3), h[1] - 1.16),
          m = Math.min(1, 0.64 / d);
        out[s] = [(s ? 0.3 : -0.3) + (h[0] - (s ? 0.3 : -0.3)) * m, 1.16 + (h[1] - 1.16) * m, -0.34];
        const R = [0.52 + 0.3 * Math.sin(a.t * 1.9), 1.02 + 0.3 * Math.sin(a.t * 2.6), -0.34],
          L = [-0.54 - 0.28 * Math.sin(a.t * 1.7), 0.98 + 0.3 * Math.sin(a.t * 2.2), -0.34];
        out[1 - s] = s ? L : R;
      }
      return {
        ...(near ? F.speaker(a.t, out) : S),
        scene: 3,
        gone: a.beat % 4 ? 0.93 : 0.62,
        hold: a.t < 1 ? 1 : 0,
      };
    },
  },
  {
    // a hand that writes the names of the posts
    start(a) {
      a.i = -1;
      a.on = 0.2;
      a.size = slim ? W * 0.085 : W * 0.06;
      this.next(a);
    },
    next(a) {
      a.i = (a.i + 1) % Math.max(1, POSTS.length);
      const area = slim ? [W * 0.07, H * 0.085, W * 0.86, H * 0.36] : [W * 0.4, H * 0.11, W * 0.54, H * 0.62],
        ask = (POSTS[a.i] || '')
          .replace(/[‘’]/g, "'")
          .toUpperCase()
          .replace(/[^A-Z0-9 '&.,:?!-]/g, '')
          .split(/\s+/);
      let rows = [''],
        h = 0;
      for (let cols = 6; cols < 26; cols++) {
        const L = [''];
        for (const w of ask)
          if ((L.at(-1) + ' ' + w).trim().length > cols && L.at(-1)) L.push(w);
          else L[L.length - 1] = (L.at(-1) + ' ' + w).trim();
        const z = Math.min(
          area[3] / (L.length * 1.42),
          area[2] / (Math.max(...L.map((x) => x.length)) * 0.92),
          H * 0.15,
        );
        if (z > h) {
          h = z;
          rows = L;
        }
      }
      a.pen = Math.max(slim ? 4.5 : 6, h * 0.16);
      a.paths = [];
      rows.forEach((l, j) => {
        const T = write([l], { height: 1, gap: 0.26 }),
          g = -T.box.w / 2;
        T.strokes.forEach((s) =>
          a.paths.push(
            wob(
              s.map(([x, y]) => [
                area[0] + (x - g + 0.1 * y) * h,
                area[1] + h * 0.5 + j * h * 1.42 - y * h * 1.0 - (x - g) * h * 0.035,
              ]),
              h * 0.02,
            ),
          ),
        );
      });
      a.len = a.paths.map(length);
      a.s = 0;
      a.k = 0;
      a.lift = 0;
      a.rest = 0;
      a.tip ||= a.paths[0]?.[0] || [W * 0.6, H * 0.4];
    },
    move(a, dt) {
      if (!a.paths.length) return true;
      if (a.rest > 0) {
        a.rest -= dt;
        a.lift = Math.min(1, a.lift + dt * 4);
        a.tip = [
          mix(a.tip[0], W * (slim ? 0.72 : 0.8), 1 - Math.exp(-dt * 3)),
          mix(a.tip[1], H * (slim ? 0.4 : 0.66), 1 - Math.exp(-dt * 3)),
        ];
        if (a.rest <= 0) {
          this.next(a);
          rag = {
            at: 0,
            rows: 3,
            from: H * (slim ? 0.02 : 0.04),
            to: H * (slim ? 0.47 : 0.8),
            x0: slim ? 0 : W * 0.38,
          };
        }
        return true;
      }
      let go = dt * (slim ? 520 : 900);
      while (go > 0) {
        const P = a.paths[a.k];
        if (!P) {
          a.rest = 3.4;
          break;
        }
        if (a.lift > 0) {
          const to = P[0],
            d = Math.hypot(to[0] - a.tip[0], to[1] - a.tip[1]);
          if (d <= go * 1.6) {
            a.tip = to;
            go -= d / 1.6;
            a.lift = 0;
            a.s = 0;
          } else {
            const f = (go * 1.6) / d;
            a.tip = [mix(a.tip[0], to[0], f), mix(a.tip[1], to[1], f)];
            go = 0;
          }
        } else {
          const L = a.len[a.k],
            m = Math.min(go, L - a.s);
          a.s += m;
          go -= m + 0.5;
          a.tip = point(P, a.s);
          if (a.s >= L - 0.5) {
            a.k++;
            a.lift = 1;
          }
        }
      }
      return true;
    },
    extra(a) {
      a.paths.forEach((P, i) => {
        if (i < a.k || (i === a.k && !a.lift && a.s > 0))
          marks.drag(P, 0, i < a.k ? 1 : a.s / a.len[i], a.pen, 1, 'r', i + 1);
      });
    },
    cast(a) {
      a.at = a.tip;
      return {
        ...F.hand(a.t * (a.lift ? 0.2 : 1), a.rest > 0 ? 0.3 : a.lift ? 0.82 : 1),
        gone: a.beat % 9 ? 0.985 : 0.93,
        stay: 0.38,
        line: 0.25,
        hold: 0,
      };
    },
  },
  {
    // down the road, and Fetch to see them off
    start(a) {
      a.size = H * (slim ? 0.25 : 0.36);
      a.at = [W * 0.5, H * (slim ? 0.74 : 0.96)];
      a.on = 0;
      a.go = 0;
      a.step = 0;
    },
    move(a, dt) {
      a.go += dt * 0.035;
      a.step += dt * 0.8;
      if (a.go > 1) {
        a.go = 0;
      }
      return true;
    },
    cast(a) {
      const hz = slim ? 0.95 : 1.28,
        k = smooth(0, 1, a.go) * 0.5 + a.go * 0.5,
        s = 0.94 / (1 + k * 9),
        v = slim ? 0.1 : 0.38,
        x = v + (slim ? 0 : 0.1) * (1 - s) - 0.16 * s,
        w = F.walker(a.step, { scale: s, x, y: hz - (0.7 * s) / 0.94 - 0.06, turn: -Math.PI / 2 + 0.12 }),
        c = F.fetch(a.t, slim ? 0.5 : 1.16, slim ? 0.22 : 0.26, slim ? 0.46 : 0.74);
      return {
        bones: [...w.bones, ...c],
        lamp: [v, hz],
        floor: hz - 0.62,
        scene: 5,
        gone: a.beat % 5 ? 0.93 : 0.7,
        hold: a.t < 1.2 ? 1 : 0,
      };
    },
  },
];
const point = (P, s) => {
  const L = P.long || (length(P), P.long);
  let i = 1;
  while (i < L.length - 1 && L[i] < s) i++;
  const u = clamp((s - L[i - 1]) / (L[i] - L[i - 1] || 1));
  return [mix(P[i - 1][0], P[i][0], u), mix(P[i - 1][1], P[i][1], u)];
};
function bang(a) {
  const at = a.t;
  script = [];
  const [x, y] = a.at;
  for (let i = 0; i < 26; i++) {
    const g = (i / 26) * 6.283 + r() * 0.2,
      d = Math.max(W, H) * (0.35 + 0.8 * r());
    put(
      line([x, y], [x + Math.cos(g) * d, y + Math.sin(g) * d], 8, 0.03),
      at + 0.02 + r() * 0.15,
      0.22,
      20 + 50 * r(),
      0.95,
    );
  }
  const { before, after } = spelling(a.app);
  if (!after) return;
  const area = slim ? [W * 0.5, H * 0.23, W * 0.86, H * 0.19] : [W * 0.715, H * 0.47, W * 0.46, H * 0.32],
    T = letters([after], ...area, { gap: 0.42, tall: 1.7 }),
    w = Math.min(T.sx, T.sy) * 0.3;
  let s = at + 1.5,
    prev = 0;
  T.paths.forEach((P, i) => {
    const l = T.of[i];
    if (l >= before.length && prev < before.length) s += 1.7;
    prev = l;
    const d = clamp(length(P) / 900, 0.12, 0.4);
    put(P, s, d, w, 1, 'g');
    put(wob(P, 3), s + d * 0.5, d, w * 0.8, 1, 'g');
    s += d * 1.1;
  });
}

/* ---- turning to another drawing ---- */
function again(i, first = false) {
  now = i;
  script = [];
  const S = SCENES[i];
  actor = { t: 0, beat: 0, at: [0, 0], size: 100 };
  S.start(actor);
  actor.S = S;
  if (!first) {
    rag = { at: 0, rows: 5, from: -H * 0.05, to: H * 1.05, x0: 0 };
    actor.t = -0.62;
  }
  texts.forEach((x, j) => x.classList.toggle('on', j === i));
}
function sweep(dt) {
  if (!rag) return;
  const rows = rag.rows,
    to = Math.min(rows, rag.at + (dt * rows) / (rows > 3 ? 0.62 : 0.45)),
    h = (rag.to - rag.from) / rows;
  while (rag.at < to - 1e-4) {
    const k = Math.floor(rag.at + 1e-4),
      e = Math.min(k + 1, to),
      a = rag.at - k,
      b = e - k,
      flip = k & 1,
      X = (u) => mix(rag.x0 - 40, W + 40, flip ? 1 - u : u),
      Y = (u) => rag.to - (k + 0.5) * h - (u - 0.5) * h * 0.4;
    paper.beat({
      rag: { s: [X(a), Y(a), X(b), Y(b)], r: h * 0.82, k: rows > 3 ? 0.97 : 0.93 },
      seed: (seed += 0.37),
    });
    rag.at = e;
  }
  dirty = true;
  if (rag.at >= rows - 1e-3) rag = null;
}

/* ---- one beat: rub out, draw again ---- */
function beat(dt) {
  const a = actor,
    S = a.S,
    moving = S.move(a, dt);
  a.beat++;
  beats++;
  seed = (seed + 0.377) % 50;
  let any = marks.any;
  for (const s of script) {
    const u = clamp((a.t - s.at) / s.secs);
    if (u > s.u) {
      marks.drag(s.P, s.u, u, s.width, s.how, s.ink, s.seed, s.thin);
      s.u = u;
    }
  }
  if (script.length > 200) script = script.filter((s) => s.u < 1);
  if (a.t > 0) S.extra?.(a);
  any = marks.any;
  let o = {};
  if (moving && a.t > (a.on || 0)) {
    const m = S.cast(a),
      b = m.build ?? smooth(-0.1, 0.9, a.t - (a.on || 0)) * 0.75 + 0.25;
    paper.model({ ...m, at: a.at, size: a.size, build: b, seed });
    const p = a.last || a.at,
      d = [((m.foot ?? a.x ?? 0) - (a.lx ?? m.foot ?? a.x ?? 0)) * a.size + a.at[0] - p[0], a.at[1] - p[1]];
    a.lx = m.foot ?? a.x ?? 0;
    a.last = a.at.slice();
    const l = Math.hypot(...d) || 1,
      k = Math.min(1, 40 / l);
    o = {
      form: 1,
      gone: m.gone,
      stay: m.stay ?? 1,
      fade: m.fade ?? 0,
      line: m.line ?? 1,
      move: d.map((v) => v * k),
    };
    a.had = true;
  } else if (a.had && !moving) {
    paper.model({ bones: [], at: a.at, size: a.size });
    o = { gone: a.bang >= 0 || now === 1 ? 0 : 0.95 };
    a.had = false;
  }
  if (!any && !o.form && !o.gone) return;
  paper.beat({ ...o, marks: any ? marks.c : null, seed });
  if (any) marks.clear();
  dirty = true;
}
function step(dt, elapsed = dt) {
  const y = scrollY,
    mid = y + H * 0.5;
  let i = 0;
  while (i < N - 1 && tops[i + 1] <= mid) i++;
  if (i !== now) again(i, now < 0);
  actor.t += dt;
  // Keep the pastel strokes together on a slow frame. Never jump past the
  // last beat that lays down the figures. The fuse and bodies keep a short step.
  if (now === 1 && !actor.word && actor.t > 0 && actor.t < 1.24)
    actor.t = Math.min(1.24, actor.t + elapsed - dt);
  if (rag) sweep(dt);
  wait -= dt;
  if (wait <= 0) {
    const rate = now === 1 && actor.t > 1.4 && actor.fuse < 0 && actor.bang < 0 ? 0.22 : 0.095,
      d = Math.min(0.25, rate - wait);
    wait = rate;
    if (actor.t > 0 || script.length) beat(d);
  }

  const c = 1 - Math.exp(-dt * 7);
  calm.forEach((o, j) => {
    const k = j === now ? 1 : 0;
    if (Math.abs(o.k - k) > 0.004) {
      o.k = still || k ? k : mix(o.k, k, c);
      dirty = true;
    }
    if (j === now) {
      const b = texts[j].getBoundingClientRect(),
        R = [b.left - 19, b.top - 16, b.right + 19, b.bottom + 15];
      if (R.some((v, n) => Math.abs(v - o.r[n]) > 0.5)) {
        o.r = R;
        dirty = true;
      }
    }
  });
  if (Math.abs(all - allWant) > 0.004) {
    all = still ? allWant : mix(all, allWant, 1 - Math.exp(-dt * 3));
    dirty = true;
  }
}
function show(clean) {
  paper.show(
    clean
      ? []
      : calm
          .filter((o) => o.k > 0.004)
          .sort((a, b) => b.k - a.k)
          .map((o) => ({ r: o.r, k: o.k * (1 - 0.0 * all) })),
    clamp(beats / 900),
    all,
  );
  dirty = false;
}

/* ---- running ---- */
function finish(i) {
  again(i, now < 0);
  if (rag) sweep(9);
  // The bomb only takes ink during its first second.
  actor.t = i === 1 ? 0.94 : 6;
  actor.on = 0;
  for (let k = 0; k < 3; k++) {
    actor.t += 0.1;
    beat(0.1);
  }
  calm.forEach((o, j) => {
    o.k = +(j === i);
    if (j === i) {
      const b = texts[j].getBoundingClientRect();
      o.r = [b.left - 19, b.top - 16, b.right + 19, b.bottom + 15];
    }
  });
} // for people who asked for less movement: each drawing is simply there
let animation = 0;
function wake() {
  if (!document.hidden && !animation && !pinned) animation = requestAnimationFrame(tick);
}
function tick(n) {
  animation = 0;
  if (document.hidden) return;
  if (!still) wake();
  const gone = Math.max(0, n - last);
  last = n;
  if (still) {
    quiet();
    return;
  }
  if (gone < 300) {
    pace = mix(pace, gone, 0.05);
    if (!soft && ++slow > 90 && pace > 30 && K > 0.7) {
      K *= 0.82;
      slow = 0;
      canvas.width = Math.round(W * K);
      canvas.height = Math.round(H * K);
      paper.size(W, H, K);
    }
  }
  step(Math.min(0.1, gone / 1000), Math.min(0.64, gone / 1000));
  if (dirty) show();
  if (!root.classList.contains('lit')) root.classList.add('lit');
}
function quiet() {
  const mid = scrollY + H * 0.5;
  let i = 0;
  while (i < N - 1 && tops[i + 1] <= mid) i++;
  if (i !== now) finish(i);
  step(0);
  if (dirty) show();
}
const run = (n) => {
  for (let i = 0; i < n; i++) step(0.05);
  show();
  gl.finish();
  return n;
};
const go = (u) => {
  u = clamp(u, 0, N - 1);
  const i = Math.floor(u);
  scrollTo({
    top: tops[i] + (Math.min(tops[i + 1], root.scrollHeight) - tops[i]) * (u - i),
    behavior: 'instant',
  });
};
lay();
let hold;
addEventListener('resize', () => {
  if (root.clientWidth === W && Math.abs(innerHeight - H) < 130 && matchMedia('(pointer: coarse)').matches)
    return;
  clearTimeout(hold);
  hold = setTimeout(() => {
    lay();
    if (still) {
      finish(now);
      wake();
    } else if (now >= 0) again(now);
  }, 160);
});
new ResizeObserver(() => root.style.setProperty('--studio-text', texts[1].offsetHeight + 'px')).observe(
  texts[1],
);
new ResizeObserver(() => {
  wake();
  if (Math.abs(root.scrollHeight - tops[N]) > 1)
    tops = stops.map((s) => s.offsetTop).concat(root.scrollHeight);
}).observe(document.body);
// The speaker looks towards a tap, then turns back to the audience.
document.addEventListener('focusin', (e) => {
  const i = texts.indexOf(e.target.closest('.text'));
  if (i >= 0 && i !== now) {
    go(i);
    if (still || pinned) quiet();
  }
});
let glance;
addEventListener('click', (e) => {
  if (e.target.closest('a, button, .text')) return;
  Object.assign(face, { x: e.clientX, y: e.clientY, on: 1 });
  clearTimeout(glance);
  glance = setTimeout(() => {
    face.on = 0;
  }, 1200);
});
function aNewDrawing() {
  if (now !== 1) return;
  // Lift all the loose pigment in one pass. The figures can start drawing right away.
  rag = null;
  paper.beat({ lift: true, seed });
  again(1, true);
  wait = 0;
  if (still || pinned) {
    actor.t = 1.27;
    beat(0.1);
  } else {
    actor.t = actor.word ? 0.47 : 0.52;
    beat(0.1);
  }
  show();
}
apps.on(describe);
apps.onFrame(() => {
  impression = 0;
  aNewDrawing();
});
$('[data-light]')?.addEventListener('click', () => {
  const a = actor;
  if (now !== 1 || a.bang >= 0) return;
  if (!a.word) {
    impression++;
    aNewDrawing();
    return;
  }
  if (still) {
    a.bang = 0;
    bang(a);
    a.bang = 0.8;
    a.t += 9;
    for (let i = 0; i < 2; i++) beat(0.01);
    a.bang = 1;
    show();
    return;
  }
  if (a.fuse < 0) a.fuse = 0;
});
$('[data-all]').onclick = (e) => {
  const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  e.currentTarget.setAttribute('aria-pressed', on);
  allWant = +on;
  wake();
};
$('[data-keep]').onclick = () => {
  show(true);
  canvas.toBlob((b) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = 'drawing.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
  show();
};
for (const a of $$('a[href^="#"]'))
  a.addEventListener('click', (e) => {
    const s = $(a.getAttribute('href'));
    if (!s) return;
    e.preventDefault();
    scrollTo({ top: s.offsetTop, behavior: still ? 'instant' : 'smooth' });
    s.tabIndex = -1;
    s.focus({ preventScroll: true });
  });
window.world = { run, at: () => [now, actor.t, actor.bang] };
window.photograph = (u, warm = 0) => {
  go(u);
  quiet();
  return still || warm <= 5 ? 0 : run(warm);
};
const ready = () => {
  root.classList.add('lit');
  document.title = title + ' ready';
};
if (pinned) {
  go(+q.get('u') || 0);
  const warm = +(q.get('warm') || 90);
  if (still || warm <= 5) quiet();
  else run(warm);
  ready();
} else if (still) {
  quiet();
  ready();
}
if (!pinned) {
  if (still) addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animation);
      animation = 0;
    } else {
      last = performance.now();
      wake();
    }
  });
  last = performance.now();
  wake();
}
