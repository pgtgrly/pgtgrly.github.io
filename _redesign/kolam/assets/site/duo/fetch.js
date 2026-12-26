/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch, the studio's dog, in rice flour: ivory and teal, a small dark screen with two eyes, an ear that flops, an orange collar and a
// tail of bent wire. It looks to the right. Measured from under its belly, y up; a step of 1 is from dot to dot.
import { raw, mix } from '../page.js';
import { Figure, oval, turned } from './figure.js';

const IVORY = raw('#fff0cd'),
  CREAM = raw('#ecd19c'),
  TEAL = raw('#0c8f8f'),
  DEEP = raw('#0a6c78'),
  ORANGE = raw('#ff6a12'),
  WIRE = raw('#c3d2da'),
  EYE = raw('#fff8e6');
const HEAD = { x: 3.55, y: 6.45, a: 2.1, b: 1.66, n: 13 };
const WIRES = 5, // pieces of the tail
  PIECE = 0.95;

export class Fetch extends Figure {
  // longer: how many more dots its body has than it was born with
  constructor(longer = 0) {
    super();
    const cols = 4 + longer,
      back = (this.back = -2.0 - longer);
    this.longer = longer;
    for (let i = 0; i < cols; i++) {
      this.dot('up' + i, back + 0.4 + i * 1.03, 3.7 + (i === cols - 1 ? 0.12 : 0), 0.46, IVORY);
      this.dot('down' + i, back + i * 1.03, 2.68, 0.44, i % 2 ? IVORY : CREAM);
    }
    const last = cols - 1;
    for (let i = 0; i < cols; i++) {
      if (i) this.bond('up' + (i - 1), 'up' + i).bond('down' + (i - 1), 'down' + i);
      this.bond('up' + i, 'down' + i);
    }
    // two legs at each end, each a knee and a paw
    this.legs = [
      ['a', 0, -0.3, 0],
      ['b', 0, 0.62, 0.5],
      ['c', last, -0.42, 0.62],
      ['d', last, 0.42, 0.12],
    ].map(([n, on, dx, at]) => {
      const x = this.get('down' + on)[0] + dx;
      this.dot('knee' + n, x, 1.62, 0.34, CREAM).dot('paw' + n, x + 0.1, 0.52, 0.42, DEEP);
      this.bond('down' + on, 'knee' + n, 'paw' + n);
      return { n, x, at };
    });
    this.dot('collar', 2.05, 4.62, 0.42, ORANGE);
    this.ring('head', HEAD.n, HEAD.x, HEAD.y, HEAD.a, HEAD.b, 2.7, 0.41, () => IVORY);
    this.dot('ear0', 1.05, 7.95, 0.52, TEAL)
      .dot('ear1', 0.4, 6.85, 0.6, TEAL)
      .dot('ear2', 0.2, 5.65, 0.52, DEEP);
    this.bond('up' + last, 'collar', this.nearest(2.2, 4.95)).bond(
      this.nearest(2.0, 7.5),
      'ear0',
      'ear1',
      'ear2',
    );
    this.tail = Array.from({ length: WIRES + 1 }, (_, i) => [back - i * 0.6, 4 + i * 0.6]);
    this.tie();
  }
  nearest(x, y) {
    let best = 0,
      far = 1e9;
    for (let k = 0; k < HEAD.n; k++) {
      const d = this.get('head' + k),
        l = Math.hypot(d[0] - x, d[1] - y);
      if (l < far) [far, best] = [l, k];
    }
    return 'head' + best;
  }
  // hop, bob, look, eyes: as with Botch. run: how fast, 0 to 1; step: how far along its stride; lean: of the whole dog;
  // nod: of the head; flop: of the ear; wag: where the tail goes, -1 to 1; to: a place the tip of the tail wants to touch
  pose({
    hop = 0,
    bob = 0,
    run = 0,
    step = 0,
    nod = 0,
    flop = 0,
    wag = 0,
    to = null,
    look = [0, 0],
    eyes = 'open',
    shake = 0,
  }) {
    const y = hop - bob,
      wave = (i) => shake * Math.sin(i * 1.6 + step * 9) * 0.34;
    this.group('', {});
    for (let i = 0; i < 4 + this.longer; i++) {
      const up = y + wave(i) + run * 0.16 * Math.sin(step * 6.28 * 2 + i * 0.7);
      this.group('up' + i, { dy: up });
      this.group('down' + i, { dy: up });
    }
    for (const l of this.legs) {
      const a = (step + l.at) * 6.28,
        fore = Math.sin(a) * 1.15 * run,
        lift = Math.max(0, Math.cos(a)) * 0.75 * run;
      this.group('knee' + l.n, { dx: fore * 0.45, dy: y * 0.6 + lift * 0.6 });
      this.group('paw' + l.n, { dx: fore, dy: hop + lift });
    }
    const at = {
      x: 2,
      y: 4.6,
      dx: run * 0.25,
      dy: y + wave(3 + this.longer),
      turn: nod + shake * Math.sin(step * 40) * 0.12,
    };
    for (const n of ['collar', 'head', 'ear']) this.group(n, at);
    const [ex, ey] = this.get('ear0');
    this.set('ear1', ex - 0.65 - flop * 0.7, ey - 1.1 + Math.abs(flop) * 0.6);
    this.set('ear2', ex - 0.8 - flop * 1.7, ey - 2.3 + Math.abs(flop) * 1.6);
    Object.assign(this, { at, look, eyes });
    this.#swing(wag, to);
  }
  // the wire: held at the dog, and either swinging or stretched towards something
  #swing(wag, to) {
    const T = this.tail,
      [x, y] = this.get('up0'),
      root = [x - 0.62, y + 0.35];
    if (to) {
      T[WIRES] = to;
      for (let k = 0; k < 5; k++) {
        T[WIRES] = to;
        for (let i = WIRES - 1; i >= 0; i--) hold(T, i, i + 1);
        T[0] = root;
        for (let i = 1; i <= WIRES; i++) hold(T, i, i - 1);
      }
      return;
    }
    // bent once each way, as wire is that somebody bent by hand
    const bend = [2.35, 2.0, 1.15, 1.75, 2.6];
    T[0] = root;
    for (let i = 0; i < WIRES; i++) {
      const a = bend[i] + wag * (0.16 + i * 0.13);
      T[i + 1] = [T[i][0] + Math.cos(a) * PIECE * 0.8, T[i][1] + Math.sin(a) * PIECE * 0.8];
    }
  }
  draw(sketch, to, w) {
    const put = (P, mid, c) =>
        sketch.shape(
          P.reduce((q, _, i) => (i % 2 ? q : [...q, ...to(P[i], P[i + 1])]), []),
          to(...mid),
          c,
        ),
      line = (P, k, o) =>
        sketch.line(
          P.flatMap((p) => to(...p)),
          w * k,
          o,
        );
    line(this.tail, 1.5, { c: WIRE });
    super.draw(sketch, to, w);
    const tip = this.tail[WIRES];
    put(oval(...tip, 0.34, 0.34, 10), tip, IVORY);
    // the pad on its hip has the shape of a plus
    const [ax, ay] = this.get('up0'),
      [bx, by] = this.get('down1'),
      px = mix(ax, bx, 0.5) + 0.05,
      py = mix(ay, by, 0.5),
      a = 0.25,
      b = 0.72,
      plus = [a, b, a, a, b, a, b, -a, a, -a, a, -b, -a, -b, -a, -a, -b, -a, -b, a, -a, a, -a, b].map(
        (v, i) => v + (i % 2 ? py : px),
      );
    put(plus, [px, py], TEAL);
    line(
      plus.reduce((q, _, i) => (i % 2 ? q : [...q, [plus[i], plus[i + 1]]]), []),
      0.5,
      { closed: true },
    );
    this.face(put, line);
  }
  onHead(x, y) {
    const { turn, dx, dy } = this.at,
      c = Math.cos(turn),
      s = Math.sin(turn),
      u = x - 2,
      v = y - 4.6;
    return [2 + dx + u * c - v * s, 4.6 + dy + u * s + v * c];
  }
  face(put, line) {
    const [lx, ly] = this.look;
    for (const s of [-1, 1]) {
      const x = HEAD.x + 0.14 + s * 0.66 + lx * 0.38,
        y = HEAD.y + ly * 0.32,
        at = this.onHead(x, y);
      if (this.eyes === 'happy')
        line(
          [this.onHead(x - 0.36, y - 0.18), this.onHead(x, y + 0.32), this.onHead(x + 0.36, y - 0.18)],
          1.9,
        );
      else if (this.eyes === 'shut') line([this.onHead(x - 0.33, y), this.onHead(x + 0.33, y)], 1.8);
      else {
        put(
          turned(oval(...at, 0.3, this.eyes === 'wide' ? 0.66 : 0.58, 12, 2.6), ...at, this.at.turn),
          at,
          EYE,
        );
        line([this.onHead(x, y - 0.34), this.onHead(x, y + 0.34)], 2.3);
      }
    }
    const top = this.onHead(HEAD.x + 0.55, HEAD.y + HEAD.b + 0.2),
      end = this.onHead(HEAD.x + 0.75, HEAD.y + HEAD.b + 0.95);
    line([top, end], 1.2);
    put(oval(...end, 0.32, 0.32, 10), end, ORANGE);
  }
}
const hold = (T, i, j) => {
  const dx = T[i][0] - T[j][0],
    dy = T[i][1] - T[j][1],
    l = Math.hypot(dx, dy) || 1;
  T[i] = [T[j][0] + (dx / l) * PIECE, T[j][1] + (dy / l) * PIECE];
};
