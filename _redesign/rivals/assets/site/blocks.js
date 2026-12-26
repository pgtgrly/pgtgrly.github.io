/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wooden blocks on the studio's floor. They spell the word of whichever app is being shown, and the bang gives them the longer one.
// An app with nothing to spell has its picture on each of them. All of it comes from the data: no letter is typed here.
import { apps } from './apps.js';
import { game, spelling } from './words.js';
import { draw as picture } from './marks.js';
import { poly } from './props.js';
import { TAU, clamp, mix, stroke } from './ink.js';
import { glyph } from './letters.js';
const PLAIN = 3, // blocks for an app without a word
  CUT = 'PRAVNGCTE'; // the letters that letters.js can cut. The others are set in this world's own typeface

// what the blocks show: { before, after }, each a list of faces. A face is a letter, or an app for its picture
export const faces = (app = apps.app ?? game) => {
  const { before, after } = spelling(app),
    plain = Array(PLAIN).fill(app ?? {});
  return before ? { before: [...before], after: [...after] } : { before: plain, after: plain };
};

// Solid, heavy, and they land where they are told to
export class Blocks {
  constructor(sc, u, y, room) {
    this.sc = sc;
    this.y = y;
    this.of = faces();
    this.u = this.most = u;
    this.room = room;
    this.long = false; // whether the bang has made the word longer
    this.a = [];
    this.fit();
  }
  // a long word gets smaller blocks
  fit() {
    this.u = Math.min(this.most, this.room / (this.of.after.length * 1.07));
  }
  get now() {
    return this.long ? this.of.after : this.of.before;
  }
  lay(long, mid) {
    this.long = long;
    this.a = this.now.map((c, i, { length: n }) => ({
      c,
      x: this.at(i, n, mid),
      y: this.y,
      a: 0,
      sq: 1,
      sv: 0,
      seen: 1,
    }));
  }
  // the two blocks the cats end up on
  get ends() {
    const n = this.a.length,
      i = n > 3 ? 1 : 0;
    return [this.a[i], this.a[n - 1 - i]];
  }
  at(i, n, mid) {
    return mid + (i - (n - 1) / 2) * this.u * 1.07;
  }
  send(b, x, T, up, turns, wait = 0) {
    b.f = { x0: b.x, y0: b.y, x1: x, T, up, turns, t: -wait, a0: b.a };
  }
  drop(c, x, wait, from) {
    const b = {
      c,
      x,
      y: from,
      a: 0,
      sq: 1,
      sv: 0,
      seen: 1,
      f: { x0: x, y0: from, x1: x, T: 0.55, fall: 1, turns: 0, t: -wait, a0: 0 },
    };
    this.a.push(b);
    return b;
  }
  // up they go, and come down as the other word: longer, or without what the last bang added
  bang(mid, high, tall) {
    const was = this.a.length,
      next = this.long ? this.of.before : this.of.after,
      n = next.length,
      W = this.sc.w;
    this.a.forEach((b, i) => {
      if (i < n)
        return this.send(b, this.at(i, n, mid), 1.15 + i * 0.17, high * (0.5 + 0.12 * (i % 2)), i - 1 || 1);
      this.send(b, b.x + W * 0.55, 1, high * 0.5, 2);
      b.f.gone = 1;
    });
    const late = next.slice(was),
      gap = Math.min(0.6, 1.4 / late.length);
    late.forEach((c, k) => {
      const x = this.at(was + k, n, mid),
        t = 2.15 + k * gap,
        b = this.drop(c, x, t, -this.u * 0.5);
      if (!tall) return;
      b.x = W + this.u;
      b.y = this.y;
      this.send(b, x, 0.7, high * 0.5, -1, t - 0.15);
    });
    this.long = !this.long;
  }
  // another app: every block turns over once in the air and has another face when it lands
  turn(mid) {
    const of = faces();
    if (of.before.join() === this.of.before.join() && of.before[0] === this.of.before[0]) return;
    this.of = of;
    this.long = false;
    this.fit();
    const next = of.before,
      n = next.length;
    next.forEach((c, i) => {
      const x = this.at(i, n, mid),
        b = this.a[i] ?? this.drop(c, x, 0, -this.u);
      this.send(b, x, 0.6, this.u * 1.5, i % 2 ? -1 : 1, i * 0.09);
      b.f.face = c;
    });
    this.a.slice(n).forEach((b) => {
      this.send(b, b.x + this.sc.w * 0.55, 0.8, this.u * 3, 2);
      b.f.gone = 1;
    });
  }
  tick(dt) {
    for (const b of this.a) {
      const f = b.f;
      if (f) {
        f.t += dt;
        if (f.t > 0) {
          const k = Math.min(1, f.t / f.T);
          b.x = mix(f.x0, f.x1, k);
          b.y = f.fall ? mix(f.y0, this.y, k * k) : mix(f.y0, this.y, k) - 4 * f.up * k * (1 - k);
          b.a = f.a0 + f.turns * k * TAU;
          if (f.face && k > 0.4) {
            b.c = f.face;
            b.p = null;
          }
          if (k >= 1) {
            b.f = null;
            b.a = 0;
            b.y = this.y;
            b.sv = -5.5;
            this.sc.landed(b, f);
            if (f.gone) b.seen = 0;
          }
        }
      }
      b.sv += (1 - b.sq) * 620 * dt - b.sv * 13 * dt;
      b.sq = clamp(b.sq + b.sv * dt, 0.55, 1.4);
    }
    this.a = this.a.filter((b) => b.seen);
  }
  hit(px, py) {
    return this.a.find(
      (b) => Math.abs(px - b.x) < this.u / 2 && Math.abs(py - b.y + this.u / 2) < this.u / 2,
    );
  }
  draw(q, K, L) {
    const u = this.u,
      d = u * 0.17;
    for (const b of [...this.a].sort((a, c) => c.x - a.x)) {
      q.save();
      q.translate(b.x, b.y);
      q.scale(1 / Math.sqrt(b.sq), b.sq);
      q.translate(0, -u / 2);
      q.rotate(b.a);
      q.lineJoin = 'round';
      const h = u / 2,
        all = poly([
          [-h, h],
          [-h, -h],
          [-h + d, -h - d],
          [h + d, -h - d],
          [h + d, h - d],
          [h, h],
        ]);
      q.strokeStyle = L;
      q.lineWidth = u * 0.11;
      q.stroke(all);
      q.fillStyle = L;
      q.fill(all);
      q.fillStyle = K;
      q.fill(
        poly([
          [h, -h],
          [h + d, -h - d],
          [h + d, h - d],
          [h, h],
        ]),
      );
      q.strokeStyle = K;
      q.lineWidth = u * 0.045;
      q.stroke(all);
      q.strokeRect(-h, -h, u, u);
      const T = new Path2D();
      for (let i = 0; i < 6; i++) {
        const X = -h + u * (0.14 + i * 0.15);
        stroke(
          T,
          [
            [X + d * 0.15, -h - d * 0.15],
            [X + d * 0.82, -h - d * 0.82],
          ],
          u * 0.022,
          { tip: 0.3 },
        );
      }
      q.fill(T);
      this.face(q, b);
      q.restore();
    }
  }
  face(q, b) {
    const u = this.u,
      w = u * 0.58,
      h = u * 0.7;
    if (typeof b.c !== 'string') return picture(q, b.c, 0, 0, u * 0.74);
    if (CUT.includes(b.c)) {
      q.translate(-w / 2, -h / 2);
      return q.fill((b.p ||= glyph(b.c, w, h, u * 0.2, u * 0.155)));
    }
    q.font = `${u}px Rivals, sans-serif`;
    q.textAlign = 'center';
    q.fillText(b.c, 0, h / 2, u * 0.76);
  }
}
