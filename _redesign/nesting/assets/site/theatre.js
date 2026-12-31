/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The belly of the night: a stage with a velvet curtain. Somebody small gives a talk, and the front row listens.
import { sin, cos, PI, TAU, ease, mix, max, min } from './paintbox.js';
import { sheet, SKIN, facing } from './lathe.js';
import { at, turn, on, wide, rod } from './place.js';
import { LAYERS } from './skins.js';
import { cell, WHITE } from './atlas.js';
import { person, rock } from './ten.js';

// velvet: one wide and high, hanging from 0 down to -1, in deep folds that run together at one side
function curtain(folds, n, side = 1, short = false) {
  const corners = [],
    faces = [],
    rows = 8,
    cols = folds * n;
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const x = i / cols,
        y = j / rows,
        held = short ? 1 : mix(1, 0.5, sin(min(1, y / 0.72) * PI * 0.5) ** 2) + max(0, y - 0.72) * 0.7,
        a = x * folds * TAU,
        slope = cos(a) * 0.8;
      const l = Math.hypot(slope, 1);
      corners.push(
        side * x * held,
        short ? -y * (0.72 + 0.28 * Math.abs(sin(x * PI * 5))) : -y,
        sin(a) * 0.045,
        (-side * slope) / l,
        0,
        1 / l,
        x,
        y,
        SKIN,
      );
      if (i < cols && j < rows) {
        const q = j * (cols + 1) + i;
        faces.push(q, q + cols + 1, q + 1, q + 1, q + cols + 1, q + cols + 2);
      }
    }
  return facing({ corners, faces });
}

export function theatre(b, crew, full) {
  const { parts } = crew,
    body = b.shape(person(full ? 24 : 14)),
    velvet = b.shape(curtain(6, full ? 8 : 5)),
    tevlev = b.shape(curtain(6, full ? 8 : 5, -1)),
    valance = b.shape(curtain(10, full ? 8 : 5, 1, true)),
    face = b.shape(sheet(SKIN));
  let box = null;
  return {
    fit(niche, seam) {
      box = { y: niche.foot - seam, w: niche.wide * 2, h: niche.high, z0: niche.back, z1: niche.front };
    },
    // open: 0 shut, 1 open. woken: seconds since somebody knocked
    draw(m, look, thin, { t, open, woken = 99 }) {
      const { y, w, h, z0, z1 } = box,
        base = { layer: LAYERS.crew, cell: WHITE, shine: 0.8, ...look };
      const put = (shape, q, dye, more) => b.put(shape, on(m, q), { ...base, dye, ...more });
      const z = (k) => mix(z0, z1, k);
      // the boards, and a painted night behind with a moon that is a lamp
      put(
        parts.peg,
        wide(at(0, y - h * 0.02, z(0.36)), w * 1.1, h * 0.1, (z1 - z0) * 1.3),
        [0.72, 0.42, 0.26],
        { layer: LAYERS.wood, cell: [0, 0, 1, 1] },
      );
      put(face, wide(at(0, y + h * 0.5, z(0.02)), w, h, 1), [0.16, 0.2, 0.52]);
      put(parts.ball, wide(at(w * 0.24, y + h * 0.66, z(0.1)), h * 0.2, h * 0.2, h * 0.08), [1, 0.9, 0.66], {
        glow: 0.62,
      });
      b.thin(thin, on(m, at(w * 0.24, y + h * 0.66, z(0.14), h * 0.6)), {
        dye: [0.7, 0.62, 0.4],
        much: 0.4,
        kind: 1,
        add: 1,
      });
      for (let i = 0; i < 9; i++)
        put(
          parts.ball,
          at(
            w * (0.42 * sin(i * 2.4)),
            y + h * (0.5 + 0.34 * sin(i * 5.1 + 1)),
            z(0.07),
            h * (0.016 + 0.012 * (i % 3)),
          ),
          [1, 0.86, 0.5],
          { glow: 0.5 + 0.12 * sin(t * 2 + i * 2) },
        );
      // whoever speaks, behind a desk made from half a doll
      const nods = sin(t * 2.1) * sin(t * 0.7),
        s = h * 0.4,
        turnTo = 0.5 * sin(t * 0.5) + 0.2 * nods,
        hop = max(0, sin(t * 4.2)) * max(0, sin(t * 0.43)) * 0.05;
      const me = turn(-w * 0.13, y + h * 0.08 + s * (0.43 + hop), z(0.42), s, turnTo, 0.05 * nods);
      put(body, me, [1, 1, 1], { cell: cell(1), soft: 0.08 });
      const reach = 0.5 + 0.34 * sin(t * 1.7);
      for (const q of [-1, 1]) {
        const hand = [q * 0.72, 0.1 + (q > 0 ? reach : 0.2 + 0.1 * nods) * 0.6, 0.3];
        b.put(parts.peg, on(me, rod([q * 0.44, 0.16, 0.05], hand, 0.11)), {
          ...base,
          dye: [0.13, 0.5, 0.42],
        });
        b.put(parts.ball, on(me, at(...hand, 0.17)), { ...base, dye: [0.98, 0.78, 0.58] });
      }
      put(
        parts.bell,
        wide(at(-w * 0.13, y + h * 0.07, z(0.62)), s * 0.72, s * 0.52, s * 0.4),
        [0.9, 0.58, 0.24],
        { shine: 1.2 },
      );
      put(
        parts.peg,
        wide(at(-w * 0.13, y + h * 0.07 + s * 0.5, z(0.62)), s * 0.86, s * 0.07, s * 0.5),
        [0.98, 0.72, 0.28],
        { shine: 1.4 },
      );
      // what is shown: a doll in a doll in a doll, one after the other
      const slide = (t * 0.3) % 4;
      for (let k = 0; k < 4; k++) {
        const up = ease((slide - k * 0.7) * 2) * (1 - ease((slide - 3.4) * 2)),
          q = h * (0.34 - k * 0.07) * up;
        if (q > 1)
          put(
            body,
            turn(w * (0.08 + k * 0.105), y + h * 0.08 + q * 0.43, z(0.24 + k * 0.05), q, sin(t + k) * 0.3),
            [1, 1, 1],
            { cell: cell(k), soft: 0.08 },
          );
      }
      // curtains, and the short one above, far enough out that no fold dips into her
      const red = [0.72, 0.08, 0.2];
      for (const q of [-1, 1]) {
        const c = wide(
          turn(q * w * 0.54, y + h * 1.02, z(0.8), 1, 0, q * 0.012 * sin(t * 0.8)),
          w * mix(0.56, 0.34, open),
          h * 1.02,
          w * 0.5,
        );
        b.put(q < 0 ? velvet : tevlev, on(m, c), { ...base, dye: red, shine: 0.35 });
      }
      put(
        valance,
        wide(at(-w * 0.54, y + h * 1.04, z(0.92) + w * 0.03), w * 1.08, h * 0.24, w * 0.4),
        [0.8, 0.12, 0.22],
        { shine: 0.35 },
      );
      // footlights
      for (let i = 0; i < 7; i++) {
        const x = (i / 6 - 0.5) * w * 0.8;
        put(parts.ball, at(x, y + h * 0.045, z(0.97), h * 0.034), [1, 0.84, 0.5], { glow: 0.72 });
      }
      // the front row. The last one is always asleep, until somebody knocks
      for (let i = 0; i < 5; i++) {
        const wake = rock(woken - i * 0.07, 0.34),
          up = Math.abs(rock(woken - i * 0.07, 0.4, 9)),
          doze = i === 4 && woken > 6 ? -0.32 + 0.05 * sin(t * 1.2) : 0.05 * sin(t * 1.4 + i * 2);
        const q = h * 0.235;
        put(
          body,
          turn(
            (i / 4 - 0.5) * w * 0.8,
            y - h * 0.045 + q * (0.43 + up),
            z1 + h * 0.06,
            q,
            PI + 0.5 * sin(t * 0.4 + i),
            doze + wake,
          ),
          [0.8, 0.8, 0.9],
          { cell: cell((i + 1) % 4), soft: 0.08 },
        );
      }
    },
  };
}
