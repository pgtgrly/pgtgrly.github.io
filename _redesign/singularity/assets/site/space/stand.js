/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where you are and where you look, for every place on the page.
import { clamp, mix, smooth } from '../kit/shape.js';
import { add, cross, D, mul, unit } from './vec.js';

/* at each stop: how far out, degrees above the disc, degrees round, the hole's place on the screen (in halves of its height, right and up),
   field of view, roll, 1 for holding still and 0 for falling, degrees looked away from the hole */
const WIDE = [
  [46, 7.5, 0, 0, -0.4, 40, -4, 0, 0],
  [29, 11, 24, 0.62, -0.06, 44, -9, 0, 0],
  [20, 7, 60, 0.3, 0.4, 62, 4, 1, 0],
  [14, 9, 84, 0.42, 0.2, 66, 6, 1, 0],
  [2.05, 40, 150, 0, 0, 92, 0, 0.985, 168],
  [0.16, 40, 158, 0, 0, 84, 0, 0, 90],
  [40, -13, 200, 0.52, 0.0, 42, 8, 0, 0],
];
const TALL = [
  [52, 8, 0, 0, -0.16, 58, -8, 0, 0],
  [46, 11, 24, 0.04, 0.34, 58, -14, 0, 0],
  [21, 8, 60, 0.08, 0.6, 74, 8, 1, 0],
  [15, 10, 84, 0.06, 0.52, 74, 10, 1, 0],
  [2.05, 40, 150, 0, 0, 84, 0, 0.985, 163],
  [0.16, 40, 158, 0, 0, 90, 0, 0, 90],
  [48, -13, 200, 0, 0.2, 58, 12, 0, 0],
];
const [FAR, HIGH, ROUND, RIGHT, UP, VIEW, ROLL, HOLD, AWAY] = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export class Stand {
  asp = 1;
  tall = false;
  turn = { a: 0, i: 0, held: false }; // how far the visitor has dragged the view round
  lean = { x: 0, y: 0, tx: 0, ty: 0 }; // and how the pointer leans it
  constructor(band) {
    this.band = band;
  }
  get stops() {
    return this.tall ? TALL : WIDE;
  }
  /* the talks take more room on a small screen, so the hole hangs higher there. Returns that as a slope */
  sink(v) {
    this.stops[2][UP] = (this.tall ? 0.6 : 0.4) + v;
    return v * Math.tan((this.stops[2][VIEW] * D) / 2);
  }
  /* on a phone the studio's words push the hole up, and it may not get too big for the room that is left */
  lift(low) {
    const k = clamp(0.95 - low, 0.5, 1.05);
    TALL[1][UP] = low + 0.1 + 0.325 * k;
    TALL[1][FAR] = clamp(47 / k, 44, 60);
  }
  move(dt) {
    const { turn, lean } = this;
    if (!turn.held) {
      turn.a *= Math.exp(-dt * 0.55);
      turn.i *= Math.exp(-dt * 0.55);
    }
    lean.x += (lean.tx - lean.x) * Math.min(1, dt * 2.5);
    lean.y += (lean.ty - lean.y) * Math.min(1, dt * 2.5);
  }
  /* the numbers of the table for a place between two stops. The fall between them is not even: see each line */
  #between(u) {
    const S = this.stops;
    const i = clamp(Math.floor(u), 0, S.length - 1);
    const a = S[i];
    const b = S[Math.min(S.length - 1, i + 1)];
    const k = u - i;
    const e = smooth(0, 1, k);
    const deep = (from, to, k) => Math.exp(mix(Math.log(from), Math.log(to), k));
    const P = a.map((v, j) => (j === FAR ? deep(v, b[FAR], i === 5 ? 0 : e) : mix(v, b[j], e)));
    if (i === 1 && !this.band) {
      // from the studio down to the moon: the hole goes out of sight below, and rises over the ice
      const over = mix(a[UP], 0.12, smooth(0, 0.45, k));
      P[UP] = mix(mix(over, -0.85, smooth(0.45, 0.74, k)), b[UP], smooth(0.76, 1, k));
    }
    if (i === 3) {
      const turnUp = smooth(0.42, 1, k);
      P[FAR] = deep(a[FAR], b[FAR], smooth(0.12, 1, k));
      for (const j of [RIGHT, UP, ROLL]) P[j] = mix(a[j], b[j], turnUp);
      P[AWAY] = mix(a[AWAY], b[AWAY], smooth(0.5, 1, k));
    }
    if (i === 4) {
      P[HOLD] = k > 0.12 ? 0 : a[HOLD] * (1 - smooth(0, 0.12, k));
      P[FAR] = deep(2.05, 0.16, smooth(0.02, 1, k));
    }
    if (i === 5) {
      const c = k < 0.5 ? a : b;
      for (let j = 1; j < 9; j++) P[j] = c[j];
      P[FAR] = k < 0.5 ? mix(0.16, 0.06, k * 2) : mix(90, 40, smooth(0.5, 1, k));
    }
    if (this.band) {
      P[RIGHT] = this.asp * (this.asp > 1.5 ? 0.62 : 0.4);
      P[UP] = this.asp > 1.5 ? 0.12 : 0.3;
    }
    return P;
  }
  /* E: from the hole to you. F, R, U: ahead, right and up. h: towards the hole. own: with the visitor's own turning */
  at(u, own = true) {
    const { turn, lean } = this;
    const P = this.#between(u);
    const moon = this.band ? 0 : smooth(1.45, 1.8, u) * (1 - smooth(3.3, 3.7, u)); // there you turn your head, not the whole place
    if (own) {
      P[ROUND] += (turn.a / D + lean.x * 0.9) * (1 - moon);
      P[HIGH] = clamp(P[HIGH] + (turn.i / D + lean.y * 0.6) * (1 - moon), -86, 86);
    }
    if (Math.abs(P[HIGH]) < 2.5) P[HIGH] = P[HIGH] < 0 ? -2.5 : 2.5;
    const el = P[HIGH] * D;
    const az = P[ROUND] * D;
    const E = [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)];
    const h = mul(E, -1);
    const side = unit(cross(h, [0, 1, 0]));
    const over = cross(side, h);
    const foc = 1 / Math.tan((P[VIEW] * D) / 2);
    const yaw = Math.atan(P[RIGHT] / foc);
    const pit = -Math.atan(P[UP] / foc) + P[AWAY] * D;
    const spin = (a, b, x) => [
      add(mul(a, Math.cos(x)), b, Math.sin(x)),
      add(mul(b, Math.cos(x)), a, -Math.sin(x)),
    ];
    const [R1, U1] = spin(side, over, P[ROLL] * D);
    let [R, F] = spin(R1, h, yaw);
    let U;
    [F, U] = spin(F, U1, pit);
    if (own && moon) {
      [F, R] = spin(F, R, clamp(turn.a * 0.7, -0.8, 0.8) * moon + lean.x * 0.045 * moon);
      [F, U] = spin(F, U, (turn.i * 0.5 - lean.y * 0.03) * moon);
    }
    return { r: P[FAR], hover: P[HOLD], E, side, R, U, F, R1, U1, h, foc, yaw, pit };
  }
}
