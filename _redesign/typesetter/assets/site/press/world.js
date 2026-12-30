/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The whole press. The window is the paper, and the paper only ever sees what is in front of it: a deep shaft with four pillars, and
// at its end the wall of type. Between two stops the shaft is open. Then the wall comes down, it is dark for a tenth of a second,
// the iron lifts at its lower edge, and there is the next sheet with ink on it that is still wet.
//
// stage.js calls tick(dt) and show(). Everything that can be seen is worked out from `s.y` and from how long ago a page was hit,
// so a picture that is held still needs no history.
import { card } from '../stage/card.js';
import { sheets } from '../stage/sheets.js';
import { ahead } from '../stage/ahead.js';
import { level } from '../stage/levels.js';
import { sceneRatio } from '../surface.js';
import { grain } from './grain.js';
import { relief } from './relief.js';
import { solids } from './solids.js';
import { row, set } from './type.js';
import { lift, rolls, slab, threads } from './iron.js';
import { ALL, INKS, LAMP, TINTS } from './colours.js';
import { clamp, mix, smooth } from './ease.js';
import { first } from './first.js';
import { tray } from './tray.js';
import { talk } from './talk.js';
import { tracks } from './tracks.js';
import { hanging } from './ways.js';
import { DRAWN, FALL, FIRST, INKED, NEAR, hangs, opened } from './open.js';
import { field, line } from './line.js';

const DOTS = { full: 2300000, light: 345000, still: 455000 }, // of the canvas
  PAGE = { full: 2800000, light: 620000, still: 620000 }, // of one page of type
  VEIL = 3; // the picture with the shadows is so many times smaller than the window
export const HEAD = 0.34, // windows of blank paper above a stop
  FOOT = 22, // px of it below one
  HIT = 0.3, // how far from the top of the window the next stop is when the iron falls
  BLACK = 0.1,
  LIFT = 0.66,
  APART = 1.05, // seconds between two hits, at the least
  DRY = 7, // seconds until the ink is
  SLOW = 55, // ms from one picture to the next
  WAITS = 1300; // ms that the roller takes at the most, by the clock on the wall
const FLAT = [0, 0, 0, 0],
  SHINE = [1, 0.8, 0.5, 0.4], // how much of the lamp the ink of each page shows
  EVER = 1e3; // seconds: long ago

export async function world(canvas, s) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: true,
    depth: true,
    powerPreference: level.now === 'full' ? 'high-performance' : 'low-power',
  });
  if (!gl) return null;
  // in small steps, so that the page can go on in between
  const breath = () => new Promise((go) => setTimeout(go));
  // until the card has done all that it was given, so that no picture has to wait for it
  async function caught() {
    const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    for (let i = 0; i < 80; i++) {
      await breath();
      if (gl.getSyncParameter(done, gl.SYNC_STATUS) === gl.SIGNALED || gl.isContextLost()) break;
    }
    gl.deleteSync(done);
  }
  const kit = card(gl),
    R = relief(kit);
  await breath();
  const back = sheets(kit, { pages: 2 }),
    B = solids(kit, { weak: level.now !== 'full' }),
    next = ahead(),
    one = (dot) => {
      const t = kit.texture();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(dot));
      return { t, w: 1, h: 1, wide: 1, high: 1 };
    },
    dark = one([0, 0, 0, 0]),
    blank = one([128, 128, 0, 0]), // a page that nothing is printed on yet
    pages = s.stops.slice(0, -1).map((stop, i) => ({ i, stop, printed: false, age: EVER, touched: [] }));
  let fibres = null,
    veil = null,
    hit = null, // the wall is on its way: { page, t, from }
    last = -9, // when the iron fell the last time
    thumb = 0.6, // how much ink is on it
    opening = -1, // seconds since the start, while it lasts
    rolled = 0, // how far the roller has gone over the name: as far as the first way down is ready, from 0 to 1
    drawn = 0, // seconds since it got to the end
    began = 0,
    waits = false, // behind the loader, which shows the same picture. The iron falls when the page opens
    shown = 0, // pictures so far
    lifted = 1,
    ran = 0;
  await breath();
  await kit.ready();
  const dot = kit.target(4, 4),
    first_ = R.warm(blank, dot);
  while (!first_.next().done) await caught();
  B.block(0, 0, 0, 1, 1, 1);
  B.shade(dot, 4, 4, [2, 2], [0, 0, 100, 1]);
  kit.onto(null);
  B.draw({ view: [4, 4, 2, 2], lamp: [0, 0, 100, 1], grain: blank });
  await caught();
  kit.drop(dot);
  const root = document.documentElement;
  const noise = (name) => !s.still && document.dispatchEvent(new CustomEvent('noise', { detail: name }));

  /* ---- who is on which page ---- */
  const marks = []; // thumbs and paws that are not on their pages yet
  const stamps = new Map(); // words that have been printed in passing
  let stamped = null,
    knock = { at: -9, x: 0, y: 0 };
  const about = {
    s,
    noise,
    pages,
    touch: (page, x, y, how) => touch(page, x, y, how),
    wave: (page, x, y, power) => ((page ?? pages[1]).wave = { x, y, at: s.time, power }),
    press: () => own.press(1, NEAR),
    stamp(word, room, whole) {
      stamped = { word, at: s.time, whole, room };
    },
  };
  const scenes = [first(about), tray(about), talk(about), tracks(about)],
    hall = line(about),
    end = s.stops.at(-1);
  let ticket = 0; // how far down the last stop the words begin
  const glow = back.paint(200, 200, (c) => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 100);
    for (const [at, a] of [
      [0, 1],
      [0.1, 0.62],
      [0.28, 0.24],
      [0.6, 0.06],
      [1, 0],
    ])
      g.addColorStop(at, `rgba(255,190,104,${a})`);
    c.fillStyle = g;
    c.fillRect(-100, -100, 200, 200);
  });
  await breath();
  const open = opened({ gl, canvas, R, B, back, glow, s, pages, blank });
  function touch(page, x, y, how) {
    page.touched.push([x, y, how]);
    if (page.ready) marks.push([page, x, y, how]);
  }
  // some at a time, for a dog that comes over three sheets leaves a lot of them
  function press(many) {
    for (const [page, ...mark] of marks.splice(0, many)) {
      if (page.ready) R.touch(page.relief, ...mark);
      page.stale = true;
    }
  }
  // what was left on a page has to be seen from far away as well
  function finer(all) {
    for (const page of pages) {
      if (!page.stale || !page.ready || marks.some((m) => m[0] === page)) continue;
      page.stale = false;
      R.finer(page.relief);
      if (!all) return true;
    }
    return false;
  }
  function print_(word) {
    if (!stamps.has(word))
      stamps.set(
        word,
        back.paint(
          300,
          86,
          (c) => {
            c.fillStyle = `rgb(${INKS[1][0].map((q) => Math.round(q * 255))})`;
            row(c, word, -148, -40, 296, 80);
          },
          { fine: 1.6 },
        ),
      );
    return stamps.get(word);
  }

  /* ---- the pages ---- */
  let settled = 0,
    made = false, // whether a piece of a page has been made since the last picture
    drew = 0,
    tried = false,
    trying = false, // whether a place is being drawn before anybody gets there
    ticked = 0;
  function* told(steps) {
    for (;;) {
      const { done, value } = steps.next();
      made = true;
      if (done) return value;
      yield;
    }
  }
  // whether a page that was set again has everything where it was
  const alike = (a, b) =>
    a.high === b.high &&
    a.app === b.app &&
    a.lines.length === b.lines.length &&
    a.lines.every(({ say, x, y }, i) => {
      const other = b.lines[i];
      return say === other.say && Math.abs(x - other.x) + Math.abs(y - other.y) < 1;
    });
  function* typeset(page, bare, keep) {
    // the first pictures come before the pages that nobody sees yet
    while (shown < 4 && !s.still && !waits && page.i > s.u + 0.1) yield;
    const { stop, i } = page,
      forme = set(stop.el, stop.from, bare),
      dots = Math.min(s.sharp, Math.sqrt(PAGE[level.now] / (forme.wide * forme.high)));
    if (keep && page.ready && alike(forme, page.forme)) return i;
    if (keep) page.ready = false;
    yield;
    const paint = (c, y0, y1) => {
      forme.paint(c, y0, y1);
      page.made = Math.max(page.made ?? 0, (0.6 * y1) / forme.high);
    };
    const mask = yield* back.canvas(forme.wide, forme.high, paint, { scale: dots });
    page.relief = yield* R.bake(mask, forme.wide, forme.high, dots, page.relief, (k) => {
      page.made = Math.max(page.made, 0.6 + 0.4 * k);
    });
    back.drop(mask);
    page.forme = forme;
    for (let i = marks.length; i--;) if (marks[i][0] === page) marks.splice(i, 1);
    for (const t of page.touched) marks.push([page, ...t]);
    page.ready = true;
    page.times = (page.times ?? 0) + 1;
    scenes[i]?.fit?.(forme);
    if (page.printed && !page.begun) begin(page);
    return i;
  }
  // the pages as they are seen from the drying room, once for every time that they were made
  let hung = '';
  function far() {
    function* work() {
      const now = [s.W, s.H, ...pages.map((page) => page.times)].join();
      if (now === hung) return;
      yield* told(hall.print(R, pages, blank));
      hung = now;
    }
    next.add(work, { at: pages.length });
  }
  // how much of the page's own words is to be seen while the drawing has something to say about it
  function say(page, ink) {
    if (page.ink === ink) return;
    page.ink = ink;
    if (ink) page.stop.el.setAttribute('data-ink', ink);
    else page.stop.el.removeAttribute('data-ink');
  }
  function uncover(page, y) {
    const edge = `${Math.max(0, y ?? 0).toFixed(0)}px`,
      [left, right] = ['-20px', 'calc(100% + 20px)'];
    // the row of links at the top of the first page is never behind the iron
    page.stop.el.style.clipPath =
      y === null
        ? ''
        : page.i
          ? `inset(${edge} -20px 0 -20px)`
          : `polygon(${left} 0, ${right} 0, ${right} 3.6rem, ${left} 3.6rem, ${left} max(3.6rem, ${edge}), ${right} max(3.6rem, ${edge}), ${right} 100%, ${left} 100%)`;
  }
  // whoever lives on this page comes in now, or has been there for long
  function begin(page) {
    if (!page.ready) return;
    page.begun = true;
    scenes[page.i]?.begin(s.still || page.age > 2 ? 30 : 0, page);
  }
  function print(page, age = 0) {
    page.printed = true;
    page.age = age;
    say(page, '');
    if (!page.begun) begin(page);
  }
  function strike(page, from) {
    if (hit) return;
    if (!page.ready || s.time - last < APART) return print(page, page.ready ? 0.9 : EVER);
    last = s.time;
    hit = { page, t: 0, from, points: ends(page) };
    noise('thump');
  }
  // where threads of ink are pulled: at the feet of the largest letters
  function ends({ forme, stop }) {
    const out = [],
      many = level.now === 'full' ? 30 : 18;
    for (const box of forme.big)
      for (let i = 0; i < many; i++) {
        const row = i % box.rows;
        out.push([
          box.x + (box.w * (i + 0.5)) / many,
          box.y + ((row + 0.35 + 0.5 * ((i * 0.618) % 1)) * box.h) / box.rows + stop.from,
        ]);
      }
    return out;
  }

  // the last knock that went through a sheet: the iron, or a thumb
  function runs(page) {
    const { wave } = page,
      t = wave ? s.time - wave.at : 9;
    if (t < page.age && t < 0.9)
      return [wave.x, wave.y, 14 + t * 900, (1 - t / 0.9) ** 2 * 0.62 * wave.power];
    return page.age < 1
      ? [s.W / 2, s.y + s.H / 2 - page.stop.from, page.age * 1500, (1 - page.age) ** 2 * 0.5]
      : FLAT;
  }

  // one picture of a place further down, while the loader is in front of it. It has come when the card is through with it
  async function ahead_(at) {
    if (hit) return;
    const { u, y } = s,
      was = [opening, ...pages.map((page) => page.printed)],
      i = Math.floor(at),
      [a, b] = [s.stops[i], s.stops[i + 1]];
    s.u = at;
    s.y = a.until + (at - i) * (b.from - a.until);
    opening = -1;
    for (const page of pages) page.printed = page.i <= i;
    trying = true;
    own.show();
    trying = false;
    Object.assign(s, { u, y });
    [opening] = was;
    for (const page of pages) page.printed = was[page.i + 1];
    await caught();
  }

  const own = {
    gl,
    busy: false,
    size() {
      s.sharp = sceneRatio(s.W, s.H, devicePixelRatio || 1, 1, DOTS[level.now], 4096);
      canvas.width = Math.round(s.W * s.sharp);
      canvas.height = Math.round(s.H * s.sharp);
      R.size(s.W, s.H);
      veil = kit.target(Math.ceil(s.W / VEIL), Math.ceil(s.H / VEIL), { reuse: veil ?? undefined });
    },
    // `grown`: the window is as wide as it was, and something on the page got longer or shorter. Sheets that are as they were stay
    sized(grown) {
      next.clear();
      if (!fibres) next.add(() => grain(kit), { at: 0 }).then((t) => (fibres = t));
      for (const page of pages) {
        page.ready &&= !!grown;
        next.add(() => told(typeset(page, false, grown)), { at: page.i });
      }
      ticket =
        end.el.querySelector('.words').getBoundingClientRect().top - end.el.getBoundingClientRect().top;
      hall.fit(pages, ticket);
      far();
    },
    async ready(u, all) {
      next.go(u);
      if (all) next.now();
      else {
        await next.hurry((job) => job.at === 0);
        await next.hurry((job) => job.at <= u + 0.01);
        await caught();
      }
    },
    // everything that is seen on the way down is made, and drawn once, while the page can't be scrolled yet
    async all() {
      const { loading } = window;
      if (s.still) return;
      if (level.now === 'full' && loading?.on && !/[?&]quality=/.test(location.search)) {
        const took = [];
        for (const at of [0.5, 0.6, 0.7, 0.8]) {
          const from = performance.now();
          await ahead_(at);
          took.push(performance.now() - from);
        }
        if (Math.min(...took) > SLOW) level.down();
      }
      while (next.left && loading?.on) {
        await next.hurry((job) => {
          loading.to((0.85 * pages.reduce((sum, page) => sum + (page.made ?? 0), 0)) / pages.length);
          return loading.on || job.at <= s.u + 1;
        });
        await breath();
      }
      if (!loading?.on) return;
      for (const at of [0.4, 0.7, 1.4, 1.7, 2.4, 2.7, 3.4, 3.8]) if (loading.on && !s.still) await ahead_(at);
      loading.to(1);
    },
    // before the picture takes over from the page
    before() {
      for (const page of pages) say(page, s.still || page.i <= s.u ? '' : 'blank');
      if (s.still || s.u !== 0) return;
      own.again();
      const { loading } = window;
      if (!loading?.on) return;
      waits = true;
      loading.opened.then(() => {
        waits = false;
        ticked = performance.now();
      });
    },
    again() {
      for (const page of pages) {
        page.printed = page.i > 0 && !!s.still;
        page.begun &&= page.printed;
        uncover(page, null);
        say(page, page.i ? (page.printed ? '' : 'blank') : 'dark');
      }
      opening = rolled = drawn = began = 0;
      noise('roll');
      hit = null;
      last = -9;
      root.setAttribute('data-dark', '');
    },
    // the iron comes down on a page, whether there is something on it already or not
    press(i, from = NEAR) {
      hit = null;
      last = -9;
      pages[i].begun = false;
      strike(pages[i], from);
    },
    // everything that would have happened by now has happened
    settle() {
      opening = -1;
      hit = null;
      root.removeAttribute('data-dark');
      const i = Math.floor(s.u + 1e-4);
      for (const page of pages) {
        const y = page.stop.from - s.H * HIT;
        page.printed = page.i <= i || s.y >= y || s.calm;
        if (page.printed && !page.begun) begin(page);
        page.age = page.i === 0 ? 1.5 : 3.2;
        uncover(page, null);
        say(page, page.printed ? '' : 'blank');
      }
    },
    tick(dt) {
      // the iron falls by the clock on the wall, also where pictures take their time
      const now = performance.now(),
        real = s.still ? dt : Math.max(dt, Math.min(0.1, (now - ticked) / 1000));
      ticked = now;
      for (const page of pages) {
        if (page.printed && (!s.still || hit)) page.age += dt;
        if (page.begun && page.i <= s.u + 1 && page.i >= s.u - 1) scenes[page.i]?.tick(dt);
      }
      if (s.u > pages.length - 1.3) hall.tick(dt);
      // the words of the fourth page stay behind when the sheet is lifted: from here on they are only ink
      const lifts = 1 - smooth((own.way(pages.length - 1) - 0.3) / 0.015);
      if (lifts !== lifted)
        pages.at(-1).stop.el.style.opacity = (lifted = lifts) === 1 ? '' : lifts.toFixed(2);
      if (waits && opening >= 0) {
        // the loader's roller has been over the name
        opening = rolled = 1;
        drawn = 0;
      } else if (opening >= 0) {
        began ||= performance.now();
        opening += real;
        // it takes its time while the next page is being made, and doesn't wait for it for ever
        const ready =
          pages[1].made >= 1
            ? 1
            : Math.max(0.1 + 0.8 * (pages[1].made ?? 0), (performance.now() - began) / WAITS);
        rolled = Math.max(
          rolled,
          Math.min(ready, smooth((opening - 0.04) / (INKED - 0.04)), rolled + real * 2.7),
        );
        if (rolled >= 1) drawn += real;
        if (drawn > 0.25 && pages[0].ready) {
          opening = -1;
          last = -9;
          strike(pages[0], FIRST + DRAWN);
        } else if (s.y > s.H * 0.08) {
          // nobody waits for it
          opening = -1;
          root.removeAttribute('data-dark');
          print(pages[0], 0.9);
        }
      }
      const { y } = s,
        jump = Math.abs(y - ran) > s.H * 0.7;
      ran = y;
      if (!s.still && opening < 0)
        for (const page of pages) {
          if (page.printed || page === hit?.page || y < page.stop.from - s.H * HIT) continue;
          if (jump) print(page, 0.9);
          else strike(page, hangs(own.way(page.i - 1)));
        }
      if (!hit) return;
      const was = hit.t,
        { page } = hit;
      hit.t += real;
      if (was < FALL && hit.t >= FALL) {
        print(page);
      }
      if (hit.t < FALL) return;
      const k = clamp((hit.t - FALL - BLACK) / LIFT),
        { edge } = slab(k, s.W, s.H);
      uncover(
        page,
        k < 1 ? (page.i === 3 ? rolls(k, s.W, s.H, s.e) : edge) + 26 - (page.stop.from - s.y) : null,
      );
      // the row at the top is written in light ink until the iron has gone by it
      if (edge < 56 || k === 1) root.removeAttribute('data-dark');
      if (k === 1) hit = null;
    },
    // how far the way behind stop i has been gone
    way(i) {
      const [a, b] = [s.stops[i], s.stops[i + 1]];
      return b ? clamp((s.y - a.until) / Math.max(1, b.from - a.until)) : 0;
    },
    // a thumb on the paper. In wet ink it smears, and then it leaves its own print wherever it is put
    tap(x, y) {
      if (s.u > pages.length - 1) {
        const on = hall.under(x, y);
        if (on && own.way(pages.length - 1) > 0.9) {
          touch(on.page, on.x, on.y, { across: 170 * s.e, turn: -0.2, much: 0.95 });
        }
        return hall.tap(x);
      }
      const page = pages.find((q) => q.printed && q.ready && y >= q.y && y <= q.y + q.tall);
      if (!page) {
        knock = { at: s.time, x, y };
        noise('post');
        return;
      }
      const to = y + s.y - page.stop.from,
        wet = clamp(1 - page.age / DRY),
        inked = page.forme.big.some((q) => x > q.x && x < q.x + q.w && to > q.y && to < q.y + q.h);
      if (inked && wet > 0.05) thumb = 1;
      // a whole thumb, and not one that is cut off by the edge
      const across = 78 * clamp(s.e, 0.8, 1.3),
        room = across * 0.7;
      touch(page, clamp(x, room, s.W - room), clamp(to, room, page.stop.high - room), {
        across,
        turn: -0.35 + ((page.touched.length * 0.618) % 1) * 0.7,
        much: 0.42 + 0.54 * thumb,
        drag: inked ? [0.05 * wet, 0.16 * wet] : FLAT.slice(2),
      });
      // wet ink splashes: the drops stay where they come down
      if (inked && wet > 0.05)
        for (let i = 0; i < 14; i++) {
          const n = page.touched.length + i,
            a = n * 2.4,
            out = across * (0.6 + ((n * 0.618) % 1) * 0.8);
          touch(page, x + Math.cos(a) * out, to + Math.sin(a) * out, {
            across: (6 + ((n * 0.37) % 1) ** 2 * 22) * s.e,
            kind: 3,
            much: 0.95,
          });
        }
      while (page.touched.length > 240) page.touched.shift();
      thumb = Math.max(0.12, thumb * 0.86);
      page.wave = { x, y: to, at: s.time, power: 1 };
      noise(inked && wet > 0.05 ? 'ink' : 'wind');
      scenes[page.i]?.tap?.(x, to);
    },
    // the line of words that says so has been pressed instead
    tapped(stop) {
      if (stop === end.el) return hall.tap(s.W / 2);
      const page = pages.find((q) => q.stop.el === stop);
      if (!page?.forme) return;
      const { big, play } = page.forme,
        [x, y] = page.i
          ? [play.x + play.w * 0.5, play.y + play.h * 0.5]
          : [big[0].x + big[0].w * 0.3, big[0].y + big[0].h * 0.75];
      own.tap(x, y + page.stop.from - s.y);
    },
    change(app, d) {
      const page = pages[1];
      if (page.forme?.app === app) return;
      scenes[1].change(app, d);
      stamped = null;
      // his words are printed anew with every app, and so is the picture. While they are changing they are not on the sheet
      page.ready &&= !s.still;
      next.add(() => told(typeset(page, !s.still)), { at: 1 });
      if (s.still) next.now((job) => job.at === 1);
      clearTimeout(settled);
      settled = setTimeout(() => {
        next.add(() => told(typeset(page)), { at: 1 });
        far();
        if (!s.still) return;
        next.now();
        s.run(1);
      }, 900);
    },
    show() {
      // now the page that comes after the first hit, and in a hurry: the roller waits for it
      if (++shown === 4 && !s.still && !waits) next.hurry((job) => job.at === 1);
      next.go(s.u);
      press(s.still ? 1e4 : 8);
      const now = performance.now(),
        slow = now - drew > SLOW,
        busy = made;
      drew = now;
      made = false;
      // nobody sees it yet, and there is something better to do
      if (waits && !trying && next.left && shown > 4) return;
      if (s.still) finer(true);
      // a weak phone does the one or the other: a piece of a page, or a picture
      else if ((R.tired() || (busy && slow)) && !hit && !trying) return;
      // when nobody is in a hurry, or when it is going to be seen
      else if (shown % 3 === 0 && !hit && (s.u > pages.length - 1 || Math.abs(s.speed) < 0.01) && finer())
        return;
      const { W, H, e } = s;
      const lifting = hit ? clamp((hit.t - FALL - BLACK) / LIFT) : 1,
        black = hit && hit.t >= FALL && hit.t < FALL + BLACK;
      kit.onto(null);
      gl.clearColor(0.012, 0.022, 0.026, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!fibres || black) return;
      const i = Math.min(pages.length - 1, Math.floor(s.u + 1e-4)),
        falling = hit && hit.t < FALL,
        since = s.time - last,
        swing = 1 + 3.5 * Math.exp(-since * 0.9);
      const lamp = [
        W * (-0.16 + 0.05 * swing * Math.sin(s.time * 0.9)),
        H * (0.26 + 0.045 * swing * Math.sin(s.time * 0.7 + 1)),
        Math.min(W, H) * 0.42,
        hit && !falling ? mix(0.45, 1, smooth(lifting * 1.2)) : 1,
      ];
      // on the third way the lamp hangs in the shaft itself, and there is no other
      const night = hit && !falling ? 0 : smooth((s.u - 2.12) / 0.2) * (s.u < 2.999 ? 1 : 0);
      if (night) {
        const l = hanging({ W, H, time: s.time, k: own.way(2) }),
          k = (900 + l.z) / 900;
        [W / 2 + (l.x - W / 2) / k, H / 2 + (l.y - H / 2) / k, 120].forEach(
          (to, n) => (lamp[n] = mix(lamp[n], to, night)),
        );
      }
      const look = {
        grain: fibres,
        fine: 1,
        lamp,
        reach: Math.hypot(W, H) * (s.phone ? 1 : 1.35),
        view: [W, H, W / 2, H / 2],
        deep: 2600,
        second: [
          W / 2,
          H * 0.34,
          -1e4,
          0.62 * (1 - night) * (1 + 0.8 * Math.exp(-3 * Math.max(0, s.time - knock.at))),
        ],
        night,
        sheet: 0,
        ...LAMP,
      };
      const wetness = (page) => Math.sqrt(clamp(1 - page.age / DRY));
      // from the last page on there is no press any more
      const room = s.u > pages.length - 1 && !hit;
      if (room) {
        const seen_ = hall.put(
          { R, B, back, glow, blank },
          look,
          own.way(pages.length - 1),
          pages.at(-1).stop.from - s.y,
          pages.at(-1).begun ? scenes[pages.length - 1] : null,
          end.from + ticket - s.y,
        );
        B.shade(veil, W, H, look.view.slice(2), seen_.lamp, seen_.away);
        kit.onto(null);
        gl.clear(gl.DEPTH_BUFFER_BIT); // the room is behind all that follows
        seen_.sheet(veil, wetness);
        B.draw({
          ...look,
          lamp: seen_.lamp,
          reach: look.reach * seen_.near,
          sheet: seen_.away,
          deep: 5200,
          second: [0, 0, 0, 0],
        });
        return;
      }

      const seen = pages.filter((page) => {
        if (!page.printed) return false;
        const { from, high } = page.stop;
        page.y = from - s.y - H * HEAD;
        page.tall = high + H * HEAD + FOOT;
        return page.y < H && page.y + page.tall > 0;
      });
      // the first piece of the window that has no paper over it
      let [from, to] = [0, H];
      for (const page of seen) {
        if (page.y <= from + 8) from = Math.max(from, page.y + page.tall - 8);
        else to = Math.min(to, page.y + 8);
      }
      const n =
        opening >= 0 || (falling && !hit.page.i)
          ? 0
          : falling
            ? hit.page.i
            : Math.min(pages.length - 1, i + 1);
      // the works are drawn once while the roller is still busy, on two rows of dots that are painted over at once: the first
      // time takes a weak card twice as long, and that isn't to happen under somebody's thumb
      if (!tried && pages[1].ready && !busy && !hit && !waits && !trying && !s.still) {
        tried = true;
        open(1, { look, from: 0, to: 2, hit: null, opening: -1, rolled: 1, drawn: 1, knock, k: 0.5 });
      }
      if (from < to)
        open(n, { look, from, to, hit, opening, rolled, drawn, knock, k: n ? own.way(n - 1) : 1 });

      if (hit && !falling) {
        lift(B, lifting, W, H, e, INKS[hit.page.i][0], hit.page.i === 3);
        threads(
          B,
          lifting,
          hit.points.map(([x, y]) => [x, y - s.y]),
          W,
          H,
          e,
          INKS[hit.page.i][0],
        );
      }
      let shaded = !!B.used;
      for (const page of seen) {
        const { i: at } = page;
        if (!page.ready || !page.begun) continue;
        const { from, high } = page.stop;
        if (from - s.y > H || from + high < s.y) continue;
        scenes[at].put(B, from - s.y, page);
        shaded = true;
      }
      if (shaded) B.shade(veil, W, H, look.view.slice(2), lamp);
      kit.onto(null);
      const edge = hit && !falling ? slab(lifting, W, H) : null;
      for (const page of seen) {
        const { high } = page.stop,
          wet = clamp(1 - page.age / DRY),
          // what has not been said yet, or what the roller has not been over yet. The rest of the small words is the browser's
          said = scenes[page.i].front?.() ?? null,
          front =
            said ??
            (edge && page === hit.page && page.i === 3
              ? [0, -1, rolls(lifting, W, H, e) - page.stop.from + s.y]
              : ALL.front);
        R.paper(
          page.ready ? page.relief : { ...blank, wide: W, high },
          [-20, page.y - 10, W + 40, page.tall + 20],
          [-20, -H * HEAD - 10, W + 40, page.tall + 20],
          {
            ...look,
            veil: shaded ? veil : dark,
            rim: [-1e4, page.i ? -H * HEAD : -1e4, 1e5, page.i < pages.length - 1 ? high + FOOT : 1e5],
            wave: runs(page),
            lid: edge ? [edge.edge + 6, 40 + 420 * lifting] : [-1e4, 1],
            inks: INKS[page.i].flat(),
            tint: TINTS[page.i],
            field: field(page),
            front,
            words: said || !page.ready ? ALL.words : page.forme.text,
            rest: [page.forme?.night ? 1 : 0, page.forme?.foot ?? 1e6],
            shine: SHINE[page.i],
            over: [(page.ready && scenes[page.i].over?.(page.forme)) || 1e5, 0],
            wet: wetness(page),
            dent: mix(0.9, 1.6, wet),
            sweep: mix(-0.6, 0.75, smooth(page.age / 4.5)),
            fade: 1,
          },
        );
      }
      if (stamped && pages[1].printed && !room) {
        const { word, at, whole, room: on } = stamped,
          t = s.time - at,
          q = print_(word),
          size = (on.w / 300) * (whole ? 1 : 0.66);
        back.put(q, on.x + on.w / 2, on.y + on.h * 0.3 + pages[1].stop.from - s.y, {
          size,
          lit: 0,
          alpha: 0.88 * clamp(t * 12) * (1 - 0.72 * smooth((t - 1.2) / 3)),
        });
        back.draw(W, H);
      }
      B.draw(look);
    },
    leave() {
      next.clear();
      clearTimeout(settled);
      pages.at(-1).stop.el.style.opacity = '';
      for (const scene of scenes) scene.leave?.();
      for (const page of pages) {
        say(page, '');
        uncover(page, null);
      }
      root.removeAttribute('data-dark');
    },
    putAway() {
      own.leave();
      back.putAway();
      R.putAway();
      B.putAway();
      kit.putAway();
    },
  };
  return own;
}
