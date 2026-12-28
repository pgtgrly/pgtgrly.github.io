/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first stop: your seat, the window beside it, and the name written in the breath on the glass. The world outside and the lit carriage share one pane.
import * as T from './kit/three.min.js';
import { rng } from './kit/shape.js';
import words from './words.js';
import { Breath, droplets } from './breath.js';
import { Glass } from './glass.js';
import { CAR, Land } from './land.js';
import { Room } from './room.js';
import { Water } from './water.js';
import { lines, width } from './hand.js';

export const SHUTTER = 1 / 55;
export const WIDE = [2.3, 1.55]; // how far the drops can see: across and up, for one metre forward
const OPEN = 0.0031; // the opening of the lens, in metres
const EYE = { lit: 0.4, unlit: 2.6 }; // how much light the eye lets in, with the lamp on and with it off
const AGAIN = 46; // seconds until somebody writes the name once more
const PEN = 0.24; // how fast a finger goes, in metres in a second

export class Window {
  constructor(stage) {
    this.stage = stage;
    const { look, small } = stage;
    this.tall = innerWidth / innerHeight < 0.86;
    this.make(look, small);
    const beads = small ? 512 : 1024;
    this.glass = new Glass(look, { drops: droplets(beads), size: beads });
    this.view = {
      lamp: [0, 0, 0],
      eye: new T.Vector3(),
      mid: [0, 0],
      span: [0.4, 0.25],
      open: OPEN,
      focus: 0.6,
    };
    this.all = {
      eye: this.view.eye,
      mid: [0, 0],
      span: [0, 0],
      open: 0,
      focus: 1,
      moved: 0,
      taps: 4,
      spark: 60,
    };
    this.t = {};
    this.lampOn = !stage.query.has('dark');
    this.on = this.lampOn ? 1 : 0;
    this.light = 0;
    this.gone = 640; // metres since the last station
    this.time = 0;
    this.met = null; // the train beside us
    this.next = 9; // seconds until there is one
    this.kind = 0;
    this.age = 0; // seconds since the name was written
    this.hush = ['.top', '.exits', '#name .big', '.tools'];
  }

  /* what there is on both sides of the glass */
  make(look, small) {
    this.land = new Land(look, { small, tall: this.tall ? 1.75 : 1 });
    this.room = new Room(look, { small });
  }

  /* ---- the seat: how much of the window you see, and where the name goes on it ---- */
  sit() {
    const { view } = this;
    const aspect = innerWidth / innerHeight;
    const tall = (this.tall = aspect < 0.86);
    this.land.uniforms.uTall.value = tall ? 1.75 : 1;
    view.focus = tall ? 0.44 : 0.6;
    view.eye.set(0, 0, view.focus);
    view.span = tall ? [0.15, 0.15 / aspect] : [0.25 * aspect, 0.25];
    view.mid = tall ? [0, -0.004] : [0, -0.006];
    view.fine = tall ? 1.35 : 1;
    view.lamp = tall ? [0.05, -0.083, 0.27] : [0.205, -0.045, 0.3];
    this.room.read.visible = !tall; // on a phone there are words there
    this.room.seat(view.lamp, [tall ? -0.02 : -0.035, 0, view.focus]);
    const rows = words.name.toUpperCase().split(' ');
    const wide = tall ? 0.74 : 1;
    const longest = Math.max(...rows.map((w) => width(w, wide)));
    const high = Math.min(
      tall ? 0.034 : 0.0565,
      (view.span[0] * (tall ? 0.9 : 0.8)) / longest,
      (view.span[1] * 0.62) / (rows.length * 1.36),
    );
    const radius = (this.finger = high * (tall ? 0.108 : 0.092));
    const [w, h] = view.span;
    const left = tall ? -(longest * high) / 2 : view.mid[0] - w * 0.445;
    const top = view.mid[1] + h * (tall ? 0.335 : 0.345);
    this.strokes = lines(
      rows.map((text, i) => ({ text, x: i * (tall ? 0.05 : 0.18) })),
      { at: [left, top - high], high, wide, lead: 1.36 },
    );
    const block = [longest * high, high * (1 + 1.36 * (rows.length - 1))];
    const cx = left + block[0] / 2;
    const cy = top - block[1] / 2;
    this.glass.u.uRound.value.set(cx, cy, block[0] * (tall ? 0.62 : 0.56), block[1] * 0.78);
    const puffs = tall
      ? [
          [cx, cy, block[0] * 0.92, block[1] * 1.25],
          [cx - 0.03, cy - block[1] * 0.5, block[0] * 0.6, block[1] * 0.95],
          [cx + 0.035, cy - block[1] * 0.2, block[0] * 0.55, block[1] * 1.0],
        ]
      : [
          [cx - block[0] * 0.24, cy + 0.004, block[0] * 0.5, block[1] * 0.98],
          [cx + block[0] * 0.2, cy + block[1] * 0.18, block[0] * 0.5, block[1] * 0.88],
          [cx + block[0] * 0.02, cy - block[1] * 0.2, block[0] * 0.56, block[1] * 0.9],
          [left + high * 0.3, top - high * 0.92, high * 1.5, high * 1.1],
        ];
    this.wet(puffs, view.mid[1] + h * (0.5 - (tall ? 96 : 52) / innerHeight), radius);
  }
  /* breath on the glass, the name in it, and water on both sides */
  wet(puffs, top, radius, rain = {}) {
    const { view, stage } = this;
    const span = view.span.map((v) => v * 1.04);
    const px = stage.small ? 900 : 1500;
    const long = Math.max(...span);
    this.breath?.dispose();
    this.water?.dispose();
    this.breath = new Breath(stage.look, {
      mid: view.mid,
      span,
      size: span.map((v) => Math.round((v / long) * px)),
      puffs,
      top,
    });
    this.breath.write(this.strokes, radius);
    this.water = new Water({ mid: view.mid, span: view.span, quiet: this.hushed(), ...rain });
    this.wetEdges(radius);
    for (let i = 0; i < 260; i++) this.water.step(0.05, 24);
    this.breath.wipe(this.water.wiped, 0.01);
    this.age = 0;
    this.writing = null;
  }
  at(x, y) {
    const { mid, span } = this.view;
    return [mid[0] + (x / innerWidth - 0.5) * span[0], mid[1] + (0.5 - y / innerHeight) * span[1]];
  }
  /* where there are words over the glass: rain leaves those places alone, mostly */
  quiet() {
    return this.hush.flatMap((s) => {
      const b = document.querySelector(s)?.getBoundingClientRect();
      if (!b?.width) return [];
      const [x0, y1] = this.at(b.left - 14, b.top + scrollY * (s === '.exits') - 8);
      const [x1, y0] = this.at(b.right + 14, b.bottom + scrollY * (s === '.exits') + 8);
      return [[x0, y0, x1, y1]];
    });
  }
  hushed() {
    const all = this.quiet();
    this.glass.u.uQuiet.value.forEach((q, i) => q.set(...(all[i] ?? [0, 0, 0, 0])));
    return all;
  }
  /* the water a finger pushed aside stands in beads along its strokes, and the heaviest run */
  wetEdges(radius) {
    const { strokes, water } = this;
    const random = rng(21);
    const inside = (x, y) =>
      strokes.some((s) => s.some((p) => (p[0] - x) ** 2 + (p[1] - y) ** 2 < (radius * 0.93) ** 2));
    const row = Math.min(...strokes.at(-1).map((p) => p[1])) + radius * 6;
    for (const s of strokes) {
      let gone = 0;
      for (let i = 1; i < s.length; i++) {
        const [dx, dy] = [s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]];
        const l = Math.hypot(dx, dy) || 1e-9;
        gone += l;
        if (gone < 0.0011) continue;
        gone = 0;
        for (const side of [-1, 1]) {
          // most of it hangs from the lower edge, and it gathers in places
          const [nx, ny] = [(-dy / l) * side, (dx / l) * side];
          const gather = 0.5 + 0.5 * Math.sin(s[i][0] * 900 + s[i][1] * 700 + side * 2);
          if (random() > 0.1 + 0.5 * Math.max(0, -ny) * gather + 0.16 * gather * gather) continue;
          const k = radius * (1.0 + 0.3 * random());
          const [x, y] = [s[i][0] + nx * k, s[i][1] + ny * k];
          if (!inside(x, y)) water.bead(x, y, (0.14 + 0.75 * random() ** 3.2) * 0.001);
        }
      }
      const foot = s.reduce((a, b) => (b[1] < a[1] ? b : a));
      if (random() < 0.66 && Math.max(...s.map((p) => p[1])) - foot[1] > radius * 4) {
        const [x, y] = [foot[0] + (random() - 0.5) * radius, foot[1] - radius * 0.55];
        if (!inside(x, y - radius * 0.6))
          water.drip(x, y, 0.92 + (foot[1] < row ? 0.8 : 0.28) * random(), 7 * random());
      }
    }
  }

  /* ---- what a hand can do ---- */
  lamp(on = !this.lampOn) {
    this.lampOn = on;
  }
  // A small thumbprint and one drop below it.
  touch(x, y) {
    const [a, b] = this.at(x, y);
    const r = this.finger * 1.55;
    this.breath.write(
      [
        [
          [a - r * 0.75, b - r * 0.08],
          [a, b + r * 0.12],
          [a + r * 0.75, b],
        ],
      ],
      r,
    );
    this.water.clear(a, b, r * 1.5);
    this.water.drip(a, b - r * 0.75, 1.2 + 0.4 * Math.random(), 0.35);
  }
  // somebody writes the name again, stroke by stroke
  rewrite(dt) {
    const w = (this.writing ??= { i: 0, at: 0 });
    const s = this.strokes[w.i];
    if (!s) {
      this.writing = null;
      this.age = 0;
      return;
    }
    w.long ??= s.reduce((n, p, i) => n + (i ? Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0);
    w.at += PEN * dt;
    if (w.at < 0) return;
    this.breath.write([s], this.finger, w.at);
    if (w.at > w.long + this.finger) this.writing = { i: w.i + 1, at: -0.05 };
  }

  /* ---- who comes by ---- */
  traffic(dt) {
    if (!this.met) {
      if ((this.next -= dt) > 0) return;
      // in turns: one that rushes past the other way, and one that keeps us company for half a minute
      const along = this.kind++ % 2 === 1;
      this.met = along
        ? { x: 30, v: -7, cars: 5, left: 27 }
        : { x: 60, v: -(this.stage.speed + 11), cars: 7 };
      this.stage.sound(along ? 'company' : 'pass');
    }
    const m = this.met;
    if (m.left !== undefined) {
      // it draws level, stays, and falls behind
      m.left -= dt;
      const want = m.left > 21 ? -6 : m.left > 5 ? 0.28 * Math.sin(m.left * 0.5) : 9;
      m.v += (want - m.v) * (1 - Math.exp(-dt * 0.7));
    }
    m.x += m.v * dt;
    this.land.meet(m.x, Math.abs(m.v) * SHUTTER, m.cars);
    if (m.x + m.cars * CAR < -60 || (m.left !== undefined && m.left < 0 && m.x > 45)) {
      this.met = null;
      this.next = 24 + 14 * Math.random();
      this.land.beside.visible = false;
    }
  }

  step(dt) {
    const { stage, land, water, breath } = this;
    this.time += dt;
    this.gone += stage.speed * dt;
    land.uniforms.uS.value = this.gone;
    land.uniforms.uT.value = this.time;
    water.step(dt, stage.speed);
    breath.wipe(water.wiped, dt);
    breath.heal(dt);
    this.age += dt;
    if (this.writing || this.age > AGAIN) this.rewrite(dt);
    this.traffic(dt);
    const to = this.lampOn ? 1 : 0;
    this.on += (to - this.on) * (1 - Math.exp(-dt * (to ? 9 : 16)));
    if (Math.abs(this.on - to) < 0.004) this.on = to;
    const want = EYE.unlit + (EYE.lit - EYE.unlit) * this.on;
    this.light = this.light
      ? this.light + (want - this.light) * (1 - Math.exp(-dt * (want < this.light ? 5 : 1.6)))
      : want;
  }

  /* dark: how far into a tunnel we are, 0 to 1: the world goes and the room stays */
  draw(dark = 0) {
    const { view, all, t, land, room, glass, water, breath, on, light } = this;
    const { r } = this.stage.look;
    const { eye, mid, span } = view;
    all.span = [2 * WIDE[0] * eye.z, 2 * WIDE[1] * eye.z];
    land.uniforms.uDark.value = 1 - dark;
    land.draw(t.all, all);
    land.draw(t.back, { ...view, moved: this.stage.speed * SHUTTER, taps: this.stage.small ? 12 : 16 });
    glass.blur(t.back, t.glow2, t.glow);
    glass.blur(t.glow, t.haze2, t.haze);
    glass.blur(t.haze, t.haze2, t.haze);
    room?.set(Math.round(on * 50) / 50, 1 - 0.98 * (1 - on));
    if (room?.fresh) room.draw(t.raw, t.room, view);
    water.draw(r, t.water, mid, span);
    const u = glass.u;
    for (const [k, v] of Object.entries({
      tBack: t.back,
      tGlow: t.glow,
      tHaze: t.haze,
      tAll: t.all,
      tRoom: t.room,
      tBreath: breath.map,
      tTracks: breath.tracks,
      tWater: t.water,
    }))
      u[k].value = v.texture;
    u.uEye.value.copy(eye);
    u.uLamp.value.set(...view.lamp);
    u.uMid.value.set(...mid);
    u.uSpan.value.set(...span);
    u.uMapMid.value.set(...breath.mid);
    u.uMapSpan.value.set(...breath.span);
    u.uAll.value.set(...WIDE);
    u.uOn.value = on;
    u.uDim.value = 1 - 0.98 * (1 - on);
    u.uLight.value = light;
    u.uFine.value = view.fine;
    u.uMost.value.setScalar(((0.9 - 0.68 * on) * (this.bright ?? 1)) / light);
    u.uWide.value = r.domElement.width;
    u.uTime.value = this.stage.frozen ? 0.5 : this.time;
    glass.draw();
  }

  size(W, H, dpr) {
    const { t } = this;
    const seat = `${innerWidth} ${innerHeight}`;
    if (this.seat === seat && t.water?.width === W && t.water?.height === H) return false;
    this.drop();
    const { small } = this.stage;
    const make = (d, more = {}) =>
      new T.WebGLRenderTarget(Math.max(2, Math.round(W / d)), Math.max(2, Math.round(H / d)), {
        type: T.HalfFloatType,
        depthBuffer: false,
        ...more,
      });
    const half = Math.max(1, Math.min(2, dpr * 1.05));
    t.back = make(half);
    t.glow = make(half * 7);
    t.glow2 = make(half * 7);
    t.haze = make(half * 26);
    t.haze2 = make(half * 26);
    if (this.room) {
      t.raw = make(half, { depthBuffer: true, samples: W * H > 1.8e6 * half * half ? 0 : 4 });
      t.raw.depthTexture = new T.DepthTexture(t.raw.width, t.raw.height, T.UnsignedIntType);
    }
    t.room = make(this.room ? half : 1e4);
    t.water = make(1, { depthBuffer: true });
    t.all = new T.WebGLRenderTarget(small ? 288 : 384, small ? 192 : 256, {
      type: T.HalfFloatType,
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
    if (this.seat !== seat) this.sit();
    this.seat = seat;
    if (this.room) this.room.fresh = true;
    return true;
  }
  /* give the card its memory back while another stop is on show */
  drop() {
    for (const k in this.t) {
      this.t[k].depthTexture?.dispose();
      this.t[k].dispose();
      delete this.t[k];
    }
  }
}
