/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Glassy cotton between the paper and the reel. Sag draws a shallow
// parabola under its own weight and straightens as the flyer takes up line.
import { PI, sin, cos, oval, clip, mix, place, brush, ease } from './paintbox.js';
import { ray } from './pol.js';

export function between(x, y, X, Y, sag, t) {
  return [mix(x, X, t) + 4 * t * (1 - t) * sag * 0.17, mix(y, Y, t) + 4 * sag * t * (1 - t)];
}
export function lead(c, x, y, X, Y, sag, t, w = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo((x + X) / 2 + 0.34 * sag, (y + Y) / 2 + 2 * sag, X, Y);
  c.strokeStyle = '#340e30c7';
  c.lineWidth = w * 1.8;
  c.stroke();
  c.strokeStyle = '#ffeeb9';
  c.lineWidth = w * 0.78;
  c.stroke();
  if (t < 0) return;
  const i = (t * 0.207 + 0.284) % 1;
  const a = between(x, y, X, Y, sag, i);
  const b = between(x, y, X, Y, sag, i + 0.064);
  ray(c, ...a, ...b, '#fff9d8', w * 2.5);
  const z = sin(PI * i) * 3 * w;
  place(c, ...a, 0.33, 1, () => {
    brush(c, 'M-4 0Q0 0 0 -9Q0 0 4 0Q0 0 0 9Q0 0 -4 0', '#fff');
    oval(c, 0, 0, z, z, '#fffcd2b4');
  });
}
// A little paper tail. Two edges ripple unevenly along the folded strip.
function strip(c, x, y, t, w, l, drift, ink) {
  c.beginPath();
  for (let j = 0; j <= 20; j++) {
    const z = (j <= 10 ? j : 20 - j) * 0.1;
    const weight = (j <= 10 ? 1 : -1) * w * (0.76 + 0.31 * cos(t * 4 - z * 16));
    const a = x + (sin(t * 3 - z * 5) * 24 + drift) * z + 16 * z * cos(z * 14 - t * 4);
    const b = y + l * z + sin(z * 11 - t * 4) * 11 * z;
    if (j === 0) c.moveTo(a, b);
    else c.lineTo(a + weight, b - (weight * drift) / l);
  }
  c.closePath();
  c.fillStyle = ink;
  c.fill();
}
export function ribbons(c, t, reach = 1) {
  for (let j = -1; j < 2; j++)
    strip(
      c,
      j * 11,
      0,
      t + j * 0.5,
      8 + j,
      184 * reach + j * 28,
      (-110 + 60 * j) * reach,
      ['#e01843', '#ffd140', '#4956be'][j + 1],
    );
}
export function pull(speed = 1.08) {
  let start = -100,
    raised = false,
    from = 0,
    to = 0;
  function phase(s) {
    return clip((s.t - start) * speed);
  }
  function at(s) {
    return s.calm ? +raised : mix(from, to, ease(phase(s)));
  }
  return {
    tap(s) {
      from = at(s);
      raised = !raised;
      to = +raised;
      start = s.t;
    },
    at,
    impulse(s) {
      if (s.calm) return 0;
      const p = phase(s);
      return (raised ? 1 : -1) * (sin(PI * p) + 0.24 * sin(PI * 4 * p));
    },
    phase,
  };
}
