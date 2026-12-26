/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch. Between two stops they walk while the street goes by; how fast is up to the scroll bar. At a stop they have
// their marks, and the scene there says what they do on them.
import { Botch } from './botch.js';
import { Fetch } from './fetch.js';
import { walk, wait, between, wrap } from './steps.js';

const REACH = { botch: 120, fetch: 60 }; // how far two steps go

export class Stars {
  constructor(film) {
    this.film = film;
    this.botch = new Botch();
    this.fetch = new Fetch();
    this.way = { botch: { c: 0, go: 0, idle: 0, dir: 1 }, fetch: { c: 0, go: 0, idle: 0, dir: 1 } };
  }
  // where they are on the glass now: [x, y, which way they look, size]
  mark(who) {
    const { u, acts, stage, phone } = this.film,
      k = Math.floor(u),
      t = u - k,
      a = acts[k].marks()[who];
    if (t < 1e-4 || !acts[k + 1]) return a;
    const b = acts[k + 1].marks()[who],
      size = phone ? 0.86 : 1.12,
      mid = [stage.x * 200 + (who === 'botch' ? -30 : 95) * size, phone ? 24 : 40, 1, size],
      to = (i) => 2 * mid[i] - (a[i] + b[i]) / 2,
      s = 1 - t,
      at = (i) => s * s * a[i] + 2 * s * t * to(i) + t * t * b[i];
    return [at(0), at(1), t < 0.5 ? a[2] : b[2], at(3)];
  }
  step() {
    const { film } = this,
      { b, slid } = film,
      k = Math.round(film.u),
      act = film.acts[k];
    for (const who of ['botch', 'fetch']) {
      const w = this.way[who],
        [x, y, dir, size] = this.mark(who),
        over = x - (w.x ?? x) - slid; // how far over the ground
      w.x = x;
      w.y = y;
      const fast = Math.abs(over) > 0.7;
      w.idle = fast ? 0 : w.idle + 1;
      const on = w.idle < 3;
      if (fast) w.dir = Math.sign(over);
      w.c = wrap(w.c + Math.min(0.15, Math.abs(over) / (REACH[who] * size)));
      if (fast && Math.abs(over) / (REACH[who] * size) > 0.13 && film.frame % 5 === 0)
        film.bits.add('puff', x - w.dir * 40 * size, y - 6, { vx: -w.dir * 2, size: 0.7 * size, life: 9 });
      w.go += ((on ? 1 : 0) - w.go) * 0.55;
      if (w.go < 0.05) w.go = 0;
      if (w.go > 0.95) w.go = 1;
      const at = Math.abs(film.u - k) < 0.004;
      if (who === 'botch') {
        const rest = (at && act.botch?.(b)) || { ...wait(b, 0.5), look: [0, 0], turn: 0 };
        this.botch.step(
          w.go ? between(rest, { ...walk(w.c), turn: undefined }, w.go) : rest,
          x,
          y,
          w.go > 0.5 ? w.dir : dir,
          size,
        );
      } else {
        const rest = (at && act.fetch?.(b)) || Fetch.pose(b);
        this.fetch.step(
          w.go > 0.5 ? Fetch.pose(w.c * 2, { go: 1 }) : rest,
          x,
          y - (w.go > 0.5 ? 0 : (rest.jump ?? 0)),
          w.go > 0.5 ? w.dir : dir,
          size,
        );
      }
      // feet are woodblocks
      const down = Math.floor(w.c * 2 + 0.05);
      if (on && down !== w.down)
        film.sound.play(who === 'botch' ? 'foot' : 'paw', {
          gain: 0.5,
          pan: x / 900,
          pitch: down % 2 ? 1 : 0.84,
        });
      w.down = down;
    }
  }
  // does somebody have a hand on him?
  hit(x, y) {
    const inside = (o, w, h) => Math.abs(x - o.x) < w * o.size && y < o.y + 10 && y > o.y - h * o.size;
    return inside(this.fetch, 52, 95) ? 'fetch' : inside(this.botch, 48, 170) ? 'botch' : null;
  }
  draw(pen) {
    for (const [who, w] of [
      ['botch', 54],
      ['fetch', 46],
    ])
      pen.shade(this[who].x + 4 * this[who].size, this.way[who].y, w * this[who].size);
    const first = this.fetch.y > this.botch.y ? [this.botch, this.fetch] : [this.fetch, this.botch];
    for (const o of first) o.draw(pen);
  }
}
