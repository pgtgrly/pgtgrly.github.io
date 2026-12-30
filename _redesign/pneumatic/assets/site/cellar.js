// The cellar. The pipe makes a knot here that is too tight for ten letters: they jam, and the gauge climbs into the red.
import { stand } from './clay.js';
import { BRASS, COPPER } from './fittings.js';
import { cut } from './prints.js';
import { curve } from './front.js';
import { ease, min, mix, random, sin, PI } from './paintbox.js';

export function cellar(k) {
  const { c, e, W, H, bone, set, pipe, post, dug } = k,
    [top, low] = dug,
    deep = low - top;
  c.in(5).on(0);
  // bricks that stand out a little
  const some = random(9);
  c.paint('#c9694a', { rough: 0.8 });
  for (let i = 0; i < 46; i++) {
    const row = Math.floor(some() * (deep / (17 * e))),
      x = Math.floor(some() * ((W * 1.6) / (44 * e))) * 44 * e + (row % 2) * 22 * e - W * 0.3;
    c.at([x, -(top + 30 * e + row * 17 * e), 1 * e], () => c.box(41 * e, 14 * e, 5 * e, 1.5 * e));
  }
  // the gauge
  const m = [W * (k.wide ? 0.42 : 0.4), -(top + deep * 0.62), 120 * e],
    r = 54 * e;
  c.at(m, { turn: [PI / 2, 0, 0] }, () => {
    c.paint(...BRASS).lathe([[0, -16 * e], [r, -16 * e], [r * 1.06, -8 * e], [r * 1.1, 6 * e], [r * 1.02, 12 * e], [r * 0.94, 8 * e], [r * 0.94, 0]], 40); // prettier-ignore
  });
  c.paint('#ffffff', { rough: 0.5, gloss: 0.5 }).at([m[0], m[1], m[2] + 1 * e], () =>
    c.sheet(r * 1.9, r * 1.9, cut('dial')),
  );
  c.paint(...COPPER).tube(curve([[m[0] + r, m[1] - 10 * e, m[2] - 8 * e], [m[0] + r + 26 * e, m[1] - 14 * e, m[2]], [m[0] + r + 40 * e, m[1] + 26 * e, m[2] + 70 * e]], 8), 5 * e, 10); // prettier-ignore
  const needle = bone();
  c.on(needle).paint('#c5301f', { rough: 0.3, gloss: 1 });
  c.at([0, r * 0.3, 0], () => c.box(4 * e, r * 0.86, 3 * e, 1 * e));
  c.paint(...BRASS).at([0, 0, 1 * e], { turn: [PI / 2, 0, 0] }, () => c.rod(8 * e, 6 * e, 18));
  // steam from the seams
  const puffs = Array.from({ length: 12 }, (_, i) => {
    const b = bone();
    c.on(b).paint('#fff6ec', { rough: 1, glow: 0.12 }).ball(1, 1, 1, 10);
    return { b, t: 9, i, p: [0, 0, 0] };
  });
  c.on(0);
  let press = 0,
    v = 0,
    angle = 0,
    due = 0,
    next = 0;
  const jam = pipe.of(k.plug);
  return {
    top,
    low,
    jam,
    step(dt, s) {
      const near = s.y > top - H && s.y < low + H * 0.4;
      // how many wait behind the knot
      let n = 0;
      for (let i = 0; i < post.d.length; i++) if (post.d[i] > jam - 900 * e && post.d[i] <= jam + 1) n++;
      const want = post.plug === jam ? n / 10 : 0;
      press += (want - press) * min(1, dt * (want > press ? 1.6 : 6));
      if (!near) return false;
      const aim = mix(2.2, -2.25, ease(press)) + (press > 0.7 ? 0.09 * sin(s.t * 41) : 0);
      v += (aim - angle) * 160 * dt - v * 11 * dt;
      angle += v * dt;
      set(needle, stand([m[0], m[1], m[2] + 6 * e], { turn: [0, 0, angle] }));
      due -= dt;
      if (press > 0.62 && due < 0) {
        due = 0.16;
        const q = puffs[next++ % puffs.length],
          at = pipe.at(jam - (40 + 160 * (q.i % 4)) * e);
        Object.assign(q, { t: 0, p: at.p.map((x, r) => x + at.n[r] * at.wide), s: q.i % 2 ? 1 : -1 });
        if (next % 3 === 0) k.tell('strain', press);
      }
      let moves = press > 0.02;
      for (const q of puffs) {
        q.t += dt * 1.5;
        if (q.t > 1) {
          set(q.b, null);
          continue;
        }
        moves = true;
        const w = ease(q.t) * 60 * e;
        set(q.b, stand([q.p[0] + q.s * w * 1.4, q.p[1] + w, q.p[2] + 14 * e + w * 0.4], { big: (3 + 17 * ease(q.t * 1.5)) * e * (1 - q.t) ** 0.6 })); // prettier-ignore
      }
      return moves;
    },
  };
}
