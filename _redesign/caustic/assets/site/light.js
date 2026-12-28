/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words that light can write. A worker (solve.js) works out the glass for each of them; this asks for them, keeps them,
// and lets the light settle into place when they come.
import { calm } from './page.js';
import { NX, NY, pair, solve } from './solve.js';

const FLAT = new Float32Array(NX * NY * 2),
  LAMP = new Uint8Array([255, 219, 167, 255]),
  LIMIT = 18, // the page, its misspellings, and both readings of the five nearest games
  DONE = 5; // the last stage of the work on a word

export class Light {
  constructor(w) {
    this.w = w;
    this.made = new Map();
    this.pending = new Set();
    this.stamp = 0;
    this.none = this.#blank();
  }
  #blank() {
    const { card } = this.w,
      { gl, exact, colour } = card;
    return {
      now: new Float32Array(FLAT),
      goal: null,
      near: 0,
      stage: -1,
      // the same two surfaces twice: one to read number by number, one smooth for the glass that shows them
      a: card.texture(NX, NY, { ...exact, fmt: gl.RG32F, src: gl.RG, data: FLAT }),
      b: card.texture(NX, NY, { fmt: gl.RG16F, src: gl.RG, type: gl.FLOAT, data: FLAT }),
      c: card.texture(1, 1, { ...colour, data: LAMP }),
    };
  }
  // key: its name. what: what to paint (paint.js). first: show it while it is still being worked out
  word(key, aspect, what, first = false) {
    let word = this.made.get(key);
    if (!word) {
      if (this.made.size >= LIMIT) this.#retire();
      word = this.#blank();
      this.made.set(key, word);
    }
    word.stamp = ++this.stamp;
    // A resize changes the shape of a word but not the resolution of its glass.
    // Keep all three surfaces. Let the previous relief catch light until the new one arrives.
    if (word.job?.w !== aspect) {
      word.stage = -1;
      word.job = { key, what, w: aspect, show: first };
      this.pending.add(word);
      this.#next();
    }
    return word;
  }
  #retire() {
    let oldest;
    for (const word of this.made.values()) if (!oldest || word.stamp < oldest.stamp) oldest = word;
    this.pending.delete(oldest);
    this.made.delete(oldest.job.key);
    for (const texture of [oldest.a, oldest.b, oldest.c]) this.w.card.gl.deleteTexture(texture);
  }
  ready(key, aspect) {
    const word = this.made.get(key);
    return word?.stage === DONE && word.job.w === aspect;
  }
  /* Send one job at a time. During a drag, replace pending requests instead of
     solving every intermediate width. The page in view takes precedence. */
  get waiting() {
    return this.pending.size + (this.running ? 1 : 0);
  }
  #next() {
    if (this.running || !this.pending.size) return;
    const here = this.made.get(this.w.to?.key);
    const word = this.pending.has(here) ? here : this.pending.values().next().value;
    this.pending.delete(word);
    this.running = word.job;
    if (this.worker === undefined) this.#hire();
    if (this.worker) this.worker.postMessage([this.running]);
    else this.#alone(this.running);
  }
  #hire() {
    try {
      this.worker = new Worker(new URL('./solve.js', import.meta.url), { type: 'module' });
      this.worker.onmessage = (e) => this.#got(e.data);
      this.worker.onerror = () => {
        this.worker.terminate();
        this.worker = null;
        if (this.running) this.#alone(this.running);
      };
    } catch {
      this.worker = null;
    }
  }
  #alone(job) {
    setTimeout(() => {
      if (this.made.get(job.key)?.job !== job) {
        this.running = null;
        return this.#next();
      }
      const r = solve(job.what, job.w);
      this.#got({ key: job.key, f: pair(r.exact, r.f), c: r.c, st: DONE, mean: r.mean });
    }, 20);
  }
  #got({ key, f, c, st, mean }) {
    const word = this.made.get(key),
      job = this.running,
      { w } = this,
      { gl } = w.card;
    if (st === DONE) {
      this.running = null;
      this.#next();
    }
    if (!word || word.job !== job) return;
    Object.assign(word, { stage: st, goal: f, near: 0, mean });
    gl.bindTexture(gl.TEXTURE_2D, word.c);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 512, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, c);
    if (!calm) return;
    this.#settle(word, 1);
    w.redraw();
  }
  #settle(word, k) {
    const { gl } = this.w.card,
      { now, goal } = word;
    for (let i = 0; i < now.length; i++) now[i] += (goal[i] - now[i]) * k;
    word.near += k;
    if (k >= 1 || word.near > 6) {
      now.set(goal);
      word.goal = null;
    }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    for (const t of [word.a, word.b]) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NX, NY, gl.RG, gl.FLOAT, now);
    }
  }
  // took: seconds that truly went by, so that a slow machine still gets its words soon
  advance(took) {
    for (const word of this.made.values())
      if (word.goal) this.#settle(word, calm ? 1 : 1 - Math.exp(-took * 9));
  }
}
