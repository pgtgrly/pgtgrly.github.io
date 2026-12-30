/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A funfair at dusk, seen from the chair ride. Ten letters hang round its pole like a shut umbrella; it starts to turn, and a
// name opens over your head. Then the empty chair takes you round over the fair, and on to everything that turns there.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { clip, ease, random, TAU } from './paintbox.js';
import { list, nameRows } from './words.js';
import { loaded } from './faces.js';
import { drive, drawnAll } from './drive.js';
import { camera } from './eye.js';
import { way, during, seated } from './path.js';
import { hour } from './hours.js';
import { film } from './film.js';
import { tile } from './tile.js';
import { ornament } from './paint.js';
import { solids, mesh } from './solids.js';
import { solid, stuff } from './stuff.js';
import { fairground } from './fair.js';
import { cabin, CAROUSEL, WHEEL_AT } from './rides.js';
import { letters } from './name.js';
import { hangers, ride as chairs, OPENING } from './ride.js';
import { horse } from './horse.js';
import { walker, seat, letterChains, crowd } from './folk.js';
import { pairShape, JOINTS } from './pair.js';
import { directions, inside } from './cast.js';
import { poses as posing } from './poses.js';
import { heaven } from './sky.js';
import { ground } from './ground.js';
import { lamps, glowMap, lampList } from './lamps.js';
import { lines } from './lines.js';
import { dust } from './dust.js';
import { boards, HOOK } from './boards.js';
import { puffs } from './puffs.js';
import { flakes } from './flakes.js';
import { playing } from './playing.js';
import { ORGAN_AT, ENGINE, OFFICE, CHIMNEY } from './booths.js';

const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));
// where people stroll: under the ways of the eye, so that there is somebody below it
const WAYS = [
  [-8, -15.5, -21, -21],
  [-9, -23, -18, -15.5],
  [-8.5, -19.5, -2.5, -34],
  [-3, -30.6, 20, -33],
  [-4, -34, 10.6, -37],
  [21.4, -38, 31, -33],
  [3, -28.6, 14, -31],
  [35, -10, 47, -15.4],
  [30, -25, 47, -29],
  [27, -9, 30, 14],
];
const BEAT = 0.26, // seconds, an eighth of the waltz
  ROUND = [4, 9, 11, 8, 11, 9, 5, 10, 12, 9, 12, 10, 3, 8, 11, 13, 11, 8, 4, 9, 7, 5, null, null]; // which pipe
const PAINTS = [
  [1, 0.12, 0.06],
  [0.1, 0.75, 0.55],
  [1, 0.3, 0.55],
  [0.2, 0.42, 1],
  [1, 0.8, 0.2],
];
const NEAR = 3, // so many horses are drawn with every curl
  CLOSE = 26; // and so many visitors with a face
const canvas = document.querySelector('.world');
// how much is made, from 0 to 1, for the loader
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
  const people = crowd(
    fine ? 340 : 160,
    dice,
    [
      [ORGAN_AT.at[0] + 0.7, ORGAN_AT.at[2] + 5.5, Math.PI + ORGAN_AT.turn, 7],
      // on both sides of the engine: nobody stands in front of Fetch
      [ENGINE.at[0] + 4.8, ENGINE.at[2] + 5, Math.PI + ENGINE.turn, 2.6],
      [ENGINE.at[0] - 4.6, ENGINE.at[2] + 5.4, Math.PI + ENGINE.turn, 2.6],
      [36.2, -24.2, 1.3, 2.6],
      [37.6, -15.8, 2.1, 1.8],
      [2.6, -34.4, 3.1, 6],
      [15, 27, 3.6, 5],
      [-13, 28, 2.7, 6],
      [-20, 26, 2.4, 6],
    ],
    WAYS,
  );
  const horses = [];
  for (const [r, n] of [[5.75, 12], [4.15, 9]]) for (let i = 0; i < n; i++) horses.push({ r, a: ((i + (r > 5 ? 0 : 0.5)) / n) * TAU, step: i * 2.1 + r, size: r > 5 ? 1.02 : 0.9 }); // prettier-ignore

  const joints = posing(kit, { ride: 1, carousel: 1, wheel: 1, hung: hung.length, band: 3, gear: 2, pair: JOINTS.length, cabin: WHEEL_AT.cabins, horse: horses.length, people: people.length }); // prettier-ignore
  const at = joints.of;
  sofar(0.08);
  await breath();
  const fair = await slowly(fairground({ ride: at('ride'), carousel: at('carousel'), wheel: at('wheel'), band: at('band'), gears: at('gear') }, fine)); // prettier-ignore
  await breath();
  await loaded;
  // the letters, their lamps, and the chairs that hang with them
  const mine = lampList(),
    bulb = (p, how) => mine.add(p, how);
  const spots = hung
    .filter((h) => !h.chair)
    .map((h, i) => ({ joint: at('hung', i), size: h.size, long: h.long }));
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
    walker: () => walker(0),
    neighbour: () => walker(fine ? 2 : 1),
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
    sky: heaven(kit, fine),
    ground: ground(kit, fine),
    lines: lines(kit, { fine, list: fair.lines }),
    lamps: lamps(kit, {
      fine,
      list: lamped,
      map: glowMap([...lamped, ...fair.inside], fair.shades, MAP),
      size: MAP,
    }),
    dust: dust(kit, { fine, most: fine ? 900 : 160 }),
    boards: boards(kit, { fine }),
    steam: puffs(kit, { fine, most: fine ? 140 : 44 }),
    paper: flakes(kit, { fine, most: fine ? 420 : 130 }),
  };
  const show = playing(kit, {
    level: fine ? 'full' : 'light',
    // when a word pops every lamp of the fair dims, and comes back
    said: (what, name) => (what === 'pop' && (dim = 0.35), noise(`${name}-${what}`)),
  });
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
    n.all =
      n.fair +
      n.name +
      n.seats +
      n.pair +
      n.horse * horses.length +
      n.neighbour * CLOSE +
      n.walker * (people.length - CLOSE) +
      n.cabin * 12;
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
    lever = 0, // how far the brake is on
    dim = 1, // how bright all lamps are
    on = 1, // how fast everything turns
    off = 0, // seconds that the engine still stands
    loud = 0, // seconds that all pipes of the organ still sound
    beat = 0, // of the last note, 1 when it starts
    last = -1, // the last note that was blown
    there = 0, // seconds since the visitor is at the top of the wheel
    pulls = 0,
    late = 0, // before that many seconds nothing closes
    s0 = null,
    dt1 = 0;
  const paint = Array.from({ length: 8 }, () => ({ c: [1, 1, 1], k: 0, at: 0 }));

  const plan = {
    *size(s) {
      s0 = s;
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
        const stage = c.e.querySelector('[data-show]')?.getBoundingClientRect();
        if (stage) {
          c.show = { x: stage.left + stage.width / 2, y: stage.top + scrollY + stage.height / 2 };
          Object.assign(c.show, { w: stage.width, h: stage.height });
          show.fit(stage.width, stage.height);
        }
        if (c.tickets.length) {
          const first = c.tickets[0].getBoundingClientRect(),
            end = c.tickets.at(-1).getBoundingClientRect();
          c.cuts.push(mid - first.top, mid - end.bottom);
        }
      }
    },
    // every kind of picture once, one dot large: a card builds what it needs on the first use, and that is better done now
    async warm() {
      sofar(1);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, 1, 1);
      parts.steam.blow([0, 2, 0]);
      parts.paper.throw([0, 9, 0], s0.t);
      // the parts one after the other, and the whole of it at each stop
      for (let only = 0; only < 9; only++) {
        draw({ ...s0, u: 2, gone: true, only });
        await drawnAll(gl);
      }
      for (const u of [1, 2, 3, 4]) {
        draw({ ...s0, u, gone: true });
        await drawnAll(gl);
      }
      // and every toy, last the one that is seen first, so that its letters are there
      for (const app of [...list.filter((a) => a !== s0.app), s0.app]) {
        show.change(app);
        show.step(0.02, 0, 0);
        draw({ ...s0, u: 2, gone: true });
        await drawnAll(gl);
      }
      show.change(null);
      parts.paper.clear();
      gl.disable(gl.SCISSOR_TEST);
    },
    level() {
      parts.film?.size(canvas.width, canvas.height);
    },
    jump(s) {
      since = s.from ?? (s.u > 0.02 || s.held || s.calm ? 9 : since);
      round.start(since, extra(s.u));
      lever = there = 0;
      dim = on = 1;
      for (const h of hung) h.shut = 0;
    },
    step(s, dt) {
      if (again && s.u < 0.02) {
        since = 0;
        round.start(0);
        again = false;
      }
      dt1 += dt;
      if (window.loading?.on) return;
      // whoever scrolls at once doesn't wait for the ride: it is open before they are past it
      const quick = since < OPENING && s.u > 0.03 ? 2.6 : 1,
        before = since;
      since += dt * quick;
      if (before < 1.15 && since >= 1.15 && s.u < 0.6) party(s.t, 0.6);
      round.extra = extra(s.u);
      round.step(dt * quick);
      evening(s, dt);
      // the boards swing out when the page goes fast, all of them by the same rule as the chairs
      for (const c of cards) {
        const want = 0.05 * Math.tanh(s.speed * 0.5) + 0.004 * Math.sin(s.t * 0.9 + c.h);
        c.way += ((want - c.angle) * 34 - c.way * 3.2) * dt;
        c.angle += c.way * dt;
        const near = Math.abs(c.y - scrollY - s.H / 2) < s.H / 2 + c.h / 2 + 200;
        if (near && !s.calm) c.e.style.rotate = `${(-c.angle).toFixed(4)}rad`;
      }
      lever += ((round.stopped > 0 || off > 0 ? 1 : 0) - lever) * Math.min(1, dt * 9);
      off = Math.max(0, off - dt);
      on += ((off > 0 ? 0 : 1) - on) * Math.min(1, dt * (off > 0 ? 4 : 1.6));
      dim += ((off > 0 ? 0.12 : 1) - dim) * Math.min(1, dt * (off > 0 ? 6 : 1.5));
      music(s, dt);
      parts.steam.step(dt);
      for (const p of paint) if (p.k) p.k = Math.min(1, p.k + dt * 1.6);
      const seen = played(s);
      if (!seen) return;
      if (show.now !== (s.app?.slug ?? '')) {
        show.now = s.app?.slug ?? '';
        show.change(s.app);
        if (s.calm || s.held) show.settle();
      }
      if (!s.calm) show.step(dt, seen.k, s.speed);
    },
    tap(s, x, y) {
      const seen = played(s);
      if (seen) {
        const a = (x - seen.c.show.x) / seen.c.show.w + 0.5,
          b = (y - seen.y) / seen.c.show.h + 0.5;
        if (a > 0 && a < 1 && b > 0 && b < 1) return show.tap(a, b);
      }
      touch(s);
    },
    press: touch,
    change() {
      noise('app');
    },
    draw,
  };

  // the counter with the apps, while it is in the window: how far it has come through it, from 0 to 1
  function played(s) {
    const c = cards.find((q) => q.show);
    if (!c) return null;
    const y = c.show.y - scrollY;
    return y < -c.show.h || y > s.H + c.show.h * 0.5 ? null : { c, y, k: clip(1 - y / s.H) };
  }
  // A finger sets something off, and what depends on where the page is: the organ, the engine, the roll of tickets, the brake
  function touch(s) {
    if (s.u > 0.8 && s.u < 1.5) {
      loud = 0.9;
      noise('loud');
    } else if (s.u >= 1.5 && s.u < 2.5) {
      if (off > 0) return;
      off = 1.1;
      noise('lever');
    } else if (s.u >= 2.5 && s.u < 3.4) {
      const at = inside(OFFICE, [0, 2, 1.5]);
      parts.paper.throw(at, s.t, { many: fine ? 90 : 40, out: 2.6, up: 6.5, ticket: true });
      noise('tickets');
    } else if (there > late + 0.1) {
      // everything was dark: from the beginning
      late = there + 6;
      since = Math.max(since, OPENING);
      party(s.t, 1);
      noise('open');
    } else if (round.brake()) {
      late = there + 6;
      // each pull paints the lamps of one more ring round the ride
      const p = paint[pulls % 7];
      Object.assign(p, { c: PAINTS[pulls % PAINTS.length], k: 0.01 });
      pulls++;
      noise('brake');
    }
  }
  const party = (t, k) => parts.paper.throw([0, 11.4, 0], t, { many: Math.round((fine ? 420 : 130) * k), out: 9, up: 7, round: 2.6 }); // prettier-ignore
  // At the top of the wheel the evening ends: the letters go out one after the other and hang down, then the last lamp
  function evening(s, dt) {
    const last1 = hung.filter((h) => !h.chair).length;
    there = s.u > 3.96 && !s.calm ? there + dt : 0;
    if (!there) late = 6;
    hung.forEach((h, i) => {
      const from = late + (h.chair ? 0.2 * (i % 9) : (last1 - 1 - i) * 0.42),
        want = there > from ? 1 : 0;
      if (want && !h.shut && !h.chair) noise('out');
      h.shut = want ? Math.min(1, (h.shut ?? 0) + dt * 1.4) : Math.max(0, (h.shut ?? 0) - dt * 0.9);
    });
  }
  // The organ plays a round of its own, and every note is a puff out of its pipe
  function music(s, dt) {
    const n = Math.floor(s.t / BEAT),
      close = s.u > 0.5 && s.u < 1.6;
    beat = Math.max(0, beat - dt * 4.5);
    loud = Math.max(0, loud - dt);
    if (n === last) return;
    last = n;
    const pipe = ROUND[n % ROUND.length];
    if (pipe === null && !loud) return;
    beat = 1;
    if (!close) return;
    const all = loud ? fair.steam.filter((_, i) => i % 2 === n % 2) : [fair.steam[pipe]];
    for (const p of all) parts.steam.blow(p, loud ? { size: 0.36, speed: 4.6, life: 2.4, thick: 1 } : {});
    if (n % 6 === 0)
      parts.steam.blow(inside(ENGINE, CHIMNEY), { size: 0.3, speed: 1.6, life: 2.6, thick: 0.5 });
  }
  // more speed in the chair, and at the end, seen from above
  function extra(u) {
    return Math.max(during(u, 0.2, 0.4) * (1 - during(u, 0.7, 0.9)) * 0.5, during(u, 3.4, 3.8));
  }

  function look({ W, H, u }) {
    const chair = seated(round.pose(riders, -Math.PI / 2), hung[riders].long),
      w = way(u, W / H, { turn: round.turn, chair, start: ease((since - 0.35) / 1.55) });
    eye.near = under.near = w.near;
    eye.far = under.far = 900;
    eye.set(w.at, w.turn, w.lift, w.high, W / H, w.roll);
    under.set([w.at[0], w.at[1], w.at[2]], w.turn, w.lift, w.high, W / H, w.roll);
    return w;
  }

  function draw(s) {
    const { u } = s,
      light = hour(u);
    const w = look(s);
    cast.act({ t: s.t, u, dt: dt1, on, lever, beat, wave: u > 3.7, eye: eye.at });
    dt1 = 0;
    joints.send();
    // letters light up one after the other while they fly out
    const lit = ease((since - 0.2) / 1.1) * 1.05,
      crownOn = clip(0.35 + since / 0.9);
    for (const [i, p] of paint.entries()) rings.set([...p.c, p.k], i * 4);
    // the evening closes: letter by letter, and with the last one the whole fair
    const letters1 = hung.filter((h) => !h.chair),
      gone = letters1.reduce((n, h) => n + h.shut, 0) / letters1.length,
      night = gone > 0.999 ? Math.min(1, (there - late - letters1.length * 0.42) / 2.2) : 0;
    const lampsNow = light.power * dim * (1 - 0.35 * gone) * (1 - 0.93 * clip(night));
    const one = (i, p, reach, c, k) => {
      big.set([...p, reach], i * 8);
      big.set(c.map((v) => v * k * lampsNow), i * 8 + 4); // prettier-ignore
    };
    const warm = [1, 0.55, 0.22];
    // from above, the crown would outshine the name
    one(0, [0, 9.2, 0], 8, warm, (fine ? 0.85 : 2.3) * crownOn * (1 - 0.6 * during(u, 3.3, 3.8)));
    one(1, [WHEEL_AT.at[0], WHEEL_AT.at[1], WHEEL_AT.at[2]], 10, warm, 1.1);
    one(2, [CAROUSEL.at[0], 4, CAROUSEL.at[2]], 6, [1, 0.6, 0.27], 2.2);
    one(3, [ORGAN_AT.at[0] - 0.3, 2.4, ORGAN_AT.at[2] + 2.6], 4, [1, 0.62, 0.3], 1.9);
    one(4, [ENGINE.at[0] + 0.1, 3.6, ENGINE.at[2] + 1.6], 4, [1, 0.6, 0.28], 2.1);
    const base = {
      ...light,
      power: lampsNow,
      now: s.t,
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
      crownOn: crownOn * (night > 0.98 ? 0 : 1),
      named: lit * (1 - gone * 1.02),
      note: beat,
      loud: loud > 0 ? 1 : 0,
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
      some('neighbour', at('people'), CLOSE);
      some('walker', at('people') + CLOSE, people.length - CLOSE);
      some('cabin', at('cabin'), WHEEL_AT.cabins);
      some('fair', 0, 1);
    };
    // under this row of the picture there is no sky, from 0 at the bottom to 1
    const horizon = ({ lift, roll, high, at: [, y] }) => {
      const side = Math.abs((high * canvas.width) / canvas.height / Math.cos(lift) * Math.sin(roll)); // prettier-ignore
      return clip(0.47 - (0.5 * (Math.tan(lift) + side + y / 500)) / (high * Math.cos(roll)));
    };
    // before the first picture each part is drawn alone once
    let part = 0;
    const turn = () => s.only === undefined || s.only === part++;
    const scene = (v, puddles) => {
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      if (turn()) things(v);
      if (turn()) parts.paper.draw(v, s.t);
      if (puddles && turn())
        parts.ground({
          ...v,
          under: parts.film?.under.t ?? parts.tile.t,
          size: [canvas.width, canvas.height],
        });
      const low = s.gone || fine ? 0 : horizon(w) * canvas.height;
      if (low < canvas.height && turn()) {
        if (low) gl.enable(gl.SCISSOR_TEST);
        if (low) gl.scissor(0, low, canvas.width, canvas.height - low);
        kit.use(parts.sky, v);
        kit.fill();
        if (low) gl.disable(gl.SCISSOR_TEST);
      }
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      if (turn()) parts.lines(v);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      if (puddles && u > 0.5 && u < 2.2 && turn()) parts.steam.draw(v);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      if (turn()) parts.lamps.draw(v);
    };
    // a board costs only the part of the window that it covers
    const cut = (x, y, w2, h2) => {
      const k = canvas.height / s.H,
        x0 = clip((x - w2) / s.W) * canvas.width,
        y0 = clip(1 - (y + h2) / s.H) * canvas.height;
      gl.scissor(x0, y0, Math.min(2 * w2 * k, canvas.width - x0) + 1, clip(1 - (y - h2) / s.H) * canvas.height - y0 + 1); // prettier-ignore
    };
    const words = (v) => {
      if (!turn()) return;
      if (!s.gone) gl.enable(gl.SCISSOR_TEST);
      for (const c of cards) {
        const y = c.y - scrollY;
        if (!s.gone && (y - c.h / 2 > s.H + 60 || y + c.h / 2 < -60)) continue;
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        const w1 = { ...v, card: light.card };
        parts.boards.draw({ ...c, y }, { W: s.W, H: s.H, v: w1, sharp: canvas.height / s.H, loud: loud && c.kind === 'book' ? 1 : 0, cut: s.gone ? null : cut }); // prettier-ignore
        if (c.show) show.draw({ x: c.show.x, y: c.show.y - scrollY, W: s.W, H: s.H, swing: [c.angle, c.x - c.show.x, c.show.y - c.y + c.h / 2 + HOOK], v: w1 }); // prettier-ignore
      }
      if (!s.gone) gl.disable(gl.SCISSOR_TEST);
    };
    kit.onto(null);
    if (parts.film) {
      const f = parts.film;
      gl.depthMask(true);
      kit.onto(f.under);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      scene(from(eye, -1), false);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, f.under.t);
      gl.generateMipmap(gl.TEXTURE_2D);
      kit.onto(f.raw ?? f.main);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const v = from(eye, 1);
      scene(v, true);
      if (turn()) parts.dust(v);
      f.develop();
      f.show({ much: 0.04, time: s.t, lens: { near: eye.near, far: eye.far, focus: 14, open: 0.0007 } });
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
      if (w.at[1] < 12 && s.only === undefined) parts.lamps.draw(v, 1);
      if (turn()) parts.dust(v);
    }
    gl.disable(gl.BLEND);
    gl.depthMask(true);
  }
  await drive(gl, canvas, plan);
  document.querySelector('[data-again-from-top]')?.addEventListener('click', () => (again = true));
}
