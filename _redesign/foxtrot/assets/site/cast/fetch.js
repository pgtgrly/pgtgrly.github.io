/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot dog: ivory and teal, on four springs of hose. Ears like flags, a visor, an antenna, a tail of bent wire.
// Drawn from the side, about 100 long and 95 high. Drawn facing right; dir turns him round.
import { PAINT, oval, flow } from '../draw/ink.js';
import { Hose } from '../draw/hose.js';
import { pie } from './parts.js';

export class Fetch {
  constructor() {
    this.legs = [0, 1, 2, 3].map(() => new Hose(36, { thick: 4.1, points: 8, stiff: 0.6, heavy: 0.1 }));
    this.ear = new Hose(37, { thick: 1, points: 7, stiff: 0.5, heavy: 1.1, keep: 0.88 });
    this.ear2 = new Hose(33, { thick: 1, points: 7, stiff: 0.5, heavy: 1, keep: 0.88 });
    this.tail = new Hose(40, { thick: 2.2, points: 7, stiff: 1, heavy: 0, keep: 0.75 });
  }
  // the four moments of a trot, or a wait. b: beats
  static pose(b, { go = 0, wag = 1, me = 0 } = {}) {
    const c = b / 2,
      t = Math.PI * 2 * c,
      dip = Math.cos(t * 2 - 0.4),
      feet = [];
    if (go) {
      for (let i = 0; i < 4; i++) {
        const q = (c + [0, 0.5, 0.55, 0.05][i]) % 1, // far front, near front, far back, near back: pairs across
          s = q < 0.5 ? 1 - q * 4 : -1 + (q - 0.5) * 4,
          up = q < 0.5 ? 0 : Math.sin((q - 0.5) * 2 * Math.PI);
        feet.push([s * 15, up * 13, q < 0.5 ? 0 : 0.7 * Math.cos((q - 0.5) * 6)]);
      }
    } else {
      const i = Math.floor((b % 1) * 4);
      for (let k = 0; k < 4; k++) feet.push([0, k === 1 && Math.floor(b) % 2 && i > 1 ? 7 : 0, 0]);
    }
    const i = Math.floor((((b % 1) + 1) % 1) * 4);
    return {
      go,
      up: go ? 32 - 4 * dip : 32 - [6, 3, -2, 0][i],
      squash: go ? 1 - 0.07 * dip : [0.88, 0.95, 1.06, 1.02][i],
      tip: go ? 0.05 * Math.sin(t * 2) : 0,
      feet,
      head: go ? [2 * Math.cos(t * 2 + 1), 3 * dip] : [0, [5, 2, -3, 0][i]],
      nod: go ? 0.05 * dip : [0.08, 0, -0.06, 0][i],
      wag: Math.sin(t * 4 + me) * wag,
      look: [0.4, 0],
      open: 1,
      mouth: 'smile',
    };
  }
  step(pose, x, y, dir = 1, size = 1) {
    this.pose = pose;
    const ride = this.last === undefined ? 0 : ((x - this.last) / size) * dir;
    this.last = x;
    Object.assign(this, { x, y, dir, size });
    if (Math.abs(ride) < 60)
      for (const h of [...this.legs, this.ear, this.ear2, this.tail])
        for (const q of h.was ?? []) q[0] += ride * 0.6;
    const at = [
      [20, 0],
      [14, 0],
      [-14, 0],
      [-21, 0],
    ];
    this.hips = at.map(([hx], i) => this.warp(hx, i < 2 ? 5 : 4));
    this.legs.forEach((h, i) => {
      const [fx, fy] = pose.feet[i],
        foot = [at[i][0] + (i < 2 ? 3 : -2) + fx, -fy - 5.5];
      h.step(this.hips[i], foot, { pole: [i < 2 ? -0.5 : 0.7, 0], from: [0, 1] });
    });
    const n = this.warp(20, 26),
      to = [n[0] + 13 + pose.head[0], n[1] - 29 + pose.head[1]];
    this.head ??= [...to];
    this.head[0] += (to[0] - this.head[0]) * 0.6;
    this.head[1] += (to[1] - this.head[1]) * 0.6;
    const k = pose.nod + (pose.tilt ?? 0),
      turn = (px, py) => [
        this.head[0] + px * Math.cos(k) - py * Math.sin(k),
        this.head[1] + px * Math.sin(k) + py * Math.cos(k),
      ],
      free = (h, root, out, droop) => {
        // one end led, the other free: the free end is pulled along by the rope itself
        const end = h.p ? h.p[h.n - 1] : [root[0] + out[0] * h.length, root[1] + out[1] * h.length],
          was = h.tip ?? end,
          v = [(end[0] - was[0]) * 0.86, (end[1] - was[1]) * 0.86];
        h.tip = [...end];
        let e = [end[0] + v[0] - ride * 0.4, end[1] + v[1] + droop];
        const d = Math.hypot(e[0] - root[0], e[1] - root[1]) || 1,
          most = h.length * 0.97;
        if (d > most) e = [root[0] + ((e[0] - root[0]) / d) * most, root[1] + ((e[1] - root[1]) / d) * most];
        h.step(root, e, { pole: [-0.3, 0], from: out });
      };
    free(this.ear2, turn(-6, -25), [-0.55, -0.83], 1.6);
    free(this.ear, turn(-17, -20), [-0.75, -0.66], 1.7);
    const root = this.warp(-26, 25),
      a = -2.2 + pose.wag * 0.5;
    this.tail.step(root, [root[0] + Math.cos(a) * 35, root[1] + Math.sin(a) * 35], {
      pole: [-0.2 - pose.wag * 0.6, 0.6],
      from: [-0.8, -0.6],
    });
  }
  // a point of the body, y up from the belly
  warp(x, y) {
    const { squash, up, tip } = this.pose;
    return [x * (1 + (1 / squash - 1) * 0.7) + y * tip, -(up + y * squash) - x * tip];
  }
  paw(pen, i) {
    const { p, r } = this.legs[i].line(),
      far = i % 2 === 0,
      ivory = far ? PAINT.bone : PAINT.cream;
    pen.tubes([{ p, r }], { fill: ivory });
    // the coils of the spring
    for (let k = 5; k < p.length - 3; k += 5) {
      const a = p[k - 1],
        b = p[Math.min(p.length - 1, k + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        n = [((a[1] - b[1]) / l) * r[k] * 0.86, ((b[0] - a[0]) / l) * r[k] * 0.86];
      pen.stroke(
        [
          [p[k][0] + n[0], p[k][1] + n[1]],
          [p[k][0] + 0.8, p[k][1] + 1],
          [p[k][0] - n[0], p[k][1] - n[1]],
        ],
        { line: 0.55, ends: [0.8, 0.8] },
      );
    }
    const [x, y] = p[p.length - 1];
    pen.push(x, y + 5.5, this.pose.feet[i][2]);
    pen.shape(
      [
        [-7, 0],
        [-7.4, -5],
        [-3, -8.6],
        [4, -8.4],
        [10.4, -6],
        [11.4, -1.4],
        [9, 0.4],
      ],
      { fill: far ? PAINT.deep : PAINT.teal },
    );
    pen.stroke(
      [
        [6.2, -0.2],
        [6, -3.4],
      ],
      { line: 0.55 },
    );
    pen.pop();
  }
  flag(pen, h, paint) {
    // an ear: narrow where it grows, wide and round at the end
    const p = flow(h.p, 4),
      n = p.length - 1,
      a = [],
      b = [];
    p.forEach((q, i) => {
      const u = p[Math.max(0, i - 1)],
        v = p[Math.min(n, i + 1)],
        l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1,
        t = i / n,
        w = 3.4 + 7.4 * Math.sin(Math.min(1, t * 0.95) ** 1.3 * Math.PI * 0.72);
      a.push([q[0] + ((u[1] - v[1]) / l) * w, q[1] + ((v[0] - u[0]) / l) * w]);
      b.push([q[0] - ((u[1] - v[1]) / l) * w, q[1] - ((v[0] - u[0]) / l) * w]);
    });
    const thin = (l) => l.filter((_, i) => i % 2 === 0 || i === l.length - 1);
    pen.shape([...thin(a), ...thin(b).reverse()], { fill: paint });
  }
  draw(pen) {
    const W = (l) => l.map(([x, y]) => this.warp(x, y));
    pen.push(this.x, this.y, 0, this.size * this.dir, this.size);
    const tail = this.tail.line();
    pen.tubes([tail], { fill: PAINT.teal, line: 0.9 });
    pen.shape(oval(...tail.p[tail.p.length - 1], 4.6), { fill: PAINT.mint, line: 0.9 });
    this.paw(pen, 0);
    this.paw(pen, 2);
    // the neck, then a body like a bean: ivory above, teal below
    const n = this.warp(18, 24);
    pen.tubes(
      [
        {
          p: [
            n,
            [(n[0] + this.head[0] - 6) / 2 + 1, (n[1] + this.head[1] + 12) / 2],
            [this.head[0] - 6, this.head[1] + 12],
          ],
          r: 7.4,
        },
      ],
      { fill: PAINT.cream },
    );
    pen.shape(
      W([
        [-27, 7],
        [-31, 20],
        [-25, 33],
        [-10, 37],
        [6, 34],
        [18, 36],
        [29, 28],
        [31, 14],
        [25, 3],
        [10, -2],
        [-12, -3],
      ]),
      { fill: PAINT.cream, line: 1.15 },
    );
    pen.shape(
      W([
        [-24, 4],
        [-25, 11],
        [-14, 14],
        [0, 12],
        [14, 15],
        [27, 12],
        [24, 4],
        [10, -0.4],
        [-12, -1],
      ]),
      { fill: PAINT.teal, line: 0.6 },
    );
    // the head of the screw that holds his hip
    const h = this.warp(-14, 19);
    pen.shape(oval(h[0], h[1], 10.4, 10), { fill: PAINT.sea, line: 0.8 });
    pen.shape(oval(h[0], h[1], 6.9, 6.6), { fill: PAINT.ochre, line: 0.75 });
    pen.stroke(
      [
        [h[0] - 5.2, h[1] + 2.6],
        [h[0] + 5.2, h[1] - 2.6],
      ],
      { line: 1.35, ends: [0.9, 0.9] },
    );
    pen.stroke([this.warp(-18, 32.5), this.warp(-6, 34), this.warp(4, 32)], {
      line: 1,
      ink: '#fffaf0',
      ends: [0.3, 0.1],
    });
    this.paw(pen, 1);
    this.paw(pen, 3);
    // collar
    const c = [(n[0] + this.head[0] - 6) / 2 + 2, (n[1] + this.head[1] + 12) / 2 + 2];
    pen.tubes(
      [
        {
          p: [
            [c[0] - 8.6, c[1] - 1],
            [c[0], c[1] + 2.4],
            [c[0] + 8.6, c[1] + 0.6],
          ],
          r: 3.1,
        },
      ],
      { fill: PAINT.ochre },
    );
    pen.shape(oval(c[0] + 5, c[1] + 7.6, 3.5), { fill: PAINT.ochre, line: 0.8 });
    this.flag(pen, this.ear2, PAINT.deep);
    this.face(pen);
    this.flag(pen, this.ear, PAINT.teal);
    pen.pop();
  }
  face(pen) {
    const { pose } = this,
      [lx, ly] = pose.look;
    pen.push(...this.head, pose.nod + (pose.tilt ?? 0), 1.24);
    pen.tubes(
      [
        {
          p: [
            [1, -18],
            [0, -27],
            [3, -33],
          ],
          r: 1.5,
        },
      ],
      { fill: PAINT.deep, line: 0.75 },
    );
    pen.shape(oval(3.4, -36, 4.6), { fill: PAINT.ochre, line: 0.9 });
    if (pose.mouth === 'bark')
      pen.shape(
        [
          [8, 9],
          [30, 7],
          [33, 13],
          [22, 21],
          [9, 17],
        ],
        { fill: '#5b1d16' },
      );
    // head and nose in one line
    pen.shape(
      [
        [-20, -5],
        [-16.5, -17],
        [-3, -22.5],
        [11, -20],
        [18.5, -9.5],
        [26, -5.5],
        [31, 1.5],
        [28.5, 10],
        [18, 14.5],
        [3, 16],
        [-12.5, 13.5],
        [-19.5, 5],
      ],
      { fill: PAINT.cream, line: 1.15 },
    );
    pen.shape(oval(29.4, -4.2, 5.8, 4.9, 0.2), { fill: PAINT.ink, line: 0.3 });
    pen.shape(oval(28.2, -6.2, 1.8, 1.1), { fill: PAINT.cream, line: 0 });
    pen.shape(
      [
        [-9.5, -14.5],
        [3, -17.4],
        [13.5, -14.5],
        [17, -5.5],
        [13.5, 2.4],
        [2, 4.2],
        [-9, 2],
        [-12.4, -6],
      ],
      { fill: PAINT.screen, line: 0.9 },
    );
    for (const s of [-1, 1]) {
      const x = 3 + s * 5.6 + lx * 2.4,
        y = -6.4 + ly * 2;
      if (pose.happy > 0.5)
        pen.stroke(
          [
            [x - 3.2, y + 1.6],
            [x, y - 3.4],
            [x + 3.2, y + 1.6],
          ],
          { line: 1.4, ink: PAINT.mint, ends: [0.6, 0.6] },
        );
      else if (pose.open < 0.2)
        pen.stroke(
          [
            [x - 3.2, y + 1],
            [x, y + 2],
            [x + 3.2, y + 1],
          ],
          { line: 1.2, ink: PAINT.mint, ends: [0.6, 0.6] },
        );
      else
        pen.shape(pie(x, y, 4.1, 7.6 * pose.open, -0.75, 0.42), { fill: PAINT.mint, line: 0, soft: false });
    }
    if (pose.mouth !== 'bark')
      pen.stroke(
        [
          [28.5, 6.4],
          [23, 10],
          [16, 9.4],
          [11.6, 6.6],
        ],
        { line: 1.05, ends: [0.3, 0.4] },
      );
    pen.stroke(
      [
        [10.4, 8.4],
        [10.6, 5.8],
        [12.8, 5],
      ],
      { line: 0.75 },
    );
    pen.pop();
  }
}
