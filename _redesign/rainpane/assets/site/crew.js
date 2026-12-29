/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, who clean this window from the outside, in the rain. What they do, and the one picture of them that the street, the blur and the drops all share.
import { clamp, mix, smooth } from './kit/shape.js';
import { spare, calm } from './page.js';
import { VERTEX, FRAGMENT } from './crew-form.js';

const WIDE = 1.22, // half of what the picture shows across, in their own units
  HIGH = 0.95,
  LOW = 0.47, // the height of its middle
  TOP = 1.08, // where the squeegee starts, and where it lets go
  END = 0.34,
  LANES = [-0.93, -0.84, -0.75], // and how far across
  PULL = 2.6, // seconds for one way down
  FACE = [0.34, 1.0, 0.86],
  SHOULDER = [-0.18, 0.47, -0.36];

export const SHAPE = WIDE / HIGH;

const ease = (a, b, dt, speed) => a + (b - a) * (1 - Math.exp(-dt * speed));

export class Crew {
  constructor(gx, dice) {
    this.gx = gx;
    this.dice = dice;
    this.program = gx.make(VERTEX, FRAGMENT);
    this.copy = gx.make(
      `#version 300 es
in vec2 p;uniform vec4 uAt,uMap;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4((uAt.xy+p*uAt.zw-uMap.xy)*uMap.zw,0,1);}`,
      `#version 300 es
precision highp float;in vec2 uv;uniform sampler2D uTex;uniform float uLod;out vec4 o;void main(){vec2 e=min(uv,1.-uv);o=textureLod(uTex,uv,uLod)*(uLod>0.?smoothstep(0.,.02*uLod,min(e.x,e.y)):1.);}`,
    );
    this.bot = { x: -0.38, look: [0, 0], nod: 0, duck: 0, tilt: 0, blink: 0, mood: 0 };
    this.dog = { x: 0.46, nose: [0.46, 0.42], look: [0, 0], ears: [0.35, 0.2], tongue: 0, blink: 0, mood: 0 };
    this.blade = { x: -0.72, y: TOP, slant: 0, on: 1 };
    this.pull = 0;
    this.lane = 0;
    this.t = 0;
    this.seen = 0;
    this.scare = 0;
    this.glad = 0;
    this.wink = 2;
    this.lick = 0;
    gx.guests.push((...into) => this.into(...into));
  }
  // where they are on the pane, in its heights: the middle of the picture and half its width. rest: the work is done
  layout(x, y, half, rest = false) {
    this.rest = rest;
    this.at = [x, y];
    this.unit = half / WIDE;
    const px = Math.min(spare ? 410 : 760, Math.round(half * 2 * this.gx.canvas.height));
    this.target = this.gx.target('crew', px, (px * HIGH) / WIDE, 'RGBA', true);
  }
  // from the pane to their own measure, and back
  there(x, y) {
    return [(x - this.at[0]) / this.unit, LOW - (y - this.at[1]) / this.unit];
  }
  here(x, y) {
    return [this.at[0] + x * this.unit, this.at[1] - (y - LOW) * this.unit];
  }
  // somebody knocked on the glass
  knock(x, y) {
    this.glance = [...this.there(x, y), 2.4];
    this.glad = 2.4;
    this.lick = 2;
  }
  // the light went out
  fright() {
    this.scare = 4.2;
    this.glad = 0;
    this.lick = 0;
  }
  step(dt, { finger, still }) {
    this.t += dt;
    const { bot, dog, blade, dice, t } = this;
    this.scare = Math.max(0, this.scare - dt);
    this.glad = Math.max(0, this.glad - dt);
    const scared = smooth(0, 0.6, this.scare),
      hand = finger ? this.there(...finger) : null,
      near = hand && Math.abs(hand[0]) < WIDE && hand[1] > -0.35 && hand[1] < 1.35 ? hand : null;
    if (this.glance && (this.glance[2] -= dt) < 0) this.glance = null;
    const eye = near || this.glance;
    // he pulls the water down in lanes, and looks where he works, or at you
    if (!still && !this.rest) this.pull += (dt / PULL) * (scared > 0.2 ? 0 : 1);
    this.began = this.pull > 1.35; // a new way down
    if (this.began) {
      this.pull = 0;
      this.lane = (this.lane + 1) % 3;
    }
    const down = smooth(0, 1, clamp(this.pull)),
      back = clamp((this.pull - 1) / 0.35),
      from = LANES[this.lane],
      next = LANES[(this.lane + 1) % 3];
    blade.x = mix(from, next, back) + 0.03 * Math.sin(down * 6);
    blade.y = mix(mix(TOP, END, down), TOP, smooth(0, 1, back)) + scared * 0.05;
    blade.slant = -0.16 + 0.1 * Math.sin(down * 5 + 1) - 0.2 * back;
    blade.on = this.pull < 1 && scared < 0.2 ? 1 : 0;
    if (this.rest)
      Object.assign(blade, { x: bot.x - 0.4, y: 0.4 + 0.01 * Math.sin(t * 1.3), slant: -0.9, on: 0 });
    const away = this.rest
        ? [0.75, 0.32 + 0.05 * Math.sin(t * 0.5)]
        : [blade.x - bot.x, (blade.y - 0.8) * 0.9], // the morning, or the work
      want = scared > 0.3 ? [0.75, 0.25] : eye ? [eye[0] - bot.x, eye[1] - 0.8] : away;
    bot.look = [0, 1].map((k) => ease(bot.look[k], clamp(want[k], -0.8, 0.8), dt, 7));
    bot.duck = ease(bot.duck, scared * 0.09, dt, 9);
    bot.mood = scared > 0.3 ? 2 : this.glad > 0 ? 1 : 0;
    // the dog follows your finger with its nose on the glass
    const idle = [0.48 + 0.1 * Math.sin(t * 0.41), 0.44 + 0.05 * Math.sin(t * 0.67 + 1)],
      goal =
        scared > 0.3 ? [0.52, 0.2] : near ? [clamp(near[0], 0.2, 0.84), clamp(near[1], 0.26, 0.74)] : idle;
    dog.nose = [0, 1].map((k) => ease(dog.nose[k], goal[k], dt, near ? 9 : 4));
    dog.look = [0, 1].map((k) =>
      ease(dog.look[k], eye ? clamp((eye[k] - dog.nose[k]) * 2, -1, 1) : 0, dt, 9),
    );
    dog.mood = bot.mood;
    const perk = near || this.glance ? 1 : 0.35 + 0.3 * Math.max(0, Math.sin(t * 0.9));
    dog.ears = [
      ease(dog.ears[0], scared > 0.3 ? 0 : perk, dt, 10),
      ease(dog.ears[1], scared > 0.3 ? 0 : perk * 0.7, dt, 8),
    ];
    this.lick = Math.max(0, this.lick - dt);
    dog.tongue = ease(dog.tongue, this.lick > 0 ? 0.75 + 0.25 * Math.sin(t * 11) : 0, dt, 14);
    this.wink -= dt;
    if (this.wink < -0.16) this.wink = 2 + dice() * 3.5;
    bot.blink = this.wink < 0 && !still ? 1 : 0;
    dog.blink = this.wink < -0.05 && !still ? 1 : 0;
    this.wag =
      Math.sin(t * (this.glad > 0 || near ? 13 : 4)) * (scared > 0.3 ? 0.1 : near || this.glad ? 1 : 0.5);
  }
  // his elbow: two bones of equal length between shoulder and hand, bent outward
  #elbow() {
    const { bot, blade } = this,
      a = [bot.x + SHOULDER[0], SHOULDER[1] - bot.duck, SHOULDER[2]],
      b = [blade.x + 0.02, blade.y - 0.17, -0.13],
      d = b.map((v, i) => v - a[i]),
      l = Math.hypot(...d),
      out = Math.sqrt(Math.max(0.0, 0.33 ** 2 - (l / 2) ** 2)) + 0.03,
      side = [-0.72, -0.52, -0.46];
    return a.map((v, i) => v + d[i] / 2 + side[i] * out);
  }
  // one picture of the two, every other time. S: the light of the hour, and whether anybody can see them
  draw(S) {
    this.on = S.on > 0 && !!this.at;
    if (!this.on || ((this.frame = (this.frame || 0) + 1) % 2 === 0 && !calm())) return;
    const { bot, dog, blade, gx } = this;
    gx.empty(this.target);
    gx.use(this.program, this.target, {
      uBox: [0, LOW, WIDE, HIGH],
      uSharp: gx.t.sharp,
      uRange: gx.range,
      uTop: S.top,
      uHor: S.hor,
      uFace: FACE,
      uRoom: S.room,
      uT: S.t % 600,
      uPx: (2 * HIGH) / this.target.h,
      uFlash: S.flash,
      uWet: S.wet,
      uBotAt: [bot.x, 0, 0],
      uDogAt: [dog.x, 0, this.wag || 0],
      uBotHead: [bot.look[0] * 0.55, -bot.look[1] * 0.42, bot.tilt, bot.duck],
      uDogHead: [(dog.nose[0] - dog.x) * -0.9 + dog.look[0] * 0.18, (dog.nose[1] - 0.42) * 0.5, ...dog.nose],
      uBlade: [blade.x, blade.y, blade.slant, blade.on],
      uElbow: this.#elbow(),
      uEars: [...dog.ears, dog.tongue],
      uEyes: [bot.look[0], bot.look[1], bot.blink, bot.mood],
      uDogEyes: [dog.look[0], dog.look[1], dog.blink, dog.mood],
    });
    gx.quad();
    gx.mip(this.target);
  }
  // put them into one of the pictures of the street. map: what that picture shows; how: 'sharp', 'wide' for the drops, or 'soft' for the mist
  into(to, map, how) {
    if (!this.on) return;
    const { gx } = this,
      lod = { sharp: 0, wide: 1, soft: 5 }[how],
      [vx, vy, vw, vh] = gx.view,
      A = gx.A,
      at = [((this.at[0] / A) * 2 - 1) * vw + vx, (1 - this.at[1] * 2) * vh + vy];
    gx.use(
      this.copy,
      to,
      {
        uTex: this.target,
        uAt: [...at, this.unit * WIDE * 2 * vh, this.unit * HIGH * 2 * vh],
        uMap: map,
        uLod: lod,
      },
      [gx.gl.ONE, gx.gl.ONE_MINUS_SRC_ALPHA],
    );
    gx.quad();
  }
}
