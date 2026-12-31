/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A name cut out of a ridge comes down as an avalanche, and whoever scrolls is what it runs after. This file decides who is
// where, and hands everything to the graphics card in the right order.
import { surface } from './surface.js';
import { level } from './stage/levels.js';
import { ahead } from './stage/ahead.js';
import { drive } from './drive.js';
import { glass as glassOn } from './glass.js';
import { eyeFrom } from './eye.js';
import { hour } from './hours.js';
import { land as landOn, slopeAt, lineAt } from './land.js';
import { solids as solidsOn } from './solids.js';
import { puffs as puffsOn, WISP } from './puffs.js';
import { cloud as cloudOn } from './cloud.js';
import { summit as summitOn } from './summit.js';
import { nameRows } from './words.js';
import { ease, clip, mix, min, max, abs, sin, cos, hypot, random } from './paintbox.js';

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

const breath = () => new Promise((go) => setTimeout(go));
// what lies between places on the way: [place, value] and so on, softly
const along = (u, keys) => {
  let i = 0;
  while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
  const [a, x] = keys[i],
    [b, y] = keys[i + 1];
  return mix(x, y, ease((u - a) / (b - a)));
};

async function start() {
  const gl = canvas.getContext('webgl2');
  await breath();
  const full = level.now === 'full',
    g = glassOn(gl),
    next = ahead(),
    dice = random(1912),
    WAY = 165; // metres from one stop to the next
  const land = landOn(g, { level: level.now, fine: false }),
    solids = solidsOn(g, { most: 900, fine: false }),
    MOST = full ? 1500 : 620,
    puffs = puffsOn(g, { most: MOST, fine: false, size: full ? 256 : 128 }),
    cloud = cloudOn({ many: full ? 760 : 230, wide: 44 });
  await breath();
  next.add(() => g.grit(), { at: 0 });
  next.add(() => puffs.paint(), { at: 0 });
  next.add(land.range, { at: 0 });
  const first = nameRows.filter(Boolean);
  const summit = summitOn({ glass: g, land, solids, next, fine: full ? 46 : 30, first });
  g.bind('rays', g.picture(1, 1, new Uint8Array([255, 255, 255, 255])));
  g.bind('range', g.picture(1, 1, new Uint8Array(4)));

  const small = { w: 0, h: 0, frame: null, t: null };
  const stand = { tall: true, crack: 0, sunk: 0, gone: 0, since: 0, D: 0, v: 0, rest: 0, gap: 300, shake: 0 };
  let now = hour(0),
    eye = null;

  /* ---- where the camera is ---- */
  function look(s) {
    const { u, W, H } = s,
      { tall } = stand,
      a = ease(u / 0.34), // from the foot of the mountain into the race
      long = along(u, [[0, 1.62], [0.4, 1.34], [2.3, 1.34], [2.7, 1.4], [3.5, 1.4], [4, 1.3]]), // prettier-ignore
      high = along(u, [[0, 2.6], [0.4, 2.4], [3.3, 2.3], [4, 8]]);
    // the words always lie on snow, and he always skis above them
    let row = along(u, [[0, tall ? 0.7 : 0.72], [0.4, 0.44], [0.8, 0.42], [2.5, 0.42], [4, 0.3]]); // prettier-ignore
    s.frames.forEach((f, i) => {
      const c = s.said(f),
        near = 1 - ease(abs(u - i) / 0.25),
        away = ease(-c.bottom / (0.24 * H)),
        off = mix(0.05, i === 0 ? 0.045 : i === 4 ? 0.3 : 0.15, near);
      if (away < 1 && c.top < H * 1.2) row = min(row, mix(max(c.top, 0) / H - off, row, away));
    });
    const line = lineAt(stand.D - 14, tall ? 0.7 : 1);
    stand.lean += ((clip(abs(stand.v) / 60) * line * 0.018) - stand.lean) * 0.2 || 0; // prettier-ignore
    const q = stand.shake;
    return eyeFrom(
      {
        x: line * 0.4 * a + q * sin(s.t * 47) * 0.05,
        y: high + slopeAt(0, stand.D, 0) * a + q * sin(s.t * 61 + 1) * 0.06,
        z: stand.D,
        long,
        row: row + q * 0.004 * sin(s.t * 53),
        roll: (stand.lean || 0) * a,
      },
      W,
      H,
    );
  }
  const metres = (u) => (u <= 0.34 ? 60 * (u / 0.34) ** 1.6 : 60 + (u - 0.34) * WAY);

  // boxes of the name in the picture. In a tall window it has two rows, in a wide one it is one
  function named(s) {
    const { W, H } = s,
      { tall } = stand,
      top = s.menu + H * (tall ? 0.018 : 0.03);
    if (tall) {
      const low = min(H * 0.6, s.said(s.frames[0]).top + scrollY - H * 0.17),
        all = low - top,
        h1 = min(all * 0.42, W * 0.5);
      return [
        { text: first[0], x: W * 0.05, y: top, w: W * 0.9, h: h1 },
        { text: first[1] ?? '', x: W * 0.07, y: top + h1 * 1.17, w: W * 0.86, h: min(all - h1 * 1.17, W * 0.72) },
      ].filter((r) => r.text);
    }
    const h = min(H * 0.4, W * 0.24);
    return [{ text: first.join(' '), x: W * 0.09, y: max(top, H * 0.17), w: W * 0.82, h }];
  }

  const plan = {
    tries: [0.8, 0],
    first() {},
    size(s) {
      stand.tall = s.W < s.H * 1.05;
      const menu = document.querySelector('.menu').getBoundingClientRect();
      s.menu = menu.height;
      const w = max(8, Math.round(canvas.width / (full ? 2 : 2.4))),
        h = max(8, Math.round(canvas.height / (full ? 2 : 2.4)));
      if (small.w !== w || small.h !== h) {
        if (small.t) gl.deleteTexture(small.t);
        small.frame ??= gl.createFramebuffer();
        small.t = g.picture(w, h, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, small.frame);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, small.t, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        Object.assign(small, { w, h });
        g.bind('cloud', small.t);
      }
      const was = { ...s, u: 0, t: 0 },
        D = stand.D,
        y = s.said;
      // the camera as it stands before anything happens
      was.said = (f) => ({ ...y(f), top: f.words.y, bottom: f.words.y + f.words.h });
      stand.D = 0;
      stand.lean = 0;
      const e = look(was),
        d = hour(0).way,
        sun = e.dot(e.at.map((v, i) => v + d[i] * 1000));
      const fit = () => summit.fit(named(s), e, sun, { W: s.W, H: s.H, tall: stand.tall });
      stand.D = D;
      stand.fit = fit;
      fit();
      if (s.held || s.calm) next.now();
      fit();
    },
    step(s, dt) {
      const { u } = s;
      // the way down: a little behind the finger
      const to = metres(u) ,
        k = 1 - Math.exp(-dt / 0.24),
        d = (to - stand.D) * k;
      stand.v = mix(stand.v, d / max(dt, 1e-3), 0.3);
      stand.D += d;
      const fast = clip(abs(stand.v) / 55);
      stand.rest = fast > 0.06 ? max(0, stand.rest - dt * 6 * fast) : min(9, stand.rest + dt);
      stand.since = window.loading?.on || (held && query.has('begin')) ? 0 : stand.since + dt;
      const w = s.calm || held ? 9 : stand.since;
      stand.crack = max(ease((w - 0.35) / 1.25) * 1.02, ease(u / 0.02));
      const sink = clip((w - 1.75) / 0.32);
      stand.sunk = max(sink < 1 ? sink ** 2 * 1.12 : 1, ease(u / 0.03));
      // they break when somebody goes
      const least = max(0, (u - 0.03) / 0.24) * 4.6;
      if (u > 0.03 || (stand.gone > 0 && u > 0.012)) stand.gone = max(least, stand.gone + (held ? 0 : dt * (0.8 + fast)));
      else stand.gone = max(0, stand.gone - dt * 6);
      if (held) stand.gone = least;
      const base = along(u, [[0, 300], [0.06, 286], [0.3, 150], [0.52, 74], [0.78, 74], [1, 98], [1.3, 60], [1.56, 52], [2, 92], [2.24, 46], [2.44, 14], [2.6, -30], [3.5, -30]]); // prettier-ignore
      const creep = 1 - 0.36 * ease(stand.rest / 9) * (u > 0.4 && u < 2.3 ? 1 : 0.3),
        early = mix(300, 175, ease(stand.gone / 6));
      const gap = min(early, base * creep + fast * 16 * (u > 0.4 && u < 2.3 ? 1 : 0));
      stand.gap = s.calm || held ? gap : mix(stand.gap, gap, 1 - Math.exp(-dt / 0.5));
      stand.shake = mix(stand.shake, 0.5 * clip((70 - stand.gap) / 60) + (w > 1.75 && w < 2.5 ? 1 : 0), 0.2);
      if (s.calm || held) stand.shake = 0;
      cloud.step(dt, 1 + fast * 0.8);
      if (!s.held) next.go(u);
    },
    jump(s) {
      stand.D = metres(s.u);
      stand.v = 0;
    },
    draw(s) {
      const { u, t } = s;
      if (summit.spots.length === 0) stand.fit?.();
      eye = look(s);
      now = hour(u);
      const n = g.scene,
        W = canvas.width,
        H = canvas.height,
        gone = stand.gone,
        front = stand.D - stand.gap;
      const sun = eye.dot(eye.at.map((v, i) => v + now.way[i] * 1000));
      const grow = clip(0.1 + (320 - stand.gap) / 230) * ease((gone - 0.2) / 2.2),
        inside = ease((u - 2.4) / 0.16) * (1 - ease((u - 3.42) / 0.2));
      [n.cam0, n.cam1, n.cam2, n.cam3] = eye.rows;
      n.eye = [...eye.at, t % 1000];
      [n.ray0, n.rayX, n.rayY] = eye.rays.map((r) => [...r, 0]);
      n.sun = [...now.way, now.disc];
      n.glow = [...now.glow, now.soft];
      n.shade = [...now.shade, now.back];
      n.low = [...now.low, now.up];
      n.mid = [...now.mid, 0];
      n.top = [...now.top, 0];
      n.haze = [...now.haze, now.fog];
      n.front = [front, 5 + stand.gap * 0.03, now.cover * grow, now.ahead];
      n.white = [0.86, 0.9, 0.98, inside * 0.06];
      n.size = [W, H, 1 / W, 1 / H];
      n.beam = [sun[0] / s.W, 1 - sun[1] / s.H, now.rays * (1 - 0.6 * ease(gone / 4)), now.sunny];
      n.tracks = [stand.tall ? 0.7 : 1, 0, stand.D - 14, 1];
      n.run = [abs(stand.v), 1, -1, 0.05];
      n.words = [0, 0, 1, 0];
      const f = s.frames[s.i],
        c = s.said(f);
      if (c.top < s.H && c.bottom > 0) {
        n.run = [abs(stand.v), 1, 1 - c.top / s.H + 0.02, 0.05];
        n.words = [c.x / s.W, 0, (c.x + c.w) / s.W, 0];
      }
      const sh = summit.shelves.at(-1),
        sb = summit.shelves[0];
      n.crest = sh ? [sh.z, sh.y + 20, 22, now.crest] : [0, 0, 1, 0];
      n.dig = [0, 0, 0, 0];

      solids.begin();
      const { cracks } = summit.draw({ crack: stand.crack, sunk: stand.sunk, gone, t, calm: s.calm });
      puffs.begin();
      const sees = (x, y, z, r) => eye.sees(x, r, y, z);
      const cl = grow > 0.01 ? cloud.put(puffs, front, sees, { grow, much: ease(grow * 6), spread: 1 + max(0, stand.gap - 40) / 70 }) : [0, 0]; // prettier-ignore
      const loose = puffs.used;
      dust(s, sees);
      puffs.send();
      solids.send();
      g.send();

      gl.bindFramebuffer(gl.FRAMEBUFFER, small.frame);
      gl.viewport(0, 0, small.w, small.h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      puffs.draw(cl[0], cl[1], true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, W, H);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.clear(gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      gl.disable(gl.CULL_FACE);
      const ridge = u < 0.62 || (sb && u > 9);
      land.draw(eye, { cracks, ridge, far: ridge ? 330 : 240 });
      const face = summit.face();
      solids.draw(face);
      land.sky(now.peaks);
      puffs.draw(loose, puffs.used - loose);
    },
    level() {},
    tap() {},
    press() {},
    change() {},
  };
  // powder that flies about by itself
  function dust(s, sees) {
    for (const p of summit.tips(stand.crack))
      if (p.on)
        for (let i = 0; i < 5; i++)
          puffs.put(p.x - i * 2, p.y + sin(s.t * 9 + i) * 1.5 + i * 0.6, p.z + 2, 2.6 + i * 1.1, WISP, { turn: i * 2 + s.t, solid: 0.7 - i * 0.12, sun: 0.7 }); // prettier-ignore
    const a = stand.sunk > 0 && stand.gone <= 0 ? stand.since - 1.9 : -1;
    if (a > 0 && a < 4)
      summit.spots.forEach((p, i) => {
        for (let j = 0; j < 3; j++) {
          const k = ease(a * 1.6);
          puffs.put(p.p[0] + (j - 1) * p.size * 0.16 + sin(i * 7 + j) * 3, p.p[1] - 3 + a * 2 * sin(i + j * 2), p.p[2] + 10 + a * 3, (4 + 9 * k) * (0.7 + 0.3 * sin(i * 3 + j)), (i + j) % 8, { turn: i + j + a * 0.2, solid: 0.7 * (1 - ease(a / 3.6)), sun: 0.8 }); // prettier-ignore
        }
      });
    void sees;
  }

  await breath();
  if (!held) await next.hurry((j) => j.at === 0);
  let made;
  window.loading?.wait(new Promise((go) => (made = go)));
  await g.ready();
  const s = await drive(gl, canvas, plan);
  if (window.loading?.on) next.hurry().finally(made);
  else made();
  if (!held && !s.calm) s.t = 0;
  void [dice, noise, cos, hypot];
}
