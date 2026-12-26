/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What lies in the ground at each stop.
import { rng, clamp, mix } from '../kit/shape.js';
import { spotOf, put, clear, hole, tie, page, quiet } from './plan.js';
import { dig } from './state.js';
import { name } from './name.js';
import { land, layers, u, loose, PI, $$ } from './stage.js';
import { at, join, paint } from '../kit/geo.js';
import * as made from './tools.js';
import { Walker } from './walker.js';
import {
  fern,
  fish,
  ammonite,
  K,
  trilobite,
  lampshell,
  sharkTooth,
  urchin,
  long,
  vertebra,
} from './bones.js';

import { layLetters } from './letters.js';
import { layCrew } from './crew.js';

/* ---- the name, and what the diggers left round it ---- */
function layName() {
  const nm = spotOf('name'),
    T0 = dig.tagged[0];
  const fit = Math.min(nm.h, nm.w * (dig.small ? 1.28 : 0.56)),
    n = name(dig.small ? nm.w - 6 : Math.min(nm.w, fit * 2.12), fit, { small: dig.small });
  put(n.geometry, nm.x, nm.y, dig.small ? 3 : 0);
  land.u_sandy.value[0] = dig.small ? 4 : clamp(fit * 0.011, 3, 6);
  dig.lettersAt = { ...n, x: nm.x, y: nm.y, h: fit };

  if (!dig.small) {
    {
      const x = T0.x + T0.w / 2 + 160;
      if (x < dig.W - 170) put(at(made.scale(10, 25), 0, 0, 0, 0, 0, 0.02), x, dig.H - 118, 11);
    }
    put(at(made.hat(), 0, 0, 0, 0, 0, 0.5, 0.98), dig.W + 12, dig.H - 214);
    {
      const roomy = nm.x - Math.min(nm.w, fit * 2.12) / 2 > 70;
      put(
        at(made.bucket(layers[0].sand), 0, 0, 0, 0, 0, 2.3, 0.92),
        roomy ? 12 : 60,
        roomy ? dig.H * 0.53 : nm.y - fit / 2 - 100,
      );
    }
    for (const x of [dig.W * 0.5, dig.W - 130, dig.W * 0.3])
      if (clear(x, dig.tops[1] + 112, 100)) {
        put(at(made.sieve(), 0, 0, 0, 0, 0, 0.3), x, dig.tops[1] + 112);
        break;
      }
  } else {
    put(at(made.scale(8, 17), 0, 0, 0, 0, 0, -0.03, 0.8), dig.W * 0.5, nm.y + fit / 2 + 34, 9);
    put(at(made.hat(), 0, 0, 0, 0, 0, 0.5, 0.52), dig.W - 6, nm.y - fit / 2 - 26);
  }
  if (T0) {
    const h = hole(T0),
      px = dig.small ? h[0] + 14 : h[0] - 26,
      pyy = dig.small ? T0.y - T0.h / 2 - 22 : -h[1] - 74;
    tie(T0, px, pyy, dig.small ? 0.08 : 0.3);
    put(at(made.peg(), 0, 0, 0, 0, 0, 0, 0.9), px, pyy);
  }
}
// a peg on every other crossing of the strings
function layPegs(o) {
  const g = u.uGrid.value;
  for (let x = g.x; x < dig.W + 20; x += g.y)
    for (let py = g.z; py < dig.D; py += g.w)
      if (
        (Math.round(x / g.y) + Math.round(py / g.w)) % 2 === 0 &&
        !dig.tagged.some((a) => Math.abs(a.x - x) < a.w / 2 + 16 && Math.abs(a.y - py) < a.h / 2 + 16) &&
        py > 90
      )
        put(at(made.peg(), 0, 0, 0, 0, 0, o() * 2, dig.small ? 0.75 : 1), x, py);
}
function layBomb() {
  const s = spotOf('bomb'),
    R = Math.min(s.w, s.h) * 0.29,
    S = made.studio();
  const g = { x: s.x, y: s.y, R, n: dig.bom?.n || 0, t: -1, gone: 0 };
  g.badge = put(at(S.badge, 0, 0, 0, 0.05, -0.07, 0, R * 0.98), s.x, s.y, 5);
  g.body = put(at(S.body, 0, 0, 0, 0, 0, 0, R * 0.5), s.x - R * 0.13, s.y + R * 0.13, R * 0.3);
  g.star = put(
    at(S.star, 0, 0, 0, 0, 0, 0, R * 0.5),
    s.x - R * 0.13 + S.end.x * R * 0.5,
    s.y + R * 0.13 - S.end.y * R * 0.5,
    R * 0.3 + 2,
    loose,
  );
  dig.bom = g;
  {
    const a = dig.tagged.find((a) => a.el.classList.contains('about'));
    if (!dig.small) tie(a, s.x + R * 1.3, s.y + R * 0.9, 0.15);
    else if (a) {
      const h = hole(a),
        px = h[0] + 12,
        py = a.y - a.h / 2 - 15;
      tie(a, px, py, 0.08);
      put(at(made.peg(), 0, 0, 0, 0, 0, 0, 0.7), px, py);
    }
  }
}
/* ---- the big one ---- */
function layWalker() {
  const s = spotOf('walker'),
    L = Math.min(s.w * (dig.small ? 1.24 : 0.98), s.h * 1.24, 1040),
    x = s.x + L * (dig.small ? 0.05 : -0.1),
    py = s.y + s.h * 0.02;
  if (
    !dig.big ||
    !dig.big.lie ||
    Math.abs(dig.big.L - L) > 1 ||
    Math.abs(dig.big.x - x) > 1 ||
    Math.abs(dig.big.y + py) > 1
  ) {
    dig.big = new Walker(L, x, -py);
    dig.big.state = 'lying';
    dig.big.fresh = 1;
  }
  dig.big.s = s;
  dig.big.path0 = null;
  still0();
  const b = dig.tagged.find((a) => a.el.classList.contains('small'));
  if (b) {
    const h = hole(b);
    tie(b, h[0] - 60, -h[1] - 80, 0.3);
  }
  if (!dig.small) put(at(made.trowel(), 0, 0, 0, 0, 0, 2.5, 0.9), s.x + s.w * 0.4, s.y - s.h * 0.42, 2);
}
function layAmber() {
  const s = spotOf('amber');
  if (s) {
    const R = Math.min(s.w, s.h) * 0.42,
      A = made.amber(R);
    put(join([A.drop, A.bug]), s.x, s.y, R * 0.12).tap = 'amber';
  }
}
/* ---- the forest and the pond that went flat, and the floor of the sea ---- */
function layForest() {
  const s = spotOf('fern'),
    e = spotOf('fish'),
    L = s.h * 0.92;
  put(at(fern(L, 2), 0, 0, 0, 0, 0, 0.1), s.x - s.w * 0.06, s.y + L * 0.5, 0.1);
  put(at(fern(L * 0.72, 5), 0, 0, 0, 0, 0, -0.62), s.x - s.w * 0.12, s.y + L * 0.46, 0.2);
  put(at(fern(L * 0.5, 8), 0, 0, 0, 0, 0, 0.95), s.x + s.w * 0.1, s.y + L * 0.42, 0);
  const F = Math.min(e.w * 1.05, e.h * 3);
  put(at(fish(F), 0, 0, 0, 0, 0, -0.12), e.x, e.y, 1.5);
  put(at(fish(F * 0.46, '#4a3626'), 0, 0, 0, 0, 0, PI + 0.34), e.x - F * 0.34, e.y + F * 0.2, 1.2);
}
function laySea() {
  dig.shells = $$('[data-find="shell"]').map((el, i) => {
    const s = page(el),
      R = Math.min(s.w, s.h) * 0.47,
      P = [
        () => paint(ammonite(R, { ribs: 38 }), '#a8744a', K.shell, 0.55),
        () => paint(at(trilobite(R * 1.42), 0, 0, 0, 0, 0, -0.3), '#4b4038', K.bone, 0.4),
        () => paint(at(lampshell(R * 1.95), 0, R * 0.1, 0, 0, 0, 0.2), '#c9a582', K.shell, 0.5),
        () => paint(at(sharkTooth(R * 1.7), 0, 0, 0, 0, 0, 0.25), '#5d5650', K.bone, 0.6),
        () => paint(at(urchin(R * 1.85), 0, 0, 0, 0, 0, 0.4), '#cdb491', K.bone, 0.2),
      ][i % 5];
    const m = put(P(), s.x, s.y, i === 0 ? R * 0.1 : 1);
    m.tap = 'shell';
    m.R = R;
    m.i = i;
    tie(
      dig.tagged.find((a) => a.el === el.nextElementSibling),
      s.x - R * 0.3,
      s.y + R * 0.55,
      0.1,
    );
    return m;
  });
  const o2 = rng(4);
  for (let i = 0; i < (dig.small ? 9 : 20); i++) {
    const x = o2() * dig.W,
      py = dig.tops[5] + 90 + o2() * (dig.D - dig.tops[5] - 130),
      R = 9 + o2() * 17;
    if (
      dig.tagged.some((a) => Math.abs(a.x - x) < a.w / 2 + R && Math.abs(a.y - py) < a.h / 2 + R) ||
      dig.shells.some((s) => Math.hypot(s.position.x - x, s.position.y + py) < s.R + R + 14)
    )
      continue;
    const k = i % 3;
    put(
      k
        ? paint(
            at(
              k > 1 ? lampshell(R * 1.8) : ammonite(R, { turns: 2.6, ribs: 24, sides: 9 }),
              0,
              0,
              0,
              0,
              0,
              o2() * 6,
            ),
            k > 1 ? '#b59a78' : '#94704e',
            K.shell,
            0.4,
          )
        : paint(
            at(ammonite(R * 0.8, { turns: 2.4, ribs: 20, sides: 9 }), 0, 0, 0, 0, 0, o2() * 6),
            '#7f6a4e',
            K.shell,
            0.5,
          ),
      x,
      py,
      0,
    );
  }
}
function layOdds(o) {
  // little things nobody has found yet, under the packed earth
  const hide = (g, x, py, z = -2) => {
    if (!dig.tagged.some((a) => Math.abs(a.x - x) < a.w / 2 + 14 && Math.abs(a.y - py) < a.h / 2 + 14))
      put(g, x, py, z);
  };
  hide(at(made.toyAuto(21), 0, 0, 0, 0, 0, 0.7), dig.W * 0.47, mix(dig.tops[1], dig.tops[2], 0.87), -9);
  hide(made.coin(13), dig.W * 0.9, mix(dig.tops[1], dig.tops[2], 0.2), 1);
  hide(made.coin(11), dig.W * 0.55, mix(dig.tops[2], dig.tops[3], 0.9), 1);
  hide(at(made.gem(15), 0, 0, 0, 0, 0, 0.4), dig.W * 0.72, mix(dig.tops[4], dig.tops[5], 0.93), 0);
  hide(at(made.toyAuto(17), 0, 0, 0, 0, 0, 2.4), dig.W * 0.16, mix(dig.tops[3], dig.tops[4], 0.82), -7);
  for (let i = 0; i < 26; i++) {
    const x = o() * dig.W,
      k = 1 + Math.floor(o() * 3),
      py = mix(dig.tops[k] + 50, dig.tops[k + 1] - 40, o());
    hide(
      paint(
        at(
          i % 3 ? long(26 + o() * 34, 4 + o() * 3, i, 1.6) : at(vertebra(), 0, 0, 0, 0, 0, 0, 9 + o() * 6),
          0,
          0,
          0,
          0,
          0,
          o() * 6,
        ),
        '#cdb488',
        K.bone,
        0.15,
      ),
      x,
      py,
      0,
    );
  }
}
export function fill() {
  const o = rng(12);
  layName();
  layPegs(o);
  layBomb();
  layLetters();
  layCrew();
  layWalker();
  layAmber();
  layForest();
  laySea();
  layOdds(o);
}
export const still0 = () => {
  quiet.clear();
  if (dig.big.state === 'lying') {
    dig.big.lie = 1;
    dig.big.draw(quiet, 0, 0);
  }
  quiet.done();
  dig.big.marks = dig.big.state === 'lying' ? dig.big.pts.map((p) => ({ x: p.x, y: -p.y, on: 0 })) : [];
};
