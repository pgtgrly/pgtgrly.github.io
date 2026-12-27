/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The head of a page from the blog: a strip of painted night with a path along its lower edge.
// Fetch is as far along the path as you are in the text, and Botch comes after him on the lead. The path stays in view while you read.
import { prepared } from './linking.js';
import { Film } from './film.js';
import { FLOW } from './stage.js';
import { Painter } from './paint/brush.js';
import { strokes } from './paint/hand.js';
import { sheet, dice, shape, disc } from './paint/guide.js';
import { HOURS, paintSky, paintFar, paintNear } from './paint/sky.js';
import { turf } from './paint/ground.js';
import { World } from './play/world.js';
import { LeadString } from './play/string.js';
import { Cel } from './cel/cel.js';
import { BotchActor, FetchActor } from './cel/act.js';
import { drawBotch } from './cel/botch.js';
import { drawFetch } from './cel/fetch.js';

const UNIT = { wide: 44, slim: 34 }; // pixels to one unit of the world
const UNDER = 0.42; // units of ground below the grass
const PATH = 2.35; // units that stay in view while somebody reads: the ground and Botch
const SKY = 1.35; // units of the world to one of the painted sky
const BASE = 2.2; // the height in the painted sky that lies at the lower edge
const CORD = 0.05;
const STEP = 1 / 120;
const PACE = 6000; // brush strokes for one picture
const START = [1.1, 2.6]; // where the two wait before anybody reads
const NEAR = 0.35; // near enough to where he should be

const root = document.documentElement;
const mast = document.querySelector('.mast');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hour = document.body.classList.contains('lost') ? HOURS.nightfall : HOURS.night;
const canvas = Object.assign(document.createElement('canvas'), { className: 'path', ariaHidden: 'true' });

let film;
let painter;
let layers;
let world;
let botch;
let fetch;
let string;
let cels;
let cam;
let size;

/** Paint the strip for the size it has now, and put the two back where they were. */
function build() {
  const [w, h] = (size = [mast.clientWidth, mast.clientHeight]);
  const unit = w > 700 ? UNIT.wide : UNIT.slim;
  const sharp = Math.min(devicePixelRatio, 2);
  const scale = unit * sharp;
  mast.style.setProperty('--up', `${Math.round(PATH * unit) - h}px`);
  film.size(Math.round(w * sharp), Math.round(h * sharp));
  cam = { x: w / unit / 2, y: h / unit / 2 - UNDER, wide: w / unit, tall: h / unit };
  for (const l of layers ?? []) painter.drop(l.pic);
  const all = [0, -UNDER, cam.wide, cam.tall - UNDER];
  const sky = [0, BASE, cam.wide / SKY, BASE + cam.tall / SKY];
  const inSky = (draw, hand, flow, high = sky[3]) => {
    const box = [sky[0], sky[1], sky[2], Math.min(sky[3], high)];
    const s = sheet(box, (scale * SKY) / 1.4);
    draw(s);
    return layer(
      s,
      hand,
      flow,
      [0, -UNDER, cam.wide, -UNDER + (box[3] - box[1]) * SKY],
      (box[2] - box[0]) * (box[3] - box[1]),
      (scale * SKY) / 1.4,
    );
  };
  const moon = [sky[2] * 0.84, sky[1] + (sky[3] - sky[1]) * 0.66, 0.42];
  const box = [all[0], all[1], all[2], 0.3];
  const ground = sheet(box, scale);
  const edge = [
    [-1, 0],
    [cam.wide + 1, 0],
    [cam.wide + 1, -2],
    [-1, -2],
  ];
  shape(ground.g, edge, '#3a2b35');
  const r = dice(8);
  for (let x = 0; x < cam.wide; x += r(0.3, 0.7))
    disc(ground.g, x, r(-0.5, -0.12), r(0.1, 0.24), r(0.05, 0.1), r(0, 1) > 0.5 ? '#6b4d4c' : '#4c3942');
  turf(ground.g, edge, r);
  layers = [
    inSky((s) => paintSky(s, hour, { moon }), 'sky', 'sky'),
    inSky((s) => paintFar(s, hour), 'cloud', 'far', 8.6),
    inSky((s) => paintNear(s, hour), 'near', 'near', 4.6),
    layer(ground, 'work', 'work', box, cam.wide * (box[3] - box[1]), scale),
  ];
  world = new World({ solids: [{ points: edge }], floor: -9, robot: [START[0], 0], dog: [START[1], 0] });
  botch = new BotchActor(world.pair);
  fetch = new FetchActor(world.pair);
  string = new LeadString(world.pair, world.shapes, () => [botch.grip, fetch.grip]);
  cels = [new Cel(film, botch, drawBotch, scale), new Cel(film, fetch, drawFetch, scale)];
}

const layer = (s, hand, flow, box, area, scale) => ({
  box,
  pic: painter.begin({ guide: s.c, flow: FLOW[flow], passes: strokes(hand, scale, area), seed: 3 + box[3] }),
});

/** How much of the text has been read. */
const read = () => {
  const far = document.documentElement.scrollHeight - innerHeight;
  return far > 40 ? Math.min(1, scrollY / far) : 0;
};

/** Fetch goes to where the reader is; Botch follows because the lead says so. */
function play(dt) {
  const { dog, robot } = world.pair;
  const last = cam.wide - 1.1;
  const to = START[1] + (last - START[1]) * read();
  const far = to - dog.x;
  const move = Math.abs(far) < NEAR ? 0 : Math.sign(far) * Math.min(1, 0.35 + Math.abs(far) * 0.3);
  world.step(dt, { move, jump: false, press: false, pull: false, down: false, swap: false });
  world.happened.length = 0;
  botch.sits = fetch.sits = read() > 0.985 && !move && Math.abs(robot.vx) < 0.1;
}

function draw() {
  film.start();
  for (const { box, pic } of layers) film.lay(cam, pic.tex, box);
  cels.forEach((c) => c.fresh(string.coil));
  cels[1].lay(cam, undefined, 1);
  film.cord(
    cam,
    string.at.map((p) => [p.x, p.y]),
    CORD,
  );
  cels[0].lay(cam, undefined, 1);
  film.frame++;
  film.shoot();
}

let last = 0;
let late = 0;
let drawn = null;
function tick(now) {
  if (document.hidden) return;
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
  last = now;
  const next = layers.find((l) => l.pic.left);
  if (next) painter.more(next.pic, PACE);
  let steps = 0;
  for (late += dt; late > STEP; late -= STEP, steps++) play(STEP);
  botch.step(dt, false);
  fetch.step(dt, false);
  while (steps--) string.step(STEP);
  const looks = [botch.pose, fetch.pose, world.pair.dog.x, world.pair.robot.x].map((v) =>
    typeof v === 'number' ? v.toFixed(3) : v,
  );
  if (!next && drawn && looks.every((v, i) => v === drawn[i])) return;
  drawn = looks;
  draw();
}
const go = () => {
  last = performance.now();
  requestAnimationFrame(tick);
};

/** For whoever wants no motion: the finished painting, once. */
function still() {
  for (const l of layers) painter.more(l.pic);
  for (let i = 0; i < 40; i++) {
    play(STEP);
    botch.step(1 / 30, false);
    fetch.step(1 / 30, false);
    for (let k = 0; k < 4; k++) string.step(STEP);
  }
  draw();
}

try {
  film = new Film(canvas);
  painter = new Painter(film.gl);
  await prepared(film.gl);
  mast.prepend(canvas);
  build();
  root.classList.add('film');
  const show = calm ? still : go;
  show();
  if (!calm) document.addEventListener('visibilitychange', () => document.hidden || go());
  let later = 0;
  new ResizeObserver(() => {
    if (mast.clientWidth === size[0] && mast.clientHeight === size[1]) return;
    clearTimeout(later);
    later = setTimeout(() => {
      build();
      drawn = null;
      if (calm) still();
    }, 200);
  }).observe(mast);
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('film'));
  canvas.addEventListener('click', (e) => {
    const x = (e.offsetX / size[0]) * cam.wide;
    if (Math.abs(x - world.pair.dog.x) < 0.8) fetch.barks = 0.5;
    else if (Math.abs(x - world.pair.robot.x) < 0.8) botch.waves = 1.3;
  });
} catch (e) {
  console.info('The head of the page stays plain.', e);
  canvas.remove();
}
