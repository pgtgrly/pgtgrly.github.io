/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The day of the kites in an old town, from four in the afternoon until the lamps are lit. The string in your hand is the
// page: pull, and you go with it. Every tap is a tug that runs up to the kite.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { loaded } from './faces.js';
import { random, clip, ease, mix } from './paintbox.js';
import { drive } from './drive.js';
import { camera } from './eye.js';
import { way, clear, during, PLACES } from './path.js';
import { hour } from './hours.js';
import { film } from './film.js';
import { tile } from './tile.js';
import { heaven } from './heaven.js';
import { town, FIELD } from './town.js';
import { furnish, KEEP } from './stages.js';
import { walls } from './walls.js';
import { rounds } from './rounds.js';
import { washing } from './washing.js';
import { kites } from './kites.js';
import { folk, crowd } from './folk.js';
import { nameKite, painting } from './namekite.js';
import { flight, duel, hand, CAUGHT } from './flight.js';
import { thread } from './thread.js';
import { figures } from './cast.js';
import { acting } from './acting.js';
import { sheets, KINDS } from './sheet.js';
import { lamps } from './lamps.js';
import { birds } from './birds.js';
import { playing } from './playing.js';
import { list, nameRows } from './words.js';

const NOTES = 5; // so many of the small kites that the tugs sent up stay in sight
const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));
const canvas = document.querySelector('.world');
// how much is made, from 0 to 1: the page lets a kite rise that far while it waits, see _includes/loader.html
const sofar = (k) => window.loading?.to(k);
const breath = () => new Promise((go) => setTimeout(go));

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
    jobs = ahead(),
    eye = camera(),
    names = nameRows.filter(Boolean);
  const parts = {};
  for (const [name, make] of Object.entries({
    tile: () => tile(kit),
    film: () => (fine ? film(kit) : null),
    heaven: () => heaven(kit, { fine }),
    walls: () => walls(kit, { fine, most: fine ? 9000 : 3000 }),
    rounds: () => rounds(kit, { fine, most: fine ? 2300 : 520 }),
    washing: () => washing(kit, { fine, most: fine ? 1370 : 360 }),
    kites: () => kites(kit, { fine, most: fine ? 450 : 118 }),
    folk: () => folk(kit, { fine, most: fine ? 520 : 120 }),
    name: () => nameKite(kit, { fine }),
    thread: () => thread(kit, { fine }),
    cast: () => figures(kit, { fine }),
    sheets: () => sheets(kit, { fine }),
    lamps: () => lamps(kit, { fine, rows: names }),
    birds: () => birds(kit, { fine }),
  })) {
    parts[name] = make();
    await breath();
  }
  sofar(0.2);
  const place = town({ fine, low: clear, keep: KEEP });
  await breath();
  const ours = furnish(place),
    dice = random(88);
  // what is seen from the way is worth more than what stands behind other houses
  const worth = (list) => {
    const mine = list.splice(0, list.own);
    return [...mine, ...list.map((q) => [Math.abs(q[0]) + Math.max(0, -q[2]) * 0.34, q]).sort((a, b) => a[0] - b[0]).map((q) => q[1])]; // prettier-ignore
  };
  parts.walls.set(place.boxes);
  parts.rounds.set(worth(place.rounds));
  parts.washing.set(worth(place.cloths));
  await breath();
  const ground = parts.walls.ground(place.field());
  await breath();
  const all = crowd(place.roofs, dice, { flyers: fine ? 300 : 60, others: fine ? 200 : 30 });
  parts.folk.set([...ours.people, ...all.people]);
  // whoever stands on our roofs and flies a kite has it on a short string, so that it is large
  const near = ours.people
    .filter((p) => p[5] === 0)
    .map(([x, y, z]) => ({ from: [x + 0.2, y + 1.5, z - 0.3], l: 16, size: 0.6, h: 0.6 }));
  for (const { x, y, z } of Object.values(PLACES))
    for (let i = 0; i < (fine ? 15 : 7); i++)
      near.push({
        from: [x - 7 + 13 * dice(), y - 2, z - 2 - 16 * dice()],
        l: 11 + 30 * dice(),
        h: 0.35 + 0.75 * dice(),
        wx: 0.5 * (dice() - 0.5),
        size: 0.5 + 0.35 * dice(),
      });
  // and some that somebody down there keeps in the way of the eye, between two stops
  for (const [u, many] of [
    [0.3, 7],
    [1.32, 6],
    [2.62, 12],
    [2.8, 6],
  ]) {
    const { at } = way(u, 0.5);
    for (let i = 0; i < (fine ? many : many / 2); i++)
      near.push({
        from: [at[0] - 11 + 21 * dice(), at[1] - 12, at[2] - 9 - 22 * dice()],
        l: 13 + 15 * dice(),
        h: 0.7 + 0.5 * dice(),
        wx: 0.6 * (dice() - 0.5),
        size: 0.55 + 0.4 * dice(),
      });
  }
  parts.kites.set([...all.hands.map((from) => ({ from, l: 14 + 78 * dice() ** 1.4 })), ...near]);
  sofar(0.4);
  const act = acting(parts.cast),
    show = playing(kit, { level: fine ? 'full' : 'light', said: (what, name) => noise(`${name}-${what}`) }),
    stage = document.querySelector('[data-show]');
  await Promise.all([kit.ready(), loaded]);
  sofar(0.75);
  await breath();
  parts.tile.make();
  let paint;
  jobs.add(
    function* () {
      const e = yield* painting(names, fine ? 1536 : 768);
      paint = kit.texture();
      gl.bindTexture(gl.TEXTURE_2D, paint);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, e);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      e.width = e.height = 0;
    },
    { at: 0 },
  );
  await jobs.hurry((j) => j.at === 0);
  sofar(0.95);

  const cloths = [...document.querySelectorAll('[data-sheet]')].map((e, i) => ({
    e,
    kind: KINDS[e.dataset.sheet] ?? 0,
    seed: 1.7 * i + 0.4,
  }));
  let since = window.loading?.on ? -0.35 : 0, // seconds that somebody has been here. The loader needs a moment to go
    jump = 0, // what a tug does to the kite when it gets there
    tugs = [], // how long ago each tug left the hand
    sent = [], // and each small kite that one took along
    ends, // of the string
    slips = 0, // how many went up altogether: each one is a red lamp at night
    beat = 9, // seconds since the drum
    side = false,
    night = 0, // seconds at the last stop
    free = false, // somebody has let go of the lamps
    stand = [0, 0, 0, 1], // where Botch stands at night, and how much room there is behind him
    played = null, // where the page shows an app
    s0 = null;

  const plan = {
    *size(s) {
      s0 = s;
      parts.film?.size(canvas.width, canvas.height);
      yield;
      for (const c of cloths) {
        const r = c.e.getBoundingClientRect();
        Object.assign(c, {
          x: r.left + r.width / 2,
          y: r.top + scrollY + r.height / 2,
          w: r.width / 2,
          h: r.height / 2,
        });
      }
      if (stage) {
        const r = stage.getBoundingClientRect();
        played = { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, w: r.width, h: r.height };
        show.fit(r.width, r.height);
      }
      // the lamps fill what the page leaves free over its last words
      const f = s.frames.at(-1),
        w = way(4, s.W / s.H),
        end = camera();
      end.set(w.at, w.turn, w.lift, w.high, s.W / s.H);
      // Botch stands on the hut just over the words
      const from = end.ray(0, 1 - ((f.words.y - f.top) / s.H) * 2 + 0.02),
        high1 = end.at[1] + ((end.at[2] - PLACES.lamps.z) * from[1]) / -from[2];
      const { x, z } = PLACES.lamps,
        y = Math.min(15.5, Math.max(13.9, high1));
      ours.raise(y);
      // in a wide window the letters stand above the hut, so he goes on the water tank beside them
      stand = w.wide > 0.6 ? [-5.05, 13.3, -8.35, 0.55] : [x, y, z, 0.95];
      parts.walls.set(place.boxes);
      // below the menu, and as wide as two words can be before they look stretched
      const top = 74,
        high = f.y + f.h - top - s.H * 0.1,
        wide = Math.min(s.W * 0.9, high * 1.75);
      parts.lamps.place(end, { x: 0, y: 1 - ((top + high / 2) / s.H) * 2, w: wide / s.W, h: high / s.H });
    },
    // every kind of picture once, one dot large: a card builds what it needs on the first use, and that is better done now
    async warm() {
      sofar(1);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, 1, 1);
      for (const u of [1.5, 2, 3, 4]) draw({ ...s0, u, all: true });
      if (played)
        // and every toy, last the one that is seen first, so that its letters are there
        for (const app of [...list.filter((a) => a !== s0.app), s0.app]) {
          show.change(app);
          show.step(0.02, 0, 0);
          draw({ ...s0, u: 1, all: true });
          await breath();
        }
      show.change(null);
      gl.disable(gl.SCISSOR_TEST);
    },
    level() {
      parts.film?.size(canvas.width, canvas.height);
    },
    jump(s) {
      since = s.from ?? (s.u > 0.02 || s.held || s.calm ? 60 : since);
      parts.thread.settle(1);
      free = false;
      night = s.u > 3.9 ? 9 : 0;
      parts.lamps.settle(s.u > 3.9);
    },
    step(s, dt) {
      const before = since;
      // the dive waits until somebody can see it
      if (!window.loading?.on) since += dt;
      if (before < CAUGHT && since >= CAUGHT && s.u < 0.5) {
        parts.thread.tug(1.6);
        noise('caught');
      }
      tugs = tugs.map((q) => q + dt).filter((q) => q < 0.3 || ((jump = 1), noise('kite'), false));
      sent = sent.map((q) => ((jump = Math.max(jump, q < 0.8 && q + dt >= 0.8 ? 0.5 : 0)), q + dt));
      jump *= Math.exp(-dt * 4);
      parts.thread.step(
        dt,
        since < CAUGHT - 0.1 && s.u < 0.5 ? 0.25 : 1 - 0.55 * clip(Math.abs(s.speed) * 0.4),
      );
      parts.kites.step(Math.min(dt, 0.05));
      beat += dt;
      if (Math.abs(s.u - 2) < 0.45 && beat > 1.25) hit();
      // the lamps: slack for as long as it takes to wonder what they are
      night = s.u > 3.86 ? night + dt : 0;
      if (s.u < 3.5) free = false;
      const pull = night > 0.75 && !free;
      if (pull && !parts.lamps.pulled) noise('pull');
      parts.lamps.pull(pull);
      parts.lamps.step(Math.min(dt, 0.1));
      const y = played && played.y - scrollY;
      if (!played || y < -played.h || y > s.H + played.h * 0.5) return;
      if (show.now !== (s.app?.slug ?? '')) {
        show.now = s.app?.slug ?? '';
        show.change(s.app);
        if (s.calm || s.held) show.settle();
      }
      if (!s.calm) show.step(dt, clip(1 - y / s.H), s.speed);
    },
    tap(s, x, y) {
      if (played) {
        const a = (x - played.x) / played.w + 0.5,
          b = (y + scrollY - played.y) / played.h + 0.5;
        if (a > 0 && a < 1 && b > 0 && b < 1) return show.tap(a, b);
      }
      tug(s);
    },
    press(s, i) {
      if (i === 2) return hit(true);
      if (i === 4) {
        free = !free;
        if (!free) night = 9;
        return;
      }
      tug(s);
    },
    change() {
      noise('app');
    },
    draw,
  };
  function hit() {
    beat = 0;
    side = !side;
    noise('drum');
  }
  function tug(s) {
    parts.thread.tug(1);
    tugs.push(0);
    sent = [...sent.slice(1 - NOTES), 0];
    parts.lamps.red(++slips);
    if (Math.abs(s.u - 2) < 0.4) hit();
    noise('tug');
  }

  // Every tug takes a small red kite up the string. The wind keeps it there, right under the large one. At
  // night each of them is a red lamp
  function notes({ W, H, calm }, u) {
    const [from, to] = ends;
    return sent.map((age, i) => {
      const k = mix(0.03, 0.9 - 0.055 * (sent.length - 1 - i), calm ? 1 : ease(age / 0.8)),
        [x, y] = parts.thread.at(k, from, to, W / H),
        deep = 1 / mix(1 / from[2], 1 / to[2], k) - 0.02,
        turn = calm ? 0.3 : 0.3 * Math.sin(age * 3 + i) + 14 * (1 - clip(age / 0.9)) ** 2;
      return [
        ...eye.place(x, y, deep),
        mix(0.05, 0.026, k) * deep * eye.high * (1 - during(u, 3.2, 3.5)),
        eye.right.map((q, n) => q * Math.sin(turn) + eye.up[n] * Math.cos(turn)),
        0.7555,
        eye.at,
      ];
    });
  }

  const shown = (s) =>
    cloths.filter((c) => s.all || Math.abs(c.y - scrollY - s0.H / 2) < s0.H / 2 + c.h + 60);
  // only the part of the picture where a cloth hangs, and so many px round it. The line goes on to both edges of the window
  function cut(c, more, how) {
    const k = canvas.height / s0.H,
      wide = more > 0 ? s0.W : c.w + more,
      high = c.h + more,
      top = Math.max(0, c.y - scrollY - high),
      low = Math.min(s0.H, c.y - scrollY + high);
    if (low <= top) return;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(
      Math.max(0, (c.x - wide) * k),
      (s0.H - low) * k,
      Math.min(canvas.width, 2 * wide * k),
      (low - top) * k,
    );
    how();
    gl.disable(gl.SCISSOR_TEST);
  }

  function draw(s) {
    const { W, H, u } = s,
      w = way(u, W / H),
      light = hour(u);
    const was = [eye.at, eye.front];
    eye.set(w.at, w.turn, w.lift, w.high, W / H);
    // the picture turns away under the string, and the string stays behind a little: it has weight
    if (was[1] && !s.all && !s.calm && !s.held) {
      const by = (side) =>
        clip(
          side.reduce((a, q, i) => a + q * (eye.front[i] - was[1][i] + (eye.at[i] - was[0][i]) * 0.03), 0) *
            0.9 +
            0.5,
        ) - 0.5;
      parts.thread.swing(by(eye.right), by(eye.up));
    }
    const v = {
      ...light,
      time: s.t,
      tile: parts.tile.t,
      ground,
      field: [FIELD.x, FIELD.z, 1 / FIELD.w, 1 / FIELD.d],
      rows: eye.rows,
      eye: eye.at,
      front: eye.front,
      right: eye.right.map((q) => q * eye.across),
      up: eye.up.map((q) => q * eye.high),
      dots: canvas.height / (2 * eye.high),
      beat,
      wind: 1,
      flying: 1 - during(u, 2.6, 3.3),
      cheer: Math.exp(-Math.max(0, since - CAUGHT) * 0.5) * (since > CAUGHT ? 1 : 0),
      glow: clip(light.lamps * 1.2),
    };
    const tight = parts.lamps.tight,
      done = act({ t: s.t, u, beat, side, pull: tight, tug: jump, stand });
    const f = parts.film;
    kit.onto(f ? f.main : null);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.disable(gl.BLEND);
    // What hangs before the town hides it. The card is told so first, and leaves out all that is behind the words
    if (!fine && !s.all)
      for (const c of shown(s))
        cut(c, -13, () => (gl.clearDepth(0), gl.clear(gl.DEPTH_BUFFER_BIT), gl.clearDepth(1)));
    parts.cast.draw(v);
    gl.enable(gl.CULL_FACE);
    parts.walls.draw(v);
    gl.disable(gl.CULL_FACE);
    parts.rounds.draw(v);
    parts.folk.draw(v);
    parts.washing.draw(v);
    parts.birds.draw(v, { t: s.t, u, up: since - CAUGHT - 0.05, home: (u - 2.2) * 9 + ((s.t * 0.25) % 4) });
    // the name stays clear of the words, and of the menu where that goes right across
    const { y: from, words, top: page } = s.frames[0],
      above = W > 640 ? 6 : from,
      room = [1 - (above + words.y - page) / H, (0.96 * (words.y - page - above)) / H];
    const kite = flight({
      room,
      u,
      t: since,
      now: s.t,
      eye,
      wide: w.wide,
      aspect: W / H,
      jump,
      calm: s.calm,
    });
    ends = [hand(u, W < H), eye.dot(kite.mid)];
    // when it gets dark they are reeled in, one after the other
    const fight = duel(u, s.t, eye);
    const { caught } = done;
    parts.kites.rest([
      ...(fight?.kites ?? []),
      ...(caught && u > 1.9 ? [[...caught.at, 0.36 * during(u, 1.9, 1.95), caught.nose, 0.624, eye.at]] : []),
      ...notes(s, u),
      ...ours.lying,
    ]);
    for (const q of fight?.strings ?? []) parts.kites.string(...q);
    for (const [a, b, d, z] of ours.ropes)
      if (eye.at[2] > z && eye.at[2] - z < 12) parts.kites.string(a, b, d);
    const strings = parts.kites.draw(v, 1 - 0.86 * during(u, 2.7, 3.7));
    const hung = u > 3.3 && parts.lamps.draw(v, s.t, parts.kites.string, u > 3.45 && done.reel);
    // the sky comes last, and only where nothing stands before it
    gl.depthRange(1, 1);
    gl.depthFunc(gl.LEQUAL);
    parts.heaven(v);
    gl.depthRange(0, 1);
    strings();
    if (hung) hung();
    const lie = parts.name.draw({ ...v, paint }, kite, eye);
    // the string ends where the bridle is tied, a little in front of the paper
    const tie = eye.dot(
      kite.mid.map((q, i) => q - lie.back[i] * kite.half1 * 0.16 - lie.nose[i] * kite.half1 * 0.06),
    );
    // it also says how far away it is, or the lens would blur it like the sky behind it
    gl.depthFunc(gl.ALWAYS);
    parts.thread.draw(v, ends[0], tie, { aspect: W / H, eye, dots: canvas.height / 2 });
    gl.disable(gl.DEPTH_TEST);
    if (f)
      f.show({
        much: 0.035,
        time: s.t,
        lens: { near: eye.near, far: eye.far, focus: w.focus, open: w.open },
      });
    // the words' own light: never so dark that they are hard to read
    const sun = eye.dot(light.sunDir.map((q, i) => eye.at[i] + q * 500)),
      warm = light.sunCol.map((q) => q / 9),
      dusk = during(u, 2.5, 3.2);
    for (const c of shown(s)) {
      const values = {
        tile: parts.tile.t,
        box: [c.x, c.y - scrollY, c.w, c.h],
        room: [W, H],
        sun: sun[2] > 0 ? [sun[0] * 0.5 + 0.5, 0.5 - sun[1] * 0.5] : [0.5, -2],
        tint: [mix(0.965, 0.96, dusk), mix(0.95, 0.87, dusk), mix(0.93, 0.84, dusk)],
        lit: warm.map((q) => q * 0.12),
        time: s.calm ? 3 : s.t,
        kind: c.kind,
        px: canvas.height / H,
        wind: 1,
        seed: c.seed,
        lamps: light.lamps,
      };
      if (s.all) parts.sheets.draw(values);
      else cut(c, 60, () => parts.sheets.draw(values));
    }
    if (played && (s.all || Math.abs(played.y - scrollY - H / 2) < H / 2 + played.h))
      show.draw({
        x: played.x,
        y: played.y - scrollY,
        W,
        H,
        px: canvas.height / H,
        tile: parts.tile.t,
        time: s.t,
      });
  }
  await drive(gl, canvas, plan);
}
