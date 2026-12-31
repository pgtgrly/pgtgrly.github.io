/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A white fox runs along a ridge, and where his tail strikes the snow the northern lights stand up. All night long a robot
// dog tries the same.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { flight, seenFrom } from './stage/flight.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { clip, ease, max, min, mix } from './paintbox.js';
import { nameRows } from './words.js';
import { drawnAll, drive } from './drive.js';
import { rehearsal } from './rehearsal.js';
import { grain } from './grain.js';
import { skin } from './mesh.js';
import { furrier } from './fur.js';
import { solids, BONES } from './solid.js';
import { DOT, PRINT, sprites } from './sprites.js';
import { sky } from './sky.js';
import { swarm } from './swarm.js';
import { film, mirror } from './film.js';
import { tries } from './tries.js';
import { snow } from './snow.js';
import { water } from './water.js';
import { hides } from './hide.js';
import { curtain, HIGH } from './curtain.js';
import { crest, ground, patch, range } from './land.js';
import { face, lumps } from './fox.js';
import { dog } from './dog.js';
import { botch, posedBotch } from './botch.js';
import { flying } from './flying.js';
import { word } from './letters.js';
import { LAST, way } from './path.js';
import { land, OPENING, pack, SLIPS } from './pack.js';
import { lights } from './night.js';
import { fjord } from './fjord.js';
import { workshop } from './workshop.js';
import { den } from './den.js';

const HOW = {
  light: {
    places: 420,
    shells: 5,
    cell: 0.034,
    many: 1500,
    flakes: 620,
    herring: 1500,
    flying: 460,
    grains: 1300,
    whale: 1,
    drops: 120,
    step: 0.46,
    fine: 0.75,
  },
  full: {
    places: 760,
    shells: 15,
    cell: 0.024,
    many: 7000,
    flakes: 1900,
    herring: 4200,
    flying: 900,
    grains: 2600,
    whale: 2,
    drops: 340,
    step: 0.24,
    fine: 1.2,
    mirrored: true,
  },
};
const canvas = document.querySelector('canvas.world'),
  root = document.documentElement;
const held = new URLSearchParams(location.search).has('u');
const FRIENDS = 1.65; // from here on the dog and Botch are there
const breath = () => new Promise((go) => setTimeout(go));
const ready = (part) => window.loading?.to(part); // how far he is with his way back, in the loader

if (
  await surface(canvas, {
    depth: true,
    colour: false,
    antialias: false,
    preserveDrawingBuffer: held,
  })
)
  start().catch((error) => {
    root.classList.remove('lit', 'developing', 'js');
    console.error(error);
  });
else root.classList.remove('js');

async function start() {
  const gl = canvas.getContext('webgl2'),
    kit = card(gl),
    how = HOW[level.now === 'full' ? 'full' : 'light'],
    next = ahead();
  const cut = sprites(kit);
  await breath();
  const night = sky(kit),
    many = swarm(kit, how.many),
    white = snow(kit),
    pool = water(kit),
    hide = hides(kit),
    curtains = curtain(kit, how.places);
  await breath();
  const coats = furrier(kit),
    hard = solids(kit),
    loose = flying(cut, how.flying),
    marks = cut.list(230),
    glass = mirror(kit),
    strong = level.now === 'full' ? film(kit) : null,
    rays = tries({ cut });
  let burn = 0; // how white the lights are from running
  const w = {
    kit,
    cut,
    white,
    pool,
    hide,
    coats,
    hard,
    loose,
    how,
    next,
    tries: rays,
    noise: (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name })),
    flick: (v) => (burn = max(burn, v)),
    eye: () => eye,
    dog: () => fetch,
    botch: () => friend,
  };
  let foxCoat, foxFace, fetch, friend, mountains, hills;
  const pieces = []; // of the ridge
  let done = 0;
  const first = 5;
  const job = (work, at) =>
    next.add(
      function* () {
        yield* work();
        if (at === 0) ready(0.1 + (0.4 * ++done) / first);
      },
      { at },
    );
  const strip = (from, to, at) =>
    job(function* () {
      pieces.push({ from, to, piece: white.load(yield* patch(from, to, -9, 13, how.step)) });
    }, at);
  job(function* () {
    w.speck = yield* grain(kit);
  }, 0);
  strip(-26, 14, 0);
  job(function* () {
    foxCoat = coats.coat(yield* skin(lumps(), { cell: how.cell }));
  }, 0);
  job(function* () {
    foxFace = hard.load(face());
    mountains = white.load(yield* range({}));
  }, 0);
  job(function* () {
    hills = white.load(yield* range({ from: -120, deep: 60, tall: 15, seed: 31, wide: 800, rows: 8 }));
  }, 0);
  strip(14, 52, 0.15);
  strip(52, 97, 0.35);
  strip(296, 342, 2.5);
  strip(342, 386, 3.1);
  strip(386, 432, 3.4);
  const act = { fjord: fjord(w), workshop: workshop(w), den: den(w) };
  next.add(
    function* () {
      fetch = hard.load(yield* dog(how.fine));
      yield;
      friend = hard.load(yield* botch(how.fine));
    },
    { at: FRIENDS },
  );
  await kit.ready();
  ready(0.1);
  await next.hurry((j) => j.at === 0);

  const lamps = lights(),
    team = pack(w);
  const his = new Float32Array(BONES * 12);
  let path,
    pose,
    eye,
    at = 0,
    rush = 0,
    asked = 0, // where the page was a picture ago
    dawn = 0,
    hidden = 0, // pictures drawn behind the loader
    page, // the state that drive.js keeps
    all = 0, // how many things are to be made for the way down
    menu = 90; // px that it takes at the top
  const tall = (s) => s.H > s.W * 1.05;

  /* ---- time ---- */
  const QUICK = 8.5; // how closely the eye follows the page
  const STUCK = [0, 1, 1, 1, 0]; // where words are longer than the window the eye goes down with them, so far
  const CLINGS = [0, 0.42, 0.42, 0.55, 0]; // parts of the window
  function look(s, dt) {
    // one soft spring for all: the eye, and whoever has his part at this place of the page
    const leap = s.u - asked;
    asked = s.u;
    if (!dt || s.calm) [at, rush] = [s.u, 0];
    // whoever jumps to the other end of the page doesn't fly through everybody on the way
    else if (Math.abs(leap) > 1.2) [at, rush] = [s.u - 0.4 * Math.sign(leap), 0];
    else
      for (let left = min(dt, 0.1); left > 1e-4; left -= 1 / 120) {
        const h = min(left, 1 / 120);
        rush += (QUICK * QUICK * (s.u - at) - 2 * QUICK * rush) * h;
        at += rush * h;
      }
    s.u = clip(at / 4) * 4;
    const { at: from, look: to, wide } = path.path(s.u),
      still = s.calm ? 0 : 0.0022 * wide;
    pose = {
      at: [from[0] + still * Math.sin(s.t * 0.5), from[1] + still * Math.sin(s.t * 0.37 + 1), from[2]],
      look: [...to],
      wide,
    };
    const go = ease((dawn - OPENING.from) / (OPENING.run + 0.5));
    const hasty = ease((s.u - 0.08) / 0.1), // somebody who doesn't wait for the opening takes him along
      shift = dawn < 4 ? -9.8 * (1 - go) * (1 - hasty) : 0,
      i = Math.round(s.u),
      { top, end } = s.frames[i],
      past = s.u - i;
    const sink =
      ((min(end - top, max(0, scrollY - top)) * STUCK[i]) / s.W) *
      pose.wide *
      (1 - ease(past > 0 ? past / 0.3 : (-past - 0.12) / 0.3));
    // the eye waits for whoever runs, and is not faster than he is
    const beside = (a, b) => ease((s.u - a) / 0.03) * ease((b - s.u) / 0.07);
    const wait = clip(0.5 + team.late / 16) * 16 - 8,
      with_ =
        max(hasty, ease((dawn - OPENING.over + 0.8) / 0.5)) * ease((0.57 - s.u) / 0.05) +
        beside(1.2, 1.8) +
        beside(3.08, 3.8),
      along = 0.92 * wait * with_,
      higher = crest(pose.look[0] + along) - crest(pose.look[0]);
    // where words come up the picture goes up with them, until what it shows has left the window
    const gone = max(0, scrollY - end),
      room = CLINGS[i] * s.H;
    if (room && !held) pose.look[1] -= ((room * Math.tanh(gone / room)) / s.W) * pose.wide * ease((0.42 - past) / 0.2); // prettier-ignore
    for (const p of [pose.at, pose.look]) {
      p[0] += shift + along;
      p[1] += (s.u < 1 || s.u > 3 ? higher : 0) - sink;
    }
    eye = seenFrom(pose, s.W, s.H, 0);
    eye.rows4 = eye.rows.flat();
  }
  const open = () =>
    dawn > OPENING.over ? 1.4 : 1.28 * clip((dawn - OPENING.from - 0.22) / (OPENING.run - 0.25)) ** 1.15;
  function move(s, dt) {
    const here = path.path(s.u);
    team.step(s, dt, here.look, tall(s), dawn, here.wide);
    act.fjord.step(s, dt);
    act.workshop.step(s, dt);
    act.den.step(s, dt);
    pool.step(dt);
    loose.step(dt, land);
    rays.step(dt, team.dogSeen ? team.dog.end() : [0, 0, 0]);
    const speed = Math.abs(team.fox.v);
    burn +=
      (clip((speed - 9) / 16) * (s.u < 0.8 ? 1 : 0) - burn) * (1 - Math.exp(-dt * (speed > 9 ? 5 : 1.6)));
    light(s, dt);
  }
  function light(s, dt) {
    const { u } = s;
    // the one lamp down here
    const dark = { at: [0, 0, 0], hue: [0, 0, 0], reach: 1 };
    if (u > 1.6 && u < 2.4) lamps.near = act.workshop.lamp();
    else if (u > 2.7 && u < 3.3) lamps.near = act.den.lamp(s);
    else if (u > 3.3) {
      const more = rays.light,
        k = team.catches > 0 ? 1 + 0.9 * more : 0.4 + 0.9 * Math.exp(-team.dog.flick * 4) + 1.9 * more;
      lamps.near = {
        at: team.dog.bones[15] ? team.dog.end() : [0, 0, 0],
        hue: [1.5 * k, 0.55 * k, 0.1 * k],
        reach: 0.9 + 1.6 * more,
      };
    } else lamps.near = dark;
    lamps.set({
      u,
      t: s.t,
      dt,
      W: s.W,
      H: s.H,
      eye,
      pose,
      open: open(),
      burn,
      catches: team.catches,
      begins: !held && !s.calm && u < 0.3 ? dawn : 9,
    });
  }

  /* ---- the picture ---- */
  // where words lie now: the menu, and those of the two places that can be seen at once
  const boxes = new Float32Array(16);
  function calm(s) {
    const k = canvas.height / s.H,
      box = (i, x, y, w, h) =>
        boxes.set([x * k, canvas.height - (y + h) * k, (x + w) * k, canvas.height - y * k], i * 4);
    const i = min(s.frames.length - 1, Math.floor(s.u + 1e-6));
    box(0, 0, -scrollY - 200, s.W, 200 + menu);
    for (const j of [0, 1]) {
      const { x, y, w: wide, h } = s.frames[min(s.frames.length - 1, i + j)].words;
      box(1 + j, x, y - scrollY, wide, h);
    }
    const line = s.lines.find((r) => r.y + r.h > scrollY - 90 && r.y < scrollY + s.H + 90);
    if (line) box(3, line.x, line.y - scrollY, line.w, line.h);
    else boxes.set([-9, -9, -9, -9], 12);
    return { calm: boxes, quiet: [(tall(s) ? 60 : 170) * k, 0.78, 0.33, 0] };
  }
  const NONE = new Float32Array(15),
    NOWHERE = new Float32Array(16).fill(-9);
  const DARK = { shape: DOT, hue: [0.01, 0.03, 0.1], alpha: 0.6 };
  // under each of their parts lies a soft dark place. It is small and sharp where they touch the snow
  function shadow(who, parts) {
    for (const [b, r] of parts) {
      const [a, c] = who.bones[b],
        p = who.point([(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2]);
      const up = max(0, p[1] - land(p[0], p[2]));
      if (up > 2.6) continue;
      const z = p[2] + up * 0.5,
        wide = r * (1 + up * 0.7);
      const e = 0.3,
        y = land(p[0], z),
        sx = (land(p[0] + e, z) - land(p[0] - e, z)) / (2 * e),
        sz = (land(p[0], z + e) - land(p[0], z - e)) / (2 * e);
      marks.flat([p[0], y + 0.03, z], [wide * 1.25, wide * 1.25 * sx, 0], [0, wide * 0.8 * sz, wide * 0.8], {
        ...DARK,
        alpha: 0.62 / (1 + up * 1.6),
      });
    }
  }
  const PARTS = [[1, 0.3], [2, 0.32], [5, 0.16], [10, 0.2], [13, 0.16], [19, 0.07], [23, 0.07], [27, 0.07], [31, 0.07]]; // prettier-ignore

  // on a wide window the name hangs low, and the mountains must not stand in it
  const bowed = (s) => (tall(s) ? 0 : -17 * (1 - ease((s.u - 0.1) / 0.3)));
  function draw(s, small) {
    const { u, t } = s,
      under = eye.at[1] < 0.02,
      x = eye.at[0];
    const shown = small ?? (strong && level.now === 'full' ? strong.sheet : null);
    const l = lamps.brightest(),
      green = lamps.now.mid;
    const all = {
      rows: eye.rows4,
      eye: eye.at,
      lampAt: lamps.lampAt,
      lampHue: lamps.lampHue,
      night: under ? [0.03, 0.13, 0.17] : lamps.night,
      haze: under
        ? [0.003, 0.034 + 0.014 * l, 0.046 + 0.008 * l, 0.03]
        : [0.018 + 0.02 * l * green[0], 0.042 + 0.045 * l * green[1], 0.1 + 0.02 * l * green[2], 0.0036],
      ...calm(s),
    };
    // the water shows the sky where any water is in sight
    const wet = !under && (u < 0.8 || (u > 1.2 && u < 1.92) || (u > 2.14 && u < 2.9));
    if (wet) turned(s, all, l);
    kit.onto(shown);
    gl.clearColor(0.02, 0.03, 0.08, 1);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const { fox, dog: he } = team;
    // what is hard comes first, from near to far
    act.workshop.opaque(s, all);
    act.den.opaque(s, all);
    act.fjord.opaque(s, all);
    if (team.dogSeen && fetch) hard.draw(fetch, he.out, { glow: 0.8 + 1.1 * ease(team.catches * 3) }, all);
    if (u > 3.72 && friend) {
      const up = ease((team.catches - 0.25) / 0.3),
        wave = 0.09 * Math.sin(t * 7) * up;
      const fx = LAST + (tall(s) ? 1.3 : 2.5),
        fz = -0.75;
      posedBotch(his, {
        at: [fx, ground(fx, fz) - 0.03, fz],
        turn: -2.05,
        size: 0.92,
        clock: t,
        hands: [
          [0.1, mix(0.2, 0.93, up) + wave, 0.27],
          [0.1, mix(0.2, 0.93, up) - wave, -0.27],
        ],
        nod: mix(0.05, -0.22, up),
        look: 0.1 * Math.sin(t * 0.7),
        bob: 0.03 * Math.abs(Math.sin(t * 5)) * up,
        blink: t % 3.7 < 0.13 ? 1 : 0,
      });
      hard.draw(friend, his, {}, all);
    }
    white.begin(all, w.speck, { exposure: 0.8 * (tall(s) ? 1 : 1 - 0.55 * ease(1 - Math.abs(u - 2) * 4)) });
    for (const { from, to, piece } of pieces) if (to > x - 16 && from < x + 24) white.draw(piece);
    act.workshop.snow();
    if (!under) {
      white.draw(hills, [x * 0.75 + 20, 0, 0], 0.09);
      white.draw(mountains, [x * 0.9, bowed(s), 0], 0.05);
    }
    pool.draw(all, {
      grain: w.speck,
      clock: t,
      level: 0,
      deep: under ? [0.004, 0.05, 0.06] : [0.004, 0.014, 0.034],
      sky: [0.016, 0.034, 0.085],
      glow: lamps.glow,
      glowHue: lamps.glowHue,
      mirror: glass.sheet,
      over: [shown?.w ?? canvas.width, shown?.h ?? canvas.height, wet ? 1 : 0],
    });
    night.draw(
      eye,
      under
        ? {
            high: [0.02, 0.2 * l + 0.03, 0.17 * l + 0.05],
            low: [0.003, 0.034 + 0.014 * l, 0.046 + 0.008 * l],
            glow: lamps.glow,
            glowHue: NONE,
          }
        : { ...NIGHT, glow: lamps.glow, glowHue: lamps.glowHue, grain: w.speck, milk: ease(1 - l * 2.4) },
    );
    if (!under) {
      many.stars(eye, all, how.many, t, 1.15 - 0.6 * min(1, l));
      if (team.catches > 0.05)
        curtains.draw(
          eye,
          { ...lamps.wide((tall(s) ? 1.05 : 0.7) * ease(team.catches * 1.5), true), ...all },
          w.speck,
          {
            line: false,
          },
        );
      // a wide window has room for a second cloth behind the first
      const back = strong && !tall(s) ? 0.42 * ease((0.3 - u) / 0.15) : 0;
      if (back) curtains.draw(eye, { ...lamps.wide(back, false), ...all }, w.speck, { line: false });
      if (lamps.loose.state[3]) curtains.draw(eye, { ...lamps.loose, ...all }, w.speck);
      curtains.draw(eye, { ...lamps.now, ...all }, w.speck);
    }
    // what lies on the snow
    marks.clear();
    const e = 0.2;
    team.prints.forEach(([px, py, pz, r], i) => {
      if (Math.abs(px - x) > 14) return;
      const sx = (ground(px + e, pz) - ground(px - e, pz)) / (2 * e),
        sz = (ground(px, pz + e) - ground(px, pz - e)) / (2 * e);
      marks.flat([px, py, pz], [0, r * -sz, -r], [r, r * sx, 0], {
        shape: PRINT,
        hue: [0.02, 0.05, 0.14],
        alpha: 0.55 * min(1, (i + 3) / 20),
      });
    });
    if (team.foxSeen && !team.leap) shadow(fox, PARTS);
    if (team.dogSeen) shadow(he, PARTS);
    if (u > 3.72)
      marks.flat(
        [LAST + (tall(s) ? 1.3 : 2.5), ground(LAST + 1.3, -0.7) + 0.05, -0.7],
        [0.3, 0, 0],
        [0, 0, 0.2],
        DARK,
      );
    act.workshop.marks(s, marks, DARK);
    act.den.marks(s, marks, DARK);
    marks.draw(eye);
    // what is soft comes last
    act.fjord.soft(s, eye, green);
    act.den.fur(s, all);
    if (team.foxSeen) {
      hard.draw(foxFace, fox.out, {}, all);
      coats.draw(
        foxCoat,
        fox.out,
        // far away nobody sees the single hairs, and beside the ice there is much else to draw
        {
          shells: Math.ceil(
            how.shells * (pose.wide > (tall(s) ? 5.4 : 14) ? 0.45 : u > 1.6 && u < 1.95 ? 0.8 : 1),
          ),
          wind: [-0.0075 * fox.v, 0, 0],
          exposure: 1.9 + 0.7 * ease((0.2 - u) / 0.15),
        },
        all,
      );
    }
    act.den.soft(s, eye);
    act.workshop.soft(s, eye);
    rays.draw(eye, t);
    swarms(s, all, l, green, under);
    loose.draw(eye, {
      fire: green,
      dog: [1, 0.45, 0.08],
      white: [0.42 + 0.3 * l * green[0], 0.5 + 0.35 * l * green[1], 0.62 + 0.25 * l * green[2]],
    });
    if (strong && shown === strong.sheet)
      strong.show(t, (under ? 0.34 : u > 3.8 ? 0.72 : 0.95) * (1 - 0.62 * lamps.now.state[1]) * (1 - 0.35 * ease(1 - Math.abs(u - 1.8) * 2)), all); // prettier-ignore
  }

  // flakes in the air, what glows in the sea, herring, and sparks for the one who did it
  function swarms({ u, t }, all, l, green, under) {
    const lit = (c, base, much) => base[c] + much * l * green[c];
    if (under) {
      const pale = [0, 1, 2].map((c) => lit(c, [0.16, 0.34, 0.36], 0.4));
      const shoal = act.fjord.shoal(u, pose.look);
      if (shoal) many.herring(eye, all, how.herring * shoal.much, t, { ...shoal, hues: [[0.012, 0.09, 0.1], pale.map((v) => v * 1.5)] }); // prettier-ignore
      many.air(eye, all, how.many * 0.5, t, { size: 0.022, wind: [0.12, -0.1, 0.05], box: 13, hues: [pale], add: 0.8 }); // prettier-ignore
      return;
    }
    const white = [0, 1, 2].map((c) => lit(c, [0.4, 0.5, 0.72], 0.5) * 0.8);
    const warm = lamps.near.hue.map((v, c) => white[c] + v * 0.3);
    many.air(eye, all, how.flakes, t, { size: 0.024, wind: [-0.7, -0.62, 0.25], box: 12, hues: [warm] });
    if (team.catches > 0.02)
      many.air(eye, all, how.many * 0.6 * team.catches, t, { size: 0.036, wind: [0.25, 1.9, 0], box: 13, hues: [[1, 0.42, 0.08], [0.1, 0.95, 0.85]], add: 1, tall: 1.6 }); // prettier-ignore
  }

  const NIGHT = { high: [0.007, 0.01, 0.04], low: [0.02, 0.046, 0.105] };
  // everything over the water once more, upside down: the sky, its lights, the mountains, and at full the whale
  function turned(s, all, l) {
    const flip = (v) => [v[0], -v[1], v[2]],
      rows4 = eye.rows4.map((v, i) => (i % 4 === 1 ? -v : v)),
      down = {
        ...eye,
        at: flip(eye.at),
        front: flip(eye.front),
        right: flip(eye.right),
        up: flip(eye.up),
        rows4,
      };
    const light = { ...all, rows: rows4, eye: down.at, calm: NOWHERE };
    kit.onto(glass.sheet);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (how.mirrored) act.fjord.opaque(s, light);
    white.begin(light, w.speck, { exposure: 0.8 });
    white.draw(hills, [eye.at[0] * 0.75 + 20, 0, 0], 0.09);
    white.draw(mountains, [eye.at[0] * 0.9, bowed(s), 0], 0.05);
    night.draw(down, { ...NIGHT, glow: lamps.glow, glowHue: lamps.glowHue });
    if (how.mirrored) many.stars(down, light, how.many, s.t, 1.6 - 0.6 * min(1, l));
    curtains.draw(down, { ...lamps.now, ...light }, w.speck, { line: how.mirrored });
  }

  // the name as px of the window: two rows on a phone, one on a wide window
  function rows(s, box, much) {
    const [given, last] = nameRows,
      [a, b] = [word(given).w, word(last).w];
    if (tall(s)) {
      const px = min(s.W * 0.05, 60),
        wide = box.w - 2 * px,
        h = box.h * (much > 1 ? 0.34 : 0.37),
        w2 = wide * min(1, (b / a) * 1.12);
      return [
        { text: given, x: box.x + px, y: box.y + box.h * (much > 1 ? 0.02 : 0.06), w: wide, h },
        { text: last, x: box.x + box.w / 2 - w2 / 2, y: box.y + box.h * (much > 1 ? 0.5 : 0.58), w: w2, h },
      ];
    }
    const wide = min(box.w * 0.84, s.H * 2) * much,
      gap = 0.5,
      one = wide / (a + b + gap),
      h = min(box.h * 0.6, one * 0.95),
      x = box.x + box.w / 2 - wide / 2,
      y = box.y + box.h * 0.42 - h / 2;
    return [
      { text: given, x, y, w: one * a, h },
      { text: last, x: x + one * (a + gap), y, w: one * b, h },
    ];
  }

  function sheets() {
    const { width: a, height: b } = canvas,
      part = level.now === 'full' ? 0.6 : 0.32;
    glass.size(Math.ceil(a * part), Math.ceil(b * part));
    if (strong && level.now === 'full') strong.size(a, b);
  }
  const once = rehearsal(gl),
    hall = mirror(kit);
  async function rehearse(places) {
    const s = page;
    hall.size(16, 16);
    for (const u of places) {
      if (!window.loading?.on || s.calm || held) break;
      await once(
        () => {
          const here = s.u;
          gl.enable(gl.SCISSOR_TEST);
          gl.scissor(0, 0, 16, 16);
          s.u = u;
          plan.jump(s);
          if (u === 4) team.catches = 1;
          loose.bubbles(pose.look, 0.1, 2);
          loose.step(0, land);
          draw(s, strong && level.now === 'full' ? strong.sheet : hall.sheet);
          loose.clear();
          gl.disable(gl.SCISSOR_TEST);
          s.u = here;
          dawn = 0;
          plan.jump(s);
        },
        () => drawnAll(gl),
      );
    }
  }
  const plan = {
    // the page doesn't open before all of this is done. It has to be told before the first picture counts as there
    async warm() {
      all = next.left + 1;
      await rehearse([0]);
      window.loading?.wait(next.hurry().then(() => rehearse([4, 3.6, 3, 2.5, 2, 1.3, 1, 0.5])));
    },
    *size(s) {
      page = s;
      sheets();
      menu = document.querySelector('.menu').getBoundingClientRect().height;
      path = flight(way(s.W, s.H));
      const up = tall(s) ? [1, 0.26] : [1, 1];
      for (const [k, i] of [
        [0, 0],
        [1, 4],
      ]) {
        const at = seenFrom(path.path(i), s.W, s.H);
        curtains.write(k, rows(s, s.frames[i].name, k ? 1.12 : 1), at, s.W, at.at[1] + HIGH, up);
      }
      yield;
      yield* act.workshop.fit(s, path.path(2), tall(s));
      plan.jump(s);
    },
    level: () => sheets(),
    jump(s) {
      if (s.u > 0.2 || s.calm || held) dawn = max(dawn, 9);
      if (s.calm || held) {
        next.now((j) => Math.abs(j.at - s.u) < 0.9 || (s.u > 2.8 && j.at === FRIENDS));
        act.workshop.settle();
      }
      look(s, 0);
      const here = path.path(s.u);
      team.jump(s, here.look, tall(s), dawn, here.wide);
      act.fjord.jump(s.u);
      SLIPS.forEach((at, i) => Math.abs(s.u - at) < 0.03 && rays.held(team.dog.end(), i));
      move(s, 0);
    },
    step(s, dt) {
      // he starts to run when the page opens. Until then all the other places are made, one small step after the other
      if (!window.loading?.on) dawn += dt;
      next.go(s.u);
      if (window.loading?.on) ready(1 - (0.5 * next.left) / all);
      look(s, dt);
      move(s, dt);
    },
    draw(s) {
      // behind the loader nobody sees it, and the time is better spent on what has to be made
      if (window.loading?.on && !s.calm && hidden++ > 1) return;
      draw(s);
    },
    tap(s, x, y) {
      const { u } = s;
      if (Math.abs(u - 2) < 0.3) {
        const at = eye.meets(x, y, -1.05);
        if (at && act.workshop.toy.tap(at[0], at[1])) return;
        return act.workshop.spark(1.3);
      }
      if (Math.abs(u - 3) < 0.25) return act.den.wake();
      if (u > 0.76 && u < 1.2) {
        const at = eye.meets(x, y, 3);
        if (at) loose.bubbles(at, 0.4, 12);
        act.fjord.sing();
        return w.noise('whale');
      }
      if (u > 3.8) team.round();
      lamps.tap(x / s.W);
      w.flick(0.35);
      w.noise('ray');
    },
    press(s, i) {
      if (i === 1) {
        act.fjord.sing();
        w.noise('whale');
      } else if (i === 2) act.workshop.spark(1.4);
      else if (i === 3) act.den.wake();
      else if (i === 4) {
        team.round();
        w.noise('catch');
      } else {
        lamps.tap(0.12 + 0.76 * ((performance.now() * 0.000618) % 1));
        w.flick(0.35);
        w.noise('ray');
      }
    },
    change() {
      act.workshop.toy.change();
    },
  };
  await drive(gl, canvas, plan);
}
