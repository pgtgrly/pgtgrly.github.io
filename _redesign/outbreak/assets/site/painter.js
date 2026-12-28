/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Paints the picture of an app out of windows. The inside is laid in rows, like tiles on a roof, spreading from the place where it caught it;
// then a brighter pen goes round the edges.
import { draw, loops, outline } from './marks.js';
import { ink } from './hues.js';
import { clamp } from './kit/shape.js';

const LONG = 0.46; // seconds for a whole picture
const FADE = 0.12; // seconds until the old one is forgotten
const ROW = { gap: 13, w: 30, h: 21, step: 6 }; // the rows of the inside, in dots
const EDGE = { w: 25, h: 18, step: 4 }; // the pen of the outline

export class Painter {
  constructor(screen, sound) {
    this.screen = screen;
    this.sound = sound;
    this.jobs = [];
    this.count = 0;
    this.plate = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    this.kept = new Map();
  }
  // the whole list of copies for one app, in the order they are laid
  // Choose a path through the miniature windows that suits the game.
  spread(motion, u, v) {
    if (motion === 'orbit') return ((Math.atan2(u, -v) / Math.PI) * 0.5 + 1) % 1;
    if (motion === 'pour') return 0.5 + 0.88 * v + 0.05 * Math.sin(16 * u);
    if (motion === 'attract') return 1 - Math.abs(u) * 1.8 - 0.2 * Math.abs(v);
    return Math.hypot(u, v) * 1.52;
  }
  plan(app, box) {
    const [cx, cy, size] = box,
      n = Math.max(2, Math.round(size)),
      key = outline(app) + ' ' + app.motion + ' ' + box;
    if (this.kept.has(key)) return this.kept.get(key);
    const hue = { pour: 0.32, attract: 0.94, orbit: 0.56, pop: 0.04 }[app.motion] ?? 0.15;
    const x = this.plate;
    if (x.canvas.width !== n || x.canvas.height !== n) x.canvas.width = x.canvas.height = n;
    else x.clearRect(0, 0, n, n);
    const fit = clamp(n / 330, 0.54, 1.12);
    draw(x, app, n / 2, n / 2, n);
    const px = x.getImageData(0, 0, n, n).data;
    const inside = (a, b) => px[(Math.round(b) * n + Math.round(a)) * 4 + 3] > 127;
    const left = cx - size / 2;
    const top = cy - size / 2;
    const out = [];
    for (let y = ROW.gap * fit * 0.5, row = 0; y < n - 2; y += ROW.gap * fit, row++)
      for (let a = 2; a < n - 2; a += ROW.step * fit) {
        const b = row % 2 ? n - 1 - a : a;
        if (!inside(b, y)) continue;
        const far = clamp(this.spread(app.motion, b / n - 0.5, y / n - 0.5));
        out.push({
          at: far * 0.62 + row * 0.0004,
          x: left + b,
          y: top + y,
          w: ROW.w * fit,
          h: ROW.h * fit,
          tint: ink(hue + (y / n) * 0.22 + (b / n) * 0.07),
          dim: 0.7,
          row,
        });
      }
    let last = 0;
    for (const loop of loops(app, 1.1)) {
      let was = null;
      let run = 0;
      loop.concat([loop[0]]).forEach(([u, v], i) => {
        const p = [cx + u * size, cy - v * size];
        if (was) run += Math.hypot(p[0] - was[0], p[1] - was[1]);
        was = p;
        if (run < EDGE.step * fit && i) return;
        run = 0;
        out.push({
          at: 0.5 + (i / loop.length) * 0.5,
          x: p[0],
          y: p[1],
          w: EDGE.w * fit,
          h: EDGE.h * fit,
          tint: ink(hue + 0.31 + (i / loop.length) * 0.29),
          dim: 1,
          row: 90 + last,
        });
      });
      last++;
    }
    out.sort((p, q) => p.at - q.at);
    if (this.kept.size >= 4) this.kept.delete(this.kept.keys().next().value);
    this.kept.set(key, out);
    return out;
  }
  // `over` says that there is a picture already, which has to go first
  start(app, box, seed, { over = false, now = false } = {}) {
    this.jobs.length = 0;
    this.box = box;
    if (!app) return;
    this.count++;
    const job = { plan: this.plan(app, box), i: 0, t: 0, fade: over ? 0 : 1, over, box, seed };
    this.jobs.push(job);
    if (now) this.tick(99);
  }
  advance(job, dt) {
    job.t += dt;
    if (job.fade < 1) {
      const was = job.fade;
      job.fade = clamp(job.t / FADE);
      const [cx, cy, size] = job.box;
      this.screen.healDots(cx, cy, size * 0.8, was, job.fade);
    }
    // The erase pass affects the whole disc. Keep its final sweep from
    // biting holes into a newly laid row of windows.
    const k = (job.t - (job.over ? FADE : 0)) / LONG;
    while (job.i < job.plan.length && job.plan[job.i].at <= k) {
      const p = job.plan[job.i++];
      this.screen.stamp(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, p.tint, {
        dim: p.dim,
        shade: 0.24,
        dye: p.dim === 1 ? 0.58 : 0.4,
      });
      if (dt < 1 && job.i % 150 === 0) this.sound('open', p.x, 0.35, k);
    }
  }
  tick(dt) {
    const job = this.jobs[0];
    if (!job) return;
    this.advance(job, dt);
    if (job.i >= job.plan.length && job.fade >= 1) this.jobs.shift();
  }
}
