/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Spins the draft into threads you can see. The picture is as wide as the screen and a little higher; it is used as a ring, so each row is
// only drawn once, when it comes into sight, and again when something in it changes.
import { clamp } from './kit/shape.js';
import { PAL, I } from './draft.js';
import { VERT } from './shaders/thread.js';
import { spin } from './shaders/spin.js';

const LABELS = 14; // sewn on the part of the cloth that is being drawn

export class Spinner {
  constructor(w) {
    const { card, gl } = w;
    this.w = w;
    this.it = card.program(VERT, spin(I.fuse));
    this.draft = card.texture();
    this.colour = card.texture(gl.LINEAR, gl.REPEAT);
    this.shape = card.texture(gl.LINEAR, gl.REPEAT);
    this.frame = gl.createFramebuffer();
    this.have = [0, 0]; // the rows that are in the ring, in real pixels
    this.dirty = [];
    this.labels = [];
    this.place = new Float32Array(LABELS * 4);
    this.tint = new Float32Array(LABELS * 4);
    this.ring = 0;
    this.wide = 0;
  }
  // the screen has a new size
  size(wide, ring) {
    const { gl } = this.w;
    if (this.wide === wide && this.ring === ring) return;
    Object.assign(this, { wide, ring, have: [0, 0] });
    for (const x of [this.colour, this.shape]) {
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, wide, ring, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.colour, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.shape, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  // a new draft for the whole cloth
  load(D) {
    const { gl } = this.w;
    gl.bindTexture(gl.TEXTURE_2D, this.draft);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, D.nx, D.ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, D.a);
    this.again();
  }
  // some crossings of it have changed: a box of them, measured in threads
  change(i, j, wide, high, threads) {
    const { gl, pitch } = this.w;
    gl.bindTexture(gl.TEXTURE_2D, this.draft);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, i, j, wide, high, gl.RGBA, gl.UNSIGNED_BYTE, threads);
    this.dirty.push([i * pitch - 6, j * pitch - 6, (i + wide) * pitch + 6, (j + high) * pitch + 6]);
  }
  again() {
    this.have = [0, 0];
    this.dirty = [];
  }
  // what both passes need to know about the threads
  tell(u) {
    const { gl, D, pitch, holes, fuse } = this.w;
    gl.uniform4fv(u.uPal, PAL);
    gl.uniform2i(u.uN, D.nx, D.ny);
    gl.uniform1f(u.uPitch, pitch);
    gl.uniform1f(u.uBurn, fuse.burn);
    gl.uniform4fv(u.uHole, holes.list);
  }
  /* draws a box of the cloth, measured in page pixels */
  paint(x0, y0, x1, y1) {
    const { gl, card, dpr } = this.w,
      { have, wide, ring } = this,
      { p, u } = this.it,
      a = Math.max(have[0], Math.floor(y0 * dpr)),
      b = Math.min(have[1], Math.ceil(y1 * dpr)),
      l = clamp(Math.floor(x0 * dpr), 0, wide),
      r = clamp(Math.ceil(x1 * dpr), 0, wide);
    if (b <= a || r <= l) return;
    gl.useProgram(p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    gl.viewport(0, 0, wide, ring);
    gl.disable(gl.BLEND);
    card.square();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.draft);
    gl.uniform1i(u.tP, 0);
    this.tell(u);
    this.#sew(u, y0, y1);
    for (let s = a; s < b;) {
      const from = ((s % ring) + ring) % ring,
        e = Math.min(b, s + ring - from);
      gl.uniform4f(u.uBox, l / wide, from / ring, r / wide, (from + e - s) / ring);
      gl.uniform4f(u.uArea, l / dpr, s / dpr, r / dpr, e / dpr);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      s = e;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  #sew(u, y0, y1) {
    const { gl } = this.w,
      { place, tint } = this;
    let n = 0;
    place.fill(0);
    tint.fill(0);
    for (const o of this.labels) {
      if (o.y >= y1 + 40 || o.y + o.h <= y0 - 40) continue;
      place[n] = o.x;
      place[n + 1] = o.y;
      place[n + 2] = o.w;
      place[n + 3] = o.h;
      tint.set(o.c, n);
      tint[n + 3] = o.k;
      n += 4;
      if (n >= place.length) break;
    }
    gl.uniform4fv(u.uLab, place);
    gl.uniform4fv(u.uTint, tint);
  }
  /* every frame: the rows that have come into sight, and then what has changed */
  cover() {
    const { W, H, Y, dpr } = this.w,
      { ring } = this,
      a = Math.floor((Y - 24) * dpr),
      b = Math.min(a + ring, Math.ceil((Y + H + 24) * dpr)),
      [c, d] = this.have;
    if (d <= a || c >= b || d === c) {
      this.have = [a, b];
      this.dirty = [];
      this.paint(0, a / dpr, W, b / dpr);
      return;
    }
    if (b > d) {
      this.have = [Math.max(c, a), b];
      this.paint(0, d / dpr, W, b / dpr);
    }
    if (a < c) {
      this.have = [a, Math.min(d, b)];
      this.paint(0, a / dpr, W, c / dpr);
    }
    this.have = [Math.max(this.have[0], a), Math.min(this.have[1], b)];
    if (this.dirty.length > 14) this.paint(0, a / dpr, W, b / dpr);
    else for (const box of this.dirty) this.paint(...box);
    this.dirty.length = 0;
  }
}
