/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the two are painted: every part a fat shape or a fat line, with a fade inside, a dark outline, some shade and a shine.
// Everything is in units of a hundredth of the robot's height, feet at 0, y down.
import { TAU, clamp, rng } from '../spray/gl.js';

export const INK = '#121016';
const RIM = '#fff8e6';
const LINE = 1.5; // half an outline
const HALO = 1.6; // what shows of the light rim outside it
const BLOCK = [3, 3.2]; // the dark block behind, as behind the letters

/* ---- shapes ---- */
// a closed shape through points, its corners rounded by so much
export const soft = (points, r = 5) => {
  const p = new Path2D(),
    n = points.length;
  points.forEach((b, i) => {
    const a = points[(i - 1 + n) % n],
      c = points[(i + 1) % n],
      k = Math.min(
        r,
        Math.hypot(a[0] - b[0], a[1] - b[1]) / 2.05,
        Math.hypot(c[0] - b[0], c[1] - b[1]) / 2.05,
      ),
      to = (q) => {
        const l = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1;
        return [b[0] + ((q[0] - b[0]) / l) * k, b[1] + ((q[1] - b[1]) / l) * k];
      };
    const u = to(a),
      v = to(c);
    i ? p.lineTo(...u) : p.moveTo(...u);
    p.quadraticCurveTo(b[0], b[1], ...v);
  });
  p.closePath();
  return p;
};
export const oval = (x, y, a, b = a, t = 0) => {
  const p = new Path2D();
  p.ellipse(x, y, a, b, t, 0, TAU);
  return p;
};
export const curve = (from, by, to) => {
  const p = new Path2D();
  p.moveTo(...from);
  by.length === 2 && Array.isArray(by[0])
    ? p.bezierCurveTo(...by[0], ...by[1], ...to)
    : p.quadraticCurveTo(...by, ...to);
  return p;
};

/* ---- the painter ---- */
export class Painter {
  constructor(x, { full = 1, lines = 1, face = 1, top = -122, low = 8, way = 1 } = {}) {
    Object.assign(this, { x, full, lines, face, top, low, way, list: [], home: x.getTransform() });
  }
  // where a part is: on the canvas, and in the figure's own units
  where() {
    const m = this.x.getTransform(),
      k = this.home.inverse().multiply(m);
    return { m, at: [k.a, k.b, k.c, k.d, k.e, k.f] };
  }
  // a shape: its fade is a list of colours from top to bottom, between y0 and y1
  shape(d, fade, [y0, y1], more = {}) {
    this.list.push({ d, fade, y0, y1, ...this.where(), ...more });
  }
  // a fat line
  tube(d, wide, fade, [y0, y1], more = {}) {
    this.list.push({ d, wide, fade, y0, y1, ...this.where(), ...more });
  }
  // anything that goes on top with no outline of its own, once the part before it is there
  touch(f, more = {}) {
    this.list.push({ f, ...this.where(), ...more });
  }
  paint() {
    const { x, list, full, lines, top, low, home, way } = this,
      level = (k) => low + (top - low) * k; // how far up it has been painted by now
    x.lineJoin = x.lineCap = 'round';
    const to = (k) => {
      x.beginPath();
      x.rect(-140, level(k), 280, low - level(k) + 40);
      x.clip();
    };
    const all = (grow, dx, dy) => {
      for (const p of list) {
        if (p.f) continue;
        x.setTransform(home);
        x.translate(dx * way, dy);
        x.transform(...p.at);
        x.lineWidth = (p.wide || 0) + grow * 2;
        x.stroke(p.d);
        if (!p.wide) x.fill(p.d);
      }
    };
    // the light rim, then the block, under everything
    if (full > 0) {
      x.save();
      to(Math.min(lines, full));
      x.strokeStyle = x.fillStyle = RIM;
      for (const k of [0, 0.5, 1]) all(LINE + HALO, BLOCK[0] * k, BLOCK[1] * k);
      x.strokeStyle = x.fillStyle = '#5a1230';
      for (const k of [1, 0.66, 0.33]) all(LINE, BLOCK[0] * k, BLOCK[1] * k);
      x.restore();
    }
    if (lines <= 0) return this.wake(home);
    x.save();
    to(lines);
    for (const p of list) {
      x.setTransform(p.m);
      if (p.f) {
        if (full > 0.5) {
          x.save();
          p.f(x);
          x.restore();
        }
        continue;
      }
      // what is behind it goes, so a figure that isn't filled in yet still has no lines through it
      x.globalCompositeOperation = 'destination-out';
      x.lineWidth = p.wide || 0.1;
      p.wide ? x.stroke(p.d) : x.fill(p.d);
      x.globalCompositeOperation = 'source-over';
      x.strokeStyle = x.fillStyle = INK;
      if (p.wide) {
        x.lineWidth = p.wide + LINE * 2;
        x.stroke(p.d);
        if (full < 1) {
          x.globalCompositeOperation = 'destination-out';
          x.lineWidth = p.wide;
          x.stroke(p.d);
          x.globalCompositeOperation = 'source-over';
        }
      } else if (!p.bare) {
        x.lineWidth = LINE * 2 * (p.thin || 1);
        x.stroke(p.d);
      }
      if (full > 0) this.fill(p, home, level(full));
    }
    x.restore();
    x.setTransform(home);
  }
  // nothing of him yet but his face, opening in the fresh paint
  wake(home) {
    const { x, face } = this;
    if (face <= 0) return;
    for (const p of this.list) {
      if (!p.first) continue;
      x.save();
      x.setTransform(p.m);
      x.translate(0, p.first);
      x.scale(1, face);
      x.translate(0, -p.first);
      if (p.f) p.f(x);
      else {
        x.fillStyle = p.fade[1];
        x.fill(p.d);
      }
      x.restore();
    }
    x.setTransform(home);
  }
  fill(p, home, edge) {
    const { x, full, way } = this;
    x.save();
    if (full < 1) {
      x.setTransform(home);
      x.beginPath();
      x.rect(-140, edge, 280, 300);
      x.clip();
      x.setTransform(p.m);
    }
    const g = x.createLinearGradient(p.lean ?? 0, p.y0, 0, p.y1);
    p.fade.forEach((c, i) => g.addColorStop(p.fade.length > 1 ? i / (p.fade.length - 1) : 0, c));
    if (p.wide) {
      x.strokeStyle = g;
      x.lineWidth = p.wide;
      x.stroke(p.d);
      if (p.shine !== 0) {
        x.translate(-p.wide * 0.16 * way, -p.wide * 0.16);
        x.strokeStyle = 'rgba(255,255,255,.34)';
        x.lineWidth = p.wide * 0.2;
        x.stroke(p.d);
      }
      x.restore();
      return;
    }
    x.fillStyle = g;
    x.fill(p.d);
    x.clip(p.d);
    if (p.shade !== 0) {
      // the far side lies in its own shade: the shape again, moved up and to the left, is what stays light
      const s = p.shade || 3.4,
        o = new Path2D();
      o.rect(-200, -300, 400, 600);
      o.addPath(p.d, new DOMMatrix().translate(-s * way, -s * 0.9));
      x.fillStyle = 'rgba(52,8,40,.26)';
      x.fill(o, 'evenodd');
    }
    if (p.specks) {
      const o = rng(p.specks);
      for (let i = 0; i < 16; i++) {
        const u = (o() - 0.5) * 56,
          v = p.y1 - o() ** 1.6 * (p.y1 - p.y0) * 0.6,
          r = 0.5 + o() ** 3 * 2.6;
        x.fillStyle = `rgba(255,255,255,${0.14 + o() * 0.24})`;
        x.fill(oval(u, v, r));
      }
    }
    if (p.shine) {
      x.strokeStyle = '#fffdf2';
      x.lineWidth = p.shine;
      x.translate((p.shine * 1.15 + LINE) * way, p.shine * 1.15 + LINE);
      x.setLineDash(p.dash || [16, 7, 3, 400]);
      x.lineDashOffset = -(p.from || 0);
      x.stroke(p.d);
    }
    x.restore();
  }
}

/* ---- faces, on dark glass ---- */
const GLOW = '#c9ffd9';
export function eyes(x, [cx, cy], gap, size, { how = 'open', look = [0, 0] } = {}) {
  x.fillStyle = x.strokeStyle = GLOW;
  x.lineCap = x.lineJoin = 'round';
  x.shadowColor = '#58ffa0';
  x.shadowBlur = size * 5;
  const X = cx + look[0] * size * 0.7,
    Y = cy + look[1] * size * 0.6;
  for (const s of [-1, 1]) {
    const u = X + s * gap;
    x.beginPath();
    x.lineWidth = size * 0.5;
    if (how === 'happy') {
      x.arc(u, Y + size * 0.35, size * 0.72, Math.PI * 1.05, Math.PI * 1.95);
      x.stroke();
    } else if (how === 'shut') {
      x.moveTo(u - size * 0.7, Y);
      x.lineTo(u + size * 0.7, Y);
      x.stroke();
    } else if (how === 'tight') {
      x.moveTo(u - s * size * 0.6, Y - size * 0.55);
      x.lineTo(u + s * size * 0.45, Y);
      x.lineTo(u - s * size * 0.6, Y + size * 0.55);
      x.stroke();
    } else {
      const k = how === 'wide' ? 1.25 : 1;
      x.ellipse(u, Y, size * 0.52 * k, size * 0.82 * k, 0, 0, TAU);
      x.fill();
    }
  }
}

/* ---- colours ---- */
const part = (c, i) => parseInt(c.slice(i, i + 2), 16);
export const blend = (a, b, k) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(clamp(part(a, i) + (part(b, i) - part(a, i)) * k, 0, 255))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
// a coat of paint: light at the top, itself, and deep at the bottom
export const fade = (c) => [blend(c, '#fff3a0', 0.62), c, blend(c, '#3a0a4a', 0.42)];

// a hand or a foot reached by two bones, with the joint pushed out to one side
export const bend = (a, b, l1, l2, side) => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    d = clamp(Math.hypot(dx, dy), 0.1, l1 + l2 - 0.1),
    k = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
    h = Math.sqrt(Math.max(0, l1 * l1 - k * k)),
    u = [dx / (Math.hypot(dx, dy) || 1), dy / (Math.hypot(dx, dy) || 1)],
    end = [a[0] + u[0] * d, a[1] + u[1] * d],
    m = [a[0] + u[0] * k - u[1] * h * side, a[1] + u[1] * k + u[0] * h * side];
  const p = new Path2D();
  p.moveTo(...a);
  p.quadraticCurveTo(m[0] * 1.5 - (a[0] + end[0]) * 0.25, m[1] * 1.5 - (a[1] + end[1]) * 0.25, ...end);
  return { d: p, end };
};
