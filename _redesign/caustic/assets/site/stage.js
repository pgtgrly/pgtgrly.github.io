/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture of that moving light: painted on a small canvas, then thrown on the table through rippling water (shaders/drawn.js).
import { clamp } from './kit/shape.js';
import { apps } from './apps.js';
import { crack, dog, penguin, robot } from './figures.js';
import { DRAWN } from './shaders/drawn.js';

const PAST = [0.16, 0.02], // how far it goes past the box of the words, to the sides and at the top
  DOWN = 0.7; // and how much of the box it covers

export class Stage {
  constructor(w) {
    this.w = w;
    const { card } = w;
    this.program = card.make(DRAWN);
    this.canvas = document.createElement('canvas');
    this.x = this.canvas.getContext('2d');
    this.texture = card.texture(1, 1, { ...card.colour, ...card.small });
    this.sparks = [];
  }
  fit() {
    const { w } = this,
      g = w.studio.spot;
    this.k = Math.min(1.5, w.dpr) * (w.card.soft && !w.calm ? 0.8 : 1);
    this.canvas.width = Math.max(8, Math.round(g.w * (1 + PAST[0] * 2) * this.k));
    this.canvas.height = Math.max(8, Math.round(g.h * (DOWN + PAST[1]) * this.k));
    this.old = true;
  }
  advance(dt) {
    const { studio } = this.w,
      at = studio.spark;
    if (at)
      for (let i = 0; i < 2; i++) {
        const a = Math.random() * 7,
          v = 0.04 + Math.random() * 0.16;
        this.sparks.push({ x: at[0], y: at[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.35 });
      }
    for (const s of this.sparks) {
      s.t -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    this.sparks = this.sparks.filter((s) => s.t > 0).slice(-70);
  }
  // everything on the box of the words, whose height is 1
  #paint() {
    const { x, canvas, w } = this,
      { duo, studio } = w,
      g = studio.spot,
      a = g.w / g.h,
      tall = Math.min(0.355, a * (w.place.phone ? 0.33 : 0.36)) / 34, // one unit of a figure
      put = (u, v, size, face, f) => {
        x.save();
        x.translate(u * a, v);
        x.scale(size * face, size);
        f();
        x.restore();
      };
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.setTransform(g.h * this.k, 0, 0, g.h * this.k, g.w * PAST[0] * this.k, g.h * PAST[1] * this.k);
    // the fine lines of the mark, as long as the rest of it is there
    const [mx, my, mr] = studio.mark;
    x.globalAlpha = clamp((w.to.g === g ? w.s : 0) + (w.from.g === g ? 1 - w.s : 0) - studio.crack * 2);
    if (studio.letters || !studio.app) put(mx / a, my, mr, 1, () => crack(x));
    x.globalAlpha = 1;
    put(duo.stands, 0.475, tall, 1, () => robot(x, duo.robot));
    if (apps.app?.guest === 'fizz' && !studio.later) {
      // on top of the letters, as on a floe
      const drift = Math.sin(duo.t * 0.35) * 0.2;
      put(0.5 + drift, 0.612 + 0.004 * Math.sin(duo.t * 1.7), tall * 0.8, 1, () => penguin(x, duo.bird));
    }
    const near = 0.94 + (duo.at.y - 0.47) * 0.5;
    put(duo.at.x, duo.at.y, tall * near, duo.at.face, () => dog(x, duo.dog));
    this.#fuse(x);
  }
  #fuse(x) {
    const at = this.w.studio.spark,
      dot = (u, v, size, c) => {
        x.fillStyle = c;
        x.beginPath();
        x.arc(u, v, size, 0, 7);
        x.fill();
      };
    for (const s of this.sparks) dot(s.x, s.y, 0.0028 + s.t * 0.006, '#ffd48c');
    if (at) dot(...at, 0.013 + 0.004 * Math.sin(this.w.t * 40), '#fff6e0');
  }
  // light upon light: called while the light of the words is being drawn
  shine() {
    const { w } = this,
      { card, place, studio } = w,
      g = studio.spot;
    if (!studio.near) return;
    // thirty pictures a second are enough for them
    if (w.t - (this.last ?? -1) > 0.03 || this.old || w.calm) {
      this.last = w.t;
      this.old = false;
      this.#paint();
      card.send(this.texture, this.canvas);
      card.soften(this.texture);
    }
    const box = [
        g.x - g.w * PAST[0],
        g.y - w.sy - g.h * PAST[1],
        g.w * (1 + PAST[0] * 2),
        g.h * (DOWN + PAST[1]),
      ],
      { W, H, U } = place;
    card.add();
    card.use(this.program);
    card.set({
      uAt: box,
      uR: [W, H],
      uT: w.calm && !w.pinned ? 3 : w.t,
      uU: U,
      uGain: 1.7,
      uPool: place.edges[2] - w.sy,
    });
    card.textures({ tD: this.texture });
    card.draw([box[0] / W, 1 - (box[1] + box[3]) / H, (box[0] + box[2]) / W, 1 - box[1] / H]);
  }
}
