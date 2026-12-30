/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What happens, from the top of the page to its end:
//   0  green hills before sunrise, a name on them. Botch walks over them with a lamp, and where it has been they turn gold
//      … the hills open, wings come out, and the ground flies away
//   1  a leaf in the morning sun, and the beetle on it          (the talks)
//      … it follows the lamp, and the lamp sits on its own back
//   2  a cabinet at dusk: a tray with a toy, and a label        (the studio)
//      … down the wall of it, where dead beetles take colour as the lamp comes by
//   3  five that are pinned beside their labels                 (the writing)
//      … they pull out their pins. A swarm in the night, round the one light
//   4  the big one comes down on us, folds its wings, and shuts. Hills again (find me)
//
// The eye stays where it is, at 0 and looking to -z. Everything else moves.
import { clip, ease, mix, max, min, hypot, sin, cos, abs, PI, TAU, random } from './paintbox.js';
import { level } from './stage/levels.js';
import { nameRows } from './words.js';
import { shop as shopOf } from './shop.js';
import { made as madeOf } from './made.js';
import { relief as reliefOf, ground as heightAt, skin, LENGTH, FRONT, LONG } from './shell.js';
import { lettered } from './letters.js';
import { field as fieldOf } from './field.js';
import { beetle } from './beetle.js';
import { garden as gardenOf } from './garden.js';
import { cabinet as cabinetOf } from './cabinet.js';
import { bugs as bugsOf } from './bugs.js';
import { crew as crewOf } from './crew.js';
import { lamp as lampOf } from './lamp.js';
import { way } from './way.js';
import { hour, step as part } from './hours.js';
import { gather, at, on, turn, tilt, roll, scaled, moved, turned, unit, cross, minus } from './forms.js';

const NAME = { wide: 5.4, high: 1.62, apart: 0.5, y: 5.6 }, // on the skin: how wide, how high a letter, and where its middle is
  WALK = { from: -3.5, to: 1.35, z: -1.35, secs: 3.9 }, // where Botch goes in the first seconds
  SMALL = 0.135, // the crew, beside the big one
  DEEP = 24; // how far away the cabinet is
const query = new URLSearchParams(location.search);

export function world(kit, held) {
  const { gl } = kit,
    full = level.now === 'full',
    shop = shopOf(kit, { film: false, shade: full ? 1536 : 640 }),
    made = madeOf(kit),
    P = shop.pictures,
    bake = reliefOf(kit, made.sheet),
    ground = fieldOf(kit),
    skies = [];
  let big, garden, cabinet, bugs, crew, lamp, view, first, second, furniture;
  P.field = ground.t;
  const now = {
    show: -1, // seconds since the opening began. Below 0 it hasn't
    lamp: [0, 0, 0], // where the light is
    swing: 0,
    swung: 0,
    knock: 9, // seconds since the last one
    knocks: 0,
    shine: 0,
    shown: 0,
    busy: false,
  };
  const noise = (what) => document.dispatchEvent(new CustomEvent('noise', { detail: what }));
  void noise;

  /* ---- everything that is made ahead ---- */
  const queue = [];
  const work = (ms, until = 0) => {
    const from = performance.now();
    while (queue.length > until && performance.now() - from < ms) if (queue[0].next().done) queue.shift();
  };
  const sky = (i) => function* () { skies[i] = yield* made.sky(i, full ? 256 : 128); }; // prettier-ignore
  const needed = [
    function* () {
      P.colours = made.colours();
      yield;
      P.grain = made.grain(full ? 512 : 256);
      yield;
    },
    sky(0),
    function* () {
      const box = [0, NAME.y, 6.4, 5.4],
        w = full ? 1024 : 512,
        h = Math.round((w * box[3]) / box[2]),
        d = yield* lettered(nameRows, { w, h, box, ...NAME }),
        t = kit.texture(false, gl.LINEAR);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, d);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      yield;
      P.relief = yield* bake(full ? 2048 : 1024, t, box);
      kit.drop({ t });
    },
    function* () {
      big = beetle(shop);
      yield;
      garden = gardenOf(shop, full);
      yield;
      crew = crewOf(shop);
      yield;
      lamp = lampOf(shop);
    },
  ];
  const later = [
    function* () {
      P.veins = made.veins(full ? 1024 : 512, full ? 512 : 256);
      yield;
      cabinet = cabinetOf(shop);
      yield;
      bugs = bugsOf(shop, full);
    },
    sky(1),
    sky(2),
    sky(3),
    sky(4),
  ];
  // a picture that isn't there yet: nothing, but one that may be asked
  P.veins = P.relief = P.colours = P.grain = P.pictures = null;

  /* ---- where things are ---- */
  const X = (px, far) => ((px / view.W) * 2 - 1) * view.lens[0] * far,
    Y = (py, far) => (1 - (py / view.H) * 2) * view.lens[1] * far;
  function layout(s) {
    const { W, H } = s,
      tall = clip((1.35 - W / H) / 0.65),
      ly = mix(0.5, 0.74, tall),
      lens = [(ly * W) / H, ly, 0.35],
      short = min(lens[0], lens[1]) * 2;
    view = { lens, W, H, tall, short, broad: W > H && W >= 700 };
    // at [x, y] of the window (0 to 1), so far away that `span` of its own units fill the shorter side, and how it is turned
    const p = (x, y, span, pitch, yaw = 0, bank = 0, py = 1.2, pz = 0) => [x, y, Math.log(span / short), pitch, yaw, bank, py, pz]; // prettier-ignore
    const hills = (v) => {
      const across = mix(0.5, 0.87, tall) * W;
      return p((v.x + v.w / 2) / W, (v.y + v.h * mix(0.62, 0.56, tall)) / H, (NAME.wide * min(W, H)) / across, mix(0.6, 0.66, tall), 0, 0, 3.2, 1.0); // prettier-ignore
    };
    const f = s.frames,
      start = hills(f[0].view),
      end = hills({ ...f[4].view, h: f[4].view.h }),
      v1 = f[1].view,
      sit = [(v1.x + v1.w * 0.5) / W, (v1.y + v1.h * mix(0.54, 0.6, tall)) / H],
      room = mix(1.55, 1, tall); // the broad window shows more round it
    first = way([
      [0, start, true],
      [0.04, start, true],
      [0.17, p(0.5, 0.6, 11.5, 0.62, 0, 0, 2.4, 0.4)],
      [0.31, p(0.5, 0.6, 22 * room, 0.52, 0, 0, 1.6, 0)],
      [0.42, p(0.5, 0.46, 27 * room, 0.2, 0.05, 0.04)],
      [0.54, p(0.46, 0.33, 34 * room, -0.3, 0.45, 0.2)],
      [0.68, p(0.6, 0.36, 30 * room, 0.05, 1.9, -0.45)],
      [0.8, p(0.42, 0.3, 21 * room, 0.4, 3.7, 0.35)],
      [0.9, p(sit[0], sit[1] - 0.03, 22 * room, 0.85, 5.6, 0.05)],
      [0.94, p(...sit, 20 * room, 0.95, 5.78, 0), true],
      [1.05, p(...sit, 20 * room, 0.95, 5.78, 0), true],
      [1.17, p(0.42, 0.36, 24 * room, 0.4, 6.7, 0.25)],
      [1.32, p(0.6, 0.46, 27 * room, 0.1, 7.9, -0.35)],
      [1.5, p(0.5, 0.56, 18 * room, 0.14, 8.72, -0.06, 1.8, -4)],
      [1.62, p(0.47, 0.5, 15.5 * room, 0.02, 8.9, 0.1, 1.8, -4)],
      [1.78, p(0.3, -0.1, 11 * room, -0.5, 9.2, 0.3)],
      [1.86, p(0.2, -1.5, 9 * room, -0.7, 9.3, 0.3)],
    ]);
    second = way([
      [3.44, p(0.62, -1.6, 7, -0.5, 0.1, 0.2)],
      [3.54, p(0.6, -0.1, 10 * room, -0.3, 0.12, 0.2)],
      [3.64, p(0.46, 0.3, 19 * room, 0.05, -0.12, -0.12)],
      [3.74, p(0.5, 0.42, 17 * room, 0.42, 0, 0)],
      [3.86, end, true],
      [4, end, true],
    ]);
    furniture = build(s);
  }
  // the cabinet, in px of the page
  function build(s) {
    const { W, H } = view,
      [, , f2, f3] = s.frames,
      list = [],
      wall = [],
      edge = view.tall > 0.5 ? 9 : 16,
      plank = (x, y, w, h, z = 0, thick = 1.6) => list.push({ kind: 'plank', x, y, w, h, z, thick }),
      tray = (x, y, w, h) => list.push({ kind: 'tray', x, y, w, h });
    const v = f2.view,
      b = f2.board,
      top = f2.top + v.y + (view.broad ? H * 0.17 : max(64, H * 0.155)),
      foot = f3.top + max(f3.high, H) + 26;
    // the board it all stands on, seen from the front, and its two posts
    plank(-60, top - 16, W + 120, 16, 1.7, 3.4);
    plank(-30, top, 30 + edge, foot - top, 0.5, 2);
    plank(W - edge, top, 30 + edge, foot - top, 0.5, 2);
    plank(-60, foot - 26, W + 120, 34, 1.4, 3);
    const box = (r, up = 0) => [r.x + edge, f2.top + r.y + up, r.w - edge * 2, r.h - up];
    const toy = view.broad ? [v.x + 6, top + edge, v.w - edge - 6, v.h - (top - f2.top - v.y) - edge * 2] : [edge, top + 7, W - edge * 2, f2.top + v.y + v.h - top - 14]; // prettier-ignore
    tray(...toy);
    const label = view.broad ? [b.x + edge, top + edge, b.w - edge - 6, b.h + b.y + f2.top - top - edge * 2] : box(b); // prettier-ignore
    tray(...label);
    list.push({ kind: 'paper', x: label[0] + 6, y: label[1] + 6, w: label[2] - 12, h: label[3] - 12 });
    const deep = f2.top + max(f2.high, view.broad ? H : 0);
    if (view.broad) plank(v.x - 6 - edge / 2, top, edge + 4, deep - top);
    else plank(0, f2.top + v.y + v.h - 7, W, 8);
    // the wall between them: rows of small trays, a beetle in each
    const from = deep,
      to = f3.top - 4,
      cols = view.broad ? max(5, Math.round(W / 190)) : 3,
      each = (W - edge * 2) / cols,
      rows = max(1, Math.round((to - from) / each)),
      high = (to - from) / rows,
      dice = random(4711);
    for (let j = 0; j <= rows; j++) plank(0, from + j * high - 5, W, 10);
    for (let i = 1; i < cols; i++) plank(edge + i * each - 4, from, 8, to - from, -0.1);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const x = edge + i * each + 4,
          y = from + j * high + 5;
        tray(x, y, each - 8, high - 10);
        wall.push({ x: x + each / 2 - 4, y: y + high / 2 - 5, r: min(each, high) * 0.33, kind: (i * 2 + j * 3 + (dice() > 0.7 ? 1 : 0)) % 5, hue: dice(), a: (dice() - 0.5) * 0.24, id: j * cols + i }); // prettier-ignore
      }
    tray(edge, to + 5, W - edge * 2, foot - 26 - to - 5);
    // the five, and what is written about them
    const five = [];
    const e = f3.e,
      page = (q) => { const r = q.getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height }; }; // prettier-ignore
    [...e.querySelectorAll('[data-label]')].forEach((li, i) => {
      const r = page(li),
        t = page(li.querySelector('a'));
      list.push({ kind: 'paper', x: t.x - 12, y: r.y + 3, w: r.x + r.w - t.x + 12 + 6, h: r.h - 6, lean: 0 });
      five.push({ x: (r.x + t.x - 12) / 2, y: r.y + r.h / 2, r: min(t.x - r.x - 16, r.h * 1.1) * 0.5, kind: i, i });
    });
    const plate = page(e.querySelector('[data-plate]'));
    list.push({ kind: 'paper', x: plate.x - 10, y: plate.y - 2, w: plate.w + 20, h: plate.h + 4, lean: 0 });
    return { list, wall, five, top, foot, edge, toy, label };
  }
  const placeOf = ([x, y, far, pitch, yaw, bank, py, pz], plus = 0) => {
    const d = Math.exp(far);
    return on(at((x * 2 - 1) * view.lens[0] * d, (1 - (y + plus) * 2) * view.lens[1] * d, -d), tilt(pitch), turn(yaw), roll(bank), at(0, -py, -pz)); // prettier-ignore
  };

  /* ---- what is going on ---- */
  // where he is on the shell, in its own measure, and what is under him
  const walkAt = (t) => mix(WALK.from, WALK.to, ease(clip(t / WALK.secs)));
  const along = (z) => ((z - FRONT) / LONG) * LENGTH;
  function shineAll() {
    for (let k = 0; k <= 12; k++) ground.shine(walkAt((k / 12) * WALK.secs), along(1.4), 4.6, 0.6);
  }
  function step(s, dt) {
    if (queue.length && !now.busy && ++now.shown > 4) {
      now.busy = true;
      setTimeout(() => ((now.busy = false), work(s.u > 1 ? 20 : 9)));
    }
    if (now.show >= 0) now.show += dt;
    now.knock += dt;
    if (s.u < 0.3 && now.show >= 0 && now.show < WALK.secs + 1) ground.shine(walkAt(now.show) + 0.3, along(1.4), 4.6, dt * 2.6);
    ground.step(dt);
    now.swung += (-now.swing * 26 - now.swung * 1.6) * dt;
    now.swing += now.swung * dt;
  }

  /* ---- pictures ---- */
  function draw(s) {
    const { u, t } = s,
      { lens, W, H } = view,
      h = hour(u);
    while (queue.length && (u > 0.3 || held)) work(1e4);
    const show = globalThis.showAt ?? (u > 0.02 || s.calm ? 60 : held && now.show < 0 ? 60 : max(0, now.show));
    const top = (i) => (s.frames[i].top - s.y) / H; // where a stop's beginning is in the window right now
    now.tray = null;
    let lampAt = null,
      m = null;
    const c = cos(h.pitch),
      e = sin(h.pitch),
      away = on(tilt(h.pitch));

    /* the big one */
    const here = u < 1.87 ? first : u > 3.44 ? second : null;
    let open = 0;
    if (here) {
      const landed = part(u, 0.88, 0.94) * (1 - part(u, 1.05, 1.12)),
        q = here.at(u),
        fly = u < 2 ? part(u, 0.33, 0.4) * (1 - part(u, 0.885, 0.905)) + part(u, 1.1, 1.14) : 1 - part(u, 3.8, 3.835),
        unfold = u < 2 ? part(u, 0.13, 0.2) * (1 - part(u, 0.93, 0.955)) + part(u, 1.045, 1.075) : 1 - part(u, 3.865, 3.89), // prettier-ignore
        spread = u < 2 ? part(u, 0.21, 0.29) * (1 - part(u, 0.905, 0.93)) + part(u, 1.075, 1.1) : 1 - part(u, 3.835, 3.865), // prettier-ignore
        hum = fly * (0.10 * sin(t * 9) + 0.06 * sin(t * 13.7));
      open = u < 2 ? part(u, 0.045, 0.2) * (1 - part(u, 0.95, 0.985)) + part(u, 1.035, 1.075) : 1 - part(u, 3.89, 3.93);
      m = on(placeOf(q, landed * top(1)), at(0, hum, 0));
      const breath = 0.006 * (1 + sin(t * 1.5)),
        crack = 0.24 * Math.exp(-now.knock * 7) * (now.knocks ? 1 : 0),
        up = u < 0.5 || u > 3.95 ? clip((show - 2.4) / 1.1) : 1,
        bow = max(0, 1 - ease(up)) * (1 - part(u, 0.02, 0.08)) + part(u, 3.9, 3.95) * (1 - ease(up)) * 0;
      big.put(m, {
        open, unfold, spread, t, bow,
        beat: mix(0.12 + 0.05 * sin(t * 3), 0.3 + 0.75 * sin(t * 41), fly),
        blur: fly,
        stand: 1 - fly,
        lift: breath + crack,
        legs: u > 0.05 && u < 3.93,
        feel: [0.5 * sin(t * 0.9), 0.5 * sin(t * 0.7 + 2)],
      }); // prettier-ignore
      // who rides on it, and the lamp
      const run = part(u, 0.02, 0.075),
        x = walkAt(show),
        going = show < WALK.secs,
        hop = 0.9 * Math.exp(-now.knock * 3) * abs(sin(now.knock * 9)) * (now.knocks ? 1 : 0);
      if (u < 2) {
        const z = mix(WALK.z, -6.1, run),
          bx = mix(x, 0, run),
          y = mix(heightAt(bx, max(-4, z)), 2.32, run) - 0.05 + hop + sin(run * PI) * 0.7,
          facing = mix(going ? 1.2 : 0.35, PI, run),
          seat = on(m, at(bx, y, z), turn(facing), scaled(SMALL)),
          target = moved(m, [mix(bx + 0.75, 0.4 * sin(t * 1.3), run), mix(y + 2.5, 5.2 + 0.4 * sin(t * 2.1), run), mix(z + 0.5, -14.6, run)]);
        lampAt = ride(s, m, seat, target, { going: going || (run > 0 && run < 1), sit: run, t, fast: fly, show });
        const dogX = mix(max(-3.6, walkAt(show - 0.55) - 1.5), 0, run),
          dogZ = mix(WALK.z + 0.25, -4.5, run);
        crew.fetch(on(m, at(dogX, mix(heightAt(dogX, max(-4, dogZ)), 2.2, run) + hop * 0.7 + sin(run * PI) * 0.9, dogZ), turn(mix(going ? 1.35 : 0.6, PI, run)), scaled(SMALL * 0.92)), { // prettier-ignore
          run: going || (run > 0 && run < 1) ? t * 13 : null,
          wag: sin(t * 11) * (0.4 + 0.6 * (now.knock < 2 ? 1 : 0)),
          flap: fly * (0.9 + 0.3 * sin(t * 23)),
          turn: 0.4 * sin(t * 0.8), nod: 0.1 * sin(t * 1.7), howl: fly * 0.5, joy: fly, hang: fly * 0.4,
        }); // prettier-ignore
      }
    }
    if (u < 0.75 || u > 3.5) {
      // the ground that stays when the ground has flown away
      const down = u < 1 ? part(u, 0.3, 0.62) : 1 - part(u, 3.5, 3.84),
        q = u < 1 ? first.at(min(u, 0.32)) : second.at(4);
      garden.hills(on(at(0, -down * 46, -down * 14), placeOf(q)), t);
    }

    /* the leaf */
    const y1 = top(1);
    if (u > 0.55 && u < 1.62) {
      const far = 36,
        f = s.frames[1],
        px = (2 * lens[1] * far) / H,
        high = max(f.high, H) * 1.34 * px,
        wide = max(view.W * mix(1.12, 1.62, view.tall) * px, high * 0.5),
        mid = (y1 + (f.high / H) * mix(0.5, 0.55, view.tall)) * H;
      garden.leaf(on(at(X(W * mix(0.5, 0.47, view.tall), far), Y(mid, far), -far), roll(mix(0.5, 0.1, view.tall) + 0.008 * sin(t * 0.9)), tilt(0.04 * sin(t * 0.7)), scaled(wide, high, wide)), [1, 0, 0, 0.3]); // prettier-ignore
    }
    garden.pass(u < 1 ? (u - 0.5) * 1.5 : (u - 1) * 1.5, u < 1.02 ? part(u, 0.48, 0.62) * (1 - part(u, 0.84, 0.96)) : part(u, 1.08, 1.2) * (1 - part(u, 1.7, 1.86)), lens, 1); // prettier-ignore

    /* the cabinet */
    if (u > 1.55 && u < 3.62 && cabinet) lampAt = cupboard(s, lampAt);
    if (u > 3.05 && bugs) lampAt = swarm(s, lampAt, m);

    lampAt ??= [0, 3, -12];
    now.lamp = lampAt;
    ground.send();
    shop.send();
    const near = m ? -m[11] : 20,
      front = part(u, 0.6, 0.86) * (1 - part(u, 1.2, 1.4)), // the sun goes round to our side, and the big one has a shadow
      thick = part(u, 0.2, 0.34) * (1 - part(u, 0.58, 0.7)),
      misty = max(1 - part(u, 0.02, 0.2), part(u, 3.8, 3.97));
    const light = {
      lens,
      dots: [gl.canvas.width, gl.canvas.height],
      blur: full ? 1.6 : 1.4,
      skyA: skies[h.from] ?? skies[0],
      skyB: skies[h.from + 1] ?? skies[h.from] ?? skies[0],
      sky: [h.k, h.bright, full ? 1 : 0, 0],
      turn: [1, 0, 0, 0, c, e, 0, -e, c],
      lampAt,
      lampHot: [3.2, 1.86, 0.8].map((v) => v * h.lamp),
      reach: [mix(26, 11, misty), mix(near + mix(14, 3, thick), near + 2.4, misty), mix(mix(40, 13, thick), 9, misty), mix(0.7, 0.86, misty)],
      sunWay: unit(turned(away, h.sun.map((v, i) => mix(v, [-0.5, 0.75, 0.62][i], front)))),
      sunHot: h.hot,
      haze: h.air,
      whose: 1,
      name: [1, 1, 0, 1],
      mood: [h.light, 0.75, 0, 0],
      veil: [...veil(u)],
      time: t,
      shape: [15.5, 6.4, 0.5, 0],
    };
    const sunny = u > 0.45 && u < 1.3;
    if (sunny && m) {
      const mid = moved(m, [0, 0, -1]);
      light.whose = 2;
      light.dim = shop.dimmed({ from: mid.map((v, i) => v + light.sunWay[i] * 30), to: mid.map((v, i) => v - light.sunWay[i] * 30), wide: 15, sun: true }); // prettier-ignore
    } else {
      const to = u > 1.6 && u < 3.3 ? [lampAt[0] * 0.6, lampAt[1] * 0.4, -DEEP] : m ? moved(m, [0, 1.5, u > 0.1 && u < 2 ? -7 : 1.5]) : [0, -4, -30]; // prettier-ignore
      light.dim = shop.dimmed({ from: lampAt, to, wide: u > 1.6 && u < 3.3 ? 2.2 : 1.5 });
    }
    shop.dark(light.dim);
    shop.draw(light, () => kit.onto(null));
  }
  function veil(u) {
    const hill = max(1 - part(u, 0.02, 0.2), part(u, 3.86, 4)),
      deep = view.tall;
    return [0.72 * hill, mix(0.42, 0.36, deep), 0.35 * hill, 0.2];
  }
  // Botch on the big one, his rod, and the lamp at its end. Gives back where the light is
  function ride(s, m, seat, target, { going, sit, t, fast, show }) {
    const tip = target,
      swing = now.swing + 0.10 * sin(t * 1.7) + (going ? 0.16 * sin(t * 6.4) : 0),
      drop = SMALL * 6 * Math.cbrt(m[0] ** 2 + m[4] ** 2 + m[8] ** 2) ** 0.5,
      hang = [tip[0] + sin(swing) * drop, tip[1] - cos(swing) * drop, tip[2]];
    const back = moved(inverse(seat), tip),
      hand = [2.3, 5.6, 2.2];
    const { hands } = crew.botch(seat, {
      walk: going ? t * 8.5 : null,
      sit: sit > 0.95 ? 1 : 0,
      right: unit(back).map((v, i) => [1.8, 4.6, 0.6][i] + v * 2.6),
      left: going ? [-2.8, 3 + sin(t * 8.5), 0.8 + cos(t * 8.5)] : fast ? [1.2, 3.4, 2.6] : [-2.4, 2.4 + 0.2 * sin(t * 1.4), 1.6],
      turn: going ? 0.5 : 0.35 * sin(t * 0.5) * (1 - fast),
      nod: fast ? 0.05 : 0.08 * sin(t * 0.9),
      tip: 0.06 * sin(t * 1.1),
      blink: (t * 0.31) % 1 > 0.965 ? 0.1 : 1,
      joy: now.knock < 1.4 && now.knocks ? 1 : 0,
      wings: fast * (0.7 + 0.3 * sin(t * 31)) + (now.knock < 1 && now.knocks ? 0.8 : 0),
      stir: t * 2 + fast * t * 9,
      x: 0.4 * sin(t * 0.5),
    });
    void hand;
    void show;
    lamp.rod(hands[1], tip, SMALL * 0.28 * scaleOf(m));
    lamp.put(hang, tip, SMALL * scaleOf(m), t);
    return hang;
  }
  const scaleOf = (m) => hypot(m[0], m[4], m[8]);
  function inverse(m) {
    const k = 1 / (m[0] ** 2 + m[4] ** 2 + m[8] ** 2),
      r = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]].map((v) => v * k);
    return [0, 3, 6].flatMap((i) => [r[i], r[i + 1], r[i + 2], -(r[i] * m[3] + r[i + 1] * m[7] + r[i + 2] * m[11])]);
  }

  function cupboard(s, lampAt) {
    const { u, t, y } = s,
      { W, H, lens } = view,
      k = (2 * lens[1] * DEEP) / H,
      F = furniture,
      seen = (a, b) => b - y > -120 && a - y < H + 120,
      sx = (px) => X(px, DEEP),
      sy = (py) => Y(py - y, DEEP);
    // Botch lets himself down on a thread, and the light comes with him
    const start = [view.broad ? W * 0.62 : W * 0.72, F.top - 16 - y],
      hang = part(u, 2.02, 2.16),
      bx = mix(start[0], W * mix(0.5, 0.52, view.tall), hang) + hang * sin(t * 0.7) * W * 0.03,
      stop3 = part(u, 2.86, 3),
      by = mix(start[1], mix(H * 0.42, view.broad ? H * 0.3 : H * 0.17, stop3) + 5 * sin(t * 1.1), hang),
      big1 = (view.broad ? 0.145 * H : 0.115 * H) / 11,
      size = big1 * k,
      zf = 3.4,
      place = on(at(X(bx, DEEP - zf), Y(by + big1 * 11 * hang * 0.5, DEEP - zf), -DEEP + zf), turn(mix(-0.35, 0.3 * sin(t * 0.4), hang)), scaled(size * ((DEEP - zf) / DEEP))); // prettier-ignore
    const goal = view.broad ? [W * 0.44, H * 0.36] : [W * 0.4, H * 0.36],
      lx = mix(goal[0], W * (0.5 - 0.22 * sin(u * 11)), hang * (1 - stop3)) + 6 * sin(t * 1.3),
      ly = mix(start[1] + H * 0.12, mix(H * 0.5, H * 0.36, stop3), hang),
      lz = DEEP - 6.6,
      tip = [X(lx, lz), Y(ly - H * 0.05, lz), -lz],
      hung = [tip[0] + 0.4 * sin(t * 1.9), tip[1] - 1.3, tip[2]];
    if (u > 1.75 && u < 3.16) {
      const back = moved(inverse(place), tip),
        gone = part(u, 3.06, 3.16);
      void gone;
      const { hands, head } = crew.botch(place, {
        sit: 1 - hang,
        right: unit(back).map((v, i) => [1.8, 4.6, 0.6][i] + v * 2.7),
        left: hang > 0.5 ? [-0.7, 9.8, 1.4] : [-2.6, 1.2, 0.6],
        nod: 0.12 + 0.06 * sin(t), turn: -0.3 + 0.25 * sin(t * 0.6), blink: (t * 0.29) % 1 > 0.96 ? 0.1 : 1, stir: t * 1.6, x: -0.5, y: -0.4,
        wings: hang * (0.25 + 0.1 * sin(t * 3)),
      }); // prettier-ignore
      void head;
      lamp.rod(hands[1], tip, 0.05);
      if (hang > 0.02) lamp.thread(hands[0], [hands[0][0], hands[0][1] + 40, hands[0][2]], 0.03);
      const dx = mix(view.broad ? W * 0.74 : W * 0.2, W * 0.16, hang),
        dy = mix(start[1], by + H * 0.03, hang);
      const dog = on(at(X(dx, DEEP - zf), Y(dy + big1 * 5 * hang, DEEP - zf), -DEEP + zf), turn(mix(0.5, 0.9 + 0.5 * sin(t * 0.5), hang)), scaled(size * 0.86)); // prettier-ignore
      crew.fetch(dog, { wag: sin(t * 9) * 0.7, turn: 0.4 * sin(t * 0.7), nod: 0.25, hang: hang * 0.7, flap: 0.05 * sin(t * 2) }); // prettier-ignore
      if (hang > 0.02) lamp.thread(moved(dog, [0, 4, 0]), moved(dog, [0, 4, 0]).map((v, i) => v + (i === 1 ? 40 : 0)), 0.03);
    }
    lamp.put(hung, tip, 0.17, t);
    // walnut, velvet, paper
    for (const q of F.list) {
      if (!seen(q.y, q.y + q.h)) continue;
      const cx = sx(q.x + q.w / 2),
        cy = sy(q.y + q.h / 2);
      if (q.kind === 'plank') cabinet.plank(cx, cy, q.w * k, q.h * k, -DEEP + q.z, q.thick);
      else if (q.kind === 'tray') cabinet.tray(cx, cy, q.w * k, q.h * k, -DEEP, 1.2);
      else cabinet.paper(cx, cy, q.w * k, q.h * k, -DEEP - 0.75, [1, 0.16, 0, 0], view.broad ? 0.17 : 0.2, q.lean ?? 0);
    }
    if (bugs) {
      const lampY = ly + y;
      for (const q of F.wall) {
        if (!seen(q.y - q.r, q.y + q.r)) continue;
        const live = ease(clip((lampY - q.y) / 150 + 0.55)) * part(u, 2.02, 2.1),
          wake = live * clip((lampY - q.y) / 260),
          away = part(u, 3.02 + (q.id % 7) * 0.012, 3.2 + (q.id % 7) * 0.012);
        bugs.put(q.kind, small(q, k, sx, sy, { up: away * 14, a: q.a + wake * 0.12 * sin(t * 3 + q.id) }), { dead: 1 - live, hue: (q.hue - 0.5) * 0.5, open: away + 0.12 * wake * max(0, sin(t * 2 + q.id * 2.4)), pin: away < 0.05 }); // prettier-ignore
      }
      for (const q of F.five) {
        if (!seen(q.y - q.r * 3, q.y + q.r)) continue;
        const go = part(u, 3.03 + q.i * 0.025, 3.13 + q.i * 0.025);
        bugs.put(q.kind, small(q, k, sx, sy, { up: go * 16, a: 0.1 * sin(q.i * 2.2) + 0.05 * sin(t * 1.3 + q.i * 1.7) }), { hue: 0.02 * sin(t + q.i), open: go > 0.02 ? ease(go * 4) : 0.1 * max(0, sin(t * 0.9 + q.i * 1.3)) ** 8, pin: go < 0.2 }); // prettier-ignore
      }
    }
    return u > 3.16 ? lampAt : hung;
  }
  // a small one in its tray: its back to us, its head up
  const small = (q, k, sx, sy, { up = 0, a = 0 }) => on(at(sx(q.x), sy(q.y), -DEEP - 0.8 + up), roll(a), tilt(PI / 2 - 0.12), scaled(q.r * k)); // prettier-ignore

  const dice = random(991),
    flock = Array.from({ length: full ? 260 : 56 }, (_, i) => ({ kind: i % 5, r: 2.4 + dice() ** 0.8 * 9.5, a: dice() * TAU, tip: (dice() - 0.5) * 2.4, w: (0.5 + dice() * 0.7) * (dice() > 0.3 ? 1 : -1), hue: dice(), size: 0.42 + dice() * 0.3, p: dice() * 9 })); // prettier-ignore
  function swarm(s, lampAt, m) {
    const { u, t } = s,
      { H } = view;
    // the hill he stands on comes up from below
    const rise = part(u, 3.1, 3.42),
      over = part(u, 3.84, 3.93),
      foot = [0.3, mix(-26, -6.8, rise), -23],
      stand = on(at(...foot), turn(0.25 * sin(t * 0.5)), scaled(0.27));
    void H;
    let spot = stand;
    if (m && over > 0) {
      const to = on(m, at(WALK.to, heightAt(WALK.to, WALK.z) - 0.05, WALK.z), turn(0.35), scaled(SMALL));
      spot = to.map((v, i) => mix(stand[i], v, over));
      spot[7] += sin(over * PI) * 3;
    }
    if (u < 3.9) garden.hill(on(at(foot[0], foot[1] - 7.7, foot[2] - 1), scaled(16, 8, 12)), 0.06);
    const high = over > 0.5 && m ? moved(m, [WALK.to + 0.75, heightAt(WALK.to, WALK.z) + 2.4, WALK.z + 0.5]) : null,
      a = [foot[0] + 0.9 + 0.5 * sin(t * 0.8), foot[1] + 6.1, foot[2] + 1.4],
      tip = high ? high : a,
      now1 = on(spot),
      hung = [tip[0] + 0.2 * sin(t * 1.9), tip[1] - 0.8 * (high ? 0.9 : 1), tip[2]],
      back = moved(inverse(now1), tip);
    if (u > 3.12) {
      const { hands } = crew.botch(now1, { right: unit(back).map((v, i) => [1.8, 4.6, 0.6][i] + v * 2.7), left: [-2.8, 3 + 0.4 * sin(t * 2), 1.2], turn: 0.4 * sin(t * 0.7), nod: u < 3.8 ? -0.2 : 0.05, joy: u > 3.3 && u < 3.8 ? 1 : 0, stir: t * 2, blink: (t * 0.31) % 1 > 0.965 ? 0.1 : 1, wings: u < 3.9 ? 0.5 + 0.4 * sin(t * 5) : 0 }); // prettier-ignore
      lamp.rod(hands[1], tip, high ? SMALL * 0.28 : 0.05);
      lamp.put(hung, tip, high ? SMALL : 0.24, t);
      const d1 = on(at(foot[0] - 2.2, foot[1] - 0.12, foot[2] + 0.4), turn(0.7), scaled(0.25)),
        d2 = m ? on(m, at(WALK.to - 1.5, heightAt(WALK.to - 1.5, WALK.z + 0.2) - 0.05, WALK.z + 0.25), turn(0.6), scaled(SMALL * 0.92)) : d1; // prettier-ignore
      const d = d1.map((v, i) => mix(v, d2[i], over));
      d[7] += sin(over * PI) * 3.6;
      crew.fetch(d, { wag: sin(t * 11), nod: u < 3.8 ? -0.35 : 0, howl: u < 3.8 ? 0.4 + 0.4 * sin(t * 1.4) : 0, turn: 0.4 * sin(t * 0.9), flap: 0.1 * sin(t * 6) }); // prettier-ignore
    }
    const come = part(u, 3.1, 3.4),
      go = part(u, 3.72, 3.95);
    if (come > 0 && go < 1)
      for (const b of flock) {
        const at1 = (q) => {
          const r = b.r * mix(3.2, 1, come) * (1 + go * 3) + 0.7 * sin(q * 1.7 + b.p),
            a1 = b.a + q * b.w,
            x = cos(a1) * r,
            z = sin(a1) * r * 0.8;
          return [tip[0] + x, tip[1] - 0.4 + sin(b.tip) * z + 0.6 * sin(q * 2.3 + b.p * 3) + (1 - come) * -8, tip[2] + cos(b.tip) * z]; // prettier-ignore
        };
        const p = at1(t),
          v = minus(at1(t + 0.05), p);
        if (p[2] > -4) continue;
        const z = unit(v.map((q) => -q)),
          x = unit(cross([0, 1, 0], z)),
          up = cross(z, x),
          k = b.size;
        const pose = [x[0] * k, up[0] * k, z[0] * k, p[0], x[1] * k, up[1] * k, z[1] * k, p[1], x[2] * k, up[2] * k, z[2] * k, p[2]]; // prettier-ignore
        bugs.put(b.kind, pose, { open: 0.9, hue: b.hue, glow: 0.1 });
        if (hypot(...p) < 22 || full) bugs.wings(pose, [1, 1, 0.3 + 0.7 * sin(t * 40 + b.p), 0.75]);
      }
    return u > 3.16 ? hung : lampAt;
  }

  // the place on the shell under a point of the window: [across, along], both over the skin
  function under(px, py) {
    if (!now.m) return null;
    let best = 60 ** 2,
      hit = null;
    for (const side of [-1, 1])
      for (let j = 1; j < 30; j++)
        for (let i = 0; i < 16; i++) {
          const q = skin(j / 30, i / 16),
            [x, y, z] = moved(now.m, [q[0] * side, q[1], q[2]]),
            dx = ((x / -z / view.lens[0]) * 0.5 + 0.5) * view.W - px,
            dy = (0.5 - (y / -z / view.lens[1]) * 0.5) * view.H - py,
            d = dx * dx + dy * dy;
          if (d < best) ((best = d), (hit = [(side * i) / 16, j / 30]));
        }
    return hit;
  }
  void under;
  void gather;
  void query;

  return {
    size: layout,
    async ready() {
      await kit.ready();
      for (const n of needed) queue.push(n());
      while (queue.length) {
        work(12);
        await new Promise((r) => setTimeout(r));
      }
      for (const n of later) queue.push(n());
      if (held) {
        while (queue.length) work(1e4);
        shineAll();
      }
    },
    async idle() {},
    begin() {
      now.show = 0;
    },
    step,
    jump() {},
    draw,
    level() {},
    press() {},
    tap() {},
    change() {},
  };
}
