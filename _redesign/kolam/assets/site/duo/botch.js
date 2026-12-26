/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch, the studio's robot, in rice flour: an orange ring round bare black stone, two tall eyes, an antenna that was bent once, and a
// steel tumbler of coffee that must not spill. Measured from between its feet, y up; a step of 1 is from dot to dot.
import { raw, mix, clamp } from '../page.js';
import { Figure, oval, reach, turned } from './figure.js';

const ORANGE = ['#ff8a2b', '#ff6a12', '#ea4a08'].map(raw),
  PALE = raw('#ffe7bd'),
  STEEL = raw('#a9bccb'),
  RIM = raw('#eef5fa'),
  COFFEE = raw('#6b3312'),
  EYE = raw('#fff8e6');
const HEAD = { x: 0, y: 7.95, a: 3.2, b: 2.5, n: 16 };
const ARM = [1.55, 1.55];
export const CUP = [-3.75, 3.5]; // where the tumbler is held when nothing happens
export const HAND = [3.5, 2.75];

export class Botch extends Figure {
  constructor() {
    super();
    const [light, plain, deep] = ORANGE;
    for (const s of [-1, 1])
      this.dot('toe' + s, s * 1.8, 0.45, 0.42, deep).dot('heel' + s, s * 0.95, 0.5, 0.42, deep);
    this.dot('hip-1', -1.05, 1.6, 0.4, plain).dot('hip1', 1.05, 1.6, 0.4, plain);
    this.dot('low', 0, 2.05, 0.46, PALE)
      .dot('side-1', -1.25, 2.8, 0.44, plain)
      .dot('side1', 1.25, 2.8, 0.44, plain);
    this.dot('belly', 0, 3.15, 0.56, PALE);
    this.dot('arm-1', -1.2, 3.95, 0.42, plain)
      .dot('arm1', 1.2, 3.95, 0.42, plain)
      .dot('neck', 0, 4.4, 0.4, light);
    for (const s of [-1, 1])
      this.dot('elbow' + s, s * 2.3, 3.1, 0.3, plain).dot('hand' + s, s * 3, 3.1, 0.4, light);
    this.ring('head', HEAD.n, HEAD.x, HEAD.y, HEAD.a, HEAD.b, 2.9, 0.5, (k) =>
      k < 0.25 || k > 0.75 ? light : plain,
    );
    this.dot('head-ear-1', -4.15, 7.95, 0.52, PALE).dot('head-ear1', 4.15, 7.95, 0.52, PALE);
    this.dot('mast0', 0.35, 11.3, 0.27, light).dot('mast1', 1.1, 11.85, 0.24, light);
    for (const s of ['-1', '1'])
      this.bond('toe' + s, 'heel' + s, 'hip' + s, 'side' + s, 'arm' + s, 'elbow' + s, 'hand' + s);
    this.bond('hip-1', 'low', 'hip1')
      .bond('side-1', 'belly', 'side1')
      .bond('low', 'belly', 'neck')
      .bond('arm-1', 'neck', 'arm1');
    this.bond('neck', 'head8').bond('head-ear-1', this.nearest(-4.15)).bond('head-ear1', this.nearest(4.15));
    this.bond('head0', 'mast0', 'mast1');
    this.tie();
  }
  // the dot of the head beside an ear
  nearest(x) {
    let best = 0;
    for (let k = 0; k < HEAD.n; k++)
      if (
        Math.hypot(this.get('head' + k)[0] - x, this.get('head' + k)[1] - HEAD.y) <
        Math.hypot(this.get('head' + best)[0] - x, this.get('head' + best)[1] - HEAD.y)
      )
        best = k;
    return 'head' + best;
  }
  // hop: how far off the ground; bob: how far down in the knees; tilt: of the head; look: where the eyes go, -1 to 1 each way;
  // hand, cup: where they are; tip: how far the tumbler leans; sway: of the antenna; feet: how far each one is lifted
  pose({
    hop = 0,
    bob = 0,
    tilt = 0,
    look = [0, 0],
    hand = HAND,
    cup = CUP,
    tip = 0,
    sway = 0,
    feet = [0, 0],
    eyes = 'open',
    stretch = false,
  }) {
    const y = hop - bob;
    this.group('', {});
    for (const [i, s] of [-1, 1].entries()) {
      this.group('toe' + s, { dy: hop + feet[i] });
      this.group('heel' + s, { dy: hop + feet[i] });
      this.group('hip' + s, { dy: hop - bob * 0.5 + feet[i] * 0.5 });
      this.group('side' + s, { dy: y });
      this.group('arm' + s, { dy: y });
    }
    for (const n of ['low', 'belly', 'neck']) this.group(n, { dy: y });
    const at = { x: 0, y: 5, dx: look[0] * 0.18, dy: y - bob * 0.3, turn: tilt };
    this.group('head', at);
    this.group('mast', at);
    const [mx, my] = this.get('mast0');
    this.set('mast1', mx + 0.75 + sway * 0.2, my + 0.55 - Math.abs(sway) * 0.12);
    const l = reach(this.get('arm-1'), [cup[0], cup[1] + y], ...ARM, 1),
      from = this.get('arm1'),
      far = stretch ? Math.hypot(hand[0] - from[0], hand[1] - from[1]) * 0.52 : 0, // an arm of loops can be pulled longer
      r = reach(from, [hand[0], hand[1] + y * 0.5], ...ARM.map((v) => Math.max(v, far)), -1);
    this.set('elbow-1', ...l.elbow);
    this.set('hand-1', ...l.hand);
    this.set('elbow1', ...r.elbow);
    this.set('hand1', ...r.hand);
    Object.assign(this, { at, look, eyes, tip, sway });
  }
  draw(sketch, to, w, t) {
    super.draw(sketch, to, w);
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
    this.face(put, line);
    // the tip of the antenna is square
    const [mx, my] = this.get('mast1'),
      tx = mx + 0.62 + this.sway * 0.1,
      ty = my + 0.12,
      tip = [tx - 0.46, ty - 0.46, tx + 0.46, ty - 0.46, tx + 0.46, ty + 0.46, tx - 0.46, ty + 0.46];
    put(turned(tip, tx, ty, 0.3 + this.sway * 0.4), [tx, ty], ORANGE[1]);
    this.tumbler(put, line, t);
  }
  // a place on the head, wherever the head is
  onHead(x, y) {
    const { turn, dx, dy } = this.at,
      c = Math.cos(turn),
      s = Math.sin(turn),
      v = y - 5;
    return [dx + x * c - v * s, 5 + dy + x * s + v * c];
  }
  face(put, line) {
    const [lx, ly] = this.look;
    for (const s of [-1, 1]) {
      const x = s * 1.02 + lx * 0.6,
        y = HEAD.y + 0.05 + ly * 0.5,
        at = this.onHead(x, y);
      if (this.eyes === 'happy')
        line(
          [this.onHead(x - 0.52, y - 0.25), this.onHead(x, y + 0.42), this.onHead(x + 0.52, y - 0.25)],
          2.1,
        );
      else if (this.eyes === 'shut') line([this.onHead(x - 0.45, y), this.onHead(x + 0.45, y)], 2);
      else {
        const wide = this.eyes === 'wide';
        put(
          turned(oval(...at, wide ? 0.62 : 0.4, wide ? 0.95 : 0.88, 16, wide ? 2 : 3), ...at, this.at.turn),
          at,
          EYE,
        );
        line([this.onHead(x, y - 0.55), this.onHead(x, y + 0.55)], wide ? 4.5 : 3);
      }
    }
  }
  tumbler(put, line, t) {
    const [hx, hy] = this.get('hand-1'),
      x = hx - 0.35,
      y = hy + 0.5,
      lean = (P) => turned(P, x, y, this.tip),
      pair = (P) => [P.slice(0, 2), P.slice(2)],
      body = lean([x - 0.5, y - 0.75, x + 0.5, y - 0.75, x + 0.72, y + 0.7, x - 0.72, y + 0.7]);
    put(body, [x, y], STEEL);
    line(
      [
        ...pair(lean([x - 0.5, y - 0.75, x + 0.5, y - 0.75])),
        pair(lean([x + 0.72, y + 0.7, 0, 0]))[0],
        pair(lean([x - 0.72, y + 0.7, 0, 0]))[0],
      ],
      0.55,
      { closed: false, c: RIM },
    );
    const top = pair(lean([x, y + 0.72, 0, 0]))[0];
    put(turned(oval(...top, 0.78, 0.24), ...top, this.tip), top, RIM);
    put(turned(oval(...top, 0.6, 0.15), ...top, this.tip), top, COFFEE);
    for (const s of [-1, 1]) {
      const P = [];
      for (let i = 0; i <= 10; i++) {
        const k = i / 10;
        P.push([
          top[0] + s * 0.24 + Math.sin(k * 5 - t * 3 + s) * 0.2 * mix(0.3, 1, k),
          top[1] + 0.4 + k * 1.3,
        ]);
      }
      line(P, 0.34 * clamp(1.4 - Math.abs(this.tip)));
    }
  }
}
