/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A plate with a name on it slips off a bench and breaks in front of your eyes. The page goes through its pieces and into the
// crack, gold mends it, and when the lamp goes out the cracks are the name.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { clip, ease, random } from './paintbox.js';
import { list, nameRows } from './words.js';
import { loaded } from './faces.js';
import { drive } from './drive.js';
import { axis, camera, times } from './eye.js';
import { way, during } from './path.js';
import { hour } from './hours.js';
import { film } from './film.js';
import { tile } from './tile.js';
import { room } from './room.js';
import { plate, TILT } from './plate.js';
import { pieces, star, within, lying, FLAT, HIT, SLIP, BENCH } from './pieces.js';
import { porcelain } from './porcelain.js';
import { gold } from './gold.js';
import { gorge } from './gorge.js';
import { figures } from './figures.js';
import { acting } from './acting.js';
import { slabs } from './slab.js';
import { playing } from './playing.js';
import { dust } from './dust.js';
import { middle, rim } from './painting.js';

const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));
const canvas = document.querySelector('.world');
// how much is made, from 0 to 1: the page paints a plate that far while it waits, see _includes/loader.html
const sofar = (k) => window.loading?.to(k);

// lets the page answer before the next piece of work
const breath = () => new Promise((go) => setTimeout(go));
async function slowly(steps) {
  for (let from = performance.now(); ;) {
    const { done, value } = steps.next();
    if (done) return value;
    if (performance.now() - from < 8) continue;
    await breath();
    from = performance.now();
  }
}

if (await surface(canvas, { colour: null, depth: true })) await start();
else document.documentElement.classList.remove('js');

async function start() {
  const gl = canvas.getContext('webgl2');
  const deepFilm =
    gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');
  if (!deepFilm && level.now === 'full') level.down('light');
  const fine = level.now === 'full' && !!deepFilm;
  const kit = card(gl),
    jobs = ahead();
  const eye = camera(),
    under = camera(),
    lampEye = camera();
  const rows = nameRows.filter(Boolean),
    made = await slowly(plate(rows, { chips: fine ? 300 : 90 }));
  sofar(0.15);
  const parts = {};
  for (const [name, make] of Object.entries({
    tile: () => tile(kit, { fine }),
    film: () => (fine ? film(kit) : null),
    room: () => room(kit, { fine }),
    clay: () => porcelain(kit, { fine, clay: made.clay, most: made.pieces.length }),
    gold: () => gold(kit, { fine, band: made.gold }),
    gorge: () => gorge(kit, { fine, fault: made.fault }),
    cast: () => figures(kit, { fine }),
    slabs: () => slabs(kit, { fine }),
    dust: () => dust(kit, { fine, most: fine ? 1400 : 220 }),
  })) {
    parts[name] = make();
    await breath();
  }
  const all = pieces(made.pieces, parts.clay.data),
    act = acting(parts.cast),
    show = playing(kit, { level: fine ? 'full' : 'light', said: (what, name) => noise(`${name}-${what}`) }),
    dice = random(77);
  sofar(0.35);
  await Promise.all([kit.ready(), loaded]);
  sofar(0.7);
  await breath();
  parts.tile.make();
  await breath();
  parts.room.make(parts.tile.t);
  await breath();

  // the painting goes up once
  const sheet = (e, round) => {
    const t = kit.texture(round);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, e);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      fine ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_NEAREST,
    );
    e.width = e.height = 0;
    return t;
  };
  let paint, band;
  jobs.add(
    function* () {
      paint = sheet(yield* middle(rows, made.lines, fine ? 2048 : 1024), false);
      band = sheet(yield* rim(fine ? 4096 : 2048, fine ? 512 : 256), true);
    },
    { at: 0 },
  );
  await jobs.hurry((j) => j.at === 0);
  sofar(0.9);

  const cards = [...document.querySelectorAll('[data-shard]')].map((e, i) => ({
    e,
    which: i + 1,
    stage: e.querySelector('[data-show]'),
  }));
  let since = 0, // seconds since the plate was first seen
    splash = [0, 0, 99, 0],
    fast = 1,
    again = false, // the plate is on the bench once more as soon as the page is at the top
    s0 = null;

  const plan = {
    *size(s) {
      s0 = s;
      parts.film?.size(canvas.width, canvas.height);
      yield;
      for (const c of cards) {
        const r = c.e.getBoundingClientRect();
        Object.assign(c, { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2 });
        c.piece = parts.slabs.make(r.width, r.height, c.which, c.piece);
        if (!c.stage) continue;
        const q = c.stage.getBoundingClientRect();
        c.show = { x: q.left + q.width / 2, y: q.top + scrollY + q.height / 2, w: q.width, h: q.height };
        show.fit(q.width, q.height);
      }
    },
    // every kind of picture once, one dot large: a card builds what it needs on the first use, and that is better done now
    async warm() {
      sofar(1);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, 1, 1);
      for (const u of [2, 3, 4]) draw({ ...s0, u, gone: true });
      // and every toy, last the one that is seen first, so that its letters are there
      for (const app of [...list.filter((a) => a !== s0.app), s0.app]) {
        show.change(app);
        show.step(0.02, 0, 0);
        draw({ ...s0, u: 1, gone: true });
        await breath();
      }
      show.change(null);
      gl.disable(gl.SCISSOR_TEST);
    },
    level() {
      parts.film?.size(canvas.width, canvas.height);
    },
    jump(s) {
      since = s.from ?? (s.u > 0.02 || s.held || s.calm ? 9 : since);
    },
    step(s, dt) {
      if (again && s.u < 0.02) [since, fast, again] = [0, 1, false];
      // whoever scrolls at once doesn't wait for the plate: it is on the floor before they are past it
      if (s.u > 0.02 && since < HIT + 0.6) fast = 3;
      const before = since;
      // it waits on the bench until somebody can see it
      if (!window.loading?.on) since += dt * (since < HIT + 0.6 ? fast : 1);
      if (before < SLIP && since >= SLIP) noise('slip');
      if (before < HIT && since >= HIT) noise('smash');
      splash[2] += dt;
      all.step(dt);
      const on = played(s);
      if (!on) return;
      if (show.now !== (s.app?.slug ?? '')) {
        show.now = s.app?.slug ?? '';
        show.change(s.app);
        if (s.calm || s.held) show.settle();
      }
      if (!s.calm) show.step(dt, on.k, s.speed);
    },
    tap(s, x, y) {
      const on = played(s);
      if (on) {
        const a = (x - on.c.show.x) / on.c.show.w + 0.5,
          b = (y - on.y) / on.c.show.h + 0.5;
        if (a > 0 && a < 1 && b > 0 && b < 1) return show.tap(a, b);
      }
      touch(s, x, y);
    },
    press(s, i) {
      // the button does what a finger would do in the middle of the picture
      touch(s, s.W * (0.3 + 0.4 * dice()), s.H * (i ? 0.26 : 0.4) * (0.8 + 0.4 * dice()));
    },
    change() {
      noise('app');
    },
    draw,
  };

  // the piece with the apps, while it is in the window: how far it has come through it, from 0 to 1
  function played(s) {
    const c = cards.find((q) => q.show);
    if (!c) return null;
    const y = c.show.y - scrollY;
    return y < -c.show.h || y > s.H + c.show.h * 0.5 ? null : { c, y, k: clip(1 - y / s.H) };
  }
  // A finger cracks what it touches. The gold comes after it, and it is still there at the end
  function touch(s, x, y) {
    const c = cards.find(
      ({ x: a, y: b, piece: { w, h } }) => Math.abs(x - a) < w / 2 && Math.abs(y + scrollY - b) < h / 2,
    );
    if (c) {
      parts.slabs.hit(c.piece, x - c.x, c.y - scrollY - y, s.t);
      noise('ping');
      return mark(s, (x / s.W) * 1.3 - 0.65, 0.5 - y / s.H);
    }
    const { eye: e } = look(s),
      way1 = e.ray((x / s.W) * 2 - 1, 1 - (y / s.H) * 2);
    if (s.u > 1.45 && s.u < 2.9 && e.at[1] < 40) {
      // on the gold, or on the wall over it
      const t = (24 + hour(s.u).level - e.at[1]) / way1[1];
      splash =
        t > 0 && t < 90
          ? [e.at[0] + way1[0] * t, e.at[2] + way1[2] * t, 0, 1]
          : [e.at[0] + way1[0] * 9, e.at[2] + way1[2] * 9, 0, 1];
      noise('drop');
      return mark(s, (x / s.W) * 1.3 - 0.65, 0.5 - y / s.H);
    }
    const met = all.meet(e.at, way1);
    if (!met) return noise('air');
    crack(met.id, met.at, s.t, s.u > 2.9);
    all.hit(met.id, way1);
    noise('ping');
  }
  // `on`: from piece to piece, as in a plate that is whole
  function crack(id, at, now, on) {
    parts.gold.crack({ id, at, lines: on ? all.rays(at) : star(all.all[id].ring, at, dice) }, now);
  }
  // what is touched elsewhere is marked on the plate too, at the same place as in the window
  function mark(s, x, y) {
    const at = [x * 90, y * 90],
      c = Math.cos(TILT),
      d = Math.sin(TILT),
      p = [at[0] * c - at[1] * d, at[0] * d + at[1] * c];
    const id = all.all.findIndex((q) => !q.chip && within(q.ring, p));
    if (id >= 0) crack(id, p, s.t, true);
  }
  // where the eye is
  function look({ W, H, u }) {
    const w = way(u, W / H, parts.gorge.way),
      t = since;
    // while it falls the eye goes down with it, and the floor shakes when it is there
    const fall = 1 - ease((t - 1.0) / 0.78),
      shake = t > HIT ? 5 * Math.exp(-(t - HIT) * 7) * Math.sin((t - HIT) * 60) : 0;
    if (u < 0.3) w.at = [w.at[0], w.at[1] + (BENCH * fall + shake) * (1 - ease(u / 0.3)), w.at[2]];
    eye.near = under.near = w.near;
    eye.set(w.at, w.turn, w.lift, w.high, W / H);
    under.set([w.at[0], -w.at[1], w.at[2]], w.turn, -w.lift, w.high, W / H);
    return { w, eye };
  }

  function draw(s) {
    const { W, H, u } = s,
      t = since,
      { w } = look(s),
      light = hour(u);
    const raise = during(u, 3.25, 3.8),
      spin = during(u, 3.3, 3.86),
      home = during(u, 1.02, 1.46);
    const holds = act({
      t,
      u,
      lamp: light.lamp,
      plate: all.whole(Math.min(t, HIT)),
      raise,
      spin,
      wide: clip((W / H - 0.6) / 0.9),
    });
    // small bits of the plate go down the river like boats
    const afloat = u > 1.45 && u < 2.62 && ((i, p) => {
      if (!p.flake) return null;
      const j = i - made.pieces.length;
      const s1 = 40 + ((((j * 53.7 + s.t * 1.1) % 150) + 150) % 150),
        side = Math.sin(j * 9.1),
        b = parts.gorge.way.place(s1, (side + Math.sign(side) * 0.45) * light.gap * 0.26),
        size = ((0.16 + 0.44 * Math.abs(Math.sin(j * 4.7)) ** 3) * (1 - during(u, 2.42, 2.56))) / p.wide;
      const q = times(axis([0, 1, 0], j + s.t * 0.12), axis([1, 0, 0], -Math.PI / 2 + 0.22 * Math.sin(s.t * 0.9 + j)));
      return [[b.at[0], b.at[1] + light.level + 0.12 + 0.05 * Math.sin(s.t * 1.3 + j), b.at[2]], q, size];
    }); // prettier-ignore
    // inside, the walls of the gorge stand in front of the plain edges of the pieces
    const more = 5 * during(u, 1.36, 1.5) * (1 - during(u, 2.56, 2.8)),
      apart = light.gap * (1 - during(u, 2.5, 2.76)) + more;
    const much = during(u, 0.6, 0.72) * (1 - during(u, 2.84, 3));
    all.pose({
      t,
      home,
      gap: apart,
      raise,
      spin,
      held: holds && { ...holds, much },
      boats: afloat || null,
    });
    parts.cast.send();
    parts.clay.send();
    const glaze = lying(0, FLAT).at[1];
    const base = {
      ...light,
      lampSize: 30,
      glare: 26,
      time: s.t,
      now: s.t,
      tile: parts.tile.t,
      around: parts.room.around,
      poses: parts.clay.poses,
      paint,
      band,
      over: 1,
      // how far the cracks stand open: for the look of their edges
      gap: during(t, 1.7, 1.9) * (1 - during(u, 1.4, 1.8)),
      open: light.gap,
      level: glaze + light.level,
      top: glaze,
      splash,
      burst: Math.exp(-Math.max(0, t - HIT) * 0.8) * (t > HIT ? 1 : 0),
      flat1: [Math.cos(FLAT), Math.sin(FLAT), 0, 60],
    };
    const from = (e, over) => ({
      ...base,
      rows: e.rows,
      eye: e.at,
      front: e.front,
      right: e.right.map((v) => v * e.across),
      up: e.up.map((v) => v * e.high),
      over,
    });
    const inside = u > 1.3 && u < 3.25;
    const scene = (v) => {
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      parts.clay.first(v);
      parts.cast.draw(v);
      parts.clay.draw(v);
      if (inside) {
        const g = {
          ...v,
          gap: 0,
          lips: 0.3 + 0.48 * more,
          rise: 1 - during(u, 1.47, 1.56) * (1 - during(u, 2.6, 2.8)),
          apart: parts.gorge.apart(apart / 2),
        };
        parts.gorge.walls(g);
        parts.gorge.river(g);
      }
      parts.gold.draw(v, u > 2.2);
      parts.room.back(v);
    };
    const air = (v) => {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      const box = inside && u < 2.7 ? [9, 14, 30] : [420, 420, 460];
      parts.dust({ ...v, box, drift: [0, 0, 0], size: box[0] * 0.0026, dots: canvas.height / (2 * w.high), tall: canvas.height, warm: [1, 0.5, 0.15].map((c) => c * light.deepCol * 0.25) });
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }; // prettier-ignore
    const wide = canvas.width,
      high = canvas.height;
    gl.depthMask(true);
    if (parts.film) {
      const f = parts.film,
        dark = f.shade();
      // from the lamp
      const l = light.lamp,
        to = [0, u < 1.2 ? 105 : 20, u < 1.2 ? 40 : 60].map((v, i) => v - l[i]),
        far = Math.hypot(...to);
      lampEye.near = 36;
      lampEye.far = 900;
      lampEye.set(l, Math.atan2(to[0], -to[2]), Math.asin(to[1] / far), Math.min(1.2, 230 / far), 1);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      kit.onto(dark);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const shadow = { rows: lampEye.rows, eye: l, over: 1, poses: base.poses };
      parts.clay.shadow(shadow);
      parts.cast.shadow(shadow);
      base.dark = dark.t;
      base.lampRows = lampEye.rows;
      kit.onto(f.under);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      scene(from(under, 1));
      kit.onto(f.main);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const v = from(eye, 1);
      scene(v);
      if (!inside) parts.room.floor({ ...v, under: f.under, size: [wide, high] });
      air(v);
      // sharp is what matters: the plate while it falls, later what the hour says
      const c = all.whole(Math.min(t, HIT)).at,
        focus = u < 1.3 || t < HIT ? Math.hypot(...c.map((v, i) => v - w.at[i])) : light.focus;
      f.show({
        much: light.glow,
        time: s.t,
        lens: { near: eye.near, far: eye.far, focus, open: light.open },
      });
    } else {
      kit.onto(null);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const v = from(eye, 1);
      // the words first, nearer than all: what lies behind them costs nothing then
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.ALWAYS);
      gl.depthRange(0, 0);
      words(v, true, false);
      gl.depthRange(0, 1);
      scene(v);
      air(v);
    }
    gl.disable(gl.DEPTH_TEST);
    words(from(eye, 1), !!parts.film, true);
    // the pieces with words, and the toys on them
    function words(v, shards, toys) {
      for (const c of cards) {
        const y = c.y - scrollY;
        if (!s.gone && (y - c.piece.h / 2 > H + 60 || y + c.piece.h / 2 < -60)) continue;
        if (shards) parts.slabs.draw(c.piece, { x: c.x, y, W, H, eye, v });
        if (toys && c.show) show.draw({ x: c.show.x, y: c.show.y - scrollY, W, H, eye, v });
      }
    }
  }
  const s1 = await drive(gl, canvas, plan);
  // once more from the beginning
  document.querySelector('[data-again-from-top]')?.addEventListener('click', () => (again = true));
  // a mouse pushes the pieces that it passes
  let before = null;
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || s1.calm || s1.u > 1.2 || since < HIT + 0.4) return;
      const now = [(e.clientX / s1.W) * 2 - 1, 1 - (e.clientY / s1.H) * 2],
        quick = before ? Math.hypot(now[0] - before[0], now[1] - before[1]) : 0;
      before = now;
      if (quick < 0.01) return;
      const way1 = eye.ray(...now),
        met = all.meet(eye.at, way1);
      if (met) all.hit(met.id, way1, Math.min(0.25, quick));
    },
    { passive: true },
  );
}
