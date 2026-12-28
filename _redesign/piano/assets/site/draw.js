/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture, in layers. Each layer keeps the light of the lamp, the left candle and the right one apart, so a flame can flicker
// without anything being drawn again. Only what has changed is redrawn: the works, the paper, the keys, the pedals.
import { clamp, mix } from './kit/shape.js';
import { band, spare } from './page.js';
import { ENV, CASE } from './shaders/room.js';
import { ACT } from './shaders/act.js';
import { KEYS } from './shaders/keys.js';
import { PAPER } from './shaders/paper.js';
import { CANDLE, STAMP } from './shaders/candle.js';
import { UNDER } from './shaders/under.js';
import { GLOW, LOOK } from './shaders/look.js';
import { TISSUES } from './roll.js';
import { Through } from './through.js';

const MOST = spare ? 750000 : 3.4e6; // pixels: enough for a big window at double density
const NONE = { uStage: [0, 0, 1, 2], uCell: 1, uBurn: [0, 0, 0, 0] };

export class Draw {
  constructor(w) {
    this.w = w;
    const { card } = w;
    this.make = {
      env: card.make(ENV),
      case: card.make(CASE),
      act: card.make(ACT),
      keys: card.make(KEYS),
      paper: card.make(PAPER),
      candle: card.make(CANDLE),
      stamp: card.make(STAMP),
      glow: card.make(GLOW),
      look: card.make(LOOK),
    };
    if (!band) {
      this.make.under = card.make(UNDER);
      this.through = new Through(w, this);
    }
    this.turn = 0;
    this.shown = {}; // the layers
  }
  get ready() {
    return Object.values(this.make).every((p) => this.w.card.done(p));
  }
  // noise, and the room as the brass sees it: made once
  begin(random) {
    const { card } = this.w,
      { gl } = card,
      grain = new Uint8Array(64 * 64).map(() => random() * 256);
    Object.values(this.make).forEach((p) => card.use(p));
    this.noise = card.texture(64, 64, { ...card.grey, wrap: gl.REPEAT, data: grain });
    this.room = card.target(512, 256, card.texture(512, 256, { min: gl.LINEAR_MIPMAP_LINEAR }));
    card.onto(this.room);
    card.use(this.make.env);
    card.draw();
    card.soften(this.room);
  }
  // how many pixels: fewer when the machine cannot keep up
  size(scale) {
    const {
        w,
        w: { card },
      } = this,
      { canvas } = card.gl,
      { W, H } = w.p,
      dpr = Math.min(devicePixelRatio, spare ? 1.35 : 2, Math.sqrt(MOST / (W * H))) * scale;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    this.dpr = canvas.width / W;
  }
  fit() {
    const { w, shown, dpr } = this,
      { card, p } = w,
      { gl } = card,
      { width, height } = gl.canvas;
    for (const k in shown) card.drop(shown[k]);
    this.through?.drop();
    this.shown = { front: card.layers(width, height, card.lean) };
    const gw = Math.ceil((p.W / 3) * Math.min(1.5, dpr)),
      gh = Math.ceil((gw * p.H) / p.W);
    this.shown.glow = card.target(gw, gh, card.texture(gw, gh, { min: gl.LINEAR_MIPMAP_LINEAR }));
    this.#candles(width, height);
  }
  // the candles never change, so they are drawn once and stamped on
  #candles(width, height) {
    const { w, shown } = this,
      { card, p } = w,
      { gl } = card,
      size = p.flames[0][2],
      long = Math.max(1.3, p.arm + 0.9) * size;
    // Three half-float layers used to cover the entire frame for two
    // small candlesticks. Pack the two cut-outs together. Translating
    // the viewport keeps the original pixel centres and reflections.
    let right = 0,
      high = 1;
    this.boxes = p.flames.map(([x, y, k], i) => {
      const s = i ? 1 : -1,
        box = this.box([x - (i ? long : 1.3 * k), y - k, x + (i ? 1.3 * k : long), y + 6.3 * k]),
        left = Math.floor(box[0] * width),
        bottom = Math.floor(box[1] * height),
        offset = [left - right, bottom];
      right += Math.max(1, Math.ceil(box[2] * width) - left);
      high = Math.max(high, Math.ceil(box[3] * height) - bottom);
      return { box, offset, s, sc: [x, y, k, p.arm * s] };
    });
    shown.wax = card.layers(right, high);
    card.onto(shown.wax);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    card.use(this.make.candle);
    card.set(this.camera);
    card.textures(this.base);
    for (const { s, sc, box, offset } of this.boxes) {
      gl.viewport(-offset[0], -offset[1], width, height);
      card.set({ uSc: sc, uSide: s });
      card.draw(box);
    }
  }
  /* what every program is told */
  get camera() {
    const { p, t } = this.w;
    return {
      uR: [p.W, p.H],
      uDpr: this.dpr,
      uU: p.U,
      uEye: p.eye,
      uPh: p.phone ? 1 : 0,
      uT: t,
      uYl: p.yl,
      uHp: p.hp,
      uC0: p.lights[0],
      uC1: p.lights[1],
    };
  }
  get base() {
    return { tE: this.room.t[0], tN: this.noise };
  }
  box([a, b, c, d]) {
    const { W, H } = this.w.p;
    return [clamp(a / W), clamp(1 - d / H), clamp(c / W), clamp(1 - b / H)];
  }
  // everything the paper needs to know. Also used when it is drawn from near by
  paper(more) {
    const { w } = this,
      { card, p, stage, bang } = w,
      far = clamp(w.pos / Math.max(1, w.way?.pos[2] ?? 900)),
      small = (p.U * 0.62) ** 2,
      full = (p.U * (p.phone ? 0.95 : 1.25)) ** 2;
    card.use(this.make.paper);
    card.set(
      {
        ...this.camera,
        uZz: 1,
        uSoft: 0.55,
        uEnd: p.boxes.paper[3],
        uP: [p.PL, p.PW, p.yr, w.pos + w.OFF],
        uRoll: [p.ty, Math.sqrt(mix(small, full, far)), p.by, Math.sqrt(mix(full, small, far))],
        uSp: [
          p.mar,
          p.bar,
          p.ty + (p.by - p.ty) * (p.phone ? 0.42 : 0.52),
          (p.by - p.ty) * (p.phone ? 0.8 : 0.7),
        ],
        uPit: p.pit,
        uRows: w.roll.rows,
        uSkew: w.shift,
        uPull: w.pull,
        ...(stage ? { ...stage.numbers, ...bang.numbers } : NONE),
        ...more,
      },
      { uTis: [TISSUES, 3] },
    );
    card.textures({ ...this.base, tH: w.roll.table, tK: w.keys.texture, ...stage?.textures });
  }
  render() {
    const { w } = this,
      { card, p, fresh } = w,
      z = w.way?.view.z ?? 1,
      gone = z > 1 && z >= w.way.zm;
    this.lazy = (card.soft || spare) && !w.pinned && !w.calm;
    this.turn++;
    w.keys.send();
    if (z > 1) this.through.render(gone);
    if (!gone) {
      this.#front(fresh);
      if (p.deep && !this.shown.under && (w.pan > 0 || w.pinned)) {
        this.shown.under = card.layers(card.gl.canvas.width, Math.round(p.deep * this.dpr), card.lean);
        fresh.under = true;
        this.turn -= this.turn % 2;
      }
      const { under } = this.shown;
      if (under && fresh.under && (w.pan > 0 || w.pinned) && (!this.lazy || this.turn % 2 === 0)) {
        card.onto(under);
        card.use(this.make.under);
        card.set({ ...this.camera, uPed: w.room.pedals, uP2: p.deep, uStep: w.room.turn * 0.5 });
        card.textures(this.base);
        card.draw();
        fresh.under = false;
      }
      fresh.all = false;
    }
    this.#sum(z);
  }
  #front(fresh) {
    const { w, shown, make, lazy, turn } = this,
      { card, p } = w;
    let over = false;
    card.onto(shown.front);
    if (fresh.all) {
      card.use(make.case);
      card.set(this.camera);
      card.textures(this.base);
      card.draw();
    }
    if (fresh.all || (fresh.act && (!lazy || turn % 3 === 0))) {
      card.use(make.act);
      card.set({ ...this.camera, uYa: p.ya, uYp: p.yp, uOf: p.phone ? 0 : 9, uCut: w.bang?.cut ?? 0 });
      card.textures({ ...this.base, tK: w.keys.texture });
      if (!band) for (const b of p.boxes.works) card.draw(this.box(b));
      fresh.act = false;
      over = true;
    }
    if (fresh.all || fresh.paper) {
      this.paper();
      card.draw(this.box(p.boxes.paper));
      fresh.paper = false;
      over = true;
    }
    if (fresh.all || (fresh.keys && (!lazy || fresh.strike || turn % 2 === 0))) {
      card.use(make.keys);
      card.set({ ...this.camera, ...w.tiles?.numbers }, w.tiles?.lists);
      card.gl.uniform1i(card.now.at.uAA, (lazy || this.dpr > 1.6) && !w.pinned ? 1 : 2);
      card.textures({ ...this.base, tK: w.keys.texture, tAb: w.tiles?.texture ?? this.noise });
      card.draw(this.box(p.boxes.keys));
      fresh.keys = fresh.strike = false;
    }
    if (over) this.#stamp();
  }
  #stamp() {
    const { card } = this.w,
      [tA, tL, tR] = this.shown.wax.t;
    card.over(true);
    card.use(this.make.stamp);
    card.textures({ tA, tL, tR });
    for (const { box, offset } of this.boxes) {
      card.set({ uOffset: offset });
      card.draw(box);
    }
    card.over(false);
  }
  // flames, reflections, bloom and film over the lot
  #sum(z) {
    const { w, shown, make } = this,
      { card, p, room, way } = w,
      [tA, tL, tR] = shown.front.t,
      [tU, tV, tW] = (shown.under ?? shown.front).t,
      shot = z > 1 ? this.through.shot : null,
      numbers = {
        ...this.camera,
        uF0: [...p.flames[0], w.calm ? 0.1 : room.lean[0]],
        uF1: [...p.flames[1], w.calm ? -0.08 : room.lean[1]],
        uLit: [room.light(0), room.light(1)],
        uAmb: 1,
        ...(w.bang?.lights ?? { uFlash: 0, uHurt: 0, uBoom: 0, uBo: [0, 0, 1, 0], uSpark: [0, 0, 1, 0] }),
        uStill: w.calm ? 1 : 0,
        uPan: w.pan,
        uP2: p.deep,
        uZz: z,
        uZm: way?.zm ?? 1e9,
        uZc: shot ? [...shot.c, ...shot.m] : [0, 0, 0, 0],
      },
      textures = { tA, tL, tR, ...this.base, tU, tV, tW, ...this.through?.textures };
    card.onto(shown.glow);
    card.use(make.glow);
    card.set(numbers);
    card.textures(textures);
    card.draw();
    card.soften(shown.glow);
    card.onto(null);
    card.use(make.look);
    card.set(numbers);
    card.textures({ ...textures, tG: shown.glow.t[0] });
    card.draw();
  }
}
