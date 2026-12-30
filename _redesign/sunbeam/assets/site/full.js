/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture at the full level: painted anew each time, flat, on three sheets that nobody sees: `c`, what is far; `s.near`,
// what is solid and stands in the way of light; and `s.fire`, small, what burns by itself. stage/lamp.js then lights them, the
// way that s.mood says and from where s.lamp, s.hearth and s.flash are. Where there is no 3D card all three are one sheet, and
// it is the page's own canvas.
//
//   const screen = await full(canvas, s, { places, ways });
//   screen.size()          the window has another size
//   screen.show(i, k)      place i, or the way from there to the next, so far along it
//   screen.gone            called when the card gives up
import { sceneRatio } from './surface.js';
import { GLOW, lamp } from './stage/lamp.js';
import { LIT } from './moods.js';

const MOST = (navigator.deviceMemory ?? 8) <= 4 ? 1.85e6 : 3.15e6; // more pixels than this cost time and show nothing

export async function full(canvas, s, { places, ways }) {
  const all = Object.values(places),
    sheet = (how) => document.createElement('canvas').getContext('2d', how);
  let light = null,
    c;
  s.light = false;
  s.fire = sheet({ alpha: false });
  try {
    light = /[?&]flat\b/.test(location.search) ? null : await lamp(canvas);
  } catch {
    light = null;
  }
  const own = {
    basic: !!light?.basic,
    lit: !!light,
    // Allow only one moving picture in flight. A slower lamp must
    // never leave canvas uploads blocking the next tap or scroll.
    pace: light?.pace,
    size() {
      // With software lighting only, pay for extra detail when the
      // picture is still. Coarse uploads keep moving scenes responsive.
      const moving = own.basic && !s.still,
        ratio = Math.min(moving ? 1.2 : 2, devicePixelRatio || 1),
        area = moving ? 450000 : own.basic ? 870000 : MOST;
      s.sharp = sceneRatio(s.W, s.H, ratio, 1, area, 4096);
      for (const q of new Set([canvas, c.canvas, s.near.canvas])) {
        const width = Math.round(s.W * s.sharp),
          height = Math.round(s.H * s.sharp);
        if (q.width !== width) q.width = width;
        if (q.height !== height) q.height = height;
      }
      s.fire.canvas.width = light ? Math.ceil(s.W / GLOW) : 1;
      s.fire.canvas.height = light ? Math.ceil(s.H / GLOW) : 1;
      light?.size(s.W, s.H);
    },
    show(i, k) {
      c.setTransform(s.sharp, 0, 0, s.sharp, 0, 0);
      if (light) s.near.setTransform(s.sharp, 0, 0, s.sharp, 0, 0);
      s.fire.setTransform(1 / GLOW, 0, 0, 1 / GLOW, 0, 0);
      s.fire.fillStyle = '#000000';
      s.fire.fillRect(0, 0, s.W, s.H);
      if (light) s.near.clearRect(0, 0, s.W, s.H);
      s.mood = LIT.plain;
      s.lamp = s.hearth = s.flash = s.rush = null;
      if (k <= 0.001) all[i].draw(c, s);
      else ways[i](c, s, k, places);
      light?.draw({ back: c.canvas, front: s.near.canvas, glow: s.fire.canvas }, s, s.mood);
    },
    putAway() {
      light?.putAway();
      for (const q of [canvas, c.canvas, s.near.canvas, s.fire.canvas]) q.width = q.height = 1;
    },
  };
  if (light) {
    c = sheet({ alpha: false });
    s.near = sheet();
    canvas.addEventListener('webglcontextlost', () => own.gone?.(), { once: true });
  } else {
    c = canvas.getContext('2d', { alpha: false });
    if (!c) return null; // it has had 3D on it: another one has to take its place
    s.near = c;
  }
  return own;
}
