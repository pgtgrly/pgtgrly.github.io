/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The two in the basket. The basket itself is what the words are written on (panel.js), so they stand behind its rim wherever
// that is in the window, and go up with it when you leave. By day they watch the herd, at night Botch has the lamp.
import { FIELD, BURNS } from './cards.js';
import { sin, atan2, max, min, hypot, ease } from './paintbox.js';
import { soft, turnTo } from './yard.js';

export function balloon({ st, yard, shape, noise }) {
  const { bones, solids, cards } = st,
    turns = new Float32Array(48),
    one = [[-1, 0, 0, 0]],
    none = new Float32Array(3),
    meshes = {},
    ropes = [yard.row(), yard.row()],
    lampRow = yard.row();
  shape('rope', 0.05).then((m) => (meshes.rope = m));
  shape('searchlight', 3.4).then((m) => (meshes.lamp = m));
  const crew = [
    { name: 'botch', row: yard.row(), at: 0.8, yaw: Math.PI, see: [0, 0], turn: 2.6, up: 0.16 },
    { name: 'fetch', row: yard.row(), at: 0.17, yaw: Math.PI, see: [0, 0], turn: 1.1, up: 0.1 },
  ];
  let time = 0,
    seen = null,
    since = 99,
    fire = 0,
    next2 = 3.2;
  const me = {
    get fire() {
      return fire;
    },
    // they look where the finger was, and Fetch says so
    look(at) {
      seen = at;
      since = 0;
    },
    burn() {
      next2 = 0;
    },
    step(dt, { night = false, end = 0 } = {}) {
      time += dt;
      since += dt;
      // the burner: a few seconds of roar, and quiet again
      next2 -= dt;
      if (next2 < 0) {
        next2 = 7 + 5 * Math.abs(sin(time));
        me.lit = time;
        noise('burner');
      }
      const f = time - (me.lit ?? -9);
      fire = f < 1.9 ? ease(f / 0.16) * (1 - ease((f - 1.1) / 0.8)) * (0.86 + 0.14 * sin(time * 47)) : 0;
      for (const c of crew) {
        const botch = c.name === 'botch';
        // now and then one of them turns round to you
        const k = (time + (botch ? 0 : 5.5)) % 11,
          you = since > 3 && (night ? (botch ? end > 4.4 && (end - 4.4) % 14 < 8 : end > 3.8 && (end - 3.8) % 17 < 12) : k > c.turn && k < c.turn + 3.1); // prettier-ignore
        c.you = soft(c.you ?? 0, you ? 1 : 0, dt, 4.5);
        c.flap = soft(c.flap ?? 0, since < 1.4 && !botch ? 1 : 0, dt, 8);
        c.busy = soft(c.busy ?? 0, botch && (fire > 0.2 || (night && end > 0.1 && end < 1.1)) ? 1 : 0, dt, 9);
      }
    },
    // `rim`: { x, y, w } in the window, in px. `up`: how far it has risen from the grass. `in`: s since the page was opened `lamp` is where the searchlight looks, by night
    draw(eye, rim, kinds, { W, lamp = null, wide = false, room = 190, up = 1, in: into = 9 } = {}) {
      if (rim.y < -190 || rim.y > innerHeight + 260) return;
      const focal = W / 2 / eye.across,
        size = max(84, min(190, rim.w * 0.34, room)),
        far = focal / size,
        ahead = atan2(eye.front[0], eye.front[2]);
      const spot = (x, y, d) => {
        const r = eye.ray(x, y);
        return eye.at.map((v, i) => v + r[i] * d);
      };
      // the two jump in from the loader: they land, and spring up behind the rim
      const land = into < 0.6 ? null : 0.75 * Math.exp((0.6 - into) * 7) * Math.cos((into - 0.6) * 15);
      for (const c of crew) {
        const k = kinds[c.name];
        if (!k?.mesh || land === null) continue;
        const botch = c.name === 'botch',
          x = rim.x + rim.w * c.at,
          p = spot(x, rim.y + 6, far + 0.16),
          bob = 0.012 * sin(time * 1.6 + c.at * 9);
        const to = atan2(eye.at[0] - p[0], eye.at[2] - p[2]);
        const aim = seen && since < 3 ? atan2(seen[0] - p[0], seen[2] - p[2]) : ahead + (botch ? 0.12 : -0.2) + 0.3 * sin(time * 0.4 + c.at * 7); // prettier-ignore
        c.yaw = soft(
          c.yaw,
          c.yaw + turnTo(c.yaw, aim + turnTo(aim, to + (botch ? 0.25 : -0.25)) * c.you),
          1 / 30,
          6,
        );
        const down = c.you > 0.5 ? 0.42 : -0.42 - (since < 3 ? 0.1 : 0);
        c.see[1] = soft(c.see[1], down, 1 / 30, 5);
        c.see[0] = soft(c.see[0], 0.14 * sin(time * 0.9 + c.at * 5), 1 / 30, 4);
        const word = c.flap * Math.abs(sin(since * 8.6));
        k.pose(turns, {
          see: c.see,
          left: botch ? 0.5 : 0,
          right: 0.5,
          fore: botch ? 1.1 + 1.5 * c.busy : 0,
          wind: 0.35 + 0.5 * c.flap,
          wag: c.you > 0.3 || since < 3 ? 1 : 0.25,
          ear: since < 3 ? 1 : 0,
          wobble: 0.2 * sin(time * 3),
          time,
        });
        bones.set(c.row, k.bones, turns, {
          x: p[0],
          y: p[1] - 0.4 + bob + 0.1 * word - land,
          z: p[2],
          yaw: c.yaw,
        });
        const blink = floor(time * 7 + (botch ? 0 : 11)) % 29 === 0;
        solids.put(k.mesh, c.row, { glow: blink ? 0.02 : 0.9, shades: false, tint: [0, 1, 2].map((i) => 1 + fire * [0.3, 0.04, -0.12][i] + (lamp ? lamp.power * [1.5, 1.2, 0.8][i] : -0.3)) }); // prettier-ignore
      }
      for (const [i, row] of ropes.entries()) {
        // where the basket is narrower than the window they would stand in the middle of the name
        if (rim.w < W * 0.86 && !(wide && lamp)) break;
        const p = spot(rim.x + rim.w * (i ? 0.965 : 0.035), rim.y + 8, far * 0.97),
          a = i ? -0.13 : 0.13;
        bones.set(row, one, none, { x: p[0], y: p[1] - 9 * (1 - up), z: p[2], yaw: ahead, roll: a, size: 1 });
        solids.put(meshes.rope, row, {
          shades: false,
          tint: [1 + fire * 1.7, 1 + fire * 0.8, 1 + fire * 0.2],
        });
      }
      if (lamp && meshes.lamp) {
        const p = spot(rim.x + rim.w * (wide ? 0.5 : 0.53), rim.y - 26, far),
          [x, y, z] = lamp.to,
          n = hypot(x, z);
        bones.set(lampRow, one, none, { x: p[0], y: p[1], z: p[2], yaw: atan2(x, z), lean: atan2(-y, n), size: 0.8 }); // prettier-ignore
        solids.put(meshes.lamp, lampRow, { shades: false, glow: lamp.power * 2, tint: [1.6, 1.4, 1.2] });
        if (lamp.power > 0.02) {
          const q = [0, 1, 2].map((i) => p[i] + lamp.to[i] * 0.3),
            s = 1.5;
          cards.put(FIELD.glow, BURNS, q[0], q[1], q[2], s, s, [1, 0.8, 0.5, 0.5 * lamp.power]);
        }
        // the light begins in front of the glass, so it leaves the two of them alone
        return [0, 1, 2].map((i) => p[i] + lamp.to[i] * 1.2);
      }
    },
  };
  return me;
}
const { floor } = Math;
