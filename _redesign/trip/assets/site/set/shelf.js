/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The shelf, and a radio, a clock, books and a lamp on it.
import { mix, TAU } from '../kit/shape.js';
import { at, ball, can, ring, turn, join, paint } from '../kit/geo.js';
import { ZB } from '../light.js';
import { brick, between } from './blocks.js';

export function shelf({ tall, plan, things, add, BRASS }) {
  const SH = plan.shelf,
    SZ = ZB + 0.13;
  {
    const [a, b] = plan.sx;
    add('shelf', 'wood', between(a, b, SH - 0.03, SH, ZB, ZB + 0.26, 0.006, 0.08));
    for (const x of [mix(a, b, 0.16), mix(a, b, 0.84)]) {
      add(
        'shelf',
        'gloss',
        paint(between(x - 0.012, x + 0.012, SH - 0.17, SH - 0.03, ZB, ZB + 0.018, 0.003), BRASS, 0.35, 1),
      );
      add(
        'shelf',
        'gloss',
        paint(between(x - 0.012, x + 0.012, SH - 0.042, SH - 0.03, ZB, ZB + 0.22, 0.003), BRASS, 0.35, 1),
      );
    }
    const x = plan.radio,
      W = (g) => g.translate(x, SH, SZ);
    add('radio', 'wood', W(between(-0.155, 0.155, 0.012, 0.2, -0.07, 0.06, 0.022, 0.05)));
    add(
      'radio',
      'gloss',
      paint(W(between(-0.143, 0.143, 0.024, 0.188, 0.055, 0.064, 0.004, 0.05)), '#d9cba6', 0.5),
    );
    for (const s of [-0.1, 0.1])
      add(
        'radio',
        'gloss',
        paint(W(between(s - 0.02, s + 0.02, 0, 0.014, -0.05, 0.04, 0.004)), '#3a2a20', 0.6),
      );
    const gr = [];
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 9; j++)
        if (Math.hypot(i - 4, j - 4) < 4.4)
          gr.push(
            at(
              can(0.0042, 0.0042, 0.003, 7),
              -0.068 + (i - 4) * 0.0135,
              0.106 + (j - 4) * 0.0135,
              0.0655,
              Math.PI / 2,
            ),
          );
    add('radio', 'gloss', paint(W(join(gr)), '#96805a', 0.8));
    add('radio', 'gloss', paint(W(at(ring(0.064, 0.0035, 40, 8), -0.068, 0.106, 0.065)), BRASS, 0.3, 1));
    add(
      'radio',
      'gloss',
      paint(W(at(can(0.036, 0.038, 0.008, 32), 0.074, 0.125, 0.068, Math.PI / 2)), '#f2c25a', 0.3, 0, 0.55),
    );
    add('radio', 'gloss', paint(W(at(can(0.003, 0.003, 0.03, 6), 0.074, 0.135, 0.074)), '#b3361b', 0.5));
    for (const s of [0.05, 0.098])
      add(
        'radio',
        'gloss',
        paint(W(at(can(0.013, 0.014, 0.018, 20), s, 0.058, 0.072, Math.PI / 2)), BRASS, 0.28, 1),
      );
    {
      const cx = tall ? -0.585 : -0.53,
        r = 0.062,
        cy = SH + r + 0.016,
        g = (m, c, ro = 0.4, me = 0, gl = 0) =>
          add('clock', 'gloss', paint(m.translate(cx, cy, SZ), c, ro, me, gl));
      g(at(can(r, r, 0.05, 40), 0, 0, 0, Math.PI / 2), '#b8431c', 0.3);
      g(at(can(r * 0.9, r * 0.9, 0.002, 40), 0, 0, 0.0262, Math.PI / 2), '#f3ead3', 0.6);
      g(at(ring(r * 0.93, 0.006, 40, 8), 0, 0, 0.026), BRASS, 0.3, 1);
      for (const s of [-1, 1]) {
        g(at(can(0.005, 0.003, 0.03, 8), s * 0.036, -0.06, 0, 0, 0, s * 0.5), BRASS, 0.3, 1);
        g(at(ball(0.021, 16, 10), s * 0.034, 0.062, 0, 0, 0, 0, [1, 0.75, 1]), BRASS, 0.3, 1);
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        g(
          at(
            brick(i % 3 ? 0.002 : 0.004, 0.008, 0.001, 0.0004),
            Math.sin(a) * r * 0.74,
            Math.cos(a) * r * 0.74,
            0.0275,
            0,
            0,
            -a,
          ),
          '#2a1c14',
          0.6,
        );
      }
      plan.clock = [cx, cy, SZ + 0.029];
      const hand = (w, l, z) => paint(brick(w, l, 0.0015, 0.0005).translate(0, l * 0.38, z), '#2a1c14', 0.5);
      things.hour = { gloss: [hand(0.005, 0.034, 0)], solo: true };
      things.min = { gloss: [hand(0.0035, 0.05, 0.0014)], solo: true };
      things.sec = {
        gloss: [paint(brick(0.0016, 0.056, 0.001, 0.0004).translate(0, 0.016, 0.0028), '#c23a16', 0.5)],
        solo: true,
      };
    }
    let bx = plan.books;
    if (bx < 2)
      [
        [0.03, 0.2, '#6b2c1d'],
        [0.022, 0.175, '#c9922e'],
        [0.036, 0.215, '#2f5a50'],
        [0.026, 0.19, '#a8481f'],
      ].forEach(([w, h, c], i) => {
        const g = between(-w / 2, w / 2, 0, h, -0.075, 0.065, 0.004, 0.05);
        if (i === 3) at(g, 0.035, 0, 0, 0, 0, 0.16);
        g.translate(bx, SH, SZ);
        add('books', 'gloss', paint(g, c, 0.7));
        bx += w + 0.002;
      });
    // the lamp; Fizz the penguin turns up in the same spot
    const lx = plan.lamp,
      L = (g) => g.translate(lx, SH, SZ);
    add(
      'lamp',
      'gloss',
      paint(
        L(
          turn(
            [
              [0, 0],
              [0.05, 0],
              [0.053, 0.006],
              [0.05, 0.014],
              [0.036, 0.022],
              [0.05, 0.05],
              [0.056, 0.078],
              [0.046, 0.108],
              [0.022, 0.128],
              [0.013, 0.14],
              [0.012, 0.17],
              [0, 0.172],
            ],
            40,
          ),
        ),
        '#1f6a66',
        0.12,
      ),
    );
    add('lamp', 'gloss', paint(L(can(0.005, 0.005, 0.06, 10).translate(0, 0.19, 0)), BRASS, 0.3, 1));
    add(
      'lamp',
      'shade',
      L(
        turn(
          [
            [0.118, 0.19],
            [0.112, 0.22],
            [0.103, 0.27],
            [0.094, 0.32],
            [0.087, 0.35],
            [0.0855, 0.35],
            [0.0925, 0.32],
            [0.1015, 0.27],
            [0.1105, 0.22],
            [0.1165, 0.19],
            [0.118, 0.19],
          ],
          56,
        ),
      ),
    );
    plan.lampAt = [lx, SH + 0.26, SZ];
  }
  return { SH, SZ };
}
