/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Paints the picture of an app out of windows. The inside is laid in rows, like tiles on a roof, spreading from the place where it caught it;
// then a brighter pen goes round the edges.
import { draw, loops } from './marks.js';
import { ink } from './hues.js';
import { clamp } from './kit/shape.js';

const LONG = 1.5; // seconds for a whole picture
const FADE = 0.55; // seconds until the old one is forgotten
const ROW = { gap: 13, w: 30, h: 21, step: 6 }; // the rows of the inside, in dots
const EDGE = { w: 25, h: 18, step: 4 }; // the pen of the outline

export class Painter {
  constructor(screen, sound) {
    this.screen = screen;
    this.sound = sound;
    this.jobs = [];
    this.count = 0;
  }
  // the whole list of copies for one app, in the order they are laid
  plan(app, box, seed, hue) {
    const [cx, cy, size] = box;
    const n = Math.round(size);
    const c = Object.assign(document.createElement('canvas'), { width: n, height: n });
    const x = c.getContext('2d', { willReadFrequently: true });
    draw(x, app, n / 2, n / 2, n);
    const px = x.getImageData(0, 0, n, n).data;
    const inside = (a, b) => px[(Math.round(b) * n + Math.round(a)) * 4 + 3] > 127;
    const left = cx - size / 2;
    const top = cy - size / 2;
    const out = [];
    for (let y = ROW.gap / 2, row = 0; y < n - 2; y += ROW.gap, row++)
      for (let a = 2; a < n - 2; a += ROW.step) {
        const b = row % 2 ? n - 1 - a : a;
        if (!inside(b, y)) continue;
        const far = Math.hypot(left + b - seed[0], top + y - seed[1]) / size;
        out.push({
          at: far * 0.62 + row * 0.0004,
          x: left + b,
          y: top + y,
          w: ROW.w,
          h: ROW.h,
          hue: hue + (y / n) * 0.3 + (b / n) * 0.08,
          dim: 0.7,
          row,
        });
      }
    // from the top down, so that every row covers the foot of the one above
    out.sort((p, q) => p.at - q.at);
    let last = 0;
    for (const loop of loops(app, 0.5)) {
      let was = null;
      let run = 0;
      loop.concat([loop[0]]).forEach(([u, v], i) => {
        const p = [cx + u * size, cy - v * size];
        if (was) run += Math.hypot(p[0] - was[0], p[1] - was[1]);
        was = p;
        if (run < EDGE.step && i) return;
        run = 0;
        out.push({
          at: 0.5 + (i / loop.length) * 0.5,
          x: p[0],
          y: p[1],
          w: EDGE.w,
          h: EDGE.h,
          hue: hue + 0.42 + (i / loop.length) * 0.35,
          dim: 1,
          row: 90 + last,
        });
      });
      last++;
    }
    return out.sort((p, q) => p.at - q.at);
  }
  // `over` says that there is a picture already, which has to go first
  start(app, box, seed, { over = false, now = false } = {}) {
    this.jobs.length = 0;
    this.box = box;
    if (!app) return;
    const hue = 0.08 + ((this.count++ * 0.37) % 1);
    const job = { plan: this.plan(app, box, seed, hue), i: 0, t: 0, fade: over ? 0 : 1, box, seed };
    this.jobs.push(job);
    if (now) this.advance(job, 99);
  }
  advance(job, dt) {
    job.t += dt;
    if (job.fade < 1) {
      const was = job.fade;
      job.fade = clamp(job.t / FADE);
      const [cx, cy, size] = job.box;
      this.screen.healDots(cx, cy, size * 0.8, was, job.fade);
    }
    const k = (job.t - (job.fade < 1 ? FADE : 0) * 0.5) / LONG;
    while (job.i < job.plan.length && job.plan[job.i].at <= k) {
      const p = job.plan[job.i++];
      this.screen.stamp(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, ink(p.hue), { dim: p.dim, shade: 0.2 });
      if (job.i % 90 === 0) this.sound('open', p.x, 0.35, k);
    }
  }
  tick(dt) {
    const job = this.jobs[0];
    if (!job) return;
    this.advance(job, dt);
    if (job.i >= job.plan.length && job.fade >= 1) this.jobs.shift();
  }
}
