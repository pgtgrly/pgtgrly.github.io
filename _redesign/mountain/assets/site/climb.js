/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The way up. The height of the page is a place on it: at every stop the eye stands still for a while, and between two of them it climbs.
import { clamp, mix, smooth } from './gl.js';

export const STEP = 20; // from one stop to the next
const EYES = [
  [0, 2.2],
  [1, 3.4],
  [-0.8, 5.6],
  [0.6, 8],
  [-0.4, 10.4],
  [0, 13.6],
].map(([x, y], i) => [x, y, i * STEP]);
export const eyeAt = (stop) => EYES[Math.min(stop, EYES.length - 1)];
export const LENS = 1.3;
export const LINE = -0.0144; // how high on the screen the thread of light lies, first and last

// where the eye is between the stops too. `near`: [x, y] just over the crest of the first red hill, close enough to see how it is woven
const keys = (narrow, near) => [
  {
    u: 0,
    eye: EYES[0],
    lens: LENS,
    shift: narrow ? [0, 0.042] : [0, 0.03],
    focus: 10,
    aperture: 0.008,
  },
  {
    u: 0.24,
    eye: [near[0] - 0.05, near[1] - (narrow ? 0.07 : 0.02), 2.78],
    lens: 1.42,
    shift: [0, 0],
    focus: 0.8,
    aperture: 0.0075,
  },
  {
    u: 0.36,
    eye: [near[0] + 0.06, near[1] - (narrow ? 0.05 : 0.01), 2.93],
    lens: 1.45,
    shift: [0, 0.01],
    focus: 0.66,
    aperture: 0.0075,
  },
  { u: 0.62, eye: [0.8, 3.9, 12], lens: 1.25, shift: [0, -0.02], focus: 5, aperture: 0.008 },
  { u: 1, eye: EYES[1], lens: LENS, shift: [0, 0], focus: 5.8, aperture: 0.007 },
  { u: 2, eye: EYES[2], lens: LENS, shift: [0, 0], focus: 5, aperture: 0.007 },
  { u: 3, eye: EYES[3], lens: LENS, shift: [0, 0], focus: 5, aperture: 0.007 },
  { u: 4, eye: EYES[4], lens: LENS, shift: [0, 0], focus: 5, aperture: 0.006 },
  { u: 5, eye: EYES[5], lens: LENS, shift: narrow ? [0, 0.042] : [0, 0.02], focus: 10, aperture: 0.008 },
  { u: 6, eye: EYES[5], lens: LENS, shift: narrow ? [0, 0.042] : [0, 0.02], focus: 12, aperture: 0.005 },
];
export class Climb {
  layout(narrow, near) {
    this.keys = keys(narrow, near);
  }
  at(u) {
    const L = this.keys;
    let i = 0;
    while (i < L.length - 2 && u > L[i + 1].u) i++;
    const [a, b] = [L[i], L[i + 1]];
    const k = smooth(0, 1, clamp((u - a.u) / (b.u - a.u)));
    const two = (n) => a[n].map((v, j) => mix(v, b[n][j], k));
    const eye = two('eye');
    // it is a hill after all: up first, and then along
    if (a.u >= 1 && b.u <= 5) eye[1] += Math.sin(k * Math.PI) * 0.35;
    return {
      eye,
      shift: two('shift'),
      lens: mix(a.lens, b.lens, k),
      focus: Math.exp(mix(Math.log(a.focus), Math.log(b.focus), k)),
      aperture: mix(a.aperture, b.aperture, k),
    };
  }
}

// Reserve the tail of each stop for the flight. A tall block of copy gets extra space of
// its own at the beginning of the stop. A last short flight takes us from the crest into night.
const FLIGHT = 0.58;
const NIGHT = 0.82;
export class Stops {
  constructor(parts) {
    this.parts = parts;
  }
  measure() {
    const y = scrollY,
      h = document.documentElement.clientHeight || innerHeight;
    this.end = document.documentElement.scrollHeight - h;
    this.slides = this.parts.map((el) => {
      const copy = el.querySelector('.copy');
      return [el.getBoundingClientRect().top + y, Math.max(0, copy.offsetHeight - h)];
    });
    this.marks = this.slides.map(([top, long], i) => {
      const next = this.slides[i + 1];
      return [top, Math.max(top + long, next ? next[0] - FLIGHT * h : this.end - NIGHT * h)];
    });
    // Keep the links in exactly the same place right until the end of the page.
    this.marks.push([this.end, this.end]);
  }
  slide(u, y) {
    const i = clamp(Math.round(u), 0, this.slides.length - 1);
    const [top, long] = this.slides[i];
    const by = clamp(y - top, 0, long);
    this.parts[i].style.setProperty('--rise', -by + 'px');
    return by * smooth(0.4, 0.15, Math.abs(u - i));
  }
  at(y) {
    const m = this.marks;
    for (let i = 0; i < m.length - 1; i++) {
      const [from, to] = m[i];
      if (y <= to) return { u: i, along: clamp((y - from) / Math.max(1, to - from)) };
      if (y < m[i + 1][0]) return { u: i + smooth(to, m[i + 1][0], y), along: 1 };
    }
    return { u: m.length - 1, along: 1 };
  }
  y(u) {
    const i = clamp(Math.floor(u), 0, this.marks.length - 1);
    const k = u - i,
      m = this.marks;
    return k > 0 && m[i + 1] ? mix(m[i][1], m[i + 1][0], k) : m[i][0];
  }
  // Keep native Tab order. Place a long list so the focused link is in its visible portion.
  showing(el) {
    const i = this.parts.findIndex((p) => p.contains(el));
    if (i < 0) return null;
    const [top, long] = this.slides[i];
    const own = el.getBoundingClientRect();
    const box = this.parts[i].querySelector('.copy').getBoundingClientRect();
    return (
      top +
      clamp(
        own.top + own.height / 2 - box.top - (document.documentElement.clientHeight || innerHeight) / 2 - 20,
        0,
        long,
      )
    );
  }
}
