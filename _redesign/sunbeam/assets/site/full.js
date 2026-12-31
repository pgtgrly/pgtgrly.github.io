/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The picture at the full level: painted anew each time, flat, on three sheets that nobody sees: `c`, what is far; `s.near`,
// what is solid and stands in the way of light; and `s.fire`, small, what burns by itself. stage/lamp.js then lights them, the
// way that s.mood says and from where s.lamp, s.hearth and s.flash are. Where there is no 3D card all three are one sheet, and
// it is the page's own canvas.
//
//   const screen = await full(canvas, s, { places, ways });
//   screen.size()          the window has another size
//   screen.show(i, k)      place i, or the way from there to the next, so far along it
//   screen.warm()          paints what comes later once, while the loader is up and has time for it
//   screen.gone            called when the card gives up
import { sceneRatio } from './surface.js';
import { GLOW, lamp } from './stage/lamp.js';
import { LIT } from './moods.js';
import { forget } from './finish.js';
import { marks } from './light.js';

const MOST = (navigator.deviceMemory ?? 8) <= 4 ? 1.85e6 : 3.15e6; // more pixels than this cost time and show nothing
const STEP = 1 / 8; // of the way from one place to the next: something new comes into the picture about that often

export async function full(canvas, s, { places, ways }) {
  const all = Object.values(places),
    sheet = (how) => document.createElement('canvas').getContext('2d', how);
  const fire = sheet({ alpha: false });
  let light = null,
    c,
    near;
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
    // it takes over here and not before: until then another one may still be drawing with sheets of its own
    size() {
      Object.assign(s, { light: false, near, fire });
      // With software lighting only, pay for extra detail when the
      // picture is still. Coarse uploads keep moving scenes responsive.
      const moving = own.basic && !s.still,
        ratio = Math.min(moving ? 1.2 : 2, devicePixelRatio || 1),
        area = moving ? 450000 : own.basic ? 870000 : MOST;
      s.sharp = sceneRatio(s.W, s.H, ratio, 1, area, 4096);
      for (const q of new Set([canvas, c.canvas, near.canvas])) {
        const width = Math.round(s.W * s.sharp),
          height = Math.round(s.H * s.sharp);
        if (q.width !== width) q.width = width;
        if (q.height !== height) q.height = height;
      }
      fire.canvas.width = light ? Math.ceil(s.W / GLOW) : 1;
      fire.canvas.height = light ? Math.ceil(s.H / GLOW) : 1;
      light?.size(s.W, s.H);
    },
    // stars, clouds, leaves and gears are painted once and kept: here, so that nobody has to wait for them on the way down
    async warm() {
      const end = all.length - 1;
      for (let u = 0; u <= end && window.loading?.spare(); u += STEP) {
        own.paint(Math.floor(u), u % 1);
        await new Promise((go) => setTimeout(go));
      }
    },
    show(i, k) {
      own.paint(i, k);
      light?.draw({ back: c.canvas, front: near.canvas, glow: fire.canvas }, s, s.mood);
    },
    paint(i, k) {
      c.setTransform(s.sharp, 0, 0, s.sharp, 0, 0);
      if (light) near.setTransform(s.sharp, 0, 0, s.sharp, 0, 0);
      fire.setTransform(1 / GLOW, 0, 0, 1 / GLOW, 0, 0);
      fire.fillStyle = '#000000';
      fire.fillRect(0, 0, s.W, s.H);
      if (light) near.clearRect(0, 0, s.W, s.H);
      s.mood = LIT.plain;
      s.lamp = s.hearth = s.flash = s.rush = null;
      if (k <= 0.001) all[i].draw(c, s);
      else ways[i](c, s, k, places);
      marks(near, s, i, all[i] === places.space ? 0 : all[i].lift, k);
    },
    putAway() {
      light?.putAway();
      forget();
      for (const q of [canvas, c.canvas, near.canvas, fire.canvas]) q.width = q.height = 1;
    },
  };
  if (light) {
    c = sheet({ alpha: false });
    near = sheet();
    canvas.addEventListener('webglcontextlost', () => own.gone?.(), { once: true });
  } else {
    c = canvas.getContext('2d', { alpha: false });
    if (!c) return null; // it has had 3D on it: another one has to take its place
    near = c;
  }
  return own;
}
