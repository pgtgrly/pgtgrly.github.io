/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Sound for a page: one button, one set of buses, music that plays itself, and effects.
// A design writes only what is its own: a tune (`music`) and a list of noises (`effects`).
//
//   export const sound = new Sound({
//     room: { size: 1.8, wet: 0.25 },                     the space it is heard in: seconds of echo, how much of it
//     bright: 5,                                          how much to lift the top, in decibels; less for harsh sounds
//     places: { sea: { what: 'sea', gain: 0.08 } },       steady background noises
//     music: song({ … }),                                 see score.js; or { bpm, steps, play(step, when, band) { band.pluck(…) } }
//     effects: { knock: (band, when, o) => band.tap(when, { what: 'wood', gain: o.gain }) },
//     opens: { play: 'knock', wait: 1.5 },                 a noise that is heard first when the sound comes on; the music waits that long
//   });
//   sound.play('knock', { gain: 0.5, pan: -0.3 });       also: pitch, wait (seconds until it sounds), gap (least time between two)
//   sound.mood(2);                                        where the visitor is; read it in `play` as band.mood
//
// Nothing is made, and nothing is heard, until the visitor presses the button (`[data-sound]` in the page).
// The choice lasts for this tab. In another world in the same tab a tap starts it again. It stops when the tab is hidden.
import { output, reachable, resumeOutput, pauseOutput, outputLife } from './page.js';
import * as voices from './voices.js';
import { dice } from './theory.js';

const KEY = 'sound';
const LOOK = 0.18; // how far ahead notes are written, in seconds
const recall = () => {
  try {
    return sessionStorage.getItem(KEY) === 'on';
  } catch {
    return false;
  }
};
const remember = (on) => {
  try {
    sessionStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {
    /* private window: the choice lasts as long as the page */
  }
};

/* One context's worth of wiring: music and effects each on a bus, a shared echo, and a limiter so nothing can hurt. */
class Desk {
  constructor(ctx, { room = {}, level = 0.8, musicLevel = 0.6, effectLevel = 0.9, bright = 5 }) {
    this.ctx = ctx;
    this.out = ctx.createGain();
    this.out.gain.value = level;
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -8;
    limit.knee.value = 6;
    limit.ratio.value = 14;
    limit.attack.value = 0.002;
    limit.release.value = 0.16;
    // phones and laptops play little below 150 Hz: give that room to the part of the sound they do play
    const tone = (type, hz, gain) => new BiquadFilterNode(ctx, { type, frequency: hz, gain });
    this.out
      .connect(tone('highpass', 32, 0))
      .connect(tone('lowshelf', 170, -2.5))
      .connect(tone('highshelf', 2200, bright))
      .connect(limit)
      .connect(ctx.destination);
    this.echo = this.#echo(room);
    this.music = this.#bus(musicLevel, room.wet ?? 0.2);
    this.effects = this.#bus(effectLevel, (room.wet ?? 0.2) * 0.8);
  }
  #bus(gain, wet) {
    const b = this.ctx.createGain();
    const send = this.ctx.createGain();
    b.gain.value = gain;
    send.gain.value = wet;
    b.connect(this.out);
    b.connect(send).connect(this.echo);
    return b;
  }
  // a room that was never recorded: noise that fades, and loses its top as it goes
  #echo({ size = 1.4, dull = 0.5 }) {
    const c = this.ctx.createConvolver();
    const n = Math.ceil(this.ctx.sampleRate * size);
    const b = this.ctx.createBuffer(2, n, this.ctx.sampleRate);
    for (const side of [0, 1]) {
      const r = dice(11 + side * 7);
      const d = b.getChannelData(side);
      let low = 0;
      for (let i = 0; i < n; i++) {
        const t = i / n;
        low += (r() * 2 - 1 - low) * (1 - dull * (0.3 + 0.65 * t));
        d[i] = low * (1 - t) ** 3.2 * Math.min(1, i / (this.ctx.sampleRate * 0.004));
      }
    }
    c.buffer = b;
    c.connect(this.out);
    return c;
  }
}

/* What `play` and the effects are handed: every voice, already plugged in. Band.pan(-1..1) gives the same band, to one side; band.step is how long one step of the music lasts. */
class Band {
  constructor(desk, bus, owner) {
    Object.assign(this, { desk, bus, owner, ctx: desk.ctx });
    this.dice = dice(5);
    this.memory = {}; // somewhere for a tune to keep its last chord
  }
  get mood() {
    return this.owner.at;
  }
  pan(side) {
    const p = this.ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, side));
    p.connect(this.bus);
    const b = Object.create(this);
    b.bus = p;
    return b;
  }
  duck(when, by = 0.35, over = 0.6) {
    // the music steps back so that something can be heard
    const g = this.desk.music.gain;
    g.setTargetAtTime(this.owner.musicLevel * by, when, 0.03);
    g.setTargetAtTime(this.owner.musicLevel, when + over, 0.3);
  }
}
for (const [name, f] of Object.entries(voices))
  if (!['hiss', 'env', 'PARTIALS'].includes(name))
    Band.prototype[name] = function (when, options) {
      return f(this.ctx, this.bus, when, options);
    };

export class Sound {
  #plan;
  #timer = 0;
  #generation = 0;
  #tail = 0;
  #last = new Map();
  constructor(plan) {
    this.#plan = plan;
    this.musicLevel = plan.musicLevel ?? 0.6;
    this.at = 0;
    this.on = false;
    this.buttons = [];
    if (plan.offline) return;
    if (!plan.follow) this.#wire(document.querySelectorAll(plan.button ?? '[data-sound]')); // `follow`: someone else has the button (along.js)
    outputLife.addEventListener(
      'abort',
      () => {
        ++this.#generation;
        this.on = false;
        clearInterval(this.#timer);
        clearTimeout(this.#tail);
        for (const place of Object.values(this.steady ?? {})) place.stop();
        this.desk?.out.disconnect();
      },
      { once: true },
    );
    document.addEventListener(
      'visibilitychange',
      () => {
        if (!this.on) return;
        const generation = ++this.#generation;
        if (document.hidden) {
          this.#rest(true);
        } else
          resumeOutput().then(() => {
            if (this.#generation === generation && this.on && !document.hidden) this.#run();
          });
      },
      { signal: outputLife },
    );
  }

  /* ---- for the page ---- */
  play(name, { gain = 1, pan = 0, pitch = 1, gap = 0.04, wait = 0, ...rest } = {}) {
    if (!this.on || document.hidden) return;
    const now = this.desk.ctx.currentTime;
    if (now - (this.#last.get(name) ?? -9) < gap) return; // forty things landing at once are one sound
    this.#last.set(name, now);
    this.#effect(name, now + 0.004 + wait, { gain, pan, pitch, ...rest });
  }
  mood(at) {
    this.at = at;
    if (this.on) this.#plan.moved?.(this.steady, at, this.desk.ctx.currentTime);
  }
  async set(on, { save = true } = {}) {
    if (save) remember(on);
    if (on === this.on) return;
    const generation = ++this.#generation;
    clearTimeout(this.#tail);
    this.on = on;
    this.#show();
    if (on) {
      if (!this.desk) this.#open(output());
      if (document.hidden) {
        this.#rest(true);
        return;
      }
      await resumeOutput();
      if (generation !== this.#generation || document.hidden || !this.on) return;
      this.#hello();
      this.#run();
    } else this.#rest();
  }

  /* ---- for the test bench: the same music and noises, written to memory instead of a loudspeaker ---- */
  static async render(plan, { seconds = 30, rate = 44100, script = [] } = {}) {
    const s = new Sound({ ...plan, offline: true });
    s.on = true;
    const ctx = new OfflineAudioContext(2, seconds * rate, rate);
    s.#open(ctx);
    const moves = script.filter((q) => 'mood' in q).sort((a, b) => a.at - b.at);
    s.#write(seconds, (when) => {
      while (moves.length && moves[0].at <= when) {
        s.at = moves.shift().mood;
        plan.moved?.(s.steady, s.at, when);
      }
    });
    for (const q of script) if (q.play) s.#effect(q.play, q.at, { gain: 1, pan: 0, pitch: 1, ...q.with });
    return ctx.startRendering();
  }

  /* ---- inside ---- */
  #open(ctx) {
    this.desk = new Desk(ctx, this.#plan);
    this.band = new Band(this.desk, this.desk.music, this);
    this.hands = new Band(this.desk, this.desk.effects, this);
    this.steady = {};
    for (const [name, p] of Object.entries(this.#plan.places ?? {}))
      this.steady[name] = this.band.place(ctx.currentTime, p);
    this.step = 0;
    this.next = ctx.currentTime + 0.1;
    this.#plan.moved?.(this.steady, this.at, ctx.currentTime);
  }
  #effect(name, when, o) {
    const f = this.#plan.effects?.[name];
    if (!f) return console.warn(`no sound called ${name}`);
    f(o.pan ? this.hands.pan(o.pan) : this.hands, when, o);
  }
  #write(until, before) {
    const m = this.#plan.music;
    if (!m) return;
    while (this.next < until) {
      before?.(this.next);
      const beat = 60 / (typeof m.bpm === 'function' ? m.bpm(this.at) : m.bpm);
      const long = (beat * 4) / (m.steps ?? 16);
      this.band.step = long; // in seconds, for a tune that wants to know
      const swing = this.step % 2 ? (m.swing ?? 0) * long : 0;
      m.play(this.step, this.next + swing, this.band);
      this.next += long;
      this.step++;
    }
  }
  #run() {
    const { ctx, out } = this.desk;
    if (this.next < ctx.currentTime) this.next = ctx.currentTime + 0.08;
    out.gain.cancelScheduledValues(ctx.currentTime);
    out.gain.setTargetAtTime(this.#plan.level ?? 0.8, ctx.currentTime, 0.25);
    clearInterval(this.#timer);
    if (this.#plan.music) this.#timer = setInterval(() => this.#write(ctx.currentTime + LOOK), 40);
  }
  #hello() {
    const { play, wait = 1 } = this.#plan.opens ?? {};
    if (!play) return;
    const { ctx, out } = this.desk;
    const now = ctx.currentTime;
    out.gain.cancelScheduledValues(now);
    out.gain.setValueAtTime(this.#plan.level ?? 0.8, now); // at full strength at once: the start is the best of it
    this.#effect(play, now + 0.03, { gain: 1, pan: 0, pitch: 1 });
    this.next = Math.max(this.next, now + wait);
  }
  #rest(immediate = false) {
    clearInterval(this.#timer);
    if (!this.desk) return;
    const { ctx, out } = this.desk;
    out.gain.cancelScheduledValues(ctx.currentTime);
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    clearTimeout(this.#tail);
    if (immediate) pauseOutput();
    else this.#tail = setTimeout(() => !this.on && pauseOutput(), 450);
  }
  #show() {
    for (const b of this.buttons) {
      b.setAttribute('aria-pressed', this.on);
      b.textContent = this.on ? 'Sound off' : 'Sound on';
    }
  }
  #wire(buttons) {
    this.buttons = [...buttons];
    if (!window.AudioContext && !window.webkitAudioContext)
      return this.buttons.forEach((b) => (b.hidden = true));
    for (const b of this.buttons) {
      b.hidden = false;
      b.addEventListener('click', () => this.set(!this.on));
    }
    if (this.buttons.length && recall()) {
      const start = (e) => {
        if (document.hidden || this.buttons.some((b) => b.contains(e.target))) return;
        if (this.buttons.some(reachable)) this.set(true, { save: false });
      };
      addEventListener('click', start, { once: true, capture: true });
    }
  }
}
