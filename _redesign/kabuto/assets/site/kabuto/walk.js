/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way through the room. Each stop says what has to be in the picture and which part of the window it may use;
// the camera works out where to stand, so every window size gets a picture made for it.
import { V } from '../kit/geo.js';
import { clamp, mix, smooth } from '../kit/shape.js';

const RAD = Math.PI / 180;

// where the camera stands for one stop: { x, middle: [x, y, z], need: [wide, high] in mm, free: [across, down] as parts of the window,
// at: [across, down] where the middle goes, yaw, pitch, fov, focus: mm nearer than the middle, blur }
export function frame(
  { x, middle, need, free, at = [0.5, 0.5], yaw = 0, pitch = 0, fov = 32, focus = 0, blur = 0.7 },
  aspect,
) {
  const half = Math.tan((fov * RAD) / 2),
    far = Math.max(need[1] / free[1], need[0] / free[0] / aspect) / (2 * half),
    high = 2 * half * far;
  const [sy, cy, sp, cp] = [
    Math.sin(yaw * RAD),
    Math.cos(yaw * RAD),
    Math.sin(pitch * RAD),
    Math.cos(pitch * RAD),
  ];
  const p = V(x + middle[0], middle[1], middle[2]).add(V(sy * cp, sp, cy * cp).multiplyScalar(far));
  p.add(V(cy, 0, -sy).multiplyScalar((0.5 - at[0]) * high * aspect)).add(
    V(-sy * sp, cp, -cy * sp).multiplyScalar((at[1] - 0.5) * high),
  );
  return { p, yaw, pitch, fov, focus: far - focus, blur };
}
const NUMBERS = ['yaw', 'pitch', 'fov', 'blur'];
export function between(a, b, k) {
  const o = {
    p: V().lerpVectors(a.p, b.p, k),
    focus: Math.exp(mix(Math.log(a.focus), Math.log(b.focus), k)),
  };
  for (const n of NUMBERS) o[n] = mix(a[n], b[n], k);
  return o;
}

export class Walk {
  constructor(cam, keys) {
    this.cam = cam;
    this.keys = keys; // (aspect, narrow) => [{ u, ...what frame() needs, or a shot already made }]
    this.list = [];
  }
  layout(aspect, narrow) {
    this.list = this.keys(aspect, narrow).map((k) => ({
      u: k.u,
      slow: k.slow,
      // Precompute every fixed viewpoint once, including its side shift
      // and depth. Only the travelling shots depend on the visitor.
      shot: k.p ? k : k.along ? (along) => frame({ ...k, middle: k.along(along) }, aspect) : frame(k, aspect),
    }));
  }
  // the shot at u; `along` is how far through a stop's own stretch of the page the visitor is
  shot(u, along = 0) {
    const L = this.list,
      made = (k) => (typeof k.shot === 'function' ? k.shot(along) : k.shot);
    let i = 0;
    while (i < L.length - 2 && u > L[i + 1].u) i++;
    const a = L[i],
      b = L[i + 1],
      k = smooth(0, 1, clamp((u - a.u) / (b.u - a.u)));
    return k <= 0 ? made(a) : k >= 1 ? made(b) : between(made(a), made(b), k);
  }
  put(shot, lens) {
    const { cam } = this;
    cam.position.copy(shot.p);
    cam.rotation.set(-shot.pitch * RAD, shot.yaw * RAD, 0, 'YXZ');
    if (cam.fov !== shot.fov) {
      cam.fov = shot.fov;
      cam.updateProjectionMatrix();
    }
    cam.updateMatrixWorld();
    lens.focus = shot.focus;
    lens.blur = shot.blur;
  }
}

// How the page's height becomes a place in the room: each stop has a stretch where it stays put, and between two of them the camera walks
export class Stops {
  constructor(parts) {
    this.parts = parts;
    this.marks = [];
  }
  measure() {
    const y = scrollY;
    // When a short screen has to scroll through the workshop label,
    // land on the crest's controls after the introduction.
    this.shelf = document.documentElement.classList.contains('shelf');
    this.short = innerHeight <= 704;
    this.shop = Math.max(0, this.parts[4].querySelector('.copy').offsetHeight - innerHeight);
    this.marks = this.parts.map((el) => {
      const b = el.getBoundingClientRect();
      return [b.top + y, Math.max(b.top + y, b.bottom + y - innerHeight)];
    });
  }
  // { u, along }: which stop, and how far through its own stretch
  at(y) {
    const m = this.marks;
    for (let i = 0; i < m.length; i++) {
      if (y <= m[i][1] || i === m.length - 1)
        return !i || y >= m[i][0]
          ? { u: i, along: clamp((y - m[i][0]) / Math.max(1, m[i][1] - m[i][0])) }
          : { u: i - 1 + clamp((y - m[i - 1][1]) / Math.max(1, m[i][0] - m[i - 1][1])), along: 1 };
    }
    return { u: 0, along: 0 };
  }
  y(u) {
    const i = clamp(Math.floor(u), 0, this.marks.length - 1),
      k = u - i,
      m = this.marks;
    if (!u || (this.shelf && !k && i >= 2 && i <= 4) || (this.short && u === 4)) return m[i][0];
    if (u === 4 && this.shop > 0) return Math.min(m[i][1], Math.max(m[i][0] + this.shop, mix(...m[i], 0.4)));
    return k > 0 && m[i + 1] ? mix(m[i][1], m[i + 1][0], k) : mix(...m[i], 0.4);
  }
  // where to scroll so that something among a stop's words is in the window
  showing(el) {
    const i = this.parts.findIndex((p) => p.contains(el));
    if (i < 0) return null;
    const copy = this.parts[i].querySelector('.copy').getBoundingClientRect(),
      own = el.getBoundingClientRect(),
      over = Math.max(0, copy.height - innerHeight),
      by = clamp(own.top + own.height / 2 - copy.top - innerHeight / 2, 0, over),
      top = this.marks[i][0];
    return by < over ? top + by : Math.max(this.y(i), top + over);
  }
}
