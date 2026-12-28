/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's stop: the counter in front of the steamers. A bun for every letter, a black sesame dumpling that ought not to be lit,
// and a small pan in which the food falls into the picture of whichever app is being shown. Botch and Fetch are here for their supper.
import * as T from '../kit/three.min.js';
import { clamp, mix, rng, smooth } from '../kit/shape.js';
import { apps } from '../apps.js';
import { guest, tiles, speller } from '../speller.js';
import { Bowl } from '../wok/bowl.js';
import { makeBotch, makeFetch, towards } from '../wok/crew.js';
import { Dumpling } from '../wok/dumpling.js';
import { fizz } from '../wok/fizz.js';
import { Mark } from '../wok/mark.js';
import { Steamers } from '../wok/steamer.js';
import { Bundle } from '../wok/strands.js';
import { counter } from '../wok/ware.js';
import { short } from '../page.js';
import { steam } from '../wok/air.js';

// where everything stands: [x, z]
const WIDE = {
    pan: [1.4, 1.5],
    botch: [17.6, -2],
    fetch: [13.4, 6.5],
    bowlB: [18.8, 4.8],
    bowlF: [8.6, 10.6],
    bomb: [-7.6, 3.5],
    fizz: [-3.5, 11],
    steam: [7.5, -13],
    room: 29,
  },
  TALL = {
    pan: [-2.6, 3],
    botch: [9.2, -2.5],
    fetch: [7.6, 6],
    bowlB: [8.6, 2.4],
    bowlF: [3, 11.5],
    bomb: [-9.4, -5.5],
    fizz: [-7.5, 11.5],
    steam: [0, -13],
    room: 25,
  };
const TILT = 0.62, // of the pan, towards us
  BOTCH = 4.7, // centimetres to one of the puppet's units
  FETCH = 4.3,
  NEST = 9, // strands in each of the two small bowls
  SMALL = 2.5; // radius of those bowls
const STRAY = { off: 0.32, there: 0.62, gone: 0.92 }; // when the noodle that gets away leaves, is caught, and is eaten, in tosses

export class Studio {
  constructor(stall) {
    const { eye, links } = stall;
    this.stall = stall;
    this.group = new T.Group();
    this.clock = 0;
    this.since = 9; // seconds after the bang
    this.fun = 0; // how long Botch and Fetch stay pleased
    this.steamers = new Steamers(eye);
    this.mark = new Mark(eye, links, apps.app);
    this.bomb = new Dumpling(eye, 1.7);
    this.botch = makeBotch(eye);
    this.fetch = makeFetch(eye);
    this.botch.group.scale.setScalar(BOTCH);
    this.fetch.group.scale.setScalar(FETCH);
    this.bowls = [0, 1].map(
      (i) =>
        new Bowl(eye, {
          r: SMALL,
          high: 1.9,
          fill: 0.78,
          tone: i ? '#efe6d2' : '#d94f12',
          lip: '#20120d',
          finish: 'enamel',
        }),
    );
    this.floor = new T.Group();
    this.group.add(
      this.floor,
      this.steamers.group,
      this.mark.group,
      this.bomb.group,
      this.bomb.puff,
      this.bomb.spice.group,
      this.botch.group,
      this.fetch.group,
      ...this.bowls.map((b) => b.group),
    );
    this.mark.group.rotation.x = TILT;
    if (guest === 'fizz') this.group.add((this.fizz = fizz(eye)));
    this.airs = [
      steam({ x: 6, y: 13, z: -22, w: 46, h: 30, thick: 1.5, seed: 3, lean: 0.3, scale: 0.3, glow: 3 }),
      steam({ x: -2, y: 12, z: -9, w: 26, h: 20, thick: 0.8, seed: 7, lean: -0.4, scale: 0.36, glow: 2.4 }),
    ];
    this.group.add(...this.airs);
    // One toss turns the noodles into the next app. Keep the pan and the counter in place.
    apps.onFrame(({ app }) => {
      const { calm, sound, paintNow } = this.stall;
      this.mark.change(app, calm);
      this.bomb.again();
      this.steamers.uncover(false);
      for (const s of this.steamers.list) {
        s.bun.material.uniforms.uMarked.value = !this.rest && s.letter ? 1 : 0;
        if (calm) s.open = this.rest ? 0 : s.want;
      }
      this.label();
      if (this.set) this.mark.goals(this.set.goal);
      this.stray = calm ? null : 0;
      this.fun = 3;
      sound?.play('toss', { gain: 0.8 });
      sound?.play('land', { gain: 0.8, wait: 0.239 });
      if (this.group.visible) paintNow?.();
    });
  }
  get rest() {
    return !tiles.length || apps.app !== speller;
  }
  build(phone) {
    if (this.phone === phone) return;
    this.phone = phone;
    const p = (this.place = phone ? TALL : WIDE),
      put = (o, [x, z], y = 0) => o.position.set(x, y, z),
      most = Math.max(3, tiles.filter((t) => t.late).length + 0.6, tiles.filter((t) => !t.late).length),
      k = Math.min(0.84, p.room / (most * 7));
    this.steamers.group.scale.setScalar(k);
    put(this.steamers.group, p.steam);
    if (!this.steamers.list.length) {
      this.steamers.fill(tiles, { back: -8.6, front: 0, lift: 10, under: 5 });
      if (this.rest)
        for (const s of this.steamers.list) {
          s.bun.material.uniforms.uMarked.value = 0;
          s.open = 0;
        }
    }
    put(this.mark.group, p.pan, 3.6);
    for (const o of [this.bomb.group, this.bomb.puff, this.bomb.spice.group]) put(o, p.bomb);
    this.bomb.group.position.y = 1.55;
    put(this.botch.group, p.botch);
    this.botch.group.rotation.y = phone ? -0.5 : -0.42;
    put(this.fetch.group, p.fetch);
    this.fetch.group.rotation.y = phone ? -1.0 : -0.95;
    if (this.fizz) {
      put(this.fizz, p.fizz, 0.55);
      this.fizz.rotation.y = 0.5;
    }
    const feet = [
      [...p.botch, 3],
      [...p.fetch, 3],
      [...p.bowlB, 2.4],
      [...p.bowlF, 2.4],
      [...p.bomb, 1.7],
      [p.pan[0], p.pan[1] + 2, 6],
    ];
    if (!this.counter) {
      this.counter = counter(this.stall.eye, { y: -0.02, z: 0, spots: feet });
      this.floor.add(this.counter);
    } else {
      const marks = this.counter.material.uniforms.uFeet.value;
      feet.forEach((pt, i) => marks[i].set(...pt));
    }
    // the strands: the picture in the pan, one that will get away, and what is in the bowls
    const { links, lite } = this.stall,
      b = new Bundle(links, 0.36),
      r = rng(4);
    for (let i = 0; i <= this.mark.threads; i++)
      b.add(
        Array.from({ length: links }, (_, j) => [
          p.pan[0] + (i % 9) - 4,
          5 + i * 0.01,
          p.pan[1] + (j / (links - 1) - 0.5) * this.mark.long,
          0.5,
        ]),
      );
    this.nests = [p.bowlB, p.bowlF].flatMap(([x, z], who) =>
      Array.from({ length: lite ? 6 : NEST }, () => {
        const a = r() * 6.28,
          w = 0.5 + r() * 1.35,
          turns = 5.5 / w,
          pts = Array.from({ length: links }, (_, j) => {
            const f = j / (links - 1),
              c = a + f * turns,
              d = w * (0.85 + 0.25 * Math.sin(f * 9 + a));
            return [x + Math.cos(c) * d, 1.62 + r() * 0.12 + 0.3 * (1 - w / 1.9), z + Math.sin(c) * d, 0.35];
          });
        return { who, pts, s: b.add(pts) };
      }),
    );
    this.set = b.set();
    this.set.rest.fill(this.mark.long / (links - 1), 0, this.mark.threads + 1);
    this.mark.tick(0);
    this.mark.goals(this.set.goal);
    this.tuck(this.set.goal);
  }
  // the noodle that gets away lies with the others until its turn
  tuck(goal) {
    const n = this.stall.links * 4,
      s = this.mark.threads * n;
    goal.set(goal.subarray(0, n), s);
  }
  frame(cam, phone, t) {
    const by = t * 2;
    if (phone) {
      cam.fov = 34;
      // on a short screen the words need more of it, so everything stands further off and higher up
      const s = short(cam.aspect);
      cam.position.set(by, 68 + s * 12, 88 + s * 14);
      cam.lookAt(0, -14 - s * 10, 3);
      return { focus: 108 + s * 18, open: 0.3, expose: 0.74 };
    }
    cam.fov = 27;
    cam.position.set(-3 + by * 2, 31, 64);
    cam.lookAt(-3, 3.6, -4);
    return { focus: 70, open: 0.34, expose: 0.74 };
  }
  light() {
    return { at: [this.phone ? 0 : 6, 5, -5], wide: 27, soft: 0.42 };
  }
  // light the spring onion; once it has gone off, a new dumpling
  fuse(button) {
    if (this.rest) return;
    const { sound, calm } = this.stall;
    if (this.bomb.since >= 0) {
      this.bomb.again();
      this.steamers.uncover(false);
      this.since = 9;
    } else if (calm) {
      this.bomb.since = 0.9;
      this.steamers.uncover();
      for (const s of this.steamers.list) s.open = 1;
    } else {
      this.bomb.light();
      sound?.play('fuse');
    }
    this.button = button ?? this.button;
    this.label();
  }
  label() {
    if (!this.button) return;
    this.said ??= this.button.textContent;
    this.button.textContent = this.bomb.since >= 0 ? this.button.dataset.again : this.said;
  }
  bang() {
    this.since = 0;
    this.fun = 4;
    this.steamers.jump();
    this.steamers.uncover();
    this.stall.sound?.play('bang');
    this.stall.sound?.play('lids', { wait: 0.3 });
    tiles
      .filter((q) => q.late)
      .forEach(({ i }, k) => this.stall.sound?.play('letter', { i, gap: 0, wait: 1.5 + k * 0.13 }));
    this.label();
  }
  tap(hand) {
    const hit = (o, r, y) => hand.ray.ray.distanceToPoint(V.copy(o.position).setY(o.position.y + y)) < r;
    if (hit(this.botch.group, 4.6, 5)) {
      this.fun = 2.6;
      this.stall.sound?.play('hello');
    } else if (hit(this.fetch.group, 4, 3)) {
      this.fun = 2.6;
      this.stall.sound?.play('bark');
    } else if (!this.rest && hit(this.bomb.group, 2.4, 0.4)) this.fuse();
    else if (hit(this.mark.group, 7.5, 0)) apps.next();
  }
  update(t, dt, { strands }) {
    this.clock += dt;
    this.since += dt;
    this.fun = Math.max(0, this.fun - dt);
    // everything hangs for a second, then comes down
    const slow = this.since < 0.1 ? 1.5 : mix(0.07, 0.75, smooth(1.0, 1.9, this.since));
    this.bomb.group.visible = !this.rest;
    if (this.rest) this.bomb.puff.visible = this.bomb.spice.group.visible = false;
    else if (this.bomb.tick(dt, slow)) this.bang();
    this.steamers.tick(dt, this.rest, this.since < 2.4 ? Math.max(slow, 0.25) : 1);
    if (this.fizz) {
      const out = this.rest ? 1 : 0;
      this.gone = this.stall.calm ? out : mix(this.gone ?? out, out, Math.min(1, dt * 9));
      this.fizz.position.x = this.place.fizz[0] - this.gone * 40;
      this.fizz.visible = !this.rest && this.gone < 0.97;
    }
    this.mark.tick(dt);
    this.landed = this.mark.fly < 0.8 ? 0 : (this.landed ?? 9) + dt;
    this.mark.goals(strands.goal);
    this.getaway(strands, dt);
    // supper slides along the counter to them
    const served = smooth(-0.36, -0.1, t),
      dx = (1 - served) * 34;
    [this.place.bowlB, this.place.bowlF].forEach(([x, z], i) =>
      this.bowls[i].group.position.set(x + dx, 0.36, z),
    );
    const n = this.stall.links;
    for (const { s, pts } of this.nests)
      for (let i = 0; i < n; i++) {
        const o = (s * n + i) * 4;
        strands.goal[o] = pts[i][0] + dx;
        strands.goal[o + 1] = pts[i][1] + 0.36;
        strands.goal[o + 2] = pts[i][2];
      }
    this.crew(served, dt);
    this.stall.heat = 0.12 + 0.5 * Math.exp(-this.landed * 1.2);
    return null;
  }
  crew(served, dt) {
    const air = this.mark.fly < 1,
      scared = this.since < 1.2,
      { botch, fetch } = this;
    botch.pose(
      scared
        ? 'cheer'
        : this.fun > 0 && !air
          ? 'wave'
          : served > 0.98 && Math.sin(this.clock * 0.45) > 0.1
            ? 'eat'
            : 'wait',
    );
    botch.feel(scared ? 'open' : null);
    const leap =
      this.stray !== null &&
      this.stray !== undefined &&
      this.stray > STRAY.off - 0.06 &&
      this.stray < STRAY.gone;
    fetch.pose(leap ? 'leap' : this.fun > 1 ? 'stand' : 'watch');
    fetch.group.position.y = leap
      ? 2.6 * Math.sin(clamp((this.stray - STRAY.off + 0.06) / (STRAY.gone - STRAY.off + 0.06)) * Math.PI)
      : 0;
    // Follow the food in the air, then the fuse.
    const at =
      air || leap
        ? V.copy(this.mark.group.position).setY(12)
        : this.bomb.lit >= 0
          ? V.copy(this.bomb.group.position)
          : V.copy(this.mark.group.position);
    towards(botch, at);
    towards(fetch, at);
    botch.tick(dt);
    fetch.tick(dt);
  }
  // one noodle never lands. It goes over to Fetch, who eats it from one end
  getaway(strands, dt) {
    const n = this.stall.links,
      s = this.mark.threads,
      { goal, at, was } = strands;
    if (this.stray === null || this.stray === undefined || this.stray < STRAY.off) this.tuck(goal);
    if (this.stray === null || this.stray === undefined) return;
    this.stray += dt / 0.72;
    const k = this.stray;
    if (k < STRAY.off) return;
    this.fetch.group.updateMatrixWorld();
    const mouth = this.fetch.joints.head.localToWorld(M.set(0, 0.08, 0.62)),
      from = this.mark.group.position,
      go = smooth(STRAY.off, STRAY.there, k),
      eaten = smooth(STRAY.there, STRAY.gone, k);
    for (let i = 0; i < n; i++) {
      const o = (s * n + i) * 4,
        f = i / (n - 1),
        left = Math.max(0, f - eaten),
        lag = clamp(go * 1.25 - f * 0.25),
        up = Math.sin(lag * Math.PI) * 11;
      goal[o] = mix(from.x + 2, mouth.x, lag) - left * 2.4 * go;
      goal[o + 1] =
        mix(from.y + 2, mouth.y, lag) +
        up +
        Math.sin(f * 9 + k * 14) * 0.5 * (1 - eaten) -
        left * 4 * go * go;
      goal[o + 2] = mix(from.z, mouth.z, lag) + left * 1.2;
      goal[o + 3] = 0.3;
      at[o + 3] = f < eaten ? 0 : strands.thick / 2;
    }
    if (k > STRAY.gone) {
      // back among the others, where nobody sees it
      this.stray = null;
      this.fun = 1.6;
      this.stall.sound?.play('slurp');
      this.tuck(goal);
      for (let i = 0; i < n; i++) {
        const o = (s * n + i) * 4,
          w = (s * n + i) * 3;
        for (let a = 0; a < 3; a++) at[o + a] = was[w + a] = goal[o + a];
        at[o + 3] = strands.thick / 2;
      }
    }
  }
}
const V = new T.Vector3(),
  M = new T.Vector3();
