/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// No graphics card. Keep scrolling, links and the app selector live while
// a single worker prints the view closest to the visitor, then the rest.
import { whenIdle } from '../visible.js';
import { apps } from '../apps.js';
import { loops, outline } from '../marks.js';
import { speller } from '../words.js';

export class Paper {
  constructor(canvas, stops, seen) {
    this.stops = stops;
    this.seen = seen;
    this.g = canvas.getContext('2d');
    this.tracing = document.querySelector('.easel svg');
    this.pending = new Set();
    this.useWorker = typeof Worker === 'function';
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.rest();
      else this.next();
    });
  }
  trace() {
    // Leave the current drawing on the easel while a print is prepared.
    if (!this.tracing || !apps.app) return;
    this.tracing.querySelector('path').setAttribute('d', outline(apps.app));
    this.tracing.style.display = 'block';
  }
  size(width, height) {
    this.rest();
    this.g.canvas.width = width;
    this.g.canvas.height = height;
  }
  reset(stops, unit, soft, fold) {
    this.plan = {
      stops,
      unit,
      soft,
      fold,
      pageWidth: innerWidth,
      width: this.g.canvas.width,
      list: apps.list,
      spell: apps.list.indexOf(speller),
    };
    this.stops.forEach((el) => el.classList.remove('printed'));
    if (this.tracing) {
      const e = stops.find((s) => s.easel).easel;
      this.tracing.style.width = Math.min(e.w, e.h) * unit * 0.72 + 'px';
      this.trace();
    }
  }
  draw(words, i) {
    this.words = words;
    if (i === undefined) this.stops.forEach((_, index) => this.pending.add(index));
    else {
      this.pending.add(i);
      this.first = i;
    }
    this.next();
  }
  rest() {
    clearTimeout(this.timer);
    this.worker?.terminate();
    this.worker = null;
    this.printer = null;
    if (this.job) this.pending.add(this.job.i);
    this.job = null;
  }
  next() {
    if (this.job || !this.pending.size || document.hidden) return;
    clearTimeout(this.timer);
    const now = this.first ?? this.seen();
    this.first = null;
    const i = [...this.pending].sort((a, b) => Math.abs(a - now) - Math.abs(b - now))[0];
    const { unit, stops, soft, fold } = this.plan;
    const top = stops[i].top * unit;
    const bottom = top + stops[i].h * unit;
    const words = this.words
      .filter((b) => b[3] >= top - soft && b[1] <= bottom + soft)
      .map(([x, y, u, v]) => [x, y - top, u, v - top]);
    const job = (this.job = { i, words, which: apps.at ?? 0, path: apps.app ? loops(apps.app, 2) : null });
    this.pending.delete(i);
    const finish = (image) => {
      if (this.job !== job) return;
      this.job = null;
      if (!this.pending.has(i)) {
        this.g.putImageData(image, 0, Math.round(top * fold));
        this.stops[i].classList.add('printed');
        if (stops[i].easel && this.tracing && job.which === apps.at) this.tracing.style.display = 'none';
      }
      if (this.pending.size) this.next();
      else {
        this.done?.();
        this.done = null;
        // Release both the geometry and the worker after a run of taps.
        this.timer = setTimeout(() => this.rest(), 8000);
      }
    };
    // On browsers without module workers, keep the same painter. Yield
    // between views and cancel any outdated layout before making the next.
    const local = async () => {
      if (this.job !== job) return;
      this.useWorker = false;
      this.worker?.terminate();
      this.worker = null;
      const { Printer } = await import('./printer.js');
      if (this.job !== job) return;
      whenIdle(
        () => {
          if (this.job !== job) return;
          this.printer ??= new Printer(this.plan);
          finish(this.printer.paint(job));
        },
        { timeout: 180 },
      );
    };
    if (!this.useWorker) return local();
    try {
      if (!this.worker) {
        this.worker = new Worker(new URL('./press.js', import.meta.url), { type: 'module' });
        job.plan = this.plan;
      }
      this.worker.onmessage = ({ data }) => finish(data);
      this.worker.onerror = (event) => {
        event.preventDefault();
        local();
      };
      this.worker.postMessage(job);
    } catch {
      local();
    }
  }
}
