/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pointer is wind: where it goes, the air in the window is pushed along, thinned, and slowly comes back.
const WIDE = 48;
const TALL = 28;
const REACH = 0.2; // of the window's height: how far round the pointer
const PUSH = 0.75; // how much of the pointer's own speed the air takes on
const CURL = 0.5; // and how much of it turns round at both sides
const CLOSES = 1.05; // how fast it all comes back, a second
const CALMS = 3.2;
const THIN = 2.2;
export const MOST = 0.16; // the furthest that anything is moved, in half windows

export class Wind {
  constructor(g) {
    this.data = new Float32Array(WIDE * TALL * 4); // moved x, moved y, thinned
    this.speed = new Float32Array(WIDE * TALL * 2);
    this.field = g.flat(WIDE, TALL, { data: this.data });
    this.strong = 0; // how much is still moving
    this.at = null;
  }

  /** at: [x, y] of the pointer, -1 to 1, or null. shape: how wide the window is for its height. */
  step(dt, at, shape) {
    const was = this.at;
    this.at = at;
    let v = at && was ? [(at[0] - was[0]) / dt, (at[1] - was[1]) / dt] : [0, 0];
    const fast = Math.hypot(...v);
    if (fast > 7) v = v.map((a) => (a * 7) / fast);
    if (fast > 0.02) this.strong = 1;
    if (this.strong < 0.004) return;
    this.strong *= Math.exp(-dt * CLOSES * 0.7);
    const { data, speed } = this;
    const [still, back] = [Math.exp(-dt * CALMS), Math.exp(-dt * CLOSES)];
    for (let j = 0, i = 0; j < TALL; j++)
      for (let k = 0; k < WIDE; k++, i++) {
        const x = ((k + 0.5) / WIDE) * 2 - 1;
        const y = ((j + 0.5) / TALL) * 2 - 1;
        if (at && fast > 0.02) {
          const [dx, dy] = [((x - at[0]) * shape) / 2 / REACH, (y - at[1]) / 2 / REACH];
          const near = Math.exp(-(dx * dx + dy * dy));
          const side = (dx * v[1] - dy * v[0]) / (fast + 0.01);
          speed[i * 2] += (v[0] * PUSH + v[1] * side * CURL) * near * dt * 9;
          speed[i * 2 + 1] += (v[1] * PUSH - v[0] * side * CURL) * near * dt * 9;
          data[i * 4 + 2] = Math.min(1, data[i * 4 + 2] + near * Math.min(fast, 3) * dt * THIN);
        }
        speed[i * 2] *= still;
        speed[i * 2 + 1] *= still;
        for (const c of [0, 1])
          data[i * 4 + c] = Math.max(
            -MOST,
            Math.min(MOST, (data[i * 4 + c] + speed[i * 2 + c] * dt * 0.4) * back),
          );
        data[i * 4 + 2] *= back;
      }
    this.field.fill(data);
  }
}
