/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way the camera goes: standing in front of each page, swinging past the wall's side from one to the next, in through the hole to the
// works, and round the end of the wall back out again.
import { along, look, pose } from '../eye.js';
import { mix, smooth } from '../kit/shape.js';

const DEG = 180 / Math.PI;
// how far each page in front is seen from the side and from below, in degrees
const SIDES = [
  [-16, 5],
  [13, -4],
  [-13, 4],
  [10, -4],
  [0, 0],
  [-15, 3],
];
const SIDES_TALL = [
  [-9, 4],
  [8, -3],
  [-7, 3],
  [7, -3],
  [0, 0],
  [-8, 2],
];

export class Route {
  /* back: which stop is behind the wall. door: where the hole is. deck: the floor behind */
  constructor(grid, { back, door, deck, hall }) {
    this.back = back;
    this.tall = grid.tall;
    this.fov = grid.band ? 0.2 : grid.tall ? 0.62 : 0.54;
    const aspect = grid.vw / grid.vh;
    const box = [0, 0, grid.W, grid.H * grid.ch];
    const fit = (yaw, pitch, fill) =>
      pose({ yaw: yaw / DEG, pitch: pitch / DEG, fov: this.fov, aspect, box, fill });
    if (grid.band) {
      this.rests = [
        pose({ yaw: grid.tall ? -0.1 : -0.16, pitch: 0.1, fov: this.fov, aspect, box, fill: 1.06 }),
      ];
      return;
    }
    const first = grid.tall ? 0.975 : 1.02;
    this.rests = (grid.tall ? SIDES_TALL : SIDES).map(([yaw, pitch], i) =>
      fit(yaw, pitch, i ? 0.985 : first),
    );
    this.#through(grid, door, deck, hall);
  }
  #through({ W, H, ch, tall }, { x, y }, f, { x0 }) {
    this.end = tall
      ? { eye: [x + 22, f + 11, -21], at: [x - 7, f + 2.6, -10.2] }
      : { eye: [x + 27, f + 9.5, -20.5], at: [x - 19, f + 11.5, -13] };
    const { eye, at } = this.end;
    const from = look(this.rests[this.back - 1]);
    const to = look(this.rests[this.back + 1]);
    const wheel = [x - 2, f + 8, -11.5];
    this.in = [
      [0, from.eye, from.at],
      [0.3, [x + 0.5, y + 0.5, 27], [x, y, -6]],
      [0.46, [x + 4, y + 0.6, 6], wheel],
      [0.6, [x + (tall ? 6.5 : 9), y + 1.4, -4.6], wheel],
      [0.78, [mix(x, eye[0], 0.72), mix(y, eye[1], 0.7) + 1.4, -15], [x - 6, f + 9, -12]],
      [1, eye, at],
    ];
    const wide = tall ? 9 : 0; // on a phone there is less to see at once, so stay further off
    this.out = [
      [0, eye, at],
      [0.22, [x + 6, f + 10.5, -21.6], [x - 30, f + 12, -15]],
      [0.4, [x * 0.45, f + 10.5, -20.4], [x0 - 14, f + 14, -13]],
      [0.55, [x0 - 7, f + 11, -12], [x0 - 18, f + 14, 5]],
      [0.64, [x0 - 14, f + 13, 1], [x0 - 1, f + 17, 30]],
      [0.74, [x0 - 14, f + 17, 14], [x0 + 14, f + 19, 26]],
      [0.86, [x0 + 2 - wide, H * ch * 0.55, 52 + wide], [W * 0.4, H * ch * 0.5, 0]],
      [1, to.eye, to.at],
    ];
  }

  /* where the camera is at v stops. lean: which way the visitor looks, -1 to 1 */
  at(v, lean = { x: 0, y: 0 }) {
    const { rests, back, fov } = this;
    const [dx, dy] = [lean.x * 0.085, lean.y * 0.05];
    if (rests.length === 1) return { ...look(rests[0], dx, dy), fov };
    const i = Math.floor(v);
    const e = v - i;
    const near = Math.max(0, 1 - Math.abs(v - back) * 1.9);
    const wide = mix(fov, this.tall ? 1.02 : 0.84, smooth(0, 1, near));
    if (i === back || (i === back - 1 && e > 0.0005)) {
      const r =
        i === back && e < 0.0005
          ? { eye: [...this.end.eye], at: [...this.end.at] }
          : along(i === back ? this.out : this.in, e);
      const much = i === back && e < 0.0005 ? 1 : 0.4 * (i === back - 1 && e < 0.5 ? 0 : 1);
      r.at = [r.at[0], r.at[1] + lean.y * 3 * much, r.at[2] - lean.x * 3.2 * much];
      return { ...r, fov: wide };
    }
    const a = rests[Math.min(rests.length - 1, i)];
    if (e < 0.0005) return { ...look(a, dx, dy), fov: wide };
    // from one page to the next the camera swings wide, and comes close to the cards on the way
    const b = rests[Math.min(rests.length - 1, i + 1)];
    const s = Math.sin(Math.PI * e);
    const swing = {
      at: a.at.map((q, k) => mix(q, b.at[k], e)),
      yaw: mix(a.yaw, b.yaw, e) + (i % 2 ? 0.78 : -0.78) * s ** 1.6,
      pitch: mix(a.pitch, b.pitch, e) - 0.2 * s,
      d: Math.exp(mix(Math.log(a.d), Math.log(b.d), e)) * (1 - 0.4 * s),
    };
    return { ...look(swing, dx, dy), fov: wide };
  }
}
