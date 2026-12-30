/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's apps in ice: letters frozen into blocks, a crowd of sparks that runs through gates, a ball in a ring of light,
// snow that pours and slides in the colours of the sky. The rules are in toys/, here is only what it looks like.
import { apps } from './apps.js';
import { toyFor } from './toys/toy.js';
import { level } from './stage/levels.js';
import { forms } from './forms.js';
import { word } from './letters.js';
import { DOT, FLAKE, PUFF, RAY, RING, SPARK } from './sprites.js';
import { BONES } from './solid.js';

const { cos, sin, PI, min, max } = Math;
const ICE = [0.2, 0.44, 0.58],
  FROST = [0.7, 0.86, 0.95],
  GLOW = [0.5, 1, 0.82],
  WARM = [1, 0.5, 0.14];
const LAYERS = [
  [0.72, 0.9, 1],
  [0.3, 0.95, 0.66],
  [1, 0.46, 0.78],
  [0.42, 0.62, 1],
];
const WALL = 255;

// strokes of a word as bent glass, `high` tall, with its middle at `at`
function neon(f, text, at, high, thick, how) {
  const { strokes, w } = word(text);
  for (const line of strokes)
    f.tube(
      line.map(([x, y]) => [at[0] + (x - w / 2) * high, at[1] + (y - 0.5) * high, at[2]]),
      thick,
      { fine: 6, ...how },
    );
  return w * high;
}
const SHAPES = {
  fall(toy, share) {
    const f = forms(share);
    toy.letters.forEach((letter, bone) => {
      f.ball([0, 0, -0.1], [0.485, 0.485, 0.3], { hue: ICE, gloss: 1.1, bone, square: 0.34, fine: 14 });
      f.ball([0, 0.4, -0.1], [0.44, 0.1, 0.27], { hue: FROST, gloss: 0.1, bone, square: 0.5, fine: 9 });
      if (letter) neon(f, letter, [0, -0.02, 0.215], 0.56, 0.036, { hue: GLOW, gloss: -1.25, bone });
    });
    // Fizz, who drops them
    const bone = 9,
      at = { bone, fine: 12 };
    f.ball([0, 0, 0], [0.36, 0.48, 0.32], { hue: [0.035, 0.05, 0.09], gloss: 0.5, ...at });
    f.ball([0, -0.07, 0.09], [0.27, 0.37, 0.26], { hue: [0.9, 0.93, 0.96], gloss: 0.2, ...at });
    f.ball([0, 0.2, 0.28], [0.07, 0.05, 0.12], { hue: [1, 0.55, 0.12], gloss: 0.4, ...at });
    for (const s of [1, -1]) {
      f.ball([0.11 * s, 0.27, 0.25], [0.06, 0.07, 0.05], { hue: [0.95, 0.97, 1], gloss: 0.5, ...at });
      f.ball([0.105 * s, 0.27, 0.295], 0.032, { hue: [0.01, 0.01, 0.02], gloss: 1.5, ...at });
      f.ball([0.37 * s, 0.0, 0.02], [0.07, 0.27, 0.13], { hue: [0.035, 0.05, 0.09], gloss: 0.4, ...at });
      f.ball([0.14 * s, -0.47, 0.1], [0.12, 0.05, 0.16], { hue: [1, 0.55, 0.12], gloss: 0.4, ...at });
    }
    return f.done();
  },
  crowd(toy, share) {
    const f = forms(share);
    toy.gates.slice(0, 4).forEach(({ text, good }, bone) => {
      const how = { hue: good ? GLOW : [0.45, 0.6, 0.78], gloss: good ? -1.2 : -0.5, bone };
      for (const s of [1, -1])
        f.rod([0.5 * s, 0, 0], [0.5 * s, 1.06, 0], 0.035, 0.028, { hue: ICE, gloss: 1.2, bone });
      f.rod([-0.52, 1.04, 0], [0.52, 1.04, 0], 0.024, 0.024, how);
      neon(f, text, [0, 0.55, 0], 0.5, 0.036, how);
    });
    return f.done();
  },
  rim(toy, share) {
    const f = forms(share),
      arc = (a, b, n, r) =>
        Array.from({ length: n + 1 }, (_, i) => [
          cos(a + ((b - a) * i) / n) * r,
          sin(a + ((b - a) * i) / n) * r,
          0,
        ]);
    f.tube(arc(0, 2 * PI, 60, 1), 0.017, { hue: [0.2, 0.55, 0.62], gloss: -0.7, bone: 0, fine: 6 });
    f.tube(arc(-0.36, 0.36, 14, 0.965), (t) => 0.055 * sin(PI * min(1, max(0, 0.04 + t * 0.92))) + 0.006, {
      hue: [0.92, 1, 0.98],
      gloss: -1.4,
      bone: 1,
      fine: 8,
    });
    return f.done();
  },
  grains(toy, share) {
    const f = forms(share);
    // the lip that it runs out of
    f.rod([-0.05, 0.03, 0], [-0.05, -0.02, 0], 0.012, 0.012, { hue: ICE, gloss: 1 });
    f.rod([0.05, 0.03, 0], [0.05, -0.02, 0], 0.012, 0.012, { hue: ICE, gloss: 1 });
    return f.done();
  },
};

export function toys({ hard, cut, how }) {
  const bones = new Float32Array(BONES * 12),
    list = cut.list(how.grains);
  let room = { x: 0, y: 0, w: 1, h: 1, z: 0 },
    toy = null,
    shape = null;
  // a place in the room, 0 to 1 across and down
  const at = (x, y, z = 0) => [room.x + (x - 0.5) * room.w, room.y + (0.5 - y) * room.h, room.z + z];
  const bone = (i, p, size, angle = 0, wide = size) => {
    const c = cos(angle),
      s = sin(angle);
    bones.set([c * wide, -s * size, 0, p[0], s * wide, c * size, 0, p[1], 0, 0, size, p[2]], i * 12);
  };
  const me = {
    get toy() {
      return toy;
    },
    at,
    size(to) {
      room = to;
      if (toy) toy.fit([room.w, room.h]);
      else me.change();
    },
    change() {
      const app = apps.app;
      if (!app) return;
      const old = toy;
      if (shape) hard.drop(shape);
      toy = toyFor(app, {
        room: [room.w, room.h],
        level: level.now === 'full' ? 'full' : 'light',
        seed: 11,
        after: old ?? undefined,
      });
      shape = hard.load(SHAPES[toy.name](toy, how.fine));
      if (!old) toy.settle();
    },
    settle: () => toy?.settle(),
    step(dt, part, speed) {
      if (!toy) return [];
      toy.go(min(1, max(0, part)), speed);
      toy.step(dt);
      return toy.events.map((e) => ({ ...e, at: at(e.x, e.y, 0.2) }));
    },
    tap(x, y) {
      if (!toy) return false;
      const [px, py] = [(x - room.x) / room.w + 0.5, 0.5 - (y - room.y) / room.h];
      const inside = px > -0.06 && px < 1.06 && py > -0.06 && py < 1.06;
      if (inside) toy.tap(min(1, max(0, px)), min(1, max(0, py)));
      return inside;
    },
    poke: () => toy?.tap(0.5, 0.5),
    solid(light) {
      if (!toy) return;
      bones.fill(0);
      const d = toy.bodies,
        h = room.h;
      let glow = 1;
      if (toy.name === 'fall')
        for (let i = 0; i < d.length; i += 8) {
          const kind = d[i + 4];
          if (kind < 8) {
            bone(kind, at(d[i], d[i + 1]), d[i + 3] * h * 0.98, -d[i + 2]);
            glow = max(glow, 1 + 0.9 * d[i + 5]);
          } else if (kind === 9) bone(9, at(d[i], d[i + 1]), d[i + 3] * h * 0.95, -d[i + 2]);
        }
      else if (toy.name === 'crowd')
        for (let i = 0; i < d.length; i += 8) {
          if (d[i + 4] !== 2) continue;
          const k = toy.gates.findIndex((g) => g.who === toy.who[i / 8]);
          if (k >= 0) bone(k, at(d[i], d[i + 1], -0.02), d[i + 3] * h, 0, toy.gates[k].wide * room.w);
        }
      else if (toy.name === 'rim') {
        const { x, y, r } = toy.ring;
        bone(0, at(x, y), r * h);
        bone(1, at(x, y), r * h, -toy.paddle.angle);
        glow = 1 + toy.flash;
      } else bone(0, at(toy.mouth, 0), h);
      hard.draw(shape, bones, { glow }, light);
    },
    soft(eye, fade) {
      if (!toy) return;
      list.clear();
      const h = room.h,
        d = toy.bodies,
        kindOf = toy.name;
      if (kindOf === 'grains') {
        const { field, cols, rows } = toy,
          cell = (room.w / cols) * 0.86;
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < cols; i++) {
            const v = field[j * cols + i];
            if (!v || v === WALL) continue;
            const p = at((i + 0.5) / cols, (j + 0.5) / rows, 0.02 * ((i * 7 + j * 3) % 3)),
              hue = LAYERS[(v - 1) % 4],
              l = 0.62 + 0.13 * ((i * 5 + j * 11) % 4);
            list.face(p, cell, { shape: DOT, hue: [hue[0] * l, hue[1] * l, hue[2] * l], alpha: 1 });
          }
        for (let i = 0; i < d.length; i += 8)
          list.face(at(d[i], d[i + 1]), cell, {
            shape: DOT,
            hue: LAYERS[(d[i + 4] - 1) % 4] ?? LAYERS[0],
            alpha: 0.95,
          });
      } else
        for (let i = 0; i < d.length; i += 8) {
          const [x, y, angle, size, kind, life] = [d[i], d[i + 1], d[i + 2], d[i + 3], d[i + 4], d[i + 5]];
          if (kindOf === 'crowd') {
            if (kind === 0) {
              const warm = toy.who[i / 8] % 7 === 0;
              const p = at(x, y);
              list.face([p[0], p[1] + size * h * 0.5, p[2]], size * h * 0.62, {
                shape: SPARK,
                hue: warm ? [1, 0.45, 0.8] : GLOW,
                alpha: 1,
                add: 0.8,
                tall: 1.55,
                turn: -angle,
              });
            } else if (kind === 1)
              list.face(at(x, y), size * h * 0.6, {
                shape: FLAKE,
                hue: [1, 0.85, 0.5],
                alpha: 0.9,
                add: 0.6,
                turn: angle,
              });
          } else if (kindOf === 'rim') {
            const p = at(x, y, 0.03);
            if (kind === 0)
              list.face(p, max(0.045 * h, size * h * 1.9), {
                shape: SPARK,
                hue: [0.35, 1, 0.62],
                alpha: 1,
                add: 1,
              });
            else if (kind === 1)
              list.face(p, 0.03 * h, { shape: DOT, hue: [0.25, 1, 0.6], alpha: 0.5 * life, add: 1 });
            else if (kind === 3)
              list.face(p, max(0.05 * h, size * h), {
                shape: FLAKE,
                hue: life < 0.75 ? [1, 0.55, 0.82] : [0.85, 0.97, 1],
                alpha: 1,
                add: 0.35,
                turn: angle,
              });
            else if (kind === 4)
              list.face(p, 0.022 * h, {
                shape: SPARK,
                hue: [0.9, 0.97, 1],
                alpha: life,
                add: 0.8,
                turn: angle,
              });
          } else if (kind === 8) {
            const p = at(x, y, 0.35);
            list.face(p, 0.13 * h, { shape: RING, hue: GLOW, alpha: life * 0.9, add: 1 });
            list.face(p, 0.075 * h, { shape: SPARK, hue: GLOW, alpha: life, add: 1 });
          }
        }
      // what the app before left is swept up as sparks
      const l = toy.left ?? [];
      for (let i = 0; i < l.length; i += 8)
        list.face(at(l[i], l[i + 1], 0.1), max(0.02, l[i + 3] * 0.4) * h * 0.6, {
          shape: SPARK,
          hue: GLOW,
          alpha: max(0, l[i + 5] ?? 0.5),
          add: 1,
        });
      if (toy.force) {
        const p = at(toy.force.x, toy.force.y, 0.1);
        list.face(p, min(0.5, toy.force.reach ?? 0.3) * h, {
          shape: RING,
          hue: toy.force.what === 'magnet' ? WARM : GLOW,
          alpha: 0.5 * min(1, toy.force.power ?? 1),
          add: 1,
        });
        // the magnet draws a ray down out of the sky
        if (toy.force.what === 'magnet')
          list.face([p[0], p[1] + h * 0.6, p[2]], 0.06 * h, {
            shape: RAY,
            hue: GLOW,
            alpha: 0.7,
            add: 1,
            tall: 10,
          });
      }
      if (kindOf === 'fall' && toy.tremble > 0.02)
        for (let i = 0; i < 5; i++)
          list.face(at(0.2 + 0.15 * i, 1.0, 0.25), 0.05 * h * toy.tremble, {
            shape: PUFF,
            hue: [0.7, 0.9, 1],
            alpha: 0.4 * toy.tremble,
          });
      list.draw(eye, { fade });
    },
  };
  return me;
}
