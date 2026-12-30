/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Here the pieces of the lock are made. Each is drawn twice on plain canvases, once in its colours and once in greys that say
// how high every place stands. The graphics card presses the greys into a relief, once, and both go into a book of sheets.
//
//   const b = forge.book(1024, 2);
//   const screw = b.make(40, 40, (t) => { t.fill(path, ink, up, gloss); … }, { fine: 2, reach: 3 });
//
// `up` is from 0 to 1. `gloss` below 0 is glaze, wood or wool, above 0 metal: 1 is polished, 0.1 as rough as cast iron.
import { FILL } from './stage/card.js';

const GAP = 3;
const PRESS = `#version 300 es
precision highp float;
uniform sampler2D lift;
uniform vec4 how; // how far an edge is rounded, how steep, how far a hollow darkens, how much
uniform vec2 dots;
in vec2 v;
out vec4 o;
void main() {
  vec4 here = texture(lift, v);
  float h = here.r, low = 0.0;
  vec2 lean = vec2(0.0);
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 0.5235988;
    vec2 way = vec2(cos(a), sin(a));
    float near = texture(lift, v + way * how.x * 0.34 / dots).r,
      half_ = texture(lift, v + way * how.x * 0.72 / dots).r,
      wide = texture(lift, v + way * how.x * 1.2 / dots).r;
    lean -= way * (near * 0.42 + half_ * 0.36 + wide * 0.22);
    low += max(0.0, texture(lift, v + way * how.z / dots).r - h) + max(0.0, texture(lift, v + way * how.z * 0.45 / dots).r - h);
  }
  lean *= how.y / 3.732;
  lean /= sqrt(1.0 + dot(lean, lean));
  o = vec4(lean * 0.49804 + 0.50196, here.g, clamp(1.0 - low / 24.0 * how.w, 0.0, 1.0));
}`;

const grey = (up, gloss) => {
  const g = gloss < 0 ? -gloss * 0.42 : 0.58 + gloss * 0.42;
  return `rgb(${Math.round(up * 255)} ${Math.round(g * 255)} 0)`;
};
const path = (p) => (typeof p === 'string' ? new Path2D(p) : p);

// two canvases that are drawn on as one
class Pair {
  constructor(w, h, fine, gloss) {
    this.w = w;
    this.h = h;
    const W = Math.ceil(w * fine),
      H = Math.ceil(h * fine);
    [this.ink, this.up] = [0, 1].map(() => {
      const c = Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d');
      c.lineJoin = c.lineCap = 'round';
      return c;
    });
    this.up.fillStyle = grey(0, gloss);
    this.up.fillRect(0, 0, W, H);
    this.both((c) => c.setTransform(fine, 0, 0, fine, W / 2, H / 2));
  }
  both(f) {
    f(this.ink);
    f(this.up);
  }
  fill(p, ink, up, gloss = 0.7, rule = 'nonzero') {
    p = path(p);
    if (ink) {
      this.ink.fillStyle = ink;
      this.ink.fill(p, rule);
    }
    if (up !== undefined && up !== null) {
      this.up.fillStyle = typeof up === 'number' ? grey(up, gloss) : up;
      this.up.fill(p, rule);
    }
  }
  line(p, wide, ink, up, gloss = 0.7) {
    p = path(p);
    if (ink) {
      this.ink.strokeStyle = ink;
      this.ink.lineWidth = wide;
      this.ink.stroke(p);
    }
    if (up !== undefined && up !== null) {
      this.up.strokeStyle = typeof up === 'number' ? grey(up, gloss) : up;
      this.up.lineWidth = wide;
      this.up.stroke(p);
    }
  }
  disc(x, y, r, ink, up, gloss, ry = r, a = 0) {
    const p = new Path2D();
    p.ellipse(x, y, r, ry, a, 0, 7);
    this.fill(p, ink, up, gloss);
  }
  // heights that run: a dome, from the middle outwards
  dome(x, y, r, from, to, gloss) {
    const g = this.up.createRadialGradient(x, y, 0, x, y, r);
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      g.addColorStop(t, grey(to + (from - to) * Math.sqrt(Math.max(0, 1 - t * t)), gloss));
    }
    return g;
  }
  // a rod that lies between two lines
  rod(x, y, X, Y, from, to, gloss) {
    const g = this.up.createLinearGradient(x, y, X, Y);
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      g.addColorStop(t, grey(from + (to - from) * Math.sqrt(Math.max(0, 1 - (t * 2 - 1) ** 2)), gloss));
    }
    return g;
  }
  // what comes off a lathe: `half(y)` is how wide it is there
  turned(half, y0, y1, ink, gloss = 0.9, low = 0.05, high = 1, step = 1) {
    for (let y = y0; y < y1; y += step) {
      const w = half(y + step / 2);
      if (w > 0.2)
        this.fill(
          `M${-w} ${y}H${w}V${Math.min(y1, y + step) + 0.4}H${-w}Z`,
          typeof ink === 'function' ? ink(y) : ink,
          this.rod(-w, 0, w, 0, low, high, gloss),
        );
    }
  }
  slope(x, y, X, Y, from, to, gloss) {
    const g = this.up.createLinearGradient(x, y, X, Y);
    g.addColorStop(0, grey(from, gloss));
    g.addColorStop(1, grey(to, gloss));
    return g;
  }
  hole(p) {
    p = path(p);
    this.both((c) => {
      c.save();
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = '#000';
      if (c === this.ink) c.fill(p);
      c.restore();
    });
    this.up.fillStyle = grey(0, 0.5);
    this.up.fill(p);
  }
  within(p, draw) {
    p = path(p);
    this.both((c) => {
      c.save();
      c.clip(p);
    });
    draw(this);
    this.both((c) => c.restore());
  }
  at(x, y, a, k, draw) {
    this.both((c) => {
      c.save();
      c.translate(x, y);
      if (a) c.rotate(a);
      if (k !== 1) c.scale(Array.isArray(k) ? k[0] : k, Array.isArray(k) ? k[1] : k);
    });
    draw(this);
    this.both((c) => c.restore());
  }
}

export function forge(kit) {
  const { gl } = kit,
    program = kit.program(PRESS, FILL),
    lift = kit.texture(),
    frame = gl.createFramebuffer();

  function pages(side, count, format, round) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1 + Math.floor(Math.log2(side)), format, side, side, count);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, w, round ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    return t;
  }
  // the greys of `pair` as a relief into layer `page` of `into`
  function press(
    pair,
    into,
    page,
    x,
    y,
    { reach = 2, steep = 1.5, hollow = reach * 3, dark = 1, round },
    fine,
  ) {
    const { width: w, height: h } = pair.up.canvas;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, lift);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, side, round ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, pair.up.canvas);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, into, 0, page);
    gl.viewport(x, y, w, h);
    gl.disable(gl.BLEND);
    kit.use(program, { lift, how: [reach * fine, steep, hollow * fine, dark], dots: [w, h] });
    kit.fill();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  const drop = (pair) => pair.both((c) => (c.canvas.width = c.canvas.height = 0));

  // a book of sheets: colours and relief, page by page
  // It begins with one page, and gets another when that is full
  function more(old, side, count) {
    const fresh = pages(side, count, gl.RGBA8);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    for (let i = 0; i < count - 1; i++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, old, 0, i);
      gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 0, 0, side, side);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteTexture(old);
    return fresh;
  }
  function book(side) {
    let inks = pages(side, 1, gl.RGBA8),
      lifts = pages(side, 1, gl.RGBA8),
      count = 1,
      page = 0,
      x = GAP,
      y = GAP,
      row = 0,
      wet = false;
    const todo = [];
    const it = {
      lazy: false, // true: what isn't painted yet is left out, and never painted at once
      get inks() {
        return inks;
      },
      get lifts() {
        return lifts;
      },
      // a sheet of its own size, that is painted later: when `work` comes to it, or when it is first needed
      make(w, h, draw, how) {
        const s = { book: it, w, h, part: null };
        todo.push({ s, work: it.slowly(w, h, Array.isArray(draw) ? draw : [draw], how) });
        return s;
      },
      // one step of it. True when it is there
      further(job) {
        const { done, value } = job.work.next();
        if (!done) return false;
        todo.splice(todo.indexOf(job), 1);
        return Object.assign(job.s, value);
      },
      paint(job) {
        while (!it.further(job));
      },
      need(s) {
        const job = todo.find((q) => q.s === s);
        if (job) it.paint(job);
      },
      // this one before the others
      want(s) {
        const i = todo.findIndex((q) => q.s === s);
        if (i > 0) todo.unshift(...todo.splice(i, 1));
      },
      get waiting() {
        return todo.length;
      },
      // all that is waiting, one after the other, or only the first `n`
      *work(n = Infinity) {
        while (todo.length && n-- > 0) {
          const job = todo[0];
          while (!job.s.part && !it.further(job)) yield;
          yield;
        }
        yield* it.air();
      },
      // the same in several goes, for ahead.js. With `flat` it has no relief: it is painted with its light
      *slowly(w, h, draws, { fine = 1, gloss = 0.5, flat = false, ...how } = {}) {
        fine = Math.min(fine, (side - 2 * GAP - 1) / Math.max(w, h));
        const W = Math.ceil(w * fine),
          H = Math.ceil(h * fine),
          pair = new Pair(w, h, fine, gloss);
        for (const draw of draws) {
          draw(pair);
          if (draws.length > 1) yield;
        }
        if (x + W + GAP > side) {
          x = GAP;
          y += row + GAP;
          row = 0;
        }
        if (y + H + GAP > side) {
          page++;
          x = y = GAP;
          row = 0;
        }
        if (page >= count) {
          count = page + 1;
          inks = more(inks, side, count);
          lifts = more(lifts, side, count);
        }
        const s = { book: it, page, w, h, part: [x / side, y / side, W / side, H / side] };
        const at = [x, y];
        x += W + GAP;
        row = Math.max(row, H);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, inks);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texSubImage3D(
          gl.TEXTURE_2D_ARRAY,
          0,
          ...at,
          s.page,
          W,
          H,
          1,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          pair.ink.canvas,
        );
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        if (!flat) press(pair, lifts, s.page, ...at, how, fine);
        wet = true;
        drop(pair);
        return s;
      },
      // smaller copies, for what is far away or out of focus
      dry() {
        for (const _ of it.air());
      },
      // the same, one after the other
      *air() {
        if (!wet) return;
        wet = false;
        for (const relief of [false, true]) {
          if (relief) yield;
          gl.activeTexture(gl.TEXTURE0);
          // asked for now: the book may have got another page meanwhile
          gl.bindTexture(gl.TEXTURE_2D_ARRAY, relief ? lifts : inks);
          gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
        }
      },
      again() {
        page = row = 0;
        x = y = GAP;
      },
      drop() {
        gl.deleteTexture(inks);
        gl.deleteTexture(lifts);
      },
    };
    return it;
  }
  // finishes that repeat, for the plates. `draw` gets a square of 256 and paints over its edges as well
  function* grain(all, side = 256) {
    const t = pages(side, all.length, gl.RGBA8, true);
    for (const [i, { draw, ...how }] of all.entries()) {
      const pair = new Pair(256, 256, side / 256, 0.5);
      pair.both((c) => c.setTransform(side / 256, 0, 0, side / 256, 0, 0));
      draw(pair);
      press(pair, t, i, 0, 0, { reach: 1.4, round: true, ...how }, side / 256);
      drop(pair);
      yield;
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    return t;
  }
  return { book, grain };
}
