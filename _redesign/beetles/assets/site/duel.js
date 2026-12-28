/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A pair of stag beetles defend a cut end of oak. Three quick steps, a clash, a recoil.
import { random, wash, bloom, brush, line, place, ease, mix, sin, cos, TAU } from './paintbox.js';
import { piece, dark, gilt } from './chitin.js';
import { insect } from './beetle.js';
import { sparkle, sides } from './cabinet.js';

function point(a, r, rough = 0) {
  const lobes = 1 + 0.047 * sin(6 * a + 0.71) + 0.031 * sin(3 * a + 0.46) + 0.013 * cos(11 * a) + rough;
  return [r * 350 * cos(a) * lobes + 58 * (r - 1), r * 279 * sin(a) * lobes + 42 * (1 - r)];
}
function contour(rnd, r, bark) {
  const curve = new Path2D();
  const count = 184;
  for (let i = 0; i < count; i++) {
    const rough = 0.007 * sin(10 * r + i * 0.42) + 0.009 * sin(27 * r + i * 0.23) + bark * (rnd() - 0.5);
    const [x, y] = point((i * TAU) / count, r, rough);
    if (i) curve.lineTo(x, y);
    else curve.moveTo(x, y);
  }
  curve.closePath();
  return curve;
}
// Build the rays once. Each new year grows around the same off-centre heart.
// Thin sapwood and thicker bands share the irregular shape of the tree.
function rings(c, rnd) {
  const N = 146;
  const rays = Array.from({ length: N }, (_, i) => {
    const a = (TAU * i) / N;
    const swell = 1 + 0.047 * sin(6 * a + 0.71) + 0.031 * sin(3 * a + 0.46) + 0.013 * cos(11 * a);
    return {
      x: 350 * cos(a),
      y: 279 * sin(a),
      swell,
      lo: sin(a * 12),
      hi: cos(a * 12),
      mid: sin(a * 7),
      end: cos(a * 7),
    };
  });
  const total = 105;
  const n = new Float32Array(N),
    m = new Float32Array(N);
  for (let j = 1; j < total; j++) {
    const r = j / total;
    const s = 0.007 * sin(r * 10),
      h = 0.007 * cos(r * 10),
      u = 0.009 * sin(r * 27),
      v = 0.009 * cos(r * 27);
    const path = new Path2D();
    const w = (0.66 + 1.72 * rnd()) / 315;
    for (let i = 0; i < N; i++) {
      const beam = rays[i];
      const wave =
        beam.swell + beam.lo * h + beam.hi * s + beam.mid * v + beam.end * u + 0.007 * (rnd() - 0.5);
      const x = beam.x * wave + 58,
        y = beam.y * wave - 42;
      if (i) path.lineTo(x * r - 58, y * r + 42);
      else path.moveTo(x * r - 58, y * r + 42);
      n[i] = x * (r - w) - 58;
      m[i] = y * (r - w) + 42;
    }
    path.closePath();
    if (j % 4 === 1) {
      line(c, path, '#2b1125bd', 0.72);
      continue;
    }
    path.moveTo(n[0], m[0]);
    for (let k = N - 1; k > 0; k--) path.lineTo(n[k], m[k]);
    path.closePath();
    c.fillStyle = j % 4 === 0 ? '#ffeb9173' : '#32122eb4';
    c.fill(path, 'evenodd');
  }
}
function tree(c) {
  const rnd = random(4862);
  const bark = contour(rnd, 1.051, 0.067);
  c.save();
  c.translate(8, 14);
  brush(c, bark, '#0c0614', dark, 8);
  c.restore();
  brush(
    c,
    bark,
    wash(c, -332, 87, 290, 197, '#481a14', '#e7ae69', '#54232b', '#8b4937', '#211320', '#9e5233'),
    dark,
    3,
  );
  c.save();
  c.clip(bark);
  for (let j = 0; j < 8; j++) {
    const p = new Path2D();
    for (let i = j; i < 302; i += 8) {
      const a = (i / 302) * TAU;
      p.moveTo(...point(a, 1.1));
      p.lineTo(...point(a + 0.021, 0.96));
    }
    line(c, p, ['#b36443', '#eaae61', '#62352a', '#2b1223'][j % 4], 1.4 + rnd() * 3.8);
  }
  c.restore();
  const core = contour(rnd, 1, 0.027);
  brush(
    c,
    core,
    bloom(c, -83, 37, 494, '#5d261f', '#994722', '#bd7641', '#bf7542', '#ce9456', '#76412b'),
    gilt,
    4,
  );
  rings(c, rnd);
  for (let j = 0; j < 17; j++) {
    const a = TAU * rnd(),
      span = 0.1 + rnd() ** 2 * 0.43;
    const path = new Path2D();
    for (let k = 0; k < 13; k++) {
      const xy = point(a + 0.02 * rnd(), 1.01 - (k / 13) * span);
      if (k) path.lineTo(...xy);
      else path.moveTo(...xy);
    }
    line(c, path, '#3e170ec9', 1.45 + rnd() ** 3 * 3.24);
  }
  // Scatter the fine pores inside the rim without clipping thousands of dots.
  for (let d = 0; d < 2; d++) {
    c.fillStyle = d ? '#ffdc9267' : '#43132972';
    for (let i = 0; i < 1100; i++) {
      const [x, y] = point(TAU * rnd(), Math.sqrt(rnd()) * 0.962);
      c.fillRect(x, y, 0.71 + 2 * rnd(), 0.54 + rnd());
    }
  }
  c.save();
  c.fillStyle = wash(c, -90, -304, 29, 301, '#ffa95384', '#b04a1707', '#49141b53', '#76230747', '#eb933f55');
  c.fill(core);
  c.restore();
  line(c, core, '#ffdc8b6b', 2);
}
const oakleaf =
  'M0 5C6 -11 48 -7 37 -28C29 -42 19 -16 34 -55C51 -92 28 -81 22 -70Q3 -77 22 -90Q33 -101 14 -103Q7 -127 0 -134Q-9 -124 -13 -102C-53 -94 -4 -83 -17 -69C-36 -74 -47 -66 -27 -50Q-15 -41 -15 -27Q-41 -41 -43 -21Q-38 -4 0 5Z';
function autumn(c) {
  brush(
    c,
    oakleaf,
    wash(c, -45, -40, 51, -60, '#493a26', '#ad6f30', '#e5a83d', '#a65423', '#7a3017', '#3a1723'),
    dark,
    2,
  );
  line(
    c,
    'M0 21V-127M0 -14L27 -25M0 -37L35 -69M0 -65L18 -95M0 -15L-30 -23M0 -38L-33 -61M0 -70L-19 -91',
    gilt,
    1.6,
  );
}
// Short amber chips describe the impact even between the pincers.
function chips(c, t, force) {
  if (t <= 0 || t >= 0.62) return;
  const p = t / 0.62;
  c.save();
  c.globalAlpha *= 1 - ease((p - 0.52) / 0.48);
  for (let j = 0; j < 13; j++) {
    const a = j * 2.401;
    const speed = (110 + (j % 5) * 31) * force;
    const x = p * speed * cos(a),
      y = p * (speed * sin(a) - 121 * force) + 153 * p * p;
    place(c, x, y, a + 7.6 * p, (0.61 + 0.1 * (j % 4)) * force, () => {
      brush(c, 'M-3 -7L4 -4L2 6L-4 3Z', j % 3 ? '#ffcf6e' : '#fffeb5', '#4b0f124d', 1.31);
    });
  }
  c.restore();
}
export function duel() {
  const table = piece(-417, -332, 834, 672, tree, 1.2);
  const leaf = piece(-56, -137, 112, 168, autumn);
  let start = -6,
    side = 1,
    prior = { victor: 1, lunge: 0, shake: 0, offset: 0, flare: 0 };
  const clash = (t, length) => (t <= 0 || t >= length ? 0 : sin((t * Math.PI) / length));
  function pose({ t, calm }) {
    const elapsed = calm ? 4 : t - start;
    const release = 1 - ease(elapsed / 0.16);
    const surge = clash(elapsed, 0.36) + 0.65 * clash(elapsed - 0.4, 0.32);
    return {
      elapsed,
      victor: mix(prior.victor, side, ease((elapsed - 0.28) / 0.69)),
      lunge: surge + (1 - surge) * release * prior.lunge,
      shake: clash(elapsed - 0.15, 0.49) + release * prior.shake,
      offset: clash(elapsed - 0.26, 0.87) + release * prior.offset,
      flare: clash(elapsed - 0.14, 0.28) + 0.54 * clash(elapsed - 0.51, 0.22) + release * prior.flare,
    };
  }
  return {
    tap(s) {
      prior = pose(s);
      start = s.t;
      side = -side;
    },
    draw(s) {
      const { c, calm } = s,
        t = calm ? 1.64 : s.t;
      const { elapsed, lunge, shake, victor, offset, flare } = pose(s);
      place(c, 0, 0, 0.012 * sin(t * 51) * shake, 0.924, () => table(c));
      for (let i = 0; i < 7; i++) {
        const a = (TAU / 7) * i + 0.31;
        const ring = shake * (0.46 + 0.54 * cos(t * 14.8 + i));
        const x = (305 + 11 * ring) * cos(a),
          y = (226 + 13 * ring) * sin(a);
        place(c, x, y, a + 0.91 + 0.16 * victor + ring * 0.24, 0.59 + i * 0.032, () => leaf(c));
      }
      for (const d of sides) {
        const win = d * victor;
        const x = d * (193 - 36 * lunge + 17 * win + 39 * offset - 4 * cos(t * 1.8));
        const y = -d * 61 + (win * 14 + 21 * offset);
        const facing = -d * Math.PI * 0.5 - 0.28 - 0.05 * sin(t * 1.15) - 0.061 * lunge;
        const lift = offset * (0.58 - 0.42 * win);
        place(c, x, y, facing, 0.773 + 0.066 * lift, () =>
          insect(c, d < 0 ? 'ruby' : 'lapis', t + d * 1.49, {
            stag: true,
            bite: 0.55 + 0.22 * win + 0.16 * sin(t * 2.3) + 0.42 * lunge,
            gait: 0.11 + 0.42 * lunge,
            open: lift * 0.32,
            flight: 0.59 * lift,
          }),
        );
      }
      chips(c, elapsed - 0.14, 1);
      chips(c, elapsed - 0.51, 0.62);
      if (flare)
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4;
          sparkle(c, 61 * cos(a) * shake, 79 * sin(a) * shake, 6 + i * 1.9, flare);
        }
    },
  };
}
