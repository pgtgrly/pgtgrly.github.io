/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is on tonight, channel by channel, and what each programme has to be told before it can be drawn.
import { clamp } from './kit/shape.js';
import { speller, cast } from './speller.js';
import { apps } from './apps.js';
import { blocks, caption, map, signs, standby } from './letters.js';

const TURN = Math.PI * 2,
  // where a place can go on the map: none of them sits under the words
  SPOTS = [
    [-0.62, 0.52, 1],
    [0.24, 0.62, 0],
    [0.88, 0.34, 1],
    [-0.1, 0.12, 1],
    [0.62, -0.1, 0],
    [-0.86, 0.02, 0],
  ];

// Without a programme to advertise, the pair get their own title card.
const intermission = {
  name: [cast.robot, cast.dog].filter(Boolean).join(' & '),
  mark: 'M8 35Q8 18 25 18H75Q92 18 92 35V65Q92 82 75 82H25Q8 82 8 65ZM29 38V62H39V38ZM61 38V62H71V38Z',
};

// `near`: the words are part of the picture, so you sit close
export const TONIGHT = [
  { kind: 'ident' },
  { kind: 'weather' },
  { kind: 'puppets', near: true },
  { kind: 'text', near: true, page: 0 },
  { kind: 'text', near: true, page: 1 },
  { kind: 'card' },
];

export class Programmes {
  constructor(w) {
    this.w = w;
    this.sneak = -0.9; // where it has got to, behind the snow
    this.kept = {};
    this.cards = new Map();
  }
  // pictures with letters on them are painted the first time they are needed
  #once(name, make, far) {
    const { card } = this.w;
    if (!this.kept[name]) {
      const paper = make();
      card.send((this.kept[name] = card.texture(1, 1, { far })), paper, far);
      paper.width = paper.height = 0;
    }
    return this.kept[name];
  }
  #signs() {
    const { card, canvas, band } = this.w,
      title = (s) => document.querySelector(`.${s} h2`)?.textContent ?? '';
    return (this.kept.signs ||= signs(card, {
      word: canvas.dataset.word,
      titles: band ? [] : [title('talks'), title('writing')],
    }));
  }
  #places() {
    if (this.places) return this.places;
    const names = [...document.querySelectorAll('.talks [data-place]')].map((e) =>
      e.dataset.place.split(',')[0].trim(),
    );
    this.places = [...new Set(names)]
      .slice(0, SPOTS.length)
      .map((name, i) => ({ name, x: SPOTS[i][0], y: SPOTS[i][1], rain: SPOTS[i][2] }));
    return this.places;
  }
  // where the visitor's hand is, on the picture
  get hand() {
    const [x, y, wide, high] = this.w.glass,
      { m } = this.w,
      u = (m.x - x) / wide,
      v = (m.y - y) / high;
    return [(u - 0.5) * 2.6667, (0.5 - v) * 2, u > 0 && u < 1 && v > 0 && v < 1 && m.on > 0 ? 1 : 0];
  }
  advance(dt) {
    if (this.w.now.kind !== 'snow') return;
    const [x, , on] = this.hand;
    if (on) this.sneak += clamp(x - this.sneak, -1, 1) * Math.min(1, dt * 1.6);
    else if ((this.sneak += dt * 0.17) > 2.2) this.sneak = -2.2;
  }
  draw(force) {
    const { w } = this,
      { kind, page } = w.now,
      common = { uM: this.hand, uX: [0, 0, 0, 0] };
    if (kind === 'puppets') return this.#puppets(common, force);
    const pictures = { tL: this.#signs() };
    if (kind === 'text') common.uX[0] = page;
    if (kind === 'snow') common.uX[0] = w.calm ? 0.3 : this.sneak;
    if (kind === 'weather') {
      if (!this.weather) {
        const list = new Float32Array(24);
        this.#places().forEach((p, i) => list.set([p.x, p.y, p.rain, 1], i * 4));
        this.weather = { list, size: 4 };
      }
      common.uPlace = this.weather;
      pictures.tN = this.#once('map', () => map(this.#places()));
    }
    if (kind === 'card') {
      const d = new Date(),
        s = d.getSeconds() + (w.calm ? 0 : d.getMilliseconds() / 1000),
        m = d.getMinutes() + s / 60;
      common.uX = [((d.getHours() + m / 60) / 12) * TURN, (m / 60) * TURN, (s / 60) * TURN, 0];
    }
    w.tube.draw(kind, common, pictures, force);
  }
  #card(app) {
    // The word game uses its wooden letters. Reuse that binding instead
    // of painting a caption card the programme won't sample.
    if (app && app === speller) return this.#once('blocks', blocks, true);
    app ??= intermission;
    let surface = this.cards.get(app);
    if (surface) {
      if (this.cards.size < 4) return surface;
      this.cards.delete(app);
    } else {
      if (this.cards.size >= 4) {
        const first = this.cards.keys().next().value;
        surface = this.cards.get(first);
        this.cards.delete(first);
      } else surface = this.w.card.texture();
      const paper = caption(app);
      this.w.card.send(surface, paper);
      paper.width = paper.height = 0;
    }
    this.cards.set(app, surface);
    return surface;
  }
  #puppets(common, force) {
    const { tube, show } = this.w,
      pictures = {
        tG: this.#once('blocks', blocks, true),
        tN: this.#card(show.app ?? apps.app),
        tM: this.#card(show.was ?? apps.app),
        tC: this.#once('standby', standby),
      };
    tube.draw('puppets', { ...common, ...show.numbers() }, pictures, force);
  }
}
