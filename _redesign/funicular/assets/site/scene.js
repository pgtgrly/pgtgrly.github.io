/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two cars on one rope: PRANAV at the top, GARG at the foot. One climbs only because the other falls. The page rides up
// with GARG, meets PRANAV half way, comes out of the shadow of the mountain, and ends at the top, at night.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { seenFrom } from './stage/flight.js';
import { surface } from './surface.js';
import { drive } from './drive.js';
import { land } from './land.js';
import { light, WAYS } from './light.js';
import { sky } from './sky.js';
import { trees } from './trees.js';
import { run, time, way } from './path.js';
import { solids, rows } from './solid.js';
import { skins } from './skins.js';
import { build, stand } from './cars.js';
import { level as level_, spots, works } from './works.js';
import { rope } from './rope.js';
import { END, LONG, onTrack } from './rail.js';
import { clip, ease, mix } from './paintbox.js';

const canvas = document.querySelector('canvas.world');
const words = [...document.querySelectorAll('.valley h1 span')]
  .map((e) => e.textContent.trim().toUpperCase())
  .slice(0, 2);
const held = new URLSearchParams(location.search).has('u');
if (
  await surface(canvas, {
    depth: true,
    colour: 'half',
    antialias: level.now === 'full',
    preserveDrawingBuffer: held,
  })
)
  start().catch((error) => {
    document.documentElement.classList.remove('lit', 'developing');
    console.error(error);
  });

async function start() {
  const gl = canvas.getContext('webgl2'),
    kit = card(gl);
  gl.getExtension('EXT_color_buffer_float');
  const ground = land(kit, level.now, WAYS, spots()),
    heaven = sky(kit),
    wood = trees(kit, level.now, ground),
    solid = solids(kit),
    cord = rope(gl);
  let skin, cars, built;
  await Promise.all([kit.ready(), document.fonts.load('880 40px "Big Shoulders"', words.join(''))]);
  const next = ahead();
  next.add(ground.build, { at: 0 });
  next.add(wood.print, { at: 0 });
  next.add(wood.plant, { at: 0 });
  next.add(
    function* () {
      skin = yield* skins(kit, level.now === 'full' ? 256 : 128);
    },
    { at: 0 },
  );
  next.add(
    function* () {
      cars = yield* build(gl, words, level.now);
    },
    { at: 0 },
  );
  next.add(
    function* () {
      built = yield* works(gl, ground, level.now);
    },
    { at: 0 },
  );
  await next.hurry();

  let path, eye;
  const plan = {
    size(s) {
      path = way(s.W, s.H, {
        last: { foot: [mix(0.3, 0.33, 1), 0.52], head: [0.66, 0.27], from: [26, 62, 205] },
      });
      look(s, 0);
    },
    level() {},
    jump(s) {
      look(s, 0);
    },
    step(s, dt) {
      look(s, dt);
    },
    draw,
    tap() {},
    press() {},
    change() {},
  };
  let places, big, now;
  function look(s, dt) {
    const f = s.frames[2],
      v = (now = time(s.u, clip(s.inside / Math.max(1, f.end - f.top))));
    eye = seenFrom(path.at(v, s.calm ? 0 : dt), s.W, s.H);
    const r = run(v);
    places = [LONG - END - r, END + r];
    // from far away the cars are as large on the picture as they are close by
    const tall = clip((s.H / s.W - 0.7) / 0.9),
      want = [mix(0.36, 0.57, tall) * s.W, mix(0.33, 0.56, tall) * s.W];
    big = cars.map((car, i) => {
      const p = eye.dot(onTrack(places[i], i));
      const dots = s.W / 2 / eye.across / p[2]; // px for a metre there
      const k = Math.max(1, want[i] / (cars[0].W * (i ? 1 : 1)) / dots);
      const far = v < 2 ? 1 - ease(clip(v / 0.5)) : ease(clip((v - 3.5) / 0.5));
      return Math.exp(Math.log(k) * far);
    });
  }
  function draw(s) {
    const day = light(now);
    const all = {
      ...day,
      rows: eye.rows.flat(),
      eye: eye.at,
      front: eye.front,
      right: eye.right.map((v) => v * eye.across),
      up: eye.up.map((v) => v * eye.high),
      heaven: [day.stars, day.glow, s.t, 0],
      moon: [-0.5, 0.66, 0.035, day.stars],
      grain: ground.pictures.grain,
      seen: ground.pictures.seen,
    };
    kit.onto(null);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const line = 1 + 1.25 * (Math.sqrt(big[0]) - 1);
    solid.begin({ ...all, skin });
    cars.forEach((car, i) => {
      const k = big[i],
        near = k > 1 ? Math.min(16 * k, 0.55 * eye.dot(onTrack(places[i], i))[2]) : 0;
      stand(car, places[i], k).forEach((p, j) =>
        solid.draw(car.parts[j], p.rows, { near, shade: 1 / k, big: k }),
      );
    });
    cord.write(places, eye.at, { big: line });
    solid.draw(cord.piece, undefined, {
      near: line > 1 ? Math.min(14 * line, 60) : 0,
      shade: 0,
      big: big[0],
    });
    solid.draw(built.ground);
    const top = level_(LONG + 1);
    solid.draw(built.head, rows(top.o, top.x, top.y, top.z, 1));
    ground.draw(all);
    heaven.draw(all);
    wood.draw({ ...all, right: eye.right, sway: [s.t, s.calm ? 0 : 1, 0, 0] });
  }
  if (held) window.peek = () => ({ eye, now, places, big, at: ground.at });
  await drive(gl, canvas, plan);
}
