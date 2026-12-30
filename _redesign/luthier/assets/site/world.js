/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One evening in the workshop, from the first tone to the last. Three places follow each other:
//   the sheet    it sings on the bench, the toys play on it, and a plane goes over it          (stops 0 and 1)
//   the plank    a new sheet fills the window, and has a sound hole. The way goes through it   (stop 2)
//   the violin   first from inside (stop 3), then out through the hole, along the strings, and back until all of it is there
// The same sand serves all three. How far the page has gone is the pitch.
import { clip, ease, mix, max, min, hypot, sin, cos, abs, random, PI } from './paintbox.js';
import { level } from './stage/levels.js';
import { quads } from './stage/swarm.js';
import { apps } from './apps.js';
import { nameRows } from './words.js';
import { workshop } from './shop.js';
import { timber } from './timber.js';
import { plate as sheetOf } from './plate.js';
import { sand as sandOn, SHEET } from './sand.js';
import { lettered, strewn } from './letters.js';
import { seen, pose, fitted, way } from './view.js';
import { bench, bow, paintWall, paintRoof, BENCH } from './bench.js';
import { fiddle, holeSheet, HOLE, HALL_SUN, GROUND, mote, TOP } from './fiddle.js';
import { boards, drawing, UNIT } from './boards.js';
import { games } from './games.js';
import { plane, PLANE } from './plane.js';
import { crew } from './crew.js';
import { at, on, spin, scaled, unit, moved } from './solids.js';

const HERE = at(0, 0, 0),
  LAMP = unit([-0.74, 0.5, 0.3]),
  DUSK = unit([0.5, 0.35, -0.8]),
  NIGHT = [0.05, 0.045, 0.09],
  BLUE = [0.03, 0.06, 0.42];
// the pitches that make the finest figures, low to high
const RISE = [2.63, 4.73, 7.98, 12.29, 16.33, 21.29, 26.91, 33.2, 45.64],
  TALKS = [26.91, 12.29, 45.64, 9.49, 33.2, 18.6];
const BIG = 1.24, // so much larger than they were built
  EVERY = 6.4, // seconds until the bow is drawn again when nobody does anything
  OPENING = [[1.5, 12.29], [2.35, 26.91], [3.2, 45.64], [4, 0]]; // prettier-ignore
// how the finished violin stands on the bench
const STANDS = on(at(-1.6, BENCH + 6.45, -5, 0.44), spin(PI / 2, 0, 0));

// the room as the violin has it: STANDS the other way round
const AWAY = on(
  scaled(1 / 0.44, 1 / 0.44, 1 / 0.44),
  spin(-PI / 2, 0, 0),
  at(-STANDS[3], -STANDS[7], -STANDS[11]),
);

export function world(kit, held) {
  const full = level.now === 'full',
    shop = workshop(kit, full),
    plate = sheetOf(),
    many = full ? 14000 : 6000,
    size = full ? 0.105 : 0.15,
    grains = quads(kit.gl, { most: many, parts: [4] });
  let sand, name, wide, loose, places, who, stick, violin, ship, play, paths; // prettier-ignore
  const wood = boards(shop, full);
  // what goes on
  const now = {
    mode: 'sheet', // where the sand is
    note: 0,
    fresh: 0, // seconds that the wood goes on singing after something has changed
    idle: 0,
    loud: 0,
    bow: 0,
    pull: 0,
    shown: 0, // pictures so far
    busy: false, // something is made between this picture and the next
    show: -1, // seconds since the opening began
    near: 0, // 1: the bare wood fills the window, as the loader leaves it. 0: the first picture
    away: 0, // when the way back from there began, by the clock: a slow device takes no longer for it
    talk: 0,
    peeped: false,
    later: 0, // seconds until the sand has taken in a knock
    soft: false, // the next tone throws nothing about
    look: 0, // seconds that Fetch still tries the echo in the violin
    pluck: 0,
    touched: [],
    ship: -99,
    swept: false,
    calm: false,
  };
  const noise = (what) => document.dispatchEvent(new CustomEvent('noise', { detail: what }));
  const tone = (note, loud) => dispatchEvent(new CustomEvent('tone', { detail: { note, loud } }));

  /* ---- everything that is made ahead ---- */
  // Between two pictures a few ms of it, so that nothing ever stands still for it
  const queue = [];
  const work = (ms, until = 0) => {
    const from = performance.now();
    while (queue.length > until && performance.now() - from < ms) if (queue[0].next().done) queue.shift();
  };
  const needed = [
    function* () { shop.timber(yield* timber()); },
    () => plate.make(),
    function* () { places = yield* bench(shop, full); },
    function* () { who = yield* crew(shop); },
    function* () { stick = yield* bow(shop); },
    function* () { shop.picture(paintWall(shop.wide), 0, 0); yield; },
    function* () { shop.picture(paintRoof(shop.wide), shop.wide / 2, 0); yield; shop.pictures(); },
    function* () {
      sand = sandOn(plate, { most: many, size });
      yield;
      const rows = [{ x: -7.1, y: -7.4, w: 14.2, h: 6.2 }, { x: -7.1, y: 0.5, w: 14.2, h: 8.4 }];
      wide = strewn(lettered(nameRows, rows), many, 0.66);
      yield;
      name = sand.share(wide);
      const dice = random(1737);
      loose = Array.from({ length: many }, () => [(dice() - 0.5) * 15.4, (dice() - 0.5) * 27]);
    },
    function* () { play = yield* games(shop, full, sand); yield; play.change(apps.app); },
    function* () { ship = yield* plane(shop); },
    function* () { shop.holes(128, 128, yield* holeSheet(128, 24)); },
    function* () { violin = yield* fiddle(shop, full); },
  ]; // prettier-ignore

  /* ---- where the camera is ---- */
  function layout(s) {
    const { W, H } = s,
      broad = W > H && W >= 700,
      v = s.frames.map((f) => f.view),
      all = { x: 0, y: 0, w: W, h: H };
    const box = (k, landscape) => (broad ? landscape : { ...v[k] });
    const f = (b, wideAs = 1, high = 1) => ({ box: b, W, H, wide: wideAs, high });
    // the same, said by where the eye is
    const by = ([x, y, z], pitch, yaw, wideAs = 0.95, high = 1.5) => {
      const front = [sin(yaw) * cos(pitch), -sin(pitch), -cos(yaw) * cos(pitch)];
      return pose([x + front[0], y + front[1], z + front[2]], 1, pitch, yaw, f(all, wideAs, high));
    };
    const first = box(0, { x: W * 0.32, y: H * 0.05, w: W * 0.66, h: H * 0.92 }),
      left = { x: W * 0.03, y: H * 0.08, w: W * 0.46, h: H * 0.8 };
    // the last picture has to be whole when the page can't go any further
    const { board: front, high: tall } = s.frames[4],
      last = { x: 0, y: 8, w: W, h: front.y - max(0, tall - H) - 46 };
    const mid = { x: 0, y: H * 0.16, w: W, h: H * 0.68 };
    // the round shoulder of the back stands a little in the way there
    const stage = box(1, left);
    if (!broad) stage.h -= 58;
    const toys = fitted(
      [
        [-8, 0, 2],
        [8, 0, 2],
        [-8.6, 9, -16],
        [10, 11.6, -16],
      ],
      [0, 3, -6],
      54,
      0.5,
      0,
      f(stage),
    );
    paths = {
      broad,
      sheet: way([
        [
          0,
          fitted(
            [
              // a wide window cuts the sheet off below the name, so that the name is large
              [-8.2, 0, broad ? 10.8 : 14.6],
              [8.2, 0, broad ? 10.8 : 14.6],
              [4, 11.9, -17.4],
            ],
            [0, 0, -4],
            66,
            0.76,
            0,
            f(first),
          ),
          true,
        ],
        [0.2, pose([0, 0, -1], 40, 0.62, 0.12, f(all, 15, 15))],
        [0.4, pose([1.2, 0.4, 4.5], 8.2, 0.24, 0.32, f(all, 5.2, 6))],
        [0.56, pose([0.4, 0.5, -1.5], 7.6, 0.17, -0.1, f(all, 5.6, 6))],
        [0.72, pose([-0.4, 1.4, -8.5], 17, 0.24, -0.2, f(mid, 11, 11))],
        [0.9, toys],
        [1, toys, true],
        [1.2, pose([0, 4.6, -8], 46, 0.24, 0.05, f(mid, 19, 17))],
        [1.4, pose([0.6, 4.2, -2], 26, 0.13, 0.24, f(mid, 14, 15))],
        [1.62, pose([0.2, 4.6, 8], 21, 0.2, 0.34, f(mid, 12, 14))],
        [1.9, pose([0, 7, 9], 22, 0.7, 0.3, f(mid, 14, 14))],
      ]),
      // in the violin's own numbers, inside and out
      violin: way([
        [2, pose([0, 3.1, -7], 21, 0.02, 0.1, f(all, 13, 9))],
        [2.42, pose([0.4, 3.1, -7], 20, 0.02, 0.13, f(all, 13, 9))],
        [2.62, pose([-0.9, 2.5, -6], 13.5, -0.06, -0.05, f(all, 11, 9))],
        [2.8, pose([-1.6, 2.7, -6], 14.5, 0.0, -0.06, f(mid, 11.5, 9.4))],
        [2.92, pose([-1.3, 2.9, -6], 17.4, 0.05, 0.04, f(box(3, left), 12.4, 10.4))],
        [3, pose([-1.3, 2.9, -6], 17.4, 0.05, 0.04, f(box(3, left), 12.4, 10.4)), true],
        // up through the sound hole, as somebody climbs out of a hatch: along its slant, and the strings in front
        [3.12, by([-2.6, 3.2, 8.4], -0.2, 0.02, 0.8, 1.2)],
        [3.22, by([-4.7, 4.1, 4.1], -0.42, 0.42)],
        [3.28, by([-4.25, 5.6, 2.5], -0.2, 0.62)],
        [3.35, by([-3.66, 7.15, 1.6], 0.02, 0.6)],
        [3.46, by([-3.3, 9, 2.7], 0.06, 0.32)],
        [3.58, pose([-0.5, 9.6, -7], 9.5, 0.12, 0.12, f(all, 4.4, 5))],
        [3.68, pose([0, 9, -9], 17, 0.55, 0.02, f(all, 9, 12))],
        [3.94, ending(f(last), broad)],
        [4, ending(f(last), broad), true],
      ]),
    };
  }
  function near(v) {
    now.near = v;
    document.documentElement.classList.toggle('near', v > 0.2);
  }
  // The page opens on nothing but wood. Then the way leads back from it until the whole sheet is there, and the workshop
  function front(s) {
    const { W, H } = s,
      q = paths.sheet.at(min(s.u, 1.9));
    if (!now.near) return q;
    const each = min(13 / W, 11.5 / H),
      p = pose([0, 0, -0.4], 20, PI / 2, 0, { box: { x: 0, y: 0, w: W, h: H }, W, H, wide: each * W }),
      r = q.map((v, i) => mix(v, p[i], now.near)),
      far = (v) => v[1] / sin(v[3]);
    // as if somebody walked backwards: the picture gets smaller by the same part in every moment
    r[5] = Math.exp(mix(Math.log(q[5] * far(q)), Math.log(p[5] * 20), now.near)) / far(r);
    return r;
  }
  // the last picture is meant in the room, and its path in the violin
  function ending(frame, broad) {
    const low = broad && frame.H < 620; // no room for the whole neck: the name comes first
    const all = [
      [-8.9, BENCH, 24.4],
      [8.9, BENCH, 24.4],
      [-1.6, low ? 15 : 21.8, -5],
      [-11.2, 4, -2],
      [10.4, 12.6, -7],
    ];
    const q = fitted(all, [0, 3.6, 0], 84, broad ? 0.4 : 0.44, 0, frame),
      [x, y, z] = [q[0] - STANDS[3], q[1] - STANDS[7], q[2] - STANDS[11]].map((v) => v / 0.44);
    return [x, z, -y, q[3] + PI / 2, 0, q[5], q[6], q[7]];
  }

  /* ---- the wood sings ---- */
  function sing(note, spots = now.touched) {
    if (note && abs(note / (now.note || 1e-3) - 1) < 0.012) return;
    if (!note && now.note === 0 && sand.ways) return;
    const jump = !note || now.note <= 0 || abs(Math.log(note / now.note)) > 0.09;
    now.note = note;
    sand.ways = note ? null : name;
    if (!note) {
      const share = () => now.note === 0 && (name = sand.ways = sand.share(marked(wide)));
      // 5 ms, and as many for the tone itself: not both between the same two pictures
      if (now.calm || held) share();
      else setTimeout(share);
    }
    plate.sing(note || 12.29, spots);
    shop.waves(plate.field);
    now.fresh = max(now.fresh, 1.35);
    // sliding along a little is no new tone
    if (jump) sand.burst = now.soft ? 0.12 : 1;
    now.soft = false;
  }
  // Where somebody has knocked the wood can't move any more: a star of sand lies there, and the letters bend round it
  function marked(list) {
    if (!now.touched.length) return list;
    const STAR = 1.2,
      FREE = 2.7;
    const out = list.map((p) => {
      let [x, z] = p;
      for (const [tx, tz] of now.touched) {
        const dx = x - tx * 8,
          dz = z - tz * 14,
          d = hypot(dx, dz) + 0.001;
        if (d > FREE) continue;
        const far = STAR + 0.35 + (FREE - STAR - 0.35) * (d / FREE);
        x = max(-7.7, min(7.7, tx * 8 + (dx / d) * far));
        z = tz * 14 + (dz / d) * far;
      }
      return [x, z];
    });
    const each = Math.round(many * 0.04);
    now.touched.forEach(([x, z], k) => {
      for (let i = 0; i < each; i++) {
        const a = (i % 5) * 1.2566 + 0.3 * k,
          r = STAR * ((i * 0.618034) % 1),
          off = 0.13 * (1 - r / STAR) * (((i * 0.4142) % 1) - 0.5) * 4;
        out[(k * 1721 + i * 83) % out.length] = [
          x * 8 + r * sin(a) + off * cos(a),
          z * 14 - r * cos(a) + off * sin(a),
        ];
      }
    });
    return out;
  }
  // the pitch of this place on the page: it rests on a fine figure, and slides on to the next
  function pitch(u) {
    const q = clip((u - 0.06) / 0.8) * (RISE.length - 1),
      i = min(RISE.length - 2, Math.floor(q)),
      t = ease(clip((q - i - 0.55) / 0.45));
    return RISE[i] * (RISE[i + 1] / RISE[i]) ** t;
  }
  function modeOf(s) {
    if (s.u < 1.66) return 'sheet';
    return s.u < 2.42 ? 'plank' : 'end';
  }
  function decide(s) {
    const mode = modeOf(s);
    if (mode !== now.mode) {
      now.mode = mode;
      now.swept = false;
      sand.sieve();
      now.note = -1;
    }
    if (mode === 'sheet') {
      if (now.show >= 0) return; // the opening has its own pitches
      sing(s.u < 0.045 ? 0 : pitch(s.u));
    } else if (mode === 'plank') sing(TALKS[now.talk % TALKS.length]);
    else {
      // what is left of the sand lies all over the bench, until the violin plays its first tone
      if (now.note === -1 || (now.note === 0 && s.u < 3.62)) {
        now.note = -2;
        now.fresh = 0;
        sand.lay(loose);
      }
      if (s.u > 3.74 && now.note === -2) {
        sing(0);
        noise('pluck');
      }
    }
  }

  /* ---- what is going on ---- */
  const shipAt = (u) => mix(-18.5, 17.5, clip((u - 1.24) / 0.42));
  function step(s, dt) {
    const { u } = s;
    // the first pictures are dear enough, the page itself is laid out in them
    if (queue.length && !now.busy && ++now.shown > 4) {
      now.busy = true;
      setTimeout(() => ((now.busy = false), work(u > 1.5 ? 22 : now.show >= 0 ? 5 : 12)));
    }
    if (now.show >= 0) {
      now.show += dt;
      const i = OPENING.findLastIndex(([t]) => now.show >= t);
      if (i >= 0) sing(OPENING[i][1]);
      if (now.show > 4.8 || u > 0.05) now.show = -1;
    }
    if (now.near && now.away) near(1 - ease(clip((performance.now() - now.away - 400) / 1000)));
    decide(s);
    now.fresh = max(0, now.fresh - dt);
    now.look = max(0, now.look - dt);
    if (now.later > 0 && (now.later -= dt) <= 0 && now.mode === 'sheet') {
      const n = now.note;
      now.note = -1;
      now.soft = true;
      sing(max(0, n));
    }
    // the first time we are in there he can't help it
    if (!now.peeped && !now.calm && violin && u > 2.66 && u < 3.05) ((now.peeped = true), peep());
    now.pluck = max(0, now.pluck - dt);
    now.idle += dt;
    if (now.idle > EVERY && !s.calm)
      ((now.idle = 0), now.mode !== 'sheet' || u < 0.3 ? (now.fresh = 1.1) : 0);
    const moving = clip(abs(s.speed) * 1.6);
    if (moving > 0.1) now.idle = 0;
    let loud = max(now.fresh > 0 ? 1 : 0, now.mode === 'end' ? 0 : moving * 0.8);
    if (now.mode === 'sheet' && u > 0.55 && u < 1.5 && play) {
      const inside = s.frames[1].end - s.frames[1].top,
        progress = clip(s.i < 1 ? (u - 0.55) * 0.5 : inside > 60 ? 0.25 + 0.5 * (s.inside / inside) + (u - 1) * 0.5 : 0.25 + (u - 1)); // prettier-ignore
      play.step(dt, progress, s.speed, said);
      loud = play.kind === 'grains' ? (play.pour ? 0 : max(play.loud, now.fresh > 0 ? 0.8 : 0)) : loud;
    }
    now.loud += (loud - now.loud) * min(1, dt * (loud > now.loud ? 14 : 5));
    if (now.loud < 0.02 && !loud) now.loud = 0;
    // the bow goes there and back as long as something sings
    now.pull += now.loud * dt * 3.1;
    now.bow = sin(now.pull);
    sand.loud = now.loud;
    // close to the grains time goes slower
    const close = now.mode === 'sheet' ? ease(1 - abs(u - 0.48) / 0.2) : 0;
    now.slow = mix(1, 0.3, close);
    if (now.mode === 'sheet') {
      const z = shipAt(u);
      if (u > 1.24 && z !== now.ship) {
        sand.sweep(z + 0.3);
        now.swept = true;
        noise([['plane', { gap: 0.32 }]]);
      } else if (u < 1.2 && now.swept) ((now.swept = false), sand.sieve(), (now.note = -1));
      now.ship = z;
    }
    if (now.mode !== 'end' || u > 3.7) sand.step(dt * now.slow);
    tone(now.mode === 'end' || !now.note ? 24.04 : now.note, now.loud);
  }
  function said(what, power) {
    noise({ land: 'tile', pop: power > 1 ? 'chord' : 'pop', gate: 'gate', fling: 'chord', bounce: 'bead', shatter: 'crack', pour: 'pour', pull: 'hum' }[what] ?? 'knock'); // prettier-ignore
  }

  /* ---- pictures ---- */
  const put = (thing, place, how) => shop.put(thing, place, how);
  const look = (s, eye, more) => ({
    rows: eye.rows,
    eye: eye.at,
    toLamp: LAMP,
    lampAt: [-24, 15, 5],
    lampHot: [3.1, 1.95, 0.98],
    over: [0.2, 0.25, 0.42],
    under: [0.17, 0.09, 0.07],
    toDusk: DUSK,
    dusk: [0.3, 0.42, 0.8],
    haze: NIGHT,
    reach: [700, 80, 170, 0],
    hole: [8, 0, HOLE.z, 1 / 24],
    dots: [s.gl.canvas.width, s.gl.canvas.height],
    mood: [1.3, 0, 1, 1],
    ...more,
  });
  function drawSand(s, eye, own, lampWay, more = {}) {
    const d = grains.data;
    let n = 0;
    for (let i = 0; i < sand.n; i++) {
      if (sand.y[i] < -9) continue;
      const k = n++ * 4;
      d[k] = sand.x[i];
      d[k + 1] = sand.y[i];
      d[k + 2] = sand.z[i];
      d[k + 3] = ((i * 0.618034) % 1) + 0.0001;
    }
    if (!n) return;
    const k2 = hypot(own[0], own[4], own[8]) ** 2;
    const all = {
      ...look(s, eye),
      own: [...own, 1, 0, 0, more.swing ?? 0],
      lampWay,
      toLamp: [0, 1, 2].map((c) => (own[c] * lampWay[0] + own[4 + c] * lampWay[1] + own[8 + c] * lampWay[2]) / k2),
      right: eye.right,
      upright: eye.up,
      ink: BLUE,
      sharp: [60, 0, 0, 0],
      stay: 1,
      ...more,
    }; // prettier-ignore
    const dot1 = (eye.each / s.sharp) * 1;
    shop.sand(grains, n, { ...all, look: [size, 1, 0, dot1] });
    shop.sand(grains, n, { ...all, look: [size, 0, 0, dot1] }, true);
  }
  const blink = (t, off = 0) => ((t + off) % 4.3 < 0.12 ? 0.1 : 1);

  function sheetPlace(s, eye) {
    const { u, t } = s,
      { loud, bow: pull } = now,
      hop = ease((u - 1.08) / 0.16),
      z = shipAt(u),
      stage = ease((u - 0.6) / 0.3) * (1 - hop),
      swing = 0.34 * loud * sin(t * 7) * ease(1 - abs(u - 0.48) / 0.24) + 0.05 * loud * sin(t * 31);
    shop.put(places.wall, HERE, { glow: 1, dim: false });
    shop.put(places.bench);
    shop.put(places.lamp, HERE, { dim: false });
    shop.put(places.sheet, HERE, { swing });
    // Botch at the edge with his bow, or behind the plane
    const leap = sin(PI * hop) * 5;
    const b = on(at(mix(mix(4.7, 7, stage), 0, hop), mix(BENCH, 0.02, hop) + leap, mix(-17.4, z - 16.6, hop)), spin(0, mix(-0.3, 0, hop), 0), scaled(BIG, BIG, BIG)); // prettier-ignore
    const edge = [mix(-0.2, 2.6, stage), mix(-1.4, 0.4, stage) + pull * 3.4, -14.16];
    if (hop < 1) shop.put(stick, on(at(edge[0], edge[1] + leap, edge[2], 0.86), spin(0, PI, 0.1)), { left: hop > 0.5 ? 0 : 1 }); // prettier-ignore
    const grip = (p) => p.map((v, i) => (v - b[i * 4 + 3]) / BIG);
    const push = PLANE.push,
      hold = grip([edge[0] + 0.25, max(0.4, edge[1] + 3), edge[2] - 0.35]);
    who.botch(put, b, {
      turn: mix(-0.25 - 0.1 * pull, 0, hop) + 0.1 * sin(t * 0.7),
      nod: mix(0.26, 0.1, hop) + 0.05 * sin(t * 3.1) * loud,
      tip: 0.06 * pull * loud,
      lean: 0.05 * pull * loud,
      joy: loud < 0.1 && now.note === 0 ? 1 : 0,
      open: blink(t),
      x: -0.4 * (1 - hop),
      y: -0.7 * (1 - hop),
      right: hop > 0.5 ? [1.0, push[1] - 2.2, 3.1] : [2.6, 3.0 + 0.3 * sin(t * 2), 2.4],
      left: hop > 0.5 ? [-1.0, push[1] - 2.2, 3.1] : hold,
    });
    // Fetch sings along, his paws on the wood. On the plane he is the figure at the bow
    const f = on(at(mix(mix(-5.6, -7.2, stage), 0, hop), mix(BENCH, PLANE.high, hop) + leap * 1.2, mix(-17.6, z - 5.4, hop)), spin(0, 0.25 * (1 - hop), 0), scaled(BIG, BIG, BIG)); // prettier-ignore
    who.fetch(put, f, {
      howl: hop > 0.5 ? 0.55 + 0.2 * sin(t * 2) : min(1, loud * 1.1) * (0.8 + 0.2 * sin(t * 5)),
      nod: 0.18,
      wag: sin(t * 9) * (0.4 + 0.6 * loud),
      flap: hop > 0.5 ? 0.5 + 0.2 * sin(t * 11) : 0.1 * loud * sin(t * 13),
      open: blink(t, 2),
      sit: hop * 0.9,
      y: -0.4,
    });
    if (ship && u > 1.02) ship.put(z, clip((u - 1.3) / 0.34));
    if (play && u > 0.62 && u < 1.22) play.put();
    shop.put(places.air, HERE, { air: true });
    shop.dim({ toLamp: LAMP, at: u > 0.24 && u < 0.7 ? [0, 0, 0] : [0, 3, -5], wide: u > 1 ? 48 : 44 });
    shop.solid(look(s, eye));
    const near = ease(1 - abs(u - 0.48) / 0.22);
    if (now.mode === 'sheet')
      drawSand(s, eye, HERE, LAMP, { swing, sharp: [7.4, 0.24 * near, 1.6, full ? 2.2 : 1.6] });
  }

  function violinPlace(s, eye, outside) {
    const { u, t } = s,
      m = outside ? STANDS : HERE;
    if (!violin) return;
    if (outside) {
      shop.put(places.wall, HERE, { glow: 1, dim: false });
      shop.put(places.bench);
      shop.put(places.lamp, HERE, { dim: false });
    } else {
      shop.put(violin.inside, m);
      // what stands out there, as somebody in here has it
      if (u > 3.1) shop.put(places.wall, AWAY, { glow: 1, dim: false });
    }
    if (outside || u > 2.2) shop.put(violin.body, m);
    if (outside && u < 3.7) shop.put(violin.inside, m, { dim: false });
    const bowing = now.loud * 0.8 + 0.2,
      swing = sin(t * 1.9) * (0.35 + 0.65 * bowing);
    // the bow lies on the strings, just above the bridge
    const across = on(at(1.5 + swing * 6.5, TOP(0, 0) + 2.05, -1.2), spin(0, 0, -PI / 2 + 0.06), spin(0, -PI / 2, 0), at(0, 0, 0, 1.05)); // prettier-ignore
    if (outside) {
      shop.put(stick, on(m, across));
      const K = 1.28,
        b = on(at(5.6, BENCH + 1.9, -7.4), spin(0, -0.42, 0), scaled(K, K, K));
      const inHis = (p) => {
        const w = p.map((v, i) => v - b[i * 4 + 3]);
        return [0, 1, 2].map((c) => (b[c] * w[0] + b[4 + c] * w[1] + b[8 + c] * w[2]) / (K * K));
      };
      const frog = moved(on(m, across), [0, -10.9, 0.8]),
        neck = moved(m, [0.6, 7, -17]);
      who.botch(put, b, {
        turn: -0.18 + 0.12 * swing,
        nod: 0.12 + 0.05 * sin(t * 1.9),
        tip: 0.1 * swing,
        lean: 0.05 * swing,
        joy: 1,
        left: inHis(neck),
        right: inHis(frog),
      });
      who.fetch(put, on(at(-8.4, BENCH, -2.5), spin(0, 0.5, 0), scaled(1.2, 1.2, 1.2)), {
        howl: 0.75 + 0.25 * sin(t * 2.4),
        sit: 1,
        wag: sin(t * 8),
        open: 0.12,
      });
      shop.put(places.air, HERE, { air: true });
      // close to the strings their shadows have to be finer
      const near = u < 3.6;
      shop.dim({ toLamp: LAMP, at: near ? moved(STANDS, [0, 6, 0]) : [0, 5, 0], wide: near ? 17 : 48 });
      shop.solid(look(s, eye));
      drawSand(s, eye, END, LAMP);
      return;
    }
    // Inside. The bow passes over the sound hole out there, and takes a little of the light with it
    const shut = 0.34 * ease(1 - abs(swing - 0.7) / 0.4) * bowing,
      echo = ease(min(now.look, 3.2 - now.look) / 0.3),
      [x, z] = [0.95, -3.1],
      sits = on(at(x, GROUND(x, z) + 0.04, z), spin(0, -0.2, 0), scaled(0.25, 0.25, 0.25));
    shop.put(violin.under, at(x, GROUND(x, z) + 0.05, z), { air: true });
    who.fetch(put, sits, {
      howl: echo,
      sit: 1,
      nod: mix(-0.1 + 0.1 * sin(t * 0.7), 0, echo),
      turn: (1 - echo) * 0.45 * sin(t * 0.43),
      wag: sin(t * (6 + 5 * echo)),
      open: blink(t, 1),
      flap: 0.12 * echo * sin(t * 13),
    });
    shop.put(violin.shafts, m, {
      air: true,
      two: true,
      left: 0.8 * (1 - shut) * mix(1, 0.15, ease((u - 3.08) / 0.14)),
    });
    const out = ease((u - 3.24) / 0.12);
    shop.solid(
      look(s, eye, {
        toLamp: HALL_SUN,
        lampAt: [-6, 14, 6],
        lampHot: [7.5, 4.6, 2.1].map((v) => v * (1 - shut) * mix(1, 0.6, out)),
        reach: [900, 14, u > 3.1 ? 400 : 46, 1],
        hole: [TOP(3.7, HOLE.z) - 0.3, 0, HOLE.z, 1 / 24],
        over: [0.3, 0.15, 0.08],
        under: [0.36, 0.17, 0.08],
        dusk: [0.16, 0.1, 0.12],
        haze: u > 3.1 ? NIGHT : [0.11, 0.045, 0.02],
        mood: [1.5, 0, 1, 1],
      }),
    );
    if (u < 3.3) dustIn(s, eye, 1 - shut);
  }
  // the grains of sand are done for now, and lend their squares to the dust
  function dustIn(s, eye, light) {
    const n = full ? 260 : 110,
      d = grains.data,
      shake = max(0.3 * now.loud, now.look > 0 ? 1.6 : 0);
    for (let i = 0; i < n; i++) {
      d.set(mote(i, s.t, shake), i * 4);
      d[i * 4 + 3] = ((i * 0.618034) % 1) + 0.0001;
    }
    const more = { own: [...HERE, 1, 0, 0, 0], lampWay: HALL_SUN, right: eye.right, upright: eye.up, ink: [1, 0.8, 0.5], sharp: [0, 1, 0, 0.5], stay: 1.3 * light, look: [0.055, 0, 0, eye.each / s.sharp] }; // prettier-ignore
    shop.sand(grains, n, { ...look(s, eye), ...more, over: [0.6, 0.45, 0.3], lampHot: [2.4, 1.7, 1] }, false);
  }

  /* The plank in front of us, with its sand, and those two on top of it as if it were a floor */
  function plankPlace(s, eye, grow) {
    const { W, H, t } = s,
      m = on(grow, wood.place(s, 2)),
      { k, cx, cy } = drawing(s.frames[2], W, H);
    shop.put(wood.shades[2], m, { air: true });
    shop.put(wood.sheet, m);
    const own = on(m, [0, 0, k, cx, k, 0, 0, cy, 0, k, 0, 0.012]);
    const K = k * 1.02,
      floor = cy + (SHEET.w / 2) * k + 0.05,
      { loud, bow: pull } = now;
    // seen from above they lie on their backs, and look up at us
    const b = on(m, at(cx + 5.6 * k, floor, 1.3 * K, K));
    const edge = [cx + 0.9 * k, floor + 9.2 * K + pull * 2.1 * K, 1.7 * K];
    shop.put(stick, on(m, at(...edge, K * 0.8), spin(0, PI / 2, -0.07)));
    const w = [edge[0] + 0.5 * K, edge[1] - 5.6 * K, edge[2] + 0.4 * K];
    who.botch(put, b, {
      turn: -0.2 + 0.12 * sin(t * 0.8),
      nod: 0.05,
      tip: 0.08 * pull * loud,
      open: blink(t),
      left: w.map((q, i) => (q - [cx + 5.6 * k, floor, 1.3 * K][i]) / K),
      right: [2.9, 3.6 + 0.5 * sin(t * 1.4), 1.2],
      x: -0.5,
      y: -0.3,
    });
    who.fetch(put, on(m, at(cx - 8.4 * k, floor, 1.4 * K, K), spin(0, 0.5, 0)), {
      howl: loud,
      wag: sin(t * 9),
      open: blink(t, 2),
      turn: 0.2 * sin(t * 0.9),
    });
    const lamp = unit([-0.62, 0.42, 0.66]),
      y = moved(m, [cx, cy, 0]);
    shop.dim({ toLamp: lamp, at: [W / 2 / UNIT, y[1], 0], wide: max(W, H * 0.7) / UNIT + 2 });
    shop.solid(look(s, eye, { toLamp: lamp, lampAt: [-9, 6, 26], lampHot: [2.3, 1.75, 1.15], reach: [1500, 200, 100, 0], over: [0.34, 0.33, 0.4], under: [0.3, 0.24, 0.22], mood: [0.75, 0, 1, 1] })); // prettier-ignore
    drawSand(s, eye, own, lamp);
  }
  const END = on(at(0, BENCH + 0.02, 10.4), scaled(1.24, 1.24, 1.5));

  const LIES_ON = { 1: 'back', 3: 'label', 4: 'front' };
  // The other boards: their lamp goes slowly from side to side, so that the maple shimmers
  function board(s, eye, k) {
    const m = wood.place(s, k),
      { t } = s,
      way1 = s.y / s.H,
      lamp = unit([-0.55 + 0.28 * sin(t * 0.23 + way1 * 1.7), 0.5 + 0.12 * cos(t * 0.31 + way1), 0.66]);
    shop.start();
    shop.put(wood.shades[k], m, { air: true });
    shop.put(wood[LIES_ON[k]], m);
    const paper = k === 3;
    shop.solid(
      look(s, eye, {
        bare: true,
        toLamp: lamp,
        lampAt: [-6 + 5 * sin(t * 0.23), 2, 30],
        lampHot: paper ? [1.7, 1.28, 0.84] : [0.82, 0.5, 0.3],
        reach: [2600, 300, 100, 0],
        over: paper ? [0.5, 0.42, 0.36] : [0.15, 0.12, 0.16],
        under: paper ? [0.42, 0.3, 0.22] : [0.14, 0.08, 0.07],
        dusk: [0.12, 0.17, 0.34],
        mood: [0.5, 0, 1, 1],
      }),
    );
  }

  // the sound hole in the plank: where it is in the window, in px, half its size, and how much it has grown
  function hole({ W, H, y: gone, frames }, open) {
    const { x, y, long } = wood.hole,
      mid = y + frames[2].top - gone,
      k = Math.exp(3.6 * ease(open) * open),
      to = ease(open * 1.5);
    return {
      k,
      px: x / UNIT,
      py: -mid / UNIT,
      x: mix(x, W / 2, to),
      y: mix(mid, H / 2, to),
      wide: long * 0.27 * k,
      high: long * 0.57 * k,
    };
  }

  function draw(s) {
    const { u, W, H } = s,
      paper = wood.eye(s);
    // how far the sound hole of the plank has opened: 0 to 1
    const free = s.i === 2 ? s.past - H * 0.62 : s.u > 2 ? 1e9 : -1,
      open = clip(free / max(1, s.frames[3].top - s.frames[2].end - H * 1.5)),
      through = open >= 1,
      plank = wood.near(s, 2) && !through && wood.sheet;
    const top = s.frames[2].top - s.y - H * 0.16,
      covered =
        plank && top <= 0 && open <= 0 && s.y + H < s.frames[2].top + (wood.hole.y - wood.hole.long * 0.6);
    shop.start();
    // what a board will cover is not drawn first. On a phone the back is as wide as the window, but for its round shoulders
    let [from, to] = [0, 1];
    if (!paths.broad)
      for (const [k, over, under] of [[1, 150, -130], [4, 20, 1e4]]) {
        const f = s.frames[k],
          y = f.top - s.y + f.board.y;
        if (!wood[LIES_ON[k]] || y + over > H || y + f.board.h + under < 0) continue;
        if (y + f.board.h + under >= H) to = min(to, (y + over) / H);
        else if (y + over <= 0) from = max(from, (y + f.board.h + under) / H);
      } // prettier-ignore
    // of a plank with a hole only the hole lets anything through, and on the way to it what stands over its upper edge
    let [left, right] = [0, 1];
    const gap = plank && hole(s, open);
    if (plank && top > 0) to = min(to, (top + 30) / H);
    else if (plank && open < 0.8) {
      from = max(from, (gap.y - gap.high) / H);
      to = min(to, (gap.y + gap.high) / H);
      left = (gap.x - gap.wide) / W;
      right = (gap.x + gap.wide) / W;
    }
    const hidden = to <= from;
    if (!hidden) shop.only(from, to, left, right);
    if (covered || hidden) shop.clear(NIGHT);
    else if (u < 2.02) {
      shop.clear(NIGHT);
      sheetPlace(s, seen(front(s), W, H));
    } else {
      const cam = paths.violin.at(u),
        outside = cam[1] > TOP(cam[0], cam[2]) - 0.15 && u > 3.2;
      const k = ease((u - 3.2) / 0.16);
      shop.clear(
        outside
          ? NIGHT
          : !violin
            ? [0.13, 0.05, 0.03]
            : [mix(0.98, 0.16, k), mix(0.72, 0.09, k), mix(0.4, 0.09, k)],
      );
      violinPlace(s, seen(cam, W, H, outside ? STANDS : null), outside);
    }
    shop.only();
    if (plank) {
      // through the hole: it comes towards us, and its middle to the middle of the window
      const { x, y, k, px, py } = gap,
        grow = open > 0 ? on(at(x / UNIT, -y / UNIT, 0, k), at(-px, -py, 0)) : HERE;
      shop.start();
      shop.nearer();
      plankPlace(s, paper, grow);
    }
    for (const k of [1, 3, 4])
      if (wood.near(s, k) && wood[LIES_ON[k]]) {
        shop.nearer();
        board(s, paper, k);
      }
  }

  // before everything that waits, but not into the middle of a job that has begun
  const cut = (s) => {
    queue.splice(queue.length ? 1 : 0, 0, wood.build(s));
    if (held || s.calm) work(1e9);
  };
  return {
    async ready(s) {
      queue.push(...needed.map((job) => job()));
      await kit.ready();
      queue.push(wood.build(s));
      // all of it, so that nothing is made while somebody scrolls
      for (const all = queue.length; queue.length; await new Promise((go) => setTimeout(go))) {
        work(70);
        window.loading?.to(1 - queue.length / (all + 1));
      }
      sand.lay(name);
      if (!held) await shop.rehearse(() => draw(s));
      near(!held && !s.calm && s.u < 0.05 ? 1 : 0);
    },
    idle: shop.idle,
    begin(s) {
      now.away = performance.now();
      if (s.u < 0.05) now.show = 0;
    },
    size(s, first) {
      layout(s);
      if (!first) cut(s);
    },
    level() {},
    // a picture at rest: everything has run to its place
    jump(s) {
      now.show = -1;
      near(0);
      now.calm = true;
      work(1e9);
      const mode = modeOf(s);
      now.mode = '';
      decide(s);
      if (mode === 'end' || !now.note) sand.lay(name);
      else {
        sand.loud = 1;
        for (let i = 0; i < 70; i++) sand.step(1 / 30);
        sand.loud = 0;
        for (let i = 0; i < 20; i++) sand.step(1 / 30);
      }
      now.fresh = 0;
      now.loud = 0;
      now.ship = NaN;
      if (s.u > 0.55 && s.u < 1.5) play?.settle();
    },
    step,
    draw,
    tap(s, x, y) {
      const { W, H, u } = s;
      if (u < 1.3) {
        const p = seen(paths.sheet.at(u), W, H).floor(x, y, 0);
        if (!p || abs(p[0]) > SHEET.w / 2 || abs(p[1]) > SHEET.l / 2) return noise('knock');
        return knock(s, ...p);
      }
      if (now.mode === 'plank') return again();
      if (u < 3.3) return peep();
      sand.knock(0, 0, 1);
      now.fresh = 1.2;
      now.idle = 0;
      noise('pluck');
    },
    press(s, k) {
      if (k === 0)
        knock(s, 1.5 + now.touched.length * 1.7 * (now.touched.length % 2 ? -1 : 1), -9 + now.touched.length * 4.3); // prettier-ignore
      else if (k === 1) knock(s, 0, -4, true);
      else if (k === 2) again();
      else if (k === 3) peep();
      else {
        sand.knock(0, 2, 1.2);
        now.fresh = 1.2;
        now.idle = 0;
        noise('pluck');
      }
    },
    change(s) {
      play?.change(apps.app);
      cut(s);
      now.note = -1;
    },
  };
  function knock(s, x, z, quiet) {
    noise('knock');
    if (s.u > 0.62 && play) play.tap(x, z);
    sand.knock(x, z, 1.9);
    now.show = -1;
    now.idle = 0;
    if (quiet || s.u > 0.62) return;
    now.touched = [...now.touched, [x / 8, z / 14]].slice(-4);
    // first the ring runs out from the finger, then the figure finds its new place
    now.fresh = 0;
    now.later = 0.5;
  }
  function again() {
    now.talk++;
    now.idle = 0;
    noise('knock');
  }
  function peep() {
    if (now.look < 0.6) now.look = 3.2;
    noise('howl');
  }
}
