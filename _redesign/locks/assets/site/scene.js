/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dog wants out. Behind each door is another one, with another lock and another light, from morning to night: you scroll,
// the lock works, the door opens, and Fetch is through it before you are. Behind the last one is a garden.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { apps } from './apps.js';
import { clip, ease, min, max, abs, sin, exp, mix, PI } from './art.js';
import { drive, breath } from './drive.js';
import { metal, mat, rgb, NIGHT, GLASS } from './metal.js';
import { forge } from './forge.js';
import { finishes, PEARLS } from './finish.js';
import * as lock from './lock.js';
import { picking } from './picking.js';
import { first } from './first.js';
import { bars } from './bars.js';
import { dial, makeDial } from './dial.js';
import { rings, makeRings } from './rings.js';
import { rays, far } from './trim.js';
import { door, opening, between as opened } from './door.js';
import { garden, makeGarden } from './garden.js';
import { makeParts } from './parts.js';
import { makeBotch, makeFetch, botch, fetch } from './folk.js';

const LAST = 4, // the door to the garden
  CLEAR = [0.36, 0.44, 0.46, 1], // when the next door can be seen, all of it
  APART = 0.9; // of the way to the eye: how far one door stands behind the other
const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));
const query = new URLSearchParams(location.search);
const canvas = document.querySelector('canvas.world');
const held = query.has('u');
if (await surface(canvas, { colour: false, preserveDrawingBuffer: held }))
  start().catch((error) => {
    document.documentElement.classList.remove('js', 'lit', 'developing');
    console.error(error);
  });
// no 3D after all: the words stand on an ordinary page, and nobody waits for a scene
else document.documentElement.classList.remove('js');

async function start() {
  const gl = canvas.getContext('webgl2'),
    kit = card(gl),
    b = metal(kit);
  await breath();
  const fire = forge(kit);
  await Promise.all([kit.ready(), document.fonts.load("900 30px 'Piazzolla'").catch(() => {})]);
  const next = ahead(),
    say = (what) => what && !held && noise(what),
    pick = picking((what) => {
      say(what);
      // the key slams into its place, and everything feels it
      if (what === 'insert' && now) {
        strike(-now.W * 0.3, now.high, 0.9);
        now.hit(0.5);
      }
      if (what === 'clunk') now?.hit(0.25);
    });
  const blow = { x: 0, y: 0, far: 0, hard: 0 };
  let own = null,
    now = null,
    folk = null,
    parts = null,
    made = 0,
    book = null,
    near = -1,
    grown = null; // the garden, once it is painted
  const night = garden();
  const doors = [first(pick), bars(), dial(gl), rings()];
  // what has to be painted for a door, and where it is kept
  const kits = [null, null, { make: makeDial }, { make: makeRings }].map(
    (k) => k && { ...k, book: null, o: null, fine: 0 },
  );
  // what is heard and felt on the way through a door, once, whichever way you go
  const cues = [
    [0.03, 'ratchet'],
    [0.19, 'slide', 0.5],
    [0.44, 'bark'],
    [1.03, 'bolt', 0.12],
    [1.09, 'bolt', 0.12],
    [1.15, 'bolt', 0.12],
    [1.3, 'chain'],
    [1.42, 'bark'],
    [2.03, 'ratchet'],
    [2.09, 'ratchet'],
    [2.17, 'cork', 0.4],
    [2.5, 'bark'],
    [3.13, 'drop', 0.45],
    [3.28, 'slide'],
    [3.45, 'bark'],
    [4.17, 'clunk', 0.35],
    [4.24, 'slide'],
  ];
  let before = 0;
  const marks = []; // where a finger has struck: a star is punched there, and stays
  const strike = (x, y, hard) => Object.assign(blow, { x, y, far: 0, hard });

  // What is further down waits until the first door has been painted
  let waiting = [];
  const later = (work, how) => {
    // as many small steps at once as fit between two pictures
    const some = function* () {
      let from = performance.now();
      for (const _ of work())
        if (performance.now() - from > 36) {
          yield;
          from = performance.now();
        }
    };
    if (waiting) waiting.push([some, how]);
    else next.add(some, how);
  };
  async function begin() {
    const all = waiting ?? [];
    waiting = null;
    for (const [work, how] of all) next.add(work, how);
    next.add(() => doors[2].room[now?.calm ? 'done' : 'start'](), { at: 2 });
    // all of it is painted while the page is held, or at least while it still lies where it is
    const from = scrollY,
      many = next.left;
    await next.hurry(() => {
      window.loading?.to(1 - (0.7 * next.left) / many);
      return window.loading?.on || abs(scrollY - from) < 4;
    });
  }

  const past = (s, i) => {
    const f = s.frames[i];
    return i === Math.floor(s.u) ? s.inside : s.u > i ? f.end - f.top : 0;
  };
  // where the eye is between door `i` and the one behind it
  function between(s) {
    const i = min(LAST - 1, Math.floor(s.u)),
      w = min(1, s.u - i),
      from = doors[i].goes,
      go = ease(clip((w - from) / (1 - from))),
      gap = APART * s.eye;
    return { i, w, go, gap, here: gap * go, there: gap * (go - 1) };
  }
  const size = (s, z) => s.eye / max(1, s.eye - z);

  const plan = {
    // where the words and their plates are
    parts(frames) {
      Object.assign(frames[0], { menu: frames[0].all('.menu')[0], plate: frames[0].all('.nameplate')[0] });
      Object.assign(frames[1], {
        plate: frames[1].all('.china')[0],
        bolts: frames[1].all('.entries li'),
        hint: frames[1].all('.aside')[0],
      });
      frames[2].plate = frames[2].all('.leaf')[0];
      frames[LAST].line = frames[LAST].all('.nameplate')[0];
      for (const f of frames.slice(1, 4))
        f.texts = f
          .all('h2, h3, p, strong, small')
          .map((q) => ({ ...q, line: parseFloat(getComputedStyle(q.e).lineHeight) || 24 }));
      Object.assign(frames[3], {
        body: frames[3].all('.lock')[0],
        plate: frames[3].all('.china')[0],
        hint: frames[3].all('.aside')[0],
        floor: frames[3].all('.floor')[0],
      });
    },
    size(s) {
      const { W, H, frames } = s;
      // how many px of the window one unit of the key takes, and where its middle is
      const { menu, plate } = frames[0],
        low = H < 520 && W > H;
      s.wide = W > H * 1.2;
      const free = low || s.wide ? [menu.y + menu.h, H] : [menu.y + menu.h, plate.y];
      s.unit = min((W * (s.wide ? 0.5 : 0.93)) / 344, (free[1] - free[0] - 16) / 524);
      if (low) s.unit = (H * 0.62) / 292;
      s.high = (free[0] + free[1]) / 2 - H / 2;
      const full = level.now === 'full',
        page = full ? 2048 : 1024;
      const fine = min(3, max(s.unit * s.sharp * 1.25, s.sharp * min(W / 360, H / 700)));
      if (!own || fine > made * 1.2 || fine < made * 0.55) {
        const fresh = fire.book(page),
          set = [lock.make(fresh, fine), fresh.waiting, makeParts(fresh, fine)],
          crew = { botch: makeBotch(fresh, fine), fetch: makeFetch(fresh, fine) };
        const use = () => {
          book?.drop();
          [book, own, parts, folk] = [fresh, set[0], set[2], crew];
        };
        made = fine;
        if (!own) {
          use();
          plan.first = function* () {
            b.grain = yield* fire.grain(finishes, full ? 512 : 256);
            yield* fresh.work(set[1]);
            // once in the small, so that the card has everything in hand before anybody looks
            yield;
            const small = kit.target(36, 82);
            b.into = small;
            plan.draw(s);
            b.into = null;
            kit.drop(small);
          };
        }
        // with another size the old sheets serve until the new ones are ready
        later(
          function* () {
            yield* fresh.work();
            if (own === set[0]) return;
            if (made === fine) use();
            else fresh.drop();
          },
          { at: 0 },
        );
      }
      kits.forEach((k, i) => {
        if (!k) return;
        const sharp = min(3, doors[i].size(s) * s.sharp * 1.1);
        if (k.book && sharp < k.fine * 1.25 && sharp > k.fine * 0.5) return;
        later(
          function* () {
            const old = k.book,
              fresh = fire.book(page),
              o = k.make(fresh, sharp);
            // whoever is in a hurry sees each piece as soon as it is there
            if (!k.o) {
              fresh.lazy = true;
              Object.assign(k, { o, fine: sharp });
            }
            yield* fresh.work();
            old?.drop();
            fresh.lazy = false;
            Object.assign(k, { book: fresh, o, fine: sharp });
          },
          { at: i },
        );
      });
      // the garden is painted for this window
      const f = s.frames[5],
        g = min(H / 820, W / 300),
        line = f.h * (W > H ? 0.6 : 0.62);
      s.garden = { unit: g, line: line / g };
      const key = `${Math.round(W / g)} ${Math.round(H / g)} ${full}`;
      if (grown?.key !== key) {
        const old = grown,
          fresh = { key, o: null };
        grown = fresh;
        later(
          function* () {
            if (grown !== fresh) return;
            old?.book?.drop();
            const album = (fresh.book = fire.book(page));
            fresh.o = yield* makeGarden(album, min(3, g * s.sharp), {
              w: (W / g) * 1.04,
              h: H / g,
              line: line / g,
              name: document.querySelector('h1').textContent.trim().toUpperCase(),
              moon: [min(W / g / 2 - 90, 190) * (W > H ? 1 : 0.9), (line / g) * 0.42],
            });
            yield* album.air();
          },
          { at: 4.4 },
        );
      }
    },
    level(now, s) {
      plan.size(s);
    },
    // The words lie on the doors, and go where these go
    words(s, i, show) {
      const { u } = s;
      if (i === LAST) {
        const on = u > 3.86 && u < 4.07;
        show(s.frames[i].e, on ? { faint: min(clip((u - 3.86) / 0.1), clip((4.07 - u) / 0.05)) } : null);
        return on;
      }
      if (i > LAST) {
        const on = u > 4.6;
        show(s.frames[i].e, on ? { faint: clip((u - 4.66) / 0.24) } : null);
        return on;
      }
      const at = between(s);
      if (u < LAST && at.i === i) {
        show(s.frames[i].e, {});
        const z = at.here;
        if (z > s.eye * 0.8) return void show(s.frames[i].e, null);
        return doors[i].words(s, { w: at.w, z, go: at.go, k: size(s, z), past: past(s, i) }, show);
      }
      // on the next door they are there as soon as nothing stands in front of them
      if (u < LAST && at.i === i - 1 && at.w > CLEAR[at.i]) {
        const z = at.there;
        show(s.frames[i].e, { faint: clip((at.w - CLEAR[at.i]) / 0.08) });
        doors[i].words(s, { w: 0, z, go: 0, k: size(s, z), past: 0 }, show);
        return at.go > 0.9;
      }
      show(s.frames[i].e, null);
      return false;
    },
    begin,
    jump(s) {
      begin();
      next.now((job) => !job.at || abs(job.at - s.u) < 1.1 || s.u > 4);
      if (s.calm) night.still(pick.set);
      else night.begin(pick.set);
      if (s.calm || !query.has('since') || s.u > 0.5) pick.rest();
      else {
        pick.begin();
        for (let t = +query.get('since'); t > 0; t -= 1 / 60) pick.step(1 / 60);
      }
      const { room } = doors[2];
      if (s.calm) room.done();
      else room.start();
    },
    step(s, dt) {
      now = s;
      next.go(s.u);
      // the key comes when the page opens, or nobody sees it
      if (!window.loading?.on) pick.step(dt);
      if (!s.held && abs(s.u - before) < 0.6)
        for (const [at, what, hard] of cues)
          if (before < at !== s.u < at) {
            say(what);
            if (hard && !s.calm) s.hit(hard);
          }
      before = s.u;
      if (!s.calm && s.u < 4.1 && s.t % 5 < dt) say('scratch');
      if (blow.hard > 0.004) {
        blow.far += dt * 900;
        blow.hard *= exp(-dt * 3.2);
      } else blow.hard = 0;
      for (const m of marks) m.t += dt;
      const i = Math.round(s.u);
      doors.forEach((d, j) => {
        if (d.step && abs(s.u - j) < 1) d.step(dt, s, near === j && abs(s.u - j) < 0.05, say);
      });
      if (s.u > LAST) {
        if (near < 5 && i === 5 && !s.held && !s.calm) night.begin(pick.set);
        if (s.u > 4.5) night.step(dt);
      }
      near = i;
    },
    draw(s) {
      const { W, H, u } = s,
        l = b.light;
      const sway = s.calm ? 0 : sin(s.t * 0.31) * 0.03 + sin(s.t * 0.83) * 0.008;
      l.view[3] = sway * 0.6 + s.kick * 0.5 + sin((u % 1) * PI) * 0.05;
      b.begin(W, H, s.eye, book);
      l.wave = blow.hard ? [blow.x, blow.y, blow.far, blow.hard] : [0, 0, 0, 0];
      gl.clearColor(0.03, 0.02, 0.06, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (u > LAST) return outside(s);
      const at = between(s),
        { i, w, go, here, there } = at,
        d = doors[i];
      const cam = { s, w, z: here, go, k: size(s, here), past: past(s, i), t: s.t };
      const hole = u < LAST && w > 0 ? d.hole(s, w, go, cam.past) : null;
      if (hole) {
        b.only(hole.map((v) => v * cam.k));
        behind(s, i + 1, there, go, w, () => crew(s, at, true, true));
        b.flush();
        // light falls through the gap before anything can be seen
        const lit = (doors[i + 1]?.light ?? DUSK).sun,
          rise = clip((w - 0.12) / 0.3) * (1 - clip((go - 0.3) / 0.5));
        b.m = mat.flat();
        if (rise > 0.01) {
          rays(b, 0, 0, max(W, H) * 1.1, {
            turn: s.calm ? 0.2 : s.t * 0.1 + w * 2,
            ink: lit,
            alpha: rise * 0.34,
            n: level.now === 'full' ? 11 : 7,
          });
          b.glow(0, 0, max(W, H) * 1.2, max(W, H) * 1.2, { ink: lit, alpha: rise * 0.3 });
        }
        crew(s, at, true);
        b.only(null);
      }
      if (u >= LAST) {
        nightDoor(s, 0);
        crew(s, at, false);
        return b.flush();
      }
      lamp(s, d.light, sway, i ? 1 : pick.light);
      if (!i) l.mood[0] *= mix(0.45, 1, pick.light);
      l.far_[3] = here;
      if (here < s.eye * 0.86) {
        d.draw(b, kits[i] ? (kits[i].o ?? {}) : { lock: own, parts }, cam);
        stars(s, i, here);
        // a lock that falls, falls in front of them
        if (i === 3) crew(s, at, false);
        b.flush();
        d.front?.(b, kits[i]?.o ?? {}, cam);
        if (i !== 3) crew(s, at, false);
      }
      b.flush();
    },
    // a finger: on the first door it picks the lock. Everywhere the blow runs through the metal
    tap(s, x, y) {
      const X = x - s.W / 2,
        Y = y - s.H / 2;
      strike(X, Y, 0.5);
      if (s.u > 4.4) return void night.tap();
      if (s.u < 0.2 || abs(s.u - 4) < 0.3) return void pick.pick(X / s.unit, (Y - s.high) / s.unit);
      const i = Math.round(s.u);
      if (abs(s.u - i) > 0.2) return;
      const heard = doors[i].tap(s, X, Y, say);
      say(heard);
      if (heard === '') return;
      if (marks.length > 23) marks.shift();
      marks.push({ i, x: X, y: Y + past(s, i), t: 0, turn: ((x * 7 + y * 3) % 10) / 12 });
      say('star');
    },
    press(s, i) {
      if (i === 0) {
        const at = pick.next();
        return strike(at.x * s.unit, s.high + at.y * s.unit, 0.5);
      }
      if (i === 5) {
        noise('cat');
        return night.tap();
      }
      const d = doors[i];
      if (!d) return;
      const [x, y] = d.middle?.(s, s.inside) ?? [0, 0];
      say(d.tap(s, x, y, say));
      strike(x, y, 0.4);
    },
    change() {
      doors[2].room.app(apps.app);
    },
  };

  const DUSK = {
    ...NIGHT,
    mood: [1.25, 0.95, 0.9, 0.00012],
    far_: [0.05, 0.05, 0.12, 0],
    beam: 0.6,
  };
  // one light for everything that stands at the same door
  function lamp(s, k, sway, more) {
    const l = b.light,
      wide = min(s.W, s.H * 1.25);
    for (const c of ['sun', 'sky', 'low']) l[c] = k[c];
    l.mood = [k.mood[0], k.mood[1] * more, k.mood[2], k.mood[3]];
    l.far_ = [...k.far_];
    l.beam = [sway * wide * 2.4, s.u < 0.5 || s.u > 3.5 ? s.high : 0, wide * 0.84, k.beam];
  }
  // the door that comes next, and the floor on the way to it
  function behind(s, i, z, go, w, between) {
    const d = doors[i],
      k = d?.light ?? DUSK;
    lamp(s, k, 0, 1 + 0.35 * (1 - go));
    b.light.far_[3] = z;
    if (d) {
      const cam = { s, w: 0, z, go: 0, k: size(s, z), past: 0, t: s.t };
      d.draw(b, kits[i] ? (kits[i].o ?? {}) : { parts }, cam);
      stars(s, i, z);
      between();
      d.front?.(b, kits[i]?.o ?? {}, cam);
      b.m = mat.move(0, 0, z);
      far(b, s.frames[i].texts, 0, s.W, s.H, 1 - clip((w - CLEAR[i - 1]) / 0.08));
    } else nightDoor(s, z, 1);
    const y = s.H / 2 + 6,
      deep = APART * s.eye * 1.6;
    b.m = mat.mul(mat.move(0, y, z + deep / 2), mat.roll(PI / 2));
    b.plate(0, 0, s.W * 3, deep, {
      bevel: 0,
      ink: FLOOR[i],
      grain: PEARLS,
      deep: 0.5,
      fine: 0.7,
      gloss: GLASS(0.6),
    });
  }
  const FLOOR = ['#ffffff', '#ff7a52', '#5fc46a', '#8a5cf0', '#4a74cc'].map(rgb);
  function nightDoor(s, z) {
    lamp(s, DUSK, 0, 1);
    b.light.far_[3] = z;
    b.m = mat.mul(mat.move(0, s.high, z), mat.size(s.unit));
    const how = {
      wide: (s.W / 2 / s.unit) * (z ? 2.4 : 1.04),
      rise: (s.H / s.unit) * (z ? 1.3 : 0.7),
      up: pick.up,
    };
    lock.barrel(b, own, { ...how, away: 0 });
    lock.housing(b, own, { ...how, reach: pick.reach, bright: 1, flash: pick.flash, star: pick.star });
  }
  function stars(s, i, z) {
    if (!parts) return;
    b.m = mat.move(0, 0, z);
    for (const m of marks) {
      if (m.i !== i) continue;
      const hot = exp(-m.t * 2.4),
        y = m.y - past(s, i);
      b.sheet(parts.star, m.x, y, { size: 0.9 + hot * 0.5, turn: m.turn });
      b.glow(m.x, y, 26 + hot * 70, 26 + hot * 70, { ink: [1, 0.74, 0.38], alpha: 0.12 + hot });
    }
  }
  // Fetch is always the first through a door, and Botch runs after him. `ahead` draws whoever is already on the way, `hidden` whoever
  // climbs up behind the next plate
  function crew(s, at, ahead, hidden = false) {
    if (!folk) return;
    const { i, w, here, gap } = at,
      { t, calm } = s,
      last = s.u >= LAST,
      stand = last ? 0 : here,
      d = last ? null : doors[i];
    const seat = d?.seats(s, w) ?? lastSeats(s),
      then = last ? seat : (doors[i + 1]?.seats(s, 0) ?? lastSeats(s)),
      from = d?.runs ?? 1,
      start = d?.leave?.(s) ?? d?.seats(s, from) ?? seat;
    const floor = s.H / 2 + 2,
      shift = d ? past(s, i) : 0;
    for (const who of ['man', 'dog']) {
      const late = who === 'man' ? 0.06 : 0,
        q = last ? 0 : ease(clip((w - from - late) / (0.96 - from - late * 0.4)));
      const rise = clip((1 - q) / 0.2);
      if (q > 0 !== ahead || (ahead && hidden !== !!(doors[i + 1]?.climbs && rise < 1))) continue;
      const wag = calm ? 0.3 : sin(t * 9),
        shut = !calm && t % 4.1 < 0.12 ? 1 : 0;
      if (!q) {
        const [x, y, k, flip] = seat[who];
        b.m = mat.mul(
          mat.move(0, i || last ? 0 : -pick.jump * 26 * (who === 'dog' ? 1.3 : 1), stand),
          d?.ride?.(s, w) ?? mat.flat(),
        );
        const pose = calm ? {} : d?.pose?.(t, w)?.[who];
        if (who === 'dog')
          fetch(b, folk.fetch, x, y - shift, k, {
            flip,
            nose: -0.35,
            wag,
            look: [0, -0.6],
            scratch: !calm && t % 5 < 1.1 ? t * 24 : 0,
            ...pose,
          });
        else
          botch(b, folk.botch, x, y - shift, k, {
            lean: 0.02 * sin(t * 1.3),
            left: [-24, -30],
            right: [30, -58 + 3 * sin(t * 2)],
            look: [0.5, -0.6],
            shut,
            ...pose,
          });
        continue;
      }
      const [x0, y0] = start[who],
        [x1, y1, k1, flip] = then[who],
        k0 = seat[who][2],
        there = q === 1;
      const x = mix(x0, x1, q),
        y = mix(q < 0.5 ? y0 - shift : y1, floor, q < 0.5 ? clip(q / 0.12) : rise) - sin(rise * PI) * 46,
        k = mix(k0, k1, q),
        run = there ? 0 : 1;
      b.m = mat.move(0, 0, here - gap * q);
      if (who === 'dog')
        fetch(b, folk.fetch, x, y, k, {
          flip: there ? flip : x1 > x0 ? 1 : -1,
          walk: q * 60,
          stride: run,
          nose: there ? -0.35 : 0.1,
          wag,
          look: there ? [0, -0.6] : [0, 0],
        });
      else
        botch(b, folk.botch, x, y, k, {
          lean: run * 0.12,
          step: run * sin(q * 50) * 7,
          left: there ? [-24, -30] : [-22, -44 + 14 * sin(q * 50)],
          right: there ? [30, -58] : [24, -44 - 14 * sin(q * 50)],
          look: [0.5, -0.6],
          shut,
        });
    }
  }
  const lastSeats = (s) => {
    const f = s.frames[LAST].line,
      k = min(1, s.H / 960),
      y = f.y - s.H / 2 - 11,
      mid = f.x + f.w / 2 - s.W / 2,
      x = s.wide ? f.w / 2 - 40 * k : min(s.W / 2 - 60 * k, 190);
    return { dog: [mid + x, y, k, -1], man: [mid - x, y, k, 1] };
  };
  // when the last door moves they are out of its way, one to the left and one to the right
  function aside(s, w) {
    const q = ease(clip((w - 0.02) / 0.15)),
      seat = lastSeats(s),
      far = s.W / 2 + 90,
      wag = sin(s.t * 9);
    if (!folk || q >= 1) return;
    b.m = mat.move(0, -abs(sin(q * 9)) * 12, 40);
    const [x, y, k] = seat.dog,
      [X, Y, K] = seat.man;
    fetch(b, folk.fetch, mix(x, max(far, x + 90), q), y, k, {
      flip: q > 0 ? 1 : -1,
      walk: q * 40,
      stride: q > 0 ? 1 : 0,
      nose: 0.1,
      wag,
    });
    botch(b, folk.botch, mix(X, min(-far, X - 90), q), Y, K, {
      lean: -q * 0.12,
      step: sin(q * 30) * 7,
      left: [-24, -44 + 14 * sin(q * 30)],
      right: [24, -44 - 14 * sin(q * 30)],
      look: [-0.6, 0],
    });
  }
  // the last way: the two halves swing open, and the eye goes through
  function outside(s) {
    const { W, H, u } = s,
      w = u - LAST,
      o = opening(w, s.eye),
      l = b.light;
    const wide = (W / 2 / s.unit) * 1.04,
      hole = o.at < 40 ? W : opened(s, { swing: o.swing, at: o.at, size: s.unit, wide });
    if (o.swing > 0 && hole > 6 && grown?.o) {
      if (hole < W / 2) b.only([-hole, -H, hole, H]);
      Object.assign(l, NIGHT);
      l.far_ = [0.05, 0.05, 0.09, 0];
      l.beam = [-W * 0.1, H * 0.02, min(W, H) * 0.9, 0.35];
      l.mood = [1.15, 0.62, 1.5, 0.00004];
      l.wave = [0, 0, 0, 0];
      night.draw(b, grown.o, folk, s, {
        ...s.garden,
        far: o.far,
        down: u >= 5 ? s.inside : 0,
        light: mix(0.72, 1, clip(w * 1.6)),
        calm: s.calm,
        t: s.t,
        marks: marks.length,
      });
      b.only(null);
    }
    if (o.at < 40) return b.flush();
    lamp(s, DUSK, 0, 1);
    l.beam = [0, s.high, min(W, H * 1.25) * 0.84, 0.6 * (1 - ease(w * 1.6))];
    l.mood = [
      mix(1.25, 0.8, clip(w * 1.6)),
      mix(0.95, 0.2, clip(w * 1.5)),
      mix(0.9, 1.15, clip(w * 3)),
      0.00016,
    ];
    l.far_[3] = s.eye - o.at;
    door(b, own, parts, s, {
      swing: o.swing,
      at: o.at,
      y: s.high,
      size: s.unit,
      wide,
      rise: (H / s.unit) * 0.7,
      pick,
    });
    // before it gives, moonlight stands in the crack
    if (o.crack > 0 && o.swing < 0.16) {
      b.m = mat.flat();
      for (const [wide, ink, alpha] of [
        [34, [0.6, 0.8, 1], 0.7],
        [5, [0.9, 0.97, 1], 1.6],
      ])
        b.glow(0, 0, H * 1.5, wide * o.crack, { turn: PI / 2, thread: 1, ink, alpha: alpha * o.crack });
    }
    aside(s, w);
    b.flush();
  }
  if (!held) pick.begin();
  await drive(gl, canvas, plan);
}
