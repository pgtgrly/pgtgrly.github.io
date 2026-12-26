/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Hangs the picture of the cloth in the light, with the loom below it, and draws the loose things in the air on top.
import { clamp, mix, smooth } from './kit/shape.js';
import { PAL, I } from './draft.js';
import { VERT } from './shaders/thread.js';
import { hang } from './shaders/hang.js';
import { BITS_V, BITS_F } from './shaders/bits.js';

const EACH = 8; // numbers for one loose thing

// the light that comes out as this colour once the picture has been developed. For pages where cloth hangs in front of plain paper
function paper() {
  const shown = (v) => {
    const k = v * 1.1;
    return (k * (2.51 * k + 0.03)) / (k * (2.43 * k + 0.59) + 0.14);
  };
  return getComputedStyle(document.body)
    .backgroundColor.match(/[\d.]+/g)
    .slice(0, 3)
    .map((v) => {
      const want = (v / 255) ** 2.2;
      let a = 0,
        b = 6;
      for (let i = 0; i < 30; i++) {
        const m = (a + b) / 2;
        if (shown(m) < want) a = m;
        else b = m;
      }
      return a;
    });
}

export class Hanging {
  constructor(w) {
    this.w = w;
    this.it = w.card.program(VERT, hang(I.fuse));
    this.loose = w.card.program(BITS_V, BITS_F);
    this.buffer = w.gl.createBuffer();
    this.data = new Float32Array(200 * EACH);
    this.paper = paper();
  }
  draw() {
    const { gl, card, canvas, spinner, air } = this.w,
      { p, u } = this.it;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(p);
    gl.disable(gl.BLEND);
    gl.disableVertexAttribArray(1);
    gl.disableVertexAttribArray(2);
    card.square();
    [spinner.draft, spinner.colour, spinner.shape, air.sheet].forEach((x, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, x);
    });
    ['tP', 'tA', 'tB', 'tW'].forEach((name, i) => gl.uniform1i(u[name], i));
    spinner.tell(u);
    this.#tell(u);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (air.bits.length && !this.w.calm) this.#bits();
  }
  #tell(u) {
    const { w } = this,
      { gl, W, H, phone, weaving: v, hands, fuse, band } = w,
      { glass: g, pull, slack } = hands,
      f = (n, ...a) => u[n] && gl[`uniform${a.length}f`](u[n], ...a),
      away = v.out * H * 0.5;
    f('uBox', 0, 0, 1, 1);
    f('uR', W, H);
    f('uDpr', w.dpr);
    f('uRing', w.spinner.ring);
    f('uY', w.Y);
    f('uT', w.calm ? 1.3 : w.t);
    f('uFell', v.fell);
    f('uEnd', w.END);
    f('uCut', v.cut);
    f('uBeam', w.beam);
    f('uSide', w.side);
    f('uReed', v.fell + 3 + mix(10, phone ? 74 : 84, v.reed) + away * 2);
    f('uShed', v.shed);
    f('uScale', phone ? 0.7 : 1);
    f('uBand', band ? 1 : 0);
    f('uLoom', band || v.out >= 1 ? 0 : 1);
    f('uFlash', fuse.flash);
    f('uBase', H - w.bar);
    f('uWind', w.air.wind);
    f('uShut', v.shuttle.x, v.shuttle.y + away * 2, v.shuttle.dir, v.cut > 0.05 ? 0 : 1);
    f('uShutC', ...this.#weft());
    f('uBg', ...this.paper);
    f('uGlass', g.x, g.y, g.on ? g.s : 0, g.zoom);
    f('uPull', pull.x, pull.y, Math.max(0, pull.a), 0);
    f('uPull2', slack.x, slack.y, slack.a, 0);
    f('uTip', pull.tx, pull.ty);
    f('uEmber', fuse.ember.x, fuse.ember.y, fuse.ember.k, 0);
  }
  // the thread on the shuttle is the one that is being woven in
  #weft() {
    const { D, pitch, weaving } = this.w,
      j = clamp((weaving.fell / pitch + 2) | 0, 0, D.ny - 1),
      k = D.a[(j * D.nx + ((D.nx * 0.37) | 0)) * 4 + 1] * 4;
    return [PAL[k], PAL[k + 1], PAL[k + 2]];
  }
  #bits() {
    const { gl, card, W, H, air } = this.w,
      { p, u } = this.loose,
      { data } = this;
    gl.useProgram(p);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    card.square();
    air.bits.forEach((b, i) => {
      const k = smooth(0, 0.15, b.age) * smooth(b.life, b.life * 0.6, b.age);
      data.set(
        [
          ...[b.x, b.y, b.hot ? Math.atan2(b.vy, b.vx) : b.turn, b.len],
          ...[...b.c.map((c) => c * k), b.hot ? 2 * k : k * 0.9],
        ],
        i * EACH,
      );
    });
    gl.uniform2f(u.uR, W, H);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, air.bits.length * EACH), gl.DYNAMIC_DRAW);
    for (const [name, o] of [
      ['a', 0],
      ['b', 16],
    ]) {
      const at = gl.getAttribLocation(p, name);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 4, gl.FLOAT, false, EACH * 4, o);
      gl.vertexAttribDivisor(at, 1);
    }
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, air.bits.length);
  }
}
