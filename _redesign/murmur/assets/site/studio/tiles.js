/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The letters of the game on its tiles. The first word stands on the jetty; the late letters hang under a few birds who are on their way
// and never quite arrive, until the bang makes them let go.
import { font, body } from '../faces.js';
import { clamp, rng } from '../kit/shape.js';

const FALL = 1500; // pixels a second, every second
const BOUNCE = 0.34;
const CARRIERS = 3; // birds to a tile
const FAR = 0.86; // how much smaller a tile looks while it is on its way

function paint(letter, late, size, dpr) {
  const c = Object.assign(document.createElement('canvas'), {
    width: Math.ceil(size * dpr),
    height: Math.ceil(size * dpr),
  });
  const x = c.getContext('2d');
  x.scale((size * dpr) / 100, (size * dpr) / 100);
  const block = (left, top, w, h, r, colour) => {
    x.fillStyle = colour;
    x.beginPath();
    x.roundRect(left, top, w, h, r);
    x.fill();
  };
  block(5, 8, 90, 88, 17, late ? '#a86a17' : '#8c8274');
  const g = x.createLinearGradient(0, 4, 0, 86);
  g.addColorStop(0, late ? '#ffd873' : '#fffaf0');
  g.addColorStop(1, late ? '#f0aa35' : '#e4d9c6');
  block(5, 4, 90, 82, 17, g);
  x.strokeStyle = '#ffffffb0';
  x.lineWidth = 2.5;
  x.beginPath();
  x.roundRect(8, 7, 84, 76, 14);
  x.stroke();
  x.fillStyle = '#1b2740';
  x.font = font(68, 700, body);
  x.textAlign = 'center';
  const m = x.measureText(letter);
  x.fillText(letter, 50, 45 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  return c;
}

export class Tiles {
  list = [];
  loose = false; // have the late ones been let go?

  constructor(sprites, tiles) {
    this.sprites = sprites;
    this.tiles = tiles;
    const r = rng(23);
    this.list = tiles.map(({ letter, i, late }) => ({
      letter,
      i,
      late,
      x: 0,
      y: 0,
      vy: 0,
      turn: 0,
      spin: 0,
      own: r(),
      slot: i,
      sprite: sprites.make(document.createElement('canvas')),
    }));
  }
  layout(view) {
    const n = this.list.length;
    if (!n) return;
    const from = view.step ? view.w - view.jetty + 10 : view.w - view.jetty + view.duo * 2.6;
    const room = view.w - from - (view.wide ? 20 : 10);
    this.size = Math.min(view.step ? view.step - 4 : view.duo * 0.5, room / n);
    this.view = view;
    this.from = from + (view.step ? 0 : Math.max(0, (room - this.size * n) / 2));
    for (const t of this.list) {
      t.sprite.canvas = paint(t.letter, t.late, this.size, view.dpr);
      this.sprites.update(t.sprite);
      Object.assign(t.sprite, { w: this.size, h: this.size, water: view.water });
      this.#home(t);
    }
  }
  #slot(t) {
    return [this.from + t.slot * this.size, this.view.deck + this.view.step - this.size];
  }
  // where a late tile hangs while its birds are still on the way
  #far(t, time) {
    const { w, h, wide } = this.view;
    const late = this.list.filter((q) => q.late);
    const i = late.indexOf(t);
    const swing = [Math.sin(time * 0.35 + t.own * 6) * (wide ? 10 : 4), Math.sin(time * 1.3 + t.own * 9) * 4];
    if (wide)
      return [
        w * (0.4 + (0.16 * i) / Math.max(1, late.length - 1)) + swing[0],
        h * (0.67 + Math.sin(i * 2.4) * 0.018) + swing[1],
      ];
    // in a tall window they come in two rows, beside the robot
    const columns = Math.ceil(late.length / 2);
    const x = 0.915 * w - this.size * (columns - (i % columns)) * 1.25;
    return [
      x + swing[0],
      this.view.deck - this.view.duo * (i < columns ? 1.36 : 0.6) + (i % 2) * 5 + swing[1],
    ];
  }
  #home(t) {
    [t.x, t.y] = t.late && !this.loose ? this.#far(t, 0) : this.#slot(t);
    t.vy = t.turn = t.spin = 0;
    t.free = false;
  }
  // everything in place at once
  settle() {
    this.list.forEach((t) => this.#home(t));
  }
  // the bang: the birds let go, the ones on the boards jump. order: a new order for the letters, or none
  bang(order = null) {
    const first = !this.loose;
    this.loose = true;
    order?.forEach((which, slot) => (this.list[which].slot = slot));
    for (const t of this.list) {
      t.free = true;
      t.vy = first && t.late ? -120 : -420 - t.own * 260;
      t.spin = (t.own - 0.5) * 9;
    }
  }
  // back to how it was before
  reset() {
    this.loose = false;
    this.list.forEach((t) => (t.slot = t.i));
  }

  // show: how much of all this there is, 0 to 1. Calls landed(x) whenever one hits the boards
  step(dt, time, show, landed) {
    for (const t of this.list) {
      const [x, y] = t.late && !this.loose ? this.#far(t, time) : this.#slot(t);
      if (t.free) {
        t.vy += FALL * dt;
        t.y += t.vy * dt;
        t.x += (x - t.x) * Math.min(1, dt * 5);
        t.turn += t.spin * dt;
        if (t.y > y && t.vy > 0) {
          t.y = y;
          landed?.(t.x, Math.abs(t.vy) / 900);
          t.vy *= -BOUNCE;
          t.spin *= 0.4;
          if (Math.abs(t.vy) < 70) t.free = false;
        }
      } else {
        t.x += (x - t.x) * Math.min(1, dt * 4);
        t.y += (y - t.y) * Math.min(1, dt * 4);
        t.turn *= Math.exp(-dt * 12);
      }
      const hanging = t.late && !this.loose;
      const small = hanging ? FAR : 1;
      Object.assign(t.sprite, {
        x: t.x + (this.size * (1 - small)) / 2,
        y: t.y,
        w: this.size * small,
        h: this.size * small,
        turn: t.turn + (hanging ? Math.sin(time * 1.6 + t.own * 6) * 0.09 : 0),
        solid: clamp(show) * (hanging ? 0.92 : 1),
        water: hanging ? 0 : this.view.water,
      });
    }
    return this.list.map((t) => t.sprite);
  }
  // the birds that carry the late ones, for near.js
  carriers(time, show) {
    if (this.loose || show < 0.02 || !this.list.length) return [];
    const s = this.size * FAR;
    return this.list
      .filter((t) => t.late)
      .flatMap((t) =>
        Array.from({ length: CARRIERS }, (_, i) => ({
          x:
            t.x +
            this.size / 2 +
            (i - (CARRIERS - 1) / 2) * s * 0.62 +
            Math.sin(time * 2.1 + i * 2 + t.own * 5) * 2,
          y: t.y - s * (0.62 + 0.24 * (i % 2)) + Math.sin(time * 2.7 + i * 1.7 + t.own * 4) * 2,
          head: [0.9, -0.12, 0.5],
          roll: 0.35,
          beat: time * (15 + i) + t.own * 20 + i * 2,
          size: s * 0.72,
          show,
        })),
      );
  }
  // the threads they hang by: pairs of ends, for net.js to draw
  threads(birds) {
    return birds.map((b, i) => {
      const t = this.list.filter((q) => q.late)[Math.floor(i / CARRIERS)];
      return [b.x, b.y, t.x + this.size / 2, t.y + 3];
    });
  }
}
