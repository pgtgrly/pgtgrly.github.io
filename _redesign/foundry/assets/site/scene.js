/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The foundry. layout.js says where everything is, pour.js when the iron gets there, and the rest draws it. drive.js says when.
import { lowPower, surface } from './surface.js';
import { card } from './stage/card.js';
import { level } from './stage/levels.js';
import { drive } from './drive.js';
import { light } from './light.js';
import { tiles } from './tiles.js';
import { sand } from './sand.js';
import { solid } from './solid.js';
import { streams } from './stream.js';
import { bits, BLOB, FLAME, SMOKE } from './bits.js';
import { sparks } from './sparks.js';
import { air } from './air.js';
import { hall, storeys } from './hall.js';
import { pour } from './pour.js';
import { lens } from './eye.js';
import { layout } from './layout.js';

const canvas = document.querySelector('.world');
const HOW = {
  full: { light: 176, tile: 1024, dots: 900000, cell: 3, bits: 2400, sparks: 900 },
  light: { light: 96, tile: 512, dots: 170000, cell: 3.4, bits: 420, sparks: 90 },
};
const FACE = "'Passion One'";

async function start() {
  if (!(await surface(canvas, { depth: true, colour: false, antialias: false })))
    return document.documentElement.classList.remove('js');
  const gl = canvas.getContext('webgl2'),
    kit = card(gl),
    how = HOW[level.now] ?? HOW.light,
    fine = false;
  const lamp = light(kit, { wide: how.light }),
    tile = tiles(kit, { size: how.tile }),
    beds = sand(kit, { fine, dots: how.dots, cell: how.cell }),
    things = solid(kit, { fine }),
    bands = streams(kit, { fine }),
    small = bits(kit, { fine, most: how.bits }),
    behind = air(kit, { fine }),
    fly = sparks(how.sparks);
  await document.fonts.load(`900 100px ${FACE}`, 'PG');
  await kit.ready();
  for (const _ of tile.make());
  let k, back, iron;
  const plan = {
    level() {},
    *size(s) {
      const had = k;
      k = yield* layout({ ...s, beds, bands, solid: things, face: FACE, old: k });
      for (const q of [...(had?.lumps ?? []), ...(had?.bands ?? []), ...(back ?? [])]) q.drop();
      back = hall(things, k);
      iron = pour(k.pieces, k.e);
      lamp.size(s.W, s.H);
      fly.clear();
      if (had) iron.jump(s.y);
    },
    jump(s) {
      iron.jump(s.y, globalThis.held);
      fly.clear();
    },
    begin(s) {
      if (s.y > 2) return iron.jump(s.y);
      iron.again();
    },
    step(s, dt) {
      if (window.loading?.on) return true;
      iron.step(dt, s.y, s.H);
      fly.step(dt, k.e);
      const [first] = k.pieces;
      if (first.done && s.y < k.beds[0].y && Math.random() < dt * 26)
        fly.burst(k.cup, -k.beds[0].y - 8 * k.e, 6, { n: first.t - first.lasts < 0.3 ? 9 : 2, speed: 380, to: [0, 1, 0.25], wild: 0.7, e: k.e }); // prettier-ignore
      for (const b of k.beds) beds.step(b, dt);
      return true;
    },
    draw(s) {
      const { W, H, y } = s,
        { e } = k;
      const eye = lens({ at: [W / 2, -y - H / 2, k.far], far: k.far }, W, H);
      const time = s.t % 600,
        inside = (q) => q.y < y + H * 1.35 && q.y + q.h > y - H * 0.35;
      for (const b of k.beds) b.clock = [b.t, 1, 1, 0.42];
      small.begin();
      fly.draw(small);
      small.send();
      const common = { sand: tile.sand, crust: tile.crust, time, px: e };
      const flat = lamp.begin(0, -y - H);
      gl.disable(gl.BLEND);
      const seen = k.beds.filter(inside);
      for (const b of seen) beds.shine(b, { ...common, rows: flat, share: 1 });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      const look = { ...common, rows: flat, eye: eye.at, ...lamp.last };
      bands.draw(k.bands, look, 1);
      const shone = (lamp.last = lamp.spread());
      Object.assign(look, shone, {
        scale: lamp.deep ? [1, 0] : [8, 1],
        cold: [0.012, 0.02, 0.036],
        rows: eye.rows.flat(),
        bright: 1,
      });
      kit.onto(null);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.depthFunc(gl.LEQUAL);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      for (const b of seen) beds.draw(b, look);
      things.draw(
        [
          ...k.lumps.filter((q) => q.from < y + H && q.to > y),
          ...storeys(back, { x: W / 2, y: -y - H / 2, far: k.far, H }),
        ],
        look,
      );
      behind.draw({ ...look, pane: [0, -y - H, W, H] });
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      bands.draw(k.bands, look);
      small.draw(look);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    },
    tap(s, x, y) {
      const b = k.beds.find((q) => beds.inside(q, x, y + s.y) > -14 * k.e);
      if (!b) return;
      beds.hit(b, x, y + s.y, 42 * k.e);
      fly.burst(x, -y - s.y, 8, { n: 26, flakes: 12, speed: 520, to: [0, 0.8, 0.5], wild: 0.9, e: k.e });
    },
    press() {},
    change() {},
  };
  await drive(gl, canvas, plan);
}
start().catch((error) => {
  document.documentElement.classList.remove('lit', 'developing');
  console.error(error);
});
