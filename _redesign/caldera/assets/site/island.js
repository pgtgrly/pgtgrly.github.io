/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A section through the island. From the sea the rim only ever shows as a sliver.
// The same hot rock that lights the clouds feeds the rivers and their reflections.
import { brush, line, oval, wash, bloom, random, abs, min, sin, cos, PI, paper } from './paintbox.js';
function halo(c, x, y, r, ...colours) {
  oval(c, x, y, r, r, bloom(c, x, y, r, ...colours));
}
function smoke(c, r, X, Y, S, width) {
  // Pile tapered columns of lobes along a wind-sheared axis. Incandescent
  // ash lights the lower surfaces of the column from inside the crater.
  const stops = 16;
  for (let i = stops; i >= 0; i--) {
    const q = i / stops;
    const w = (0.63 * q + 0.115) * S;
    const x = X - S * (0.19 * q * q - 0.15 * sin(q * 7) * q),
      y = Y - 1.1 * q * S;
    const hot = y > Y - S * 0.6;
    const n = 3 + (i >> 2);
    for (let j = 0; j < n; j++) {
      const a = (j / n - 0.5) * 2;
      const t = w * (0.62 - 0.29 * r());
      const cx = x + w * a,
        cy = y + (r() - 0.48) * w;
      // In a wide view the neck continues above the screen. Advance
      // the same seed so the visible terrain keeps its shape.
      if (cy + t * 1.6 < 0 || cx + t * 1.6 < 0 || cx - t * 1.6 > width) {
        for (let k = 0; k < 39; k++) r();
        continue;
      }
      const g = c.createRadialGradient(cx - t * 0.24, cy - t * 0.31, 0, cx, cy, t);
      g.addColorStop(0, hot ? '#21141e' : '#191323');
      g.addColorStop(0.74, hot ? '#411c23' : '#271626');
      g.addColorStop(0.91, hot ? '#6b292aff' : '#441e29ba');
      g.addColorStop(1, hot ? '#ed655212' : '#9e414300');
      const p = new Path2D();
      for (let k = 0; k < 21; k++) {
        const a = (k * PI * 2) / 21;
        const q = t * (0.91 + 0.16 * r());
        p.lineTo(cx + cos(a) * q, cy + sin(a) * q);
      }
      p.closePath();
      brush(c, p, g);
      for (let k = 0; k < 6; k++) {
        const a = r() * PI * 2;
        const q = t * (0.89 + 0.22 * r()),
          radius = (0.13 + r() * 0.28) * t;
        oval(c, cx + q * cos(a), cy + q * sin(a), radius, radius * 0.93, g);
      }
    }
  }
  halo(c, X, Y, S * 0.78, '#fffe95', '#ff541ac4', '#f0200719', '#ff080000');
}
export function arc(r, x, y, X, Y, amplitude) {
  const path = new Path2D();
  path.moveTo(x, y);
  const bend = (x, y, X, Y, a) => {
    if (a < 1.45) {
      path.lineTo(X, Y);
      return;
    }
    const cx = (x + X) / 2 + a * (r() - 0.5),
      cy = (y + Y) / 2 + a * 0.62 * (r() - 0.53);
    bend(x, y, cx, cy, a * 0.56);
    bend(cx, cy, X, Y, a * 0.56);
  };
  bend(x, y, X, Y, amplitude);
  return path;
}
function bolt(c, r, x, y, X, Y, size) {
  const shape = arc(r, x, y, X, Y, size * 0.5);
  line(c, shape, '#ff615028', 7);
  line(c, shape, '#ffc6a35c', 2.2);
  line(c, shape, '#fff4dc', 0.74);
}
function bank(c, r, W, Y, h, ink) {
  const p = new Path2D();
  p.moveTo(-2, Y);
  for (let x = -1; x <= W + 5; x += 4) {
    const z =
      0.69 + 0.11 * sin(0.024 * x + 0.4) + 0.21 * sin(0.011 * x) + 0.021 * sin(0.25 * x) + r() * 0.016;
    p.lineTo(x, Y - h * z);
  }
  p.lineTo(W + 5, Y + 5);
  p.lineTo(-2, Y + 5);
  p.closePath();
  brush(c, p, ink);
}
function sky(c, r, w, h, x, y, s, base) {
  c.fillStyle = wash(c, 0, 0, 0, base, '#140f1c', '#381c32', '#bf4024', '#f59866', '#f7a665', '#d64129');
  c.fillRect(0, 0, w, h);
  const sun = c.createRadialGradient(x, y, 0, x, y, s * 1.16);
  sun.addColorStop(0, '#fffcdc');
  sun.addColorStop(0.32, '#ffc55d');
  sun.addColorStop(0.72, '#ff741a33');
  sun.addColorStop(1, '#fe260500');
  c.fillStyle = sun;
  c.fillRect(0, 0, w, base);
  for (let i = 0; i < 370; i++) {
    c.fillStyle = i % 3 ? '#ffb57677' : '#fff9c6';
    const a = r() * 0.77 + 0.4;
    c.fillRect(w * r(), y * r(), a, a);
  }
  smoke(c, r, x, y, s, w);
  for (let i = 0; i < 95; i++) {
    const a = (0.16 + r() * 0.64) * PI,
      b = (0.2 + r() * 0.28) * s;
    c.fillStyle = i % 3 ? '#ffd457' : '#ee3313';
    c.fillRect(x + cos(a) * b, y - sin(a) * b, 1.5, 1.5);
  }
  const bx = x - 0.19 * s,
    by = y - 0.24 * s;
  bolt(c, r, bx, by, x - 0.45 * s, y - 0.68 * s, s * 0.48);
  bolt(c, r, bx, by, x - 0.29 * s, y - 0.02 * s, s * 0.22);
  bolt(c, r, bx, by, x - 0.34 * s, y - 0.31 * s, s * 0.16);
  for (let i = 0; i < 26; i++) {
    const q = r();
    oval(
      c,
      w * r(),
      base * (1 - q * 0.85),
      s * (0.11 + r() * 0.37),
      s * (0.004 + r() * 0.021),
      q > 0.57 ? '#3011245c' : '#ffb7604f',
      sin(q * 6) * 0.019,
    );
  }
  bank(c, r, w, base, s * 0.4, '#8c3636');
  bank(c, r, w, base, s * 0.34, '#561d2a');
  bank(c, r, w, base, s * 0.18, '#241722');
}
function lava(c, path, size) {
  line(c, path, '#8f1721', size * 4.7);
  line(c, path, '#ee300e', size * 2.15);
  line(c, path, '#ff9b13', size);
  line(c, path, '#fff997', size * 0.36);
}
function cone(c, r, w, h, X, Y, base, s) {
  const radius = min(w * 0.65, s * 1.26);
  const rim = s * 0.165;
  const depth = base - Y;
  function land(t, q) {
    const width = rim * (1 - q) + radius * (0.32 * q + 0.68 * q * q);
    return [X + width * t, Y + depth * q * (1 + 0.06 * sin(t * 9)) + (1 - abs(t)) * s * min(q, 0.15) * 0.21];
  }
  const shape = new Path2D();
  shape.moveTo(X - rim, Y);
  shape.lineTo(X + rim, Y);
  for (let i = 1; i < 44; i++) {
    const [x, y] = land(1 + r() * 0.067, i / 43);
    shape.lineTo(x, y);
  }
  for (let i = 0; i <= 56; i++) {
    const [x, y] = land(1 - (2 * i) / 56, 1);
    shape.lineTo(x, y + r() * 5);
  }
  for (let i = 43; i >= 0; i--) {
    const [x, y] = land(-1 - r() * 0.08, i / 43);
    shape.lineTo(x, y);
  }
  shape.closePath();
  c.save();
  c.clip(shape);
  c.fillStyle = wash(c, 0, Y, 0, base, '#cb4317', '#45131c', '#1b1520', '#17131c', '#100e19');
  c.fillRect(0, Y - 3, w, h);
  for (let i = 0; i < 120; i++) {
    const path = new Path2D();
    const t = 2 * r() - 1,
      a = 0.027 + r() * 0.13;
    let [x, y] = land(t, r() * 0.07);
    path.moveTo(x, y);
    for (let j = 0; j <= 12; j++) {
      const q = j / 12;
      [x, y] = land(t + 0.02 * r(), q);
      path.lineTo(x, y + 4 * r());
    }
    for (let j = 12; j >= 1; j--) {
      [x, y] = land(t - a * (r() * 0.61 + 0.39), j / 12);
      path.lineTo(x, y + 7 * r());
    }
    path.closePath();
    brush(
      c,
      path,
      ['#05061448', '#4518275c', '#a8241642', '#05051086', '#0d091b33', '#151221aa', '#81382525'][i % 7],
    );
  }
  const mouths = [];
  for (const t of [-0.94, -0.63, -0.35, -0.02, 0.29, 0.48, 0.88]) {
    let [x, y] = land(t, 0);
    const path = new Path2D();
    path.moveTo(x, y);
    const way = t + (r() - 0.5) * 0.1;
    const wriggle = r() * 5,
      width = r() * s * 0.008 + 1;
    for (let i = 1; i < 34; i++) {
      const q = i / 33;
      const a = sin(wriggle + q * 14) * 0.034;
      const [X, Y] = land(way + (r() - 0.5) * 0.024 + a, q);
      if (i % 9 === 0) {
        const p = arc(r, x, y, ...land(way + 0.15 * (r() - 0.48), min(1, q + 0.3)), 24);
        lava(c, p, width * 0.39);
      }
      path.lineTo(X, Y);
      x = X;
      y = Y;
    }
    lava(c, path, width);
    mouths.push({ x, y, width });
  }
  c.restore();
  halo(c, X, Y, 0.46 * s, '#ffef49c1', '#ff4d0994', '#eb211f00');
  const rimShape = new Path2D();
  for (let k = 0; k < 47; k++) {
    const a = (k * 2 * PI) / 47;
    const l = rim * (1.11 + 0.059 * r());
    rimShape.lineTo(X + l * cos(a), Y + rim * (0.21 + 0.12 * r()) * sin(a) + 2.2 * (r() - 0.5));
  }
  rimShape.closePath();
  brush(c, rimShape, wash(c, X, Y, X, Y + rim * 0.38, '#febf17', '#dd3802', '#65101c'), '#ff8014', 1);

  oval(c, X, Y - 3, rim, rim * 0.21, '#ffb016');
  oval(c, X - rim * 0.04, Y - 4, rim * 0.92, rim * 0.15, '#feff9d');
  for (let i = 0; i < 86; i++) {
    const p = r() * 1.89 - 0.945;
    const z = (0.46 + r()) * rim * 0.014;
    oval(
      c,
      X + rim * p,
      Y - 2 + rim * (1 - p * p) * 0.29 * (r() - 0.26),
      z * (1 + 2 * r()),
      z * 0.74,
      i % 3 ? '#fffda4' : '#f79b13',
    );
  }
  return mouths;
}
function sea(c, r, w, h, base, x, S, mouths, low) {
  const D = h - base;
  c.fillStyle = wash(c, 0, base, 0, h, '#501627', '#261020', '#120e17', '#100c12', '#100c12');
  c.fillRect(0, base, w, D);
  mouths.push({ x, width: 10 });
  for (let i = 0; i < (low ? 124 : 245); i++) {
    const u = r(),
      z = 2 + u * u * 23;
    oval(c, r() * w, base + r() * D * 0.49, z, 0.33 + r() * 0.69, i % 2 ? '#be5e562c' : '#0b09199e', 0.005);
  }
  for (const m of mouths) {
    const len = 0.15 + r() * 0.34;
    const cx = m.x;
    for (let i = 0; i < (low ? 39 : 64); i++) {
      const t = r();
      const y = base + (t * t * 0.9 + 0.01) * D * len;
      const x = cx + (r() - 0.5) * (1.4 + t * 2.5) * m.width;
      const size = (0.4 + r() * 0.93) * (1 + t * 1.8);
      c.globalAlpha = 1 - t * t;
      oval(
        c,
        x,
        y,
        size * m.width,
        0.47 + size * 0.5,
        ['#d5360e', '#ffbf2d', '#ff6c0b', '#ffe671', '#fc340c'][i % 5],
      );
    }
    c.globalAlpha = 1;
    halo(c, cx, base, S * 0.046 * (0.6 + r()), '#fffbb5', '#ff6007a9', '#f6230000');
  }
}
function shore(c, r, w, h, S, base) {
  // Platy layers break into a foreground beach of clinker and scree.
  for (let i = 0; i < 160; i++) {
    const u = r() > 0.5 ? 1 : -1;
    const q = r();
    const x = (0.5 + u * (0.5 - 0.4 * q)) * w;
    const y = base + S * (0.106 + q * 0.09 + r() * 0.19);
    const size = S * (0.02 + r() * 0.07);
    if (y - size > h) continue;
    const p = new Path2D();
    for (let j = 0; j < 8; j++) {
      const a = j * PI * 0.25;
      const k = size * (0.61 + r() * 0.39);
      p.lineTo(x + k * cos(a), y + k * 0.71 * sin(a));
    }
    p.closePath();
    brush(
      c,
      p,
      wash(c, x, y - size * 0.65, x + u * size * 0.45, y, '#982d23', '#341823', '#120d16', '#0b0b13'),
    );
  }
  c.fillStyle = wash(c, 0, h * 0.76, 0, h * 0.965, '#0c0b1200', '#100c12bc', '#100c12');
  c.fillRect(0, h * 0.76, w, h * 0.24 + 2);
}
export function island(s, apex, seaLevel) {
  const { W, H } = s;
  const X = W * 0.52,
    S = min(H * 0.75, W * 0.87),
    Y = apex;
  const density = min(s.low ? 1 : 1.5, Math.sqrt((s.low ? 485000 : 1370000) / (W * H)));
  const tile = paper(
    W,
    H,
    (c) => {
      const r = random(9942);
      sky(c, r, W, H, X, Y, S, seaLevel);
      const glow = cone(c, r, W, H, X, Y, seaLevel, S);
      sea(c, r, W, H, seaLevel, X, S, glow, s.low);
      shore(c, r, W, H, S, seaLevel);
      const T = seaLevel - Y;
      c.fillStyle = wash(
        c,
        0,
        Y - T * 0.22,
        0,
        seaLevel,
        '#1d101500',
        '#60161a00',
        '#ff491576',
        '#ff3c2d56',
        '#46141a00',
      );
      c.fillRect(0, Y - T * 0.22, W, T * 1.22);
      const specks = s.low ? 620 : 1840;
      c.fillStyle = '#25091524';
      for (let i = 0; i < specks; i++) {
        if (i === specks * 0.75) c.fillStyle = '#ffc27a28';
        const x = r() * W,
          y = r() * H;
        const z = 0.71 + r() * 1.35;
        c.fillRect(x, y, z, z);
      }
    },
    density,
  );
  return { tile, X, Y, S, seaLevel };
}
