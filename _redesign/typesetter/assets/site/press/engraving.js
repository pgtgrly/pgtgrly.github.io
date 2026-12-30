/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pictures on the sheets are wood engravings: nothing but lines, thin in the light and fat in the shade. Each is worked out once as
// outlines, and then only filled: a list of [ink, path], with the page's three inks as 0, 1 and 2. The third is printed after the others.
//
//   medal(box, app)     the outline that an app brings along, on a struck plate      studio
//   talk(box)           a microphone, and what comes out of it                       talks
//   pot(box)            a pot of red that has been knocked over, and a quill         posts
//   border(x, y, w, h)  a strip of small ornaments, as printers buy them by the yard
import { outline } from '../marks.js';
import { random } from '../paintbox.js';
import { TAU, clamp, mix, smooth } from './ease.js';

// a line as wide as it has to be at each of its points: [x, y, half its width]
function ribbon(path, points) {
  let run = [];
  const close = () => {
    if (run.length > 1) {
      const side = (s) =>
        run.map(([x, y, w], i) => {
          const [a, b] = [run[Math.max(0, i - 1)], run[Math.min(run.length - 1, i + 1)]],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          return [x - ((b[1] - a[1]) / l) * w * s, y + ((b[0] - a[0]) / l) * w * s];
        });
      const all = [...side(1), ...side(-1).reverse()];
      all.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
      path.closePath();
    }
    run = [];
  };
  for (const p of points) {
    if (p[2] < 0.16) close();
    else run.push(p);
  }
  close();
}
// straight lines over a piece of the sheet. `tone(x, y)` says how dark it is there: 0 to 1
function hatch(path, { x, y, w, h, gap = 4, turn = 0, bow = 0, step = 5 }, tone) {
  const [cx, cy, r] = [x + w / 2, y + h / 2, Math.hypot(w, h) / 2],
    [c, s] = [Math.cos(turn), Math.sin(turn)];
  for (let d = -r; d <= r; d += gap) {
    const points = [];
    for (let t = -r; t <= r; t += step) {
      const v = d + bow * Math.cos((t / r) * 1.4),
        [px, py] = [cx + t * c - v * s, cy + t * s + v * c];
      const inside = px >= x && px <= x + w && py >= y && py <= y + h;
      points.push([px, py, inside ? tone(px, py) * gap * 0.5 : 0]);
    }
    ribbon(path, points);
  }
}
// lines that go round a point, from one radius to another
function rings(path, { cx, cy, from, to, gap = 4, a0 = 0, a1 = TAU }, tone) {
  for (let r = from; r <= to; r += gap) {
    const many = Math.max(16, Math.round((r * (a1 - a0)) / 6)),
      points = [];
    for (let i = 0; i <= many; i++) {
      const a = mix(a0, a1, i / many),
        [px, py] = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      points.push([px, py, tone(px, py, a, r) * gap * 0.5]);
    }
    ribbon(path, points);
  }
}
const disc = (path, x, y, r, tall = r) => {
  path.moveTo(x + r, y);
  path.ellipse(x, y, r, tall, 0, 0, TAU);
};
const drawn = (f) => {
  const p = new Path2D();
  f(p);
  return p;
};
const LIT = -2.5; // where light comes from on all of them: up on the left

export function medal({ x, y, w, h }, app) {
  const [cx, cy, R] = [x + w / 2, y + h * 0.47, Math.min(w * 0.5, h * 0.47)],
    k = (R * 1.08) / 100,
    place = (dx, dy, size = 1) =>
      new DOMMatrix([k * size, 0, 0, k * size, cx - 50 * k * size + dx, cy - 50 * k * size + dy]);
  const shape = new Path2D(outline(app)),
    mark = new Path2D(),
    red = new Path2D();
  mark.addPath(shape, place(0, 0));
  red.addPath(shape, place(R * 0.045, R * 0.045));
  const plate = drawn((p) => {
    // a dish: dark where it falls away from the light, and dark on the other side where it comes up again
    rings(
      p,
      { cx, cy, from: R * 0.6, to: R * 0.9, gap: Math.max(3.6, R * 0.027) },
      (_, __, a) => 0.2 + 0.56 * (0.5 - 0.5 * Math.cos(a - LIT)) ** 1.3,
    );
    rings(
      p,
      { cx, cy, from: R * 0.95, to: R, gap: Math.max(3, R * 0.02) },
      (_, __, a) => 0.3 + 0.62 * (0.5 + 0.5 * Math.cos(a - LIT)),
    );
    const beads = 72;
    for (let i = 0; i < beads; i++)
      disc(
        p,
        cx + Math.cos((i / beads) * TAU) * R * 0.925,
        cy + Math.sin((i / beads) * TAU) * R * 0.925,
        R * 0.0135,
      );
  });
  const body = drawn((p) =>
    hatch(
      p,
      {
        x: cx - R * 0.6,
        y: cy - R * 0.6,
        w: R * 1.2,
        h: R * 1.2,
        gap: Math.max(3.4, R * 0.03),
        turn: -0.5,
        bow: R * 0.16,
      },
      (px, py) => clamp(0.34 + 0.42 * ((px - cx) / R + (py - cy) / R)),
    ),
  );
  return [
    [0, plate],
    [2, red, null, 'evenodd'],
    [0, body, mark],
    [0, mark, null, 'line', Math.max(1.6, R * 0.017)],
  ];
}

// where its middle is
export const speaker = ({ x, y, w, h }) => ({
  x: x + w * 0.56,
  y: y + h * 0.33,
  r: Math.min(h * 0.17, w * 0.13),
});
export function talk({ x, y, w, h }) {
  const { x: cx, y: cy, r } = speaker({ x, y, w, h }),
    floor = y + h - 14;
  const sound = drawn((p) =>
    rings(
      p,
      { cx, cy, from: r * 1.75, to: Math.max(w * 0.62, h * 0.7), gap: Math.max(4.4, r * 0.105) },
      (px, py, a, l) => {
        if (py > floor - 6 || py < y || px < x || px > x + w) return 0;
        const wave = 0.5 + 0.5 * Math.sin((l / r) * 3.1),
          side = smooth((Math.abs(Math.cos(a)) - 0.2) / 0.5),
          out =
            clamp(1.25 - l / (r * 7)) *
            smooth(Math.min(px - x, x + w - px) / 26) *
            smooth((floor - py) / 30) *
            smooth((py - y) / 44);
        return (0.1 + 0.72 * wave) * side * out;
      },
    ),
  );
  const ring = drawn((p) =>
    rings(p, { cx, cy, from: r * 1.02, to: r * 1.34, gap: Math.max(2.6, r * 0.052) }, (_, __, a, l) =>
      clamp(0.52 - 0.4 * Math.cos(a - LIT) * (l > r * 1.18 ? 1 : -0.8)),
    ),
  );
  const head = drawn((p) => {
    hatch(
      p,
      { x: cx - r, y: cy - r, w: r * 2, h: r * 2, gap: Math.max(3, r * 0.075), turn: Math.PI / 4, step: 4 },
      (px, py) => {
        const l = Math.hypot(px - cx, py - cy) / (r * 0.66);
        return l < 1 ? clamp(0.26 + 0.6 * l * l + 0.22 * ((px - cx) / r)) : 0;
      },
    );
    rings(p, { cx, cy, from: r * 0.62, to: r * 0.72, gap: r * 0.05 }, () => 0.86);
  });
  const rest = drawn((p) => {
    // the springs that it hangs in
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + (i * TAU) / 4,
        points = [];
      for (let t = 0; t <= 12; t++) {
        const l = mix(0.72, 1.04, t / 12) * r,
          s = (t % 2 ? 1 : -1) * r * 0.055 * (t > 0 && t < 12 ? 1 : 0);
        points.push([
          cx + Math.cos(a) * l - Math.sin(a) * s,
          cy + Math.sin(a) * l + Math.cos(a) * s,
          r * 0.017,
        ]);
      }
      ribbon(p, points);
    }
    // the pole is a column: dark, light, dark
    const [top, wide] = [cy + r * 1.32, r * 0.2];
    hatch(
      p,
      {
        x: cx - wide / 2,
        y: top,
        w: wide,
        h: floor - top - r * 0.2,
        gap: Math.max(2.4, wide / 6),
        turn: Math.PI / 2,
        step: 8,
      },
      (px) => clamp(0.45 + 1.1 * Math.abs((px - cx) / wide + 0.16)),
    );
    hatch(
      p,
      { x: cx - r * 0.3, y: top - r * 0.06, w: r * 0.6, h: r * 0.18, gap: 3, turn: 0, step: 5 },
      (px) => clamp(0.4 + ((px - cx) / r) * 1.4),
    );
    hatch(
      p,
      { x: cx - r * 1.1, y: floor - r * 0.36, w: r * 2.2, h: r * 0.36, gap: 3, turn: 0, step: 4 },
      (px, py) => {
        const q = (px - cx) / (r * 1.1),
          up = (floor - py) / (r * 0.36);
        return q * q + up * up < 1 ? clamp(0.42 + q * 0.6) : 0;
      },
    );
  });
  return [
    [0, sound],
    [2, drawn((p) => disc(p, cx, cy, r * 0.66))],
    [1, ring],
    [1, head],
    [1, rest],
  ];
}

export function pot({ x, y, w, h }) {
  const size = Math.min(h * 0.42, w * 0.2),
    [px, floor] = [x + size * 0.95, y + h - 14];
  const r = random(18);
  // it lies on its side, and its mouth points to the right
  const glass = drawn((p) => {
    p.moveTo(px - size * 0.72, floor - size * 0.1);
    p.quadraticCurveTo(px - size * 0.8, floor - size * 0.02, px - size * 0.66, floor - 1);
    p.lineTo(px + size * 0.26, floor - 1);
    p.quadraticCurveTo(px + size * 0.42, floor - size * 0.02, px + size * 0.46, floor - size * 0.24);
    p.lineTo(px + size * 0.78, floor - size * 0.28);
    p.lineTo(px + size * 0.8, floor - size * 0.72);
    p.lineTo(px + size * 0.46, floor - size * 0.7);
    p.quadraticCurveTo(px + size * 0.42, floor - size * 0.96, px + size * 0.24, floor - size);
    p.lineTo(px - size * 0.62, floor - size * 0.98);
    p.quadraticCurveTo(px - size * 0.8, floor - size * 0.94, px - size * 0.76, floor - size * 0.8);
    p.closePath();
  });
  const lines = drawn((p) =>
    hatch(
      p,
      {
        x: px - size * 0.9,
        y: floor - size * 1.05,
        w: size * 1.8,
        h: size * 1.05,
        gap: Math.max(3, size * 0.05),
        turn: 0.03,
        bow: size * 0.05,
        step: 5,
      },
      (qx, qy) => {
        const up = (floor - qy) / size,
          shine = Math.exp(-(((up - 0.74) * 9) ** 2)) + 0.6 * Math.exp(-(((up - 0.2) * 14) ** 2));
        const rim = qx > px + size * 0.66 ? 0.3 : 0;
        return clamp(0.86 - 0.8 * shine - 0.25 * clamp((px - qx) / size) + rim * 0.4);
      },
    ),
  );
  // what has run out
  const red = drawn((p) => {
    const [mx, my] = [px + size * 0.8, floor - size * 0.34];
    p.moveTo(mx, my - size * 0.16);
    p.bezierCurveTo(
      mx + size * 0.3,
      my - size * 0.06,
      mx + size * 0.2,
      floor - size * 0.22,
      mx + size * 0.72,
      floor - size * 0.2,
    );
    p.bezierCurveTo(
      mx + size * 1.3,
      floor - size * 0.18,
      mx + size * 1.5,
      floor - size * 0.05,
      mx + size * 1.36,
      floor + 2,
    );
    p.bezierCurveTo(mx + size * 1.1, floor + 9, mx + size * 0.1, floor + 7, mx - size * 0.12, floor + 1);
    p.bezierCurveTo(
      mx - size * 0.1,
      floor - size * 0.2,
      mx - size * 0.02,
      my,
      mx - size * 0.02,
      my - size * 0.1,
    );
    p.closePath();
    for (let i = 0; i < 16; i++) {
      const a = -0.15 - r() * 1.2,
        l = size * (0.5 + r() * 1.5),
        q = size * (0.018 + 0.05 * r() * (1.6 - l / size / 1.4));
      disc(
        p,
        mx + size * 0.35 + Math.cos(a) * l,
        floor - size * 0.12 + Math.sin(a) * l * 0.75,
        Math.max(1.2, q),
      );
    }
  });
  // the quill lies across the sheet: a bent shaft, and barbs that are thicker on the side away from the light
  const quill = drawn((p) => {
    const long = Math.min(w * 0.66, h * 1.3),
      [ax, ay] = [x + w * 0.96, y + h * 0.05],
      at = (t) => [
        ax - long * 0.92 * t - Math.sin(t * 2.4) * long * 0.05,
        ay + long * 0.3 * t + Math.sin(t * Math.PI) * long * 0.085,
      ];
    const shaft = [];
    for (let i = 0; i <= 30; i++) shaft.push([...at(i / 30), mix(0.7, 2.1, i / 30) * (i > 28 ? 0.5 : 1)]);
    ribbon(p, shaft);
    const many = Math.round(long / 3.6);
    for (let i = 0; i < many; i++) {
      const t = (i / many) * 0.74,
        [sx, sy] = at(t),
        full = Math.sin(clamp(t / 0.74 + 0.08) * Math.PI) ** 0.55;
      if (i % 37 > 34) continue;
      for (const side of [-1, 1]) {
        const l = long * (side > 0 ? 0.115 : 0.085) * full * (0.9 + 0.1 * Math.sin(i * 1.7)),
          points = [];
        for (let q = 0; q <= 5; q++) {
          const u = q / 5;
          points.push([
            sx + l * (0.75 * u + 0.12 * u * u),
            sy + side * l * (u - 0.22 * u * u),
            (side > 0 ? 1.15 : 0.62) * (1 - 0.62 * u),
          ]);
        }
        ribbon(p, points);
      }
    }
  });
  return [
    [1, quill],
    [2, red],
    [1, lines, glass],
    [1, glass, null, 'line', 2.2],
  ];
}

export function border(x, y, w, h) {
  const many = Math.max(6, Math.round(w / (h * 1.9))) | 1,
    step = w / many;
  return [
    drawn((p) => {
      for (let i = 0; i < many; i++) {
        const cx = x + (i + 0.5) * step,
          cy = y + h / 2;
        if (i % 2) {
          p.moveTo(cx - h * 0.62, cy);
          for (const [dx, dy] of [
            [0, -h * 0.42],
            [h * 0.62, 0],
            [0, h * 0.42],
          ])
            p.lineTo(cx + dx, cy + dy);
          p.closePath();
        } else
          for (let k = 0; k < 4; k++) {
            const a = (k * TAU) / 4,
              [ex, ey] = [cx + Math.cos(a) * h * 0.72, cy + Math.sin(a) * h * 0.5];
            p.moveTo(cx, cy);
            p.quadraticCurveTo(cx + Math.cos(a - 0.7) * h * 0.52, cy + Math.sin(a - 0.7) * h * 0.42, ex, ey);
            p.quadraticCurveTo(cx + Math.cos(a + 0.7) * h * 0.52, cy + Math.sin(a + 0.7) * h * 0.42, cx, cy);
            p.closePath();
          }
      }
    }),
  ];
}
