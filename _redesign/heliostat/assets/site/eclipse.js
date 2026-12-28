/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// At the last ridge an equatorial telescope turns on two trunnions.
// The brighter ring is part of the sky, so the observatory can silhouette it.
import { PI, TAU, sin, cos, min, ease, mix } from './paintbox.js';
import { mount, place, stay } from './rig.js';
import { bronze, shadow, steel, ceramic, ember, sky, flare } from './valley.js';

function dome(d, p, t) {
  place(d.hub, p, steel, 0, 62, 0, 219, 219, 128, -PI * 0.5);
  place(d.hub, p, shadow, 0, 81, 0, 226, 226, 45, -PI * 0.5);
  for (let i = 0; i < 14; i++) {
    const yaw = (i * TAU) / 14;
    place(d.cube, p, 0xffc978, 114 * sin(yaw), 81, 114 * cos(yaw), 24, 23, 6, 0, yaw, 0, 2);
  }
  place(d.ball, p, ceramic, 0, 137, 0, 218, 206, 218);
  place(d.hub, p, bronze, 0, 129, 0, 231, 231, 31, -PI * 0.5, 0, 0, 4);
  const top = mount(p, 0, 137, 0, 1, 0, -0.36 + 0.15 * sin(t * 0.46), -0.21);
  place(d.ball, top, steel, 0, 0, 0, 78, 218, 223);
  place(d.hub, top, shadow, 0, 102, 0, 55, 55, 114, -PI * 0.5);
  place(d.hub, top, ceramic, 0, 158, 0, 65, 65, 37, -PI * 0.5);
  place(d.hub, top, teal, 0, 178, 0, 42, 42, 28, -PI * 0.5);
  flare(d, top, 0, 190, 14, 93, sky, 0.38);
}
const teal = 0x0b6a84;
function ridge(d, p, t) {
  place(d.bar, p, shadow, 0, -93, 0, 990, 179, 81);
  place(d.bar, p, steel, 0, -12, 0, 994, 21, 107);
  place(d.bar, p, bronze, 0, -24, 57, 993, 9, 14, 0, 0, 0, 4);
  for (let i = -9; i <= 9; i++) {
    place(d.bar, p, i % 3 === 0 ? 0xffa74b : sky, i * 50, -58, 46, 32, 14, 9, 0, 0, 0, 2);
    place(d.bar, p, shadow, i * 52, 22, -36, 7, 56, 7);
  }
  place(d.bar, p, shadow, 0, 50, -36, 941, 5, 8);
  for (const side of [-1, 1]) {
    place(d.bar, p, steel, side * 425, 114, -46, 7, 239, 6);
    place(d.ball, p, ember, side * 425, 235, -46, 23, 23, 23, 0, 0, 0, 2);
    flare(d, p, side * 425, 238, -32, 95, 0xff6531, 0.85);
  }
  dome(d, mount(p, 244, 15, -62, 0.875), t);
  dome(d, mount(p, 43, 8, -85, 0.53), t);
}
function telescope(d, p, t, cover) {
  const stand = mount(p, -166, 0, 64);
  for (const x of [-114, 114]) stay(d.hub, stand, bronze, x, 0, 0, 0, 165, 0, 20, 4);
  place(d.hub, stand, steel, 0, 67, 0, 106, 106, 146, -PI * 0.5);
  place(d.hub, stand, ceramic, 0, 120, 0, 126, 126, 31, -PI * 0.5);
  place(d.hub, stand, bronze, 0, 146, 0, 94, 94, 33, -PI * 0.5);
  const q = mount(stand, 0, 213, 0, 1, 0, -0.31, 0.71 + cover * 0.18 + 0.041 * cos(t * 0.56));
  place(d.hub, q, shadow, 0, 0, 0, 145, 145, 191);
  const glass = mount(q, 9, 0, 0, 1, 0, PI * 0.5);
  place(d.hub, glass, ceramic, 0, 0, 43, 126, 126, 344);
  for (let j = 0; j < 4; j++) place(d.hub, glass, j % 2 ? shadow : bronze, 0, 0, -104 + j * 94, 139, 139, 21);
  place(d.hub, glass, steel, 0, 0, 179, 168, 168, 111);
  place(d.hub, glass, bronze, 0, 0, 232, 177, 177, 21, 0, 0, 0, 4);
  place(d.hub, glass, 0x3fc2da, 0, 0, 246, 144, 144, 21, 0, 0, 0, 3);
  place(d.hub, glass, shadow, 0, 0, -157, 82, 82, 77);
  place(d.hub, glass, bronze, 0, 0, -214, 46, 46, 66);
  place(d.hub, glass, shadow, 0, 0, -241, 67, 67, 31);
  place(d.hub, glass, sky, 0, 0, -260, 42, 42, 11, 0, 0, 0, 2);
  place(d.hub, q, bronze, 0, 0, 94, 148, 148, 44, 0, 0, 0, 4);
  place(d.hub, q, shadow, 0, 0, 123, 122, 122, 25);
  place(d.hub, q, ember, 0, 0, 141, 81, 81, 21);
  place(d.hub, q, bronze, 0, 0, 152, 44, 44, 24, 0, 0, 0, 4);
  flare(d, glass, 0, -58, 254, 177, sky, 0.61 + cover * 0.35);
}
export function observatory(d) {
  let to = 0,
    from = 0,
    when = -9;
  const coverage = (s) => (s.calm ? to : mix(from, to, ease((s.t - when) / 2.37)));
  const scale = (s, f) => min(f.w / 1046, (s.narrow ? f.h : s.H) / 945);
  function tap(s) {
    from = coverage(s);
    to = 1 - to;
    when = s.t;
  }
  function sky(s, v) {
    if (s.u <= 3) return;
    const f = s.frame(4),
      k = scale(s, f),
      w = s.at(4);
    const y = s.narrow ? s.H * 0.5 - f.top - f.y + s.scroll : 0;
    v.x = mix(v.x, f.x - s.W * 0.5 + 125 * k, w);
    v.y = mix(v.y, y + 183 * k, w);
    v.radius = mix(v.radius, 163 * k, w);
    v.eclipse = coverage(s);
  }
  function draw(s, f, y) {
    const k = scale(s, f);
    const root = mount(null, f.x - s.W / 2, s.H / 2 - y - k * 344, 0, k, 0.055, -0.089);
    ridge(d, root, s.t);
    telescope(d, root, s.t, coverage(s));
  }
  return { sky, draw, tap };
}
