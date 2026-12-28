/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fuse: it burns, the bomb goes off, and Fetch runs round the hole and draws the bomb back in.
import { TAU, clamp, mix, noise } from './kit/shape.js';
import { GREY, RED, GOLD, ORANGE } from './pen.js';
import { hear } from './noise.js';
const { sin, cos, abs, max, hypot, PI } = Math;

const BURNS = 1.25,
  SMOKES = 1.5,
  DRAWN = 1.9; // how long Fetch takes to draw it again

export function fuse({ D, z, face, bomb, X, Y, R, top, bang }) {
  const { B, br, star } = bomb,
    sparks = [];
  let phase = 'whole',
    t = 0;
  const go = (what) => {
    phase = what;
    t = 0;
  };
  const burst = () => {
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * TAU,
        v = 3 + Math.random() * Math.random() * 17;
      sparks.push({
        x: B[0] + cos(a) * br * 0.6,
        y: B[1] + sin(a) * br * 0.6,
        vx: cos(a) * v,
        vy: sin(a) * v + 3,
        t: 0,
        d: 0.5 + Math.random() * 1.1,
        ink: [GREY, RED, GOLD, ORANGE][i % 4],
        s: Math.random(),
      });
    }
  };
  // once round the rim, feet on the line, while the shading fills in behind him
  const drawAgain = (G) => {
    go('back');
    const r = br + 0.05,
      at = (k) => {
        const a = PI * 0.8 - k * TAU;
        return [B[0] + cos(a) * r, B[1] + sin(a) * r, a - PI / 2];
      };
    G.around(at, DRAWN, (k) => {
      if (phase !== 'back') return;
      bomb.d.t0 = k * bomb.d.clock;
      face.body.value = clamp(k * 1.15 - 0.15);
      face.away.value = clamp(1 - (k - 0.72) / 0.25);
      if (k >= 1) {
        bomb.d.t0 = null;
        go('whole');
      }
    });
  };
  const tick = (dt, G) => {
    t += dt;
    face.lit.value = phase === 'fuse' ? 0.8 + 0.5 * abs(sin(D.t * 31)) : max(0, face.lit.value - dt * 3);
    if (phase === 'fuse' && t > BURNS) {
      go('gone');
      face.away.value = 1;
      face.body.value = 0;
      bomb.d.t0 = -1;
      burst();
      bang(G);
      G.bang(star[0] - 1.2, star[1] - 1.6);
    }
    if (phase === 'gone' && t > SMOKES) drawAgain(G);
    // he was called away: it is simply there again
    if (phase === 'back' && t > DRAWN + 4) {
      bomb.d.t0 = null;
      face.away.value = 0;
      face.body.value = 1;
      go('whole');
    }
    for (const s of sparks) {
      s.t += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 1 - dt * 2.4;
      s.vy = s.vy * (1 - dt * 2.4) - 7 * dt;
    }
    for (let i = sparks.length; i--;) if (sparks[i].t > sparks[i].d) sparks.splice(i, 1);
  };
  const light = () => {
    if (phase !== 'whole') return;
    go('fuse');
    hear('fuse', X);
  };
  const flame = (m) => {
    for (let i = 0; i < 9; i++) {
      const a = noise(i * 7.1, D.t * 14, 0) * TAU,
        l = 0.9 + 0.5 + 1.2 * abs(noise(i, D.t * 11, 3)),
        at = (r) => [star[0] + cos(a) * r, star[1] + sin(a) * r];
      m.line([at(0.9), at(l)], { w: 0.07, ink: i % 2 ? GOLD : RED, press: 1.3 });
    }
  };
  const smoke = (m) => {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + i,
        d = 1.2 + t * (1.4 + (i % 3) * 0.5);
      m.ring(B[0] + cos(a) * d, B[1] + sin(a) * d * 0.8 + t * 0.6, 0.55 + t * 0.6 + (i % 3) * 0.2, {
        w: 0.08,
        press: clamp(1.4 - t) * 1.2,
        seed: 2 + i,
        n: 16,
        from: a,
      });
    }
  };
  const draw = (m) => {
    m.z = top + 0.01;
    if (phase === 'fuse') flame(m);
    if (phase === 'gone') smoke(m);
    for (const s of sparks) {
      const k = 1 - s.t / s.d,
        l = (0.2 + 0.6 * s.s) / (hypot(s.vx, s.vy) || 1);
      m.z = hypot(s.x - X, s.y - Y) < R ? top + 0.01 : z.z + 0.01;
      m.line(
        [
          [s.x, s.y],
          [s.x - s.vx * l, s.y - s.vy * l],
        ],
        { w: 0.06 + 0.1 * s.s * k, ink: s.ink, press: mix(0.2, 1.5, k) },
      );
    }
  };
  function reset() {
    go('whole');
    face.lit.value = face.away.value = 0;
    face.body.value = 1;
    bomb.d.t0 = null;
    sparks.length = 0;
  }
  return { tick, draw, light, reset };
}
