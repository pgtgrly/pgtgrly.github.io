/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The walk down. This file starts everything, keeps the clock, and draws one room at a time.
import * as T from './kit/three.min.js';
import { bookmark } from './reader.js';
import { pageTurns } from './page-turns.js';
import { apps } from './apps.js';
import { Look } from './kit/look.js';
import { sharpen, releaseSheets, keepRooms } from './carve.js';
import { Torch, dust } from './flame.js';
import { Lamp } from './lamps.js';
import { light } from './light.js';
import { silhouettes } from './party.js';
import { Shade } from './shade.js';
import { stock } from './stock.js';
import { Story } from './story.js';
import { Hand, pose, reading, spot, measure, findWord, headroom, studioEdge } from './walk.js';
import { Page } from './page.js';
import { ROOMS } from './rooms.js';

const lowPower = document.documentElement.hasAttribute('data-low-power');

const query = new URLSearchParams(location.search);
const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const frozen = query.has('still');
let pinned = query.has('u') ? Number(query.get('u')) : null;
const calm = () => reduce.matches || frozen;
const small = lowPower || Math.min(innerWidth, innerHeight) < 600;
const IDLE = 7; // seconds without a move until the flame burns low
const smooth = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const canvas = document.querySelector('.tomb');
const look = new Look(canvas, { still: frozen });
look.samples = 0;
const LENS = {
  focus: 4.4,
  blur: 0.1,
  exposure: 1.18,
  grain: 0.03,
  vignette: 0.95,
  ao: [0.35, 0.9, 12],
  sat: 1.12,
  glow: 0.75,
  lift: 0.0015,
  low: [1.0, 0.97, 1.02],
  high: [1.02, 1, 0.97],
};
Object.assign(look.lens, LENS);
const grain = look.tile({
  size: lowPower || small ? 512 : 1024,
  height: 'h=tf(p,9.)*.030+tf(p+.3,41.)*.012;grains(p,64.,.30,.30,.55,h,id);',
  colour: 'c=vec3(.5)*(.72+.6*tf(p,23.));c*=1.-.18*id.x;',
  bump: 0.5,
});
light.uGrainC.value = grain.c;
light.uGrainN.value = grain.n;

const scene = new T.Scene();
const cam = new T.PerspectiveCamera(50, 1, 0.06, 40);
const torch = new Torch();
scene.add(torch.group, dust(lowPower ? 82 : small ? 160 : 420));
const shade = new Shade(lowPower ? 512 : small ? 768 : 1024);
const story = new Story({ calm: calm() });
const hand = new Hand(cam);
const things = stock(look);
const page = new Page({ story });
hand.words = () => page.box();
let tall = innerWidth / innerHeight < 0.86;

/* ---- the rooms, made when they are first needed ---- */
const rooms = ROOMS.map(() => null);
const shapes = new Map(); // the shadows of who is walking behind you
const crowd = (names) => {
  const key = names.join();
  if (!shapes.has(key)) shapes.set(key, silhouettes(names));
  return shapes.get(key);
};
function room(i) {
  if (!rooms[i]) {
    const r = (rooms[i] = ROOMS[i](look, things, { small, tall, page, story }));
    r.group.visible = false;
    r.lamps = (r.lamps ?? []).map((at) => new Lamp(at));
    for (const l of r.lamps) r.group.add(l.group);
    scene.add(r.group);
  }
  return rooms[i];
}
let now = -1;
let time = 0;
const rel = new T.Vector3();
function enter(i) {
  const first = now < 0;
  rel.copy(torch.at).applyMatrix4(cam.matrixWorldInverse);
  if (!first) {
    rooms[now].group.visible = false;
    rooms[now].leave?.({ torch, light });
  }
  keepRooms(i, lowPower ? i : now);
  const r = room(i);
  r.group.visible = true;
  now = i;
  idle = 0;
  story.enter(i);
  hand.point = null;
  hand.pending = false;
  hand.pull = null;
  r.enter?.(story);
  if (r.who.length) light.uWho.value = crowd(r.who);
  light.uLantern.value.set(...r.lantern.at);
  light.uSky.value.set(...(r.sky ?? [0, 0, 0]));
  Object.assign(look.lens, LENS, r.lens);
  page.enter(i, r);
  return first;
}
const sway = (t, i) => 0.05 * Math.sin(t * 0.31 + i * 2.1) + 0.035 * Math.sin(t * 0.17 + i * 4.7);

function step(dt) {
  if (!calm()) time += dt;
  story.calm = calm();
  story.step(dt);
  const u = Math.min(ROOMS.length - 1 + 0.57, Math.max(-0.23, pinned ?? reading()));
  const i = Math.min(ROOMS.length - 1, Math.max(0, Math.round(u)));
  const moved = i !== now;
  const first = moved && enter(i);
  const r = rooms[i];
  const v = u - i;
  const camera = r.last ? Math.min(0.6, (v + 0.5) * 1.6 - 0.5) : v;
  const at = pose(r.path, reduce.matches && !r.last ? 0 : camera);
  const live = calm() ? 0 : 1; // you breathe, and so does the picture
  // a squarer screen steps back, and moves over if the room asks for it, so nothing goes behind the words
  const narrow = tall ? 0 : Math.min(0.36, Math.max(0, 1.78 / cam.aspect - 1));
  let wide = r.last ? 1 : 1 + narrow * (r.over ? 2 : 1);
  let across = narrow * (r.over ?? 0);
  const opening = Math.tan((at.fov * Math.PI) / 360);
  // Hold the capitals clear of the exit links on a short phone and
  // fit both outer cuts on a very tall one. Return to the original
  // lens before the walk crosses the threshold.
  if (r.tablet && v < 0.36) {
    const { across, rise, depth } = r.tablet;
    const span = 2 * depth * opening;
    const needed = Math.max(across / (0.9 * cam.aspect), rise / (0.5 - headroom));
    wide += Math.max(0, needed / span - wide) * (1 - smooth(0.22, 0.36, v));
  }
  const art = r.frieze;
  // A short phone can have a very wide lens but only half a wall free.
  // Fit both pictures in the clear part, away from the edge of the shade.
  if (art && studioEdge > 0.3) {
    const span = 2 * art.depth * opening * cam.aspect;
    wide = Math.max(wide, (art.right - art.left) / (span * (studioEdge - 0.13)));
    across = Math.max(across, art.right + (0.565 - studioEdge) * span * wide);
  }
  cam.fov = (Math.atan(opening * wide) * 360) / Math.PI;
  cam.position.set(
    at.p[0] + across + live * 0.006 * Math.sin(time * 0.7),
    at.p[1] + live * 0.008 * Math.sin(time * 1.1),
    at.p[2],
  );
  cam.rotation.set(at.tilt, -at.yaw, 0, 'YXZ');
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  light.uEye.value.copy(cam.position);
  const away = reduce.matches || r.last ? 0 : smooth(0.24, 0.36, Math.abs(v));
  const shut = reduce.matches || r.last ? 0 : smooth(0.4, 0.49, Math.abs(v));
  const to = hand.step(dt, r, away);
  if (calm()) torch.at.copy(to);
  else if (moved) torch.at.copy(first ? to : rel.applyMatrix4(cam.matrixWorld));
  torch.hand.set(tall ? 0.25 : 0.14, tall ? -0.4 : -0.52, -0.62).applyMatrix4(cam.matrixWorld);
  torch.air = (1 - shut) * (r.flame ?? 1);
  const low = calm() ? 1 : 1 - 0.36 * smooth(IDLE, IDLE + 4, hand.still);
  const want = low * (1 - 0.8 * story.draught) * (1 - 0.35 * away);
  torch.burn += (want - torch.burn) * (1 - Math.exp(-dt * 5));
  hand.clearWords(torch.at);
  torch.step(dt, time, to);
  // who is behind you, and where their lantern puts them
  light.uGlim.value.set(...(r.lantern.tone ?? [1, 0.6, 0.28])).multiplyScalar(r.lantern.power * (1 - shut));
  const stand = light.uStand.value;
  stand.forEach((s, k) => {
    if (!r.who[k]) return void (s.w = 0);
    const [x, z, h] = r.party[k];
    const d = live * sway(time, k);
    s.set(x + d * (r.drift?.[0] ?? 0), z + d * (r.drift?.[1] ?? 1), h, story.here(r.who[k], i) ? 1 : 0);
  });
  // old lamps: bring the flame close and they are lit
  light.uLamp.value.forEach((l) => (l.w = 0));
  r.lamps.forEach((l, k) => {
    if (Math.abs(v) < 0.4 && !first && page.moved && l.touches(torch.at)) {
      l.lit = 0.01;
      page.sound('lamp');
    }
    const on = l.step(dt, story.out(i));
    if (on)
      light.uLamp.value[k].set(
        l.at.x,
        l.at.y,
        l.at.z,
        on * 0.3 * (0.94 + 0.06 * Math.sin(time * 4.3 + i)) * (1 - shut),
      );
  });
  r.step?.({ dt, time, v, u, torch, hand, story, cam, light, calm: calm() });
  if (hand.pending) {
    hand.pending = false;
    r.touch?.(hand.ray.ray);
  }
  look.lens.focus = r.focus ?? 4.4;
  light.uTime.value = look.time = time;
  page.step({ u, v, i, dt, calm: calm(), swing: Math.abs(torch.lean.x) * 10 });
}
const north = new T.Vector3();
function draw() {
  const r = rooms[now];
  shade.draw(look.r, scene, r.away ? north.set(...r.away) : undefined);
  look.render(scene, cam);
}

/* ---- size, speed, and when to rest ---- */
let scale = 1;
function size() {
  if (!innerWidth || !innerHeight) return false;
  const was = tall;
  tall = innerWidth / innerHeight < 0.86;
  if (was !== tall && now >= 0) {
    // another shape of screen: other walls
    rooms[now].leave?.({ torch, light });
    const resources = new Set();
    for (const r of rooms) {
      if (!r) continue;
      r.dispose?.();
      scene.remove(r.group);
      r.group.traverse((q) => {
        if (q.geometry) resources.add(q.geometry);
        if (!q.material) return;
        const materials = Array.isArray(q.material) ? q.material : [q.material];
        for (const m of materials) {
          resources.add(m);
          for (const u of Object.values(m.uniforms ?? {}))
            if (u.value?.isCanvasTexture) resources.add(u.value);
        }
      });
    }
    // The party, grain and stone floor belong to the whole walk.
    for (const u of Object.values(light)) resources.delete(u.value);
    for (const resource of resources) resource.dispose();
    releaseSheets();
    idle = 0;
    rooms.fill(null);
    now = -1;
  }
  look.scale = scale;
  look.size(innerWidth, innerHeight, Math.min(devicePixelRatio, small ? 1.6 : 1.75));
  cam.aspect = innerWidth / innerHeight;
  measure();
  return true;
}
let slow = 0;
let quick = 0;
function pace(ms) {
  if (frozen || pinned !== null || ms > 1500 || window.loading?.busy) return;
  slow = ms > 34 ? slow + 1 : Math.max(0, slow - 0.5);
  quick = ms < 15 ? quick + 1 : 0;
  const next = slow > 14 ? Math.max(0.42, scale * 0.8) : quick > 400 ? Math.min(1, scale * 1.12) : scale;
  if (next === scale) return;
  scale = next;
  slow = quick = 0;
  size();
}
// Finish the room we can see. Only prewarm the two adjoining rooms, at
// their lower resolution, so a pause near the entrance won't build the tomb.
let idle = 0;
function tidy(dt) {
  idle += dt;
  if (idle < 0.5) return;
  idle = 0;
  if (sharpen(now, true)) return;
  // Give small machines one low-resolution corridor ahead. Retain the
  // coarse carvings already in the rooms behind the visitor.
  const next = (lowPower ? [now + 1] : [now + 1, now - 1]).find(
    (k) => k >= 0 && k < ROOMS.length && !rooms[k],
  );
  if (next === undefined) idle = -1e9;
  else {
    room(next);
    void look.warm(scene, cam);
  }
}
let last = 0;
let running = 0;
function frame(t) {
  running = requestAnimationFrame(frame);
  const ms = Math.max(0, t - last);
  last = t;
  if (window.loading?.busy) return; // behind the loader nobody sees it, and the other rooms are being cut
  const dt = Math.min(0.05, Math.max(0, ms / 1000));
  pace(ms); // before the picture: a new size empties the canvas
  step(dt);
  draw();
  tidy(dt);
}
// With reduced motion the torch waits where it is put. Only a change of
// room or a visitor's action needs a picture. Let a touched sign answer
// in place, then return the light after the usual pause.
let sharp = 0,
  returnLight = 0;
function detail() {
  if (document.hidden || !reduce.matches || pinned !== null || frozen) return;
  if (sharpen(now, true)) {
    draw();
    sharp = setTimeout(detail, 520);
  }
}
function byHand() {
  running = 0;
  const touched = hand.pending || page.scribe !== null;
  const wick = rooms[now]?.lit;
  const n = wick ? 194 : touched ? 31 : 1;
  for (let i = 0; i < n; i++) step(0.05);
  draw();
  clearTimeout(sharp);
  sharp = setTimeout(detail, 520);
  if (touched) {
    clearTimeout(returnLight);
    returnLight = setTimeout(() => {
      hand.point = null;
      hand.leave = 0;
      start();
    }, 2500);
  }
}
function start() {
  if (!html.classList.contains('ready') || running || document.hidden || frozen || pinned !== null) return;
  last = performance.now();
  running = requestAnimationFrame(reduce.matches ? byHand : frame);
}
function stop() {
  cancelAnimationFrame(running);
  clearTimeout(sharp);
  clearTimeout(returnLight);
  running = 0;
}
document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
reduce.addEventListener('change', () => {
  stop();
  start();
});
const changed = () => {
  if (reduce.matches) start();
};
addEventListener('scroll', changed, { passive: true });
addEventListener('click', changed);
apps.on(changed);
let turns;
addEventListener('resize', () => {
  if (!html.classList.contains('ready') || !size()) return;
  turns?.fit();
  step(0);
  draw();
});

/* Nobody walks yet: cut every room, and finish the walls of the first, so that no step has to wait for a chisel.
   A weak phone gets the next room and the rest on the way. */
async function dig() {
  const pause = () => new Promise((go_) => requestAnimationFrame(go_));
  const many = lowPower ? Math.min(2, ROOMS.length) : ROOMS.length;
  for (let k = 0; k < many && html.classList.contains('js'); k++) {
    room(k);
    window.loading.to((k + 0.5) / many);
    await pause();
  }
  await look.warm(scene, cam);
  while (sharpen(now, true)) await pause();
}
async function go() {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  const restore = bookmark();
  html.classList.add('js', 'lit', 'developing');
  size();
  const reveal = (i, _, control) => findWord(i, control);
  restore(reveal);
  turns = pageTurns('.stop', { reveal });
  if (pinned !== null) scrollTo({ top: spot(pinned), behavior: 'instant' });
  step(0.001);
  await look.warm(scene, cam);
  measure();
  turns.fit();
  step(0.001);
  if (pinned !== null || frozen) {
    while (sharpen(now, true));
    for (let k = 0; k < 40; k++) step(0.05);
  }
  draw();
  if (window.loading?.on && pinned === null && !frozen) window.loading.wait(dig());
  html.classList.add('ready');
  html.classList.remove('developing');
  const resized = new ResizeObserver(measure);
  for (const w of page.words) resized.observe(w);
  start();
  document.title += ' ready';
}
window.photograph = (u, warm = 40) => window.world.go(u, Math.min(warm, 60));
/* for the cameras that check the page */
window.world = {
  look,
  cam,
  torch,
  hand,
  page,
  story,
  light,
  rooms,
  room,
  run(n) {
    for (let k = 0; k < n; k++) step(0.05);
    draw();
  },
  // stand in another place
  go(u, n = 40) {
    pinned = u;
    scrollTo({ top: spot(u), behavior: 'instant' });
    step(0.001);
    while (sharpen(now, true));
    this.run(n);
  },
  // put the torch here, in the room's own metres
  hold(x, y) {
    hand.step = () => hand.to.set(x, y, rooms[now].reach.at[2]);
  },
};
await go();
