/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The light of the words on its way: every photon from where one word put it to where the next one wants it, caught in a net and
// drawn where the net is squeezed. A second, coarser net is the sun on the pool.
import { clamp, mix, smooth } from './kit/shape.js';
import { still } from './page.js';
import { NX, NY } from './solve.js';
import { LAND, MESH, MESHF, WAVE } from './shaders/flock.js';

const SPREAD = [0.055, 0.045, 0.04, 0.11, 0.045], // how far the colours come apart on each cloth: most of all behind the crystal
  GAIN = [1.25, 0.46, 0.74, 1.15, 0.52], // and how bright the light has to be there
  USUAL = 0.23, // how much light the studio's picture asks for with a short word in it
  COARSE = 2;

export class Flock {
  constructor(w) {
    this.w = w;
    const { card } = w,
      { table } = card,
      landing = () => card.target(NX, NY, card.texture(NX, NY, table), card.texture(NX, NY, table));
    this.land = card.make(LAND);
    this.mesh = card.make(MESHF, MESH);
    this.skin = card.make(WAVE);
    this.programs = [this.land, this.mesh, this.skin];
    this.words = landing();
    this.sun = landing();
    this.fine = card.net(NX, NY);
    this.coarse = card.net(NX / COARSE, NY / COARSE);
    this.waves = [0, 1].map(() => card.target(128, 64, card.texture(128, 64)));
    this.pushes = []; // [x, y, how hard, how wide] on the box of the word
  }
  push(...p) {
    if (this.pushes.length < 12) this.pushes.push(p);
  }
  // one step of the skin of the glass
  ripple(aspect) {
    const { card } = this.w,
      [now, next] = this.waves;
    card.onto(next);
    card.use(this.skin);
    card.set({ uPush: this.pushes.shift() ?? [0, 0, 0, 1], uAsp: aspect });
    card.textures({ tW: now.t[0] });
    card.draw();
    this.waves.reverse();
  }
  // where everything lands. a, b: the two boxes in the window
  fly(a, b) {
    const { w } = this,
      { card, place, from, to } = w,
      { U, W, H } = place,
      A = w.wordOf(from),
      B = w.wordOf(to);
    card.onto(this.words);
    card.use(this.land);
    card.set({
      uA: a,
      uB: b,
      uS: w.s,
      uT: still ? 3 : w.t,
      uK: w.focus,
      uM: [w.bold, still ? 0 : 0.06],
      uH: [U, H],
      uCalm: still ? 0 : U * 0.01,
      uRise: w.rise,
      uWavy: U * 9,
      uNet: 0,
      uG: w.gather ? [w.m.x, w.m.y, Math.max(b[3] * 0.62, U * 1.7), w.gather] : [0, 0, 1, 0],
      uCrack: 0,
      uHerd: 0,
      uKeep: 0,
      uFlow: 0,
      ...w.more,
    });
    card.textures({ tA: A.a, tB: B.a, cA: A.c, cB: B.c, tW: this.waves[0].t[0] });
    card.draw();
    const pool = place.pool(w.sy);
    this.sunny = pool && [
      -60,
      Math.max(pool[0], -60),
      W + 120,
      Math.min(pool[1], H + 60) - Math.max(pool[0], -60),
    ];
    if (!pool) return;
    card.onto(this.sun);
    card.set({ uA: this.sunny, uNet: U * 0.105, uH0: [0, w.sy], uWavy: U * 4 });
    card.draw();
  }
  // both nets, light upon light, on a picture that has been cleared
  shine(target, a, b) {
    const { w } = this,
      { card, place, from, to, s } = w,
      { W, H } = place,
      k = smooth(0, 1, s),
      half = Math.sin(3.14 * clamp(s));
    card.add();
    card.use(this.mesh);
    card.gl.uniform1i(this.mesh.at.uStep, 1);
    card.set({
      uR: [W, H],
      uCell: mix(a[2] * a[3], b[2] * b[3], k) / (NX - 1) / (NY - 1),
      uDis: mix(SPREAD[from.g.cloth], SPREAD[to.g.cloth], k) * (1 - 0.62 * half),
      uGain: mix(this.gain(from), this.gain(to), k) * (1 + 0.35 * half) * w.bright,
      uMost: 40,
    });
    card.textures({ tP: this.words.t[0], tC: this.words.t[1] });
    card.drawNet(this.fine, 2);
    if (this.sunny) this.#sun(target);
  }
  // the studio's mark keeps its brightness, however little there is to light beside it
  gain(says) {
    const { g, what } = says,
      share = what.mark ? (this.w.wordOf(says).mean ?? USUAL) / USUAL : 1;
    return (+g.el.dataset.gain || GAIN[g.cloth]) * share;
  }
  #sun(target) {
    const { w } = this,
      { card, place } = w,
      { gl } = card,
      [, y, wide, high] = this.sunny,
      k = target.h / place.H,
      top = Math.max(0, y),
      end = Math.min(place.H, y + high);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(
      0,
      Math.max(0, Math.floor(target.h - end * k)),
      target.w,
      Math.max(0, Math.ceil((end - top) * k)),
    );
    gl.uniform1i(this.mesh.at.uStep, COARSE);
    card.set({ uCell: (wide * high) / (NX - 1) / (NY - 1), uDis: 0.1, uGain: w.sun, uMost: 16 });
    card.textures({ tP: this.sun.t[0], tC: this.sun.t[1] });
    card.drawNet(this.coarse, 2);
    gl.disable(gl.SCISSOR_TEST);
  }
}
