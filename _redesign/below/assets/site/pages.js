/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sheets' paint, on three big square pages that stay on the graphics card.
// The first page keeps everything small, for whatever is far away, and the two characters. The other two hold, in full size,
// what hangs in the two places that are nearest: when a place is left behind its page is painted over with the next one.
// Painting goes on in a few workers, what matters most first, and what comes back is put on its page a few pieces at a time.
import { paintThing } from './painter.js';

export const LEVELS = { small: 4, sharp: 5 }; // pictures of each thing, every one half as big as the last
const PAD = { small: 8, sharp: 16 }; // empty dots round a thing: at the smallest picture that is still one
const SMALL = [30, 8]; // dots for a unit on the first page: at most, at least
const BUDGET = 5; // milliseconds a frame for putting pictures on their pages
// milliseconds: where a frame takes this long the picture is made without a graphics card. While there is painting to do, it waits a few turns after every frame
const STARVED = { gap: 90, rest: 6 };
const SHARE = 0.2; // or this share of the time a frame takes, where frames are slow
const EASELS = 2; // that many workers, unless the machine has fewer hands to spare
const AHEAD = 2; // jobs a worker has with it, so that it doesn't wait for a page that is busy drawing

const release = (pictures) => {
  for (const p of pictures ?? [])
    if (p.close) p.close();
    else p.width = p.height = 1;
};
// The completed pictures can otherwise grow to the size of an entire
// street while the graphics card is busy. Limit how much waits to upload.
const WAITING = 950000;

// puts boxes on a square of size in rows, returning the last row or false
const pack = (list, size, top = 0) => {
  const rows = [];
  let end = top;
  for (const it of [...list].sort((a, b) => b.h - a.h)) {
    if (it.w > size) return false;
    let best = null;
    for (const r of rows) if (it.h <= r.h && r.x + it.w <= size && (!best || r.h < best.h)) best = r;
    if (!best) {
      best = { y: end, h: it.h, x: 0 };
      rows.push(best);
      end += it.h;
      if (end > size) return false;
    }
    Object.assign(it, { x: best.x, y: best.y });
    best.x += it.w;
  }
  return end;
};
const sized = (t, dots, pad, size) => {
  const [x0, y0, x1, y1] = t.box;
  const d = Math.min(dots, (size - 2 * pad) / Math.max(x1 - x0, y1 - y0));
  const up = (v) => Math.ceil((v * d + 2 * pad) / pad) * pad;
  return { thing: t, dots: d, w: up(x1 - x0), h: up(y1 - y0) };
};

// what the painter has to know about a job
const asked = ({ thing: { recipe }, dots, pad, w, h, levels, also }) => ({
  recipe,
  dots,
  pad,
  w,
  h,
  levels,
  also: also && asked(also),
});

export class Pages {
  constructor(glass, size, count = 3) {
    Object.assign(this, {
      glass,
      size,
      small: new Map(),
      slots: [null, null],
      queue: [],
      done: [],
      id: 0,
      easels: [],
      focus: 0,
      rest: 0,
    });
    glass.pages(size, count, LEVELS.sharp);
    this.pending = 0;
    this.workers = typeof OffscreenCanvas !== 'undefined' && typeof Worker !== 'undefined' && glass.trusts();
  }
  start() {
    if (!this.workers || this.easels.length || this.closed) return;
    const many = Math.max(1, Math.min(EASELS, (navigator.hardwareConcurrency || 4) - 2));
    try {
      for (let i = 0; i < many; i++) this.easels.push(this.easel());
    } catch {
      this.workers = false;
    }
  }
  easel() {
    const easel = new Worker(new URL('./easel.js', import.meta.url), { type: 'module' });
    easel.jobs = [];
    easel.onmessage = ({ data }) => this.back(easel, data);
    // no worker after all: go on in the page
    easel.onerror = easel.onmessageerror = (event) => {
      event.preventDefault();
      if (!this.easels.includes(easel)) return;
      this.workers = false;
      easel.terminate();
      this.easels = this.easels.filter((o) => o !== easel);
      this.queue.unshift(...easel.jobs.flatMap((j) => [j, j.also].filter(Boolean)));
      this.next();
    };
    return easel;
  }
  restBrushes() {
    clearTimeout(this.later);
    for (const easel of this.easels) easel.terminate();
    this.easels.length = 0;
  }
  close() {
    this.closed = true;
    this.restBrushes();
    for (const { pictures } of this.done) release(pictures);
    this.pending = 0;
    Object.assign(this, { easels: [], queue: [], done: [] });
  }
  // the first page: the crew's drawings in full size, and every other thing small. `crew`, `things`: [{ thing, base, z }, …], see `turn`
  keepSmall(crew, things, dots) {
    const fit = (list, d) => list.map((it) => ({ ...it, ...sized(it.thing, d, PAD.small, this.size) }));
    // First ensure even the entire cast and the farthest scenery
    // fit together. Then spend the remainder on sharper details.
    let scale = dots,
      people,
      top,
      list;
    const others = (d) => fit(things, d);
    let [a, b] = SMALL;
    for (let pass = 0; pass < 14; pass++) {
      people = fit(crew, scale);
      top = pack(people, this.size);
      list = others(b);
      if (top !== false && pack(list, this.size, top) !== false) break;
      scale *= 0.82;
      if (pass === 12) b = 2;
    }
    for (let i = 0; i < 7; i++) {
      const d = i ? (a + b) / 2 : a,
        test = others(d);
      if (pack(test, this.size, top) !== false) {
        list = test;
        if (!i) break;
        b = d;
      } else a = d;
    }
    this.ask([...people, ...list], 0, this.small, LEVELS.small, PAD.small);
  }
  // what hangs in place `n`: [{ thing, dots, sharp, base, z }, …]. The ones on the depth in focus get what they want, the rest what is left
  hold(n, wants) {
    const slot = n % 2;
    if (this.slots[slot]?.n === n) return;
    const kept = new Map();
    this.queue = this.queue.filter((j) => j.page !== slot + 1);
    let [a, b] = [0, 1];
    let list = [];
    for (let i = 0; i < 7; i++) {
      const f = i ? (a + b) / 2 : 1;
      const now = wants.map((it) => ({
        ...it,
        ...sized(it.thing, it.dots * (it.sharp ? f ** 0.35 : f), PAD.sharp, this.size),
      }));
      if (pack(now, this.size)) {
        list = now;
        a = f;
        if (f === 1) break;
      } else b = f;
    }
    this.slots[slot] = { n, kept, list };
    this.ask(list, slot + 1, kept, LEVELS.sharp, PAD.sharp);
  }
  // can one see all there is to read in place `n`?
  legible(n) {
    const s = this.slots[n % 2];
    return (
      s?.n === n &&
      s.list.every((it) => it.base >= 0 || s.kept.has(it.thing.key) || this.small.has(it.thing.key))
    );
  }
  ask(list, page, into, levels, pad) {
    this.queue.push(...list.map((it) => ({ ...it, id: ++this.id, page, into, levels, pad })));
    this.turn(this.focus);
    this.next();
  }
  // the eye is in focus at depth `z` now: what hangs near it is painted first
  turn(z) {
    this.focus = z;
    for (const j of this.queue) j.rank = j.base + (j.z ? Math.min(...j.z.map((v) => Math.abs(v - z))) : 0);
    this.queue.sort((a, b) => a.rank - b.rank);
  }
  // the next job there is. A small picture of a thing that is painted large now is made from that one
  take() {
    const job = this.queue.shift();
    const i = job?.page ? this.queue.findIndex((j) => !j.page && j.thing === job.thing) : -1;
    if (i >= 0) [job.also] = this.queue.splice(i, 1);
    return job;
  }
  next() {
    if (this.closed) return;
    if (this.queue.length) {
      if (document.hidden || this.pending >= WAITING) return;
      clearTimeout(this.later);
      this.start();
    } else {
      if (this.easels.length && this.easels.every((e) => !e.jobs.length) && !this.later)
        this.later = setTimeout(() => this.restBrushes(), 12000);
      return;
    }
    this.later = 0;
    for (let n = 0; n < AHEAD; n++)
      for (const easel of this.easels) {
        if (easel.jobs.length > n || !this.queue.length) continue;
        const job = this.take();
        easel.jobs.push(job);
        easel.postMessage(asked(job));
      }
  }
  back(easel, { pictures, small }) {
    if (this.closed || !this.easels.includes(easel)) {
      release(pictures);
      release(small);
      return;
    }
    this.finished(easel.jobs.shift(), pictures, small);
    this.next();
  }
  finished(job, pictures, small) {
    if (small) this.finished(job.also, small);
    if (job.page && this.slots[job.page - 1]?.kept !== job.into) {
      release(pictures);
      return;
    }
    this.pending += job.w * job.h;
    this.done.push({ job, pictures });
  }
  // leave this turn out, so that the painters get on? `gap`: milliseconds since the last one
  waits(gap) {
    if (this.rest-- > 0) return true;
    this.rest = gap > STARVED.gap && !this.idle ? STARVED.rest : 0;
    return false;
  }
  // once a frame, `gap` seconds after the last. `all`: whatever it takes
  tick(time, gap = 0, all = false) {
    if (this.queue.length) this.next();
    const from = performance.now();
    const budget = Math.max(BUDGET, gap * 1000 * SHARE);
    do {
      if (!this.easels.length && !this.done.length && this.queue.length) {
        const job = this.take();
        const { pictures, small } = paintThing(asked(job));
        this.finished(job, pictures, small);
      }
      const one = this.done.shift();
      if (!one) return;
      const { job, pictures } = one;
      // the page may have gone to another place in the meantime
      this.pending -= job.w * job.h;
      if (this.queue.length) this.next();
      if (job.page && this.slots[job.page - 1]?.kept !== job.into) {
        release(pictures);
        continue;
      }
      this.glass.put(job.page, job.x, job.y, pictures);
      const { size } = this;
      const { box, key } = job.thing;
      const [bx, by] = [box[0] - job.pad / job.dots, box[1] - job.pad / job.dots];
      job.into.set(key, {
        page: job.page,
        uv: [job.x / size, job.y / size, (job.x + job.w) / size, (job.y + job.h) / size],
        box: [bx, by, bx + job.w / job.dots, by + job.h / job.dots],
        dots: job.dots,
        born: job.into.get(key)?.born ?? time,
      });
    } while (all || performance.now() - from < budget);
  }
  get idle() {
    return !this.queue.length && !this.done.length && this.easels.every((e) => !e.jobs.length);
  }
  // the best picture there is of a thing that needs `dots` for a unit
  find(t, dots) {
    const small = this.small.get(t.key);
    if (small && small.dots >= dots * 0.8) return small;
    const [a, b] = this.slots.map((s) => s?.kept.get(t.key));
    const best = a && b ? (a.dots > b.dots ? a : b) : (a ?? b);
    return best ?? small ?? null;
  }
}
