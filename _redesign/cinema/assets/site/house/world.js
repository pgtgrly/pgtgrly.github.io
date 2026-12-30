/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole house: what it is made of, who is in it, and the light of what is played. stage.js calls tick(dt) and show().
//
// There is one lamp, and it is a small picture (film.js). It is drawn first, sixteen times a second. Then the place that the
// visitor is in, lit by that picture: the house (stalls.js), and what is behind it.
import { card } from '../stage/card.js';
import { ahead } from '../stage/ahead.js';
import { level } from '../stage/levels.js';
import { caughtUp, sceneRatio } from '../surface.js';
import { solid } from './solid.js';
import { tiles } from './tiles.js';
import { film, lettering } from './film.js';
import { beam } from './beam.js';
import { puffs } from './puffs.js';
import { camera } from './eye.js';
import { stalls } from './stalls.js';
import { clamp } from './sums.js';

const DOTS = { full: 2600000, light: 430000, still: 520000 }, // of the canvas
  FILM = { full: 1024, light: 448, still: 512 }; // how wide the small picture is

export async function world(canvas, s) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: true,
    depth: true,
    powerPreference: level.now === 'full' ? 'high-performance' : 'low-power',
  });
  if (!gl) return null;
  const kit = card(gl),
    fine = false,
    weak = level.now !== 'full',
    next = ahead();
  const w = { s, gl, kit, fine, weak, S: solid(kit, { fine, weak }) };
  let house, name;
  w.P = puffs(kit, weak ? 80 : 150, fine);
  const root = document.documentElement;

  const own = {
    gl,
    busy: false,
    size() {
      s.sharp = sceneRatio(s.W, s.H, devicePixelRatio || 1, 1, DOTS[level.now], 4096);
      canvas.width = Math.round(s.W * s.sharp);
      canvas.height = Math.round(s.H * s.sharp);
    },
    sized() {
      for (const stop of s.stops) {
        const el = stop.el.querySelector('.words'),
          a = el.getBoundingClientRect(),
          b = stop.el.getBoundingClientRect();
        stop.box = [a.left, a.top - b.top, a.width, a.height];
      }
    },
    async ready(u, all) {
      next.go(u);
      if (all) next.now();
      else await next.hurry();
      await caughtUp(gl);
    },
    async all() {},
    before() {
      if (!s.still && scrollY < 20) house.again();
    },
    again: () => house.again(),
    settle: () => house.settle(clamp(s.u)),
    tick(dt) {
      house.tick(dt, clamp(s.u));
      w.cam = eye();
    },
    show() {
      const cam = (w.cam = eye());
      house.play(name, s.still);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.clearColor(0.012, 0.006, 0.014, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      house.draw(cam);
      house.after(cam);
      gl.disable(gl.BLEND);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const stop = s.stops[0],
        top = stop.from + stop.box[1] - s.y;
      if (top < s.H && top + stop.box[3] > 0) house.paper(cam, [stop.box[0], top, stop.box[2], stop.box[3]]);
    },
    tap() {},
    press() {},
    change() {},
    tapped() {},
    leave() {
      if (gl.isContextLost()) return;
      house?.leave?.();
      w.P.putAway();
      w.beam?.putAway();
      w.film?.putAway();
      w.S.putAway();
      kit.putAway();
    },
  };
  function eye() {
    const q = house.view(clamp(s.u));
    return Object.assign(camera({ ...q, W: s.W, H: s.H }), { f: q.f });
  }

  house = stalls(w);
  w.beam = beam(kit, house.r, fine);
  w.film = film(kit, house.r, FILM[level.now]);
  const steps = async (work) => {
    let q;
    do {
      q = work.next();
      await new Promise((go) => setTimeout(go));
    } while (!q.done);
    return q.value;
  };
  w.tiles = await steps(tiles(kit));
  name = await steps(lettering(kit));
  await steps(house.build());
  await kit.ready();
  root.classList.remove('waiting');
  return own;
}
