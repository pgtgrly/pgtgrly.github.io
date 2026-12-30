/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A plate with a name on it slips off a bench and breaks in front of your eyes. The page goes through its pieces and into the
// crack, gold mends it, and when the lamp goes out the cracks are the name.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { ease } from './paintbox.js';
import { nameRows } from './words.js';
import { loaded } from './faces.js';
import { drive } from './drive.js';
import { camera } from './eye.js';
import { way, during } from './path.js';
import { hour } from './hours.js';
import { film } from './film.js';
import { tile } from './tile.js';
import { room } from './room.js';
import { plate } from './plate.js';
import { pieces, lying, FLAT, HIT, BENCH } from './pieces.js';
import { porcelain } from './porcelain.js';
import { gold } from './gold.js';
import { gorge } from './gorge.js';
import { figures } from './figures.js';
import { acting } from './acting.js';
import { slabs } from './slab.js';
import { dust } from './dust.js';
import { middle, rim } from './painting.js';

const canvas = document.querySelector('.world');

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
    under = camera(),
    lampEye = camera();
  const rows = nameRows.filter(Boolean),
    made = plate(rows, { chips: fine ? 300 : 90 });
  const SPARE = made.pieces.length; // the piece that Fetch carries has a place of its own in the list
  const parts = {
    tile: tile(kit),
    film: fine ? film(kit) : null,
    room: room(kit, { fine }),
    clay: porcelain(kit, { fine, clay: made.clay, most: SPARE + 4 }),
    gold: gold(kit, { fine, band: made.gold }),
    gorge: gorge(kit, { fine, fault: made.fault }),
    cast: figures(kit, { fine }),
    slabs: slabs(kit, { fine }),
    dust: dust(kit, { fine, most: fine ? 1400 : 220 }),
  };
  const all = pieces(made.pieces, parts.clay.data),
    act = acting(parts.cast);
  await Promise.all([kit.ready(), loaded]);
  parts.tile.make();
  parts.room.make(parts.tile.t);

  // the painting goes up once
  const sheet = (e, round) => {
    const t = kit.texture(round);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, e);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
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

  const cards = [...document.querySelectorAll('[data-shard]')].map((e, i) => ({ e, which: i + 1 }));
  let since = 0; // seconds since the plate was first seen

  const plan = {
    *size() {
      parts.film?.size(canvas.width, canvas.height);
      yield;
      for (const c of cards) {
        const r = c.e.getBoundingClientRect();
        Object.assign(c, { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2 });
        c.piece = parts.slabs.make(r.width, r.height, c.which, c.piece);
      }
    },
    warm() {},
    level() {},
    jump(s) {
      since = s.from ?? (s.u > 0.02 || s.held ? 9 : since);
    },
    step(s, dt) {
      since += dt;
      all.step(dt);
    },
    tap() {},
    press() {},
    change() {},
    draw,
  };

  function draw(s) {
    const { W, H, u } = s,
      aspect = W / H,
      t = since;
    const w = way(u, aspect, parts.gorge.way),
      light = hour(u);
    // while it falls the eye goes down with it
    const fall = 1 - ease((t - 1.0) / 0.78);
    if (u < 0.3) w.at = [w.at[0], w.at[1] + BENCH * fall * (1 - ease(u / 0.3)), w.at[2]];
    eye.near = under.near = w.near;
    eye.set(w.at, w.turn, w.lift, w.high, aspect);
    under.set([w.at[0], -w.at[1], w.at[2]], w.turn, -w.lift, w.high, aspect);
    const raise = during(u, 3.25, 3.8),
      spin = during(u, 3.3, 3.86),
      home = during(u, 1.02, 1.46);
    const holds = act({ t, u, lamp: light.lamp, plate: all.whole(Math.min(t, HIT)), raise, spin });
    all.pose({ t, home, gap: light.gap * (1 - during(u, 2.6, 2.95)), raise, spin });
    void holds;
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
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      parts.room.back(v);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      parts.cast.draw(v);
      parts.clay.draw(v);
      if (inside) {
        const g = { ...v, gap: 0 };
        parts.gorge.walls(g);
        parts.gorge.river(g);
      }
      if (u > 2.2) parts.gold.draw(v);
      else parts.gold.draw(v, false);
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
        focus = u < 0.02 || t < HIT ? Math.hypot(...c.map((v, i) => v - w.at[i])) : light.focus;
      f.show({ much: light.glow, time: s.t, lens: { near: eye.near, far: eye.far, focus, open: light.open } });
    } else {
      kit.onto(null);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const v = from(eye, 1);
      scene(v);
      if (!inside) parts.room.floor({ ...v, size: [wide, high] });
      air(v);
    }
    gl.disable(gl.DEPTH_TEST);
    const v = from(eye, 1);
    for (const c of cards) {
      const y = c.y - scrollY;
      if (y - c.piece.h / 2 < H + 60 && y + c.piece.h / 2 > -60) parts.slabs.draw(c.piece, { x: c.x, y, W, H, eye, v });
    }
  }
  await drive(gl, canvas, plan);
}
