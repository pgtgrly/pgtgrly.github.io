/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// After a full turn the first picture stands there again. Then it parts in the middle, right through the name, and its two halves
// swing towards you. They are as thick as a house wall, and you walk through between them.
import { mat, rgb } from './metal.js';
import { barrel, housing, INK } from './lock.js';
import { BRUSHED, PEARLS, SUNRAY } from './finish.js';
import { clip, ease, mix, max } from './art.js';

const WIDEST = 1.6, // radians that a half swings
  PAST = 120, // px: so far behind the door the eye stops
  THICK = 0.5; // of the width of a half

// `w` runs from 0, shut, to 1, in the garden. `off` is how far from the eye the door stands before it opens
export function opening(w, off) {
  const swing = WIDEST * ease(clip((w - 0.08) / 0.68)),
    go = ease(clip((w - 0.3) / 0.68));
  return { swing, crack: clip((w - 0.03) / 0.07), far: (off + PAST) * (1 - go), at: mix(off, -PAST, go) };
}

// how far to each side of the middle something can be seen between the halves, in px
export function between(s, { swing, at, size, wide }) {
  const deep = wide * THICK * size,
    post = wide * size + deep;
  // an edge of the half, on its front or `back` px behind that
  const seen = (back) => {
    const far = at - post * Math.sin(swing) + back * Math.cos(swing);
    return far < 20 ? Infinity : ((post * (1 - Math.cos(swing)) - back * Math.sin(swing)) * s.eye) / far;
  };
  return Math.min(seen(0), seen(deep)) + 6;
}

export function door(b, own, parts, s, plan) {
  const { swing, at, y, size, wide, rise, pick } = plan,
    deep = wide * THICK,
    post = wide + deep, // it hangs so far out that nothing of it is left in the doorway once it stands open
    high = (146 + rise) * 2;
  const both = [-1, 1].map((half) => () => {
    // hinged at the edge of the window, on its front
    const place = mat.mul(
      mat.move(0, y, s.eye - at),
      mat.size(size),
      mat.move(half * post, 0, 0),
      mat.swing(half * swing),
      mat.move(-half * post, 0, 0),
    );
    const eye = seenFrom(place, s.eye);
    // the back, the thick edge, the front: whichever of them can be seen
    if (eye[2] < -deep) {
      b.m = mat.mul(place, mat.move(0, 0, -deep));
      b.plate((half * wide) / 2, 0, wide, high, {
        bevel: [6, 0],
        ink: INK.night,
        grain: PEARLS,
        deep: 0.5,
        gloss: 0.6,
      });
    }
    if (half * eye[0] < 0) {
      b.m = mat.mul(place, mat.swing(half * -Math.PI * 0.5));
      edge(b, parts, half, deep, high);
    }
    if (eye[2] > 0) {
      b.m = place;
      barrel(b, own, { half, wide, away: 0, up: pick.up });
      housing(b, own, {
        half,
        wide,
        rise,
        up: pick.up,
        reach: pick.reach,
        bright: max(0, 1 - swing * 1.4),
        flash: 0,
        star: pick.star,
      });
    }
  });
  both.forEach((f) => f());
}

// The eye in the measure of a place: the place is only turned, moved and made bigger
function seenFrom(m, eye) {
  const k = m[0] ** 2 + m[4] ** 2 + m[8] ** 2,
    d = [-m[3], -m[7], eye - m[11]];
  return [0, 1, 2].map((i) => (m[i] * d[0] + m[4 + i] * d[1] + m[8 + i] * d[2]) / k);
}

// Plates of steel and brass, one on the other, and the bolts that held them
function edge(b, parts, half, deep, high) {
  const x = (part, w) => (half < 0 ? part * deep + w / 2 : -part * deep - w / 2);
  b.plate(x(0, deep), 0, deep, high, {
    bevel: 0,
    ink: rgb('#4b5f78'),
    grain: BRUSHED,
    deep: 0.6,
    gloss: 0.7,
  });
  for (const [part, w, ink] of [
    [0, 0.05, INK.gold],
    [0.05, 0.16, rgb('#3d6a92')],
    [0.21, 0.03, INK.brass],
    [0.24, 0.5, rgb('#8494a2')],
    [0.74, 0.03, INK.brass],
    [0.77, 0.18, rgb('#3d6a92')],
    [0.95, 0.05, INK.gold],
  ])
    b.plate(x(part, w * deep), 0, w * deep, high, {
      bevel: [Math.min(3, w * deep * 0.3), 0],
      ink,
      grain: w > 0.1 ? BRUSHED : 0,
      deep: 0.5,
      gloss: 0.9,
    });
  const r = deep * 0.34;
  for (let i = -4; i <= 4; i++) {
    const Y = i * r * 1.9,
      X = x(0.49, 0);
    if (i % 2) {
      b.sheet(parts.screw, X, Y, { size: r / 60, turn: i, shade: { far: 3, soft: 1.4 } });
      continue;
    }
    // where a bolt went in
    b.plate(X, Y, r, r, { round: r / 2, bevel: r * 0.1, ink: INK.brass, gloss: 0.95, shade: 5 });
    b.plate(X, Y, r * 0.8, r * 0.8, { round: r * 0.4, bevel: r * 0.09, ink: INK.hollow, gloss: -0.5 });
    b.plate(X, Y, r * 0.62, r * 0.62, {
      round: r * 0.31,
      bevel: r * 0.05,
      grain: SUNRAY,
      ink: rgb('#c4d0dc'),
      gloss: 0.9,
    });
  }
}
