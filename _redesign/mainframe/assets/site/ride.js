/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the camera is. Scrolling moves it along a rail through the city; each part of the page is a stop. Following the dog can take it to one tower and back.
// A key on the rail: u (which stop, and between them), eye, which way it looks, f (how long the lens is), a shift of the frame, the distance in focus, how wide the iris is,
// how bright the name is, how much the brightest lights streak, how far the night has gone (dawn), and how far the camera is out in the room (out: 0 in the city, 1 at the desk).
import { pane } from './pin.js';
import { clamp, smooth } from './kit/shape.js';
import { CORNER, ROOF, WALL, block } from './city.js';

const [ROOF_X, ROOF_Z] = block(ROOF.side, ROOF.i, ROOF.j);
const [WALL_X, WALL_Z] = block(WALL.side, WALL.i, WALL.j);
const [CORNER_X, CORNER_Z] = block(CORNER.side, CORNER.i, CORNER.j);

const REST = {
  yaw: 0,
  pitch: 0,
  f: 1.4,
  sx: 0,
  sy: 0,
  focus: 200,
  iris: 0.3,
  glow: 1.3,
  flare: 0.12,
  read: 0,
  dawn: 0,
  out: 0,
};
const NUMBERS = Object.keys(REST);
const MOST = 0.62; // how far the picture gives way to a long text, in half windows

// how to stand before a tower on the avenue so that its front can be read
export const before = (t, two) =>
  two
    ? {
        ...REST,
        eye: [t.x - 4, 9.6, t.z + 42],
        yaw: 0.09,
        pitch: 0.02,
        f: 2.35,
        sy: 0.3,
        focus: 30,
        iris: 0.16,
        flare: 0.07,
        read: 1,
      }
    : {
        ...REST,
        eye: [t.x - 16.5, 9.4, t.z + 38],
        yaw: 0.2,
        pitch: 0.02,
        f: 1.3,
        sy: 0.07,
        focus: 28,
        iris: 0.18,
        flare: 0.07,
        read: 1,
      };

const rail = (two, first, twoRows) => [
  twoRows
    ? {
        u: 0,
        eye: [0, 330, 520],
        pitch: -0.5,
        f: Math.min(3.55, ((pane.split ? 2.66 : 2.34) * pane.height) / pane.width),
        sy: pane.split ? 0.035 : two ? 0.1 : 0.225,
        focus: 480,
        iris: 1.2,
        glow: 2.3,
        flare: 0.05,
      }
    : { u: 0, eye: [2, 74, 560], f: 1.62, sx: 0.15, sy: 0.1, focus: 500, iris: 1, glow: 2.1, flare: 0.3 },
  {
    u: 0.45,
    eye: [2, two ? 120 : 44, 470],
    yaw: 0,
    pitch: two ? -0.3 : -0.12,
    f: 1.6,
    focus: 200,
    iris: 0.5,
    glow: 1.7,
    flare: 0.2,
  },
  { u: 0.75, eye: [2, 15, 372], yaw: 0.05, f: 1.4, focus: 80, iris: 0.3, flare: 0.1 },
  { u: 1, ...before(first, two) },
  { u: 1.4, eye: [-12, 26, 366], yaw: -0.1, pitch: 0.05, f: 1.3, focus: 80 },
  two
    ? {
        u: 2,
        eye: [ROOF_X + 7, ROOF.high + 11, ROOF_Z + 58],
        pitch: 0.04,
        f: 3.0,
        sy: pane.split ? 0.12 : 0.65,
        focus: 58,
        iris: 0.3,
        glow: 1.5,
        flare: 0.14,
        dawn: 1,
      }
    : {
        u: 2,
        eye: [ROOF_X + 3, ROOF.high + 9.5, ROOF_Z + 47],
        yaw: 0.075,
        pitch: 0.09,
        f: 1.3,
        sy: -0.02,
        focus: 46,
        iris: 0.3,
        glow: 1.5,
        flare: 0.14,
        dawn: 1,
      },
  { u: 2.3, eye: [-46, 62, 262], yaw: 0.2, pitch: -0.24, f: 1.3, focus: 160, dawn: 0.5 },
  { u: 2.5, eye: [0, 24, 130], pitch: -0.08, f: 1.2, focus: 120, glow: 1.4 },
  { u: 2.68, eye: [0, 11, 0], f: 1.15, focus: 90 },
  { u: 2.84, eye: [-7, 10.5, -44], yaw: 0.5, f: 1.2, focus: 60 },
  two
    ? {
        u: 3,
        eye: [WALL_X - 35, 13, WALL_Z + 49],
        yaw: 0.62,
        f: 3.7,
        sy: pane.split ? 0.07 : 0.49,
        focus: 60,
        iris: 0.24,
        flare: 0.1,
      }
    : {
        u: 3,
        eye: [WALL_X - 38, 11.5, WALL_Z + 38],
        yaw: 0.65,
        pitch: 0.02,
        f: 2.32, // so near that the smallest date on the tubes can be read
        focus: 50,
        iris: 0.24,
        flare: 0.1,
      },
  { u: 3.35, eye: [-3, 13, -128], yaw: 0.12, f: 1.2, focus: 90 },
  { u: 3.7, eye: [2, 11, -205], yaw: -0.18, f: 1.25, focus: 60 },
  two
    ? {
        u: 4,
        eye: [CORNER_X + 45, 10, CORNER_Z + 67],
        yaw: -0.49,
        // The sign and the elevated tram must both fit above the words.
        f: Math.min(3.6, ((pane.split ? 2.64 : 1.65) * pane.height) / pane.width),
        sy: pane.split ? 0.024 : 0.355,
        focus: 40,
        iris: 0.2,
        flare: 0.1,
      }
    : {
        u: 4,
        eye: [CORNER_X + 36, 8.4, CORNER_Z + 50],
        yaw: -0.58,
        pitch: 0.075,
        f: 1.36,
        focus: 29,
        iris: 0.2,
        flare: 0.1,
      },
  { u: 4.3, eye: [0, 13, -290], yaw: -0.05, f: 1.2, focus: 120 },
  { u: 4.55, eye: [0, 16, -430], yaw: 0, f: 1.5, focus: 300, glow: 2 },
  { u: 4.56, eye: [0, 16, -432], yaw: 0, f: 1.5, focus: 300, glow: 2 },
  { u: 5, eye: [0, 22, -470], yaw: 0, f: 1.6, focus: 300, glow: 2, out: 1 },
];

const lerp = (a, b, k) => a + (b - a) * k;
const between = (a, b, k) => ({
  ...Object.fromEntries(NUMBERS.map((n) => [n, lerp(a[n], b[n], k)])),
  eye: a.eye.map((v, i) => lerp(v, b.eye[i], k)),
});

export class Ride {
  constructor(stops, first, twoRows) {
    this.twoRows = twoRows;
    this.stops = stops; // the parts of the page, in order
    this.first = first; // the tower that is open on reaching the avenue
    this.u = 0;
    this.speed = 0; // stops a second
    this.off = null; // a flight away from the rail: { from, to, k, secs }
    this.away = 0; // how far it is from the rail, 0 to 1
    this.hush = 0; // how far the city has turned its lights down for a flight. Bright walls rushing by would flicker
    this.lift = 0; // how far a long text of this stop has been scrolled over the picture, in half windows
    this.shift = 0; // metres the studio has moved the camera down the avenue, from one app to the next
    this.measure(false);
  }
  measure(two) {
    this.keys = rail(two, this.first, this.twoRows).map((k) => ({ ...REST, ...k }));
    this.tops = this.stops.map((s) => s.offsetTop);
    // Reserve space for both plaques, even after fonts wrap the cue.
    // Their offsets within the first stop do not depend on scroll.
    if (this.twoRows && pane.width <= 760 && !pane.split) {
      const first = this.stops[0],
        cue = first.querySelector('.aside'),
        copy = first.querySelector('.words');
      const a = cue.offsetTop + cue.offsetHeight + 10,
        b = copy.offsetTop - 12;
      const sign = this.keys[0];
      sign.f = Math.min(sign.f, Math.max(1.25, (b - a) / (0.283 * pane.width)));
      sign.sy = 1 - (a + b) / pane.height;
    }
    this.spare = this.stops.map((s) => Math.max(0, s.offsetHeight - innerHeight));
  }
  // where the page has been scrolled to, as a number of stops. Around every stop the camera rests for a while
  wanted() {
    const y = scrollY;
    const last = this.tops.length - 1;
    const here = this.tops.findLastIndex((t) => y >= t - 1);
    this.lifted =
      pane.split || here < 0 ? 0 : (2 * clamp(y - this.tops[here], 0, this.spare[here])) / pane.height;
    for (let i = last; i >= 0; i--) {
      if (y < this.tops[i] && i) continue;
      if (i === last) return last;
      const from = this.tops[i] + this.spare[i];
      const k = clamp((y - from) / (this.tops[i + 1] - from), 0, 1);
      return i + smooth(0.25, 0.75, k);
    }
    return 0;
  }
  // one smooth curve through all keys
  at(u) {
    const K = this.keys;
    let i = K.findLastIndex((k) => k.u <= u);
    i = clamp(i, 0, K.length - 2);
    const [a, b] = [K[i], K[i + 1]];
    const h = b.u - a.u;
    const t = clamp((u - a.u) / h, 0, 1);
    // stops are places to rest, so the camera arrives there without speed
    const lean = (n, get) =>
      Number.isInteger(K[n].u) || !K[n - 1] || !K[n + 1]
        ? 0
        : (get(K[n + 1]) - get(K[n - 1])) / (K[n + 1].u - K[n - 1].u);
    const curve = (get) => {
      const [p, q, m, n] = [get(a), get(b), lean(i, get) * h, lean(i + 1, get) * h];
      const [t2, t3] = [t * t, t * t * t];
      return (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * m + (3 * t2 - 2 * t3) * q + (t3 - t2) * n;
    };
    const pose = { eye: [0, 1, 2].map((k) => curve((key) => key.eye[k])) };
    for (const n of NUMBERS)
      pose[n] = n === 'focus' ? Math.exp(curve((k) => Math.log(k.focus))) : curve((k) => k[n]);
    for (const n of ['read', 'dawn', 'out', 'iris', 'glow', 'flare']) pose[n] = Math.max(0, pose[n]);
    return pose;
  }
  // fly to a place that is not on the rail, or (with null) back
  go(to, secs = 1.5) {
    this.off = { from: this.pose, to, k: 0, secs };
  }
  tick(dt, u = this.wanted()) {
    const was = this.u;
    this.u += (u - this.u) * (1 - Math.exp(-dt * 5.5));
    if (Math.abs(u - this.u) < 0.0004) this.u = u;
    this.speed = dt > 0 ? (this.u - was) / dt : 0;
    this.hush += ((this.off && this.off.k < 0.74 ? 1 : 0) - this.hush) * (1 - Math.exp(-dt * 8));
    const rail_ = this.at(this.u);
    rail_.eye[2] += this.shift;
    this.lift += ((this.lifted ?? 0) - this.lift) * (1 - Math.exp(-dt * 9));
    rail_.sy += Math.min(this.lift, MOST); // what there is to see moves up with the page, clear of the words
    if (this.off) {
      const o = this.off;
      o.k = Math.min(1, o.k + dt / o.secs);
      const k = smooth(0, 1, smooth(0, 1, o.k) * 0.6 + o.k * 0.4);
      this.pose = between(o.from, o.to ?? rail_, k);
      const far = Math.hypot(...o.from.eye.map((v, i) => v - (o.to ?? rail_).eye[i]));
      this.pose.eye[1] += Math.sin(k * Math.PI) * Math.min(9, far * 0.09);
      // down the middle of the avenue: along the walls every tower would sweep across the whole picture
      this.pose.eye[0] *= 1 - 0.9 * smooth(0, 0.2, Math.min(k, 1 - k)) * Math.min(1, far / 70);
      this.pose.read =
        Math.max(0, 1 - 4 * Math.min(k, 1 - k)) * (k < 0.5 ? o.from.read : (o.to ?? rail_).read);
      this.away = o.to ? k : 1 - k;
      if (!o.to && o.k === 1) this.off = null;
    } else {
      this.pose = rail_;
      this.away = 0;
    }
    this.pose.glow *= 1 - 0.7 * this.hush;
    return this.pose;
  }
  // stand there at once
  jump(u) {
    this.u = u;
    this.off = null;
    this.hush = 0;
    this.speed = 0;
    this.pose = this.at(u);
  }
}

// what the shaders need to know about a camera, for a picture w by h. `shape`: draw for a picture of other proportions that has this one in its middle
export function frame(p, w, h, shape = 0) {
  const a = w / h;
  const [cy, sy, cp, sp] = [Math.cos(p.yaw), Math.sin(p.yaw), Math.cos(p.pitch), Math.sin(p.pitch)];
  let [fx, fy] = [p.f, p.f * a];
  if (shape) [fx, fy] = shape < a ? [p.f, p.f * shape] : [(p.f * a) / shape, p.f * a];
  // right, up, ahead
  const uAxes = new Float32Array([cy, 0, sy, -sy * sp, cp, cy * sp, sy * cp, sp, -cy * cp]);
  return {
    uEye: p.eye,
    uAxes,
    uLens: [fx, fy, (p.sx * fx) / p.f, (p.sy * fy) / (p.f * a)],
    uPix: 2 / (fy * h),
    uFocus: p.focus,
    uIris: p.iris,
    uRead: clamp(p.read, 0, 1),
    uGlow: p.glow,
    uDawn: p.dawn,
  };
}
