/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is painted on the plate, in cobalt: the name in the middle, waves on the step, and a country with hills, pines and
// boats round the rim. Two sheets. Only the red of them is ink, 0 to 1, and a second stroke over a first one makes it darker.
// On the sheet of the middle, green says how near a crack is, and blue how near one of the name's own.
import { random, sin, cos, PI, TAU, mix, max, min } from './paintbox.js';
import { font } from './faces.js';

const ink = (t) => `rgb(${Math.round(255 * min(1, t))} 0 0)`;
// A browser only notes the strokes down and does them all when somebody looks. On a small sheet it looks now and then, so
// that a weak phone never has to do them all in one go.
const small = (e) => e.width <= 2048 && e.height <= 1024;
const look = (c) => small(c.canvas) && c.getImageData(0, 0, 1, 1);
const sheet = (w, h) => {
  const e = document.createElement('canvas');
  e.width = w;
  e.height = h;
  const c = e.getContext('2d', { alpha: false, willReadFrequently: small(e) });
  c.fillStyle = '#000';
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'lighter';
  c.lineCap = c.lineJoin = 'round';
  return c;
};
// takes ink away again, and leaves the two other colours alone
function wipe(c, how) {
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = c.strokeStyle = '#0ff';
  how();
  c.restore();
}

// ---- the middle, 200 by 200, y up as on the plate ----
export function* middle(rows, seams, size) {
  const c = sheet(size, size),
    k = size / 200,
    dice = random(31);
  c.setTransform(k, 0, 0, k, size / 2, size / 2);
  // rings that the wheel draws while the brush stands still
  const ring = (r, w, t) => {
    c.lineWidth = w;
    c.strokeStyle = ink(t);
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.stroke();
  };
  ring(57.4, 0.5, 0.6);
  ring(59.2, 1.3, 0.85);
  ring(69.6, 0.5, 0.7);
  // waves on the step, three rows, each a small fan
  for (let row = 0; row < 3; row++) {
    const r = 61 + row * 2.9,
      many = 60;
    for (let i = 0; i < many; i++) {
      const a = ((i + (row % 2) / 2) / many) * TAU;
      c.save();
      c.rotate(a);
      c.translate(0, -r);
      wipe(c, () => {
        c.beginPath();
        c.arc(0, 0, 3.1, PI, TAU);
        c.fill();
      });
      for (const [q, w, t] of [
        [3.05, 0.42, 0.75],
        [2.2, 0.3, 0.55],
        [1.3, 0.3, 0.5],
      ]) {
        c.lineWidth = w;
        c.strokeStyle = ink(t);
        c.beginPath();
        c.arc(0, 0, q, PI * 1.03, PI * 1.97);
        c.stroke();
      }
      c.restore();
    }
    yield look(c);
  }
  wipe(c, () => {
    c.lineWidth = 1.7;
    c.beginPath();
    c.arc(0, 0, 60.4, 0, TAU);
    c.stroke();
  });
  yield look(c);
  name(c, rows, dice);
  yield look(c);
  // the cracks, softly: many strokes on top of each other, each a little narrower
  c.globalCompositeOperation = 'lighter';
  c.scale(1, -1);
  for (const w of [13, 10, 7.5, 5.5, 4, 2.8, 1.8, 0.9]) {
    c.lineWidth = w;
    c.strokeStyle = 'rgb(0 32 0)';
    // one stroke for all of them, or they would add up where they meet
    c.beginPath();
    for (const s of seams) s.line.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.stroke();
    yield look(c);
  }
  for (const w of [30, 23, 17, 12, 8.5, 6, 4, 2.4]) {
    c.lineWidth = w;
    c.strokeStyle = 'rgb(0 0 32)';
    c.beginPath();
    for (const s of seams) if (s.bold === 1) s.line.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.stroke();
    yield look(c);
  }
  return c.canvas;
}
function name(c, rows, dice) {
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  const tall = [37, 37],
    base = [-4.5, 33];
  rows.forEach((row, i) => {
    c.font = font(tall[i]);
    const space = 1.6,
      letters = [...row],
      wide = letters.map((l) => c.measureText(l).width),
      all = wide.reduce((a, b) => a + b, 0) + space * (letters.length - 1),
      fit = min(1, (i ? 88 : 104) / all);
    c.save();
    c.translate(0, base[i]);
    c.scale(fit, max(fit, 0.92));
    let x = -all / 2;
    letters.forEach((l, n) => {
      const at = x + wide[n] / 2;
      // a wash first, then the hand goes round it with a full brush
      const g = c.createLinearGradient(0, -tall[i] * 0.75, 0, 0);
      g.addColorStop(0, ink(0.9));
      g.addColorStop(0.55, ink(0.6 + 0.1 * dice()));
      g.addColorStop(1, ink(0.82));
      c.fillStyle = g;
      c.fillText(l, at, 0);
      c.strokeStyle = ink(0.32);
      c.lineWidth = 0.9;
      c.strokeText(l, at, 0);
      x += wide[n] + space;
    });
    c.restore();
  });
  c.restore();
}

// ---- the rim, unrolled: it comes round again at its ends. Up is outwards ----
export function* rim(w, h) {
  const c = sheet(w, h),
    dice = random(8),
    k = h / 512,
    W = w / k;
  c.scale(k, k);
  // whatever crosses the end is painted at both ends
  const round = (x, reach, how) => {
    for (const s of [0, -W, W])
      if (x + s + reach > 0 && x + s - reach < W) {
        c.save();
        c.translate(x + s, 0);
        how();
        c.restore();
      }
  };
  const soft = (x, y0, y1, a, b) => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, ink(a));
    g.addColorStop(1, ink(b));
    return g;
  };
  // sky: a breath of blue that gets darker towards the edge
  c.fillStyle = soft(0, 0, 210, 0.2, 0);
  c.fillRect(0, 0, W, 210);
  // hills, one behind the other
  const hill = (x, y, wide, tall, tone, rough) => {
    const n = 26,
      top = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        s = 1 - Math.abs(t * 2 - 1);
      top.push([
        (t - 0.5) * wide,
        y - tall * s ** 0.8 * (1 + rough * (dice() - 0.5) * 1.4 * s) - rough * 16 * sin(t * 23) * s,
      ]);
    }
    round(x, wide / 2, () => {
      const path = () => {
        c.beginPath();
        c.moveTo(-wide / 2, y + 30);
        for (const p of top) c.lineTo(...p);
        c.lineTo(wide / 2, y + 30);
        c.closePath();
      };
      wipe(c, () => {
        path();
        c.fill();
      });
      path();
      c.fillStyle = soft(0, y - tall, y + 10, tone, tone * 0.1);
      c.fill();
      c.strokeStyle = ink(tone * 0.9);
      top.forEach((p, i) => {
        if (!i) return;
        c.lineWidth = 1.2 + 2.6 * ((i * 7) % 5) * 0.25;
        c.beginPath();
        c.moveTo(...top[i - 1]);
        c.lineTo(...p);
        c.stroke();
      });
    });
    // folds of rock, all from one side, as the light falls
    const folds = Array.from({ length: Math.round(wide / 11) }, () => [dice(), dice(), dice()]);
    round(x, wide / 2, () => {
      for (const [a, b, d] of folds) {
        const i = min(n - 1, Math.floor(a * n)),
          [px, py] = top[i],
          deep = (y - py) * (0.1 + 0.6 * b);
        c.strokeStyle = ink(tone * (0.25 + 0.5 * d) * (1 - b * 0.7));
        c.lineWidth = 1.4 + 4 * d;
        c.beginPath();
        c.moveTo(px, py + deep);
        c.quadraticCurveTo(px + 9, py + deep + 14, px + 8 + 14 * d, py + deep + 24 + 30 * d);
        c.stroke();
      }
    });
  };
  for (let i = 0; i < 13; i++)
    hill((i + dice() * 0.6) * (W / 13), 330, mix(500, 900, dice()), mix(110, 210, dice()), 0.24, 0.35);
  yield look(c);
  // mist between them
  wipe(c, () => {
    const g = c.createLinearGradient(0, 270, 0, 350);
    g.addColorStop(0, '#fff');
    g.addColorStop(1, '#0ff');
    c.fillStyle = g;
    c.fillRect(0, 270, W, 90);
  });
  for (let i = 0; i < 9; i++) {
    hill((i + 0.2 + dice() * 0.7) * (W / 9), 400, mix(420, 760, dice()), mix(150, 285, dice()), 0.56, 0.5);
    if (i % 3 === 2) yield look(c);
  }
  // water, and what floats on it
  wipe(c, () => c.fillRect(0, 404, W, 108));
  c.fillStyle = soft(0, 404, 512, 0.05, 0.3);
  c.fillRect(0, 404, W, 108);
  for (let i = 0; i < 340; i++) {
    const y = 412 + 96 * dice() ** 0.8,
      long = 20 + 90 * dice(),
      t = 0.2 + 0.4 * dice(),
      x = dice() * W,
      up = 2 + 3 * dice();
    round(x, long, () => {
      c.strokeStyle = ink(t);
      c.lineWidth = 1.3 + 1.6 * dice() * 0 + (y - 404) * 0.012;
      c.beginPath();
      c.moveTo(-long / 2, y);
      c.quadraticCurveTo(-long / 4, y - up, 0, y);
      c.quadraticCurveTo(long / 4, y + up, long / 2, y);
      c.stroke();
    });
  }
  yield look(c);
  // tongues of land with pines
  for (let i = 0; i < 15; i++) {
    const x = (i + dice() * 0.7) * (W / 15),
      long = mix(150, 330, dice()),
      y = 420 + 50 * dice();
    round(x, long, () => {
      wipe(c, () => {
        c.beginPath();
        c.ellipse(0, y, long / 2, 20, 0, 0, TAU);
        c.fill();
      });
      c.fillStyle = soft(0, y - 24, y + 14, 0.75, 0.15);
      c.beginPath();
      c.moveTo(-long / 2, y);
      c.bezierCurveTo(-long / 3, y - 30, long / 4, y - 26, long / 2, y);
      c.bezierCurveTo(long / 4, y + 12, -long / 4, y + 12, -long / 2, y);
      c.fill();
    });
    const trees = 1 + Math.floor(dice() * 3);
    for (let n = 0; n < trees; n++)
      pine(c, round, dice, x + (dice() - 0.5) * long * 0.6, y - 14, mix(90, 200, dice()));
    if (i % 4 === 3) yield look(c);
  }
  for (let i = 0; i < 6; i++)
    boat(c, round, (i + 0.2 + 0.6 * dice()) * (W / 6), mix(440, 480, dice()), mix(0.7, 1.25, dice()));
  // birds, in a loose line
  for (let i = 0; i < 5; i++) {
    const x = (i + dice()) * (W / 5),
      y = mix(50, 130, dice());
    for (let n = 0; n < 7; n++) {
      const a = 9 + 5 * dice();
      round(x + n * 34 * (n % 2 ? 1 : -0.8), 30, () => {
        c.strokeStyle = ink(0.75);
        c.lineWidth = 2.6;
        c.beginPath();
        c.moveTo(-a, y + n * 9 - a * 0.5);
        c.quadraticCurveTo(-a * 0.3, y + n * 9 - a * 0.7, 0, y + n * 9);
        c.quadraticCurveTo(a * 0.4, y + n * 9 - a * 0.8, a * 1.1, y + n * 9 - a * 0.3);
        c.stroke();
      });
    }
  }
  // the edge of the plate
  c.fillStyle = soft(0, 0, 30, 1, 0.75);
  c.fillRect(0, 0, W, 17);
  c.fillStyle = ink(0.7);
  c.fillRect(0, 25, W, 4);
  c.fillRect(0, 500, W, 5);
  yield look(c);
  return c.canvas;
}
function pine(c, round, dice, x, y, tall) {
  const lean = (dice() - 0.5) * 0.5,
    twigs = [];
  for (let i = 0; i < 9; i++)
    twigs.push([
      0.35 + 0.65 * (i / 8),
      (i % 2 ? 1 : -1) * (0.3 + 0.5 * dice()) * (1.15 - i / 9),
      dice(),
      8 + 7 * dice(),
    ]);
  const at = (t) => [lean * tall * t * t + 6 * sin(t * 5), y - tall * t];
  round(x, tall, () => {
    c.strokeStyle = ink(0.85);
    for (let i = 0; i < 10; i++) {
      c.lineWidth = mix(tall * 0.055, 1.6, i / 10);
      c.beginPath();
      c.moveTo(...at(i / 10));
      c.lineTo(...at((i + 1) / 10));
      c.stroke();
    }
    for (const [t, side, , wide] of twigs) {
      const [px, py] = at(t),
        qx = px + side * tall * 0.42,
        qy = py - tall * 0.04;
      c.lineWidth = 1.8;
      c.strokeStyle = ink(0.7);
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(qx, qy);
      c.stroke();
      const r = (tall * 0.012 * wide) / 1.4;
      for (const f of [0.55, 1]) {
        const cx = mix(px, qx, f),
          cy = mix(py, qy, f) - r * 0.2;
        c.fillStyle = ink(0.26);
        c.beginPath();
        c.ellipse(cx, cy, r * 1.5, r * 0.66, 0, 0, TAU);
        c.fill();
        c.lineWidth = 1.3;
        c.strokeStyle = ink(0.55);
        c.beginPath();
        for (let q = 0; q < 13; q++) {
          const a = PI + (q / 12) * PI;
          c.moveTo(cx + cos(a) * r * 0.25, cy + r * 0.3);
          c.lineTo(cx + cos(a) * r * 1.6, cy + sin(a) * r * 0.8 + r * 0.1);
        }
        c.stroke();
      }
    }
  });
}
function boat(c, round, x, y, k) {
  round(x, 90 * k, () => {
    c.save();
    c.translate(0, y);
    c.scale(k, k);
    wipe(c, () => {
      c.beginPath();
      c.moveTo(-46, -6);
      c.quadraticCurveTo(0, 22, 52, -10);
      c.lineTo(2, -100);
      c.closePath();
      c.fill();
    });
    c.fillStyle = ink(0.8);
    c.beginPath();
    c.moveTo(-46, -8);
    c.quadraticCurveTo(0, 8, 52, -12);
    c.quadraticCurveTo(30, 14, -20, 12);
    c.closePath();
    c.fill();
    c.strokeStyle = ink(0.75);
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(4, 0);
    c.lineTo(2, -100);
    c.stroke();
    c.fillStyle = ink(0.16);
    c.beginPath();
    c.moveTo(4, -96);
    c.quadraticCurveTo(44, -56, 38, -14);
    c.lineTo(5, -12);
    c.fill();
    c.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.moveTo(4, -90 + i * 18);
      c.quadraticCurveTo(20 + i * 3, -84 + i * 17, 22 + i * 4.4, -78 + i * 16);
      c.stroke();
    }
    c.restore();
  });
}
