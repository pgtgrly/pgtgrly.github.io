/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every plate on this page shares: a canvas that fits its section, and a loop that sleeps when nothing moves or nobody can see it.
export { clamp, mix, smooth, rng, TAU } from '../kit/shape.js';
const q = new URLSearchParams(location.search);
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('still'),
  pinned = q.has('u'),
  plates = [];
// thick exact lettering: corners cut flat, rings closed
export function letters(x, T, cx, cy, sx, sy, fat) {
  x.lineWidth = fat;
  x.lineJoin = 'miter';
  x.miterLimit = 1.7;
  for (const q of T.strokes) {
    x.lineCap = q.length > 5 || (q.length === 2 && q[0][1] === q[1][1]) ? 'butt' : 'square';
    x.beginPath();
    const [a, b] = [q[0], q.at(-1)],
      ring = q.length > 6 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01;
    (ring ? q.slice(0, -1) : q).forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](cx + u * sx, cy - v * sy));
    if (ring) x.closePath();
    x.stroke();
  }
}
export class Plate {
  constructor(section, { lay, draw, busy = () => false }) {
    Object.assign(this, { section, lay, paint: draw, busy, t: 0, seen: false, w: 0, h: 0 });
    this.c = section.querySelector('canvas');
    this.x = this.c.getContext('2d');
    plates.push(this);
    new IntersectionObserver(
      (e) => {
        this.seen = e.at(-1).isIntersecting;
        wake();
      },
      { rootMargin: '10%' },
    ).observe(section);
  }
  fit() {
    const w = this.section.clientWidth,
      h = this.section.clientHeight;
    if (w < 2 || h < 2) return;
    this.k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e6 / (w * h)));
    this.w = w;
    this.h = h;
    this.c.width = Math.round(w * this.k);
    this.c.height = Math.round(h * this.k);
    this.slim = w < 760;
    this.lay(this);
    this.draw();
  }
  draw() {
    this.x.setTransform(this.k, 0, 0, this.k, 0, 0);
    this.paint(this.x, this);
  }
  box(sel) {
    const a = this.section.querySelector(sel).getBoundingClientRect(),
      b = this.section.getBoundingClientRect();
    return [a.left - b.left, a.top - b.top, a.width, a.height];
  }
}
let going = false,
  last = 0;
export function wake() {
  if (!going) {
    going = true;
    last = performance.now();
    requestAnimationFrame(tick);
  }
}
function tick(now) {
  const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
  last = now;
  let any = false;
  if (!document.hidden)
    for (const p of plates)
      if ((p.seen || pinned) && p.busy(p)) {
        p.t += dt;
        p.draw(dt);
        any = true;
      }
  if (any && !pinned) requestAnimationFrame(tick);
  else going = false;
}
addEventListener('visibilitychange', wake);
export function run(n) {
  for (let i = 0; i < n; i++)
    for (const p of plates)
      if (p.seen || pinned) {
        p.busy(p);
        p.t += 0.05;
        p.move?.(0.05);
      }
  for (const p of plates) p.draw();
  return n;
}
