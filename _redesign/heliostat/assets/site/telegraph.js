/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A heliograph, with a clockwork shutter that sends the two initials.
import { nameRows } from './words.js';
import { sin, cos, PI, TAU, min, clip, ease } from './paintbox.js';
import { mount, place, stay } from './rig.js';
import { bronze, steel, shadow, ceramic, sky, flare, beam, ember } from './valley.js';

const key =
  '.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..'.split(
    ' ',
  );
function encode() {
  let x = 0,
    time = 0;
  const row = [];
  for (const text of nameRows) {
    if (!text) continue;
    for (const mark of key[text.charCodeAt(0) - 65] || '') {
      const dash = mark === '-';
      const w = dash ? 59 : 21,
        duration = dash ? 0.57 : 0.2;
      row.push({ x: x + w / 2, w, start: time, end: time + duration });
      x += w + 22;
      time += duration + 0.26;
    }
    x += 47;
    time += 0.37;
  }
  for (const lamp of row) lamp.x -= (x - 69) * 0.5;
  return row;
}
function telegram(d, p, lamps, time, calm, on) {
  let light = 0;
  place(d.cube, p, shadow, 0, 0, 0, 613, 94, 65);
  place(d.bar, p, bronze, 0, 0, 28, 587, 82, 24);
  place(d.cube, p, 0x032040, 0, 0, 39, 561, 65, 22);
  for (const { w, x, start, end } of lamps) {
    const intensity = calm ? Number(on) : ease((time - start) * 11) * (1 - ease((time - end) * 12));
    const warm = calm ? on : time > start && time < 11;
    const colour = warm ? 0xffd97d : 0x82c8df;
    const cut = w > 24 ? d.cube : d.hub;
    place(cut, p, colour, x, 0, 52, w, 21, 11, 0, 0, 0, 2, 0.77 + 0.55 * intensity);
    if (intensity > 0) flare(d, p, x, 0, 63, 97, colour, intensity * 0.7, 0);
    light += intensity;
  }
  return clip(light);
}
function mast(d, p) {
  for (const side of [-1, 1]) {
    for (const z of [-71, 66]) {
      stay(d.hub, p, steel, side * 282, -624, z, side * 94, -177, z, 34, 4);
      stay(d.hub, p, shadow, side * 242, -586, z, -side * 114, -221, z, 13);
      place(d.bar, p, ceramic, side * 129, -237, z, 68, 58, 56, 0, 0, side * 0.38);
    }
    place(d.cube, p, ember, side * 318, -74, -21, 64, 311, 94);
    place(d.bar, p, bronze, side * 318, -114, 19, 31, 213, 8, 0, 0, 0, 4);
    place(d.bar, p, steel, side * 318, 108, -41, 8, 171, 8);
    place(d.bar, p, ceramic, side * 318, 112, -41, 88, 9, 8);
    place(d.ball, p, ember, side * 318, 190, -41, 25);
    flare(d, p, side * 318, 190, -27, 86, 0xff7123, 0.71);
  }
  place(d.hub, p, shadow, 0, -213, -52, 187, 187, 103, -PI / 2);
  place(d.hub, p, bronze, 0, -234, -52, 231, 231, 61, -PI / 2, 0, 0, 4);
  place(d.cube, p, steel, 0, -171, -38, 665, 74, 121);
}
function gimbal(d, p, t) {
  place(d.hub, p, steel, 0, 0, -19, 47, 47, 732, 0, PI / 2);
  for (const side of [-1, 1]) {
    const end = mount(p, 338 * side, 0, 0, 1, 0, PI * 0.43 * side);
    place(d.hub, end, ceramic, 0, 0, 0, 111, 111, 42);
    place(d.hub, end, steel, 0, 0, 24, 94, 94, 44);
    place(d.hub, end, bronze, 0, 0, 51, 75, 75, 25, 0, 0, 0, 4);
    place(d.hub, end, shadow, 0, 0, 66, 52, 52, 11);
    place(d.bar, end, ceramic, 0, 0, 76, 38, 9, 8, 0, 0, t * 0.39);
  }
}
function dial(d, p, t, pulse) {
  const base = mount(p, 0, 0, 15, 1, -0.16 - 0.07 * cos(t * 0.88), -0.26 + 0.16 * sin(t * 0.54));
  place(d.lens, base, shadow, 0, 0, 0, 575, 575, 86);
  place(d.dial, base, bronze, 0, 0, 36, 598, 598, 54, 0, 0, 0, 4);
  place(d.dial, base, ceramic, 0, 0, 61, 559, 559, 23);
  place(d.lens, base, sky, 0, 0, 54, 509, 509, 28, 0, 0, 0, 3);
  const ring = mount(base, 0, 0, 87, 1, 0, 0, t * 0.115);
  for (let i = 0; i < 32; i++) {
    const angle = (i * TAU) / 32;
    const arm = mount(ring, 0, 0, 0, 1, 0, 0, angle);
    if (i % 2 === 0) {
      const pitch = 0.29 + 0.09 * sin(angle * 3 + t) + pulse * 0.78;
      place(d.cube, arm, ceramic, 176, 0, 0, 157, 58, 29, pitch, 0.22, 0.22, 3);
      place(d.hub, arm, shadow, 267, 0, -13, 18, 18, 17);
      place(d.hub, arm, ceramic, 267, 0, -4, 8, 8, 8);
    }
    place(d.bar, arm, i % 4 ? bronze : ember, 291, 0, -3, i % 4 ? 16 : 46, 8, 14, 0, 0, 0, 2);
  }
  place(d.hub, base, steel, 0, 0, 97, 224, 224, 63);
  place(d.dial, base, bronze, 0, 0, 129, 232, 232, 38, 0, 0, 0, 4);
  place(d.ball, base, sky, 0, 0, 129, 182, 182, 141, 0, 0, 0, 3);
  place(d.lens, base, ceramic, 0, 0, 191, 82, 82, 21, 0, 0, 0, 2);
  const slant = 0.082 + 0.039 * cos(t * 0.73);
  const k = 0.45 + pulse;
  flare(d, base, 0, 0, 218, 363 + 246 * pulse, 0xffcd68, k, slant);
  if (pulse > 0.003) {
    beam(d, p, 0xffd598, -551, 3, 1470, 179, 284, 81, 0.71 * pulse);
    place(d.glow, base, 0xffc173, 0, 0, 274, 478, 478, 1, 0, 0, 0, 9, 0.41 * pulse);
  }
}
export function heliograph(d) {
  const lamps = encode();
  let next = 0;
  let from = -60,
    lit = false;
  function tap(s) {
    next = 0;
    from = s.t;
    lit = !lit;
  }
  function draw(s, f, y) {
    const h = s.narrow ? f.h : s.H;
    const k = min(f.w / 934, h / 1004);
    const base = mount(
      null,
      f.x - s.W / 2,
      s.H / 2 - y + 90 * k,
      0,
      k,
      0.076,
      0.235 + 0.043 * cos(s.t * 0.41),
    );
    const time = s.t - from;
    while (!s.calm && next < lamps.length && time >= lamps[next].start) {
      const pulse = lamps[next++];
      if (time < pulse.end && s.at(1) > 0.93)
        document.dispatchEvent(new CustomEvent('noise', { detail: pulse.w > 24 ? 'dash' : 'dot' }));
    }
    mast(d, base);
    gimbal(d, base, s.t);
    const pulse = telegram(d, mount(base, 0, -367, 96), lamps, time, s.calm, lit);
    dial(d, base, s.t, pulse);
    return s.calm ? -1 : time;
  }
  return { draw, tap };
}
