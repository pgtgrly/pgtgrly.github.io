/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two, built out of this machine's own parts. The dog is a small window with a title bar, legs like scroll bars and a menu
// for an ear. The robot is mostly a screen. Both are drawn afresh a dozen times a second.
import { block } from './sheet.js';
import { clamp, mix } from './kit/shape.js';

const C = {
  ivory: '#f3ead6',
  teal: '#0f5a61',
  deep: '#0a3940',
  orange: '#ff5a1f',
  rust: '#b83a10',
  dark: '#121826',
  eye: '#fdf6dc',
  mint: '#c0f79e',
  line: '#1d1430',
  wire: '#8a8396',
};
const FRAMES = 12; // drawings a second
export const DOG = { w: 104, h: 84, feet: 80, mouth: [94, 40] }; // the size of the dog's picture, where the feet are, where the mouth is
export const BOT = { w: 150, h: 160, feet: 155, hand: [112, 104], air: 46 }; // air: room at the sides, for when he slips

const turned = (x, px, py, a, draw) => {
  x.save();
  x.translate(px, py);
  x.rotate(a);
  draw(x);
  x.restore();
};
const wire = (x, points, colour, wide) => {
  for (const [c, w] of [
    [C.line, wide + 2],
    [colour, wide],
  ]) {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    points.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
    x.stroke();
  }
};
const disc = (x, cx, cy, r, colour, line = C.line) => {
  for (const [c, q] of [
    [line, r + 1],
    [colour, r],
  ]) {
    x.fillStyle = c;
    x.beginPath();
    x.arc(cx, cy, q, 0, 7);
    x.fill();
  }
};
// a pair of eyes on a dark screen
const eyes = (x, cx, cy, gap, w, h, { shut = 0, look = 0, happy = 0 }) => {
  x.fillStyle = C.eye;
  for (const s of [-1, 1]) {
    const tall = Math.max(2, h * (1 - shut));
    x.beginPath();
    x.roundRect(cx + s * gap - w / 2 + look, cy - tall / 2, w, tall, w * 0.45);
    x.fill();
    if (happy > 0.5) {
      x.save();
      x.fillStyle = C.dark;
      x.beginPath();
      x.arc(cx + s * gap + look, cy + h * 0.45, w * 0.62, 0, 7);
      x.fill();
      x.restore();
    }
  }
};

/* ---- the dog, facing right. go: how far through its stride; run: 0 standing to 1 running; sit, dig, down: 0 to 1; wag, ear: angles ---- */
export function drawDog(
  x,
  { go = 0, run = 0, sit = 0, down = 0, wag = 0, ear = 0, shut = 0, look = 0, happy = 0, bark = 0 } = {},
) {
  const bob = run * Math.abs(Math.sin(go * Math.PI * 2)) * 3;
  const hip = 44 - bob + sit * 17;
  const front = 44 - bob - sit * 5 + down * 7;
  const leg = (px, top, swing, folded, tone) =>
    turned(x, px, top, swing * run * 0.75 + folded * 1.25, () => {
      block(x, -4, 0, 8, 80 - top - folded * 14, tone, { round: 2, line: C.line });
      block(x, -4, 6 + swing * run * 3, 8, 7, C.teal, { round: 1 });
      block(x, -5, 80 - top - folded * 14 - 5, 12, 6, C.teal, { round: 2, line: C.line });
    });
  const s = Math.sin(go * Math.PI * 2);
  const far = '#cfc4ae';
  leg(31, hip + 12, -s, sit * 0.9, far);
  leg(62, front + 14, s, 0, far);
  // the tail: a bent wire
  const t = wag;
  const [tx, ty] = [21, hip + 4];
  const tip = [tx - 13 + t * 7, ty - 24 + Math.abs(t) * 3];
  wire(x, [[tx, ty], [tx - 9, ty - 6], [tx - 7 + t * 4, ty - 14], tip], C.wire, 2.5);
  disc(x, ...tip, 3.6, C.eye);
  // the body is a window
  turned(x, 46, (hip + front) / 2, Math.atan2(front - hip, 34), () => {
    block(x, -27, -12, 54, 29, C.ivory, { round: 3, line: C.line, edge: 1 });
    block(x, -25, -10, 50, 8, C.teal, { round: 1 });
    block(x, -23, -8, 5, 4, C.ivory);
    x.fillStyle = '#7fb8b4';
    x.fillRect(-15, -7, 22, 1);
    x.fillRect(-15, -5, 16, 1);
    x.fillStyle = C.orange; // the pad on the hip
    x.fillRect(-19, 5, 11, 4);
    x.fillRect(-15.5, 1.5, 4, 11);
  });
  leg(27, hip + 13, s, sit, C.ivory);
  leg(66, front + 14, -s, 0, C.ivory);
  // collar, head, ear, antenna
  const hx = 72 + down * 5;
  const hy = front - 14 + down * 24;
  wire(
    x,
    [
      [66, front + 1],
      [hx - 4, hy + 9],
    ],
    C.ivory,
    9,
  );
  turned(x, 69 + down * 2, front - 2 + down * 6, 0.5, () =>
    block(x, -10, -3, 19, 7, C.orange, { round: 2, line: C.line }),
  );
  turned(x, hx, hy, down * 0.55 + bark * -0.22, () => {
    wire(
      x,
      [
        [-6, -13],
        [-8, -22],
        [-3, -27],
      ],
      C.wire,
      2,
    );
    disc(x, -2, -28, 3.2, C.orange);
    if (bark > 0.1) block(x, 8, 9, 15, 5, C.ivory, { round: 2, line: C.line });
    block(x, 10, 0, 17, 10, C.ivory, { round: 3, line: C.line });
    block(x, 21, -1, 7, 5, C.dark, { round: 2 });
    block(x, -15, -14, 34, 27, C.ivory, { round: 5, line: C.line });
    x.fillStyle = C.dark;
    x.beginPath();
    x.roundRect(-9, -9, 25, 17, 4);
    x.fill();
    eyes(x, 4, -1, 5.5, 5, 9, { shut, look: look * 2, happy });
    turned(x, -11, -12, 0.25 + ear, () => {
      block(x, -7, 0, 11, 24, C.teal, { round: 4, line: C.line });
      x.fillStyle = '#5fa3a0';
      for (const y of [7, 11, 15]) x.fillRect(-4, y, 5, 1);
    });
  });
}

/* ---- the robot, facing you. holds: 'mug', 'mop', 'string' or nothing; arm: how high the right hand is; lean: angle ---- */
export function drawBot(
  x,
  { go = 0, run = 0, arm = 0, lean = 0, shut = 0, look = 0, happy = 0, holds = 'mug', oops = 0 } = {},
) {
  const s = Math.sin(go * Math.PI * 2);
  const bob = run * Math.abs(s) * 4;
  for (const k of [-1, 1])
    block(
      x,
      75 + k * 13 - 9 + (k * s > 0 ? run * 3 : 0),
      142 - Math.max(0, k * s) * run * 9,
      19,
      13,
      C.rust,
      { round: 5, line: C.line },
    );
  turned(x, 75, 150, lean, () => {
    x.translate(-75, -150 - bob);
    // left arm, with the coffee
    const mug = holds === 'mug' || holds === 'string';
    wire(
      x,
      [
        [56, 112],
        [40, 122],
        [34, mug ? 112 : 128 + s * run * 5],
      ],
      C.orange,
      7,
    );
    if (mug) {
      block(x, 18, 96, 18, 18, C.eye, { round: 3, line: C.line });
      x.fillStyle = '#4a2410';
      x.fillRect(20, 97, 13, 3);
      x.strokeStyle = C.eye;
      x.lineWidth = 3;
      x.beginPath();
      x.arc(17, 105, 5, 1.6, 4.7);
      x.stroke();
    }
    disc(x, 35, mug ? 113 : 129 + s * run * 5, 5, C.orange);
    // body: a window with a round pale tummy
    block(x, 51, 96, 48, 48, C.orange, { round: 10, line: C.line, edge: 2 });
    disc(x, 75, 122, 16, C.ivory, C.rust);
    x.fillStyle = C.rust;
    x.fillRect(69, 118, 12, 2);
    x.fillRect(69, 122, 8, 2);
    // head
    wire(
      x,
      [
        [82, 30],
        [84, 18],
        [94, 12],
      ],
      C.wire,
      3,
    );
    turned(x, 97, 11, 0.3, () => block(x, -6, -6, 12, 12, C.orange, { round: 2, line: C.line }));
    for (const k of [-1, 1]) block(x, 75 + k * 47 - 7, 52, 14, 24, C.rust, { round: 6, line: C.line });
    block(x, 30, 28, 90, 70, C.orange, { round: 19, line: C.line, edge: 2 });
    x.fillStyle = C.dark;
    x.beginPath();
    x.roundRect(37, 35, 76, 54, 13);
    x.fill();
    x.fillStyle = '#1f2a40';
    x.beginPath();
    x.roundRect(42, 39, 46, 5, 3);
    x.fill();
    eyes(x, 75, 62, 14, 13 + oops * 3, 28 + oops * 5, { shut, look: look * 7, happy });
    // right arm and what it holds
    const [hx, hy] = [BOT.hand[0] + 6, mix(128, 92, clamp(arm)) + s * run * 4];
    if (holds === 'mop') {
      turned(x, hx, hy, -0.14 + lean * 0.6, () => {
        block(x, -2, -46, 5, 84, '#d9a55a', { round: 2, line: C.line });
        // wet strings that swing behind the stroke
        const swing = Math.sin(go * 9) * 5;
        for (let i = 0; i < 7; i++)
          wire(
            x,
            [
              [i - 3, 36],
              [(i - 3) * 4.6 + swing * 0.4, 44],
              [(i - 3) * 6.2 + swing, 50 - Math.abs(i - 3)],
            ],
            i % 2 ? '#bfe0dd' : C.eye,
            4,
          );
        block(x, -8, 31, 17, 8, C.rust, { round: 3, line: C.line });
      });
    }
    wire(
      x,
      [
        [96, 112],
        [108, 120],
        [hx, hy],
      ],
      C.orange,
      7,
    );
    disc(x, hx, hy, 5.5, C.orange);
  });
}

/* ---- somebody who can walk about on the desktop. x, y are the feet ---- */
const JUMP = 0.32; // how high a jump goes, as a share of its length
export class Actor {
  constructor(screen, kind) {
    this.kind = kind;
    this.size = kind === 'dog' ? DOG : BOT;
    this.paint = kind === 'dog' ? drawDog : drawBot;
    // One pose at a time, up to 1.3x. A full icon atlas for each
    // moving face meant re-uploading eight megabytes per animation frame.
    const { w, h, air = 0 } = this.size,
      canvas = document.createElement('canvas');
    canvas.width = Math.ceil((w + 2 * air) * 1.3);
    canvas.height = Math.ceil(h * 1.3);
    this.brush = canvas.getContext('2d');
    this.picture = screen.asPicture(canvas);
    this.screen = screen;
    this.scale = 1;
    this.x = -200;
    this.y = 0;
    this.face = 1;
    this.pose = {};
    this.want = {}; // the pose it is moving towards
    this.jobs = [];
    this.go = 0;
    this.old = -1;
    this.hidden = true;
    this.blink = 2;
  }
  put(x, y, face = this.face) {
    Object.assign(this, { x, y, face, hidden: false });
    this.jobs.length = 0;
    return this;
  }
  hide() {
    this.hidden = true;
    this.jobs.length = 0;
  }
  // a job is { to: [x, y] or a function, pace, pose } or { wait, pose, face } or { call }
  then(...jobs) {
    this.jobs.push(...jobs);
    return this;
  }
  stop() {
    this.jobs.length = 0;
    return this;
  }
  get busy() {
    return this.jobs.length > 0;
  }
  // where its mouth or its hand is, on the screen
  get grip() {
    const [gx, gy] = this.size.mouth ?? this.size.hand;
    return [
      this.x + (gx - this.size.w / 2) * this.scale * this.face,
      this.y + (gy - this.size.feet) * this.scale - (this.up ?? 0),
    ];
  }
  tick(dt) {
    if (this.hidden) return;
    this.blink -= dt;
    if (this.blink < -0.14) this.blink = 1.8 + Math.random() * 3;
    let run = 0;
    this.up = 0;
    let left = dt;
    while (this.jobs.length && left > 0) {
      const job = this.jobs[0];
      if (job.call) {
        this.jobs.shift();
        job.call();
        continue;
      }
      if (job.pose) this.want = job.pose;
      if (job.to) {
        const [tx, ty] = typeof job.to === 'function' ? job.to() : job.to;
        const dx = tx - this.x;
        const dy = ty - this.y;
        const far = Math.hypot(dx, dy);
        const pace = (job.pace ?? 210) * this.scale;
        if (Math.abs(dx) > 2) this.face = Math.sign(dx);
        job.long ??= Math.max(far, 1);
        const step = Math.min(far, pace * left);
        left -= far > 0.5 ? step / pace : 0;
        this.x += far ? (dx / far) * step : 0;
        this.y += far ? (dy / far) * step : 0;
        this.go += step / (46 * this.scale);
        run = 1;
        if (Math.abs(dy) > 3 || job.leap)
          this.up = Math.sin(clamp(1 - (far - step) / job.long) * Math.PI) * Math.min(90, job.long * JUMP);
        if (far - step < 0.5) this.jobs.shift();
        else break;
      } else {
        if (job.face) this.face = job.face;
        job.wait -= left;
        if (job.wait > 0) break;
        left = -job.wait;
        this.jobs.shift();
      }
    }
    const k = 1 - Math.exp(-dt * 12);
    for (const name of new Set([...Object.keys(this.pose), ...Object.keys(this.want)])) {
      const v = this.want[name] ?? 0;
      this.pose[name] = typeof v === 'number' ? mix(this.pose[name] || 0, v, k) : v;
    }
    this.pose.run = mix(this.pose.run || 0, run, 1 - Math.exp(-dt * 16));
  }
  draw(time, dim = 1) {
    if (this.hidden) return;
    const { w, h, feet, air = 0 } = this.size;
    const s = this.scale;
    const frame = Math.floor(time * FRAMES);
    const r = Math.ceil((w + air * 2) * s),
      b = Math.ceil(h * s);
    if (frame !== this.old || this.drawn !== s) {
      this.drawn = s;
      this.old = frame;
      const t = frame / FRAMES;
      const { pose } = this;
      const quick =
        this.kind === 'dog'
          ? {
              wag: Math.sin(t * (pose.glad ? 17 : 6)) * (0.4 + 0.6 * (pose.glad ?? 0)),
              ear: Math.sin(this.go * 12) * 0.35 * pose.run + Math.sin(t * 2.3) * 0.05,
            }
          : {};
      const x = this.brush;
      x.clearRect(0, 0, r, b);
      x.save();
      x.scale(s, s);
      x.translate(air, 0);
      this.paint(x, { ...pose, ...quick, go: this.go, shut: this.blink < 0 ? 0.9 : (pose.shut ?? 0) });
      x.restore();
      this.picture.needsUpdate = true;
    }
    const more = { w: r, h: b, dim, shine: 0.25 };
    this.screen.sprite(
      this.picture,
      this.face > 0 ? [0, 0, r, b] : [r, 0, 0, b],
      this.x,
      this.y - (this.up ?? 0) + (h / 2 - feet) * s,
      more,
    );
  }
}
