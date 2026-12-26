/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hills at the bottom of the page are made of what fell from the chambers above, and on top of that whatever the visitor poured,
// in the order it was poured. They are built up from the ground whenever somebody comes to see.
import { clamp } from '../kit/shape.js';
import { M } from '../look/stuff.js';

const LAYERS = 32;
// what falls by itself: stuff, colour, how thick
const FELL = [
  [M.rubble, 0, 3],
  [M.sand, 96, 3],
  [M.ash, 0, 1],
  [M.sand, 62, 4],
  [M.sand, 224, 1],
  [M.sand, 34, 3],
  [M.gold, 0, 1],
  [M.sand, 88, 4],
  [M.powder, 0, 1],
  [M.sand, 8, 3],
  [M.sand, 160, 2],
  [M.sand, 224, 1],
  [M.sand, 70, 3],
  [M.snow, 0, 2],
];
// what is left of the other things when they have come to rest
const LEFT = {
  water: [M.sand, 146],
  oil: [M.powder, 0],
  lava: [M.rubble, 0],
  acid: [M.sand, 192],
  seeds: [M.seed, 0],
  powder: [M.powder, 0],
  fire: [M.ash, 0],
  frost: [M.snow, 0],
};

export class Hills {
  #mine = [];
  #poured = 0;
  #built = -1;
  #threads = [];
  #seeds = 0;
  constructor(grains, finished) {
    Object.assign(this, { grains, finished }); // finished: the hills are drawn as they will be in the end
    this.words = document.querySelector('.mine');
  }
  load(made, page, start) {
    Object.assign(this, { made, page });
    this.#again();
    if (made) this.rows = start.slice(made.T * page.W * 4, Math.ceil(made.cave.y1 + 30) * page.W * 4);
  }
  #again() {
    this.grains.level = this.finished ? 1 : 0.15;
    this.#seeds = 0;
    this.#threads = [];
  }
  /* what lies in a cell of the hills when the page is made: the lowest part is always there already */
  cell(height, shade) {
    if (height > 38 && !this.finished) return null;
    const i = clamp((height + (shade >> 4) - 8) >> 3, 0, LAYERS - 1) * 2;
    const [stuff, colour] = this.grains.layers.subarray(i, i + 2);
    return [M.pack, (Math.random() * 256) | 0, stuff, clamp(colour + Math.random() * 12, 0, 255)];
  }
  keep(tool, hue, dt) {
    const last = this.#mine.at(-1);
    const h = tool === 'sand' ? hue : 0;
    this.#poured += dt;
    if (last?.tool === tool && Math.abs(last.hue - h) < 34) return void (last.t += dt);
    this.#mine.push({ tool, hue: h, t: dt });
    if (this.#mine.length < 10) return;
    const least = this.#mine.slice(0, -1).reduce((a, b) => (b.t < a.t ? b : a));
    this.#mine.splice(this.#mine.indexOf(least), 1);
  }
  /* 32 layers from the bottom up: what fell, squeezed together by what the visitor added */
  lay() {
    const mine = this.#mine;
    const sum = mine.reduce((a, m) => a + m.t, 0);
    const n = sum > 0.15 ? Math.max(mine.length, Math.round((20 * sum) / (sum + 3))) : 0;
    const out = [];
    const spread = (list, room, whole) => {
      let [s, done] = [0, 0];
      for (const [cell, thick] of list) {
        s += (thick / whole) * room;
        const k = Math.round(s) - done;
        done += k;
        for (let i = 0; i < k; i++) out.push(...cell);
      }
    };
    spread(FELL.map(([stuff, hue, k]) => [[stuff, hue], k]), LAYERS - n, LAYERS); // prettier-ignore
    if (n) spread(mine.map((m) => [LEFT[m.tool] ?? [M.sand, m.hue], m.t]), n, sum); // prettier-ignore
    this.grains.layers.set(out.slice(-LAYERS * 2));
    this.#built = this.#poured;
    if (n && this.words) {
      const all = [...new Set(mine.map((m) => m.tool))];
      const list = all.length > 1 ? `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` : all[0];
      this.words.textContent = `The top layers are the ${list} you poured.`;
    }
  }
  /* grains run down from the roof on to whatever part is lowest, and the hills come up to meet them */
  step(dt, top, bottom) {
    const { made, grains, page } = this;
    if (!made || this.finished) return;
    if (bottom < made.cave.y0 - 60 && grains.level > 0.2 && this.#poured - this.#built > 0.6) {
      this.lay();
      this.#again();
      return grains.lies(made.T, this.rows);
    }
    if (bottom < made.level - 30 * page.S || top > made.level) return;
    if (grains.level < 1.02) this.#rise(dt);
    else if (this.#seeds < 3.5) {
      this.#seeds += dt;
      for (let i = 0; i < 3; i++) grains.act('thread', ...this.#column(), 3, M.seed, 0.12, 0, 2);
    }
  }
  #column() {
    const [x, y] = this.made.runs[(Math.random() * this.made.runs.length) | 0];
    return [x, y + 2];
  }
  #rise(dt) {
    const { grains, page, made } = this;
    if (!made.runs.length) return;
    if (this.#built !== this.#poured) this.lay();
    grains.level += dt / (grains.level < 0.3 ? 6 : 9);
    while (this.#threads.length < (page.tall ? 3 : 5))
      this.#threads.push({ at: this.#column(), t: 0.25 + Math.random() * 0.7 });
    const i = clamp(Math.floor(grains.level * LAYERS), 0, LAYERS - 1) * 2;
    for (const s of this.#threads) {
      s.t -= dt;
      grains.act('thread', ...s.at, 2.2 * page.S, grains.layers[i], 0.5, grains.layers[i + 1], 2);
    }
    this.#threads = this.#threads.filter((s) => s.t > 0);
  }
}
