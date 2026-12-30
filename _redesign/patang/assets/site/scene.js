/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The day of the kites in an old town, from four in the afternoon until the lamps are lit. The string in your hand is the
// page: pull, and you go with it.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { loaded } from './faces.js';
import { drive } from './drive.js';
import { camera } from './eye.js';
import { way, clear } from './path.js';
import { hour } from './hours.js';
import { film } from './film.js';
import { tile } from './tile.js';
import { heaven } from './heaven.js';
import { town, FIELD } from './town.js';
import { walls } from './walls.js';
import { rounds } from './rounds.js';
import { washing } from './washing.js';
import { kites } from './kites.js';
import { folk, crowd } from './folk.js';
import { nameKite, painting } from './namekite.js';
import { flight, CAUGHT } from './flight.js';
import { thread } from './thread.js';
import { nameRows } from './words.js';
import { random, clip } from './paintbox.js';

const canvas = document.querySelector('.world');
if (await surface(canvas, { colour: null, depth: true })) await start();
else document.documentElement.classList.remove('js');

async function start() {
  const gl = canvas.getContext('webgl2');
  const deepFilm =
    gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');
  if (!deepFilm && level.now === 'full') level.down('light');
  const fine = level.now === 'full' && !!deepFilm;
  const kit = card(gl),
    jobs = ahead();
  const eye = camera();
  const place = town({ fine, low: clear });
  const parts = {
    tile: tile(kit),
    film: fine ? film(kit) : null,
    heaven: heaven(kit, { fine }),
    walls: walls(kit, { fine, most: fine ? 9000 : 3000 }),
    rounds: rounds(kit, { fine, most: fine ? 2600 : 600 }),
    washing: washing(kit, { fine, most: fine ? 900 : 200 }),
    kites: kites(kit, { fine, most: fine ? 420 : 90 }),
    name: nameKite(kit, { fine }),
    thread: thread(kit, { fine }),
    folk: folk(kit, { fine, most: fine ? 520 : 110 }),
  };
  console.log('boxes', place.boxes.length, 'rounds', place.rounds.length, 'cloths', place.cloths.length, 'folk', parts.folk.corners);
  parts.rounds.set(place.rounds);
  parts.washing.set(place.cloths);
  const roll = random(88),
    all = crowd(place.roofs, roll, { flyers: fine ? 240 : 60, others: fine ? 280 : 50 });
  parts.folk.set(all.people);
  parts.kites.set(all.hands.map((from) => ({ from, l: 24 + 90 * roll() ** 1.3 })));
  parts.walls.set(place.boxes);
  const ground = parts.walls.ground(place.field());
  await Promise.all([kit.ready(), loaded]);
  parts.tile.make();
  let paint;
  jobs.add(
    function* () {
      const e = yield* painting(nameRows.filter(Boolean), fine ? 1536 : 768);
      paint = kit.texture();
      gl.bindTexture(gl.TEXTURE_2D, paint);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, e);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      e.width = e.height = 0;
    },
    { at: 0 },
  );
  await jobs.hurry((j) => j.at === 0);
  let since = 0, // seconds that somebody has been here
    jump = 0, // what a tug does to the kite when it gets there
    tugs = [];

  const plan = {
    *size() {
      parts.film?.size(canvas.width, canvas.height);
      yield;
    },
    async warm() {},
    level() {
      parts.film?.size(canvas.width, canvas.height);
    },
    jump(s) {
      since = s.from ?? (s.u > 0.02 || s.held || s.calm ? 60 : since);
      parts.thread.settle(1);
    },
    step(s, dt) {
      const before = since;
      since += dt;
      if (before < CAUGHT && since >= CAUGHT && s.u < 0.5) parts.thread.tug(1.6);
      tugs = tugs.map((q) => q + dt).filter((q) => q < 0.3 || ((jump = 1), false));
      jump *= Math.exp(-dt * 4);
      parts.thread.step(dt, since < CAUGHT - 0.1 && s.u < 0.5 ? 0.25 : 1);
      parts.kites.step(Math.min(dt, 0.05));
    },
    tap: tug,
    press: tug,
    change() {},
    draw,
  };
  function tug() {
    parts.thread.tug(1);
    tugs.push(0);
  }
  function draw(s) {
    const { W, H, u } = s,
      w = way(u, W / H),
      light = hour(u);
    eye.set(w.at, w.turn, w.lift, w.high, W / H);
    const v = {
      ...light,
      time: s.t,
      tile: parts.tile.t,
      ground,
      field: [FIELD.x, FIELD.z, 1 / FIELD.w, 1 / FIELD.d],
      rows: eye.rows,
      eye: eye.at,
      front: eye.front,
      right: eye.right.map((q) => q * eye.across),
      up: eye.up.map((q) => q * eye.high),
      dots: canvas.height / (2 * eye.high),
      beat: 9,
      wind: 1,
      cheer: 0,
    };
    const f = parts.film;
    kit.onto(f ? f.main : null);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.disable(gl.BLEND);
    gl.enable(gl.CULL_FACE);
    parts.walls.draw(v);
    gl.disable(gl.CULL_FACE);
    parts.rounds.draw(v);
    parts.folk.draw(v);
    parts.washing.draw(v);
    const strings = parts.kites.draw(v, 1);
    // the sky comes last, and only where nothing stands before it
    gl.depthRange(1, 1);
    gl.depthFunc(gl.LEQUAL);
    parts.heaven(v);
    gl.depthRange(0, 1);
    strings();
    const kite = flight({ u, t: since, now: s.t, eye, wide: w.wide, jump, calm: s.calm });
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    const lie = parts.name.draw({ ...v, paint }, kite, eye);
    // the string ends where the bridle is tied, a little in front of the paper
    const tie = eye.dot(kite.mid.map((q, i) => q - lie.back[i] * kite.half1 * 0.16 - lie.nose[i] * kite.half1 * 0.06));
    parts.thread.draw(v, [W < H ? 0.5 : 0.24, -1.12, 0.9], tie, { aspect: W / H, eye, dots: canvas.height / 2 });
    gl.disable(gl.DEPTH_TEST);
    if (f) f.show({ much: 0.035, time: s.t, lens: { near: eye.near, far: eye.far, focus: w.focus, open: w.open } });
  }
  await drive(gl, canvas, plan);
}
