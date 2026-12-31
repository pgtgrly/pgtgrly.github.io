/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One picture: first what stands in the way of the light, as the light sees it, then everything with a body, the ground, the
// water with all of it upside down, the sky where nothing is, and last the flat things from the far ones to the near ones.
import { sceneRatio } from './surface.js';
import { glass as glassOn } from './glass.js';
import { rows } from './rig.js';
import { solids as solidsOn } from './solid.js';
import { heaven as heavenOn } from './heaven.js';
import { ground as groundOn } from './land.js';
import { water as waterOn } from './water.js';
import { cards as cardsOn } from './cards.js';
import { WATER } from './land.js';
import { max, sin, cos, hypot } from './paintbox.js';

const { tan } = Math;
const DEEP = [0.012, 0.016, 0.03, 0];
const unit = (a) => {
  const l = hypot(...a) || 1;
  return a.map((v) => v / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const row = (a, k, at, plus) => [a[0] * k, a[1] * k, a[2] * k, plus - dot(a, at) * k];

export async function stage(gl, level) {
  const full = level === 'full',
    glass = glassOn(gl);
  const bones = rows(gl, full ? 560 : 400),
    solids = solidsOn(glass, bones.texture),
    heaven = heavenOn(glass),
    ground = groundOn(glass, level),
    water = waterOn(glass),
    cards = cardsOn(glass, full ? 3200 : 1500);
  const dark = full ? glass.depths(2048, 768) : glass.depths(768, 384);
  await new Promise((go) => setTimeout(go));
  await glass.ready();
  gl.enable(gl.CULL_FACE);
  gl.depthFunc(gl.LEQUAL);

  return {
    gl,
    glass,
    bones,
    solids,
    cards,
    ground,
    level,
    rows: 0, // of bones that are spoken for
    get scene() {
      return glass.scene;
    },
    // `now` has the light of the hour (hours.js), `eye` where it is seen from (stage/flight.js)
    light(now, eye, { t, radius, turn = 0, reach, lamp = null, torch = null, W, H, moon, plain = null }) {
      const n = glass.scene,
        high = now.sun[0] * radius,
        put = (name, a, w) => (n[name] = [a[0], a[1], a[2], w ?? a[3] ?? 0]);
      const way = (up) => [sin(turn) * cos(up), sin(up), -cos(turn) * cos(up)],
        // where it is seen is lower than where its light comes from, as long as the shadows are to be read
        sun = way(max(0.028, high, now.cast));
      eye.rows.forEach((r, i) => put(`cam${i}`, r));
      put('eye', eye.at, t);
      put('sun', sun, now.sun[1]);
      put('orb', way(high), radius);
      put('sunlight', now.glow, 0);
      put('above', now.above, now.night);
      put('beyond', now.beyond, now.feet);
      put('air0', now.air0, now.thick);
      put('air1', now.air1, now.rays);
      put('sky0', now.sky0, now.lift);
      put('sky1', now.sky1);
      put('sky2', now.sky2);
      put('moon', unit(moon), now.moon);
      n.plain = [...(plain ?? [0, 0, 0]), lamp?.weak ?? 0.004];
      n.size = [W, H, 2.2 / H, full ? 14 : 5];
      if (lamp?.power > 0) {
        const to = unit(lamp.to),
          right = unit(cross(to, [0, 1, 0])),
          up = cross(right, to),
          a = 1 / tan(lamp.wide / 2),
          b = 1 / tan(lamp.high / 2),
          near = 0.4,
          far = lamp.far ?? 70;
        const w = row(to, 1, lamp.at, 0);
        const half = (r) => r.map((v, i) => v * 0.5 + w[i] * 0.5);
        const z = row(to, (far + near) / (far - near), lamp.at, (-2 * far * near) / (far - near));
        n.dark0 = half(row(right, a, lamp.at, 0));
        n.dark1 = half(row(up, b, lamp.at, 0));
        n.dark2 = half(z);
        n.dark3 = w;
        put('lampAt', lamp.at, lamp.power);
        put('lampTo', to, cos(lamp.wide / 2));
        put('lampInk', lamp.ink, lamp.air ?? 0.01);
      } else {
        // the sun's own view: from side to side, and up. By night the moon has it
        const from = now.sun[1] > 0.01 ? sun : unit(moon),
          right = unit(cross([0, 1, 0], from)),
          up = cross(from, right),
          c = reach.at;
        n.dark0 = row(right, 0.5 / reach.wide, c, 0.5);
        n.dark1 = row(up, 0.5 / reach.high, c, 0.5);
        n.dark2 = row(from, -0.5 / 80, c, 0.5);
        n.dark3 = [0, 0, 0, 1];
        n.lampAt = [0, 0, 0, 0];
      }
      n.torch = torch ? [...unit(torch.to), torch.power] : [0, 0, 0, 0];
    },
    draw(eye, { shadows = true, wet = false, flash = 0, onto = null } = {}) {
      const { canvas } = gl;
      glass.send();
      bones.send();
      solids.send();
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, dark.f);
      gl.viewport(0, 0, dark.w, dark.h);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      if (shadows) {
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1.5, 3);
        solids.shadows();
        gl.disable(gl.POLYGON_OFFSET_FILL);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, onto);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.stencilMask(255);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      solids.draw(dark.t);
      ground.draw(dark.t, glass.scene.plain[2] > 0);
      if (wet) {
        const n = glass.scene,
          own = [0, 1, 2].map((i) => DEEP[i] + n.above[i] * 0.05 + n.sky2[i] * 0.12);
        water.draw(dark.t, [...own, 0.04], () => solids.mirror(dark.t, WATER, [...own, 0.3]));
      }
      heaven.draw(dark.t, eye, flash);
      cards.draw(dark.t, eye);
    },
    size(W, H, dots) {
      const { canvas } = gl,
        sharp = sceneRatio(W, H, devicePixelRatio || 1, 1, dots, 4096);
      Object.assign(canvas, { width: Math.round(W * sharp), height: Math.round(H * sharp) });
      return sharp;
    },
    putAway() {
      glass.putAway();
    },
  };
}
