/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The writing: the stall's menu boards, hung one under another on red cord. Each board carries the title of one post,
// so there are as many as the page has; touch one and the rest swing and knock.
import * as T from '../kit/three.min.js';
import { clamp, rng } from '../kit/shape.js';
import { at, ball, box, can, join, paint, ring } from '../kit/geo.js';
import { steam } from '../wok/air.js';
import { thing, ware } from '../wok/ware.js';

const WIDE = { w: 34, h: 3.7, gap: 0.95, x: 8.5 },
  TALL = { w: 23.4, h: 5.3, gap: 1.0, x: 0 };
const DEEP = 0.85;
const STIFF = 34, // how hard a board is pulled back under the one above
  LOSE = 1.5, // swing lost to the air each second
  KNOCK = 3.2; // speed between two boards that makes a sound

export class Writing {
  constructor(stall) {
    this.stall = stall;
    this.group = new T.Group();
    this.clock = 0;
    this.n = Math.max(1, document.querySelectorAll('[data-pin^="tag"]').length);
    // x, turn: where it is, and how it hangs. vx, vt: how fast that changes
    this.tags = Array.from({ length: this.n }, () => ({ x: 0, vx: 0, turn: 0, vt: 0, yaw: 0 }));
    this.wood = ware(stall.eye, 'wood', {
      more: 'float end_ = smoothstep(.0, .5, vM.z); c *= 1. + .5 * end_; glow = 0.; float edge = smoothstep(.30, .42, abs(vU.y - .5)); c *= 1. + edge * .25;',
    });
    this.cord = ware(stall.eye, 'plain', {
      more: 'float t = vL.y * 9. + atan(vL.z, vL.x); c *= .55 + .6 * abs(sin(t)); n = normalize(n + vec3(0., cos(t) * .5, 0.));',
    });
    this.quiet = 0;
    this.group.add(
      steam({ x: -6, y: -4, z: -6, w: 56, h: 40, thick: 0.8, seed: 21, lean: 0.5, scale: 0.7, glow: 1.6 }),
    );
  }
  build(phone) {
    if (this.phone === phone) return;
    this.phone = phone;
    this.boards?.removeFromParent();
    this.boards = new T.Group();
    this.group.add(this.boards);
    const s = (this.size = phone ? TALL : WIDE),
      step = (this.step = s.h + s.gap),
      r = rng(77);
    this.top = ((this.n - 1) / 2) * step + (phone ? -2.6 : 0.4);
    this.tags.forEach((tag, i) => {
      // the last one is only as long as its few words
      const w = i === this.n - 1 && this.n > 1 ? s.w * 0.46 : s.w,
        tone = ['#4a2412', '#40200f', '#502815', '#452211'][i % 4],
        g = new T.Group(),
        nails = [-1, 1].flatMap((k) => [
          paint(
            at(ball(0.2, 12, 8), k * (w / 2 - 1.1), s.h / 2 - 0.75, DEEP / 2 + 0.02),
            '#8a7a62',
            0.3,
            0.9,
          ),
          paint(at(ring(0.34, 0.12, 16, 8), k * w * 0.36, s.h / 2 + 0.05, 0), '#7a1c10', 0.6),
        ]);
      g.add(thing(join([paint(box(w, s.h, DEEP, 0.22, 3), tone, 0.34), ...nails]), this.wood));
      tag.w = w;
      tag.g = g;
      tag.rest = (r() - 0.5) * 0.018;
      tag.cords = [-1, 1].map((k) => {
        const c = thing(paint(at(can(0.13, 0.13, 1, 10), 0, 0.5, 0), '#8c1f12', 0.6), this.cord);
        c.userData.side = k;
        this.boards.add(c);
        return c;
      });
      this.boards.add(g);
    });
    // the pole they hang from
    const pole = thing(
      paint(at(can(0.62, 0.62, 90, 18), 0, 0, 0, 0, 0, Math.PI / 2), '#4a2412', 0.35),
      this.wood,
    );
    pole.position.set(s.x, this.top + s.h / 2 + 3.2, -0.3);
    this.boards.add(pole);
  }
  frame(cam, phone, t) {
    if (phone) {
      cam.fov = 32;
      cam.position.set(1 + t * 4, -1, 96);
      cam.lookAt(0, 0, 0);
      return { focus: 95, open: 0.8, expose: 0.95 };
    }
    cam.fov = 30;
    cam.position.set(1 + t * 9, -1.5, 63);
    cam.lookAt(0, 0, 0);
    return { focus: 62, open: 1, expose: 0.95 };
  }
  light() {
    return { at: [this.size.x, 0, 0], wide: 26, soft: 1.15 };
  }
  spots() {
    const d = this.phone ? 95.5 : 62.5,
      f = this.phone ? 32 : 30,
      cm = innerHeight / (2 * Math.tan((f * Math.PI) / 360) * d); // pixels to a centimetre
    return Object.fromEntries(
      this.tags.map((q, i) => [
        'tag' + i,
        [q.g.position.x, q.g.position.y, DEEP / 2, q.turn, (q.w * cm) / 100],
      ]),
    );
  }
  touched(hand, how) {
    const p = hand.ray.ray.at((this.phone ? 96 : 63) / Math.max(0.2, -hand.ray.ray.direction.z), V),
      i = Math.round((this.top - p.y) / this.step);
    const tag = this.tags[i];
    if (!tag || Math.abs(p.x - this.size.x) > tag.w / 2 + 1) return;
    how(tag, clamp((p.x - this.size.x) / (tag.w / 2), -1, 1));
  }
  press(hand) {
    this.touched(hand, (tag, side) => {
      tag.vt -= side * 0.9;
      tag.vx += side * 6;
      this.stall.sound?.play('knock', { gain: 0.8 });
    });
  }
  stroke(hand) {
    this.touched(hand, (tag, side) => {
      tag.vx += clamp(hand.dx * 60, -5, 5);
      tag.vt += clamp(hand.dy * 5, -0.5, 0.5) * side;
    });
  }
  update(t, dt, { fire }) {
    this.clock += dt;
    this.quiet -= dt;
    fire.feed = 1.1;
    // scrolling gives them all a push, and the air never quite lets them hang still
    const push = clamp((t - (this.was ?? t)) * 90, -4, 4),
      { tags, size, step } = this,
      n = 4,
      h = Math.min(dt, 0.04) / n;
    this.was = t;
    for (let k = 0; k < n; k++)
      tags.forEach((q, i) => {
        const over = tags[i - 1],
          under = tags[i + 1],
          air = 0.35 * Math.sin(this.clock * 0.7 + i * 0.5) + push;
        q.vx +=
          h *
          (STIFF * ((over?.x ?? 0) - q.x) +
            (under ? STIFF * 0.45 * (under.x - q.x) : 0) -
            LOSE * q.vx +
            air * 3);
        q.vt +=
          h *
          (STIFF * 1.5 * ((over?.turn ?? 0) + q.rest - q.turn) +
            (under ? STIFF * 0.5 * (under.turn - q.turn) : 0) -
            LOSE * q.vt +
            air * 0.03);
        q.x += h * q.vx;
        q.turn += h * q.vt;
      });
    let y = this.top;
    tags.forEach((q, i) => {
      const over = tags[i - 1],
        odd = i === tags.length - 1 && i > 0 ? (q.w - size.w) / 2 : 0;
      q.g.position.set(size.x + q.x + odd, y, 0);
      q.g.rotation.set(0.02 * Math.sin(this.clock * 0.9 + i), clamp(q.vx * 0.012, -0.12, 0.12), q.turn);
      for (const c of q.cords) {
        const k = c.userData.side * q.w * 0.36;
        A.set(k, size.h / 2, 0)
          .applyEuler(q.g.rotation)
          .add(q.g.position);
        const top = over
          ? B.set(k + (q.w === size.w ? 0 : odd), -size.h / 2, 0)
              .applyEuler(over.g.rotation)
              .add(over.g.position)
          : B.set(size.x + odd + k, this.top + size.h / 2 + 3, -0.3);
        c.position.copy(A);
        c.scale.set(1, top.distanceTo(A), 1);
        c.quaternion.setFromUnitVectors(UPWARD, C.subVectors(top, A).normalize());
      }
      if (over && this.quiet < 0 && Math.abs(q.vx - over.vx) > KNOCK) {
        this.quiet = 0.09;
        this.stall.sound?.play('knock', {
          gain: Math.min(1, Math.abs(q.vx - over.vx) / 14),
          pitch: 1 + i * 0.07,
        });
      }
      y -= step;
    });
    return null;
  }
}
const V = new T.Vector3(),
  A = new T.Vector3(),
  B = new T.Vector3(),
  C = new T.Vector3(),
  UPWARD = new T.Vector3(0, 1, 0);
