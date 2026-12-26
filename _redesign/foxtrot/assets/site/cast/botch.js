/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot: a round-shouldered boiler in rubber boots. His arms and legs are garden hose: folded too far they kink, and what is
// held back in them has to come out. Units: about 175 from the ground to the tip of the antenna.
import { PAINT, oval, flow } from '../draw/ink.js';
import { Hose } from '../draw/hose.js';
import { pie, hand, boot, BOOT } from './parts.js';

const H = 100, // the steps are written for a body this high
  HOSE = 6.2;

export class Botch {
  constructor() {
    const o = { thick: HOSE, stiff: 0.7, kinks: true };
    this.legs = [0, 1].map(() => new Hose(40, { ...o, points: 9, heavy: 0.1, kinks: false }));
    this.arms = [0, 1].map(() => new Hose(70, { ...o, points: 13, heavy: 0.6 }));
    this.wire = { x: 0, vx: 0 }; // the antenna, a spring of its own
    this.gauge = 0;
  }
  // a point of the barrel, y up from the hips
  warp(x, y) {
    const { squash, lean, bend, up } = this.pose,
      v = y / 60,
      fat = 1 + (1 / squash - 1) * (1.5 - 0.5 * v);
    return [x * fat + (lean * v + bend * v * v) * 45, -(up * H + y * squash)];
  }
  step(pose, x, y, dir = 1, size = 1) {
    this.pose = pose;
    const ride = this.last === undefined ? 0 : (x - this.last) / size;
    this.last = x;
    Object.assign(this, { x, y, dir, size });
    this.turn = pose.turn ?? pose.going * dir * 0.9; // how far he has turned away from us: -1 to 1
    if (Math.abs(ride) < 60)
      for (const h of [...this.legs, ...this.arms]) for (const q of h.was ?? []) q[0] += ride * 0.5;
    const go = pose.going > 0.5;
    this.feet = pose.feet.map(([fx, fy, t], i) => [(go ? dir * fx : fx) * H, -fy * H, t]);
    this.hips = [-1, 1].map((s) => s * (go ? 7 : 12));
    this.legs.forEach((h, i) => {
      const [fx, fy, t] = this.feet[i],
        way = go ? dir : i ? 1 : -1;
      h.step(
        this.warp(this.hips[i], 1),
        [fx + Math.sin(t * way) * (BOOT - 3), fy - Math.cos(t) * (BOOT - 3)],
        { pole: [0.6 * way, 0], from: [0, 1], into: [-Math.sin(t * way), Math.cos(t)] },
      );
    });
    const wide = 25 - 7 * Math.abs(this.turn);
    this.shoulders = [-1, 1].map((s) => this.warp(s * wide, 41));
    this.at = pose.hands.map(([hx, hy, t, kind], i) => {
      const s = this.shoulders[i],
        grip = pose.grip?.[i]; // a place in the picture that his hand holds on to
      if (grip) return [(grip[0] - x) / size, (grip[1] - y) / size, grip[2] ?? 0, grip[3] ?? 'fist'];
      return [
        s[0] + (go ? dir * hx : hx) * H * 1.12,
        s[1] - hy * H * 1.12,
        go ? (dir > 0 ? Math.PI / 2 - t : Math.PI / 2 + t) : t,
        kind,
      ];
    });
    this.arms.forEach((h, i) =>
      h.step(this.shoulders[i], this.at[i], {
        pole: pose.elbow?.[i] ?? (go ? [-0.3 * dir, 0.7] : [i ? 0.5 : -0.5, 0.5]),
        from: go ? [0, 1] : [i ? 0.8 : -0.8, 0.6],
      }),
    );
    // the head rides on the neck and comes a little late; the antenna later still
    const n = this.warp(0, 52),
      to = [
        n[0] + (pose.nod?.[0] ?? 0) * 10,
        n[1] - 9 - 31 * (1 + (pose.squash - 1) * 0.8) + (pose.nod?.[1] ?? 0) * 10,
      ];
    this.head ??= [...to];
    this.head[0] += (to[0] - this.head[0]) * 0.55;
    this.head[1] += (to[1] - this.head[1]) * 0.7;
    const w = this.wire,
      push =
        (this.head[0] - (this.hx ?? this.head[0]) + ride) * -0.9 +
        (this.head[1] - (this.hy ?? this.head[1])) * 0.35;
    w.vx = (w.vx + push - w.x * 0.22) * 0.8;
    w.x += w.vx;
    this.hx = this.head[0];
    this.hy = this.head[1];
    this.gauge +=
      ((pose.press ?? 0.35) +
        0.12 * Math.sin((this.t = (this.t ?? 0) + 1) * 2.1) * (pose.press ?? 0.35) -
        this.gauge) *
      0.4;
  }
  hose(pen, h) {
    const { p, r, corner } = h.line(5);
    pen.tubes([{ p, r }], { fill: PAINT.teal });
    // the pale stripe that garden hose has
    const at = (i, side) => {
        const a = p[Math.max(0, i - 1)],
          b = p[Math.min(p.length - 1, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [p[i][0] + ((a[1] - b[1]) / l) * r[i] * side, p[i][1] + ((b[0] - a[0]) / l) * r[i] * side];
      },
      stripe = (from, to) =>
        pen.stroke(
          p.slice(from, to).map((_, i) => at(from + i, -0.34)),
          { line: 0.95, ink: PAINT.sea, ends: [1, corner < 0 ? 1 : 0.2], soft: false },
        );
    if (corner < 0) return stripe(0, p.length);
    stripe(0, corner - 1);
    stripe(corner + 2, p.length);
    // a small star of creases where it has folded
    const c = p[corner],
      a = p[Math.max(0, corner - 9)],
      b = p[Math.min(p.length - 1, corner + 9)],
      inward = Math.atan2((a[1] + b[1]) / 2 - c[1], (a[0] + b[0]) / 2 - c[0]);
    for (const [t, long] of [
      [-1.15, 6.5],
      [-0.5, 9.5],
      [0.05, 7],
      [0.55, 9.5],
      [1.2, 6.5],
    ]) {
      const x = Math.cos(inward + t),
        y = Math.sin(inward + t);
      pen.stroke(
        [
          [c[0] + x * 0.8, c[1] + y * 0.8],
          [c[0] + x * long, c[1] + y * long],
        ],
        { line: 0.75, ends: [0.9, 0.1], reach: 0.8 },
      );
    }
  }
  arm(pen, i) {
    this.hose(pen, this.arms[i]);
    const s = this.shoulders[i],
      q = this.arms[i].p[1];
    pen.tubes(
      [
        {
          p: [
            [s[0] + (q[0] - s[0]) * 0.1, s[1] + (q[1] - s[1]) * 0.1],
            [s[0] + (q[0] - s[0]) * 0.75, s[1] + (q[1] - s[1]) * 0.75],
          ],
          r: HOSE + 1.8,
        },
      ],
      { fill: PAINT.ochre },
    );
    this.mitt(pen, i);
  }
  // one hand. Also drawn once more by whoever puts something into it
  mitt(pen, i) {
    const [x, y, t, kind] = this.at[i],
      p = this.arms[i].p,
      n = p.length,
      a = Math.atan2(p[n - 1][1] - p[n - 3][1], p[n - 1][0] - p[n - 3][0]);
    hand(pen, x, y, t + Math.atan2(Math.sin(a - t), Math.cos(a - t)) * 0.35, {
      kind,
      side: i ? 1 : -1,
      size: 1.16,
      cuff: PAINT.ochre,
    });
  }
  leg(pen, i) {
    this.hose(pen, this.legs[i]);
    const [x, y, t] = this.feet[i],
      go = this.pose.going > 0.5;
    boot(pen, x, y, t, go ? this.dir : i ? 1 : -1);
  }
  draw(pen) {
    const { pose, dir, turn: f } = this,
      go = pose.going > 0.5,
      far = (f || dir) > 0 ? 0 : 1,
      W = (l) => l.map(([x, y]) => this.warp(x, y));
    pen.push(this.x, this.y, 0, this.size);
    if (go || pose.behind === far) this.arm(pen, far);
    for (const i of go ? [far, 1 - far] : [0, 1]) this.leg(pen, i);
    // the neck, then the barrel
    const n = this.warp(0, 48);
    pen.tubes(
      [
        {
          p: [
            n,
            [(n[0] + this.head[0]) / 2, (n[1] + this.head[1] + 24) / 2],
            [this.head[0], this.head[1] + 24],
          ],
          r: 7,
        },
      ],
      { fill: PAINT.deep },
    );
    pen.shape(
      W([
        [-17, -4],
        [-27, 6],
        [-30, 20],
        [-27, 36],
        [-17, 49],
        [0, 53],
        [17, 49],
        [27, 36],
        [30, 20],
        [27, 6],
        [17, -4],
        [0, -6],
      ]),
      { fill: PAINT.orange, line: 1.15 },
    );
    pen.shape(
      W([
        [f * 7 - 26 + Math.max(0, -f) * 5, 14],
        [f * 7 - 20, 30],
        [f * 6, 36],
        [f * 7 + 20, 30],
        [f * 7 + 26 - Math.max(0, f) * 5, 14],
        [f * 7 + 17, 0],
        [f * 6, -4],
        [f * 7 - 17, 0],
      ]),
      { fill: PAINT.cream, line: 0.7 },
    );
    // a gauge on his tummy
    const g = this.warp(f * 8, 16),
      a = -Math.PI * (1.15 - 1.3 * this.gauge);
    pen.shape(oval(g[0], g[1], 9.6 * (1 - 0.12 * Math.abs(f)), 9.6), { fill: PAINT.sea, line: 0.8 });
    pen.stroke(
      [
        [g[0], g[1] + 1.5],
        [g[0] + Math.cos(a) * 7.6, g[1] + 1.5 + Math.sin(a) * 7.6],
      ],
      { line: 0.95, ends: [1, 0.3], ink: PAINT.brick },
    );
    for (const s of [-1, 0, 1])
      pen.shape(oval(...this.warp(s * 14 + f * 6, 43.5 - Math.abs(s) * 2.2), 1.5), {
        fill: PAINT.rust,
        line: 0,
      });
    this.face(pen);
    if (go || pose.behind === far) this.arm(pen, 1 - far);
    else for (const i of [0, 1]) this.arm(pen, i);
    pen.pop();
  }
  face(pen) {
    const { pose, turn: f, wire } = this,
      sq = 1 + (pose.squash - 1) * 1.1;
    pen.push(...this.head, pose.lean * 0.9 + (pose.tilt ?? 0), 1 / Math.sqrt(sq), sq);
    const ear = (s) => {
      const x = s * 42 - f * 9,
        k = 1 - 0.5 * Math.max(0, s * f);
      pen.shape(oval(x, 1, 8.5 * k, 12.5), { fill: PAINT.rust });
      pen.shape(oval(x + s * 1.4, 1, 4.4 * k, 7), { fill: PAINT.ochre, line: 0.6 });
    };
    // the antenna
    const tip = [-13 - f * 5 + wire.x * 1.1, -61 + Math.abs(wire.x) * 0.25],
      root = [-9 - f * 5, -27];
    pen.tubes(
      [
        {
          p: flow(
            [root, [root[0] - 7 + wire.x * 0.15, -38], [tip[0] * 0.6 + root[0] * 0.4 + 6, -49], tip],
            6,
          ),
          r: 2.1,
        },
      ],
      { fill: PAINT.deep, line: 0.8 },
    );
    pen.shape(
      [
        [-6, -6],
        [6, -6],
        [6, 6],
        [-6, 6],
      ].map(([x, y]) => [tip[0] + x + y * wire.x * 0.03, tip[1] - 3 + y]),
      { fill: PAINT.ochre, soft: false, line: 1 },
    );
    pen.stroke(
      [
        [tip[0] - 3, tip[1] - 6],
        [tip[0] + 0.5, tip[1] - 6.4],
      ],
      { line: 1, ink: PAINT.cream, ends: [0.8, 0.5] },
    );
    const near = f >= 0 ? 1 : -1;
    ear(near);
    pen.shape(oval(0, 0, 42, 31.5, 0, 28, 3.1), { fill: PAINT.orange, line: 1.2 });
    ear(-near);
    pen.stroke(
      [
        [-30 + f * 2, -24],
        [-10 + f * 3, -26.6],
        [9 + f * 3, -26.4],
      ],
      { line: 1.15, ink: PAINT.cream, ends: [0.4, 0.1] },
    );
    // the screen, and two tall pale eyes with a slice out of each
    const sx = f * 7;
    pen.shape(oval(sx, -4.5, 30 - 3 * Math.abs(f), 18.5, 0, 26, 3.4), { fill: PAINT.screen, line: 1.1 });
    pen.stroke(
      [
        [sx - 23, -14],
        [sx - 21.5, -18.4],
        [sx - 15, -19.8],
      ],
      { line: 0.85, ink: PAINT.sea, ends: [0.2, 0.2] },
    );
    const [lx, ly] = pose.look;
    for (const s of [-1, 1]) {
      const x = sx + s * 10.8 * (1 - 0.08 * Math.abs(f)) + lx * 6,
        y = -4.5 + ly * 3.5,
        k = 1 - 0.2 * Math.max(0, s * f);
      if (pose.happy > 0.5)
        pen.stroke(
          [
            [x - 6, y + 3],
            [x, y - 6],
            [x + 6, y + 3],
          ],
          { line: 1.9, ink: PAINT.mint, ends: [0.6, 0.6] },
        );
      else if (pose.open < 0.2)
        pen.stroke(
          [
            [x - 6, y + 1],
            [x, y + 3],
            [x + 6, y + 1],
          ],
          { line: 1.7, ink: PAINT.mint, ends: [0.5, 0.5] },
        );
      else
        pen.shape(pie(x, y, 6.5 * k, 12.6 * pose.open, -0.75 + 0.5 * lx, 0.42), {
          fill: PAINT.mint,
          line: 0,
          soft: false,
        });
    }
    // the mouth is a slot in the casing below the screen
    const mx = f * 9,
      kind = pose.mouth;
    if (kind === 'oh') pen.shape(oval(mx, 21.5, 4, 4.2), { fill: '#5b1d16', line: 0.9 });
    else if (kind === 'sing')
      pen.shape(
        [
          [mx - 12, 17.5],
          [mx, 19],
          [mx + 12, 17.5],
          [mx + 8, 25.5],
          [mx, 28],
          [mx - 8, 25.5],
        ],
        { fill: '#5b1d16', line: 0.9 },
      );
    else if (kind === 'worry')
      pen.stroke(
        [
          [mx - 10, 23],
          [mx - 5, 20],
          [mx, 23],
          [mx + 5, 20],
          [mx + 10, 22.4],
        ],
        { line: 1.1, ends: [0.4, 0.4] },
      );
    else {
      pen.stroke(
        [
          [mx - 13, 18.5],
          [mx - 6, 22.8],
          [mx, 23.8],
          [mx + 6, 22.8],
          [mx + 13, 18.5],
        ],
        { line: 1.2, ends: [0.5, 0.5] },
      );
      for (const s of [-1, 1])
        pen.stroke(
          [
            [mx + s * 11.5, 16.4],
            [mx + s * 14, 18.2],
            [mx + s * 14.4, 21],
          ],
          { line: 0.8 },
        );
    }
    pen.pop();
  }
}
