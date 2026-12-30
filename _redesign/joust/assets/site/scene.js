/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { card } from './stage/card.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { clip, ease, mix, PI } from './paintbox.js';
import { loaded } from './faces.js';
import { drive } from './drive.js';
import { camera, sunCamera } from './eye.js';
import { hour } from './hours.js';
import { film } from './film.js';
import { tiles } from './tile.js';
import { shade } from './shade.js';
import { solids } from './solids.js';
import { field } from './field.js';
import { riders, pose, PARTS } from './riders.js';
import { bodies } from './bodies.js';
import { land } from './land.js';
import { folk } from './folk.js';
import { flags } from './flags.js';
import { helmet } from './helmet.js';
import { holes } from './letters.js';
import { nameRows } from './words.js';

const canvas = document.querySelector('.world');
const sofar = (k) => window.loading?.to(k);
const breath = () => new Promise((go) => setTimeout(go));
async function slowly(steps) {
  for (let from = performance.now(); ;) {
    const { done, value } = steps.next();
    if (done) return value;
    if (performance.now() - from < 8) continue;
    await breath();
    from = performance.now();
  }
}
if (await surface(canvas, { colour: null, depth: true })) await start();
else document.documentElement.classList.remove('js');

async function start() {
  const gl = canvas.getContext('webgl2');
  const deepFilm = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');
  if (!deepFilm && level.now === 'full') level.down('light');
  const fine = level.now === 'full' && !!deepFilm;
  const kit = card(gl);
  const g = solids();
  const t0 = performance.now();
  const built = await slowly(field(g, { fine }));
  const t1 = performance.now();
  await slowly(riders(g, { fine }));
  console.warn('BUILT', g.many, 'corners', g.index.length / 3, 'triangles', built.seats.length, 'people', (t1 - t0) | 0, (performance.now() - t1) | 0, 'ms');
  const shades = shade(kit, fine ? { wide: 2048, long: 2048 } : { wide: 512, long: 1024 });
  const parts = {
    tiles: tiles(kit, { fine }),
    film: fine ? film(kit) : null,
    solid: bodies(kit, g, { fine, joints: PARTS.length * 2 + 24, shades }),
    land: land(kit, { fine, shades }),
    folk: folk(kit, { fine, seats: built.seats, trees: built.trees, shades }),
    flags: flags(kit, { fine, cloth: built.cloth, shades }),
    helm: helmet(kit, { fine }),
  };
  await Promise.all([kit.ready(), loaded]);
  parts.tiles.make();
  const inner = camera();
  inner.near = 0.02;
  inner.far = 12;
  const eye = camera(),
    sunEye = sunCamera();
  const plan = {
    *size() {
      parts.film?.size(canvas.width, canvas.height);
      yield;
      const a = canvas.width / canvas.height, rows = nameRows.filter(Boolean), one = a > 0.95;
      const seen = 2.5 * a, wide = Math.max(1.15, 0.45 * seen);
      const lines = one ? [rows.join(' ')] : rows;
      const h0 = one ? 0.46 : 0.3, probe = holes(lines, { height: 1, gap: 0.3, lead: 1.36, apart: 0.12 });
      const height = Math.min(h0, (seen * (one ? 0.74 : 0.86)) / probe.box.w);
      const { places } = holes(lines, { height, gap: 0.3, lead: 1.36, apart: height * 0.137, middle: [0, one ? -0.16 : -0.17] });
      const sheet = [Math.min(wide * 1.5, seen * 0.62), 1.3];
      parts.helm.make(wide, sheet, places.map(([s, y]) => ({ s, y, r: height * 0.043 })));
    },
    async warm() {},
    level() {},
    jump() {},
    step() {},
    tap() {},
    press() {},
    change() {},
    draw,
  };
  const q = new URLSearchParams(location.search);
  function draw(s) {
    const { W, H, u, t } = s,
      light = hour(u);
    const dbg = globalThis.look;
    const at = dbg?.at ?? [0.1, 2.62, 46],
      turn = dbg?.turn ?? 0,
      lift = dbg?.lift ?? 0,
      high = dbg?.high ?? 0.5;
    eye.set(at, turn, lift, high, W / H, 0, dbg?.rise ?? 0);
    const foe = pose({ at: dbg?.foe ?? [-2.4, 0, -46], yaw: dbg?.yaw ?? 0, beat: dbg?.beat ?? 0, run: dbg?.run ?? 0, t, paw: 1, lower: dbg?.lower ?? 0, rear: dbg?.rear ?? 0 });
    PARTS.forEach((n, i) => parts.solid.set(i, foe[n].q, foe[n].t));
    const mine = pose({ at: dbg?.mine ?? [0.1, 0, at[2] - 0.1], yaw: PI, beat: 0, run: 0, t });
    PARTS.forEach((n, i) => parts.solid.set(i + PARTS.length, mine[n].q, mine[n].t));
    parts.solid.send();
    sunEye.set([at[0], 0, at[2] - 30], light.sun, [0, 0, 1], 24, 60, 120);
    const base = { ...light, time: t, breeze: light.wind, blow: [1, 0, 0.35], joy: [0, 0, 0, 0], glad: 0, lamp: [0, 0, 0, 0], air: parts.tiles.air, sunRows: sunEye.rows.slice(0, 12), lens: [light.focus, light.open] };
    shades.begin();
    const dark = { ...base, rows: sunEye.rows, eye: at };
    parts.solid.shadow(dark, -1, 'field');
    parts.solid.shadow(dark, 0, 'foe');
    parts.solid.shadow(dark, PARTS.length, 'mount');
    parts.folk.shadow(dark);
    kit.onto(parts.film?.main ?? null);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const v = { ...base, rows: eye.rows, eye: eye.at, front: eye.front, right: eye.right.map((a) => a * eye.across), up: eye.up.map((a) => a * eye.high), rise: eye.rise };
    parts.solid.draw(v, 0, 'foe');
    parts.solid.draw(v, PARTS.length, 'mount');
    parts.solid.draw(v, -1, 'field');
    parts.folk.draw(v);
    parts.flags.draw(v);
    parts.land.ground(v);
    parts.land.sky(v);
    if (!dbg?.bare) {
      const h = dbg?.helm ?? [0, 0, 0.39, 0, 0, 0.9];
      inner.set(h.slice(0, 3), h[3], h[4], h[5], W / H);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const w = { ...base, rows: inner.rows, eye: inner.at, sunIn: light.sun, steel: parts.tiles.steel, struck: dbg?.struck ?? 250, day: 1, shock: 0, spark: [0, 0, 0, 0], dent: dbg?.dent ?? [0, 0, 0, 1], far1: 1, lens: [1.4, 0.004], reach: 1.05, shafts: 0.2, breath: (t * 0.2) % 1, drift: [0, 0, 0], dots: canvas.height / (2 * inner.high), size: 0.006 };
      parts.helm.draw(w, 'inside');
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      parts.helm.air(w);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }
    parts.film?.show({ much: light.glow, time: t, open: light.open });
  }
  await drive(gl, canvas, plan);
}
