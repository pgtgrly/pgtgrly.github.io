/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last print is a dandelion clock. A gust folds the stem and releases
// the seed heads in a loose spiral, starting with the lowest drag.
import { random, paper, place, sin, cos, PI, oval, bloom, ease, clip, mix, line } from './paintbox.js';
import { compact } from './stock.js';
import { PAPER } from './herbarium.js';

const N = 176,
  SURFACE = N - 29;
const FLY = 2.3,
  RETURN = 1.31,
  LAG = 0.49;

function pappus() {
  const r = random(455);
  return paper(
    89,
    69,
    (c) => {
      c.translate(44, 55);
      for (let j = 0; j < 49; j++) {
        const a = j * 2.4,
          d = 27 + 13 * r(),
          x = d * cos(a),
          y = -18 + sin(a) * (5 + 16 * r());
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(0.41 * x, y * 0.72, x, y);
        c.lineWidth = 0.38 + 0.66 * r();
        c.strokeStyle = j % 3 ? '#fffde6b1' : '#b1e3d49a';
        c.stroke();
        oval(c, x, y, 0.52, 1.58, PAPER, a);
      }
      oval(c, 0, 0, 2.9, 1.5, PAPER);
    },
    1.42,
  );
}

function parachutes(r) {
  return Array.from({ length: N }, (_, i) => {
    const t = 1 - (2 * i) / N,
      a = i * 2.4 + r() * 0.05;
    const q = Math.sqrt(1 - t * t) * (0.93 + r() * 0.113);
    const k = 0.67 + 0.39 * r(),
      d = (268 + 19 * k) * q;
    const x = cos(a),
      y = sin(a);
    return {
      a,
      x,
      y,
      cx: d * x,
      cy: d * y,
      turn: a + PI * 0.5 + t * 0.17,
      radius: 64 + 70 * k,
      size: k * (0.71 + q * 0.46),
      alpha: (0.66 - t * 0.24) * (0.92 + q * 0.08),
      last: 0,
      release: r(),
      extra: 280 + r() * 568,
    };
  });
}

// The silky canopy tips before the weighted seed follows.
function hung(c, b, tuft, off, t, exposed) {
  const detach = b.release > 0.36;
  if (detach && off >= 1) return;
  const lift = exposed ? 1 : off;
  const turn = b.turn + lift * 0.092 * sin(t * 0.59 + b.a) + off * 2.36;
  const cx = b.cx + off * (54 * sin(t * 1.4 + b.a) - b.extra);
  const cy = b.cy + off * (66 * cos(t * 0.84 + b.a) - 154 - b.extra * 0.5);
  const ex = mix(44 * b.x, cx - sin(turn) * b.radius, off);
  const ey = mix(44 * b.y, cy + cos(turn) * b.radius, off);
  c.globalAlpha = b.alpha * (detach ? clip((1 - off) * 8) : 1);
  c.beginPath();
  c.moveTo(ex, ey);
  c.quadraticCurveTo((cx + ex) * 0.5 + b.y * 6 + off * 13, (cy + ey) * 0.5 + 9, cx, cy);
  c.lineWidth = 1.21;
  c.strokeStyle = PAPER;
  c.stroke();
  oval(c, ex, ey, 1.7 + off * 1.6, 7.6 + off * 3.8, off > 0.5 ? '#f4ca73' : '#fbedbb', turn, PAPER, 0.8);
  c.save();
  c.translate(cx, cy);
  c.rotate(turn);
  c.scale(b.size, b.size);
  c.drawImage(tuft, -44, -55, 89, 69);
  c.restore();
}

export function clocks(herbs) {
  const r = random(386),
    tuft = pappus();
  const seed = parachutes(r);
  let at = -12,
    released = false;
  const print = paper(124, 124, (c) => {
    c.translate(62, 62);
    oval(c, 0, 0, 51, 51, bloom(c, -19, -12, 73, PAPER, '#93d2d7', '#fce8bc'));
    for (let i = 0; i < 150; i++) {
      const a = i * 2.4,
        d = 3.8 * Math.sqrt(i);
      oval(c, d * cos(a), d * sin(a), 1.8, 5.4, '#196399a1', a + 0.44, PAPER, 1.22);
    }
  });

  // Keep the sheltered filaments together until a gust comes through.
  // Only the foremost tufts turn separately when at rest.
  const still = paper(
    740,
    740,
    (c) => {
      c.translate(370, 370);
      for (let i = 0; i < SURFACE; i++) {
        if (i === N / 2) {
          c.globalAlpha = 1;
          c.drawImage(print, -62, -62);
        }
        hung(c, seed[i], tuft, 0, 0, false);
      }
    },
    compact ? 0.73 : 1,
  );
  function drift(s, b) {
    if (b.release <= 0.27) return 0;
    if (s.calm) return +released;
    const u = ease((s.t - at - b.release * LAG) / (released ? FLY : RETURN));
    return mix(b.last, +released, u);
  }
  function tap(s) {
    for (const b of seed) b.last = drift(s, b);
    at = s.t;
    released = !released;
  }
  function draw(s) {
    const { c } = s,
      t = s.calm ? 0 : s.t;
    const pulse = s.calm ? 0 : sin(PI * clip((t - at) / 1.59)) * (released ? -1 : 1);
    const x = -26 + 8 * sin(t * 0.73) + 42 * pulse,
      y = -35 + 4 * cos(t * 0.92) + 11 * pulse * pulse;
    herbs.stamp(c, 'lace', 188, 377, 400, 0.38, 0.55);
    herbs.stamp(c, 'oat', -253, 408, 588, 0.04, 0.61);
    const stem = new Path2D();
    stem.moveTo(-92, 419);
    stem.quadraticCurveTo(-25, 233, x, y);
    line(c, stem, '#8ec5cc', 11);
    c.translate(-4, -1);
    line(c, stem, PAPER, 2.6);
    c.translate(4, 1);
    place(c, x, y, 0.04 * sin(t * 0.7) + pulse * 0.16, 1, () => {
      const rest = !released && (s.calm || t - at > RETURN + LAG);
      if (rest) c.drawImage(still, -370, -370, 740, 740);
      for (let i = rest ? SURFACE : 0; i < N; i++) {
        if (i === N / 2) {
          c.globalAlpha = 1;
          c.drawImage(print, -62, -62);
        }
        const b = seed[i];
        hung(c, b, tuft, drift(s, b), t, i >= SURFACE);
      }
    });
  }
  return { draw, tap };
}
