/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog's pages: the street goes by across the top. The title is on a sheet of newspaper that has found its legs, and Botch
// and Fetch walk along in front of it.
import { Stage, GLASS, DRAWN } from './film/stage.js';
import { all } from './film/stuff.js';
import { Botch } from './cast/botch.js';
import { Fetch } from './cast/fetch.js';
import { Sheet } from './cast/sheet.js';
import { PAINT } from './draw/ink.js';
import { walk, wrap } from './cast/steps.js';
import { head, loaded } from './faces.js';

const FPS = 24,
  SPEED = 6.4, // how far the street goes from one picture to the next, in the units of the drawings
  TALL = [0.955, 0.985, 1.02, 1.005];

async function start(canvas) {
  await loaded;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
    title = document.querySelector('.mast-in'),
    stage = new Stage(canvas),
    botch = new Botch(),
    fetch = new Fetch(),
    sheet = new Sheet({ kind: 'news', paint: PAINT.orange, me: 0.3 });
  stage.pen.face = head;
  let frame = 0,
    turn = 0.35,
    seen = true,
    phone = false,
    quality = 1;
  const size = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return false;
    phone = w / h < 1;
    stage.resize(w, h, Math.min(devicePixelRatio || 1, 1.75) * quality);
    const unit = phone ? h * 0.235 : h * 0.29;
    stage.frame({ unit, feet: phone ? 0.86 : 0.8, eye: 1.5, away: 8.2, x: 0 });
    return true;
  };
  // the page's own title, in the units of the drawings
  const place = () => {
    const f = DRAWN / stage.unit,
      a = canvas.getBoundingClientRect(),
      r = title.getBoundingClientRect(),
      X = (v) => (v - a.left - stage.w / 2) * f,
      Y = (v) => (v - a.top - stage.feet * stage.h) * f;
    return [X(r.left), Y(r.top), X(r.right), Y(r.bottom)];
  };
  const draw = (pen) => {
    pen.nib = Math.max(1.5, Math.min(5, stage.unit * 0.0142)) * stage.dpr;
    const f = DRAWN / stage.unit;
    sheet.draw(pen, frame / 8);
    for (const o of [botch, fetch]) {
      pen.shade(o.x + 4, o.y, 50 * o.size);
      o.draw(pen);
    }
    return f;
  };
  const tick = () => {
    frame++;
    turn -= SPEED / (GLASS * DRAWN);
    const b = Math.floor(frame / 2) / 4,
      box = place(),
      f = DRAWN / stage.unit,
      right = (stage.w / 2) * f,
      s = phone ? 0.8 : 1.05,
      x = phone ? 40 : Math.min(right - 260, Math.max(box[2] + 190, right * 0.45)),
      y = phone ? 24 : 30;
    sheet.step(b, box, {
      rel: SPEED,
      bare: phone,
      size: (phone ? 0.9 : 1.1) * (236 / stage.unit),
      floor: (1 - stage.feet) * stage.h * f + 60,
      perch: phone ? 0.56 : 0,
      ground: y - 26,
    });
    botch.step({ ...walk(wrap((frame * SPEED) / (240 * s))), turn: undefined }, x, y, 1, s);
    fetch.step(Fetch.pose((frame * SPEED) / (60 * s), { go: 1 }), x + 150 * s, y + 6, 1, s);
  };
  const picture = () => {
    const i = Math.floor(frame / 2) % 4,
      { weave, quiet } = stage.lens.print.u,
      j = calm ? 0 : stage.dpr;
    all.beat.value.set(calm ? 1 : TALL[i], calm ? 1 : TALL[(i + 2) % 4], 0, 0);
    weave.value.set(Math.sin(frame * 12.9) * 0.35 * j, Math.cos(frame * 7.7) * 0.5 * j);
    quiet.value = calm ? 0.6 : 1;
    stage.shoot(turn, draw, calm ? 3 : Math.floor(frame / 2));
  };
  if (!size()) return;
  await stage.warm();
  if (canvas.clientWidth !== stage.w || canvas.clientHeight !== stage.h) size();
  stage.rig.visible = false;
  addEventListener('resize', () => {
    if (!size()) return;
    tick();
    picture();
  });
  new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(canvas);
  for (let i = 0; i < 24; i++) tick();
  picture();
  document.documentElement.classList.add('lit');
  if (calm) return;

  const gl = stage.gl.getContext();
  let last = performance.now(),
    due = 0,
    slow = 0,
    fence = null;
  const loop = (now) => {
    requestAnimationFrame(loop);
    const dt = Math.max(0, Math.min(0.25, (now - last) / 1000));
    last = now;
    if (document.hidden || !seen) return;
    due += dt * FPS;
    if (fence) {
      if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return;
      gl.deleteSync(fence);
      fence = null;
    }
    if (due < 1) return;
    const n = Math.min(4, Math.floor(due));
    due = Math.min(1, due - n);
    slow = n > 1 ? slow + 1 : Math.max(0, slow - 0.25);
    if (slow > 10 && quality > 0.45) {
      quality *= 0.8;
      slow = 0;
      size();
    }
    for (let i = 0; i < n; i++) tick();
    picture();
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
  };
  requestAnimationFrame(loop);
}
const canvas = document.querySelector('canvas.band');
if (canvas) start(canvas).catch(() => document.documentElement.classList.remove('js')); // no street: then no room is kept for it
