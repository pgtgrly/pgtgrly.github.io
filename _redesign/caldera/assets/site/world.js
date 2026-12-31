/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything put together: what is made when, where the eye is, and in which order it is drawn.
import { drive, drawnAll } from './drive.js';
import { camera } from './eye.js';
import { way, during } from './path.js';
import { hour } from './hours.js';
import { tile } from './tile.js';
import { film } from './film.js';
import { mountain } from './land.js';
import { outline } from './outline.js';
import { stones } from './stones.js';
import { matter, mesh, stuff, THING, LAND, STONES, VENTS, KNOCKS } from './matter.js';
import { lava, sheet, stream, lake, glowMap } from './lava.js';
import { plume } from './plume.js';
import { sparks } from './sparks.js';
import { poses as posing } from './poses.js';
import { FACE, VENT } from './island.js';
import { LAMPS, WIDE, MIDDLE } from './glsl.js';
import { clip, ease, sin } from './paintbox.js';

const sofar = (k) => window.loading?.to(k);
const breath = () => new Promise((go) => setTimeout(go));
// lets the page answer before the next piece of work
async function slowly(steps) {
  for (let from = performance.now(); ;) {
    const { done, value } = steps.next();
    if (done) return value;
    if (performance.now() - from < 8) continue;
    await breath();
    from = performance.now();
  }
}

export async function world({ canvas, card, level, dice, rows }) {
  const gl = canvas.getContext('webgl2');
  const deepFilm = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('OES_texture_float_linear');
  if (!deepFilm && level.now === 'full') level.down('light');
  const fine = level.now === 'full' && !!deepFilm,
    kit = card(gl),
    eye = camera();
  // all programs are started first: the browser links them side by side while the shapes are worked out
  const parts = {
    tile: tile(kit, { fine }),
    film: fine ? film(kit) : null,
    matter: matter(kit, fine),
    lava: lava(kit, fine),
    plume: plume(kit, fine),
    sparks: sparks(kit, { fine, many: fine ? 2600 : 420, dice }),
  };
  const joints = posing(kit, { rest: 1 });
  sofar(0.1);
  await breath();
  const field = await slowly(outline(rows));
  const named = await slowly(stones(field, { fine }));
  const shapes = {
    name: mesh(gl, named),
    land: mesh(gl, await slowly(mountain(gl, fine ? { round: 288, inner: 70, outer: 66 } : { round: 176, inner: 44, outer: 40 }))), // prettier-ignore
  };
  sofar(0.5);
  const flows = {
    sheet: parts.lava.mesh(sheet(field, { fine })),
    stream: parts.lava.mesh(stream({ fine })),
    vent: parts.lava.mesh(lake([0, VENT[1] - 11, 0], 9, 1)),
  };
  await breath();
  const size = fine ? 128 : 96,
    map = await slowly(glowMap(size, WIDE, MIDDLE)),
    glow = kit.texture();
  gl.bindTexture(gl.TEXTURE_2D, glow);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, map);
  await kit.ready();
  parts.tile.make();
  sofar(0.9);
  if (new URLSearchParams(location.search).has('u'))
    window.counted = Object.fromEntries([...Object.entries(shapes), ...Object.entries(flows)].map(([k, v]) => [k, v.triangles])); // prettier-ignore

  const lamp = new Float32Array(LAMPS * 8),
    vent = new Float32Array(VENTS * 4),
    knock = new Float32Array(KNOCKS * 4).fill(-1);
  let clock = 0;

  const plan = {
    *size() {
      parts.film?.size(canvas.width, canvas.height);
      parts.plume.size(canvas.width, canvas.height);
    },
    async warm() {
      sofar(1);
    },
    level() {
      plan.size().next();
    },
    jump(s) {
      clock = s.from ?? (s.u > 0.02 || s.held || s.calm ? 99 : clock);
    },
    step(s, dt) {
      if (window.loading?.on) return;
      clock += dt;
    },
    tap() {},
    press() {},
    change() {},
    draw,
  };
  const plate = (f) => [0, 1, 2].flatMap((i) => [f.across[i] * f.size, f.up[i] * f.size, f.out[i] * f.size, f.at[i]]); // prettier-ignore

  function draw(s) {
    const { u, t } = s,
      light = hour(u),
      w = way(u, s.W / s.H, { start: (clock - 0.5) / 2.2 });
    eye.near = w.near;
    eye.far = 1500;
    eye.set(w.at, w.turn, w.lift, w.high, s.W / s.H, w.roll);
    const flick = 0.86 + 0.14 * sin(t * 7.3) * sin(t * 3.1) + 0.1 * sin(t * 1.3),
      up = clip((clock - 1.9) / 0.5) * (1 + 1.4 * Math.exp(-Math.max(0, clock - 1.9) * 1.6));
    const v = {
      ...light,
      rows: eye.rows,
      eye: eye.at,
      front: eye.front,
      right: eye.right.map((x) => x * eye.across),
      up: eye.up.map((x) => x * eye.high),
      time: t,
      clock,
      tile: parts.tile.t,
      skin: parts.tile.skin,
      glow,
      poses: joints.t,
      stuff,
      lamp,
      vent,
      knock,
      plate: plate(FACE),
      blaze: [VENT[0], VENT[1] + 14, VENT[2], light.blaze * flick * up],
      bolt: [0, 200, 0, 0],
      power: 1,
      open: clip(clock / 1.7) * 1.4,
      grown: ease((clock - 1.8) / 5),
      smoke: light.smoke * clip((clock - 1.8) / 0.6),
      fire: light.fire * ease((clock - 0.3) / 1.4) * (0.94 + 0.06 * sin(t * 2.1)),
      white: 0,
      wet: 1,
      jolt: 0,
      dead: 0,
      fall: 0,
      sink: 0,
      level1: 0,
      dots: canvas.height / eye.high,
      aspect: s.W / s.H,
      wind: [3.2, 0, -1],
    };
    joints.send();
    parts.sparks.clear();
    parts.plume.march(v);
    const f = parts.film;
    kit.onto(f ? (f.raw ?? f.main) : null);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);
    kit.use(parts.matter, { ...v, form: STONES });
    shapes.name.draw();
    kit.use(parts.matter, { ...v, form: LAND });
    shapes.land.draw();
    parts.lava.draw({ ...v, onFace: 1 }, [flows.sheet]);
    parts.lava.draw({ ...v, onFace: 0 }, [flows.stream, flows.vent]);
    parts.plume.sky(v);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.depthMask(false);
    parts.sparks.draw(v);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    if (f) {
      f.develop();
      f.show({ much: 0.05, time: t, lens: { near: eye.near, far: eye.far, focus: 60, open: 0.0005 } });
    }
  }
  void during;
  void THING;
  await drive(gl, canvas, plan);
  void drawnAll;
}
