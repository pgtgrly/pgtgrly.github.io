/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A list of parts that hang on each other: a place that can be moved, turned and shrunk, and what is put there.
export const SIZE = 20; // numbers for each part

const mul = (a, b) => {
  const o = new Array(9);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
  return o;
};
/* a turn about x, y or z. Rows are where the part's own three ways point */
const about = {
  x: (c, s) => [1, 0, 0, 0, c, s, 0, -s, c],
  y: (c, s) => [c, 0, -s, 0, 1, 0, s, 0, c],
  z: (c, s) => [c, s, 0, -s, c, 0, 0, 0, 1],
};

export class Place {
  constructor(list, at = [0, 0, 0], way = [1, 0, 0, 0, 1, 0, 0, 0, 1], scale = 1) {
    Object.assign(this, { list, at, way, scale });
  }
  /* a point given in this place's own measure */
  to(x, y, z) {
    const { at, way, scale: s } = this;
    return [0, 1, 2].map((k) => at[k] + s * (x * way[k] + y * way[3 + k] + z * way[6 + k]));
  }
  move(x, y, z) {
    return new Place(this.list, this.to(x, y, z), this.way, this.scale);
  }
  turn(axis, a) {
    return new Place(this.list, this.at, mul(about[axis](Math.cos(a), Math.sin(a)), this.way), this.scale);
  }
  size(s) {
    return new Place(this.list, this.at, this.way, this.scale * s);
  }
  /* w, h, d: how large. round: how soft its edges are, one number or one for each way. stuff: see crew/glsl.js */
  put(w, h, d, round, paint, stuff = 0) {
    const s = this.scale / 2;
    const half = [w * s, h * s, d * s];
    const soft = [round].flat();
    const r = half.map((v, k) => Math.min(v, (soft[k] ?? soft[0]) * this.scale));
    this.list.push(...this.way, ...this.at, ...half, ...r, paint, stuff);
    return this;
  }
  ball(r, paint, stuff) {
    return this.put(r * 2, r * 2, r * 2, r, paint, stuff);
  }
  /* a rod from here to there (in this place's measure), and the place at its far end */
  rod(x, y, z, thick, paint, stuff) {
    const long = Math.hypot(x, y, z) || 1e-4;
    const up = [x / long, y / long, z / long];
    const side = Math.abs(up[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const a = cross(side, up);
    const l = Math.hypot(...a);
    const x1 = a.map((v) => v / l);
    const way = mul([...x1, ...up, ...cross(x1, up)], this.way);
    const mid = new Place(this.list, this.to(x / 2, y / 2, z / 2), way, this.scale);
    mid.put(thick, long + thick, thick, thick / 2, paint, stuff);
    return this.move(x, y, z);
  }
}
