/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hall and everything in it, and how one picture of it is made: shadows, the floor's own picture of what stands on it, the light, the lens, the film.
import { gl, Camera, Target, seen, flat, times, unit, cross, numbers } from './gpu.js';
import { ROOM, SUN } from './hall/room.js';
import { Floor, Hall } from './hall/floor.js';
import { Pen } from './hall/pen.js';
import { furnish } from './hall/props.js';
import { Tiles, SHADE } from './tiles.js';
import { Thing, draw as drawThings } from './things.js';
import { Film } from './film.js';
import { Bits } from './bits.js';
import { Live } from './live.js';
import { Giants } from './giants.js';
import { Balloons } from './balloons.js';
import { Board } from './studio/board.js';
import { Crew } from './studio/crew.js';
import { Tour } from './tour.js';
import { lay, BENCH, STAIRS } from './course/course.js';
import { paint } from './course/walls.js';

/* a painted sheet, for the faces of the stones in the walls */
function sheet(canvas) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  const more = gl.getExtension('EXT_texture_filter_anisotropic');
  if (more) gl.texParameterf(gl.TEXTURE_2D, more.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return t;
}
/* how much of the floor's light the things standing on it keep: a plan of the hall, blurred */
function crowd(sets, feet) {
  const k = 40; // cells to a metre
  const [w, h] = [(ROOM.x1 - ROOM.x0) * k, (ROOM.z1 - ROOM.z0) * k];
  let a = new Float32Array(w * h),
    b = new Float32Array(w * h);
  const put = (x, z, v) => {
    const [i, j] = [Math.floor((x - ROOM.x0) * k), Math.floor((z - ROOM.z0) * k)];
    if (i >= 0 && j >= 0 && i < w && j < h) a[j * w + i] += v;
  };
  for (const { n, at } of sets)
    for (let i = 0; i < n; i++) if (at[i * 4 + 1] < 0.01) put(at[i * 4], at[i * 4 + 2], 1.2);
  for (const [x, z, l, d, turn] of feet)
    for (let p = -l / 2; p <= l / 2; p += 0.02)
      for (let q = -d / 2; q <= d / 2; q += 0.02)
        put(x + p * Math.cos(turn) + q * Math.sin(turn), z + q * Math.cos(turn) - p * Math.sin(turn), 1.4);
  const R = 2;
  for (let pass = 0; pass < 2; pass++)
    for (const [step, count, line, lines] of [
      [1, w, w, h],
      [w, h, 1, w],
    ]) {
      for (let l = 0; l < lines; l++) {
        let sum = 0;
        for (let i = -R; i < count + R; i++) {
          if (i + R < count) sum += a[l * line + (i + R) * step];
          if (i - R - 1 >= 0) sum -= a[l * line + (i - R - 1) * step];
          if (i >= 0 && i < count) b[l * line + i * step] = sum / (2 * R + 1);
        }
      }
      [a, b] = [b, a];
    }
  const out = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = 255 * (1 - Math.exp(-a[i] * 1.5));
  return numbers(out, w, h, { size: 1, smooth: true });
}

import { prepared } from './linking.js';
export class Stage {
  /* words: { name, talks, posts, apps }; fonts: { body, head }, each size and weight to a font; quality: { shadow, samples, beams, cube, floor, fine }; say: a noise */
  constructor(canvas, { words, fonts, narrow, quality, say }) {
    Object.assign(this, { canvas, quality, narrow });
    const course = (this.course = lay({
      text: words.name,
      narrow,
      font: (s) => fonts.body(s, 900),
      talks: words.talks,
      posts: words.posts.length,
    }));
    this.tiles = new Tiles(course.set);
    this.fly = new Tiles(course.fly, { paint: sheet(paint(words.posts, fonts.head)) });
    this.live = new Live(this.tiles, course.set);
    this.board = new Board(narrow, (s) => fonts.body(s, 900), words.apps);
    this.bits = new Bits();
    this.crew = new Crew(this.board, this.bits, say);
    this.giants = new Giants(course.giants);
    this.balloons = new Balloons(course.run.balloons, this.bits, say);
    const pen = new Pen();
    furnish(pen, narrow, BENCH, STAIRS);
    this.furniture = new Thing(pen);
    this.floor = new Floor(SHADE, quality.floor);
    this.hall = new Hall();
    this.film = new Film();
    this.cam = new Camera();
    this.tour = new Tour(course, this.board, this.giants, narrow);
    this.shade = new Target(quality.shadow, quality.shadow, { color: false, depth: 'map' });
    this.near = crowd([course.set, course.fly, this.board.set], [...pen.feet, ...this.crew.feet]);
    // the order in which they go, to know how many still stand
    this.order = Float32Array.from([
      ...course.set.when.filter((_, i) => i % 4 === 0),
      ...course.fly.when.filter((_, i) => i % 4 === 0),
    ]).sort();
    this.count = this.order.length;
    this.flights = course.fly.when.filter((_, i) => i % 4 === 0).sort();
  }
  async prepare() {
    await prepared(gl);
    this.floor.paint();
    this.hall.photograph(this.quality.cube);
  }
  /* how many of a sorted list the wave has reached */
  gone(wave, list = this.order) {
    let [low, high] = [0, list.length];
    while (low < high) {
      const m = (low + high) >> 1;
      list[m] < wave ? (low = m + 1) : (high = m);
    }
    return low;
  }
  size(w, h) {
    if (this.canvas.width !== w) this.canvas.width = w;
    if (this.canvas.height !== h) this.canvas.height = h;
    this.film.size(w, h, this.quality);
  }
  #sunlight(focus, R) {
    const f = SUN.map((v) => -v);
    const r = unit(cross(f, [0, 1, 0]));
    const u = cross(r, f);
    const V = R * SUN[1] + 0.35;
    // whole steps of the map, so that the edges of the shadows keep still while the camera moves
    const S = this.quality.shadow;
    const snap = (d, size) => {
      const step = (2 * size) / S;
      const at = focus[0] * d[0] + focus[1] * d[1] + focus[2] * d[2];
      return Math.round(at / step) * step - at;
    };
    const [dr, du] = [snap(r, R), snap(u, V)];
    const eye = focus.map((v, i) => v + SUN[i] * 20 + r[i] * dr + u[i] * du);
    return {
      all: times(flat(-R, R, -V, V, 20 - R - 1.2, 20 + R + 0.4), seen(r, u, f, eye)),
      grain: [Math.max(0.0004, (R / S) * 1.6), Math.max(0.0004, (R / S) * 1.2) / (2 * R + 1.6), 1.6 / S],
    };
  }
  /* shot: what tour.js gives; time: seconds, for dust and grain */
  draw(shot, time) {
    const { cam, film, shade, tiles, fly, board, hall, near, floor, live } = this;
    const [w, h] = [this.canvas.width, this.canvas.height];
    Object.assign(cam, {
      p: shot.p,
      to: shot.to,
      fov: shot.fov,
      shift: shot.shift,
      near: shot.near ?? 0.05,
      roll: 0,
    });
    cam.aim(w / h);
    const eye = { uEye: cam.p, uR: cam.uR, uU: cam.uU, uF: cam.uF };
    const { all, grain } = this.#sunlight([shot.focus[0], 0, shot.focus[2]], shot.reach);
    this.giants.pose(shot.wave);
    const things = [this.furniture, ...this.balloons.things, ...this.giants.things, ...this.crew.things];
    const mine = { uWave: shot.wave, uClock: live.now ?? 0 };
    const theirs = { uWave: -1e9, uClock: board.now };
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    shade.into();
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1, 1);
    const sun = { uAll: all, uToward: [...SUN, 0] };
    tiles.cast({ ...sun, ...mine });
    fly.cast({ ...sun, ...mine });
    board.tiles.cast({ ...sun, ...theirs });
    gl.disable(gl.CULL_FACE);
    drawThings(things, { uAll: all }, true);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    const light = { ...eye, uShade: shade.map, uSunAll: all, uGrain: grain, uHall: hall.cube, uNear: near };
    const stones = (values, face, close) => {
      gl.enable(gl.CULL_FACE);
      gl.cullFace(face);
      tiles.draw({ ...values, ...mine }, close);
      fly.draw({ ...values, ...mine }, close);
      board.tiles.draw({ ...values, ...theirs }, close);
      gl.disable(gl.CULL_FACE);
      drawThings(things, values);
    };
    // the floor's own picture of what stands on it: the same view, turned over
    film.mirror.into();
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const over = cam.all.map((v, i) => (i > 3 && i < 8 ? -v : v));
    const [x, y, z] = cam.p;
    stones({ ...light, uAll: over, uToward: [x, -y, z, 1], uPlain: 1 }, gl.FRONT, 0);
    film.mirror.done();
    film.sharp.into();
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    stones({ ...light, uAll: cam.all, uToward: [x, y, z, 1], uPlain: 0 }, gl.BACK, shot.close);
    floor.draw({ ...light, uAll: cam.all, uBomb: this.crew.shade, uMirror: film.mirror, uSize: [w, h] });
    hall.draw({
      ...eye,
      uSize: [w, h],
      uScore: this.count - this.gone(shot.wave - 1),
      uAside: this.narrow ? [1.7, 0.55] : [0, 0],
    });
    this.bits.draw({ uAll: cam.all, uR: cam.uR, uU: cam.uU });
    film.sharp.done();
    film.develop({
      eye,
      all: cam.all,
      fine: this.quality.fine,
      box: [
        [shot.focus[0] - 6, 0, shot.focus[2] - 7],
        [12, 3.6, 13],
      ],
      expose: shot.expose,
      time,
      focus: Math.hypot(...shot.focus.map((v, i) => v - cam.p[i])),
      blur: shot.blur,
      most: 0.03,
    });
  }
}
