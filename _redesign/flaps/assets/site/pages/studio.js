/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's page: its line as large as a poster, the robot beside the bomb, its words, the apps, and the next game's letters on the floor.
import { apps } from '../apps.js';
import { noise, clamp } from '../kit/shape.js';
import { badge, bomb, bombHigh } from '../pictures/bomb.js';
import { painter } from '../pictures/painter.js';
import { C, dot, face, solid } from '../wall/paint.js';
import words, { game, tiles } from '../speller.js';
import { NOTE, Page } from './page.js';
import { Show } from './show.js';

const LINES = words.studio?.line ?? [];
export const lettersOf = (line = '') =>
  line
    .toUpperCase()
    .replace(/[^\p{L}\p{N} ]/gu, '')
    .split(' ')
    .filter(Boolean);

export class Studio extends Page {
  ground = C.orange;
  ink = C.ink;
  side = 'rust';
  swell = 1.1;

  constructor(wall, el) {
    super(wall, el);
    this.cards = this.all('.app');
    this.show = new Show(this);
  }

  lay(sheet) {
    this.plan = this.grid.tall ? this.#phone() : this.#desk();
    const { head } = this.plan;
    const said = lettersOf(LINES[0]);
    const two = said.length > 2 ? [said[0], said.slice(1).join(' ')] : said;
    const h = Math.floor((head.h - two.length + 1) / Math.max(1, two.length));
    this.posters = two.map((text, i) => ({
      text,
      x: head.x,
      y: head.y + i * (h + 1),
      w: head.w,
      h,
      up: 1.8,
    }));
    super.lay(sheet);
    this.#second();
    this.bare = { f: this.f.slice(), r: this.r.slice(), calm: this.calm.slice() };
    this.layer = this.layers[apps.at] ?? [];
    this.#wear(this.layer);
  }
  /* where everything stands, on a wide wall and on a narrow one. Rows count from the top */
  #desk() {
    const { H, ch } = this.grid;
    const n = Math.max(1, tiles.length);
    const y = Math.max(17, H - 25); // where the words begin
    const s = Math.min(8, Math.floor((53 - n) / n));
    const floor = H - 2;
    const high = Math.round(s / ch);
    return {
      y,
      floor,
      head: { x: 3, y: 2, w: 35, h: Math.min(18, y - 4) },
      line: { x: 3, y: 2, w: 51, h: y - 4 }, // for the second half of the line, once the bomb has gone off
      bomb: { x: 57, y: 2, w: 26, h: Math.round(26 / ch) },
      robot: { x: 40, y: y - 15 },
      ledge: { x: 33, y: y - 1, w: 23, h: 1 },
      tile: { x: 3, y: floor - high, s, h: high, gap: 1 },
      dog: 63,
      about: { x: 4, y, w: 26 },
      app: { x: 35, y, w: 20 },
      note: { x: 59, y: Math.round(26 / ch) + 3, w: 23 },
    };
  }
  #phone() {
    const { H, W, ch } = this.grid;
    const { print } = this.wall;
    const n = Math.max(1, tiles.length);
    const rows = (el, w, size) => (el ? print.split(this.#text(el), w, size).length * 2 : 0);
    const app = Math.max(0, ...this.cards.map((el) => 4 + rows(el.querySelector('.line'), 32)));
    const need =
      4 + rows(this.one('.about'), 32) + 3 + app + (this.cards.length > 1 ? 3 + this.#gap() : 1) + 2;
    const y = Math.max(28, H - need - 1);
    const s = Math.min(6, Math.floor(34 / n), Math.round(6.4 * ch));
    const high = Math.round(s / ch);
    const floor = y - 2;
    const ledge = floor - high - 2;
    const wide = Math.min(15, Math.floor((ledge - 11) * ch));
    const top = ledge - Math.round(wide / ch);
    return {
      y,
      floor,
      head: { x: 2, y: 2, w: W - 4, h: Math.min(13, top - 3) },
      line: { x: 2, y: 2, w: W - 4, h: Math.min(13, top - 3) },
      bomb: { x: 0, y: top, w: wide, h: Math.round(wide / ch) },
      robot: { x: wide, y: ledge - 11 },
      ledge: { x: 0, y: ledge, w: W, h: 1 },
      tile: { x: 1, y: floor - high, s, h: high, gap: 0 },
      dog: 24,
      dogOnLedge: true,
      about: { x: 2, y, w: 32 },
      app: { x: 2, w: 32 },
    };
  }
  /* the other half of the line, for after the bang: on a sheet of its own */
  #second() {
    const { line } = this.plan;
    const said = lettersOf(LINES[1]);
    const h = Math.floor((line.h - said.length + 1) / Math.max(1, said.length));
    this.after = said.map((text, i) => ({ text, x: line.x, y: line.y + i * (h + 1), w: line.w, h }));
    this.first = new Map();
    this.last = new Map();
    const inside = this.after.length ? this.wall.print.mask(this.after) : () => 0;
    this.box(line, (x, y, n) => {
      this.first.set(n, [this.f[n], this.r[n]]);
      const k = inside(x, y);
      this.last.set(n, k ? [face(3, this.wall.spare, this.ground, C.ivory), k] : [this.under[n], 0]);
    });
  }
  /* which half of the line is up */
  turnLine(after, direct = false) {
    const { cards } = this.wall;
    const { x, w } = this.plan.line;
    for (const [n, [f, r]] of after ? this.last : this.first) {
      this.f[n] = f;
      this.r[n] = r;
      if (!this.here) continue;
      cards.want[n] = f;
      cards.to[n] = r;
      cards.due[n] = direct
        ? cards.time
        : cards.time + (((n % this.grid.TW) - this.grid.MX - x) / w) * 0.7 + Math.random() * 0.1;
      cards.spin[n] = direct ? 0 : 1;
      cards.quick[n] = direct ? 1 : 0;
      cards.bare[n] = Math.min(cards.bare[n], cards.time + (direct ? 0 : 0.5));
    }
  }
  #text(el) {
    return (el.dataset.text ??= el.textContent.trim().replace(/\s+/g, ' '));
  }

  backdrop() {
    const { H } = this.grid;
    const { ledge, floor, y } = this.plan;
    this.grid.every((x, row, n) => {
      const l = Math.round(clamp((row / H - 0.62) * 17 + noise(x * 0.07, row * 0.1, 4) * 3, 0, 8));
      this.f[n] = l ? dot(l, C.orange, C.rust) : solid(C.orange);
      const ground = this.grid.tall ? row >= floor && row < y - 1 : row >= floor;
      if (ground) this.f[n] = solid(C.wine);
    });
    this.box(ledge, (x, row, n) => {
      this.f[n] = solid(C.wine);
      this.r[n] = 2.6;
    });
    this.under = this.f.slice();
  }
  place() {
    const { about, app, note, y } = this.plan;
    const on = { on: 'ink', ink: 'ivory', least: about.w, centre: false };
    const name = this.say(this.one('h2'), { ...about, y, size: 2.15, ...on });
    const text = this.say(this.one('.about'), { ...about, y: name.end, ...on });
    const visit = this.say(this.one('.visit'), { ...about, y: text.end + 1, on: 'wine', ink: 'ivory' });
    this.button = this.one('[data-fuse]');
    this.say(this.button, {
      x: visit.x + visit.n + 3,
      y: visit.y,
      w: 14,
      on: 'ivory',
      ink: 'ink',
      others: ['It is lit', 'Stand back'],
    });
    const low = this.#apps({ ...app, y: app.y ?? visit.end + 1 });
    const hint = this.say(this.one('.aside'), {
      ...(note ?? { x: 2, y: low + 1, w: 32 }),
      ...NOTE,
    });
    // these two are there for the bomb alone
    this.ours = [];
    for (const { x, y, n, rows } of [this.button.cells, hint])
      this.box({ x: x - 1, y, w: n + 2, h: rows }, (a, b, k) => this.ours.push([k, this.f[k]]));
  }
  /* every app's words get cards of their own; only one app's are on the wall. Says where the last row is */
  #apps({ x, y, w }) {
    const on = { on: 'butter', ink: 'navy', least: w, centre: false };
    let low = y;
    const rise = this.r.slice();
    this.layers = this.cards.map((el) => {
      const into = [];
      const name = this.say(el.querySelector('h3'), { x, y, w, size: 1.4, ...on, into });
      const line = this.say(el.querySelector('.line'), { x, y: name.end, w, ...on, into });
      const link = el.querySelector('a');
      const when = this.say(link, { x, y: line.end, w, ...on, ink: 'deep', into });
      low = Math.max(low, when.end);
      return into;
    });
    this.r = rise;
    const nav = this.one('.apps-nav');
    if (!nav) return low;
    const row = low + this.#gap();
    this.#dots(nav, x, row);
    return row + 2;
  }
  // Keep the arrows clear of the last app link, including its touch padding.
  #gap() {
    const { tall, rh } = this.grid;
    if (tall) return Math.max(1, Math.ceil(50 / rh) - 2);
    return matchMedia('(pointer: coarse)').matches ? Math.max(1, Math.ceil(28 / rh) - 1) : 1;
  }
  /* the way from one app to the next: arrows and dots, printed on one long card for each app that can be on */
  #dots(nav, x, y) {
    const { cw, rh, tall } = this.grid;
    const n = this.cards.length;
    // Size the paper and the hit areas together, before the perspective
    // transform. A minimum imposed on just the buttons puts them off the ink.
    const touch = matchMedia('(pointer: coarse)').matches;
    const room = tall || touch ? 32 : 27;
    const arrow = Math.min(room / 4, Math.max(tall ? 3.4 : 2.6, (touch ? (tall ? 50 : 54) : 30) / cw));
    const step = Math.min(
      (room - 2 * arrow) / n,
      Math.max(tall ? 2.6 : 2, (touch ? (tall ? 50 : 54) : 28) / cw),
    );
    const width = arrow * 2 + step * n;
    const wide = Math.ceil(width);
    if (!tall) x = Math.min(x, 58 - wide);
    const draw = (at) => (c) => {
      c.beginPath();
      const size = Math.min(cw * 0.68, rh * 0.56);
      for (const [mid, d] of [
        [arrow / 2, -1],
        [arrow * 1.5 + step * n, 1],
      ]) {
        c.moveTo(mid * cw + d * size, 0);
        c.lineTo(mid * cw - d * size * 0.25, -size * 1.15);
        c.lineTo(mid * cw - d * size * 0.95, -size * 1.15);
        c.lineTo(mid * cw + d * size * 0.22, 0);
        c.lineTo(mid * cw - d * size * 0.95, size * 1.15);
        c.lineTo(mid * cw - d * size * 0.25, size * 1.15);
        c.closePath();
      }
      for (let i = 0; i < n; i++) {
        const mid = (arrow + step * (i + 0.5)) * cw;
        const radius = i === at ? size : size * 0.43;
        c.moveTo(mid + radius, 0);
        c.arc(mid, 0, radius, 0, Math.PI * 2);
      }
      c.fill();
    };
    this.navs = this.cards.map((_, i) => this.wall.print.line({ x, wide, draw: draw(i) }));
    this.navs.forEach((line, i) =>
      this.strip({ x, n: wide, ground: C.navy, ink: C.ivory }, y, line, this.layers[i]),
    );
    nav.classList.add('said');
    nav.style.cssText = `left:${x * cw}px;top:${y * rh}px;width:${width * cw}px;height:${2 * rh}px;--arrow:${arrow * cw}px;--dot:${step * cw}px`;
  }

  /* an app's words come onto the page's own faces, or go from them */
  #wear(layer) {
    for (const [n, f] of layer) {
      this.f[n] = f;
      this.r[n] = 0;
      this.calm[n] = 0;
    }
  }
  /* the cards with the words turn over from left to right */
  turnApp(i) {
    const { cards } = this.wall;
    const next = this.layers[i];
    if (!next || next === this.layer) return;
    const old = this.layer;
    for (const [n] of this.layer) {
      this.f[n] = this.bare.f[n];
      this.r[n] = this.bare.r[n];
      this.calm[n] = this.bare.calm[n];
    }
    this.#wear(next);
    this.layer = next;
    if (!this.here) return;
    // Both layers read the finished wall, so a shared card can be set twice.
    for (const layer of [old, next])
      for (const [n] of layer) {
        cards.want[n] = this.f[n];
        cards.to[n] = this.r[n];
        cards.due[n] = cards.time + ((n % this.grid.TW) / this.grid.TW) * 0.088;
        cards.spin[n] = 0;
        cards.quick[n] = 1;
      }
  }

  /* the button and the note about the robot, gone and back */
  quiet(on) {
    for (const [k, f] of this.ours) {
      this.f[k] = on ? this.under[k] : f;
      if (this.here) this.wall.cards.rest(k, Math.random() * 0.055, true);
    }
  }

  pictures() {
    const { grid, board, print } = this.wall;
    if (this.after.length) board.sheet(this.wall.spare, print.poster(this.after));
    const { bomb: at, tile } = this.plan;
    this.round = this.etch(at.w, at.h, grid.ch, [bomb], bombHigh(at.w, at.h));
    this.badges = new Map();
    if (tiles.length)
      this.letters = this.etch(
        tile.s,
        tile.h,
        grid.ch,
        tiles.map(({ letter, late }) => (x, ax, ay) => {
          const k = painter(x);
          const [w, h] = tile.gap ? [ax, ay] : [ax - 0.09, ay - 0.06];
          k.block(-w, -h, 2 * w, 2 * h, 0.26, late ? 'sky' : 'butter');
          k.letter(letter, 0, 0.02, 1.72, 'navy');
        }),
        { rest: 2 },
      );
    if (this.featured) this.hang(this.round, 0, at.x, at.y);
    else this.clear(at);
    this.still(at);
    this.show.ready();
  }
  badge(app, i) {
    if (!this.badges.has(app) || this.badges.get(app).gone) {
      for (const [key, frame] of this.badges) if (frame.gone) this.badges.delete(key);
      const { w, h } = this.plan.bomb;
      const { drawings, high } = badge(app, i);
      this.badges.set(app, this.wall.reel.etch(w, h, this.grid.ch, drawings, high));
    }
    return this.badges.get(app);
  }
  /* where the i-th letter stands */
  tileAt(i) {
    const { x, y, s, gap } = this.plan.tile;
    return { x: x + i * (s + gap), y };
  }
  /* part of the page goes back to how it was before anything stood there */
  clear(box) {
    const { cards } = this.wall;
    this.box(box, (x, y, n) => {
      this.f[n] = this.bare.f[n];
      this.r[n] = this.bare.r[n];
      if (this.here) {
        cards.rest(n, Math.random() * 0.075, true);
        cards.spin[n] = 0;
        cards.bare[n] = 0;
      }
    });
  }

  arrive() {
    this.show.arrive();
  }
  live(dt) {
    this.show.live(dt);
  }
  press(x, y) {
    return this.show.press(x, y);
  }
  get featured() {
    return !this.cards.length || apps.app === game;
  }
}
