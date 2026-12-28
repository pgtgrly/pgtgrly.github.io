/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Turns the grains in the window into a picture: light first, then paint, then the glow round bright things.
import { noiseTile } from './gpu.js';
import { DOT, DOTS, DOWN, POST } from './look/finish.js';
import { LAMP, LAMPS, RAYS } from './look/light.js';
import { PAINT } from './look/paint.js';
import { ROOMS, linear } from './world/colours.js';

const CASCADES = 5;
const PROBE = 48; // the light moves with the page in steps of so many cells
const MARGIN = 62; // cells above the window that still shine into it

export class Painter {
  #off = 0;
  scale = 1; // how sharp the paint is: less than the screen's own sharpness on a slow machine
  tileLooks = new Float32Array(32); // which letter a tile has, and whether it came late
  spark = new Float32Array(4); // at the end of the fuse: x, y, size, there or not
  disc = new Float32Array(4);
  flash = 0;
  bursts = [];
  constructor(gpu, canvas, room = 0) {
    Object.assign(this, { gpu, canvas, room });
    gpu.add('lamp', LAMP);
    gpu.add('rays', RAYS);
    gpu.add('paint', PAINT);
    gpu.add('down', DOWN);
    gpu.add('post', POST);
    gpu.add('dots', DOT, DOTS);
    this.noise = noiseTile(gpu);
  }
  load(page, grid) {
    const { gpu } = this;
    const { gl } = gpu;
    Object.assign(this, { page, lamps: grid.lamps });
    const w = Math.ceil(page.W / PROBE) * 16;
    const h = Math.ceil((page.vh / page.C + 130) / PROBE) * 16 + 16;
    const levels = Math.floor(Math.log2(Math.max(w, h))) + 1;
    gpu.kill(this.shine, ...(this.rays ?? []));
    this.shine = gpu.target(
      gpu.texture(w, h, gl.RGBA16F, { levels }),
      gpu.texture(w, h, gl.RGBA16F, { levels }),
    );
    this.rays = [0, 1].map(() => gpu.target(gpu.texture(w * 2, h * 2, gl.RGBA16F)));
    this.left = -Math.round((w * 3 - page.W) / 2);
    this.#off = -1;
    const rooms = page.band ? [ROOMS[this.room]] : ROOMS;
    const four = (list) => Float32Array.from({ length: 32 }, (_, i) => list[i] ?? 0);
    const colours = rooms.flatMap((r) => r.pal.flatMap(linear));
    this.fixed = {
      uCave: four(page.caves.flatMap((c) => [c.x0, c.y0, c.x1, c.y1])),
      uPal: Float32Array.from({ length: 96 }, (_, i) => colours[i] ?? 0),
      uLow: four(rooms.flatMap((r, i) => [...r.low, grid.low[i] ?? 0])),
      uWH: [page.W, page.H],
      uL: [w, h],
    };
    this.air = four(rooms.flatMap((r) => r.air));
    this.size();
  }
  /* the canvas as sharp as the screen (twice is enough), the paint as sharp as the machine can bear */
  size() {
    const { gpu, canvas, page } = this;
    const { gl } = gpu;
    const budget = page.band ? 800000 : page.tall ? 1840000 : 2640000;
    const dpr = Math.min(
      devicePixelRatio || 1,
      2,
      Math.sqrt(budget / (page.vw * page.vh)),
      gpu.longest / Math.max(page.vw, page.vh),
    );
    const w = Math.max(1, Math.round(page.vw * dpr));
    const h = Math.max(1, Math.round(page.vh * dpr));
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    let [a, b] = [w, h].map((v) => Math.max(8, Math.round(v * this.scale)));
    if (this.paintW === a && this.paintH === b) return;
    this.paintW = a;
    this.paintH = b;
    gpu.kill(this.wet, ...(this.glow ?? []));
    this.wet = gpu.target(gpu.texture(a, b, gl.RGBA16F));
    this.glow = [2, 1, 1, 1].map((by) => {
      [a, b] = [a, b].map((v) => Math.max(2, v >> by));
      return gpu.target(gpu.texture(a, b, gl.RGBA16F));
    });
  }

  /* top: the first row of cells in the window. relight: false keeps the light of the last frame */
  draw(grains, top, time, relight) {
    const { gl } = this.gpu;
    gl.disable(gl.BLEND);
    const off = Math.floor((top - MARGIN) / PROBE) * PROBE;
    if (relight || off !== this.#off) {
      this.#off = off;
      this.#light(grains, top, time);
    }
    this.#paint(grains, top, time);
    if (this.bursts.length) this.#sparks(top);
    this.#finish();
  }
  #light(grains, top, time) {
    const { gpu, page, shine, rays } = this;
    const { gl } = gpu;
    const bottom = top + page.vh / page.C;
    const on = this.lamps
      .filter((l) => l.y > top - 150 && l.y < bottom + 150)
      .map((l) => ({
        ...l,
        k: l.o ? 0.8 + 0.2 * Math.sin(time * 9 + l.x) + 0.15 * Math.sin(time * 23.7 + l.x * 2) : 1,
      }))
      .concat(this.extra ?? [])
      .slice(-LAMPS);
    gpu.use('lamp', shine, {
      ...this.fixed,
      uS: grains.now.t[0],
      uH: grains.home.t[0],
      uO: [this.left, this.#off],
      uAir: this.air,
      uTile: grains.tiles,
      uNt: grains.tiles.length / 4,
      uNl: on.length,
    });
    if (on.length)
      gpu.set({
        uLamp: on.flatMap((l) => [l.x, l.y, l.r, 1]),
        uLampC: on.flatMap((l) => l.c.map((v) => v * l.k)),
      });
    gpu.fill();
    gl.activeTexture(gl.TEXTURE7);
    for (const t of shine.t) gpu.blend(t);
    gpu.use('rays', undefined, { uL: this.fixed.uL, uTop: CASCADES - 1, uE: shine.t[0], uX: shine.t[1] });
    for (let i = CASCADES - 1; i >= 0; i--) {
      gpu.set({ uI: i, uUp: rays[(i + 1) & 1].t[0] });
      gpu.into(rays[i & 1]);
      gpu.fill();
    }
  }
  #paint(grains, top, time) {
    const { gpu, page, wet, shine } = this;
    gpu.use('paint', wet, {
      ...this.fixed,
      uS: grains.now.t[0],
      uH: grains.home.t[0],
      uE: shine.t[0],
      uX: shine.t[1],
      uC: this.rays[0].t[0],
      uN: this.noise,
      uGl: this.glyphs?.texture,
      uGlN: this.glyphs?.count ?? 1,
      uO: [this.left, this.#off],
      uView: [0, top],
      uRes: [wet.w, wet.h],
      uPx: page.vw / page.C / wet.w,
      uTime: time % 1000,
      uTile: grains.tiles,
      uNt: this.glyphs ? grains.tiles.length / 4 : 0,
      uTileC: this.tileLooks,
      uDisc: this.disc,
      uStar: this.spark,
    });
    gpu.fill();
  }
  #sparks(top) {
    const { gpu, page, wet } = this;
    const { gl } = gpu;
    gpu.use('dots', undefined, { uView: [0, top], uRes: [wet.w, wet.h], uPx: page.vw / page.C / wet.w });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    for (const b of this.bursts) {
      gpu.set({
        uFrom: [b.x, b.y, b.speed, 420 * page.S],
        uAge: b.age,
        uSeed: b.seed,
        uKind: b.gold ? 1 : 0,
      });
      gl.drawArrays(gl.POINTS, 0, b.gold ? 260 : 1500);
    }
    gl.disable(gl.BLEND);
  }
  #finish() {
    const { gpu, wet, glow, canvas } = this;
    gpu.use('down');
    let from = wet;
    for (const g of glow) {
      gpu.set({ uT: from.t[0], uR: [g.w, g.h], uK: from === wet ? 0.5 : 0 });
      gpu.into(g);
      gpu.fill();
      from = g;
    }
    gpu.use('post', null, {
      uT: wet.t[0],
      uR: [canvas.width, canvas.height],
      uFlash: this.flash * 0.38,
      ...Object.fromEntries(glow.map((g, i) => ['uB' + i, g.t[0]])),
    });
    gpu.fill();
  }
}
