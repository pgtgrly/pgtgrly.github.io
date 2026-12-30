/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One night on a lake. Paper lanterns wait on the water, rise, write a name, and go. The page follows them: up through the
// clouds, along with them under the stars, and back down to the lake in the morning.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { clip, ease } from './paintbox.js';
import { loaded } from './faces.js';
import { drive } from './drive.js';
import { camera } from './eye.js';
import { way } from './path.js';
import { hour, blend, way as sunWay } from './hours.js';
import { film } from './film.js';
import { heaven } from './heaven.js';
import { land } from './land.js';
import { tile } from './tile.js';
import { water } from './water.js';
import { lanterns } from './lantern.js';
import { clouds, cover, HILLS, MIST } from './clouds.js';
import { crowd, howMany } from './crowd.js';
import { letters } from './writing.js';
import { solids } from './solids.js';
import { boat } from './boat.js';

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
    clouds: (fine ? clouds : cover)(kit),
    heaven: heaven(kit, { fine }),
    land: land(kit, { fine }),
    water: water(kit, { fine }),
    lanterns: lanterns(kit, { fine, most: howMany(fine ? 'full' : 'light') }),
    solids: solids(kit, { fine }),
  };
  const ship = boat();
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
    // the boat lies over the first words
    eye.set(way(0, aspect).at, way(0, aspect).look, way(0, aspect).high, aspect);
    const f0 = s.frames[0].words;
    ship.lies(eye.water(0, Math.max(-0.62, 1 - ((f0.y - 40) / H) * 2)));
    // which ones write matters only for what they do before, so near ones come from near
    const xs = names.map((n) => n[0]),
      ys = names.map((n) => n[1]),
      mid = (a) => (Math.min(...a) + Math.max(...a)) / 2,
      half = (a) => (Math.max(...a) - Math.min(...a)) / 2;
    const [, ey, ez] = way(0, aspect).at;
    // the links at the top, as if they hung where the name does
    const m = document.querySelector('.menu').getBoundingClientRect(),
      per = metre(0, NAME);
    eye.set(way(0, aspect).at, way(0, aspect).look, way(0, aspect).high, aspect);
    const c = eye.place((m.left + m.width / 2) / W * 2 - 1, 1 - ((m.top + y0 + m.height / 2) / H) * 2, NAME);
    all.names(
      names,
      end,
      names.length ? [mid(xs), half(xs) + 3, mid(ys), half(ys) + 3, NAME, ez, ey] : null,
      [c[0], (m.width / 2) * per + 2.5, c[1], (m.height / 2) * per + 3],
    );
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
      since = globalThis.nightAt ?? (s.u > 0.02 || s.held ? 60 : since);
    },
    step(s, dt) {
      since += dt;
      dt1 = dt;
      all.step(dt);
      ship.step(dt);
      // at the end it can be night once more
      night.k = s.calm ? +night.on : clip(night.k + (night.on ? 0.36 : -0.5) * dt);
      parts.water.step(dt);
    },
    tap(s, x, y) {
      touch(s, (x / s.W) * 2 - 1, 1 - (y / s.H) * 2);
    },
    press(s, i) {
      if (i === 0) touch(s, 0.34, -0.12);
      else if (i === s.frames.length - 1) night.on = !night.on;
    },
    change() {},
    draw(s) {
      draw(s);
    },
  };

  // a finger is the wind, and where it meets the water one more goes up
  function touch(s, x, y) {
    aim(s);
    const d = eye.front.map((v, i) => v + eye.right[i] * x * eye.across + eye.up[i] * y * eye.high),
      l = Math.hypot(...d);
    all.push(eye.at, d.map((v) => v / l), [d[0] / l, 0.5, d[2] / l], 26);
    const p = eye.water(x, y),
      wet = p && p[3] < 170 && eye.at[1] < 150;
    if (wet) parts.water.drop(p[0], p[2], 1);
    ship.release(wet ? [p[0], 0, p[2]] : eye.place(x, y, 13), since, x);
  }
  const aim = ({ W, H, u }) => {
    const w = way(u, W / H);
    eye.set(w.at, w.look, w.high, W / H);
    return w;
  };
  const night = { on: false, k: 0 };

  function draw(s) {
    const { W, H, u } = s,
      high0 = canvas.height,
      aspect = W / H,
      t = since;
    const dark = u > 3.4 ? ease(night.k) : 0;
    const w = aim(s),
      light = blend(hour(u), hour(0.12), dark);
    // before the first flame the night is darker
    if (u < 1) light.bright *= 0.6 + 0.4 * ease((t - 0.9) / 1.8);
    all.again = (i, x, z) => (dark ? 1.5 * ease((night.k * 2.5 - 0.3 - Math.hypot(x - 10, z - 60) / 90) / 0.3) : 0);
    // the boat first: the others keep out of its way
    const hang = [];
    ship.set({ u, eye, t, put: (...l) => hang.push(l), calm: s.calm, lit: dark });
    all.fill({
      t,
      u,
      eye,
      dt: dt1,
      keep: s.calm,
      boat: ship.at,
      more: (put) => hang.forEach((l) => put(...l)),
    });
    parts.solids.begin(eye.at, high0 / (2 * eye.high));
    ship.draw(parts.solids, t);
    dt1 = 0;
    const n = all.sort(eye, parts.lanterns.data);
    const wide = canvas.width,
      high = canvas.height;
    ink(u < 0.9 ? 1 - ease((t - 3) / 1.1) : 0);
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
      lamp: ship.lamp,
      lake1: 0.3 * Math.max(dark, ease((t - 0.9) / 1.6) * (1 - ease((u - 0.2) / 0.3))),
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
        parts.solids.draw({ ...v, cut: 0 });
        over();
        parts.lanterns.draw(n, v);
      }
      kit.onto(f.main);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const v = from(eye, 1, dots);
      sky(v);
      parts.land.draw({ ...v, cut: -99 });
      if (lake) parts.water.draw({ ...v, lake: f.lake, size: [wide, high], calm: 1, dayl: light.day });
      parts.solids.draw({ ...v, cut: -99 }, lake);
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
        parts.solids.draw(m);
        over();
        parts.lanterns.draw(n, m);
        gl.disable(gl.DEPTH_TEST);
        parts.water.draw({ ...v, calm: 1, dayl: light.day });
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(true);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.disable(gl.BLEND);
      }
      parts.land.draw({ ...v, cut: 0 });
      parts.solids.draw(v, lake);
      over();
      if (u > 1.05 && u < 3.55) parts.clouds(v);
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
