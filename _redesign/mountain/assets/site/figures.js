/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, who carry one of the lamps all the way up: which hill they are walking along, what they do there, and the colour
// they have with them.
import { apps } from './apps.js';
import { Camp, ROOMY, TALL } from './camp.js';
import { eyeAt } from './climb.js';
import { PUFFS } from './cloth.js';
import { clamp, dice, mix, smooth } from './gl.js';
import { dog, pole, robot } from './sewn.js';
import { KIND } from './sheets.js';

const POWDER = [
  [1, 0.5, 0.06],
  [0.86, 0.07, 0.34],
  [0.12, 0.2, 0.8],
  [1, 0.8, 0.14],
  [0.05, 0.56, 0.58],
  [0.92, 0.18, 0.07],
  [0.5, 0.13, 0.68],
  [0.25, 0.66, 0.28],
];
const CAMP = 4; // the stop where they rest
const LAZY = 0.075; // seconds between two pictures of them

export class Figures {
  constructor({ still }) {
    this.still = still;
    this.canvas = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
    this.ctx = this.canvas.getContext('2d');
    this.powder = [new Float32Array(PUFFS * 4), new Float32Array(PUFFS * 4)];
    this.camp = new Camp(still);
    this.puffs = [];
    this.stain = 0;
    this.lights = [];
    this.stop = -1;
    this.t = 0;
    this.said = { robot: -9, dog: -9 };
    this.look = [0, 0];
  }
  // how the resting place fills its part of the picture, in angles. Gives where the studio's cloth hangs
  layout(narrow, app, fits) {
    this.narrow = narrow;
    // a window less wide than 1280 by 800 gets everything a little smaller
    const k = Math.min(1, fits);
    this.place = narrow
      ? { x: -0.141, y: 0.039, k: 0.088, z: 5.2 }
      : { x: 0, y: -0.285, k: 0.176 * k, z: 5.2 };
    if (!app) return null;
    return narrow ? [0, 0.32, 0.128, 0.06] : [0.3 * k, 0.185, 0.17 * k, 0.105 * k];
  }
  settle(world) {
    this.world = world;
    this.stop = -1;
    this.sheet = world.cloth.hang([0, 0, 0], {
      z: 1,
      home: -2,
      kind: KIND.figures,
      dye: 'plain',
      thread: 0.012,
      seen: 0,
    });
    this.sheet.home = -2;
  }

  /* ---- what they do ---- */
  tick(dt, now, world, play) {
    this.t += dt;
    const stop = clamp(Math.round(now.u), 0, 5);
    const near = Math.abs(now.u - stop);
    if (stop !== this.stop) {
      this.stop = stop;
      this.since = 0;
      this.gone = 0;
      this.step = 0;
      if (stop !== CAMP) this.stain = 0;
    }
    if (near < 0.35 && now.opened > 3) this.since += dt;
    if (apps.app !== this.app) this.app = apps.app;
    if (this.camp.tick(stop === CAMP ? dt : 0, this.look) === 'bang') this.bang(play);
    for (const p of this.puffs) p.age += dt;
    this.puffs = this.puffs.filter((p) => p.age < p.life);
    if (this.stained) this.stain = Math.min(1, this.stain + dt * 0.45);
    if (stop !== CAMP) this.stained = false;
    this.lights = [];
    const path = world.paths[stop];
    this.mode = near > 0.42 ? null : stop === CAMP ? 'camp' : path?.s ? 'walk' : null;
    this.sheet.seen = this.mode
      ? smooth(0.42, 0.3, near) *
        smooth(2.6, 3.4, now.opened) *
        (stop === 5 ? 1 - smooth(5.1, 5.3, now.u) : 1)
      : 0;
    if (this.mode === 'camp') this.rest(now);
    else if (this.mode === 'walk') this.walk(dt, path, world, now, play);
    // gone before the camera walks into them
    if (this.mode) this.sheet.seen *= smooth(1.6, 2.6, this.sheet.z - now.view.eye[2]);
  }
  rest() {
    const { x, y, k, z } = this.place;
    const e = eyeAt(CAMP);
    const size = k * z;
    Object.assign(this.sheet, {
      z: e[2] + z,
      shape: [e[0] + x * z, e[1] + y * z - 0.12 * size, ROOMY * size, TALL * size],
      thread: 0.0115,
      size,
      down: 0,
      seed: 0.37,
    });
    // the spark under the kettle is all the light they have. A bang is one flash, and then it takes a while to find another spark
    const { boom, t } = this.camp;
    const after = boom - 1.7;
    let much = 1 + Math.max(0, boom) * 0.5 + this.camp.blaze * 1.72;
    if (after > 0) much = 7 * Math.exp(-after * 5) + smooth(3.9, 4.7, after);
    much *= (1 + 0.05 * Math.sin(t * 11) + 0.04 * Math.sin(t * 17.3)) * this.sheet.seen;
    const [lx, ly] = [e[0] + (x + 1.52 * k) * z, e[1] + (y + 0.45 * k) * z];
    // less than nothing: light, but no flame. The flame is part of the picture
    this.lights = [
      [lx, ly, e[2] + z - 0.28, -1.05 * much],
      [lx, ly, e[2] + z + 0.45, -1.6 * much],
    ];
  }
  walk(dt, path, world, now, play) {
    const { s, from, to, tall: size } = path;
    // they walk for a while, and wait at the end of it for whoever is following
    const long = Math.abs(to - from) / size;
    const pace = 0.62; // robots a second
    const before = this.gone;
    this.gone = this.still ? long : Math.min(long, this.gone + dt * pace * smooth(0.2, 1, this.since));
    const moving = this.gone > before ? 1 : 0;
    this.going = (this.going ?? 0) + (moving - (this.going ?? 0)) * (1 - Math.exp(-dt * 7));
    this.step += (this.gone - before) * 11;
    if (
      moving &&
      Math.floor(this.step / Math.PI) !== Math.floor((this.step - (this.gone - before) * 11) / Math.PI)
    )
      play('step', { gain: 0.5 });
    const way = Math.sign(to - from);
    const x = from + way * this.gone * size;
    // the dog is a little further on, comes back, and goes again
    const ahead = 1.12 + (moving ? 0.3 * Math.sin(this.t * 0.9) : 0);
    const dx = x + way * ahead * size;
    this.dogRuns = moving ? 0.75 + 0.35 * Math.cos(this.t * 0.9) : 0;
    this.dogStep = (this.dogStep ?? 0) + dt * 9 * this.dogRuns;
    const wave = (now.t / (24 / (70 / 60))) * Math.PI * 2;
    const ground = (at) =>
      world.cloth.crest(s, at) -
      (Math.sin(at * 0.7 + wave + s.seed * 6.3) * 0.5 +
        Math.sin(at * 1.9 - wave * 1.7 + s.seed * 2.1) * 0.22) *
        0.02;
    const [gy, dy] = [ground(x), ground(dx)];
    const left = Math.min(x, dx) - 0.75 * size;
    const base = Math.min(gy, dy) - 0.12 * size;
    const wide = Math.abs(dx - x) + 1.6 * size;
    const high = Math.abs(gy - dy) + 1.75 * size;
    Object.assign(this.sheet, {
      z: s.z - 0.02,
      shape: [left, base, wide, high],
      thread: Math.max(0.0115, size * 0.02),
      size,
      down: 0,
      seed: s.seed,
    });
    this.at = { x, gy, dx, dy, way, left, base, end: path.end };
    const tip = [x + way * 0.42 * size, gy + 1.05 * size];
    this.lights = [[tip[0], tip[1] - 0.13 * size, s.z - 0.03, 0.42 * this.sheet.seen]];
    this.tip = tip;
  }

  /* ---- drawing them ---- */
  // px: how many dots of the screen the height of the window has
  draw(view, px) {
    if (!this.mode || this.sheet.seen <= 0 || this.sheet.z - view.eye[2] < 0.1) return false;
    const { ctx, canvas, sheet } = this;
    const scale = Math.min(1500 / sheet.shape[2], ((view.lens * px) / (sheet.z - view.eye[2])) * 1.15);
    const [w, h] = [sheet.shape[2] * scale, sheet.shape[3] * scale].map((v) =>
      clamp(Math.ceil(v / 16) * 16, 48, 2048),
    );
    if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
    else if (this.t - (this.drawn ?? -9) < (this.mode === 'camp' ? 0.03 : LAZY) && !this.still) return false;
    this.drawn = this.t;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const k = (sheet.size * w) / sheet.shape[2];
    ctx.setTransform(k, 0, 0, (-k * (h / sheet.shape[3])) / (w / sheet.shape[2]), 0, h);
    const cord = Math.max(0.021, 1.5 / k);
    if (this.mode === 'camp') {
      ctx.translate(0, 0.12);
      this.camp.draw(ctx, cord);
      return true;
    }
    const { x, gy, dx, dy, way, left, base, end } = this.at;
    const { t, going } = this;
    const waits = going < 0.1;
    const waves = t - this.said.robot < 1.8 || (waits && end !== 'sit' && t % 9 < 1.6);
    const barks = t - this.said.dog < 0.9;
    const sits = waits && end === 'sit';
    ctx.save();
    ctx.translate((x - left) / sheet.size, (gy - base) / sheet.size);
    ctx.scale(way, 1);
    const arm = 1.95;
    robot(ctx, {
      w: cord,
      walk: going,
      step: this.step,
      sit: sits ? 1 : 0,
      look: waits ? [this.look[0] * way, this.look[1]] : [0.9, 0.1],
      lids: t % 3.7 < 0.13 ? 0.1 : 1,
      mood: waves ? 'happy' : '',
      tilt: Math.sin(this.step) * 0.03 * going,
      talk: waves && (t * 9) % 1 > 0.4 ? 1 : 0,
      arms: [waves ? 2.5 + Math.sin(t * 13) * 0.35 : 0.4 + Math.sin(this.step) * 0.3 * going, arm],
      hold: (c, { right, w }) => pole(c, right, [0.42, 1.05], w),
    });
    ctx.restore();
    ctx.save();
    ctx.translate(
      (dx - left) / sheet.size,
      (dy - base) / sheet.size + (barks ? Math.abs(Math.sin((t - this.said.dog) * 10)) * 0.07 : 0),
    );
    ctx.scale(waits && !sits ? -way : way, 1);
    dog(ctx, {
      w: cord,
      sit: waits,
      run: this.dogRuns,
      step: this.dogStep,
      wag: Math.sin(t * (barks || waves ? 18 : 8)) * 0.8,
      open: barks ? Math.abs(Math.sin((t - this.said.dog) * 10)) : 0,
      lids: t % 4.3 < 0.13 ? 0.1 : 1,
      mood: barks || waves ? 'happy' : '',
    });
    ctx.restore();
    return true;
  }

  /* ---- answering ---- */
  // (x, y): a direction from the eye, as in the picture
  hit(x, y, view) {
    if (!this.mode || this.sheet.seen < 0.5) return null;
    const { sheet } = this;
    const z = sheet.z - view.eye[2];
    const [wx, wy] = [view.eye[0] + x * z, view.eye[1] + y * z];
    if (this.mode === 'camp')
      return this.camp.at((wx - sheet.shape[0]) / sheet.size, (wy - sheet.shape[1]) / sheet.size - 0.12);
    const reach = Math.max(0.62 * sheet.size, (z * 0.034) / view.lens);
    const { x: rx, gy, dx, dy } = this.at;
    const [r, d] = [
      Math.hypot(wx - rx, wy - gy - 0.55 * sheet.size),
      Math.hypot(wx - dx, wy - dy - 0.35 * sheet.size),
    ];
    if (Math.min(r, d) > reach) return null;
    return { what: r < d ? 'robot' : 'dog' };
  }
  touch(hit, play) {
    if (this.mode === 'camp') return this.camp.touch(hit, play);
    this.said[hit.what] = this.t;
    play(hit.what === 'robot' ? 'hello' : 'bark');
  }
  call(who, play) {
    this.touch({ what: who }, play);
  }
  light(play) {
    return this.camp.light(play);
  }

  /* ---- colour ---- */
  throw(x, y, { colour = 0, wide = 0.12, dx = 0, dy = 0.05, life = 4.5 } = {}) {
    if (this.puffs.length >= PUFFS) this.puffs.shift();
    this.puffs.push({
      x,
      y,
      dx,
      dy,
      wide,
      life,
      age: 0,
      colour: POWDER[colour % POWDER.length],
      own: colour * 0.37,
    });
  }
  bang(play) {
    const { x, y, k } = this.place;
    const r = dice(this.camp.times * 77 + 5);
    this.puffs = [];
    for (let i = 0; i < PUFFS; i++) {
      const a = mix(0.12, 0.88, (i + r() * 0.6) / PUFFS) * Math.PI;
      const far = (this.narrow ? 0.13 : 0.24) * (0.6 + r() * 0.6);
      this.throw(x + 1.52 * k, y + 0.4 * k, {
        colour: i,
        wide: (this.narrow ? 0.085 : 0.15) * (0.8 + r() * 0.5),
        dx: Math.cos(a) * far * 1.15,
        dy: Math.sin(a) * far,
        life: 5.5 + r(),
      });
    }
    this.stained = true;
    play('bang');
  }
  colours(gl, at, view) {
    const [a, b] = this.powder;
    this.puffs.forEach((p, i) => {
      const out = 1 - Math.exp(-p.age * 2.1);
      const much = smooth(0, 0.1, p.age) * (1 - smooth(p.life * 0.35, p.life, p.age));
      a.set(
        [
          p.x + p.dx * out,
          p.y + p.dy * out + p.age * 0.006,
          p.wide * (0.18 + 0.95 * out + p.age * 0.05),
          much,
        ],
        i * 4,
      );
    });
    POWDER.forEach((c, i) => b.set([...(this.puffs[i]?.colour ?? c), this.puffs[i]?.own ?? 0], i * 4));
    gl.uniform1i(at.puffs, this.puffs.length);
    gl.uniform4fv(at.puff, a);
    gl.uniform4fv(at.powder, b);
    gl.uniform1f(at.thrown, this.mode === 'camp' ? this.sheet.z - view.eye[2] - 0.05 : 5);
    const { x, y, k } = this.place;
    const e = eyeAt(CAMP);
    const z = 7;
    gl.uniform4f(at.stain, e[0] + (x + 1.52 * k) * z, e[1] + (y + 0.5 * k) * z, 7.5, this.stain);
  }
}
