/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The top of a blog post or another inner page: a strip of the same wall, with a train going by, or the sea, or the page's own short name.
// Every now and then the dog comes past.
import { mix } from '../kit/shape.js';
import { film } from '../wall/blocks.js';
import { C } from '../wall/paint.js';
import { Actor, STRIDE, reach } from './actor.js';
import { Page } from './page.js';

const KINDS = [
  { ground: C.cream, drift: C.bone, side: 'butter' },
  { ground: C.bottle, drift: C.moss, side: 'mint' },
];

export class Strip extends Page {
  ink = C.wine;
  swell = 1.6;

  constructor(wall, el) {
    super(wall, el);
    const title = (el.querySelector('h1')?.textContent ?? '').trim();
    this.word = title.length < 6 ? title.toUpperCase() : '';
    const kind = this.word ? { ground: C.pink, drift: C.rose, side: 'coral' } : KINDS[title.length % 2];
    this.ground = kind.ground;
    this.side = kind.side;
    this.second = kind.drift;
    this.dog = new Actor(wall, 0.3);
  }
  lay(sheet) {
    const { W, H, ch, tall } = this.grid;
    const n = this.word.length;
    const room = Math.max(3, H - 3);
    const w = Math.min(W - (tall ? 7 : 8), Math.round(room * ch * n * 0.82));
    const h = n ? Math.min(room - 1, Math.round(((w / n) * 1.55) / ch)) : 0;
    this.posters = n ? [{ text: this.word, x: 4, y: Math.round((H - h) / 2), w, h, up: 2.2 }] : [];
    super.lay(sheet);
  }
  backdrop() {
    this.drift(this.second, 9, 8);
  }
  arrive() {
    this.t = 3;
    this.tick = 0;
    this.dog.forget();
    this.x = null;
    this.#move(true);
  }
  live(dt) {
    if (this.wall.still) return;
    this.t += dt;
    if (++this.tick % 3 === 0) this.#move();
    this.#passes(dt);
  }
  #move() {
    if (this.word) return;
    const { grid, cards } = this.wall;
    const { TW, TH, MX, MY, H, ch, tall } = grid;
    const put = (n, f) => {
      this.f[n] = f;
      if (!this.dog.has(n)) cards.set(n, f);
    };
    if (this.ground !== C.bottle) return film(cards, -MX, -MY, TW, TH, sea(TW, TH, tall, this.t), put);
    const top = Math.max(0, H - 11);
    film(cards, -MX, top, TW, H - top - 1, train(TW, H - top - 1, ch, this.t + 1), put);
  }
  #passes(dt) {
    const { grid, cast } = this.wall;
    if (this.ground === C.bottle || this.t % 26 < 6) return;
    this.x ??= -cast.long;
    if (this.x > grid.W + 2) {
      this.dog.leave();
      if (this.t % 26 > 24) this.x = null;
      return;
    }
    this.wait = (this.wait ?? 0) - dt;
    if (this.wait > 0) return;
    this.wait += STRIDE;
    this.x += reach(grid);
    this.step = ((this.step ?? 0) + 1) % 4;
    this.dog.show([{ figure: cast.going, i: cast.moves.run[this.step], x: this.x, y: grid.H - cast.dog[1] }]);
  }
}

// both of these say which paint a block wants
function train(W, h, ch, t) {
  const [long, every] = [260, 21];
  const u = (t % every) / 14;
  const at = mix(W * 2 + 20, -long - 30, u);
  const k = ch / 1.5; // a block is not quite square
  const rail = h * 3 * k - 6;
  const ground = (x, y) =>
    y < rail + 2 ? C.sand : Math.floor((x + y) / 5) % 2 && y < rail + 5 ? C.moss : C.bottle;
  const wires = (x, y) => (x % 64 < 1 ? C.moss : y < 2 ? (y >= 1 ? C.moss : C.bottle) : C.bottle);
  const inside = (q, x, y, nose) => {
    if (q < 20) return q > 7 + nose * 0.6 ? C.sky : C.coral;
    const w = x % 12;
    if (x <= 6 || x >= 58 || w <= 2 || w >= 10) return C.coral;
    const seat = Math.floor(x / 12) + Math.floor(q / 62) * 5;
    const taken = (seat * 7) % 5 < 3;
    const head = y > 11 && Math.hypot((w - 6) * 1.1, y - 13.5) < 2.7;
    return taken && (head || (y > 15 && Math.abs(w - 6) < 3)) ? C.wine : C.butter;
  };
  return (x, row) => {
    const y = row * k;
    if (y >= rail) return ground(x, y);
    const q = x - at;
    if (q <= 0 || q >= long || u >= 1.05) return wires(x, y);
    const place = q % 62; // in its carriage
    const nose = q < 22 ? (22 - q) ** 1.5 * 0.12 : 0;
    const roof = 1 + nose;
    if (q >= 62 && place < 2 && y > 5) return y > rail - 7 ? C.ink : C.bottle;
    if (y < roof) return C.bottle;
    if (y > rail - 4) {
      const w = Math.abs((place % 20) - 10);
      return w < 3.6 ? C.ink : w < 5 ? C.sand : C.bottle;
    }
    if (y < roof + 1.4 || (y > rail - 9 && y < rail - 6.5)) return C.cream;
    return y > 6 && y < rail - 11 ? inside(q, place, y, nose) : C.coral;
  };
}
function sea(W, H, tall, t) {
  const high = H * 3;
  const waves = [C.mint, C.lake, C.blue, C.cobalt].map((paint, i) => ({
    paint,
    level: 0.38 + i * 0.17,
    long: 0.045 * (1 + i * 0.22) * (tall ? 1.4 : 1),
    from: t * (0.5 + i * 0.17) + i * 2.1,
  }));
  return (x, y) => {
    let c = C.cream;
    for (const { paint, level, long, from } of waves) {
      const a = x * long + from;
      const top = high * (level - (Math.sin(a) * 0.5 + Math.sin(a * 2 + 0.6) * 0.22) * 0.15);
      if (y > top) c = y - top < 2.2 ? C.white : paint;
    }
    return c === C.cream && Math.hypot(x - W * 1.5, y - high * 0.3) < 8 ? C.coral : c;
  };
}
