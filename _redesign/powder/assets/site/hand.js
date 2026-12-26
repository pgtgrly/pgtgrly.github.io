/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The visitor's hand: what is picked in the tray is poured where they press. Also the wind, leaning the page, and the keys.
import { clamp, mix } from './kit/shape.js';
import { M } from './look/stuff.js';

// what comes out of the hand: which stuff, how the grains meet the others, how wide, how thick
const POURS = {
  sand: [M.sand, 'pour', 8, 0.32],
  water: [M.water, 'pour', 8, 0.32],
  oil: [M.oil, 'pour', 8, 0.32],
  lava: [M.lava, 'pour', 8, 0.5],
  acid: [M.acid, 'pour', 8, 0.32],
  seeds: [M.seed, 'pour', 7, 0.02],
  powder: [M.powder, 'pour', 8, 0.32],
  fire: [M.fire, 'heat', 13, 0.3],
  frost: [M.ice, 'cold', 13, 0.3],
};
const LEAN = 0.85; // how far the page can lean, in radians
const buttons = [...document.querySelectorAll('[data-tool]')];

export class Hand {
  tool = 'sand';
  hue = 0;
  lean = 0; // where the page is going; grains.tilt follows
  #down = new Map();
  constructor(world) {
    this.world = world;
    for (const b of buttons) b.addEventListener('click', (e) => this.#pick(b, !e.detail));
    addEventListener('pointerdown', (e) => this.#press(e));
    addEventListener('pointermove', (e) => this.#move(e), { passive: true });
    for (const kind of ['pointerup', 'pointercancel'])
      addEventListener(kind, (e) => this.#down.delete(e.pointerId));
    addEventListener('blur', () => this.#down.clear());
    addEventListener('keydown', (e) => {
      const way = { ArrowLeft: -0.2, ArrowRight: 0.2 }[e.key];
      if (!way || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input, textarea, .apps, .tray'))
        return;
      this.lean = clamp(this.lean + way, -LEAN, LEAN);
      world.wake();
    });
  }
  #pick(button, byKey) {
    const { tool } = button.dataset;
    this.tool = tool;
    for (const b of buttons) b.setAttribute('aria-pressed', b === button);
    if (tool === 'tilt') {
      this.lean = this.lean ? 0 : 0.5;
      button.setAttribute('aria-pressed', !!this.lean);
    } else if (byKey)
      // without a pointer it is poured in the middle of the window
      for (let i = 0; i < 26; i++)
        setTimeout(() => this.pour(innerWidth * 0.62, innerHeight * 0.3, 0, 0, 0.03), i * 33);
    this.world.wake();
  }
  #at(e) {
    const { page, top } = this.world;
    return { x: e.clientX / page.C, y: e.clientY / page.C + top };
  }
  #press(e) {
    if (e.button || e.target.closest?.('a, button, .tray')) return;
    const mouse = e.pointerType === 'mouse';
    if (mouse && e.detail > 1 && e.target.closest?.('p, li')) return; // they are marking words
    const { x, y } = this.#at(e);
    this.world.crew.greet(x, y);
    this.#down.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      dx: 0,
      dy: 0,
      from: e.clientX,
      lean: this.lean,
    });
    if (mouse) {
      e.preventDefault();
      getSelection()?.removeAllRanges();
    }
    this.world.wake();
  }
  #move(e) {
    this.world.crew.pointer = this.#at(e);
    const h = this.#down.get(e.pointerId);
    if (!h) return;
    h.dx = h.dx * 0.6 + e.clientX - h.x;
    h.dy = h.dy * 0.6 + e.clientY - h.y;
    [h.x, h.y] = [e.clientX, e.clientY];
    if (this.tool === 'tilt') this.lean = clamp(h.lean + ((h.x - h.from) / innerWidth) * 1.8, -LEAN, LEAN);
  }
  /* whoever keeps pressing keeps pouring, all along the way the pointer has gone since the last time */
  step(dt) {
    const { S } = this.world.page;
    for (const h of this.#down.values()) {
      const [px, py] = [h.px ?? h.x, h.py ?? h.y];
      const n = Math.min(4, 1 + Math.floor(Math.hypot(h.x - px, h.y - py) / (12 * S)));
      for (let i = 1; i <= n; i++) this.pour(mix(px, h.x, i / n), mix(py, h.y, i / n), h.dx, h.dy, dt / n);
      [h.px, h.py] = [h.x, h.y];
      h.dx *= 0.8;
      h.dy *= 0.8;
    }
  }
  /* at clientX, clientY; dx, dy: how it is moving */
  pour(clientX, clientY, dx, dy, dt) {
    const { tool, world } = this;
    const { grains, crew, hills, page } = world;
    const { S } = page;
    const { x, y } = this.#at({ clientX, clientY });
    this.hue = (this.hue + dt * 13) % 256;
    if (tool === 'tilt') return;
    world.say(`pour-${tool}`, x, { gap: 0.07 });
    if (tool === 'wind') {
      const l = Math.hypot(dx, dy);
      return grains.wind(x, y, 62 * S, {
        strong: 1.15,
        long: 0.09,
        ...(l > 0.5 && { dx: dx / l, dy: dy / l }),
      });
    }
    const [stuff, how, wide, thick] = POURS[tool];
    grains.act(how, x, y, wide * S, stuff, thick, tool === 'seeds' ? 30 : this.hue);
    hills.keep(tool, this.hue, dt);
    crew.pour(tool, this.hue, x, y, world.room(y));
  }
}
