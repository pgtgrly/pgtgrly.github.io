/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, who run this house. The robot is a tin of film on legs, in the red cap of an usher. The dog is ivory, with teal
// ears, an orange collar and a tail of bent wire. Both are put together from a few parts that turn where they are pinned.
//
//   const c = crew(S, fine);
//   c.botch({ at: [x, y, z], turn, size, arms: [[x, y, z], [x, y, z]], look: [side, up], step, lean, blink });
//   c.fetch({ at, turn, size, step, sit, look, wag, blink });
//   c.draw();
// Both look to +z when `turn` is 0. A hand is given as seen from the shoulder, in the robot's own size.
import { shapes } from './mesh.js';
import { BRASS, STEEL } from './stuff.js';
import { TAU, along, chain, move, scale, times, turn } from './sums.js';

const ORANGE = { c: [1, 0.45, 0.1], gloss: 0.72 },
  IVORY = { c: [0.99, 0.94, 0.82], gloss: 0.6 },
  TEAL = { c: [0.1, 0.56, 0.54], gloss: 0.66 },
  DARK = { c: [0.05, 0.08, 0.11], gloss: 0.95 },
  EYE = { c: [0.86, 1, 0.92], glow: 0.62, gloss: 0.6 },
  CAP = { c: [0.76, 0.08, 0.12], gloss: 0.3, soft: 0.8 },
  TIN = { ...STEEL, c: [0.82, 0.84, 0.88] };

// a ball that is nearly a box: soft corners
const block = (b, w, h, d, o, k = 0.62, seg = 20) =>
  b.skin(
    seg,
    Math.round(seg * 0.7),
    (s, t) => {
      const a = s * TAU,
        e = (t - 0.5) * Math.PI,
        p = (v) => Math.sign(v) * Math.abs(v) ** k,
        r = p(Math.cos(e));
      return [p(Math.cos(a)) * r * w, p(Math.sin(e)) * h, p(Math.sin(a)) * r * d];
    },
    o,
    { flip: true },
  );

export function crew(S, fine) {
  const seg = fine ? 26 : 14,
    small = fine ? 10 : 6;
  const part = (draw, most = 4) => {
    const b = shapes();
    draw(b);
    return S.many(b, most);
  };
  const P = {
    // 1 is the height of the robot
    head: part((b) => {
      block(b, 0.25, 0.2, 0.2, ORANGE, 0.66, seg);
      b.at([0, -0.005, 0.045], () => block(b, 0.205, 0.15, 0.165, DARK, 0.6, seg));
      for (const s of [-1, 1]) {
        b.at(chain(move(s * 0.245, -0.01, 0), turn('z', Math.PI / 2)), () => b.lathe([[0, -0.03], [0.062, -0.028], [0.07, 0], [0.062, 0.028], [0, 0.03]], small + 4, TIN)); // prettier-ignore
        b.at(chain(move(s * 0.27, -0.01, 0), turn('z', Math.PI / 2)), () => b.lathe([[0, -0.016], [0.036, -0.014], [0.036, 0.014], [0, 0.016]], small + 2, BRASS)); // prettier-ignore
      }
      // the cap of an usher, a little to one side
      b.at(chain(move(0.07, 0.18, -0.01), turn('z', -0.22)), () => {
        b.lathe(
          [
            [0.128, 0],
            [0.134, 0.09],
            [0.12, 0.102],
            [0, 0.106],
          ],
          seg,
          CAP,
        );
        b.lathe(
          [
            [0.131, 0.004],
            [0.135, 0.02],
          ],
          seg,
          BRASS,
        );
        b.lathe(
          [
            [0.136, 0.074],
            [0.136, 0.088],
          ],
          seg,
          BRASS,
        );
        b.ball(0, 0.05, 0.133, 0.018, BRASS, { rz: 0.01, seg: 8, rows: 6 });
      });
      // the bent antenna
      b.tube(
        [
          [-0.13, 0.17, 0],
          [-0.15, 0.25, 0],
          [-0.12, 0.31, 0.01],
          [-0.17, 0.38, 0.0],
        ],
        0.011,
        TIN,
        { seg: 6 },
      );
      b.ball(-0.175, 0.4, 0, 0.034, { ...EYE, c: [1, 0.72, 0.3], glow: 0.7 }, { seg: 10, rows: 8 });
    }),
    eye: part((b) => b.ball(0, 0, 0, 0.032, EYE, { ry: 0.066, rz: 0.012, seg: 12, rows: 8 }), 8),
    chest: part((b) => {
      // a tin for film, standing on its edge
      b.at(turn('x', Math.PI / 2), () => {
        b.lathe([[0, -0.105], [0.17, -0.105], [0.195, -0.085], [0.195, 0.085], [0.17, 0.105], [0, 0.105]], seg, ORANGE); // prettier-ignore
        b.lathe(
          [
            [0.199, -0.012],
            [0.203, 0],
            [0.199, 0.012],
          ],
          seg,
          TIN,
        );
        b.lathe(
          [
            [0.062, 0.107],
            [0.056, 0.118],
            [0, 0.12],
          ],
          small + 4,
          BRASS,
        );
      });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + 0.3;
        b.at(chain(move(Math.cos(a) * 0.112, Math.sin(a) * 0.112, 0.106), turn('x', Math.PI / 2)), () => b.lathe([[0.038, 0.0], [0.034, 0.003], [0, 0.004]], small + 2, DARK)); // prettier-ignore
      }
      b.rod([0, 0.18, 0], [0, 0.25, 0], 0.05, TIN, { seg: small });
      // bow tie
      for (const s of [-1, 1])
        b.ball(s * 0.05, 0.205, 0.075, 0.05, CAP, { ry: 0.034, rz: 0.018, seg: 8, rows: 6 });
      b.ball(0, 0.205, 0.082, 0.02, CAP, { seg: 6, rows: 5 });
      b.box(0, -0.2, 0, 0.2, 0.05, 0.14, TIN, 0.02);
    }),
    limb: part((b) => b.rod([0, 0, 0], [0, 1, 0], 0.022, TIN, { seg: small, caps: false }), 24),
    joint: part((b) => b.ball(0, 0, 0, 0.034, TIN, { seg: small, rows: small - 2 }), 24),
    hand: part((b) => {
      b.ball(0, 0, 0, 0.05, ORANGE, { seg: small + 2, rows: small });
      b.ball(0.034, 0.03, 0.018, 0.022, ORANGE, { seg: 6, rows: 5 });
    }, 8),
    foot: part((b) => b.at([0, 0.035, 0.03], () => block(b, 0.07, 0.04, 0.1, ORANGE, 0.6, small + 4)), 8),
    // 1 is the height of the dog, who is as high as the robot's chest
    trunk: part((b) => {
      b.at(chain(move(0, 0, -0.12)), () => block(b, 0.17, 0.16, 0.34, IVORY, 0.7, seg));
      b.at([0, 0.01, -0.12], () => b.skin(seg, 2, (s, t) => { const a = s * TAU, k = 0.72, p = (v) => Math.sign(v) * Math.abs(v) ** k; return [p(Math.cos(a)) * 0.177, p(Math.sin(a)) * 0.167, (t - 0.5) * 0.17]; }, TEAL, { flip: true })); // prettier-ignore
      b.ball(0.0, 0.05, 0.21, 0.125, IVORY, { seg: 12, rows: 8 });
    }),
    collar: part((b) => b.at(turn('x', 0.5), () => { b.lathe([[0.105, -0.022], [0.128, 0], [0.105, 0.022]], seg, ORANGE); b.ball(0, -0.03, 0.128, 0.034, BRASS, { seg: 8, rows: 6 }); })), // prettier-ignore
    skull: part((b) => {
      block(b, 0.19, 0.165, 0.17, IVORY, 0.7, seg);
      b.at([0, 0.005, 0.05], () => block(b, 0.15, 0.108, 0.135, DARK, 0.62, seg));
      b.at([0, -0.09, 0.17], () => block(b, 0.09, 0.062, 0.1, IVORY, 0.75, small + 6));
      b.ball(0, -0.062, 0.262, 0.034, DARK, { ry: 0.026, seg: 10, rows: 7 });
    }),
    ear: part((b) => b.at([0, -0.13, 0], () => block(b, 0.035, 0.15, 0.08, TEAL, 0.8, small + 6)), 4),
    paw: part((b) => b.at([0, 0.03, 0.02], () => block(b, 0.06, 0.036, 0.08, IVORY, 0.65, small + 4)), 8),
    tail: part((b) => { b.tube([[0, 0, 0], [0, 0.1, -0.06], [0, 0.15, -0.0], [0, 0.24, -0.06], [0, 0.3, -0.03]], 0.015, BRASS, { seg: 6 }); b.ball(0, 0.32, -0.03, 0.034, TEAL, { seg: 8, rows: 6 }); }), // prettier-ignore
  };
  const all = Object.values(P),
    bone = (m, a, c) => {
      P.limb.add(times(m, along(a, c)));
      P.joint.add(times(m, move(...a)));
    };
  // from a to c over a joint that is pushed out to `o`
  const bend = (m, a, c, o) => {
    const mid = [0, 1, 2].map((i) => (a[i] + c[i]) / 2 + o[i]);
    bone(m, a, mid);
    bone(m, mid, c);
  };
  const eyes = (m, wide, y, z, size, blink) => {
    for (const s of [-1, 1])
      P.eye.add(chain(m, move(s * wide, y, z), scale(size, size * (1 - 0.88 * blink), 1)));
  };
  return {
    start() {
      for (const it of all) it.n = 0;
    },
    botch({
      at,
      turn: a = 0,
      size = 1.2,
      arms = [
        [-0.08, -0.26, 0.06],
        [0.08, -0.26, 0.06],
      ],
      look = [0, 0],
      step = null,
      lean = 0,
      blink = 0,
      squash = 0,
      up = 0,
      matrix,
    }) {
      // prettier-ignore
      const bob = step === null ? 0 : Math.abs(Math.sin(step * TAU)) * 0.03;
      const m = matrix ?? chain(move(...at), turn('y', a), scale(size));
      const hips = chain(m, move(0, 0.24 - squash * 0.1 + up + bob, 0), turn('x', lean));
      P.chest.add(times(hips, move(0, 0.2, 0)));
      for (const s of [-1, 1]) {
        const w = step === null ? 0 : step * TAU + (s > 0 ? Math.PI : 0),
          fz = step === null ? 0 : Math.sin(w) * 0.13,
          fy = step === null ? 0 : Math.max(0, Math.cos(w)) * 0.09;
        const foot = [s * 0.09, 0.05 + fy + up * 0.9, fz];
        bend(m, [s * 0.07, 0.24 - squash * 0.1 + up + bob, 0], foot, [s * 0.02, 0, 0.04 + squash * 0.1]);
        P.foot.add(chain(m, move(foot[0], foot[1] - 0.05, foot[2])));
        const from = [s * 0.21, 0.28, 0],
          by = arms[s < 0 ? 0 : 1],
          to = [from[0] + by[0], from[1] + by[1], from[2] + by[2]];
        bend(hips, from, to, [s * 0.05, -0.02, -0.05]);
        P.hand.add(times(hips, chain(move(...to), scale(s, 1, 1))));
      }
      const head = chain(hips, move(0, 0.6, 0.0), turn('y', look[0]), turn('x', -look[1]));
      P.head.add(head);
      eyes(head, 0.078, 0.0, 0.207, 1, blink);
      return head;
    },
    fetch({
      at,
      turn: a = 0,
      size = 1,
      step = null,
      sit = 0,
      look = [0, 0],
      wag = 0,
      blink = 0,
      up = 0,
      matrix,
      flap = 0,
    }) {
      // prettier-ignore
      const m = matrix ?? chain(move(...at), turn('y', a), scale(size));
      const bob = step === null ? 0 : Math.abs(Math.sin(step * TAU + 0.6)) * 0.03;
      const body_ = chain(m, move(0, 0.37 + up + bob - sit * 0.06, 0), turn('x', -sit * 0.62));
      P.trunk.add(body_);
      for (const front of [1, -1])
        for (const s of [-1, 1]) {
          const w = step === null ? 0 : step * TAU + (front === s ? Math.PI : 0),
            z = front > 0 ? 0.16 : -0.32 + sit * 0.12;
          const hip = [s * 0.11, front > 0 ? 0.34 + up + bob : 0.32 + up + bob - sit * 0.16, z],
            foot = [s * 0.12, 0.04 + (step === null ? 0 : Math.max(0, Math.cos(w)) * 0.09) + up * 0.8, z + (step === null ? 0 : Math.sin(w) * 0.14)]; // prettier-ignore
          bend(m, hip, foot, [0, 0, front > 0 ? 0.02 : -0.05 - 0.04 * sit]);
          P.paw.add(chain(m, move(foot[0], foot[1] - 0.04, foot[2])));
        }
      P.tail.add(chain(body_, move(0, 0.1, -0.44), turn('z', wag)));
      const neck = chain(m, move(0, 0.56 + up + bob, 0.22));
      P.collar.add(times(neck, move(0, -0.03, 0)));
      const head = chain(
        neck,
        move(0, 0.16, 0.06),
        turn('y', look[0]),
        turn('x', -look[1]),
        turn('z', look[2] ?? 0),
      );
      P.skull.add(head);
      eyes(head, 0.062, 0.012, 0.188, 0.72, blink);
      // one ear stands, the other one is floppy
      P.ear.add(chain(head, move(-0.17, 0.13, -0.02), turn('z', -2.5 + flap * 0.3), scale(0.8)));
      P.ear.add(chain(head, move(0.18, 0.13, -0.02), turn('z', 0.34 + flap)));
      return head;
    },
    draw(how) {
      for (const it of all) S.draw(it, how);
    },
  };
}
