/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The strip over a post: a rope bridge in the night, and the two of them crossing it as far as you have read.
import { whileVisible } from './visible.js';
import { botch } from './crew/botch.js';
import { fetch } from './crew/fetch.js';
import { Lamps } from './art/lamps.js';
import { Sheet, clamp } from './art/sheet.js';
import { bridge, bush, island } from './place/ground.js';
import { lantern } from './art/parts.js';
import { star } from './place/air.js';
import { drift, sky } from './place/sky.js';
import { EDGE, painter } from './run/gl.js';
import { LightMap, Switches } from './run/light.js';
import { calm } from './run/page.js';
import { plainPainter } from './run/plain.js';

const canvas = document.querySelector('.strip canvas');
const paint = (await painter(canvas, { keep: true })) || plainPainter(canvas);
const H = 60;
let f;
let set;

function build() {
  const [vw, vh] = [canvas.clientWidth, canvas.clientHeight];
  const k = vh / H;
  const W = Math.ceil(vw / k);
  f = { vw, vh, k, W, H, wide: vw / k, high: H, tall: false };
  const dpr = Math.min(
    devicePixelRatio || 1,
    document.documentElement.hasAttribute('data-low-power') ? 1 : 2,
  );
  [canvas.width, canvas.height] = [Math.round(vw * dpr), Math.round(vh * dpr)];
  const sheet = new Sheet(W, H);
  const lamps = new Lamps(sheet);
  const shore = Math.min(70, W * 0.24);
  const y = 40;
  island(sheet, { x0: -20, x1: shore, y, front: 8, deep: 14, seed: 4 });
  island(sheet, { x0: W - shore, x1: W + 20, y, front: 8, deep: 14, seed: 9 });
  bush(sheet, 12, y + 3, 8, 4);
  bush(sheet, W - 12, y + 3, 9, 8);
  lantern(sheet, lamps, shore - 14, y - 16, { post: 10 });
  lantern(sheet, lamps, W - shore + 12, y - 16, { post: 10 });
  const at = bridge(sheet, shore - 4, y + 4, W - shore + 4, y + 4, 9);
  lamps.settle();
  const map = new LightMap(W, H);
  new Switches(lamps, map);
  const over = new Sheet(W + EDGE * 2, H);
  paint.size(f);
  paint.load({ sky: sky(W + EDGE * 2, H, 8), far: drift(1024, H, { tall: false }), main: sheet, map });
  set = {
    over,
    ground: (x) => (x < shore - 2 || x > W - shore + 2 ? y + 6 : at(x) + 2),
    from: 43,
    to: W - 26,
  };
}

const read = () => clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
let [x, last, way] = [0, 0, 1];
function draw(t, dt) {
  const { over, ground, from, to } = set;
  const goal = from + (to - from) * read();
  const d = goal - x;
  const move = calm ? d : clamp(d, -70 * dt, 70 * dt);
  x += move;
  if (Math.abs(d) > 0.6) way = Math.sign(d);
  const step = Math.abs(d) > 0.6 && !calm ? (x / 19) % 1 : null;
  over.px.fill(0);
  over.from(EDGE, 0);
  star(over, t, [0, f.W], H);
  botch(over, x, ground(x), {
    way,
    step: step === null ? null : Math.abs(step),
    eyes: (t * 0.3) % 1 < 0.04 ? 'blink' : 'open',
  });
  const dog = x - way * 25;
  fetch(over, dog, ground(dog), {
    way,
    step: step === null ? null : (Math.abs(step) + 0.3) % 1,
    sit: step === null,
    wagging: true,
    wag: t * 1.5,
  });
  paint.over(over);
  paint.draw({
    t,
    awake: 1,
    dawn: 0,
    cam: 0,
    far: 200 + t * 1.1,
    lift: 0,
    moon: [f.W * 0.72, 17, 9],
    beams: [],
    moving: [],
    flash: [0, 0, 0, 0],
    words: [0, 0, 0, 0, 0],
  });
}

build();
x = set.from + (set.to - set.from) * read();
addEventListener('resize', () => (build(), draw(last, 0)));
if (calm) {
  draw(1, 0);
  addEventListener('scroll', () => draw(1, 0), { passive: true });
} else {
  const loop = (now) => {
    const t = now / 1000;
    if (t - last < 1 / 24) return;
    draw(t, Math.min(0.1, t - last));
    last = t;
  };
  whileVisible(loop, {
    resume(time) {
      last = time;
    },
    target: canvas,
  });
}
