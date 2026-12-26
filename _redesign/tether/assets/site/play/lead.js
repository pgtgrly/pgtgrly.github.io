/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lead: a rope that is tracked exactly. It is a list of the corners it bends round, between one collar and one hand.
// When an end moves, the straight piece next to it sweeps a triangle; every corner inside becomes a new bend. A bend that has straightened out is dropped.
// So it cannot slip through a post, and running round one really does wind it on.
import { unit } from './shapes.js';

const cross = (ax, ay, bx, by) => ax * by - ay * bx;
const MOST = 80; // bends

export class Lead {
  constructor(shapes, a, b) {
    this.shapes = shapes;
    this.a = [...a];
    this.b = [...b];
    this.bends = []; // from a to b: { at, side, grip }
  }

  /** Both ends jump to new places and the lead forgets what it was wound round. */
  reset(a, b) {
    this.a = [...a];
    this.b = [...b];
    this.bends.length = 0;
  }

  move(a, b) {
    this.#end(a, true);
    this.#end(b, false);
    this.#straighten();
  }

  points() {
    return [this.a, ...this.bends.map((k) => k.at), this.b];
  }

  length() {
    const p = this.points();
    let l = 0;
    for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    return l;
  }

  /** Which way each end is pulled. */
  pulls() {
    const next = this.bends[0]?.at ?? this.b;
    const last = this.bends.at(-1)?.at ?? this.a;
    return {
      a: unit(next[0] - this.a[0], next[1] - this.a[1]),
      b: unit(last[0] - this.b[0], last[1] - this.b[1]),
    };
  }

  /** How many times harder one side can pull than the other before the lead slips over what it bends round. */
  hold() {
    const p = this.points();
    let sum = 0;
    for (let i = 1; i < p.length - 1; i++) {
      const u = [p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]];
      const v = [p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]];
      sum += this.bends[i - 1].grip * Math.abs(Math.atan2(cross(...u, ...v), u[0] * v[0] + u[1] * v[1]));
    }
    return Math.exp(sum);
  }

  /** How far round it is wound, in turns. */
  turns() {
    const p = this.points();
    let sum = 0;
    for (let i = 1; i < p.length - 1; i++) {
      const u = [p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]];
      const v = [p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]];
      sum += Math.atan2(cross(...u, ...v), u[0] * v[0] + u[1] * v[1]);
    }
    return sum / Math.PI / 2;
  }

  #end(to, first) {
    let from = first ? this.a : this.b;
    for (let guard = 0; guard < 24 && this.bends.length < MOST; guard++) {
      const pivot = first ? (this.bends[0]?.at ?? this.b) : (this.bends.at(-1)?.at ?? this.a);
      const hit = this.#first(pivot, from, to);
      if (!hit) break;
      const c = hit.corner;
      const bend = { at: c.at, grip: c.grip, side: 0 };
      // the path runs a … bend … pivot (or pivot … bend … b); which way it turns at the bend is remembered
      const u = first ? [c.at[0] - to[0], c.at[1] - to[1]] : [c.at[0] - pivot[0], c.at[1] - pivot[1]];
      const v = first ? [pivot[0] - c.at[0], pivot[1] - c.at[1]] : [to[0] - c.at[0], to[1] - c.at[1]];
      bend.side = Math.sign(cross(...u, ...v)) || 1;
      if (first) this.bends.unshift(bend);
      else this.bends.push(bend);
      from = [from[0] + (to[0] - from[0]) * hit.k, from[1] + (to[1] - from[1]) * hit.k];
    }
    if (first) this.a = [...to];
    else this.b = [...to];
  }

  /** The first corner the straight piece pivot–end runs into while its end goes from one place to another. */
  #first(pivot, from, to) {
    const area = cross(from[0] - pivot[0], from[1] - pivot[1], to[0] - pivot[0], to[1] - pivot[1]);
    if (Math.abs(area) < 1e-12) return null;
    const s = Math.sign(area);
    let best = null;
    for (const c of this.shapes.cornersIn(
      Math.min(pivot[0], from[0], to[0]),
      Math.min(pivot[1], from[1], to[1]),
      Math.max(pivot[0], from[0], to[0]),
      Math.max(pivot[1], from[1], to[1]),
    )) {
      const [x, y] = c.at;
      if (Math.abs(x - pivot[0]) + Math.abs(y - pivot[1]) < 1e-9) continue;
      const p = s * cross(from[0] - pivot[0], from[1] - pivot[1], x - pivot[0], y - pivot[1]);
      const q = s * cross(x - pivot[0], y - pivot[1], to[0] - pivot[0], to[1] - pivot[1]);
      const r = s * cross(to[0] - from[0], to[1] - from[1], x - from[0], y - from[1]);
      if (p <= 1e-12 || q < 0 || r < 0) continue;
      const k = p / (p + q); // near enough the share of the way at which it is met
      const far = Math.hypot(x - pivot[0], y - pivot[1]);
      if (!best || k < best.k - 1e-9 || (Math.abs(k - best.k) <= 1e-9 && far < best.far))
        best = { corner: c, k, far };
    }
    return best;
  }

  #straighten() {
    for (let i = 0; i < this.bends.length; i++) {
      const p = this.bends[i - 1]?.at ?? this.a;
      const n = this.bends[i + 1]?.at ?? this.b;
      const c = this.bends[i];
      const turn = cross(c.at[0] - p[0], c.at[1] - p[1], n[0] - c.at[0], n[1] - c.at[1]) * c.side;
      if (turn > 0) continue;
      this.bends.splice(i, 1);
      this.#between(i, p, c.at, n);
      i = Math.max(-1, i - 2);
    }
  }

  /** A bend is gone, and the piece p–n swings straight: whatever lies in between catches it. */
  #between(i, p, was, n) {
    const hit = this.#first(p, was, n);
    if (!hit) return;
    const c = hit.corner;
    if (Math.abs(c.at[0] - was[0]) + Math.abs(c.at[1] - was[1]) < 1e-9) return;
    const side = Math.sign(cross(c.at[0] - p[0], c.at[1] - p[1], n[0] - c.at[0], n[1] - c.at[1])) || 1;
    this.bends.splice(i, 0, { at: c.at, grip: c.grip, side });
  }
}
