/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The puppet programme on channel three: what the two of them are up to, the letter blocks, the fuse, the bang.
import { clamp, mix, rng, smooth } from './kit/shape.js';
import { apps } from './apps.js';
import { tiles, guest, speller, mixed, before, after } from './speller.js';

const DESK = -0.74,
  BURN = 3.4, // seconds along the rope
  // after the bang, in seconds: the picture starts to slip, a card has come round, the card goes, the programme is back
  SLIP = [0.95, 2.15, 4.0, 5.2],
  WIPE = 0.32,
  ease = (v) => smooth(0, 1, clamp(v));

export class Show {
  constructor(w) {
    this.w = w;
    this.chance = rng(5);
    this.told = document.querySelector('.told');
    this.app = apps.app ?? null;
    this.was = this.app;
    this.wipe = { at: 1, kind: 2, d: 1 };
    this.plate = new Float32Array(32);
    this.cord = new Float32Array(15);
    this.spin = 0;
    this.tilt = 1;
    this.action = document.querySelector('.toon [data-do="bang"]');
    this.remote = document.querySelector('.remote [data-do="bang"]');
    this.paper = document.querySelector('.toon');
    this.phoneView = [0, 0, 1.16];
    this.times = 0; // bangs so far
    this.soot = 0;
    this.stopFuse();
    this.boom = 99;
    this.turn = { who: 'robot', left: 2 }; // whose turn it is to talk
    this.robot = { hello: 0, look: [0, 0], lean: 0, mouth: 0, hop: 0, blink: 2 };
    this.dog = { bark: 0, look: [0, 0], lean: 0, mouth: 0, hop: 0, blink: 3, ear: 0 };
    this.tease = 7; // seconds until the sock notices the tail
    this.spark = [0, 0];
    this.#set();
    this.labels();
    const off = apps.onFrame(({ app, was, d }) => this.change(app, was, d));
    w.signal.addEventListener('abort', off, { once: true });
  }
  get hasBlocks() {
    return this.app === speller && !!before;
  }
  labels() {
    if (this.action) this.action.textContent = this.hasBlocks ? 'Light the fuse' : 'Cue the cast';
    if (this.remote) this.remote.textContent = this.hasBlocks ? 'Bang' : 'Cue cast';
  }
  get busy() {
    return this.burn > 0 || this.boom < SLIP[3];
  }
  get rolling() {
    return !this.w.calm && this.boom > SLIP[0] && this.boom < SLIP[3];
  }
  tuned() {
    this.stopFuse();
    this.boom = 99;
    this.auto = this.times ? 99 : 10;
    this.tease = 5;
    this.turn = { who: 'robot', left: 2 };
    this.robot.hello = 0.9; // they have seen you
  }
  /* ---- the letters ---- */
  #set() {
    this.order = tiles.slice(0, 8).map((t) => t.i);
    this.blocks = tiles.slice(0, 8).map((t) => ({
      ...{ i: t.i, late: t.late, x: 0, y: t.late ? 4 : 0, fall: 0, r: 0, spin: 0 },
      on: !t.late,
      wait: 0,
    }));
    this.#rest(true);
  }
  // half as wide as a block, so that a row of them fits in the space there is
  get size() {
    const n = this.blocks.filter((b) => b.on).length;
    return Math.min(0.145, (this.w.phone ? 1.12 : 0.8) / Math.max(1, n * 1.09));
  }
  #rest(now) {
    const on = this.order.map((i) => this.blocks[i]).filter((b) => b.on),
      gap = this.size * 2.18;
    on.forEach((b, k) => {
      b.to = (k - (on.length - 1) / 2) * gap;
      if (now) b.x = b.to;
    });
    if (now) this.big = this.size;
  }
  #drop(dt) {
    this.big += (this.size - this.big) * Math.min(1, dt * 7);
    for (const b of this.blocks) {
      if (!b.on) continue;
      if ((b.wait -= dt) > 0) continue;
      b.x += (b.to - b.x) * Math.min(1, dt * 7);
      if (b.y > 0 || b.fall > 0) {
        b.fall -= 9.5 * dt;
        b.y += b.fall * dt;
        b.r += b.spin * dt;
        if (b.y <= 0) {
          b.y = 0;
          b.spin = -b.r * 6;
          b.fall = b.fall < -1.6 ? -b.fall * 0.26 : 0;
          this.w.sound.play('block', { gain: 0.7, pan: b.x * 0.4, gap: 0.03 });
        }
      } else b.r += -b.r * Math.min(1, dt * 12);
    }
  }
  nudge(b) {
    if (b.y > 0) return;
    b.fall = 1.9;
    b.y = 0.001;
    b.spin = (this.chance() - 0.5) * 7;
    this.w.sound.play('block', { gain: 0.5 });
  }
  /* ---- the fuse ---- */
  light() {
    if (!this.hasBlocks) {
      this.tilt *= -1;
      this.spin = this.w.calm ? 0 : 1.35;
      this.hello();
      this.bark(1);
      if (this.w.calm) {
        this.robot.hello = this.tilt > 0 ? 0 : 1;
        this.dog.ear = this.tilt > 0 ? 0 : 0.8;
      }
      return;
    }
    if (this.busy) return;
    this.auto = 99;
    if (this.w.calm) {
      this.#later();
      this.soot = 0.8;
      this.#tell();
      return;
    }
    this.burn = 0.0001;
    this.w.sound.play('fuse', { long: BURN });
  }
  stopFuse() {
    this.burn = 0;
    this.said = 9;
  }
  #bang() {
    this.boom = 0;
    this.burn = 0;
    this.soot = 1;
    this.back = false;
    this.w.evening.jump();
    this.w.dog?.startle(0.3);
    this.w.sound.play('bang');
    for (const b of this.blocks)
      if (b.on)
        Object.assign(b, { fall: 2.6 + this.chance() * 1.6, y: 0.001, spin: (this.chance() - 0.5) * 9 });
    this.robot.hop = this.dog.hop = 1;
  }
  // the first time the late letters arrive; after that they all change places
  #later() {
    this.times++;
    const { calm } = this.w;
    this.order = mixed(this.times - 1).filter((i) => i < this.blocks.length);
    this.blocks.forEach((b) => {
      if (b.on) return;
      Object.assign(b, { on: true, y: calm ? 0 : 1.9, fall: 0, spin: (this.chance() - 0.5) * 3 });
      b.wait = calm ? 0 : 0.25 + (b.i - before.length) * 0.13;
    });
    this.#rest(calm);
    for (const b of this.blocks) if (b.late && b.y > 1) b.x = b.to;
  }
  #tell() {
    const word = this.order.map((i) => after[i]).join('');
    if (this.told) this.told.textContent = word ? `Bang. ${word}.` : 'Bang.';
  }
  #fuse(dt) {
    if ((this.auto -= dt) < 0 && this.hasBlocks && !this.busy) this.light();
    if (this.burn > 0) {
      this.burn += dt / BURN;
      const count = Math.ceil((1 - this.burn) * 5);
      if (count !== this.said) this.w.sound.play('count', { pitch: count > 0 ? 1 : 1.5 });
      this.said = count;
      if (this.burn >= 1.12) this.#bang(); // it goes past nothing, and for a moment nothing happens
    }
    if (this.boom > 90) return;
    const was = this.boom;
    this.boom += dt;
    if (was < 0.75 && this.boom >= 0.75) this.w.dog?.peek(SLIP[2] - 0.4);
    if (was < SLIP[0] && this.boom >= SLIP[0]) this.w.sound.play('slip');
    if (was < SLIP[1] && this.boom >= SLIP[1]) this.w.sound.play('standby');
    if (was < SLIP[2] && this.boom >= SLIP[2]) {
      this.#later();
      this.w.sound.play('slip', { pitch: 1.2 });
    }
    if (was < SLIP[3] && this.boom >= SLIP[3]) {
      this.#tell();
      this.w.sound.play('whole');
      this.robot.hello = 1.4;
      this.boom = 99;
    }
  }
  /* ---- another app ---- */
  change(app, was, d) {
    this.app = app;
    this.was = was;
    this.stopFuse();
    this.boom = 99;
    this.soot = 0;
    if (this.told) this.told.textContent = '';
    this.spin = this.w.calm ? 0 : 0.78;
    this.tilt = d;
    this.labels();
    if (this.w.calm) {
      this.robot.hop = this.dog.hop = 0;
      this.robot.hello = 0.9;
      this.dog.ear = this.hasBlocks ? 0 : 0.4;
    }
    if (!this.hasBlocks) this.robot.hop = this.w.calm ? 0 : 0.68;
    else if (was !== app) {
      this.times = 0;
      this.#set();
    }
    if (this.w.now?.kind !== 'puppets') return;
    this.wipe = { start: performance.now(), at: this.w.calm ? 1 : 0, kind: (this.wipe.kind + 1) % 3, d };
    this.auto = 99;
    this.w.sound.play('wipe', { pan: d * 0.5 });
    this.turn = { who: d > 0 ? 'dog' : 'robot', left: 2.4 };
    this.w.redraw();
  }
  /* ---- the two of them ---- */
  hello() {
    this.robot.hello = 1.7;
    this.robot.hop = 0.6;
    this.w.sound.play('hello');
  }
  bark(n = 2) {
    this.dog.bark = n * 0.26;
    this.dog.hop = 1;
    this.w.sound.play('bark', { pan: 0.35, times: n });
  }
  #talk(dt) {
    const { turn, robot, dog } = this,
      { t } = this.w;
    if ((turn.left -= dt) < 0) {
      turn.who = turn.who === 'robot' ? 'dog' : 'robot';
      turn.left = 1.4 + this.chance() * 2.2;
    }
    const flap = Math.max(0, Math.sin(t * 15) * 0.6 + Math.sin(t * 9.3 + 1) * 0.5),
      quiet = this.boom < 9 || this.burn > 0.7;
    const says = (who) => (turn.who === who && turn.left > 0.35 && !quiet ? flap : 0);
    robot.mouth +=
      ((robot.hello > 0 ? 0.55 + 0.3 * flap : says('robot') * 0.8) - robot.mouth) * Math.min(1, dt * 20);
    dog.mouth +=
      ((dog.bark > 0 ? (dog.bark % 0.26 > 0.1 ? 1 : 0) : says('dog') * 0.7) - dog.mouth) *
      Math.min(1, dt * 26);
  }
  // what is worth looking at: a hand, the fire, a tail, or whoever is talking. In steps from left to right and down to up
  #look(dt) {
    const { w, robot, dog, turn } = this,
      [hx, hy, on] = w.programmes.hand,
      { m } = w,
      v = this.view,
      at = (who, x, y) => [clamp((x - who.x) * 1.1, -1, 1), clamp((y - who.y) * 1.2, -1, 1)];
    let a = [turn.who === 'dog' || turn.left < 1 ? 0.85 : 0.1, 0],
      b = [turn.who === 'robot' || turn.left < 1 ? -0.85 : -0.1, 0.05];
    if (on && m.on > 0.2) {
      const p = [(hx - v[0]) * v[2], (hy - v[1]) * v[2] + 0.25];
      a = at(this.place.robot, ...p);
      b = at(this.place.dog, ...p);
    }
    if (this.burn > 0) {
      a = at(this.place.robot, ...this.spark);
      b = at(this.place.dog, ...this.spark);
    }
    if (dog.tail > 0) b = [0.45, 1];
    for (const [who, to] of [
      [robot, a],
      [dog, b],
    ])
      for (let i = 0; i < 2; i++) who.look[i] += (to[i] - who.look[i]) * Math.min(1, dt * 6);
  }
  // there is a tail hanging into his programme. It is his own
  #tail(dt) {
    const { dog, w } = this;
    dog.tail = Math.max(0, (dog.tail ?? 0) - dt);
    if (this.busy || w.calm || !w.dog) return;
    const was = this.tease;
    if ((this.tease -= dt) < 0 && was >= 0) {
      dog.tail = 2.1;
      this.barks = 0.75;
    }
    if (this.barks > 0 && (this.barks -= dt) <= 0) this.bark(3);
    if (this.tease < -1.35 && was >= -1.35) w.dog.flick();
    if (this.tease < -2) this.tease = 13 + this.chance() * 8;
  }
  advance(dt) {
    const { robot, dog, w } = this;
    if (w.now.kind !== 'puppets') return;
    if (this.wipe.at < 1) {
      const elapsed = (performance.now() - this.wipe.start) * 0.001;
      this.wipe.at = Math.min(1, Math.max(this.wipe.at + dt / WIPE, w.pinned ? 0 : elapsed / WIPE));
    }
    this.spin = Math.max(0, this.spin - dt);
    this.soot = Math.max(0, this.soot - dt / 15);
    this.#fuse(dt);
    this.#drop(dt);
    this.#tail(dt);
    this.#talk(dt);
    this.#look(dt);
    for (const who of [robot, dog]) {
      who.hop = Math.max(0, who.hop - dt * 1.9);
      if ((who.blink -= dt) < 0) who.blink = 1.6 + this.chance() * 3.6;
    }
    robot.hello = Math.max(0, robot.hello - dt);
    dog.bark = Math.max(0, dog.bark - dt);
    dog.ear += ((dog.bark > 0 ? 0.8 : 0.12 * Math.sin(w.t * 1.3)) - dog.ear) * Math.min(1, dt * 12);
  }
  /* ---- numbers for the card ---- */
  // the middle of the stage in the picture, and how much of the stage is seen
  frame([, y, , h]) {
    // On a small set the listings come up over part of the glass. Move
    // the camera back until the blocks as well as the puppets fit.
    if (!this.w.phone || !this.paper) return;
    const portion = this.w.compact ? 1 : clamp((this.paper.getBoundingClientRect().top - y - 7) / h, 0.4, 1),
      scale = Math.max(1.16, 1.04 / portion);
    this.phoneView = [0, 0.94 - 1.05 / scale, scale];
  }
  get view() {
    return this.w.phone ? this.phoneView : [0.6, 0.0, 1.3];
  }
  get place() {
    const wide = this.w.phone ? 1.56 : 1;
    return {
      robot: { x: -0.46 * wide, y: 0.13 },
      dog: { x: 0.52 * wide, y: 0.0 },
    };
  }
  #rope(sign) {
    const end = this.w.phone ? [1.3, 0.4] : [0.86, 0.5],
      from = [sign[0] + 0.217 * sign[2], sign[1] + 0.352 * sign[2]],
      list = this.cord;
    for (let i = 0; i < 5; i++) {
      const k = i / 4;
      list[i * 3] = mix(from[0], end[0], k);
      list[i * 3 + 1] = mix(from[1], end[1], k) + 0.16 * Math.sin(k * 3.1) - 0.05 * Math.sin(k * 9);
    }
    return list;
  }
  #hands(place) {
    const { robot, w } = this,
      { t } = w,
      hi = ease(robot.hello * 3),
      talk = this.turn.who === 'robot' && this.boom > 90 ? 1 : 0,
      oh = this.boom < 9 ? ease(3 - this.boom) : 0,
      x = place.robot.x,
      y = place.robot.y;
    return {
      uHl: [
        mix(x - 0.5 + 0.04 * Math.sin(t * 2.1), x - 0.56, oh),
        mix(y - 0.62 + talk * 0.1 * Math.sin(t * 3.7), y + 0.3, oh),
        0.3,
        oh > 0.1 ? 0 : 1,
      ],
      uHr: [
        x + mix(mix(0.5, 0.6 + 0.09 * Math.sin(t * 11), hi), 0.56, oh),
        y + mix(mix(-0.62 + talk * 0.2 * Math.max(0, Math.sin(t * 4.3)), 0.2, hi), 0.34, oh),
        0.3,
        0,
      ],
    };
  }
  numbers() {
    const { robot, dog, w, view, wipe } = this,
      { t, calm, phone } = w,
      place = this.place,
      sign = phone ? [0.025, 0.64, 0.596] : [0.03, 0.68, 0.545],
      rope = this.#rope(sign),
      k = Math.min(3.999, (1 - clamp(this.burn)) * 4),
      i = Math.floor(k),
      f = k - i,
      blk = this.plate,
      on = this.blocks.filter((b) => b.on && b.wait <= 0),
      hop = (who) => 0.16 * Math.sin(Math.min(1, who.hop) * Math.PI),
      shut = (who) => (who.blink < 0.13 && !calm ? 1 : 0),
      card = (app) => (app === speller && before ? 0 : 1),
      roll =
        calm || this.boom > SLIP[3]
          ? 0
          : ease((this.boom - SLIP[0]) / (SLIP[1] - SLIP[0])) +
            ease((this.boom - SLIP[2]) / (SLIP[3] - SLIP[2]));
    this.spark = [
      mix(rope[i * 3], rope[i * 3 + 3], f),
      mix(rope[i * 3 + 1], rope[i * 3 + 4], f) - 0.07 * Math.sin(f * 3.14),
    ];
    on.forEach((b, n) => blk.set([b.x, DESK + this.big + b.y, b.r, b.i + (b.late ? 0.3 : 0)], n * 4));
    const lean = this.boom < 9 ? 0.22 * Math.exp(-this.boom * 2) * Math.cos(this.boom * 9) : 0;
    return {
      uView: view,
      uB: [
        place.robot.x,
        place.robot.y + 0.018 * Math.sin(t * 2.2) + hop(robot),
        0.05 * Math.sin(t * 1.1) + lean,
        -robot.look[0] * 0.55,
      ],
      uF: [
        place.dog.x,
        place.dog.y + 0.02 * Math.sin(t * 2.7 + 1) + hop(dog),
        0.06 * Math.sin(t * 1.4 + 2) - lean,
        -dog.look[0] * 0.6,
      ],
      uBf: [
        robot.hello > 0 ? -1 : this.boom < 9 ? -0.25 : shut(robot),
        robot.look[0],
        robot.look[1],
        robot.mouth,
      ],
      uFf: [this.boom < 9 ? -0.25 : shut(dog), dog.look[0], dog.look[1], dog.mouth],
      uNod: [-robot.look[1] * 0.28 - robot.mouth * 0.06, -dog.look[1] * 0.34 - dog.mouth * 0.2],
      ...this.#hands(place),
      uSg: sign,
      uSwivel:
        this.tilt *
        (calm
          ? 0.075
          : Math.sin(t * 1.4) * 0.047 + ease(this.spin) * (this.app?.motion === 'orbit' ? 6.283 : 1.38)),
      uRope: { list: rope, size: 3 },
      uBurn: this.boom < SLIP[2] ? 1.2 : clamp(this.burn),
      uWob: Math.sin(t * 7) * 0.25 + hop(robot) * 4,
      uEar: dog.ear,
      uDesk: DESK,
      uHop: 1,
      uBlk: { list: blk, size: 4 },
      uMany: on.length,
      uBig: this.big,
      uPg: guest === 'fizz' ? this.#penguin(on) : [0, 0, 0, 0],
      uTile: [0, DESK + 0.183, phone ? 0.648 : 0.55, phone ? 0.163 : 0.144],
      uSoot: this.boom < 0.05 ? 0 : this.soot,
      uSpark: [
        ...this.spark,
        this.burn > 0 && this.burn < 1 ? 1 : 0,
        this.hasBlocks && !this.burn && this.boom > 90 ? 1 : 0,
      ],
      uWipe: [wipe.at, wipe.kind, wipe.d, wipe.at < 1 ? 1 : 0],
      uKind: [card(this.app), card(this.was)],
      uBoom: this.boom,
      uCard: roll,
      uCount: this.burn > 0 ? this.said : -99,
    };
  }
  // the penguin stands at the end of the row, or on top of it when there is no room
  #penguin(on) {
    const end = on.length ? Math.max(...on.map((b) => b.x)) + this.big : 0,
      room = this.w.phone ? 1.3 : 0.99,
      beside = end + 0.34 < room,
      hop = Math.abs(Math.sin(this.w.t * 2.6)) * (this.boom < 9 ? 0.2 : 0.03);
    return beside
      ? [end + 0.17, DESK + 0.16 + hop, 0.5, 0.18]
      : [on.at(-1)?.x ?? 0, DESK + this.big * 2 + 0.15 + hop, 0.42, 0.17];
  }
}
