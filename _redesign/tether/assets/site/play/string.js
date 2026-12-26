/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lead as it is seen: a row of points that hang, swing and lie on the ground, held to the exact path that lead.js works out.
// What is not needed is gathered in Botch's hand (`coil`), so it never lies about in heaps.
const COUNT = 34;
const WEIGHT = 26;
const THICK = 0.045;
const STIFF = 0.16; // how little it likes to bend

export class LeadString {
  /** `ends()` gives where it is held: [Botch's hand, Fetch's collar]. */
  constructor(pair, shapes, ends) {
    this.pair = pair;
    this.ends = ends;
    this.shapes = shapes;
    this.at = Array.from({ length: COUNT }, () => ({ x: 0, y: 0, px: 0, py: 0, lies: false }));
    this.coil = 0;
    this.lay();
  }

  path() {
    const [a, b] = this.ends();
    return [a, ...this.pair.lead.bends.map((k) => k.at), b];
  }

  lay() {
    const p = this.#along(this.path());
    this.at.forEach((n, i) => {
      [n.x, n.y] = p(i / (COUNT - 1));
      n.px = n.x;
      n.py = n.y;
    });
  }

  #along(path) {
    const run = [0];
    for (let i = 1; i < path.length; i++)
      run.push(run[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    this.run = run;
    const all = run.at(-1) || 1e-6;
    return (k) => {
      const s = k * all;
      let i = 1;
      while (i < path.length - 1 && run[i] < s) i++;
      const f = (s - run[i - 1]) / (run[i] - run[i - 1] || 1);
      return [
        path[i - 1][0] + (path[i][0] - path[i - 1][0]) * f,
        path[i - 1][1] + (path[i][1] - path[i - 1][1]) * f,
      ];
    };
  }

  step(dt) {
    const path = this.path();
    this.#along(path);
    const straight = this.run.at(-1);
    const spare = Math.max(0, this.pair.long - straight);
    const loose = this.pair.taut ? 0 : Math.min(spare, 0.3 + straight * 0.1);
    this.loose = (this.loose ?? loose) + (loose - (this.loose ?? loose)) * Math.min(1, dt * 12);
    this.coil = Math.max(0, spare - this.loose);
    const rest = (straight + this.loose) / (COUNT - 1);
    const pins = new Map(path.map((q, i) => [Math.round((this.run[i] / (straight || 1)) * (COUNT - 1)), q]));
    pins.set(0, path[0]);
    pins.set(COUNT - 1, path.at(-1));
    for (const n of this.at) {
      const vx = (n.x - n.px) * (n.lies ? 0.6 : 0.985);
      const vy = (n.y - n.py) * 0.985;
      n.px = n.x;
      n.py = n.y;
      n.x += Math.max(-0.5, Math.min(0.5, vx));
      n.y += Math.max(-0.5, Math.min(0.5, vy)) - WEIGHT * dt * dt;
    }
    for (let turn = 0; turn < 14; turn++) {
      for (let i = 1; i < COUNT; i++) {
        const a = this.at[i - 1];
        const b = this.at[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1e-6;
        const k = ((d - rest) / d) * 0.5 * (d > rest ? 1 : 0.25);
        a.x += dx * k;
        a.y += dy * k;
        b.x -= dx * k;
        b.y -= dy * k;
      }
      for (let i = 1; i < COUNT - 1; i++) {
        const [a, n, b] = [this.at[i - 1], this.at[i], this.at[i + 1]];
        n.x += ((a.x + b.x) / 2 - n.x) * STIFF;
        n.y += ((a.y + b.y) / 2 - n.y) * STIFF;
      }
      for (const [i, q] of pins) [this.at[i].x, this.at[i].y] = q;
    }
    for (const n of this.at) {
      const f = this.shapes.floor(n.x, n.y + 0.5, 1);
      n.lies = f !== null && n.y < f + THICK && n.py > f - 0.12; // not up through a shelf from below
      if (n.lies) n.y = f + THICK;
    }
    for (const [i, q] of pins) [this.at[i].x, this.at[i].y] = q;
  }
}
