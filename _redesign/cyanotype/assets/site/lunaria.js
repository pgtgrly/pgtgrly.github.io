/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A brass loupe reveals both faces of a silver dollar.
import {
  random,
  paper,
  sin,
  cos,
  ease,
  clip,
  mix,
  PI,
  TAU,
  place,
  line,
  oval,
  wash,
  bloom,
  shadow,
} from './paintbox.js';
import { compact } from './stock.js';
import { pod, PAPER } from './herbarium.js';

// Each seed comes loose at a different instant. It slides down the partition,
// rebounds gently against the rim, then rests in the lower crescent.
function kernel(c, x, y, a, scale) {
  place(c, x, y, a, scale, () => {
    oval(c, 2.4, 4, 16, 22, '#082f5773');
    oval(c, 0, 0, 16, 22, '#f5efd0d8', 0, '#fffde3b0', 2.65);
    oval(c, -0.2, 0, 13, 19, '#315c8f', 0, '#95d0d6', 1.48);
    oval(c, -2, -3, 8.2, 12, '#6c9fb8', -0.23);
    line(c, 'M4 -11Q-4 -13 -7 -3', '#bfdbd7', 1.57);
    line(c, 'M-7 5Q-3 13 6 9', '#153b69', 1.2);
    oval(c, -5, -7, 2.5, 1.5, PAPER, -0.7);
  });
}
function seeds(c, phase, sway) {
  for (let i = 0; i < 7; i++) {
    const a = (TAU * i) / 7 - 0.12,
      x = cos(a) * 96,
      y = sin(a) * 88 - 35;
    const u = clip((phase - ((i * 3) % 7) * 0.046) / 0.71);
    const v = clip(u * 1.37);
    const wobble = u < 0.73 ? 0 : sin((u - 0.73) * 11.64) * (1 - u) * 68;
    const tx = 35 * (i - 3),
      ty = 148 - 0.00357 * tx * tx;
    kernel(
      c,
      mix(x - 254 * sway, tx, ease(v)) + 37 * sin(v * PI) * cos(a),
      mix(y, ty, v * v) - wobble,
      a + sin(a * 2) * PI * v + phase * 3.1,
      0.94 + 0.12 * sin(i * 4),
    );
  }
}
export function lunaria(herbs) {
  const r = random(135);
  const large = paper(430, 462, (c) => {
    c.translate(201, 404);
    pod(c, random(46), 339, 0.33, 0);
  });
  const loupe = paper(
    562,
    558,
    (c) => {
      c.translate(327, 220);
      c.save();
      shadow(c, 11, 6, 10);
      line(c, 'M-142 140L-269 285', '#413514', 52);
      line(c, 'M-142 140L-269 285', '#d0a767', 47);
      line(c, 'M-142 140L-269 285', '#735332', 41);
      line(c, 'M-152 152L-278 284', '#e3b575', 4);
      line(c, 'M-142 141L-178 182', '#fbd690', 53);
      oval(
        c,
        0,
        0,
        198,
        198,
        wash(c, -154, -159, 167, 179, '#ffe698', '#b87631', '#624415', '#ffe6a9', '#8e5d27'),
        0,
        '#78532b',
        4,
      );
      c.restore();
      oval(c, 0, 0, 190, 190, '#153864', 0, '#fff0be', 3);
    },
    compact ? 0.77 : 1.09,
  );
  const bits = Array.from({ length: 18 }, (_, i) => ({
    x: r() * 419 - 209,
    h: -208 + r() * 251,
    phase: r() * PI,
    toss: r() * 174,
    k: 0.4 + r(),
    other: i % 2 ? 1 : -1,
  }));
  let disturbed = -10,
    from = 0,
    fall = false;
  const position = (s) => (s.calm ? +fall : mix(from, +fall, clip((s.t - disturbed) / 1.23)));
  return {
    tap(s) {
      from = position(s);
      disturbed = s.t;
      fall = !fall;
    },
    draw(s) {
      const { c } = s,
        t = s.calm ? 0 : s.t;
      const struck = s.calm ? 0 : Math.exp(-2.5 * (s.t - disturbed));
      const phase = position(s),
        tilt = ease(phase);
      const sway = sin(t * 0.92) * 0.021 + struck * 0.132 * sin(23 * (t - disturbed));
      herbs.stamp(c, 'oat', -152, 397, 623, -0.19, 0.72);
      herbs.stamp(c, 'lace', 229, 360, 508, 0.06, 0.62, -1);
      herbs.stamp(c, 'silver', -84, 405, 761, -0.21 + sway, 0.78);
      herbs.stamp(c, 'silver', 59, 326, 676, 0.42 - sway, 0.97, -1);
      const cx = 29 + 36 * sin(t * 0.62) + sway * 139 - 58 * tilt,
        cy = -34 + 17 * sin(t * 0.48) + 17 * tilt;
      // A brass loupe held to the light, showing the partition and its seeds.
      place(c, cx, cy, 0.18 - 0.39 * tilt + sway, 1 + 0.069 * tilt, () => {
        c.drawImage(loupe, -327, -220, 562, 558);
        c.save();
        c.beginPath();
        c.arc(0, 0, 184, 0, TAU);
        c.clip();
        c.fillStyle = bloom(c, 8, -61, 243, '#29679a', '#0a417b', '#071644');
        c.fillRect(-193, -193, 386, 386);
        c.drawImage(large, -214 - sway * 284, -225 + 18 * cos(t * 0.48), 430, 462);
        seeds(c, phase, sway);
        c.fillStyle = wash(
          c,
          -88,
          -100,
          176,
          83,
          '#a9ecf600',
          '#fffdea41',
          '#bdfbfe04',
          '#cffafe00',
          '#e9ffff42',
        );
        c.fillRect(-200, -200, 400, 400);
        line(c, 'M-150 -68Q-111 -145 -33 -165', '#fffdebda', 4.1);
        line(c, 'M73 151Q133 126 160 61', '#fffdeb94', 1.9);
        c.restore();
      });
      if (phase > 0 || struck > 0.001) {
        c.save();
        for (const b of bits) {
          const u = clip(phase * 1.39 - (0.34 * b.phase) / PI);
          if (u < 0.003) continue;
          const x = b.x + (91 + b.other * 38) * sin(u * PI * 0.7 + b.phase);
          const y = b.h - 48 + u * u * (212 + b.toss);
          c.globalAlpha = clip(u * 4) * clip((316 - y) / 93);
          kernel(c, x, y, b.phase + 7 * u, 0.49 * b.k);
        }
        c.restore();
      }
    },
  };
}
