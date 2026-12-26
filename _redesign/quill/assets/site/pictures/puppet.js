/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A figure made of coils and strips that can move: its parts turn about their joints, and hang on one another.
export class Puppet {
  constructor(sheet) {
    this.sheet = sheet;
    this.parts = [];
    this.by = {};
  }
  /* everything that make() puts on the sheet belongs to this part. joint: where it turns; on: the part it hangs on */
  part(name, joint, on, make) {
    const { list, strips } = this.sheet;
    const [c, s] = [list.length, strips.length];
    make();
    const p = {
      name,
      joint,
      on: this.by[on] ?? null,
      coils: list.slice(c),
      strips: strips.slice(s),
      turn: 0,
      x: 0,
      y: 0,
      squash: 1,
    };
    this.parts.push(p);
    this.by[name] = p;
    return p;
  }
  /* after the sheet is done: which coils are ours */
  ready() {
    const at = new Map(this.sheet.coils.list.map((c, i) => [c.mark, i]));
    for (const p of this.parts) p.slots = p.coils.map((c) => at.get(c.mark));
    this.pose();
  }
  /* works out where everything is */
  pose() {
    const { springs } = this.sheet;
    for (const p of this.parts) {
      const up = p.on?.at ?? { a: 0, x: 0, y: 0 };
      // our joint, carried along by whatever we hang on
      const [c, s] = [Math.cos(up.a), Math.sin(up.a)];
      const [jx, jy] = p.joint;
      const [px, py] = [jx * c - jy * s + up.x + p.x, jx * s + jy * c + up.y + p.y];
      const a = up.a + p.turn;
      const [d, e] = [Math.cos(a), Math.sin(a)];
      p.at = { a, x: px - (jx * d - jy * e), y: py - (jx * e + jy * d) };
      const move = (x, y) => [x * d - y * e + p.at.x - x, x * e + y * d + p.at.y - y];
      p.coils.forEach((o, i) => springs.place(p.slots[i], ...move(o.x, o.y), a));
      for (const o of p.strips) {
        const [x, y] = move(0, 0);
        o.live.pivot = [0, 0];
        o.live.pose = [x, y, o.live.pose[2], a];
      }
    }
  }
}
