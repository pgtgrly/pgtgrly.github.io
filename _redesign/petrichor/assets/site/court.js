/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The court as the graphics card knows it: its maps, the water on it, and one frame of its picture.
import { gpu } from './gpu.js';
import { GRAIN, SHEETS, NEAR_V, NEAR_F, WHEN_F, SLAB_V, SLAB_F } from './stone.js';
import { FLOOR } from './floor.js';
import { FLUX, DEEP, SOAK, COPY, DROP_V, DROP_F, LEVEL } from './water.js';
import { LIGHT, POST, MARK } from './light.js';
import { Sand, DENT_V, DENT_F } from './sand.js';
import { THING_V, THING_F, STREAK_V, STREAK_F, CROWN_V, CROWN_F, STEAM_V, STEAM_F, KINDS } from './things.js';
import { FALL } from './plan.js';
import { clamp } from './kit/shape.js';

const FINE = 121; // texels to a metre of floor
const COARSE = 0.5; // the water's grid, against the floor's
const DROPS = 1400; // drops you can see fall at one time

export class Court {
  constructor(canvas, { keep = false, detail = 1 }) {
    this.g = gpu(canvas, keep);
    this.canvas = canvas;
    this.detail = detail;
    this.time = 0;
    this.owed = 0;
    this.odd = false;
    this.seen = new Float32Array(DROPS * 4);
    this.next = 0;
    this.pour = Object.assign(new Float32Array(32), { n: 4 });
    this.blobs = Object.assign(new Float32Array(32), { n: 4 });
    this.dials = Object.assign(new Float32Array(12), { n: 4 });
    this.seek = Object.assign(new Float32Array(8), { n: 4 });
    const { make } = this.g;
    this.P = {
      grain: make(GRAIN, undefined, 'grain'),
      sheets: make(SHEETS, undefined, 'sheets'),
      near: make(NEAR_F, NEAR_V, 'near'),
      when: make(WHEN_F, NEAR_V, 'when'),
      slab: make(SLAB_F, SLAB_V, 'slab'),
      floor: make(FLOOR, undefined, 'floor'),
      flux: make(FLUX, undefined, 'flux'),
      deep: make(DEEP, undefined, 'deep'),
      soak: make(SOAK, undefined, 'soak'),
      copy: make(COPY, undefined, 'copy'),
      drop: make(DROP_F, DROP_V, 'drop'),
      level: make(LEVEL, undefined, 'level'),
      light: make(LIGHT, undefined, 'light'),
      post: make(POST, undefined, 'post'),
      thing: make(THING_F, THING_V, 'thing'),
      streak: make(STREAK_F, STREAK_V, 'streak'),
      crown: make(CROWN_F, CROWN_V, 'crown'),
      steam: make(STEAM_F, STEAM_V, 'steam'),
      dent: make(DENT_F, DENT_V, 'dent'),
    };
  }
  ready() {
    return this.g.ready();
  }

  // cut this plan into the stone
  lay(plan, drawings) {
    const { gl, tex, target, depth, use, tri, max } = this.g,
      { P } = this,
      [w, h] = plan.size,
      // Near, floor and the two wet maps alone use 32 bytes for every
      // fine texel, before mipmaps. Bound the total area in either orientation.
      budget = this.g.weak ? 620000 : Math.min(innerWidth, innerHeight) < 640 ? 1530000 : 2510000,
      k = Math.min(max / Math.max(w, h), FINE * this.detail, Math.sqrt(budget / (w * h)));
    this.detail = k / FINE;
    this.plan = plan;
    this.size = plan.size;
    this.texel = 1 / k;
    const W = Math.round(w * k),
      H = Math.round(h * k),
      half = [Math.round(W * COARSE), Math.round(H * COARSE)];
    if (!this.grain)
      for (const name of ['grain', 'sheets']) {
        const f = target(tex(1024, 1024, gl.RGBA8, { mip: 1, wrap: gl.REPEAT }));
        use(P[name], f);
        tri();
        gl.bindTexture(gl.TEXTURE_2D, f.t[0]);
        gl.generateMipmap(gl.TEXTURE_2D);
        this[name] = f.t[0];
        gl.deleteFramebuffer(f);
      }
    for (const f of this.made ?? []) this.g.kill(f);
    const on = { wrap: gl.MIRRORED_REPEAT },
      near = target(tex(W, H, gl.RGBA16F, on)),
      when = depth(target(tex(...half, gl.RGBA16F, on))),
      slab = target(tex(...half, gl.RGBA8, { ...on, near: 1 })),
      floor = target(tex(W, H, gl.RGBA16F, { ...on, mip: 1 }));
    this.near = near;
    this.when = when;
    this.slab = slab;
    this.floor = floor;
    this.clear(near, 9);
    this.clear(when, 99);
    this.buffer ??= gl.createBuffer();
    this.dials.set(plan.dials.flatMap((d) => [d.x, d.y, d.r, d.angle]));
    const strokes = (list) =>
      list.flatMap(({ points, wide = 0, from = 0, to = 0 }) =>
        points
          .slice(1)
          .flatMap((b, i) => [
            ...points[i],
            ...b,
            wide,
            from + ((to - from) * i) / (points.length - 1),
            from + ((to - from) * (i + 1)) / (points.length - 1),
          ]),
      );
    const cuts = strokes(plan.cuts.map((c) => ({ ...c, wide: -c.thin })));
    this.stroke(P.near, near, strokes(plan.joints.map((points) => ({ points }))), 0);
    this.stroke(P.near, near, cuts, 1);
    this.stroke(P.near, near, strokes(plan.letters), 2);
    this.stroke(
      P.near,
      near,
      strokes(
        plan.beds.map((b) => ({
          points: [
            [b.x - Math.max(0, b.w - b.h), b.y - Math.max(0, b.h - b.w)],
            [b.x + Math.max(0, b.w - b.h) + 0.01, b.y + Math.max(0, b.h - b.w)],
          ],
          wide: Math.min(b.w, b.h),
        })),
      ),
      3,
    );
    this.cuts = cuts;
    this.stroke(P.when, when, cuts, -1, 0.09);
    // the slabs, then the worked stones on top of them
    const rings = [
      ...plan.slabs,
      ...plan.dials.map((d, i) => ({
        points: Array.from({ length: 48 }, (_, k) => [
          d.x + d.r * Math.cos((k / 48) * 6.2832),
          d.y + d.r * Math.sin((k / 48) * 6.2832),
        ]),
        tone: [0.62 + i * 0.12, 0.2 + i * 0.3, 0.2, 0.1 + i * 0.27],
      })),
    ];
    const flat = rings.flatMap(({ points: q, tone }) =>
      q.slice(2).flatMap((_, i) => [q[0], q[i + 1], q[i + 2]].flatMap((v) => [...v, ...tone])),
    );
    this.fill(flat, 24, [
      [0, 2, 0],
      [1, 4, 8],
    ]);
    use(P.slab, slab, { uCourt: this.size });
    gl.drawArrays(gl.TRIANGLES, 0, flat.length / 6);
    this.done(2);
    use(P.floor, floor, {
      uNear: near.t[0],
      uSheets: this.sheets,
      uSlab: slab.t[0],
      uCourt: this.size,
      uFall: FALL,
      uDial: Object.assign(new Float32Array(12), { n: 4 }),
    });
    tri();
    gl.bindTexture(gl.TEXTURE_2D, floor.t[0]);
    gl.generateMipmap(gl.TEXTURE_2D);
    const pair = (a, b) =>
      [0, 1].map(() => {
        const f = target(tex(a, b, gl.RGBA16F, on));
        this.clear(f, 0);
        return f;
      });
    this.water = pair(...half);
    this.flux = pair(...half);
    this.wet = pair(W, H);
    this.level = target(tex(...half, gl.RGBA16F, on), tex(...half, gl.RGBA16F, on));
    this.clear(this.level, 0);
    this.sand = new Sand(plan.beds);
    this.dents = target(tex(...this.sand.res, gl.RGBA16F));
    this.clear(this.dents, 0);
    this.made = [this.dents, near, when, slab, floor, ...this.water, ...this.flux, ...this.wet, this.level];
    this.drawings = drawings;
    if (this.drawn) gl.deleteTexture(this.drawn);
    this.drawn = tex(drawings.canvas.width, drawings.canvas.height, gl.RGBA8);
  }
  clear(f, v) {
    const { gl } = this.g;
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.clearColor(v, v, v, v);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }
  fill(data, stride, parts, each = 0) {
    const { gl } = this.g;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      data instanceof Float32Array ? data : new Float32Array(data),
      gl.DYNAMIC_DRAW,
    );
    for (const [i, n, at] of parts) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, at);
      gl.vertexAttribDivisor(i, each);
    }
  }
  done(n) {
    const { gl } = this.g;
    for (let i = 0; i < n; i++) {
      gl.vertexAttribDivisor(i, 0);
      gl.disableVertexAttribArray(i);
    }
  }
  stroke(program, into, data, channel, reach = 0.34) {
    const { gl, use } = this.g;
    this.fill(
      data,
      28,
      [
        [0, 4, 0],
        [1, 3, 16],
      ],
      1,
    );
    use(program, into, { uCourt: this.size, uReach: reach });
    if (channel < 0) gl.enable(gl.DEPTH_TEST);
    else {
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MIN);
      gl.colorMask(...[0, 1, 2, 3].map((i) => i === channel));
    }
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, data.length / 7);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.blendEquation(gl.FUNC_ADD);
    gl.colorMask(true, true, true, true);
    this.done(2);
  }

  // the same court on coarser maps, for a slow machine: what is wet stays wet
  coarser(detail) {
    const { use, tri, kill } = this.g,
      kept = [this.wet[0], this.water[0]],
      dials = [...this.dials];
    this.made = this.made.filter((f) => !kept.includes(f));
    this.detail = detail;
    const { sand } = this,
      dents = this.dents;
    this.made = this.made.filter((f) => f !== dents);
    this.lay(this.plan, this.drawings);
    this.dials.set(dials);
    this.drawings.changed = true;
    kept.forEach((f, i) => {
      use(this.P.copy, [this.wet[0], this.water[0]][i], { uPic: f.t[0] });
      tri();
      kill(f);
    }); // (a framebuffer blit here stopped later drops from being written)
    kill(this.dents);
    this.made[0] = this.dents = dents;
    this.sand = sand;
  }
  // drops that have just landed, four numbers each: where, how big, how wet
  land(drops) {
    if (!drops.length) return;
    const { gl, use } = this.g;
    this.fill(drops, 16, [[0, 4, 0]]);
    use(this.P.drop, this.wet[0], { uFloor: this.floor.t[0], uCourt: this.size });
    gl.enable(gl.BLEND);
    gl.blendEquation(gl.MAX);
    gl.drawArrays(gl.POINTS, 0, drops.length / 4);
    gl.disable(gl.BLEND);
    gl.blendEquation(gl.FUNC_ADD);
    this.done(1);
  }
  // craters in the sand: where and how big; a negative size smooths it
  dent(list) {
    if (!list.length) return;
    const { gl, use } = this.g;
    this.fill(
      list.flatMap((q) => [...q, this.time]),
      16,
      [[0, 4, 0]],
    );
    use(this.P.dent, this.dents, { uBeds: this.sand.box });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.POINTS, 0, list.length);
    gl.disable(gl.BLEND);
    this.done(1);
  }
  // a drop you will see fall: it lands at `when`
  show(x, y, r, when) {
    const i = this.next * 4;
    this.seen[i] = x;
    this.seen[i + 1] = y;
    this.seen[i + 2] = r;
    this.seen[i + 3] = when;
    this.next = (this.next + 1) % DROPS;
  }

  // one step of the water. s: the state of the storm (see scene.js); more: another step follows before the next picture
  step(dt, s, more = false) {
    const { use, tri } = this.g,
      { P } = this,
      n = Math.ceil(dt / (0.0275 * clamp(1 / this.detail, 1, 2))),
      common = { uCourt: this.size, uDial: this.dials, uDt: dt / n };
    this.time += dt;
    for (let i = 0; i < n; i++) {
      use(P.flux, this.flux[1], {
        uWater: this.water[0].t[0],
        uFlux: this.flux[0].t[0],
        uFloor: this.floor.t[0],
        uDt: dt / n,
        uLod: 1,
      });
      tri();
      this.flux.reverse();
      use(P.deep, this.water[1], {
        ...common,
        uWater: this.water[0].t[0],
        uFlux: this.flux[0].t[0],
        uNear: this.near.t[0],
        uWhen: this.when.t[0],
        uFloor: this.floor.t[0],
        uRain: s.rain,
        uDry: s.dry,
        uFront: s.front,
        uPour: this.pour,
        uKeep: s.keep,
        uBlast: s.blast,
      });
      tri();
      this.water.reverse();
    }
    this.owed += dt;
    if (more || (dt < 0.03 && (this.odd = !this.odd))) return;
    dt = this.owed;
    this.owed = 0; // the fine map is large: every second frame is enough
    use(P.soak, this.wet[1], {
      uWet: this.wet[0].t[0],
      uWater: this.water[0].t[0],
      uFloor: this.floor.t[0],
      uSheets: this.sheets,
      uDrawn: this.drawn,
      uDen: this.den(),
      uSlab: this.slab.t[0],
      uCourt: this.size,
      uDt: dt,
      uDry: [s.dryPaving, s.dry],
      uRain: s.rain,
      uBlast: s.blast,
      uKeep: s.keep,
      uName: this.name(),
      uField: this.field(),
      uSeek: this.seek,
      uThirst: [s.thirst, this.time, s.loyal, s.drink],
    });
    tri();
    this.wet.reverse();
  }
  // which kind of mark is cut at this place: the same dice as the light's `kindAt`
  kindAt(x, y) {
    const CELL = MARK,
      { field: f } = this.plan,
      c = [Math.floor((x - f.x) / CELL), Math.floor((y - f.y) / CELL), 71].map((v) => (v + 100000) >>> 0),
      mul = Math.imul,
      u = c.map((v) => (mul(v, 1664525) + 1013904223) >>> 0);
    const stir = () => {
      u[0] = (u[0] + mul(u[1], u[2])) >>> 0;
      u[1] = (u[1] + mul(u[2], u[0])) >>> 0;
      u[2] = (u[2] + mul(u[0], u[1])) >>> 0;
    };
    stir();
    u.forEach((v, i) => (u[i] = (v ^ (v >>> 16)) >>> 0));
    stir();
    return Math.floor(u[0] * 2.3283064e-10 * 6);
  }
  field() {
    const { x, y, w, h } = this.plan.field;
    return [x, y, w, h];
  }
  name() {
    const { x, y, w, h } = this.plan.text;
    return [x, y, w / 2 + 0.25, h / 2 + 0.2];
  }
  den() {
    const { x, y, w, h } = this.plan.den;
    return [x, y, w, h];
  }

  // the picture. c: the camera (eye, x, y, z, tan, focus), s: the storm, things: what stands on the floor
  draw(c, s, things) {
    const { gl, use, tri, tex, target, kill } = this.g,
      { P, canvas } = this,
      W = canvas.width,
      H = canvas.height;
    if (!this.hdr || this.hdr.w !== W || this.hdr.h !== H) {
      kill(this.hdr);
      this.hdr = target(tex(W, H));
    }
    if (this.drawings.changed) {
      gl.bindTexture(gl.TEXTURE_2D, this.drawn);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.drawings.canvas);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      this.drawings.changed = false;
    }
    if (this.drawings.fired && this.drawings.badge) {
      const image = this.drawings.badge;
      this.enamel ??= tex(image.width, image.height, gl.RGBA8, { mip: 1 });
      gl.bindTexture(gl.TEXTURE_2D, this.enamel);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      this.drawings.fired = false;
    }
    use(P.level, this.level, { uWater: this.water[0].t[0], uFloor: this.floor.t[0], uLod: 1 });
    tri();
    this.blobs.fill(0);
    things
      .slice(0, 8)
      .forEach((q, i) => this.blobs.set([q.x, q.y, q.shade ?? q.size, q.tall ?? q.size * 0.4], i * 4));
    const eye = { uEye: c.eye, uX: c.x, uY: c.y, uZ: c.z, uTan: c.tan, uAsp: W / H },
      air = {
        uSheets: this.sheets,
        uSun: s.sunAt,
        uStorm: s.storm,
        uTime: this.time,
        uSunny: s.sunny,
        uFlash: s.flash,
        uLeaves: s.leaves,
      };
    use(P.light, this.hdr, {
      ...eye,
      ...air,
      uFloor: this.floor.t[0],
      uNear: this.near.t[0],
      uSlab: this.slab.t[0],
      uWhen: this.when.t[0],
      uGrain: this.grain,
      uWet: this.wet[0].t[0],
      uWater: this.level.t[0],
      uRuns: this.level.t[1],
      uDrawn: this.drawn,
      uCourt: this.size,
      uRain: s.rain,
      uGleam: s.gleam,
      uTexel: this.texel,
      uFall: FALL,
      uFront: s.front,
      uMirror: s.mirror,
      uDial: this.dials,
      uDen: this.den(),
      uField: this.field(),
      uSeek: this.seek,
      uDents: this.dents.t[0],
      uBeds: this.sand.box,
      uLid: [...this.plan.eye, s.lid, 0],
      uGaze: s.gaze,
      uSpark: s.spark,
      uKeep: s.keep,
      uBlob: this.blobs,
    });
    tri();
    for (const q of things) {
      use(P.thing, this.hdr, {
        ...eye,
        ...air,
        uAt: [q.x, q.y, (q.z ?? 0) - FALL * q.y, q.turn ?? 0],
        uReach: q.reach ?? q.size * 1.5,
        uSize: q.size,
        uKind: KINDS[q.kind],
        uFace: this.enamel || this.sheets,
        uWetness: q.wet ?? s.wetness,
        uMove: q.move ?? 0,
        uGround: -FALL * q.y - (q.sunk ?? 0.004),
      });
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    // rain, crowns and steam lie over the picture and leave its depth alone
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.colorMask(true, true, true, false);
    const lit = 1 + s.sunny * s.gleam; // with the sun behind it, rain is brighter than the stone
    const tint = [0.62 + s.sunny * 0.5, 0.66 + s.sunny * 0.42, 0.72 + s.sunny * 0.3].map((v) => v * lit);
    if (s.rain > 0.01 || s.dripping > 0) {
      this.fill(this.seen, 16, [[0, 4, 0]], 1);
      use(P.streak, this.hdr, { ...eye, uTime: this.time, uPx: 1 / H, uFall: FALL, uTint: tint });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, DROPS);
      use(P.crown, this.hdr, {
        ...eye,
        uTime: this.time,
        uHigh: H,
        uDust: 1 - s.wetness,
        uFall: FALL,
        uTint: tint,
      });
      gl.drawArraysInstanced(gl.POINTS, 0, 10, DROPS);
      this.done(1);
    }
    if (s.steam[3] > 0.004) {
      use(P.steam, this.hdr, {
        ...eye,
        uSheets: this.sheets,
        uTime: this.time,
        uFall: FALL,
        uOver: s.steam,
        uTint: [0.8 + s.sunny * 0.5, 0.79 + s.sunny * 0.36, 0.78 + s.sunny * 0.2],
      });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 70);
    }
    gl.colorMask(true, true, true, true);
    gl.disable(gl.BLEND);
    use(P.post, null, {
      uPic: this.hdr.t[0],
      uTime: this.time,
      uExp: s.exposure,
      uFocus: c.focus,
      uBlur: s.blur,
      uWords: s.words,
      uNote: s.note,
      uDim: [s.shade, s.fade, s.dim],
      uTop: s.top,
      uDark: s.dark,
      uMenu: s.menu,
    });
    tri();
  }
}
