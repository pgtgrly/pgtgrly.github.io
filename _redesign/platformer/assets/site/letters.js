/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters of the featured game, on the phone. The first word drops in; the gap behind it is as wide as the letters that are missing.
// Wait, and they come too. After a bang they come down in another order.
import { TAU, clamp } from './kit/shape.js';
import { tiles as word, before, mixed } from './words.js';
import { smooth } from './page.js';
import { hear } from './noise.js';
const { sin, abs, max, floor } = Math;

export function letters({ left, ground, size, sky }) {
  const list = [], // the ones that are on their way or there
    at = (i) => left + (i + 0.5) * size,
    all = word.length;
  let turns = 0;
  const drop = (n) => {
    const first = list.length;
    while (list.length < n) {
      const i = list.length;
      list.push({
        i,
        letter: word[i].letter,
        x: at(i),
        y: sky,
        v: 0,
        lift: 0,
        turn: 0,
        wait: 0.1 + (i - first) * 0.24,
        down: false,
      });
    }
  };
  const clear = () => {
    list.length = turns = 0;
  };
  // every letter jumps, turns over and comes down as another one
  const bang = () => {
    if (!list.length) drop(before.length);
    const to = mixed(++turns);
    for (const t of list) {
      const next = word[to[t.i]].letter;
      if (t.down) Object.assign(t, { v: 12 + ((t.i * 7) % 5) * 1.6, spin: 1, way: t.i % 2 ? 1 : -1, next });
      else t.letter = next;
    }
  };
  const fall = (t, dt) => {
    t.v -= 30 * dt;
    t.y += t.v * dt;
    if (t.y > ground) return;
    hear('letter', t.x, { n: t.i });
    Object.assign(t, { y: ground, down: true, v: t.v * 0.3 });
  };
  const float = (t, dt) => {
    t.v += (-90 * t.lift - t.v * 5) * dt;
    t.lift += t.v * dt;
    t.y = ground + t.lift;
    t.turn = t.lift * 0.15 * sin(t.x);
    if (!(t.spin > 0)) return;
    t.spin = max(0, t.spin - dt * 1.9);
    t.turn += (1 - smooth(1 - t.spin)) * TAU * t.way;
    if (t.next && t.spin < 0.55) {
      t.letter = t.next;
      t.next = null;
    }
  };
  return {
    list,
    all,
    left,
    size,
    end: left + all * size,
    drop,
    clear,
    bang,
    mixed: () => turns > 0,
    // as if they had been there all along
    settle() {
      for (const t of list) Object.assign(t, { down: true, wait: 0, y: ground, v: 0, lift: 0 });
    },
    tick(dt) {
      for (const t of list) {
        t.wait -= dt;
        if (t.wait > 0) continue;
        if (t.down) float(t, dt);
        else fall(t, dt);
      }
    },
    // the one that is falling now, or waits to be let go: Fizz stands over it
    next: () => list.find((t) => !t.down),
    under(x) {
      const t = list[clamp(floor((x - left) / size), 0, all - 1)];
      return t?.down ? t : null;
    },
    tap(x, y) {
      const t = this.under(x);
      if (t && abs(x - t.x) < size / 2 && y < ground + 0.4 && y > ground - size)
        Object.assign(t, { v: 9, spin: 1, way: x > t.x ? 1 : -1 });
    },
    reach: () => left + max(0.01, list.filter((t) => t.down).length * size),
  };
}
