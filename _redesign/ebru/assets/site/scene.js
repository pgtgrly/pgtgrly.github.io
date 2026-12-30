/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One long tray of ink under a glass roof. Drops fall on dark water until they stand close and the name is one of them. A
// comb pulls it into feathers, and the page follows along the tray: tulips, waves, nests. Then the comb goes all the way
// back, and what it did is undone. At the end a sheet of paper takes the ink off the water.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { clip, ease, sin } from './paintbox.js';
import { loaded } from './faces.js';
import { drive } from './drive.js';
import { camera } from './eye.js';
import { way, hour, comb, beam, LAST } from './path.js';
import { inks, INKS, FALLS } from './inks.js';
import { ink, POOLS, EDGE } from './ink.js';
import { letters } from './letters.js';
import { film } from './film.js';
import { solids } from './solids.js';
import { crew } from './work.js';
import { papers } from './papers.js';
import { falling } from './falling.js';
import { plays } from './plays.js';

const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));
const canvas = document.querySelector('.world'),
  LONG = 1.38, // the last sheet, from edge to edge
  HEARD = [
    [0.14, 'comb'],
    [1.22, 'comb'],
    [2.22, 'comb'],
    [3.85, 'sheet'],
  ], // passing these on the way down can be heard
  NEAR = 90; // px: so far outside the window a pool still pushes the ink that is seen

if (await surface(canvas, { colour: null, depth: true })) await start();
// no 3D after all: the words stand on an ordinary page, and nobody waits for a scene
else document.documentElement.classList.remove('js');

async function start() {
  const gl = canvas.getContext('webgl2');
  const deep = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');
  if (!deep && level.now === 'full') level.down('light');
  const fine = level.now === 'full' && !!deep;
  const kit = card(gl),
    jobs = ahead();
  const eye = camera(),
    eye0 = camera(); // as it stands at the top of the page: there the name is written
  const parts = {
    film: fine ? film(kit) : null,
    inks: inks(kit, { dots: fine ? 2048 : 1024 }),
    ink: ink(kit, { fine }),
    name: letters(kit),
    solids: solids(kit, { fine }),
    papers: papers(kit, { fine }),
  };
  const drops = falling(),
    two = crew(parts.solids),
    show = plays(kit, { level: fine ? 'full' : 'light', said: (what, name) => noise(`${name}-${what}`) });
  await Promise.all([kit.ready(), loaded]);
  for (const name of ['feast', 'garden', 'dusk']) jobs.add(() => parts.inks.make(name), { at: 0 });
  await jobs.hurry((j) => j.at === 0);

  const h1 = document.querySelector('h1'),
    pools = [...document.querySelectorAll('[data-pool]')].map((e) => ({ e })),
    stage = { e: document.querySelector('[data-show]') };
  let since = 0, // seconds since the first drop
    was = 0, // where the page was one step ago
    colour = 0,
    printed = -1, // which state of the ink is on the paper
    sheet = null,
    stirred = 9; // seconds since another app was asked for

  const aim = (e, u, aspect) => {
    const w = way(u, aspect);
    return e.set(w.at, w.look, w.high, aspect);
  };
  const box = (e) => {
    const r = e.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + scrollY + r.height / 2, w: r.width / 2, h: r.height / 2 };
  };
  // the toys, when they are in the window: how far they have come through it, from 0 to 1
  function played(s) {
    if (!stage.w) return null;
    const y = stage.y - scrollY;
    return y < -stage.h || y > s.H + stage.h ? null : { y, k: clip(1 - y / s.H) };
  }
  // the sheet at the end is as wide as the name, and never wider than the tray
  const wide = () => Math.min(EDGE - 0.25, Math.max(0.5, half + 0.03));
  let half = 0.4;

  const plan = {
    *size(s) {
      parts.film?.size(canvas.width, canvas.height);
      yield;
      parts.name.make(h1.querySelector('span') ?? h1, fine ? 900 : 512);
      yield;
      // how far to the side the letters lie on the water
      aim(eye0, 0, s.W / s.H);
      const [x, y, w, h] = parts.name.box;
      half = Math.max(
        ...[y, y + h].map((v) => Math.abs(eye0.water(((x + w) / s.W) * 2 - 1, 1 - (v / s.H) * 2)?.[0] ?? 0)),
      );
      for (const p of pools) Object.assign(p, box(p.e));
      if (stage.e) {
        Object.assign(stage, box(stage.e));
        if (stage.w) show.fit(stage.w * 2, stage.h * 2, fine ? Math.min(2, s.sharp * 1.3) : 1.1);
      }
      printed = -1;
    },
    // every kind of picture once, one dot large: a card builds what it needs on the first use, and that is better done now
    warm(s) {
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, 1, 1);
      for (const u of [1.5, 4]) draw({ ...s, u });
      gl.disable(gl.SCISSOR_TEST);
      printed = -1;
    },
    level() {
      parts.film?.size(canvas.width, canvas.height);
    },
    jump(s) {
      since = globalThis.inkAt ?? (s.u > 0.02 || s.held || s.calm ? 60 : since);
      two.settle(s.u);
    },
    step(s, dt) {
      // the first drop waits behind the loader until somebody can see it
      if (!window.loading?.on) since += dt;
      if (s.u > 0.03) since = Math.max(since, Math.min(6, since + dt * 5));
      for (const [at, name] of HEARD) if (was < at && s.u >= at && s.u < at + 0.3) noise(name);
      was = s.u;
      if (s.calm) drops.settle();
      drops.step(dt, comb(s.u));
      two.step(dt, s, (x, z, size, n) => {
        if (!s.calm) drops.drop(x, z, size, n, false, comb(s.u));
      });
      stirred += dt;
      const on = played(s);
      if (!on) return;
      if (show.now !== (s.app?.slug ?? '') && stirred > 0.3) {
        show.now = s.app?.slug ?? '';
        show.change(s.app);
        if (s.calm || s.held) show.settle();
      }
      if (!s.calm) show.step(dt, on.k, s.speed);
    },
    tap(s, x, y) {
      const on = played(s);
      if (on) {
        const a = (x - stage.x) / stage.w / 2 + 0.5,
          b = (y - on.y) / stage.h / 2 + 0.5;
        if (a > 0 && a < 1 && b > 0 && b < 1) return show.tap(a, b);
      }
      touch(s, (x / s.W) * 2 - 1, 1 - (y / s.H) * 2);
    },
    press(s, i) {
      if (i === 0) touch(s, 0.1, 0.02);
      else touch(s, 0.3, -0.42);
    },
    change() {
      stirred = 0;
    },
    draw,
  };
  function touch(s, x, y) {
    aim(eye, s.u, s.W / s.H);
    const p = eye.water(x, y);
    if (!p || p[3] > 9 || Math.abs(p[0]) > EDGE) return two.hello();
    colour = (colour + 3) % 8;
    drops.drop(
      p[0],
      p[2],
      0.1 * Math.sqrt(p[3] / 1.9) * (0.85 + 0.3 * sin(colour * 7)),
      colour === 7 ? 3 : colour,
      true,
      comb(s.u),
    );
    two.see(p[0], p[2]);
    noise('drop');
  }

  // the ink on the last sheet: the same picture as in the tray, from straight above and without its light
  function print(values, w) {
    sheet = kit.target(fine ? 1024 : 512, fine ? 1024 : 512, { reuse: sheet });
    if (printed === drops.kept + w) return;
    printed = drops.kept + w;
    kit.onto(sheet);
    parts.ink({ ...values, plate: [-w, LAST, 2 * w, LONG], comb: 0.36, still: 1 });
  }

  function draw(s) {
    const { W, H, u } = s,
      aspect = W / H,
      light = hour(u),
      time = s.t;
    aim(eye, u, aspect);
    aim(eye0, 0, aspect);
    const look = (e, n = '') => ({
      [`eye${n}`]: e.at,
      [`front${n}`]: e.front,
      [`right${n}`]: e.right.map((v) => v * e.across),
      [`up${n}`]: e.up.map((v) => v * e.high),
    });
    const pool = new Float32Array(POOLS * 4),
      open = new Float32Array(POOLS);
    let n = 0;
    for (const p of pools) {
      const y = p.y - scrollY;
      if (n === POOLS || y - p.h > H + NEAR || y + p.h < -NEAR) continue;
      pool.set([p.x, y, p.w, p.h], n * 4);
      open[n++] = 1;
    }
    drops.numbers();
    parts.solids.begin(eye.at, canvas.height / (2 * eye.high));
    const b = beam(u);
    // when the page opens there is nothing but water. The two roll in from below while the first drops fall
    b.z += 1.3 * (1 - ease((since - 0.25) / 1.15));
    const car = two.draw(b, { u, t: time, lamp: light.lamp, eye: eye.at, wide: aspect > 1 });
    const on = played(s);
    if (on) show.draw(time);
    // the paper: first white, then it drinks the ink, then it takes it along
    const laid = ease((u - 3.8) / 0.03),
      soaked = ease((u - 3.81) / 0.035),
      w = wide(),
      lamp = [...car.lamp, light.lamp];
    const values = {
      ...light,
      ...look(eye),
      ...look(eye0, '0'),
      page: [W, H],
      feast: parts.inks.feast,
      garden: parts.inks.garden,
      dusk: parts.inks.dusk,
      drops: parts.inks.feast.drops,
      inks: INKS.feast.flat(),
      name: parts.name.t,
      box: parts.name.box,
      afloat: ease((since - 0.75) / 1.1),
      em: parts.name.size ?? 90,
      pool,
      open,
      fresh: drops.fresh,
      mine: drops.mine,
      ring: drops.ring,
      comb: comb(u),
      now: since,
      still: since > FALLS + 1.2 ? 1 : 0,
      breath: s.calm ? 3 : time,
      beam: [b.z, b.high, 0.05, 0.55],
      riders: car.riders,
      taken: [w - 0.03, LAST, LAST + LONG - 0.03, laid],
      plate: [0, 0, 0, 0],
      play: show.t,
      stage: on ? [stage.x, on.y, stage.w, stage.h] : [0, 0, 1, 1],
      stir: on
        ? [
            ease(stirred < 0.3 ? stirred / 0.3 : 1 - (stirred - 0.3) / 0.55),
            stirred < 0.3 ? 1 - ease((stirred - 0.15) / 0.15) : ease((stirred - 0.3) / 0.25),
          ]
        : [0, 0],
      lamp,
      time,
    };
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.ALWAYS);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    const last = u > 3.6;
    if (last) print(values, w);
    kit.onto(parts.film ? parts.film.main : null);
    parts.ink(values);

    // the ink has said where words are: in front of those nothing else is painted. What is mirrored lies behind the rest
    gl.depthFunc(gl.LESS);
    gl.depthRange(0.6, 1);
    const v = {
      ...light,
      rows: eye.rows,
      eye: eye.at,
      time,
      lamp,
      feast: parts.inks.feast,
      garden: parts.inks.garden,
      dusk: parts.inks.dusk,
      last: sheet,
      soaked,
    };
    const lift = [b.high - 0.05, 0.05 + 0.05 * clip(b.high), LAST, 1],
      from = eye.at[2] + 0.3,
      to = eye.at[2] - (fine ? 15 : 9);
    // looking down from above none of them is in the picture
    const row = eye.front[1] > -0.86 && (u < 3.06 || u > 3.6);
    // first what is seen of it in the ink
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    const m = { ...v, over: -1, faint: 0.14 + 0.2 * light.night };
    if (row && fine) parts.papers.rows(m, from, to);
    if (last) parts.papers.last({ ...m, faint: 0.3 }, 2 * w, LONG, lift);
    parts.solids.draw(m);
    gl.depthRange(0.01, 0.6);
    gl.disable(gl.BLEND);
    const f = { ...v, over: 1, faint: 1 };
    parts.solids.draw(f, true);
    if (last) parts.papers.last(f, 2 * w, LONG, lift);
    if (row) parts.papers.rows(f, from, to);
    gl.depthRange(0, 1);
    parts.film?.show(0.05, s.t);
  }
  await drive(gl, canvas, plan);
}
