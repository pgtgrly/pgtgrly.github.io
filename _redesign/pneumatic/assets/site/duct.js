/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A carrier runs at a speed in pixels per second. A run is a sequence
// of straights and quarter-circle elbows, measured along the centre line.
import { min, max, hypot, atan2, PI, cos, sin } from './paintbox.js';

const HALF = PI * 0.5;
function heading(a, b) {
  const x = b[0] - a[0],
    y = b[1] - a[1];
  const length = hypot(x, y);
  return { x: x / length, y: y / length, length };
}
function corner(a, b, d, limit) {
  const e = heading(a, b),
    f = heading(b, d);
  const sign = e.x * f.y - e.y * f.x;
  const r = min(b[2] ?? limit, 0.5 * e.length, 0.5 * f.length);
  const x = b[0] - r * e.x,
    y = b[1] - r * e.y;
  const cx = x + r * f.x,
    cy = y + r * f.y;
  return {
    x,
    y,
    r,
    sign,
    cx,
    cy,
    phi: atan2(y - cy, x - cx),
    len: r * HALF,
    endX: b[0] + r * f.x,
    endY: b[1] + r * f.y,
  };
}

function point(segment, d, out) {
  if (segment.r) {
    const a = segment.phi + (segment.sign * d) / segment.r;
    out.x = segment.cx + cos(a) * segment.r;
    out.y = segment.cy + sin(a) * segment.r;
    out.a = a + segment.sign * HALF;
  } else {
    out.x = segment.x + segment.dx * d;
    out.y = segment.y + segment.dy * d;
    out.a = segment.phi;
  }
  return out;
}

export class Duct {
  constructor(way, diameter = 52, r = 100) {
    this.d = diameter;
    this.segments = [];
    this.length = 0;
    let [x, y] = way[0];
    for (let i = 1; i < way.length; i++) {
      const elbow = i + 1 === way.length ? null : corner(way[i - 1], way[i], way[i + 1], r);
      const X = elbow ? elbow.x : way[i][0],
        Y = elbow ? elbow.y : way[i][1];
      const dx = X - x,
        dy = Y - y,
        len = hypot(dx, dy);
      if (len > 0.001) {
        this.segments.push({ from: this.length, x, y, len, dx: dx / len, dy: dy / len, phi: atan2(dy, dx) });
        this.length += len;
      }
      if (elbow) {
        this.segments.push({ ...elbow, from: this.length });
        this.length += elbow.len;
        x = elbow.endX;
        y = elbow.endY;
      }
    }
  }

  at(distance, out = {}) {
    const d = max(0, min(this.length, distance));
    for (const seg of this.segments) if (d <= seg.from + seg.len) return point(seg, d - seg.from, out);
    const last = this.segments.at(-1);
    return point(last, last.len, out);
  }

  // The silvering on the inside of a bend has a shorter radius than
  // the tube itself. Offsets keep the same thickness through the turn.
  path(offset = 0, start = 0, end = this.length) {
    const path = new Path2D();
    const p = this.at(start);
    path.moveTo(p.x - sin(p.a) * offset, p.y + cos(p.a) * offset);
    for (const seg of this.segments) {
      const from = max(0, start - seg.from),
        to = min(seg.len, end - seg.from);
      if (to <= from) continue;
      if (seg.r) {
        const m = seg.sign / seg.r;
        path.arc(
          seg.cx,
          seg.cy,
          seg.r - offset * seg.sign,
          seg.phi + from * m,
          seg.phi + to * m,
          seg.sign < 0,
        );
      } else {
        point(seg, to, p);
        path.lineTo(p.x - seg.dy * offset, p.y + seg.dx * offset);
      }
    }
    return path;
  }
}
