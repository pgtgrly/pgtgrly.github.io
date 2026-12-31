/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A drive into the night. It begins in the air: four hundred animals run across the plain, and from up here they are the name.
// You come down among them, cross the river, and after dark you are in the air again. When the lamp goes on, they look back.
import { surface } from './surface.js';
import { level } from './stage/levels.js';
import { ahead } from './stage/ahead.js';
import { seenFrom } from './stage/flight.js';
import { drive } from './drive.js';
import { stage as stageOn } from './stage.js';
import { terrain, WATER } from './land.js';
import { meadow } from './meadow.js';
import { yard as yardOn } from './yard.js';
import { air as airOn } from './air.js';
import { herd as herdOn } from './herd.js';
import { river as riverOn } from './river.js';
import { night as nightOn } from './night.js';
import { flock as flockOn } from './flock.js';
import { plain as plainOn } from './plain.js';
import { balloon as balloonOn } from './balloon.js';
import { panels } from './panel.js';
import { stream as streamOn } from './stream.js';
import { studio as studioOn } from './studio.js';
import { nameRows } from './words.js';
import { hour } from './hours.js';
import { way, LAND, BACK, SUN } from './way.js';
import { leaders as leadersOn } from './leaders.js';
import { FIELD, FLIES, BURNS } from './cards.js';
import * as tree from './wild/tree.js';
import { sprays } from './wild/props.js';
import { kinds, maker } from './wild/all.js';
import { helpers } from './helpers.js';
import { sin, ease, max, min, random, hypot } from './paintbox.js';

const canvas = document.querySelector('canvas.world');
const query = new URLSearchParams(location.search),
  held = query.has('u');
const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));

if (
  await surface(canvas, {
    depth: true,
    stencil: true,
    colour: false,
    antialias: level.now === 'full',
    preserveDrawingBuffer: held,
  })
)
  start().catch((error) => {
    document.documentElement.classList.remove('js', 'lit', 'developing');
    console.error(error);
  });
else document.documentElement.classList.remove('js'); // the words are all there is, and nobody waits for more

// Models are made in very small steps, for weak phones. Everybody else takes several of them at once
const several = (make) =>
  function* () {
    const steps = make();
    if (typeof steps?.next !== 'function') return steps;
    for (;;) {
      const from = performance.now();
      let one;
      do one = steps.next();
      while (!one.done && performance.now() - from < 7);
      if (one.done) return one.value;
      yield;
    }
  };
// the page can answer before the next piece of work
function breath() {
  return new Promise((go) => setTimeout(go));
}

async function start() {
  const gl = canvas.getContext('webgl2');
  await breath();
  const full = level.now === 'full',
    st = await stageOn(gl, level.now),
    queue = ahead(),
    next = { ...queue, add: (make, how) => queue.add(several(make), how) },
    dice = random(1912),
    turns = new Float32Array(48),
    air = airOn(full ? 260 : 110);
  next.add(() => st.glass.grit(), { at: 0 });
  next.add(() => st.cards.paint(), { at: 0 });

  // what is needed first is made first: the herd, and the ground under it
  await breath();
  const flock = flockOn({ st, air, full, next, noise });
  const fine = full ? 0.72 : 1;
  const KINDS = kinds(fine),
    hands = held ? null : helpers();
  let since = 9, // s since the page was opened
    down = 1;
  const meshes = {};
  const boards = panels(next, full);
  let land, grass, open, basket, run, yard, path, eye, pose, herd, river, night, studio, wood, stand, front;
  // Others shape whatever stands about here, while this page stays awake. Where there is nobody to help, it is done here
  const asked = [];
  function shape(name, at, again) {
    const here = () => {
      const make = maker(name, fine);
      let mesh = null;
      const one = (when) => next.add(() => mesh ?? make(), { at: when }).then((m) => (mesh = m));
      // the two are needed at both ends of the way, so whoever begins at the last stop doesn't wait for them
      const all = again === undefined ? one(at) : Promise.race([one(at), one(again)]);
      if (window.loading?.on) next.hurry();
      return all;
    };
    const work = (hands ? hands.make(name, fine).catch(here) : here()).then((mesh) => st.solids.model(mesh));
    asked.push(work);
    return work;
  }
  for (const [kind, , , at, again] of KINDS)
    shape(kind, at, again).then((model) => {
      meshes[kind] = model;
      if (yard) yard.kinds[kind].mesh = model;
    });

  /* ---- rings on the water ---- */
  const rings = {
    list: [],
    each: min(6, max(1, document.querySelectorAll('.water .catalogue li').length)),
    add(x, z, power) {
      rings.list.push({ x, z, power, t: 0 });
      if (rings.list.length > 6) rings.list.shift();
    },
  };

  function build(s) {
    const tall = s.W < s.H * 1.05;
    land = terrain(tall);
    grass = meadow(land);
    yard = yardOn(st, land, st.rows);
    for (const [kind, is] of KINDS) yard.kind(kind, is, meshes[kind] ?? null);
    next.add(() => st.ground.make(land), { at: 0.3 });
    next.add(() => grass.grow(), { at: 0.3 });
    open = plainOn({ yard, tall, full });
    front = leadersOn({ yard, tall });
    basket = balloonOn({ st, yard, shape, noise });
    path = way(land, s.W, s.H);
    herd = herdOn({ yard, land, air, tall, dice, noise, full });
    river = riverOn({ yard, land, air, tall, noise, rings });
    night = nightOn({ yard, land, tall, full, noise, path, flock });
    run = streamOn({ st, yard, land, air, rings, tall, full, flock, noise });
    studio = studioOn({ st, yard, land, air, shape, noise, full, tall });
    wood = (
      tall
        ? [[-14.6, -3.5, 1.1, 0], [15.4, -9, 1.2, 2], [-7.4, -26, 0.8, 1], [18.4, -26.2, 0.9, 4], [31, -29.6, 0.9, 1], [47.5, -80, 1.1, 0.4], [40, -72, 0.9, 3], [66, -93, 1.2, 2], [51, -47, 1, 1]]
        : [[-25, 3, 1.25, 0], [27, -4, 1.3, 2], [-10, -25.6, 0.9, 1], [17, -29, 1, 4], [33, -28.6, 0.9, 1], [47, -82, 1.1, 0.4], [40, -74, 0.9, 3], [72, -92, 1.2, 2], [53, -46, 1, 1], [-37, 12, 1.1, 5], [40, 6, 1, 3]]
    ).map(([x, z, size, yaw]) => yard.add('tree', { x, z, size, yaw, mirror: z < -24 && z > -50, from: LAND })); // prettier-ignore
    stand = { W: s.W, H: s.H, tall };
  }

  /* ---- the finger ---- */
  // where a ray from the window meets the ground, or a place far along it
  function touch(s, x, y) {
    const r = eye.ray(x, y),
      n = hypot(...r),
      d = r.map((v) => v / n);
    const flat = s.u < LAND || s.u >= BACK; // from the air it is the plain, without a hill in it
    if (flat && d[1] < -0.01) {
      const k = (0.4 - eye.at[1]) / d[1];
      return { p: eye.at.map((v, i) => v + d[i] * k), d, far: k, ground: true };
    }
    let far = 0.5;
    for (let i = 0; i < 90; i++) {
      const p = eye.at.map((v, k) => v + d[k] * far);
      if (p[1] < max(WATER, land.height(p[0], p[2]))) return { p, d, far, ground: true };
      far *= 1.07;
      if (far > 60) break;
    }
    const k = s.u > 2.6 && s.u < BACK ? 6 : 24;
    return { p: eye.at.map((v, i) => v + d[i] * k), d, far: k, ground: false };
  }

  // the herd takes its places: big letters when the day begins, smaller ones above the last words
  function gather(s, which) {
    stand.fit = which;
    const { W, H } = s,
      tall = stand.tall,
      night = which === 'night',
      from = seenFrom(night ? path.last : path.front, W, H),
      [first, second] = nameRows,
      words = s.frames[night ? 4 : 0].words,
      low = words.y - s.frames[night ? 4 : 0].top;
    const line = (text, top, bottom, long, thick) => ({ text, box: [W * (night ? 0.075 : 0.045), top, W * (night ? 0.85 : 0.91), bottom - top], long, thick }); // prettier-ignore
    let rows;
    if (tall && !night)
      rows = [line(first, H * 0.215, H * 0.4, W * 0.034, W * 0.042), line(second, H * 0.45, H * 0.66, W * 0.046, W * 0.056)]; // prettier-ignore
    else if (tall) {
      const high = low - 188; // for both, above the heads of the two in the basket
      rows = [line(first, 70, 60 + high * 0.47, W * 0.037, W * 0.02), line(second, 60 + high * 0.56, 60 + high, W * 0.047, W * 0.03)]; // prettier-ignore
    } else if (night) {
      // beside the words
      const x = words.x + words.w + W * 0.045,
        w = W * 0.965 - x;
      rows = [first, second].map((text, i) => ({ text, box: [x, H * (i ? 0.51 : 0.24), w, H * (i ? 0.3 : 0.2)], long: w * 0.036, thick: w * 0.022 })); // prettier-ignore
    } else rows = [line([first, second].filter(Boolean).join(' '), H * (H < 520 ? 0.26 : 0.36), H * (H < 520 ? 0.47 : 0.6), W * 0.0165, W * 0.022)]; // prettier-ignore
    // how much there is between the name and the basket: that is how large the two in it may be
    if (!night && !tall) stand.room = (low - 12 - rows[0].box[1] - rows[0].box[3]) * 1.6;
    flock.fit(from, rows.filter((r) => r.text), { width: W, night, wide: !tall, calm: s.calm }); // prettier-ignore
  }

  const plan = {
    tries: [0.8, 2.6, 0],
    // the places in the first letters, before anything is drawn with them
    first(s) {
      if (stand.fit !== 'day') gather(s, 'day');
    },
    size(s) {
      if (!stand || stand.tall !== s.W < s.H * 1.05) build(s);
      path = way(land, s.W, s.H);
      stand.fit = null;
      boards.fit();
      // the apps play over the log, between the small menu and the words
      const f = s.frames[2],
        at2 = seenFrom(path.path(2), s.W, s.H),
        pad = max(16, f.w * 0.05),
        top = max(f.y, 0) + (stand.tall ? 58 : 20),
        low = stand.tall ? min(f.y + f.h, f.words.y - f.top) - 74 : f.y + f.h * 0.86;
      const high = max(90, low - top),
        wide = min(f.w - 2 * pad, high * 1.35);
      studio.fit({ x: f.x + (f.w - wide) / 2, y: top, w: wide, h: high }, at2, at2.across, s.W);
      if (!stand.app) {
        stand.app = true;
        studio.change(s.app);
      }
      if (s.held || s.calm) next.now();
    },
    step(s, dt) {
      const { u } = s;
      pose = path.at(u, s.calm ? 0 : dt);
      // while nobody sees it, it stands in the grass before the sun. Then it goes up. Where nothing moves, it is up there already
      since = s.calm ? 9 : window.loading?.on || (held && query.has('begin')) ? 0 : since + dt;
      const level = 1 - ease((since - 0.1) / 1.4);
      down = s.calm || u >= LAND ? 1 : 1 - level * (1 - ease(u / 0.12));
      if (down < 1) pose = path.from(pose, down);
      front.step(dt, down < 0.96, { at: path.first.at, far: path.first.far, gone: since });
      const up = u < LAND ? 'day' : u >= BACK ? 'night' : null;
      // nobody sees them while you are in the land by the river: that is when they take their next places
      const soon = up ?? (u > 2.7 ? 'night' : u < 1.5 ? 'day' : null);
      if (soon && stand.fit !== soon) gather(s, soon);
      open.step(up === 'night' ? 0 : flock.slide, Boolean(up));
      for (const w of wood) w.on = !up;
      if (up) flock.step(dt, { loose: up === 'day' ? ease((u - 0.1) / 0.2) : 0, still: up === 'night', late: up === 'day' && !s.held && !s.calm && window.loading?.on }); // prettier-ignore
      if (up === 'day' && !s.calm) flock.dust(dt);
      if (up) basket.step(dt, { night: up === 'night', end: night.end });
      run.step(dt, pose.u, pose.at);
      herd.step(dt, pose.u, pose.at);
      river.step(dt, pose.u, s.t, pose.at, path);
      night.step(dt, pose.u, s.t, pose);
      if (u > 1.5 && u < 2.5) {
        const f = s.frames[2],
          part = f.end > f.top ? s.inside / (f.end - f.top) : 0;
        studio.step(
          dt,
          u,
          u < 2 ? 0.3 * ease((u - 1.7) / 0.3) : u > 2 ? 0.86 + 0.14 * ease((u - 2) * 3) : 0.3 + 0.56 * part,
          s.speed,
        );
        // on the bank they look at you, then at whatever is being played
        const { botch: b, fetch: f2 } = river.crew;
        b.look = f2.look = u > 2.17 ? pose.at : u > 1.94 ? studio.look : u > 1.74 ? pose.at : null;
        if (!s.calm) river.scare(u, herd.run);
      } else studio.step(dt, u, 0, 0);
      yard.step(dt);
      air.step(dt);
      for (const r of rings.list) r.t += dt;
      rings.list = rings.list.filter((r) => r.t < 7);
      if (!s.held) next.go(u);
    },
    jump(s) {
      pose = path.at(s.u);
      if (!query.has('begin')) {
        if (s.u > 3.9) night.rest();
        if (s.u > 1.5 && s.u < 2.5) {
          studio.change(s.app);
          studio.settle();
        }
      }
    },
    draw(s) {
      const { u, t } = s;
      pose ??= path.at(u);
      eye = seenFrom(pose, s.W, s.H);
      const now = hour(pose.u ?? u);
      const tall = stand.tall,
        lamp = [u >= BACK ? night.lamp : night.beam].find((l) => l.power > 0.001) ?? null;
      st.solids.begin();
      st.cards.begin();
      const [r0, , , r3] = eye.rows;
      const sees = (x, y, z, r) => {
        const d = r3[0] * x + r3[1] * y + r3[2] * z + r3[3],
          side = Math.abs(r0[0] * x + r0[1] * y + r0[2] * z + r0[3]);
        const seen = d > -r * 0.6 && side < max(d, 0) + (r * 1.05) / eye.across + r;
        return seen ? 3 : hypot(x - eye.at[0], z - eye.at[2]) < 26 ? 2 : 0;
      };
      yard.show(sees);
      river.show(st, yard.kinds, turns, t);
      studio.draw(u);
      for (const p of river.tail())
        st.cards.put(FIELD.glow, BURNS, p[0], p[1], p[2], 0.9, 0.9, [1, 0.12, 0.05, 0.9]);
      const up = u < LAND || u >= BACK;
      run.draw(u, eye);
      if (up) {
        flock.draw({
          still: u >= BACK,
          eye: u > 0.14 && u < LAND ? eye.at : null,
          way: eye.front,
          fine: yard.kinds,
        });
        // the basket's rim is where the words begin
        const w = s.frames[u < LAND ? 0 : 4].words;
        night.lamp.at = basket.draw(eye, { x: w.x - 12, y: w.y - scrollY - 40, w: w.w + 24 }, yard.kinds, { W: s.W, wide: !tall, up: down, in: since, lamp: u < LAND ? null : lamp ?? night.lamp, room: tall || u >= BACK ? 190 : stand.room }) ?? night.lamp.at; // prettier-ignore
        for (let i = 0; i < 3; i++) now.above[i] += basket.fire * [0.5, 0.24, 0.08][i] * (u < LAND ? 0.4 : 1);
      }
      open.draw(st.cards, eye, u < LAND ? flock.slide : 0, up);
      const many = (full ? 1.5 : 0.62) * (u > 3.05 && u < BACK ? 0.4 : 1);
      if (!up) grass.draw(st.cards, eye, many);
      for (const w of [...wood, ...open.trees, night.bough]) {
        if (!w.on || !(w.seen & 1) || !w.kind.mesh) continue;
        const c = Math.cos(w.yaw) * w.size,
          q = sin(w.yaw) * w.size;
        for (const [x, y, z, big, turn] of w === night.bough ? sprays : tree.sprays)
          st.cards.put(FIELD.spray, FLIES, w.x + x * c + z * q, w.y + y * w.size, w.z - x * q + z * c, big * w.size * 1.15, big * 0.55 * w.size, [0.2, 0.23, 0.07, 1], { turn, seed: turn }); // prettier-ignore
      }
      air.draw(st.cards);
      night.draw(st, u, t, eye);

      const n = st.scene;
      for (let i = 0; i < 6; i++) {
        const r = rings.list[i];
        n['ring' + i] = r ? [r.x, r.z, r.t, r.power * (1 - r.t / 7)] : [0, 0, 0, 0];
      }
      const d = u < BACK ? 13 : 20;
      const [ahead2, wide, high] = up
        ? down < 0.4
          ? [[0, 0, 37], 14, 9]
          : u < 0.2
            ? [[0, 0, -38], tall ? 40 : 66, 28]
            : [[eye.at[0] + eye.front[0] * d, 1, eye.at[2] + eye.front[2] * d], 22, 13]
        : [[eye.at[0] + eye.front[0] * d, eye.at[1] + 1, eye.at[2] + eye.front[2] * d], tall ? 22 : 34, 15];
      st.light(now, eye, {
        t,
        radius: tall ? SUN.tall : SUN.wide,
        reach: { at: ahead2, wide, high },
        plain: up ? [u < LAND ? flock.slide : 0, 0, 1] : null,
        W: canvas.width,
        H: canvas.height,
        moon: [0.592, 0.228, -0.758],
        lamp,
        torch: u > 2.5 && u < BACK ? night.torch(eye.at) : null,
      });
      st.draw(eye, {
        wet: u > 0.42 && u < 2.36,
        flash: ease((u - 2.4) / 0.02) * (1 - ease((u - 2.455) / 0.03)),
      });
    },
    // from now on nobody runs: they are put where they belong
    level() {
      stand.fit = null;
    },
    // a finger on the picture
    tap(s, x, y) {
      const { p, d, far, ground } = touch(s, x, y);
      if (s.u < 0.3) {
        flock.poke(p, far);
        basket.look(p);
      } else if (s.u < 0.8) {
        herd.look(p);
        herd.call(ground ? p : [eye.at[0] + d[0] * 14, 0, eye.at[2] + d[2] * 14], eye.at);
      } else if (s.u < 1.75) {
        herd.look(p);
        if (ground && p[1] <= WATER + 0.02) {
          rings.add(p[0], p[2], 1.2);
          air.splash(p[0], WATER, p[2], { n: 8, power: 0.8 });
          noise('splash');
        } else herd.call(p, eye.at);
        if (s.u < 1.4) river.drink();
      } else if (s.u < 2.5) {
        if (river.near(eye, x, y)) river.call(herd.run);
        else if (studio.inside(x, y)) studio.tap(x, y);
        else {
          herd.look(p);
          herd.call(p, eye.at);
        }
      } else night.point(p, s.u, x, y, far);
    },
    // the line of words that is a button does the same somewhere in the middle
    press(s) {
      const f = s.frames[s.i];
      plan.tap(s, f.x + f.w * (0.3 + 0.4 * dice()), max(80, min(s.H * 0.5, f.y + f.h * 0.62)));
    },
    change(s) {
      studio.change(s.app);
    },
  };
  const size = { W: canvas.clientWidth, H: canvas.clientHeight };
  await breath();
  build(size);
  await breath();
  if (!held) await next.hurry((j) => j.at === 0);
  // the page opens once everything on the way down is made: whoever scrolls then never waits for a lion
  let made;
  const pieces = queue.left;
  window.loading?.wait(new Promise((go) => (made = go)));
  // without movement there is one picture for each place, and everybody is in it
  if (!held && (level.now === 'still' || matchMedia('(prefers-reduced-motion: reduce)').matches))
    await Promise.all(asked);
  const s = await drive(gl, canvas, plan);
  if (window.loading?.on) {
    const count = setInterval(
      () => window.loading.to(0.75 * (hands?.done ?? 1) + 0.25 * (1 - queue.left / pieces)),
      200,
    );
    window.loading.opened.then(() => clearInterval(count));
    next
      .hurry()
      .then(() => Promise.all(asked))
      .finally(made);
    window.loading.opened.then(() => hands?.rest());
  } else made();
  if (!held && !s.calm) {
    s.t = 0;
  }
}
