/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The real Fetch. He sleeps on top of the warm television with his tail over the picture, and wakes for what is worth it.
import { clamp, rng } from './kit/shape.js';
import { DOG } from './shaders/dog.js';

const TOP = 0.2855,
  // where his head is, how it is turned (side, nod, roll) and the bend of the neck on the way there
  POSES = {
    asleep: { head: [-0.012, TOP + 0.05, -0.012], turn: [0.34, 0.06, 0.05], neck: [0.02, TOP + 0.1, -0.1] },
    up: { head: [0.0, TOP + 0.118, -0.04], turn: [0, 0, 0], neck: [0.035, TOP + 0.1, -0.13] },
    // over the edge, looking at his own programme the wrong way up
    peek: { head: [0.03, TOP - 0.075, 0.074], turn: [0.1, 0.12, Math.PI], neck: [0.03, TOP + 0.13, 0.035] },
  },
  BOX = [-0.13, -0.02, 0.46, 0.5], // the part of the room he can be in
  LINK = 0.052;

export class Dog {
  constructor(w) {
    this.w = w;
    this.program = w.card.program(DOG);
    this.chance = rng(29);
    this.pose = 'asleep';
    this.left = 0; // seconds until he lies down again
    this.lid = 1; // 1 shut, 0 open, below 0 he is glad
    this.glad = 0;
    this.eye = [0, 0];
    this.ear = this.earTo = 0;
    this.twitch = 3;
    this.blink = 4;
    this.wag = 0;
    const p = POSES.asleep;
    this.now = [...p.head, ...p.turn, ...p.neck];
    this.speed = new Float32Array(9);
    this.sway = new Float32Array(4); // the tail, joint by joint: how far from hanging straight, and how fast
    this.rush = new Float32Array(4);
    this.tail = new Float32Array(18);
    this.#hang();
  }
  /* ---- what can happen to him ---- */
  // he heard something: only an ear moves
  hear() {
    this.earTo = 0.9;
    this.twitch = 0.35;
  }
  flick() {
    this.rush[0] += 17;
    this.earTo = 0.6;
    this.twitch = 0.3;
  }
  startle(much = 1) {
    this.#wake('up', 1.2 + 1.6 * much);
    this.speed[1] += 0.5 * much;
    this.ear = 1;
  }
  peek(seconds) {
    this.#wake('peek', seconds);
  }
  pet() {
    this.glad = 2.6;
    this.wag = 1;
    this.#wake('up', 2.8);
    this.w.sound.play('sigh');
  }
  #wake(pose, seconds) {
    this.pose = pose;
    this.left = seconds;
  }
  /* ---- time ---- */
  advance(dt) {
    const { w } = this;
    if ((this.left -= dt) <= 0) this.pose = 'asleep';
    const awake = this.pose !== 'asleep',
      p = POSES[this.pose],
      to = [...p.head, ...p.turn, ...p.neck];
    this.#look(dt, awake);
    if (awake) {
      const over = this.pose === 'peek' ? -1 : 1;
      to[3] -= this.eye[0] * 0.55 * over;
      to[4] -= this.eye[1] * 0.3 * over;
    }
    // a spring for each number; the hose of a neck is slow and lets the head swing a little
    for (let n = Math.ceil(dt / 0.017); n > 0; n--) {
      const s = Math.min(dt, 0.017);
      for (let i = 0; i < 9; i++) {
        this.speed[i] += ((to[i] - this.now[i]) * 62 - this.speed[i] * 11.5) * s;
        this.now[i] += this.speed[i] * s;
      }
      this.#swing(s);
    }
    if (w.calm) for (let i = 0; i < 9; i++) this.now[i] = to[i];
    this.glad = Math.max(0, this.glad - dt);
    this.wag = Math.max(0, this.wag - dt * 0.34);
    const lid = this.glad > 0 ? -1 : awake ? (this.blink < 0.13 ? 1 : 0) : 1;
    this.lid = this.glad > 0 || w.calm ? lid : this.lid + (lid - this.lid) * Math.min(1, dt * 14);
    if (this.glad <= 0 && this.lid < 0) this.lid = 0;
    if ((this.blink -= dt) < 0) this.blink = 2 + this.chance() * 4;
    if ((this.twitch -= dt) < 0) {
      this.earTo = this.earTo > 0.1 ? 0 : 0.35 + 0.3 * this.chance();
      this.twitch = this.earTo > 0.1 ? 0.16 : 4 + this.chance() * 7;
    }
    this.ear += (this.earTo - this.ear) * Math.min(1, dt * 13);
    this.#hang();
  }
  #look(dt, awake) {
    const { m, cam, W, H, t } = this.w,
      hand = m.on > 0 && this.pose === 'up',
      x = hand ? clamp((m.x - cam.cx) / (W * 0.4), -1, 1) : Math.sin(t * 0.9) * 0.5,
      y = hand ? clamp((cam.cy - TOP * cam.K - m.y) / (H * 0.4), -1, 1) : -0.3;
    this.eye[0] += ((awake ? x : 0) - this.eye[0]) * Math.min(1, dt * 5);
    this.eye[1] += ((awake ? y : 0) - this.eye[1]) * Math.min(1, dt * 5);
  }
  // each joint follows the one before it, late
  #swing(s) {
    const { sway, rush } = this,
      { t } = this.w,
      idle = Math.sin(t * 0.9) * 0.05 + this.wag * Math.sin(t * 13) * 0.55;
    for (let i = 0; i < 4; i++) {
      const lead = i ? sway[i - 1] * 1.12 : idle;
      rush[i] += ((lead - sway[i]) * (i ? 170 : 60) - rush[i] * (i ? 11 : 6.5)) * s;
      sway[i] = clamp(sway[i] + rush[i] * s, -2.2, 2.2);
    }
  }
  // a bent wire: along the top, over the edge, and down in front of the picture
  #hang() {
    const p = this.tail;
    p.set([0.228, TOP + 0.066, -0.13, 0.243, TOP + 0.052, -0.045, 0.242, TOP + 0.012, 0.026]);
    for (let i = 3; i < 6; i++) {
      const a = this.sway[i - 2] + (i === 4 ? 0.3 : i === 5 ? -0.24 : -0.05);
      p[i * 3] = p[i * 3 - 3] + Math.sin(a) * LINK;
      p[i * 3 + 1] = p[i * 3 - 2] - Math.cos(a) * LINK;
      p[i * 3 + 2] = p[i * 3 - 1] + 0.004;
    }
  }
  // the end of his tail, for whoever wants to bark at it: in metres from the middle of the picture
  get tip() {
    return [this.tail[15], this.tail[16]];
  }
  /* ---- on the screen ---- */
  draw(uniforms) {
    const { w } = this,
      { gl, card, cam, W, H, t } = w,
      x = (v) => clamp((cam.cx + v * cam.K) / W),
      y = (v) => clamp(1 - (cam.cy - v * cam.K) / H),
      box = [x(BOX[0]), y(BOX[1]), x(BOX[2]), y(BOX[3])],
      { now, eye } = this,
      breath = Math.sin(t * 1.5);
    if (box[0] >= box[2] || box[1] >= box[3]) return;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    card.use(
      this.program,
      {
        ...uniforms,
        uBox: box,
        uArea: [box[0] * W, (1 - box[1]) * H, box[2] * W, (1 - box[3]) * H],
        uBreath: breath,
        uEar: this.ear,
        uTip: this.pose === 'asleep' ? 0.22 + 0.2 * breath : 1,
        uHead: [now[0], now[1] + (this.pose === 'asleep' ? breath * 0.0012 : 0), now[2]],
        uTurn: now.slice(3, 6),
        uNeck: now.slice(6, 9),
        uFace: [this.lid, eye[0], eye[1], this.glad > 0 ? 0.6 : 0],
        uTail: { list: this.tail, size: 3 },
      },
      { tV: w.tube.picture },
    );
    card.draw();
    gl.disable(gl.BLEND);
  }
}
