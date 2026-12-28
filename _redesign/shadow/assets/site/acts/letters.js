/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The featured game's word, one letter to a puppet. The bang throws the letters off, and they come back as the longer word.
import { before, tiles } from '../speller.js';
import { single } from '../cast/things.js';
import { near, rnd } from './common.js';

const WIDE = 1.5, // a letter and the gap after it, in its own size
  ABOVE = 7.5; // out of sight over the stage

export class Letters {
  constructor() {
    this.long = false;
    this.cheer = 0; // the longer word is pleased with itself, 0 to 1
    this.all = tiles.map(({ letter, i, late }) => {
      const p = single('tile', letter + (late ? '+' : ''), { d: 0.2 });
      p.rod('a', [0, 60], 760, (i - (tiles.length - 1) / 2) * 0.02);
      p.y = ABOVE;
      return p;
    });
  }
  get many() {
    return this.long ? tiles.length : before.length;
  }
  lay(S, k, y) {
    this.cx = S.cx;
    this.y = y;
    this.k = Math.min(k, S.w / (WIDE * Math.max(1, tiles.length) + 0.4));
    for (const p of this.all) p.scale = this.k;
  }
  home(i) {
    return this.cx + (i - (this.many - 1) / 2) * WIDE * this.k;
  }
  /** from: whoever has just blown up. */
  scatter(from) {
    this.long = !this.long && tiles.length > before.length;
    for (const p of this.all) {
      if (p.y > 6 || p.held) continue;
      const far = Math.hypot(p.x - from.x, p.y - from.y) || 1;
      p.flight = {
        vx: ((p.x - from.x) / far) * (3 + rnd() * 3),
        vy: 3 + rnd() * 3.5,
        va: (rnd() - 0.5) * 11,
      };
    }
  }
  /** since: seconds since the bang. up: the letters are drawn up out of the way. */
  step(w, dt, since, up) {
    const n = this.many;
    this.cheer = near(this.cheer, this.long && since > 4.4 ? 1 : 0, 3, dt);
    this.all.forEach((p, i) => {
      if (up || (i >= n && !p.flight)) {
        p.show = false;
        return;
      }
      const home = this.home(i),
        wob = Math.sin(w.t * 1.5 + i * 1.1) * 0.05;
      if (p.held) {
        p.flight = null;
        return;
      }
      if (p.flight) {
        const f = p.flight;
        f.vy -= 7 * dt;
        p.x += f.vx * dt;
        p.y += f.vy * dt;
        p.a += f.va * dt;
        p.lift = Math.min(1.2, p.lift + dt);
        if (since > 2.2 + i * 0.28) {
          p.flight = null;
          Object.assign(p, { lift: 0, x: home + (i - n / 2) * 0.4, y: ABOVE, a: i % 2 ? 0.5 : -0.5 });
        }
      } else if (i < n && !up) {
        const y = this.y + wob + Math.max(0, Math.sin(w.t * 5 - i * 0.7)) * 0.22 * this.cheer;
        if (p.y > y + 0.35 && near(p.y, y, 3.4, dt) <= y + 0.35)
          w.say('letter', p.x, { pitch: 1 + i * 0.06 });
        p.x = near(p.x, home, 4, dt);
        p.y = near(p.y, y, 3.4, dt);
        p.a = near(p.a, wob * 0.7 + (home - p.x) * 0.3, 5, dt);
      } else {
        p.x = near(p.x, home, 2, dt);
        p.y = near(p.y, ABOVE + 0.5, 2, dt);
      }
      p.show = p.y < ABOVE - 0.2;
    });
  }
}
