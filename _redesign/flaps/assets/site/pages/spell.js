/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Whatever the visitor types takes over the middle of the wall, until it is left alone. The two names bring the two themselves.
import { C, solid } from '../wall/paint.js';
import { cast as names } from '../words.js';

const STAYS = 9; // seconds after the last key
const MOST = 24;

export class Speller {
  text = '';
  constructor(wall) {
    this.wall = wall;
  }
  say(text) {
    const { grid, cards, print } = this.wall;
    this.text = text.slice(0, MOST);
    const said = this.text.trim();
    if (!said) return this.stop();
    this.until = cards.time + STAYS;
    const lines = this.#lines(said);
    const [top, low] = [4, grid.H - 6];
    const high = Math.min(grid.tall ? 13 : 19, Math.floor((low - top) / lines.length) - 1);
    const first = Math.round((top + low - lines.length * (high + 1)) / 2);
    const wide = Math.min((grid.W - 6) / Math.max(...lines.map((l) => l.length)), high * grid.ch * 0.95);
    const words = lines.map((line, i) => {
      const w = Math.max(3, line.length * wide);
      return { text: line.toUpperCase(), x: grid.W / 2 - w / 2, y: first + i * (high + 1), w, h: high };
    });
    this.blocks = print.blocks(words);
    const frames = (cards.page.frames ?? []).map(({ y, h }) => y + h + 1); // no piece of a picture shows below the words
    this.rows = [top - 1, Math.max(low, ...frames)];
    this.show(true);
    this.name = Object.keys(names).find(
      (who) => names[who] && names[who].toUpperCase() === said.toUpperCase(),
    );
    this.wall.sound.play('key', { pitch: 0.9 + Math.random() * 0.3 });
  }
  /* into at most three lines */
  #lines(text) {
    const words = text.split(/\s+/);
    const least = this.wall.grid.tall ? 6 : 9;
    const room = Math.max(least, Math.ceil(text.length / 3), ...words.map((w) => w.length));
    const lines = [];
    for (const word of words) {
      const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
      if (lines.length && longer.length <= room) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
    return lines.slice(0, 3);
  }
  stop() {
    this.until = 0;
  }
  /* the words lie over whatever the page is doing */
  show(sudden = false) {
    const { cards, grid } = this.wall;
    const { page } = cards;
    const paint = page.ground === C.orange ? C.ivory : page.ground;
    for (let y = this.rows[0]; y < this.rows[1]; y++)
      for (let x = 0; x < grid.W; x++) {
        const n = grid.id(x, y);
        const f = this.blocks(x, y, page.ink, paint);
        cards.to[n] = f === solid(paint) ? 2.6 : f === solid(page.ink) ? 0 : 1.3;
        if (cards.want[n] === f) continue;
        cards.want[n] = f;
        if (sudden) cards.due[n] = cards.time + Math.random() * 0.12;
      }
  }
  /* true once it is over */
  live() {
    if (!this.text) return false;
    if (this.wall.cards.time < this.until) {
      this.show();
      return false;
    }
    this.text = '';
    return true;
  }
}
