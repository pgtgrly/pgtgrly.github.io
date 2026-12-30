/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One long dark room, walked from end to end with a single flame: the name laced in silk, the masks, the helmets, the workshop, the suit.
import { early } from './linking.js';
import { frameBudget, whenIdle } from './visible.js';
import { releaseForms } from './kabuto/form.js';
import { bookmark, leaveScene, readingApp } from './reader.js';
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { Detail, sharp } from './kit/detail.js';
import { V } from './kit/geo.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { speller, list as studioApps } from './speller.js';
import { apps } from './apps.js';
import { Sound } from './sound/sound.js';
import { plan } from './tune.js';
import { Breath, Leaf } from './kabuto/air.js';
import { controls } from './kabuto/controls.js';
import { WALL } from './kabuto/gallery.js';
import { helmets, TABLE } from './kabuto/helmets.js';
import { BACK, last, PAPER } from './kabuto/last.js';
import { Flame, OWN } from './kabuto/light.js';
import { alone, speakers } from './kabuto/masks.js';
import { beam, matter, TONE } from './kabuto/matter.js';
import { name } from './kabuto/name.js';
import { candle, wall } from './kabuto/room.js';
import { FLOOR } from './kabuto/workshop.js';
import { studio } from './kabuto/studio.js';
import { dwell } from './dwell.js';
import { between, frame, Stops, Walk } from './kabuto/walk.js';
import { at, box, join } from './kit/geo.js';

const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const query = new URLSearchParams(location.search),
  canvas = $('canvas.world');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = calm || query.has('still'),
  pinned = query.has('u');
const X = [0, 2600, 3800, 6900, 9600, 12600]; // where along the wall each stop is, in mm
const STEP_BACK = 5560,
  LAST_POST = 10690; // where the wall steps back, and where the paper begins
const DEEP = -420; // how far behind the helmets and the workshop the boards are
const NEAR = 2300; // things further from the camera than this are not drawn
const ARRIVE = 3; // seconds until every cord of the name is in
const small = () => innerWidth < innerHeight * 0.9;
// On low/wide windscreens read a column beside the masks. A caption
// under every object would leave barely a word to a line.
const shelf = () => !small() && (innerWidth < 1100 || innerHeight < 680);
const many = {
  talks: $$('.talks li').length,
  more: $$('.talks-more li').length,
  posts: $$('.posts-list li').length,
  ever: +($('.posts-list')?.dataset.total || 0),
};

const look = new Look(canvas, { still }),
  card = look.r.getContext().getExtension('WEBGL_debug_renderer_info');
const soft =
  /swiftshader|llvmpipe|software|basic render/i.test(
    look.r.getContext().getParameter(card ? card.UNMASKED_RENDERER_WEBGL : 0x1f01) || '',
  ) && !query.has('fine');
const lightWork = look.low || soft;
if (look.low) Object.assign(look, { pixels: 610000, samples: 0 });
if (soft) Object.assign(look, { scale: 0.5, samples: 0 });
Object.assign(look.lens, {
  exposure: 1,
  ao: [7, 0.8, 3000],
  grain: 0.02,
  vignette: 0.8,
  glow: 0.9,
  sat: 1.04,
});
look.r.setClearColor(0x000000, 1);
const life = new AbortController();
const { signal } = life;
const budget = !pinned && !still ? frameBudget() : null;
let active = false;
// The paper gallery can take over from any point in the walk. Stop
// both the renderer and the forge, and leave app navigation in place.
function close() {
  if (signal.aborted) return;
  const back = active ? leaveScene() : null;
  active = false;
  life.abort();
  releaseForms();
  pause();
  budget?.release();
  cancelAnimationFrame(pending);
  cancelAnimationFrame(queued);
  wordsObserver?.disconnect();
  root.classList.remove('lit', 'drawn', 'ready', 'narrow', 'shelf', 'waiting', 'low', 'posed', 'developing');
  for (const el of page.parts) {
    el.classList.remove('here');
    el.querySelector('.copy').style.translate = '';
  }
  window.world = window.photograph = undefined;
  back?.();
}
canvas.addEventListener('webglcontextlost', close, { once: true });

const sound = new Sound(plan),
  play = (what, o) => sound.play(what, o);
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(32, 1, 12, 9000),
  flame = new Flame(),
  air = new Breath(flame),
  leaf = new Leaf(flame);
const light = candle(flame);
cam.layers.enable(OWN);
scene.add(air.mesh, leaf.mesh, light);

/* ---- what stands along the wall ---- */
const stops = []; // one for each stop, once it is made: { group, more, points, mirror, tick }
const house = new T.Group();
function build() {
  const post = (x, z) => beam(at(box(130, 2600, 130, 6, 2), x, 0, z), TONE.wood);
  const boards = [
    wall(flame, WALL, 1480, STEP_BACK),
    wall(flame, DEEP, STEP_BACK, LAST_POST),
    wall(flame, BACK, X[5] + PAPER.to, X[5] + 5200),
    wall(flame, BACK, X[5] - 5000, X[5] + PAPER.from),
  ];
  house.add(
    ...boards,
    new T.Mesh(
      join([
        post(1480, WALL + 40),
        post(STEP_BACK, WALL + 20),
        post(LAST_POST, DEEP + 40),
        post(X[5] + PAPER.to + 40, BACK + 50),
      ]),
      matter(flame),
    ),
  );
  scene.add(house);
}
const detail = new Detail(pinned || still ? Infinity : 1);
const put = (i, s) => {
  stops[i] = s;
  for (const g of [s.group, ...(s.more ?? [])])
    g.traverse((m) => m.isMesh && !m.fit && m.geometry.index?.count > 1500 && detail.add(m));
  scene.add(s.group, ...(s.more ?? []), ...(s.mirror && !s.more ? [s.mirror.group] : []));
};
const talker = (m, i) => ({
  radius: m.radius,
  where: m.where,
  mask: m,
  near: (on) => attend(on ? i : -1),
  hit: () => (m.clack(), play('clack', { pitch: [0.86, 1.2, 1][i % 3] })),
});
// The words and selector work as soon as you arrive, even if the
// workshop hasn't finished loading its two characters.
const action = $('[data-do="light"]');
if (action) {
  const label = () => {
    action.textContent = apps.app !== speller ? 'Turn the fan' : 'Light the fuse';
  };
  label();
  signal.addEventListener('abort', apps.on(label), { once: true });
  action.disabled = true;
}
const MAKE = [
  () => {
    const s = name(flame, { narrow: small() });
    return { ...s, narrow: small(), points: [], tick() {} };
  },
  async () => {
    const s = await alone(flame, X[1]);
    return {
      ...s,
      points: s.masks.map((m) => ({
        radius: 120,
        where: m.where,
        near() {},
        hit: () => (m.clack(), play('clack', { pitch: 0.7 })),
      })),
      tick: (dt, t) => s.masks.forEach((m) => m.tick(dt, t, air)),
    };
  },
  async () => {
    const s = await speakers(flame, X[2], many.talks, small());
    return { ...s, points: s.masks.map(talker), tick: (dt, t) => s.masks.forEach((m) => m.tick(dt, t, air)) };
  },
  () => {
    const s = helmets(flame, X[3], many.posts, many.ever);
    return {
      ...s,
      points: s.list.map((h, i) => ({
        radius: h.radius,
        where: h.where,
        near: (on) => attend(on ? i : -1),
        hit: () => (h.nudge(), play('rattle', { pitch: 1 + i * 0.07 })),
      })),
      tick: (dt, t) => s.list.forEach((h) => h.tick(dt, t)),
    };
  },
  async () => {
    const s = await studio(flame, X[4], studioApps, { calm: still, air, leaf, play });
    if (signal.aborted) return s;
    s.change(apps.app);
    signal.addEventListener(
      'abort',
      apps.onFrame(({ app }) => {
        s.change(app);
        // The crest, guard and rail snap to their positions in still mode.
        if (still && ready && !document.hidden && s.on && stops[4] === s) {
          tick(0.034);
          draw();
        }
      }),
      { once: true },
    );
    return s;
  },
  () => last(flame, X[5], { play }),
];
const making = [],
  finished = [];
const make = (i) =>
  (making[i] ??= Promise.resolve(MAKE[i]()).then(async (s) => {
    if (signal.aborted) return;
    put(i, s);
    if (early(look.r.getContext())) await look.warm(scene, cam);
    if (signal.aborted || stops[i] !== s) return;
    if (i === 0 && arrive >= ARRIVE) s.laced(1e3);
    finished[i] = true;
    if (i === 4 && action) action.disabled = false;
  }));

/* ---- where the camera stands ---- */
const raw = (from, to, fov, focus, blur) => {
  const d = V(...from).sub(V(...to)),
    far = d.length();
  return {
    p: V(...from),
    yaw: (Math.atan2(d.x, d.z) * 180) / Math.PI,
    pitch: (Math.asin(d.y / far) * 180) / Math.PI,
    fov,
    focus,
    blur,
  };
};
// where the lacing begins: near enough to see each cord run down to its hole
const THREAD = {
  wide: raw([-372, 64, 440], [-226, 168, 0], 31, 470, 1.1),
  narrow: raw([-196, 118, 640], [-214, 128, 0], 40, 640, 0.9),
};
const SKIM = raw([330, -190, 190], [300, -90, -60], 30, 262, 1.5);
const wide = () => [
  {
    u: 0,
    x: 0,
    middle: [0, -4, 0],
    need: [600, 500],
    free: shelf() ? [0.72, 0.574] : [0.72, 0.72],
    at: shelf() ? [0.5, 0.505] : [0.5, 0.465],
    yaw: -7,
    pitch: -6,
    fov: 31,
  },
  { u: 0.42, ...SKIM },
  {
    u: 1,
    x: X[1],
    middle: [0, -30, 0],
    need: [170, 236],
    free: shelf() ? [0.36, 0.56] : [0.4, 0.71],
    at: shelf() ? [0.27, 0.345] : [0.31, 0.455],
    yaw: 3,
    pitch: 1,
    fov: 22,
    focus: 24,
    blur: 0.8,
  },
  {
    u: 2,
    x: X[2],
    middle: [0, -8, 0],
    need: [many.talks * 300, 345],
    free: shelf() ? [0.432, 0.6] : [0.64, many.more ? 0.42 : 0.52],
    at: shelf() ? [0.236, 0.39] : [0.645, many.more ? 0.3 : 0.37],
    yaw: -2,
    pitch: 1,
    fov: 32,
    focus: 20,
  },
  {
    u: 3,
    x: X[3],
    middle: [0, 56, 0],
    along: shelf() ? (k) => [mix(-0.5, 0.5, k) * Math.max(0, many.posts - 2) * 400, 56, 0] : null,
    need: [shelf() ? 800 : many.posts * 400, 660],
    free: shelf() ? [0.434, 0.63] : [0.88, 0.52],
    at: shelf() ? [0.235, 0.39] : [0.5, 0.44],
    yaw: 0,
    pitch: 3.4,
    fov: 32,
  },
  {
    u: 4,
    x: X[4],
    middle: [40, 34, 60],
    need: [1060, 850],
    free: shelf() ? [0.456, 0.77] : [0.585, 0.88],
    at: shelf() ? [0.231, 0.441] : [0.315, 0.5],
    yaw: -3,
    pitch: 2.4,
    fov: 32,
    focus: 60,
  },
  {
    u: 5,
    x: X[5],
    middle: [0, 205, 60],
    need: [900, 1560],
    free: [0.5, 0.92],
    at: [0.32, 0.5],
    yaw: -5,
    pitch: 1.5,
    fov: 32,
    focus: 120,
  },
];
const tall = () => [
  {
    u: 0,
    x: 0,
    middle: [0, -4, 0],
    need: [600, 500],
    free: [0.876, 0.62],
    at: [0.5, 0.42],
    yaw: -3,
    pitch: -3,
    fov: 40,
  },
  { u: 0.42, ...SKIM },
  {
    u: 1,
    x: X[1],
    middle: [0, -30, 0],
    need: [175, 250],
    free: [0.62, 0.4],
    at: [0.5, 0.27],
    yaw: 3,
    pitch: 1,
    fov: 24,
    focus: 24,
    blur: 0.8,
  },
  {
    u: 2,
    x: X[2],
    middle: [0, -8, 0],
    need: [many.talks * 192, 345],
    free: [0.97, 0.36],
    at: [0.5, many.more ? 0.155 : 0.25],
    yaw: 0,
    pitch: 1,
    fov: 32,
    focus: 20,
  },
  {
    u: 3,
    x: X[3],
    along: (k) => [mix(-0.5, 0.5, k) * Math.max(0, many.posts - 1.9) * 400, 50, 0],
    need: [780, 660],
    free: [0.98, 0.31],
    at: [0.5, 0.235],
    yaw: 0,
    pitch: 3,
    fov: 32,
  },
  {
    u: 4,
    x: X[4],
    middle: [studioApps.length ? 60 : 30, 40, 60],
    need: [960, 830],
    // With just the studio and its link, centre the players in the
    // extra room formerly occupied by the fan and its caption.
    free: [1, studioApps.length ? 0.337 : 0.345],
    at: [0.5, studioApps.length ? 0.183 : 0.275],
    yaw: -2,
    pitch: 2.4,
    fov: 34,
    focus: 60,
  },
  {
    u: 5,
    x: X[5],
    middle: [0, 205, 60],
    need: [900, 1560],
    free: [0.98, 0.52],
    at: [0.5, 0.3],
    yaw: -4,
    pitch: 1.5,
    fov: 34,
    focus: 120,
  },
];
const walk = new Walk(cam, (aspect, narrow) => (narrow ? tall() : wide())),
  page = new Stops($$('.stop'));

/* ---- the flame ---- */
// where it burns at each stop, what it shines at, how strongly, and how far it can wander
const FLAMES = [
  { u: 0, at: [-152, 316, 392], aim: [16, -124, 0], power: 13.8, reach: [330, 200] },
  { u: 0.42, at: [250, 60, 170], aim: [300, -90, -60], power: 2.6, reach: [60, 40] },
  { u: 1, at: [X[1] - 60, 40, 260], aim: [X[1], -30, 0], power: 8, reach: [230, 250] },
  { u: 2, at: [X[2] - 150, 292, 290], aim: [X[2], -10, -100], power: 18, reach: [480, 270] },
  { u: 3, at: [X[3] - 250, 430, 620], aim: [X[3], 60, -100], power: 44, reach: [900, 190] },
  { u: 4, at: [X[4] - 210, 440, 600], aim: [X[4] + 20, -60, -60], power: 48, reach: [420, 330] },
  { u: 5, at: [X[5] - 430, 480, 720], aim: [X[5], 60, 0], power: 46, reach: [420, 300] },
];
const eye = V(),
  target = V(),
  toLight = V();
let W = 0,
  H = 0,
  t = 3,
  u = 0,
  along = 0,
  eager = -1,
  arrive = 0,
  dark = -1,
  moon = 0,
  ready = false,
  shown = -1,
  narrow = small();
const attend = (i) => {
  if (i === eager) return;
  eager = i;
  stops[2]?.masks.forEach((m, k) => m.say(Math.round(u) === 2 && k === i ? 13 : 0));
};
function shine(dt) {
  let i = 0;
  while (i < FLAMES.length - 2 && u > FLAMES[i + 1].u) i++;
  const a = FLAMES[i],
    b = FLAMES[i + 1],
    k = smooth(0, 1, clamp((u - a.u) / (b.u - a.u))),
    n = Math.round(u);
  target.set(...a.at).lerp(toLight.set(...b.at), k);
  flame.aim.set(...a.aim).lerp(toLight.set(...b.aim), k);
  const reach = [mix(a.reach[0], b.reach[0], k), mix(a.reach[1], b.reach[1], k)];
  // At the single mask the flame travels from the brow to the chin.
  const idle =
    n === 1
      ? [Math.sin(t * 0.33) * 0.8, Math.cos(t * 0.47 + 0.4) * 1.05]
      : [Math.sin(t * 0.31) * 0.34, Math.sin(t * 0.43) * 0.22];
  target.x += (still ? 0 : idle[0]) * reach[0];
  target.y += (still ? (n === 1 ? 0.7 : 0) : idle[1]) * reach[1];
  if (n === 1) target.z -= 120 * Math.abs(still ? 0.7 : idle[1]); // from above or below it comes in close
  // something is being looked at: the flame goes there
  const seen =
    eager >= 0 &&
    (n === 2 ? stops[2]?.masks[eager]?.where() : n === 3 ? stops[3]?.list[eager]?.where() : null);
  if (seen)
    target.lerp(
      toLight.set(seen.x + (n === 2 ? -70 : -160), seen.y + (n === 2 ? 60 : 300), n === 2 ? 250 : 470),
      0.85,
    );
  const lead = Math.abs(u - 4) < 0.5 ? stops[4]?.lead : null;
  if (lead?.at) target.copy(lead.at).add(V(26, 16, 74));
  const fast = still ? 1 : 1 - Math.exp(-dt * (lead ? 6 : 5));
  flame.at.lerp(target, flame.at.distanceTo(target) > 1500 ? 1 : fast);
  // a candle is never quite steady
  const flutter = still ? 1 : 1 + 0.035 * Math.sin(t * 11.3) * Math.sin(t * 4.1) + 0.025 * Math.sin(t * 23.7);
  let out = 1;
  if (dark >= 0) {
    dark += dt;
    out = dark < 0.16 ? 1 - dark / 0.16 : smooth(3.4, 4, dark);
    if (dark > 4.2 && !still) relight();
  }
  const bright = Math.exp(mix(Math.log(a.power), Math.log(b.power), k)) * flutter * out;
  flame.power = bright * (lead ? lead.bright : 1) * (lead?.at ? 0.5 : 1);
  light.position.copy(flame.at);
  light.wick.visible = flame.power > 0.05;
  const night = dark >= 0.1 && dark < 3.6 ? 1 : lead?.bright === 0 ? 0.7 : 0;
  moon += (night - moon) * (1 - Math.exp(-dt * 4));
  flame.uniforms.uScreen.value = 1 + 7 * moon;
}
// blow it out: for a moment there is only the moon through the paper, and everybody on the wall has turned to look
function blow() {
  if (dark >= 0) return still && relight();
  dark = 0;
  play('blow');
  for (let i = 0; i < 9; i++)
    air.puff(flame.at, V(0, 120 + i * 26, 20), { size: 20 + i * 4, much: 0.4, spread: 26 });
  for (const s of [stops[1], stops[2]])
    s?.masks.forEach((m) => {
      const p = m.where();
      m.turn.to = clamp(Math.atan2(cam.position.x - p.x, cam.position.z - p.z), -0.7, 0.7);
      m.nod.to = 0.1;
      m.say(8);
    });
  press('blow', true);
}
function relight() {
  dark = -1;
  play('light');
  for (const s of [stops[1], stops[2]])
    s?.masks.forEach((m) => {
      m.turn.to = m.nod.to = 0;
      m.say(0);
    });
  press('blow', false);
}
const press = (what, on) => $$(`[data-do="${what}"]`).forEach((b) => b.setAttribute('aria-pressed', on));

/* ---- one row of silk, pulled ---- */
const cordPull = { x: -200, y: -290, by: 0, to: 0, v: 0, wide: 70 };
function tug(x, y, by) {
  Object.assign(cordPull, { x, y, to: by });
}
function silk(dt) {
  const c = cordPull,
    s = stops[0];
  if (!s) return;
  const n = Math.ceil(dt / 0.012);
  for (let i = 0; i < n; i++) {
    c.v += ((c.to - c.by) * 150 - c.v * 15) * (dt / n);
    c.by += c.v * (dt / n);
  }
  s.pull(c.x, c.y, Math.max(-1.5, c.by), c.wide);
}

// Follow the flame between stands. If the visitor rests just between two
// masks, finish the walk so the room never settles on the unlit wall.
let lastY = scrollY,
  movedAt = 0;
function follow(dt) {
  const y = scrollY,
    at = page.at(y);
  if (lastY !== y) {
    movedAt = performance.now();
    lastY = y;
  }
  const rest = performance.now() - movedAt > 195;
  const to = rest ? Math.round(at.u) : dwell(at.u, 0.22);
  const jump = Math.abs(u - to) > 1.15;
  u = jump ? to : mix(u, to, 1 - Math.exp(-dt * 21));
  if (Math.abs(to - u) < 0.003) u = to;
  along = at.along;
}
function steady(p, i) {
  const [start, end] = page.marks[i];
  // The text is sticky through the long part of each stop, including
  // the extra height that a long list needs. Keep it there through the fade.
  const by = scrollY - clamp(scrollY, start, end);
  const copy = p.querySelector('.copy');
  if (copy) {
    const css = by && Math.abs(u - i) < 0.4 ? '0 ' + Math.round(by) + 'px' : '';
    if (copy.style.translate !== css) copy.style.translate = css;
  }
}

/* ---- one frame ---- */
// real: how long it truly was since the last picture, also on a slow phone
function tick(dt, real = dt) {
  t += dt;
  look.time = t;
  flame.uniforms.uTime.value = t;
  if (!still && !pinned) follow(dt);
  let shot = walk.shot(u, along);
  if (arrive < ARRIVE) {
    // the silk goes in while the camera draws back; a visitor in a hurry gets it all at once
    if (!window.loading?.on) arrive += real * (scrollY > H * 0.03 ? 6 : 1); // the lacing begins when the page opens
    const done = arrive >= ARRIVE;
    if (!done) shot = drawnBack(shot, smooth(0.08, 1, arrive / ARRIVE));
    stops[0]?.laced(done ? 1e3 : mix(0.9, stops[0].last + 0.2, Math.min(1, arrive / ARRIVE / 0.97) ** 1.35));
  }
  walk.put(shot, look.lens);
  if (!still) {
    cam.position.x += Math.sin(t * 0.21) * look.lens.focus * 0.0035;
    cam.position.y += Math.sin(t * 0.27) * look.lens.focus * 0.0025;
    cam.updateMatrixWorld();
  }
  shine(dt);
  silk(dt);
  eye.copy(cam.position);
  stops.forEach((s, i) => {
    if (!s) return;
    const near = Math.abs(cam.position.x - X[i]) < NEAR && Math.abs(u - i) < 1;
    s.on = near;
    s.group.visible = near;
    s.more?.forEach((m) => (m.visible = near));
    if (s.mirror) s.mirror.group.visible = near;
    if (near) s.tick(dt, t, i === 5 ? clamp(u - 4) : eye, eye, air, still);
  });
  house.visible = u > 0.35;
  if (!stops[5]?.on) flame.uniforms.uDawn.value = 0;
  air.tick(dt);
  leaf.tick(dt, FLOOR);
}
function captions() {
  const now = Math.round(u);
  if (now !== shown) {
    shown = now;
    sound.mood(now);
    attend(-1);
    page.parts.forEach((p, i) => p.classList.toggle('here', i === now));
  }
  if (!still && !pinned) {
    if (!making[shown]) requestStop();
    root.classList.toggle('waiting', !stops[shown]);
  }
  page.parts.forEach((p, i) => {
    const see = smooth(0.32, 0.14, Math.abs(u - i)).toFixed(3);
    if (see === '0.000' && !p.style.getPropertyValue('--see')) return;
    steady(p, i);
    if (see === '0.000') p.style.removeProperty('--see');
    else if (p.style.getPropertyValue('--see') !== see) p.style.setProperty('--see', see);
  });
}
// from the first cords back to the whole name, growing smaller at an even pace
function drawnBack(shot, s) {
  const a = THREAD[narrow ? 'narrow' : 'wide'],
    more = shot.focus / a.focus,
    o = between(a, shot, (more ** s - 1) / (more - 1));
  o.focus = a.focus * more ** s;
  return o;
}
// before a picture is painted: everything gets as plain as it looks from there
function dress(eye, high, dark = false) {
  const dots = sharp(eye, high);
  detail.look(eye, high, dark);
  scene.traverseVisible((m) => m.fit?.(eye.position, dots, dark));
}
let beat = 0;
function draw() {
  captions();
  scene.updateMatrixWorld(true);
  look.r.info.reset();
  // a tired machine gets new shadows every other frame
  if (still || !lean || beat++ % 2 === 0) flame.cast(look.r, scene, dress);
  const m = stops.find((s) => s?.on && s.mirror)?.mirror;
  look.r.setClearColor(0x000000, 1);
  m?.draw(look.r, scene, cam, look.W, look.H, dress);
  dress(cam, look.H);
  look.render(scene, cam);
}

/* ---- the window ---- */
let lean = small() || lightWork, // a phone starts with new shadows every other frame: the flame is slow enough for nobody to see it
  scale = soft ? 0.5 : 1;
function size() {
  W = innerWidth;
  H = innerHeight;
  if (!W || !H) return;
  narrow = small();
  root.classList.toggle('narrow', narrow);
  root.classList.toggle('shelf', shelf());
  cam.aspect = W / H;
  cam.updateProjectionMatrix();
  let dpr = Math.min(devicePixelRatio || 1, 2);
  if (W * H * dpr * dpr > 2.8e6) dpr = Math.sqrt(2.8e6 / W / H);
  look.scale = scale;
  look.size(W, H, dpr);
  walk.layout(W / H, narrow);
  if (!narrow && !shelf()) labels();
  measureWords();
}
function measureWords() {
  // where the words of a stop are longer than the window, the page is as much longer, and they go by
  root.classList.remove('low');
  const over = page.parts.map((p) =>
    Math.max(
      0,
      (narrow || (shelf() && p.matches('.work,.writing,.studio'))
        ? p.querySelector('.copy').offsetHeight
        : reach(p)) - H,
    ),
  );
  page.parts.forEach((p, i) => p.style.setProperty('--over', `${over[i]}px`));
  root.classList.toggle('low', !narrow && over.some((o) => o > 0));
  page.measure();
}
// how tall a window the words of a stop need in a wide layout, with room for the menu and the two buttons
function reach(part) {
  const em = parseFloat(getComputedStyle(root).fontSize),
    lists = [...part.querySelectorAll('.talks, .posts-list')].map(
      (l) => l.offsetTop + l.offsetHeight + 3.9 * em,
    );
  const words = part.querySelector('.words')?.offsetHeight + 7.4 * em || 0;
  return Math.max(...lists, words > H ? words + 2 * em : words);
}
// the captions hang under their own masks and helmets
function labels() {
  const px = (v) => `${v.toFixed(1)}px`,
    seen = (i, x, y, z) => {
      walk.put(walk.shot(i, 0.5), {});
      const p = V(x, y, z).project(cam);
      return [(p.x * 0.5 + 0.5) * W, (0.5 - p.y * 0.5) * H];
    };
  const n = many.talks,
    a = seen(2, X[2] - 150 * n, -212, 0),
    b = seen(2, X[2] + 150 * n, -212, 0);
  const m = many.posts,
    c = seen(3, X[3] - 200 * m, TABLE - 34, 230),
    d = seen(3, X[3] + 200 * m, TABLE - 34, 230);
  for (const [k, v] of Object.entries({
    '--talks-x': a[0],
    '--talks-w': b[0] - a[0],
    '--talks-y': a[1],
    '--posts-x': c[0],
    '--posts-w': d[0] - c[0],
    '--posts-y': c[1],
  }))
    root.style.setProperty(k, px(v));
}
async function resize() {
  // Once the viewport has turned, the browser may have clamped scrollY
  // to the far wall already. Keep the last picture the reader saw.
  const at = { u, along };
  size();
  if (!pinned) restore(at);
  stops[2]?.place(narrow);
  if (stops[0] && stops[0].narrow !== narrow) {
    scene.remove(stops[0].group);
    const yarn = new Set();
    stops[0].group.traverse((m) => {
      if (!m.isMesh) return;
      if (m.release) m.release();
      else detail.remove(m).geometry.dispose();
      yarn.add(m.material);
    });
    for (const material of yarn) material.dispose();
    finished[0] = false;
    stops[0] = making[0] = undefined;
    if (Math.round(at.u) === 0) await make(0);
    // Away from the tapestry leave the yarn for the next visit.
  }
  wake();
}

/* ---- running ---- */
let renderFrame = 0,
  pauseTimer = 0;
function pause() {
  asleep = true;
  cancelAnimationFrame(renderFrame);
  clearTimeout(pauseTimer);
}
function again() {
  if (!active || document.hidden) {
    asleep = true;
    return;
  }
  renderFrame = requestAnimationFrame(loop);
}
let before = 0,
  asleep = true,
  slow = 0,
  fast = 0;
function loop(now) {
  if (!active || document.hidden) {
    asleep = true;
    return;
  }
  if (budget && !budget.due(now, before)) return again();
  const gap = Math.max(0, now - before);
  before = now;
  tick(clamp(gap / 1000, 0.001, soft ? 0.2 : 0.05), Math.min(gap / 1000, 0.35));
  if (!window.loading?.busy) draw(); // behind the loader nobody sees it, and the other armours are being made
  if (!ready) done();
  if (soft) {
    // no graphics card: leave the page as much time as the picture takes
    const spent = performance.now() - now;
    pauseTimer = setTimeout(again, Math.min(500, Math.max(30, spent * 0.7)));
    return;
  }
  again();
  if (gap > 1500 || window.loading?.busy) return;
  if (gap > 30) (slow++, (fast = 0));
  else if (++fast > 90) slow = Math.max(0, slow - 1);
  if (slow > 26 && scale > 0.5) {
    if (lean) scale *= 0.85;
    lean = true;
    slow = 0;
    size();
    tick(0.001); // measuring the captions moved the camera
    draw(); // and a new size empties the canvas
  }
}
// Give a stop we skipped to precedence over the idle queue. In a still
// picture only the stops that were actually visited need to be made.
let pending = 0;
function requestStop() {
  if (pending || !active) return;
  pending = requestAnimationFrame(async () => {
    pending = 0;
    const i = Math.round(page.at(scrollY).u);
    if (!active || document.hidden) return;
    if (!finished[i]) await make(i);
    if (still && ready && i === Math.round(page.at(scrollY).u)) wake();
  });
}

function wake() {
  if (!active || document.hidden) return;
  if (still) {
    if (!pinned) ({ u, along } = page.at(scrollY));
    if (!pinned) {
      u = Math.round(u);
      root.classList.toggle('waiting', !finished[u]);
      if (!finished[u]) {
        captions();
        requestStop();
        return;
      }
    }
    // Settle the cloth and the lamp without painting intermediate captions.
    for (let i = 0; i < 12; i++) tick(0.05);
    draw();
  } else if (asleep && !pinned) {
    asleep = false;
    before = performance.now();
    again();
  }
}
const done = () => {
  ready = true;
  root.classList.remove('developing');
  root.classList.add('ready', 'drawn');
  if (pinned) document.title += ' ready';
};

controls({
  signal,
  $$,
  canvas,
  cam,
  attend,
  tug,
  play,
  wake,
  blow,
  stop: () => Math.round(u),
  still,
  points: () =>
    stops[Math.round(u)]?.on && Math.abs(u - Math.round(u)) < 0.4 ? stops[Math.round(u)].points : [],
  silk: () => (Math.round(u) === 0 && stops[0]) || null,
  shop: () => stops[4],
});
function seek(top) {
  scrollTo({ top, behavior: 'instant' });
}
function restore(at) {
  const n = Math.round(at.u);
  const [a, b] = page.marks[n];
  const anchor = n === 4 && readingApp(false);
  const position = anchor ? page.showing(anchor) : mix(a, b, at.along);
  seek(n === 4 && (shelf() || page.short) && anchor ? page.y(4) : position);
}
// A keyboard jump must move the light and caption with the native focus
// ring, even when the scene is still waiting for a new stand.
document.addEventListener(
  'focusin',
  ({ target }) => {
    if (!active || pinned || !target.matches(':focus-visible')) return;
    const top = page.showing(target);
    if (top === null) return;
    const before = Math.round(u);
    seek(top);
    ({ u, along } = page.at(scrollY));
    captions();
    if (still && (before !== Math.round(u) || !finished[Math.round(u)])) wake();
  },
  { signal },
);
document.addEventListener(
  'visibilitychange',
  () => {
    if (document.hidden) pause();
    else wake();
  },
  { signal },
);
addEventListener(
  'resize',
  () => {
    if (!active || (innerWidth === W && Math.abs(innerHeight - H) < 90 && W < 720)) return;
    resize();
  },
  { signal },
);
// Between two reduced-motion poses, scrolling only moves the words.
// Listen in both modes so a software renderer never delays the new caption.
let queued = 0;
addEventListener(
  'scroll',
  () => {
    if (!active || pinned || queued || (!still && !soft)) return;
    queued = requestAnimationFrame(() => {
      queued = 0;
      if (document.hidden || !active) return;
      const at = page.at(scrollY),
        n = Math.round(at.u);
      if (!still) {
        if (Math.abs(u - at.u) > 0.35) {
          u = n;
          along = at.along;
          captions();
        }
        return;
      }
      if (n !== Math.round(u)) wake();
      else {
        const slide = n === 3 && Math.abs(along - at.along) > 0.001;
        along = at.along;
        if (slide && finished[n]) {
          tick(0.001);
          draw();
        } else steady(page.parts[n], n);
      }
    });
  },
  { passive: true, signal },
);
// Late fonts and different app lengths can put whole rows below the fold.
function fit() {
  if (!active || innerWidth !== W || Math.abs(innerHeight - H) > 88) return;
  const at = page.at(scrollY);
  measureWords();
  if (!pinned && at.u === 4 && readingApp(false)) restore(at);
}
let wordsObserver;

window.world = {
  T,
  scene,
  cam,
  flame,
  stops,
  look,
  X,
  page,
  frame,
  blow,
  attend,
  tug,
  run(n = 1) {
    for (let i = 0; i < n; i++) tick(0.034);
    draw();
  },
  light: () => stops[4].light(),
  state: () => ({
    u,
    along,
    scale,
    lean,
    tris: look.tris,
    calls: look.calls,
    all: look.r.info.render.triangles,
  }),
};
window.photograph = async (v, warm = 30) => {
  const i = Math.round(v);
  await Promise.all([make(i), make(Math.floor(v)), make(Math.min(5, Math.ceil(v)))]);
  arrive = ARRIVE;
  stops[0]?.laced(1e3);
  u = v;
  along = +(query.get('along') ?? 0.5);
  scrollTo({ top: page.y(v), behavior: 'instant' });
  world.run(warm);
  return `${look.tris} tris`;
};

// Prepare the first stand while the ink-and-paper page is still fully
// interactive. Take the actual bookmark just as we change the layout.
async function hang() {
  build();
  let first = 0;
  if (pinned) first = Math.round(+query.get('u'));
  else
    bookmark()((i) => {
      first = i;
    });
  look.size(2, 2, 1);
  await make(first);
  if (signal.aborted) return;
  const restoreReading = bookmark();
  root.classList.add('lit', 'developing');
  root.classList.toggle('posed', still || pinned);
  active = true;
  size();
  restoreReading((i, el, control) =>
    seek(control && !shelf() && !page.short ? page.showing(control) : page.y(i)),
  );
  document.fonts?.ready.then(fit);
  if (window.ResizeObserver) {
    wordsObserver = new ResizeObserver(fit);
    wordsObserver.observe($('.studio .words'));
  }
  if (pinned) {
    await document.fonts?.ready;
    page.measure();
    await photograph(+query.get('u'), +(query.get('warm') || 40));
    done();
    return;
  }
  ({ u, along } = page.at(scrollY));
  if (still || soft || scrollY > H * 0.03 || query.has('quick')) arrive = ARRIVE;
  if (arrive >= ARRIVE) stops[0]?.laced(1e3);
  captions();
  wake();
  if (still) done();
  // Reduced motion and the lower-power gallery make just the stands
  // that are visited. A fast moving camera gets its next one in advance.
  if (window.loading?.on && !lightWork) {
    // nobody scrolls yet: make them all, and the page opens after that
    window.loading.wait(
      (async () => {
        for (let i = 0; i < MAKE.length && !signal.aborted; i++) {
          await make(i);
          window.loading.to((i + 1) / MAKE.length);
          await new Promise(requestAnimationFrame);
        }
      })(),
    );
  } else if (!still && !lightWork) {
    const prepare = (i) =>
      whenIdle(
        async () => {
          await make(i);
          if (!signal.aborted && i + 1 < MAKE.length) prepare(i + 1);
        },
        { timeout: 900, signal },
      );
    prepare(0);
  }
}
try {
  await hang();
} catch (e) {
  close();
  throw e;
}
