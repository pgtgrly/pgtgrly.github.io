/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One night on a lake. Paper lanterns wait on the water, rise, write a name, and go. The page follows them: up through the
// clouds, along with them under the stars, and back down to the lake in the morning.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { ease } from './paintbox.js';
import { loaded } from './faces.js';
import { drive } from './drive.js';
import { camera } from './eye.js';
import { way } from './path.js';
import { hour, way as sunWay } from './hours.js';
import { film } from './film.js';
import { heaven } from './heaven.js';
import { land } from './land.js';
import { tile } from './tile.js';
import { water } from './water.js';
import { lanterns } from './lantern.js';
import { clouds, HILLS, MIST } from './clouds.js';
import { crowd, howMany } from './crowd.js';
import { letters } from './writing.js';

const canvas = document.querySelector('.world'),
  NAME = 100, // metres to the name
  PAPER = 7; // metres to the lanterns that carry words

if (await surface(canvas, { colour: null, depth: true })) await start();

async function start() {
  const gl = canvas.getContext('webgl2');
  const deepFilm = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');
  if (!deepFilm && level.now === 'full') level.down('light');
  const fine = level.now === 'full' && !!deepFilm;
  const kit = card(gl),
    jobs = ahead();
  const eye = camera(),
    under = camera();
  const parts = {
    tile: tile(kit),
    film: fine ? film(kit) : null,
    clouds: fine ? clouds(kit) : null,
    heaven: heaven(kit, { fine }),
    land: land(kit, { fine }),
    water: water(kit, { fine }),
    lanterns: lanterns(kit, { fine, most: howMany(fine ? 'full' : 'light') }),
  };
  const all = crowd(fine ? 'full' : 'light');
  await Promise.all([kit.ready(), loaded]);
  parts.tile.make();
  jobs.add(() => parts.land.make(sunWay), { at: 0 });
  await jobs.hurry((j) => j.at === 0);

  const h1 = document.querySelector('h1 span'),
    again = document.querySelector('[data-again]'),
    papers = [...document.querySelectorAll('[data-paper]')].map((e) => ({ e }));
  let since = 0, // seconds since the first flame
    dt1 = 0;

  function measure(s) {
    // the letters over the water, and the letters on it
    const { W, H } = s,
      aspect = W / H;
    const put = (list, u, place) => {
      const w = way(u, aspect);
      eye.set(w.at, w.look, w.high, aspect);
      return list.map(([x, y]) => place((x / W) * 2 - 1, 1 - (y / H) * 2)).filter(Boolean);
    };
    const size = parseFloat(getComputedStyle(h1).fontSize),
      y0 = scrollY;
    const metre = (u, away) => (2 * way(u, aspect).high * away) / H;
    const gap = Math.max(4.6, size * 0.058);
    const first = letters(h1, { gap: gap * 0.92, rows: 1 }).map(([x, y]) => [x, y + y0]);
    const sz = gap * 2.1 * metre(0, NAME);
    const names = put(first, 0, (x, y) => {
      const p = eye.place(x, y, NAME);
      return [p[0], p[1] - sz / 2, p[2], sz];
    });
    let end = [];
    if (again) {
      const f = s.frames.at(-1),
        gap2 = Math.max(5, parseFloat(getComputedStyle(again).fontSize) * 0.062);
      const last = letters(again, { gap: gap2, rows: 2 }).map(([x, y]) => [x, y + y0 - f.top]);
      end = put(last, s.frames.length - 1, (x, y) => {
        const p = eye.water(x, y);
        return p && [p[0], 0, p[2], gap2 * 2 * metre(4, p[3])];
      });
    }
    // which ones write matters only for what they do before, so near ones come from near
    const xs = names.map((n) => n[0]),
      ys = names.map((n) => n[1]),
      mid = (a) => (Math.min(...a) + Math.max(...a)) / 2,
      half = (a) => (Math.max(...a) - Math.min(...a)) / 2;
    const [, ey, ez] = way(0, aspect).at;
    all.names(names, end, names.length ? [mid(xs), half(xs) + 3, mid(ys), half(ys) + 3, NAME, ez, ey] : null);
    for (const p of papers) {
      const r = p.e.getBoundingClientRect();
      Object.assign(p, { x: r.left + r.width / 2, y: r.top + y0 + r.height / 2, w: r.width, h: r.height });
    }
  }

  const plan = {
    *size(s) {
      parts.film?.size(canvas.width, canvas.height);
      yield;
      measure(s);
    },
    warm() {},
    level() {},
    jump(s) {
      since = s.u > 0.02 || s.held ? 60 : since;
    },
    step(s, dt) {
      since += dt;
      dt1 = dt;
      all.step(dt);
      parts.water.step(dt);
    },
    tap() {},
    press() {},
    change() {},
    draw(s) {
      draw(s);
    },
  };

  function draw(s) {
    const { W, H, u } = s,
      aspect = W / H,
      t = globalThis.nightAt ?? since;
    const w = way(u, aspect),
      light = hour(u);
    eye.set(w.at, w.look, w.high, aspect);
    all.fill({ t, u, eye, dt: dt1, keep: s.calm });
    dt1 = 0;
    const n = all.sort(eye, parts.lanterns.data);
    const wide = canvas.width,
      high = canvas.height;
    ink(u < 0.9 ? 1 - ease((t - 2.5) / 0.9) : 0);
    const lit = ease((t - 0.3) / 1.6) * (1 - light.day);
    const base = {
      ...light,
      time: s.t,
      tile: parts.tile.t,
      over: 1,
      hour: u,
      warm: u < 1.3 ? ease((u - 1) / 0.3) : 1,
      near1: ease((u - 0.6) / 0.4) * (1 - ease((u - 1.7) / 0.4)),
      slab: u > 3.5 ? MIST : HILLS,
      crowd: [0, 26, -70, 0.5 * lit * (u < 1.6 ? 1 : 0)],
    };
    const from = (e, over, dots, bright = light.bright) => ({
      ...base,
      rows: e.rows,
      eye: e.at,
      front: e.front,
      right: e.right.map((v) => v * e.across),
      up: e.up.map((v) => v * e.high),
      over,
      dots,
      bright,
    });
    const dots = high / (2 * eye.high),
      lake = eye.at[1] < 150;
    const sky = (v) => {
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      parts.heaven(v);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
    };
    const over = () => {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
    };
    under.set([w.at[0], -w.at[1], w.at[2]], [w.look[0], -w.look[1], w.look[2]], w.high, aspect);
    if (parts.film) {
      const f = parts.film;
      if (lake) {
        kit.onto(f.lake);
        gl.depthMask(true);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        const v = from(under, 1, dots / 2);
        sky(v);
        parts.land.draw({ ...v, cut: 0 });
        over();
        parts.lanterns.draw(n, v);
      }
      kit.onto(f.main);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const v = from(eye, 1, dots);
      sky(v);
      parts.land.draw({ ...v, cut: -99 });
      if (lake) parts.water.draw({ ...v, lake: f.lake, size: [wide, high], calm: 1, dayl: light.day * 0.4 });
      if (u > 0.72) parts.clouds(f, v);
      over();
      parts.lanterns.draw(n, v, lake);
      paper(s, v);
      gl.depthMask(true);
      f.show(0.05, s.t);
    } else {
      kit.onto(null);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const v = from(eye, 1, dots);
      sky(v);
      if (lake) {
        const m = from(under, -1, dots);
        parts.land.draw({ ...m, cut: 0 });
        over();
        parts.lanterns.draw(n, m);
        gl.disable(gl.DEPTH_TEST);
        parts.water.draw({ ...v, calm: 1, dayl: light.day * 0.4 });
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(true);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.disable(gl.BLEND);
      }
      parts.land.draw({ ...v, cut: 0 });
      over();
      parts.lanterns.draw(n, v, lake);
      paper(s, v);
      gl.depthMask(true);
    }
  }
  // the ink of the heading, while the lanterns are still on their way
  function ink(k) {
    const now = (Math.round(k * 20) / 20).toFixed(2);
    if (h1.dataset.ink === now) return;
    h1.dataset.ink = now;
    h1.parentElement.style.setProperty('--ink-left', now);
  }
  function paper(s, v) {
    const m = (2 * eye.high * PAPER) / s.H;
    for (const p of papers) {
      const y = p.y - scrollY,
        k = p.w * m,
        size = k / 0.86;
      if (y - p.h / 2 > s.H * 1.3 || y + p.h / 2 < -s.H * 0.4) continue;
      const tall = (p.h * m) / size;
      const at = eye.place((p.x / s.W) * 2 - 1, 1 - ((y + p.h / 2) / s.H) * 2, PAPER);
      gl.disable(gl.DEPTH_TEST);
      parts.lanterns.paper([...at, size, 1, 0, 0, 0.37], tall, { ...v, even: 1, play: 0, stage: [0, 0, 1, 1] });
      gl.enable(gl.DEPTH_TEST);
    }
  }

  await drive(gl, canvas, plan);
}
