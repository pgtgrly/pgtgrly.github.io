/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A funfair at dusk, seen from the chair ride. Ten letters hang round its pole like a shut umbrella; it starts to turn, and a
// name opens over your head. Then the empty chair takes you round over the fair, and on to everything that turns there.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { clip, ease, random, TAU } from './paintbox.js';
import { nameRows } from './words.js';
import { loaded } from './faces.js';
import { drive } from './drive.js';
import { camera, times } from './eye.js';
import { way, during, seated } from './path.js';
import { hour } from './hours.js';
import { film } from './film.js';
import { tile } from './tile.js';
import { ornament } from './paint.js';
import { solids, mesh } from './solids.js';
import { solid, shadow, stuff, OF } from './stuff.js';
import { fairground } from './fair.js';
import { cabin, CAROUSEL, WHEEL_AT } from './rides.js';
import { letters } from './name.js';
import { hangers, ride as chairs, OPENING } from './ride.js';
import { horse } from './horse.js';
import { walker, seat, letterChains, crowd } from './folk.js';
import { pairShape, JOINTS } from './pair.js';
import { directions } from './cast.js';
import { poses as posing } from './poses.js';
import { heaven } from './sky.js';
import { ground } from './ground.js';
import { lamps, glowMap, lampList } from './lamps.js';
import { lines } from './lines.js';
import { dust } from './dust.js';
import { boards, HOOK } from './boards.js';
import { ORGAN_AT, ENGINE } from './booths.js';

const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));
const NEAR = 3; // so many horses are drawn with every curl
const canvas = document.querySelector('.world');
// how much is made, from 0 to 1: the page shows a small fair while it waits, see _includes/loader.html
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
    jobs = ahead(),
    dice = random(77),
    eye = camera(),
    under = camera();
  const rows = nameRows.filter(Boolean),
    hung = hangers(rows),
    round = chairs(hung);
  const people = crowd(fine ? 190 : 64, dice, [
    [ORGAN_AT.at[0] + 0.7, ORGAN_AT.at[2] + 5.5, Math.PI + ORGAN_AT.turn, 7],
    [ENGINE.at[0] + 1.4, ENGINE.at[2] + 5.4, Math.PI + ENGINE.turn, 5],
    [36.4, -18.6, 1.7, 3],
    [15, 27, 3.6, 5],
    [-13, 28, 2.7, 6],
    [-20, 26, 2.4, 6],
  ]);
  const horses = [];
  for (const [r, n] of [[5.75, 12], [4.15, 9]]) for (let i = 0; i < n; i++) horses.push({ r, a: ((i + (r > 5 ? 0 : 0.5)) / n) * TAU, step: i * 2.1 + r, size: r > 5 ? 1.02 : 0.9 }); // prettier-ignore

  const joints = posing(kit, { ride: 1, carousel: 1, wheel: 1, hung: hung.length, band: 3, gear: 2, pair: JOINTS.length, cabin: WHEEL_AT.cabins, horse: horses.length, people: people.length }); // prettier-ignore
  const at = joints.of;
  sofar(0.08);
  await breath();
  const fair = fairground({ ride: at('ride'), carousel: at('carousel'), wheel: at('wheel'), band: at('band'), gears: at('gear') }, fine); // prettier-ignore
  await breath();
  await loaded;
  // the letters, their lamps, and the chairs that hang with them
  const mine = lampList(),
    bulb = (p, how) => mine.add(p, how);
  const spots = hung.filter((h) => !h.chair).map((h, i) => ({ joint: at('hung', i), size: h.size, long: h.long }));
  const named = await slowly(letters(rows, spots, { fine, bulb })),
    seats = solids();
  hung.forEach((h, i) => {
    if (h.chair) seat(seats, fair.lines, at('hung', i), h, { fine, empty: h.empty });
    else letterChains(fair.lines, at('hung', i), h, named.wide[i]);
  });
  const riders = hung.findIndex((h) => h.empty);
  sofar(0.3);
  await breath();
  const lamped = [...fair.lamps, ...mine.all],
    MAP = fine ? 192 : 128;
  const shapes = {};
  for (const [name, make] of Object.entries({
    fair: () => fair.s,
    name: () => named.s,
    seats: () => seats,
    horse: () => horse(fine ? 1 : 0),
    leader: () => horse(fine ? 2 : 1),
    walker: () => walker(fine),
    cabin: () => { const y = { s: solids(), fine }; cabin(y); return y.s; },
    pair: () => pairShape(fine, at('pair')),
  })) {
    shapes[name] = mesh(gl, make());
    await breath();
  } // prettier-ignore
  sofar(0.5);
  const parts = {
    tile: tile(kit, { fine }),
    film: fine ? film(kit) : null,
    solid: solid(kit, fine),
    shadow: shadow(kit),
    sky: heaven(kit, fine),
    ground: ground(kit, fine),
    lines: lines(kit, { fine, list: fair.lines }),
    lamps: lamps(kit, { fine, list: lamped, map: glowMap(lamped, fair.shades, MAP), size: MAP }),
    dust: dust(kit, { fine, most: fine ? 900 : 160 }),
    boards: boards(kit, { fine }),
  };
  await breath();
  await kit.ready();
  sofar(0.75);
  parts.tile.make();
  await breath();
  let sheet;
  jobs.add(
    function* () {
      const e = yield* ornament(fine ? 2048 : 1024);
      sheet = kit.texture();
      gl.bindTexture(gl.TEXTURE_2D, sheet);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, e);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fine ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR_MIPMAP_NEAREST); // prettier-ignore
      e.width = e.height = 0;
    },
    { at: 0 },
  );
  await jobs.hurry((j) => j.at === 0);
  sofar(0.9);
  if (new URLSearchParams(location.search).has('u')) {
    const n = Object.fromEntries(Object.entries(shapes).map(([k, v]) => [k, Math.round(v.triangles)]));
    n.all = n.fair + n.name + n.seats + n.pair + n.horse * horses.length + n.walker * people.length + n.cabin * 12;
    window.counted = { ...n, lamps: lamped.length, lines: fair.lines.length };
  }

  const cards = [...document.querySelectorAll('[data-board]')].map((e) => ({
    e,
    kind: e.dataset.board,
    angle: 0,
    way: 0,
    tickets: [...e.querySelectorAll('[data-ticket]')],
  }));
  document.documentElement.style.setProperty('--hook', `${-HOOK}px`);
  const cast = directions(joints, { ride: round, people, horses }),
    rings = new Float32Array(32),
    big = new Float32Array(40);
  let since = 0, // seconds since the ride was first seen
    again = false,
    lever = 0,
    ended = 0,
    seen1 = null,
    dt1 = 0;

  const plan = {
    *size() {
      parts.film?.size(canvas.width, canvas.height);
      yield;
      for (const c of cards) {
        c.e.style.rotate = '';
        const r = c.e.getBoundingClientRect(),
          mid = r.top + r.height / 2;
        Object.assign(c, { x: r.left + r.width / 2, y: mid + scrollY, w: r.width, h: r.height });
        c.cuts = c.tickets.slice(1).map((t) => mid - t.getBoundingClientRect().top);
        // the second one hangs from the first
        const last = cards[cards.indexOf(c) - 1];
        c.gap = last && last.e.parentNode === c.e.parentNode ? c.y - c.h / 2 - last.y - last.h / 2 : 1e4;
        if (c.tickets.length) {
          const first = c.tickets[0].getBoundingClientRect(),
            end = c.tickets.at(-1).getBoundingClientRect();
          c.cuts.push(mid - first.top, mid - end.bottom);
        }
      }
    },
    async warm() {
      sofar(1);
    },
    level() {
      parts.film?.size(canvas.width, canvas.height);
    },
    jump(s) {
      since = s.from ?? (s.u > 0.02 || s.held || s.calm ? 9 : since);
      round.start(since, extra(s.u));
      lever = 0;
    },
    step(s, dt) {
      if (again && s.u < 0.02) {
        since = 0;
        round.start(0);
        again = false;
      }
      dt1 = dt;
      if (window.loading?.on) return;
      // whoever scrolls at once doesn't wait for the ride: it is open before they are past it
      const quick = since < OPENING && s.u > 0.03 ? 2.6 : 1;
      since += dt * quick;
      round.extra = extra(s.u);
      round.step(dt * quick);
      // the boards swing out when the page goes fast, all of them by the same rule as the chairs
      for (const c of cards) {
        const want = 0.05 * Math.tanh(s.speed * 0.5) + 0.004 * Math.sin(s.t * 0.9 + c.h);
        c.way += ((want - c.angle) * 34 - c.way * 3.2) * dt;
        c.angle += c.way * dt;
        const near = Math.abs(c.y - scrollY - s.H / 2) < s.H / 2 + c.h / 2 + 200;
        if (near && !s.calm) c.e.style.rotate = `${(-c.angle).toFixed(4)}rad`;
      }
      lever += ((round.stopped > 0 ? 1 : 0) - lever) * Math.min(1, dt * 9);
    },
    tap(s) {
      if (round.brake()) noise('brake');
    },
    press(s) {
      plan.tap(s);
    },
    change() {
      noise('app');
    },
    draw,
  };
  // more speed in the chair, and at the end, seen from above
  function extra(u) {
    return Math.max(during(u, 0.2, 0.4) * (1 - during(u, 0.7, 0.9)) * 0.5, during(u, 3.4, 3.8));
  }

  function look({ W, H, u }) {
    const chair = seated(round.pose(riders, -Math.PI / 2), hung[riders].long),
      w = way(u, W / H, { turn: round.turn, chair, start: ease((since - 0.55) / 1.9) });
    eye.near = under.near = w.near;
    eye.far = under.far = 900;
    eye.set(w.at, w.turn, w.lift, w.high, W / H, w.roll);
    under.set([w.at[0], w.at[1], w.at[2]], w.turn, w.lift, w.high, W / H, w.roll);
    return w;
  }

  function draw(s) {
    const { u } = s,
      light = hour(u);
    cast.act({ t: s.t, u, dt: dt1, on: 1, lever, beat: Math.max(0, Math.sin(s.t * 7)), wave: u > 3.7, eye: eye.at });
    dt1 = 0;
    const w = look(s);
    joints.send();
    // letters light up one after the other while they fly out
    const lit = ease((since - 0.2) / 1.1) * 1.05,
      crownOn = clip(0.35 + since / 0.9);
    const lampsNow = light.power;
    const one = (i, p, reach, c, k) => {
      big.set([...p, reach], i * 8);
      big.set(c.map((v) => v * k * lampsNow), i * 8 + 4); // prettier-ignore
    };
    const warm = [1, 0.55, 0.22];
    one(0, [0, 9.2, 0], 8, warm, 2.3 * crownOn);
    one(1, [WHEEL_AT.at[0], WHEEL_AT.at[1], WHEEL_AT.at[2]], 10, warm, 1.1);
    one(2, [CAROUSEL.at[0], 4, CAROUSEL.at[2]], 6, [1, 0.6, 0.27], 2.2);
    one(3, [ORGAN_AT.at[0] - 0.3, 2.4, ORGAN_AT.at[2] + 2.6], 4, [1, 0.62, 0.3], 1.9);
    one(4, [ENGINE.at[0] + 0.1, 3.6, ENGINE.at[2] + 1.6], 4, [1, 0.6, 0.28], 2.1);
    const base = {
      ...light,
      time: s.t,
      tile: parts.tile.t,
      poses: joints.t,
      first: 0,
      parts: 0,
      sheet,
      glow: parts.lamps.glow,
      stuff,
      big,
      rings,
      reach: 999,
      crownOn,
      named: lit,
      note: Math.max(0, Math.sin(s.t * 7)),
      turned1: round.turn,
      crown: [0, 9.4, 0],
      wind: 0,
    };
    const from = (e, over) => ({
      ...base,
      rows: e.rows,
      eye: over < 0 ? [e.at[0], -e.at[1], e.at[2]] : e.at,
      front: e.front,
      right: e.right.map((v) => v * e.across),
      up: e.up.map((v) => v * e.high),
      right1: e.right,
      up1: e.up,
      dots: canvas.height / (2 * e.high),
      tall: canvas.height,
      over,
    });
    const things = (v) => {
      const some = (name, first, many) => {
        kit.use(parts.solid, { ...v, first, parts: many > 1 ? 1 : 0 });
        shapes[name].draw(many);
      };
      if (since < 99) some('name', 0, 1);
      some('seats', 0, 1);
      some('pair', 0, 1);
      some('leader', at('horse'), NEAR);
      some('horse', at('horse') + NEAR, horses.length - NEAR);
      some('walker', at('people'), people.length);
      some('cabin', at('cabin'), WHEEL_AT.cabins);
      some('fair', 0, 1);
    };
    const scene = (v, puddles) => {
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      things(v);
      if (puddles) parts.ground({ ...v, under: parts.film?.under.t ?? parts.tile.t, size: [canvas.width, canvas.height] });
      kit.use(parts.sky, v);
      kit.fill();
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      if (puddles) {
        // what hangs on the ride throws its shadow on the ground
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        kit.use(parts.shadow, { ...v, dark: [0.004, 0.003, 0.006, light.dark * crownOn] });
        shapes.name.draw();
        shapes.seats.draw();
      }
      parts.lines(v);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      parts.lamps.draw(v);
    };
    const words = (v) => {
      for (const c of cards) {
        const y = c.y - scrollY;
        if (y - c.h / 2 > s.H + 60 || y + c.h / 2 < -60) continue;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        parts.boards.draw({ ...c, y }, { W: s.W, H: s.H, v: { ...v, card: light.card }, sharp: canvas.height / s.H, loud: 0 }); // prettier-ignore
      }
    };
    kit.onto(null);
    if (parts.film) {
      const f = parts.film;
      kit.onto(f.under);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      scene(from(eye, -1), false);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, f.under.t);
      kit.onto(f.main);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const v = from(eye, 1);
      scene(v, true);
      parts.dust(v);
      f.show({ much: 0.09, time: s.t, lens: { near: eye.near, far: eye.far, focus: 14, open: 0.0008 } });
      words(v);
    } else {
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const v = from(eye, 1);
      // the words first, nearer than all: what lies behind them costs nothing then
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.ALWAYS);
      gl.depthMask(true);
      words(v);
      scene(v, true);
      if (w.at[1] < 12) parts.lamps.draw(v, 1);
      parts.dust(v);
    }
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    seen1 = w;
  }
  await drive(gl, canvas, plan);
  document.querySelector('[data-again-from-top]')?.addEventListener('click', () => (again = true));
  void [times, OF, ended, seen1];
}
