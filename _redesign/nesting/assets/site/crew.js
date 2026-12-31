/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, turned on the same lathe as everybody else: pegs, balls and one bell each. Both are one high and stand on 0.
import { sin, cos, PI, max } from './paintbox.js';
import { ball, peg, hoop, skittle } from './lathe.js';
import { at, turn, on, wide, rod, point } from './place.js';
import { LAYERS } from './skins.js';
import { WHITE } from './atlas.js';

const ORANGE = [0.98, 0.47, 0.13],
  TEAL = [0.08, 0.42, 0.45],
  GOLDEN = [0.94, 0.64, 0.2],
  SCREEN = [0.05, 0.17, 0.2],
  PALE = [0.78, 1, 0.92],
  IVORY = [1, 0.93, 0.8],
  INK = [0.12, 0.09, 0.12];

export function crew(b, full) {
  const n = full ? 24 : 14;
  const parts = {
    ball: b.shape(ball(n >> 1, n)),
    peg: b.shape(peg(0.14, n)),
    ring: b.shape(hoop(0.2, 7, n)),
    // his head is a barrel, his body a bell, hers a skittle
    head: b.shape(skittle([[0, 1], [0.3, 0.98], [0.47, 0.84], [0.5, 0.5], [0.47, 0.16], [0.3, 0.02], [0, 0]], n, 0.07)), // prettier-ignore
    bell: b.shape(skittle([[0, 1], [0.24, 0.99], [0.33, 0.8], [0.42, 0.42], [0.5, 0.12], [0.46, 0], [0, 0]], n, 0.07)), // prettier-ignore
    trunk: b.shape(skittle([[0, 1], [0.32, 0.96], [0.46, 0.78], [0.42, 0.5], [0.48, 0.2], [0.34, 0.03], [0, 0]], n, 0.07)), // prettier-ignore
    snout: b.shape(skittle([[0, 1], [0.24, 0.96], [0.34, 0.78], [0.42, 0.3], [0.5, 0], [0, 0]], n, 0.08)), // prettier-ignore
  };
  const base = { layer: LAYERS.crew, cell: WHITE, shine: 1 };
  // `look` says where it stands: { hall, far }. Everything else is how it stands
  function maker(m, look) {
    const put = (shape, q, dye, more) => b.put(parts[shape], on(m, q), { ...base, ...look, dye, ...more });
    const limb = (a, c, thick, dye) => put('peg', rod(a, c, thick), dye);
    return { put, limb };
  }
  return {
    parts,
    // arms: where his hands are. eyes: 1 open, 0 shut. look: where to, -1 to 1
    botch(
      m,
      look,
      {
        left = [-0.36, 0.3, 0.1],
        right = [0.36, 0.3, 0.1],
        eyes = 1,
        dx = 0,
        dy = 0,
        nod = 0,
        step = 0,
        glow = 0.75,
      } = {},
    ) {
      const { put, limb } = maker(m, look);
      for (const s of [-1, 1]) {
        const up = max(0, sin(step * PI * 2 + (s > 0 ? PI : 0))) * 0.07;
        limb([s * 0.12, 0.2, 0], [s * 0.13, 0.04 + up, 0], 0.085, GOLDEN);
        put('ball', wide(at(s * 0.135, 0.045 + up, 0.03), 0.17, 0.1, 0.22), ORANGE);
        const hand = s < 0 ? left : right;
        limb([s * 0.17, 0.46, 0], hand, 0.075, ORANGE);
        put('ball', at(...hand, 0.12), GOLDEN);
      }
      put('bell', wide(at(0, 0.16, 0), 0.46, 0.38, 0.4), TEAL);
      put('ring', wide(at(0, 0.25, 0), 0.43, 0.4, 0.375), GOLDEN);
      put('ring', wide(at(0, 0.53, 0), 0.24, 0.4, 0.22), GOLDEN);
      const top = on(at(0, 0.55, 0), turn(0, 0, 0, 1, dx * 0.5, sin(step * PI * 2) * 0.05, nod));
      const face = maker(on(m, top), look);
      face.put('head', wide(at(0, 0, 0), 0.6, 0.42, 0.52), ORANGE);
      face.put('ball', wide(at(0, 0.2, 0.135), 0.46, 0.29, 0.3), GOLDEN);
      face.put('ball', wide(at(0, 0.2, 0.15), 0.42, 0.255, 0.3), SCREEN, { shine: 1.4 });
      for (const s of [-1, 1]) {
        face.put(
          'ball',
          wide(at(s * 0.085 + dx * 0.05, 0.205 + dy * 0.03, 0.282), 0.062, 0.125 * max(0.12, eyes), 0.05),
          PALE,
          { glow },
        );
        face.put('peg', wide(turn(s * 0.27, 0.2, 0, 1, 0, s * -PI * 0.5), 0.16, 0.06, 0.16), GOLDEN);
      }
      // an antenna that somebody sat on
      face.limb([0, 0.4, 0], [0.05, 0.5, 0], 0.028, GOLDEN);
      face.limb([0.05, 0.5, 0], [-0.03, 0.57, 0], 0.028, GOLDEN);
      face.put('ball', at(-0.035, 0.595, 0, 0.075), [1, 0.86, 0.45], { glow: 0.6 });
    },
    // runs along x. `run` counts steps
    fetch(m, look, { run = 0, fast = 0, tail = 0, nod = 0, ears = 0, eyes = 1, paw = 0 } = {}) {
      const { put, limb } = maker(m, look),
        bob = 0.05 * Math.abs(sin(run * PI * 2)) * fast;
      const body = 0.42 + bob;
      for (const [x, z, k] of [
        [0.24, 0.12, 0],
        [0.24, -0.12, 0.5],
        [-0.27, 0.12, 0.55],
        [-0.27, -0.12, 0.05],
      ]) {
        // prettier-ignore
        const a = sin((run + k) * PI * 2) * 0.55 * fast,
          lift = max(0, cos((run + k) * PI * 2)) * 0.1 * fast + (paw && x > 0 && z > 0 ? paw * 0.2 : 0),
          foot = [x + sin(a) * 0.3 + (paw && x > 0 && z > 0 ? paw * 0.2 : 0), 0.05 + lift, z];
        limb([x, body, z], foot, 0.1, IVORY);
        put('ball', wide(at(foot[0] + 0.03, foot[1], z), 0.17, 0.11, 0.14), TEAL);
      }
      put('trunk', wide(turn(0.36, body + 0.02, 0, 1, 0, PI / 2), 0.36, 0.72, 0.36), IVORY);
      put('ring', wide(turn(-0.02, body + 0.02, 0, 1, 0, PI / 2), 0.33, 0.6, 0.33), TEAL);
      put('ring', wide(turn(0.3, body + 0.09, 0, 1, 0, PI / 2 + 0.5), 0.28, 0.5, 0.28), GOLDEN);
      const w = sin(tail) * 0.5;
      limb([-0.36, body + 0.08, 0], [-0.52, body + 0.3, w * 0.24], 0.055, TEAL);
      put('ball', at(-0.525, body + 0.31, w * 0.25, 0.1), GOLDEN);
      const neck = on(at(0.36, body + 0.22, 0), turn(0, 0, 0, 1, 0, nod + 0.06 * sin(run * PI * 4) * fast)),
        face = maker(on(m, neck), look);
      face.put('ball', wide(at(0.04, 0.07, 0), 0.38, 0.35, 0.36), IVORY);
      face.put('snout', wide(turn(0.13, 0.03, 0, 1, 0, -PI / 2), 0.24, 0.27, 0.22), IVORY);
      face.put('ball', wide(at(0.4, 0.05, 0), 0.09, 0.08, 0.1), INK, { shine: 1.4 });
      for (const s of [-1, 1]) {
        face.put('ball', wide(at(0.15, 0.13, s * 0.125), 0.055, 0.085 * max(0.15, eyes), 0.06), INK, {
          shine: 1.5,
        });
        const flap = 0.25 + ears + 0.3 * fast * Math.abs(sin(run * PI * 2));
        face.put(
          'ball',
          wide(turn(-0.03, 0.13, s * 0.17, 1, 0, flap * 0.9, s * -0.35), 0.13, 0.34, 0.07),
          TEAL,
        );
      }
    },
    // two glossy beads in a face. `eyes` as for Botch
    beads(m, line, look, { y, x, r, eyes = 1 }) {
      for (const s of [-1, 1]) {
        const q = line.spot('head', s * x * line.head, y * line.head),
          k = max(0.08, eyes);
        b.put(
          parts.ball,
          on(
            m,
            wide(
              turn(q.at[0] * 0.985, q.at[1] - line.seam, q.at[2] * 0.985, 1, q.turn),
              r * line.head * 1.5,
              r * line.head * 2.1 * k,
              r * line.head,
            ),
          ),
          {
            ...base,
            ...look,
            dye: [0.16, 0.07, 0.1],
            shine: 1.7,
          },
        );
      }
    },
    point,
  };
}
