/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog, the posts and the 404: a short piece of the belt over the top of the page, with what somebody packed to read and write. Touch a thing and it hops.
import { Forge, place, times } from './forge.js';
import { machine } from './ray.js';
import { glasses } from './things/dress.js';
import { pencil } from './things/desk.js';
import { doghead, dogeyes } from './things/duo.js';
import { clip, clock, coin, duck, keys, musicbox } from './things/play.js';
import { notebook, pen, sharpener } from './things/read.js';
import { apple, magnifier, moth } from './things/work.js';

const canvas = document.querySelector('.strip'),
  calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  { ceil, cos, exp, max, min, PI, round, sin } = Math;
const HIGH = 4.6, // how much of the belt is seen, top to bottom
  FAR = 60;
// what comes by: [how wide its place is, how it lies, how it is made]
const LOAD = [
  [4.4, { rz: 0.12 }, (f) => glasses(f, 3.6)],
  [2.2, { rz: 0.9, s: 0.9 }, (f) => pen(f, 3.6)],
  [3.6, { rz: -PI / 2 + 0.1, s: 0.62 }, (f) => notebook(f, 4.6, 6)],
  [2.6, {}, (f) => duck(f, 1.05)],
  [3.4, { rz: -0.16 }, (f) => clock(f, 1.5)],
  [2.2, { rz: 0.4 }, (f) => apple(f, 0.95)],
  [3.4, { x: -0.5, y: 0.5 }, (f) => magnifier(f, 1.05)],
  [2.2, { rz: -0.8 }, (f) => pencil(f, 3.4, 0.13)],
  [1.8, { rz: 0.2 }, (f) => sharpener(f, 0.8)],
  [3.6, { x: -0.8, y: -0.9, s: 0.72 }, (f) => (doghead(f), dogeyes(f))],
  [2.8, { rz: 0.5 }, (f) => keys(f, 1.1)],
  [1.4, { rz: 0.5 }, (f) => clip(f, 1.2)],
  [3.4, { rz: 0.1 }, (f) => musicbox(f, 0.85)],
  [1.6, {}, (f) => coin(f, 0.42)],
  [2.6, { rz: 0.3, s: 1.1 }, (f) => moth(f, 1)],
];

async function start() {
  const m = machine(canvas, false);
  await m.ready();
  let long = 0;
  const things = LOAD.map(([wide, how, build]) => {
    const f = new Forge();
    build(f);
    const t = { mesh: m.load(f), how, at: long + wide / 2, hop: -9, wide };
    long += wide + 0.7;
    return t;
  });
  let gone = 0,
    time = 0,
    last = 0,
    seen = true;
  const size = () => {
    const d = min(
      devicePixelRatio || 1,
      2,
      m.max / max(1, canvas.clientWidth),
      Math.sqrt(720000 / max(1, canvas.clientWidth * canvas.clientHeight)),
    );
    canvas.width = round(canvas.clientWidth * d);
    canvas.height = round(canvas.clientHeight * d);
  };
  const span = () => (HIGH * canvas.clientWidth) / max(1, canvas.clientHeight);
  const places = () =>
    things.flatMap((t) =>
      Array.from({ length: ceil(span() / long) + 1 }, (_, k) => ({
        t,
        x: ((((t.at - gone) % long) + long) % long) + k * long - span() / 2 - 3,
      })),
    );
  const draw = () => {
    const w = span() / 2,
      a = FAR / w,
      b = FAR / (HIGH / 2),
      view = [a, 0, 0, 0, 0, b, 0, 0, 0, 0, -1.5, -1, 0, 0, 40, FAR]; // straight down, from FAR up; near 20, far 100
    m.draw(
      places().map(({ t, x }) => {
        const h = time - t.hop,
          k = h > 0 && h < 0.7 ? sin((h / 0.7) * PI) : 0;
        return {
          mesh: t.mesh,
          put: times(
            place({
              x,
              y: 0.35 * k,
              z: 2 * k,
              ry: calm
                ? 0
                : 0.22 * sin(time * 0.6 + t.at) + (h > 0 && h < 0.7 ? (1 - cos((h / 0.7) * PI)) * PI : 0),
              s: 1 + 0.1 * k,
            }),
            place(t.how),
          ),
        };
      }),
      { view, eye: [0, 0, FAR], dpr: canvas.width / canvas.clientWidth, time: calm ? 0 : time },
    );
  };
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect(),
      x = ((e.clientX - r.left) / r.width - 0.5) * span(),
      hit = places().find((p) => Math.abs(p.x - x) < p.t.wide / 2);
    if (hit) hit.t.hop = time;
  });
  size();
  draw();
  canvas.classList.add('on');
  addEventListener('resize', () => {
    size();
    draw();
  });
  if (calm || m.weak) return;
  let pending = 0;
  function watch() {
    cancelAnimationFrame(pending);
    last = 0;
    if (seen && !document.hidden) pending = requestAnimationFrame(frame);
  }
  const frame = (now) => {
    pending = requestAnimationFrame(frame);
    const dt = min(0.05, (now - (last || now)) / 1000);
    last = now;
    if (!seen || document.hidden) return;
    time += dt;
    gone += dt * 0.5 * (1 - exp(-time));
    draw();
  };
  document.addEventListener('visibilitychange', watch);
  if (window.IntersectionObserver)
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      watch();
    }).observe(canvas);
  watch();
}
if (canvas.getContext && window.WebGL2RenderingContext) start().catch(() => canvas.remove());
else canvas.remove();
