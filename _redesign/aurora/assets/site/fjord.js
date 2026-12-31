/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whale: she comes up beside you out of the dark, sinks away, and jumps. Each place of hers belongs to a place of the
// page, so scrolling back takes her down again.
import { CHAIN, SKIN } from './hide.js';
import { BONES } from './solid.js';
import { eye as eyes, nets, posed } from './whale.js';
import { clip, ease, mix } from './paintbox.js';
import { WHALE } from './path.js';
import { FLOE, floes } from './ice.js';
import { RAY, RING } from './sprites.js';
import { ICE } from './hide.js';

const { sin, cos } = Math;
export const JUMP = [1.24, 1.72];

export function fjord(w) {
  const { hide, hard, loose, pool, how } = w,
    out = new Float32Array(BONES * 12),
    shafts = w.cut.list(16);
  let body,
    face,
    ice,
    before = 0,
    sings = 0,
    beat = 0,
    at = [0, -40, 0],
    lean = 0;
  w.next.add(
    function* () {
      body = yield* hide.load(nets(how.whale));
      yield;
      face = hard.load(eyes());
      ice = yield* hide.load(floes());
    },
    { at: 0.6 },
  );
  const jump = (u) => (u - JUMP[0]) / (JUMP[1] - JUMP[0]);
  return {
    get ready() {
      return !!ice;
    },
    sing() {
      sings = 2.6;
    },
    step(s, dt) {
      const { u, t } = s;
      if (u < 0.6 || u > 1.95) return;
      if (u > 0.735 && u < 1.25 && Math.random() < dt * 5)
        loose.bubbles([w.eye().at[0] + 4 * (Math.random() - 0.5), w.eye().at[1] - 4, 2], 0.5, 3);
      beat += dt * (0.9 + 0.5 * sin(t * 0.2));
      sings = Math.max(0, sings - dt);
      const b = jump(u);
      let bend = 0.1 * sin(t * 0.4),
        power = 1;
      if (b <= 0) {
        const come = ease((u - 0.68) / 0.28),
          // she swims on, and all of her goes past, down to the flukes. Then she dives
          go = ease((u - 1.0) / 0.2),
          dive = ease((u - 1.12) / 0.1);
        at = [
          mix(112, WHALE.x, come) + 30 * go,
          mix(-26, WHALE.y, come) + 2.5 * go - 26 * dive + 0.18 * sin(t * 0.5),
          mix(-7, 0, come) - 2 * go,
        ];
        lean = mix(0.34, 0, come) + 0.1 * go - 0.7 * dive + 0.02 * sin(t * 0.37);
      } else {
        const k = clip(b);
        at = [141 + 17 * k, -19 + 4 * 25.5 * k * (1 - k), 0];
        lean = mix(1.42, -0.5, k ** 1.25);
        bend = mix(0.25, -0.55, ease(k * 1.4));
        power = 0.6;
      }
      posed(out, { at, lean, beat: beat * 2, bend, power, size: WHALE.size });
      // where she goes through the water it goes up
      const p = jump(u),
        q = before;
      for (const [k, x, hard_] of [
        [0.12, 146, 1],
        [0.9, 164, 1.5],
      ])
        if ((p - k) * (q - k) < 0 && Math.abs(p - q) < 0.5) {
          loose.drops([x, 0.1, 0], 4.5 * hard_, 11 * hard_, how.drops);
          pool.ring(x, 0, hard_);
          pool.ring(x + 4, 2, hard_ * 0.7);
          w.noise(hard_ > 1 ? 'splash' : 'rise');
        }
      if (p > 0.1 && p < 0.95 && Math.random() < dt * 24) {
        const y = Math.random() * 12;
        loose.drops(
          [at[0] + cos(lean) * (y - 5), Math.max(0.3, at[1] + sin(lean) * (y - 5) - 2), 3],
          1.6,
          1.5,
          3,
        );
      }
      before = p;
    },
    // held pictures have no way that led there
    jump(u) {
      before = jump(u);
      if (before > 0.12 && before < 0.95) loose.drops([146, 0.1, 0], 5, 9, how.drops);
    },
    opaque(s, light) {
      const { u, t } = s;
      if (!ice || u < 0.5 || u > 1.95) return;
      if (u > 0.7 && u < 1.85) {
        hide.draw(
          body,
          out.subarray(0, CHAIN * 12),
          { material: SKIN, exposure: s.u < 1.2 ? 0.85 : how.mirrored ? 2.2 : 3.1, clock: t },
          light,
          w.speck,
        );
        hard.draw(face, out, {}, light);
      }
      hide.draw(ice, null, { material: ICE, exposure: 1 }, light, w.speck);
    },
    // light that stands in the water in shafts, and what she sings, as rings
    soft(s, eye, hue) {
      const { u, t } = s;
      if (eye.at[1] > 0.2 || u > 1.4) return;
      shafts.clear();
      const x0 = Math.floor(eye.at[0] / 5) * 5;
      for (let i = -3; i <= 3; i++) {
        const x = x0 + i * 5,
          h = sin(x * 1.3) * 0.5 + 0.5;
        const l = (0.028 + 0.05 * h) * (0.7 + 0.3 * sin(t * 0.6 + x));
        shafts.flat([x + 3 * sin(x), -9.5, -4 - 5 * h], [2.4 + 2 * h, 0, 0], [3.4, 11, 0], {
          shape: RAY,
          hue,
          alpha: l * 5,
          add: 1,
        });
      }
      if (sings > 0) {
        const a = WHALE.size;
        for (let i = 0; i < 3; i++) {
          const k = (2.6 - sings) * 0.75 - i * 0.3;
          if (k > 0 && k < 1)
            shafts.face([at[0] + 9.2 * a, at[1] - 0.8 * a, 2.6 * a], 0.6 + 7 * k, {
              shape: RING,
              hue,
              alpha: 0.75 * (1 - k),
              add: 1,
            });
        }
      }
      shafts.draw(eye);
    },
    floe: FLOE,
    // herring: a ball of them turns in the light, and opens when she comes up through it
    shoal(u, look) {
      if (u < 0.62 || u > 1.3) return null;
      const on = ease((u - 0.74) / 0.16);
      return {
        at: [look[0] + mix(0.4, 1.4, on), look[1] - mix(1.6, 0.4, on), mix(0, 1, on)],
        wide: mix(3.2, 5, on),
        size: 0.17,
        much: 1 - 0.55 * ease((u - 0.92) / 0.08),
        body: [...at, 4.6],
        along: [cos(lean), sin(lean), 0, 11],
      };
    },
  };
}
