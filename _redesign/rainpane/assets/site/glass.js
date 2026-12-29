/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The order of things on the card: the street sharp, wide and out of focus; then the state of the pane; then the pane itself.
import { spare } from './page.js';
import { Card } from './gl.js';
import { QUAD, CITY, LIGHT, SIGN, BLADE, MOVER, BLUR, COPY } from './street.js';
import { DROP, RUB, SETTLE, HOLD } from './mist.js';
import { PANE, FRAMED } from './pane.js';

const LENS = 0.034; // how wide a lamp is out of focus

export class Glass extends Card {
  constructor(canvas) {
    super(canvas);
    this.scale = 1;
    this.range = [1.85, 1.3]; // half the angle that the wide picture shows
    this.P = {
      city: this.make(QUAD, CITY),
      light: this.make(...LIGHT),
      sign: this.make(...SIGN),
      blade: this.make(...BLADE),
      mover: this.make(...MOVER),
      blur: this.make(QUAD, BLUR),
      copy: this.make(QUAD, COPY),
      drop: this.make(...DROP),
      rub: this.make(...RUB),
      settle: this.make(QUAD, SETTLE),
      hold: this.make(QUAD, HOLD),
      pane: this.make(QUAD, PANE),
    };
    this.text = this.image(); // what is written: green where small print goes, blue where a finger has been
    this.signT = this.image();
    this.atlas = this.image();
    this.guests = []; // whoever is outside the glass: (to, map, how) => …, how: 'sharp', 'wide' or 'soft'
  }
  // the window round the glass has a program of its own, which is only needed on the last stop
  frame() {
    this.P.framed ??= this.make(QUAD, FRAMED);
  }
  size(W, H, dpr) {
    this.A = W / H;
    const w = Math.round(W * dpr),
      h = Math.round(H * dpr),
      state = Math.min(1, (spare ? 960 : 1500) / Math.max(w, h)),
      was = this.targets.bead;
    const nextW = Math.max(2, Math.round(w * this.scale)),
      nextH = Math.max(2, Math.round(h * this.scale));
    if (this.canvas.width !== nextW) this.canvas.width = nextW;
    if (this.canvas.height !== nextH) this.canvas.height = nextH;
    const { width, height } = this.canvas,
      fit = (n) => Math.min(1, n / Math.max(width, height)),
      k = fit(1300),
      c = fit(1900);
    const T = (this.t = this.targets);
    // Wide reflections are already blurred by the drops. Keep the sharp
    // sign nearest the eye at the full resolution of the pane.
    const far = spare ? 640 : 1024;
    this.target('sharp', far, (far * 45) / 64, 'RGBA', true);
    this.target('city', far, (far * 45) / 64);
    this.target('base', width * k * 0.4, height * k * 0.4);
    this.target('soft', width * k, height * k, 'RGBA', true);
    this.target('still', width * c, height * c);
    this.target('clear', width * c, height * c);
    this.target('drop', width, height, 'RG');
    this.target('bead', w * state, h * state, 'RG');
    this.target('fog', w * state, h * state);
    const y = this.A < 1 ? 0.5 : 0.43;
    this.view = this.A < 1 ? [-0.02, 0, y * this.A, y] : [-0.15, 0.075, y * this.A, y];
    return T.bead !== was;
  }
  // the street without what moves in it; only when the hour has changed
  city(S) {
    for (const [to, V] of [
      [this.t.city, [0, 0, ...this.range]],
      [this.t.still, this.view],
    ]) {
      this.use(this.P.city, to, { uV: V, uPix: (V[3] * 2) / to.h, ...S });
      this.quad();
    }
    this.S = S;
    this.stale = true;
  }
  // signs, cars, lights and people go on top, then the whole of it is thrown out of focus
  street(town, sign, t) {
    const gl = this.gl,
      { city, still, clear, sharp, base, soft } = this.t,
      R = this.range,
      V = this.view,
      wide = [0, 0, 1 / R[0], 1 / R[1]],
      here = [V[0], V[1], 1 / V[2], 1 / V[3]];
    for (const [from, to, map, how] of [
      [city, sharp, wide, 'wide'],
      [still, clear, here, 'sharp'],
    ]) {
      this.use(this.P.copy, to, { uTex: from });
      this.quad();
      this.#traffic(town, to, map, t);
      this.#sign(sign, to, map, 1.6, 6, 3.4);
      this.#sign(sign, to, map, 2.1, 0);
      for (const g of this.guests) g(to, map, how);
    }
    this.mip(sharp);
    this.count = (this.count || 0) + 1;
    if (this.stale || sign.moving || this.count % 6 === 0) {
      this.use(this.P.blur, base, { uTex: sharp, uView: V, uRange: R, uR: LENS * 0.9, uDay: this.S.uDay });
      this.quad();
      this.stale = false;
    }
    this.use(this.P.copy, soft, { uTex: base });
    this.quad();
    this.#sign(sign, soft, here, 1.4, 5);
    this.#sign(sign, soft, here, 1.6, 6, 3.4);
    this.use(this.P.light, soft, { uMap: here, uSoft: [LENS, 2 / soft.h, 1] }, [gl.ONE, gl.ONE]);
    this.many(town.L, town.nl);
    for (const g of this.guests) g(soft, here, 'soft');
    this.mip(soft);
  }
  #traffic(town, to, map, t) {
    const { gl, S } = this,
      over = [gl.ONE, gl.ONE_MINUS_SRC_ALPHA];
    this.use(this.P.blade, to, { uMap: map, uTex: this.atlas, uT: t, uAmb: S.uDay * 0.3 }, over);
    this.many(town.B, town.nb);
    this.use(
      this.P.mover,
      to,
      { uMap: map, uTop: S.uTop, uHor: S.uHor, uLamp: S.uLamp, uOn: 1 - S.uDay },
      over,
    );
    this.many(town.M, town.nm);
    this.use(this.P.light, to, { uMap: map, uSoft: [0, 0, 1] }, [gl.ONE, gl.ONE]);
    this.many(town.L, town.nl);
  }
  // lod: how far out of focus, wide: how much larger. Twice for a neon sign: once as a glow in the wet air, once itself
  #sign({ at, gain }, to, map, bright, lod, wide = 1) {
    if (gain <= 0.001) return;
    const gl = this.gl;
    this.use(
      this.P.sign,
      to,
      {
        uMap: map,
        uAt: [at[0], at[1], at[2] * wide, at[3] * wide],
        uTex: this.signT,
        uGain: gain * bright,
        uLod: lod,
      },
      [gl.ONE, lod ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA],
    );
    this.quad();
  }
  // small drops that stay where they are; `fade` of them dry up
  beads(a, n, fade) {
    const gl = this.gl;
    if (fade) {
      this.#settle(this.t.bead, { uTo: 0 }, [1 - fade, 1 - fade, 1 - fade]);
    }
    this.use(this.P.drop, this.t.bead, { uA: [this.A, 1] }, [gl.ONE, gl.ONE, gl.MAX]);
    this.many(a, n);
  }
  // fingers and breaths on the mist
  rub(a, n) {
    if (!n) return;
    const gl = this.gl;
    this.use(this.P.rub, this.t.fog, { uA: [this.A, 1] }, [gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA]);
    this.many(a, n);
  }
  // what takes the small drops away
  wipe(a, n) {
    if (!n) return;
    const gl = this.gl;
    this.use(this.P.rub, this.t.bead, { uA: [this.A, 1] }, [gl.ZERO, gl.ONE_MINUS_SRC_ALPHA]);
    this.many(a, n);
  }
  #settle(to, u, keep) {
    const gl = this.gl;
    gl.blendColor(...keep, 1);
    this.use(this.P.settle, to, { uK: 0, uCloud: 0, uA: this.A, ...u }, [gl.ONE, gl.CONSTANT_COLOR]);
    this.quad();
  }
  // mist settles towards `to`, marks of a finger are forgotten, breath fades; what is written stays open
  mist({ to, k, cloud = 0, forget, fade, hold }) {
    const gl = this.gl;
    this.#settle(this.t.fog, { uTo: to, uK: k, uCloud: cloud }, [1 - k, 1 - forget, 1 - fade]);
    if (hold <= 0) return;
    this.use(this.P.hold, this.t.fog, { uTex: this.text, uK: hold }, [gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA]);
    this.quad();
  }
  pane(drops, n, U) {
    const gl = this.gl,
      { sharp, clear, soft, drop, bead, fog } = this.t;
    this.empty(drop);
    this.use(this.P.drop, drop, { uA: [this.A, 1] }, [gl.ONE, gl.ONE]);
    this.many(drops, n);
    this.use(U.uFrame > 0 ? this.P.framed : this.P.pane, null, {
      uSharp: sharp,
      uClear: clear,
      uSoft: soft,
      uDrop: drop,
      uBead: bead,
      uFog: fog,
      uText: this.text,
      uA: [this.A, 1],
      uRes: [this.canvas.width, this.canvas.height],
      uPx: [1 / this.canvas.width, 1 / this.canvas.height],
      uView: this.view,
      uRange: this.range,
      ...U,
    });
    this.quad();
  }
}
