/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The last page: hello, where to find me, and the two of them close up, watching the pointer.
import { clamp } from '../kit/shape.js';
import { cardsFor, FACES, faceOf, pair, pairHigh } from '../pictures/pair.js';
import { C, solid } from '../wall/paint.js';
import { Page } from './page.js';

export class End extends Page {
  ground = C.sky;
  ink = C.navy;
  side = 'cobalt';
  swell = 1.4;

  lay(sheet) {
    const { H, tall } = this.grid;
    const text = this.one('.big').textContent.trim().toUpperCase();
    this.posters = [
      tall
        ? { text, x: 1, y: 2, w: 34, h: 9, ink: C.navy, up: 2 }
        : { text, x: 3, y: 3, w: 38, h: 14, ink: C.navy, up: 2.6 },
    ];
    const foot = tall ? H - this.#rows(34) - 5 : H;
    this.portrait = tall
      ? { x: 0, y: 12, w: 36, h: foot - 12 }
      : { x: 43, y: 1, w: 41, h: H - 1 + this.grid.MY };
    this.foot = foot;
    super.lay(sheet);
  }
  backdrop() {
    this.drift(C.white, 8, 6);
    if (!this.grid.tall) return;
    const shelf = { x: -this.grid.MX, y: this.foot, w: this.grid.TW, h: 1 };
    this.box(shelf, (x, y, n) => {
      this.f[n] = solid(C.cobalt);
      this.r[n] = 3;
    });
  }
  get links() {
    return this.all('.find a');
  }
  // A short label like X is still a full button. Reserve whole cards
  // for its tap area and the perspective of this end of the wall.
  get minimum() {
    return Math.ceil((this.grid.tall ? 50 : 53) / this.grid.cw);
  }
  get pitch() {
    const { tall, rh } = this.grid;
    return Math.max(tall ? 4 : 3, Math.ceil((tall ? 51 : 55) / rh));
  }
  /* the links flow like chips, as many to a row as fit */
  #flow(w) {
    const { print } = this.wall;
    let [x, row] = [0, 0];
    return this.links.map((el) => {
      const text = (el.dataset.text ??= el.textContent.trim());
      const wide = Math.max(this.minimum, Math.ceil(print.width(text))) + 1;
      if (x && x + wide > w) [x, row] = [0, row + 1];
      const at = [x, row];
      x += wide + 2;
      return at;
    });
  }
  #rows(w) {
    return ((this.#flow(w).at(-1)?.[1] ?? -1) + 1) * this.pitch;
  }
  place() {
    const { tall } = this.grid;
    const w = tall ? 34 : 37;
    const x = tall ? 1 : 3;
    const y = tall ? this.foot + 2 : 19;
    const flow = this.#flow(w);
    this.links.forEach((el, i) => {
      const [dx, row] = flow[i];
      const back = el.hash === '#top';
      this.say(el, {
        x: x + 1 + dx,
        y: y + row * this.pitch,
        least: this.minimum,
        w: w,
        on: back ? 'coral' : 'cream',
        ink: back ? 'night' : 'navy',
      });
    });
  }

  pictures() {
    const { grid } = this.wall;
    const { x, y, w, h } = this.portrait;
    this.both = this.etch(w, h, grid.ch, [pair], pairHigh(w, h, grid.ch));
    this.hang(this.both, 0, x, y);
    this.still(this.portrait);
    this.eyes = Object.keys(FACES).map((who) => {
      const box = cardsFor(who, w, h, grid.ch);
      const { list, drawings } = faceOf(who, box);
      const high = (a, b) => pairHigh(w, h, grid.ch)(a + box.x, b + box.y);
      const figure = this.etch(box.w, box.h, grid.ch, drawings, high);
      return { who, box, list, figure, at: { x: x + box.x, y: y + box.y }, shown: '', until: 0 };
    });
    this.eyes.forEach((e) => this.#show(e, '0,0'));
  }
  #show(eyes, name) {
    if (eyes.shown === name) return;
    eyes.shown = name;
    this.hang(eyes.figure, eyes.list.indexOf(name), eyes.at.x, eyes.at.y);
  }

  arrive() {
    this.t = 0;
    this.pressed = 0;
  }
  live(dt) {
    if (this.wall.still) return;
    this.t += dt;
    const { pointer, grid } = this.wall;
    for (const e of this.eyes) {
      if (this.t < e.until) continue;
      if ((this.t + (e.who === 'dog' ? 1.9 : 0)) % 4.3 < 0.16) {
        this.#show(e, 'shut');
        continue;
      }
      const mid = [e.at.x + e.box.w / 2, e.at.y + e.box.h / 2];
      const idle = Math.floor(this.t / 2.2);
      const to = pointer ?? { x: mid[0] + [9, 0, -30, -9][idle % 4], y: mid[1] + [0, 0, 4, 9][idle % 4] };
      const side = (v, slack) => (Math.abs(v) < slack ? 0 : Math.sign(v));
      this.#show(e, `${side(to.x - mid[0], 5)},${side((to.y - mid[1]) * grid.ch, 5)}`);
    }
  }
  /* he turns his face to another card; the dog barks */
  press(x, y) {
    const { sound, cards } = this.wall;
    const { portrait: p } = this;
    if (x < p.x || y < p.y || x > p.x + p.w || y > p.y + p.h) return false;
    const [robot, dog] = this.eyes;
    const near = ({ at, box }) => Math.hypot(x - at.x - box.w / 2, y - at.y - box.h / 2);
    const who = near(dog) < near(robot) ? dog : robot;
    who.until = this.t + 1.5;
    if (who === dog) {
      this.#show(dog, 'glad');
      sound.play('bark', { gain: 0.9, pan: 0.4 });
    } else {
      this.#show(robot, ['heart', 'glad', '!', '7'][this.pressed++ % 4]);
      sound.play('hello', { gain: 0.8, pan: 0.2 });
    }
    cards.wave({ x: clamp(x, 0, this.grid.W), y, speed: 34, force: 0.6, reach: 26 });
    return true;
  }
}
