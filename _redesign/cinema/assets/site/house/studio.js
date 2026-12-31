/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Behind the cloth, looking back at it. The boards of the city from their wrong side, the moon on its string, two big lamps, and
// in the middle a little stage on ropes where the studio's apps are played. The hole that the engine made is where the light comes in.
import { shapes } from './mesh.js';
import { CITY, NEAR, SKY } from './layers.js';
import { board } from './board.js';
import { toys } from './toys.js';
import { BLACK, BOARDING, BRASS, CANVAS, DARKWOOD, GOLD, STEEL } from './stuff.js';
import { chain, clamp, luck, move, scale, smooth, turn } from './sums.js';

const LATH = { c: [0.86, 0.62, 0.36], gloss: 0.2 },
  ROPE = { c: [0.82, 0.68, 0.46], gloss: 0.1, soft: 0.4 };

export function studio(w, house) {
  const { S, s, fine, crew } = w,
    { r } = house,
    upright = s.phone;
  const own = { toys: toys(w) };
  const parts = {};
  const eye1 = upright ? [1.1, 4.15, -12.1] : [2.4, 4.0, -13.2];
  own.build = function* () {
    const make = (draw, most) => {
      const b = shapes();
      draw(b);
      return most ? S.many(b, most) : S.still(b);
    };
    parts.props = make((b) => {
      const A = r.a;
      // the wall that the stage is cut out of, from behind: bricks, painted dark
      const brick = { c: [0.36, 0.13, 0.13], gloss: 0.12 },
        W0 = A + 0.5;
      for (const q of [-1, 1]) b.box(q * (W0 + 7), 7, -0.4, 14, 24, 0.3, brick, 0);
      b.box(0, r.top + 6.6, -0.4, W0 * 2 + 0.1, 12, 0.3, brick, 0);
      for (let j = 0; j < 26; j++)
        for (const q of [-1, 1])
          for (let i = 0; i < 5; i++) {
            const n = i + j * 5 + (q > 0 ? 200 : 0);
            if (luck(n) > 0.62) continue;
            b.box(q * (W0 + 0.4 + i * 0.62 + (j % 2) * 0.31), r.low + 0.2 + j * 0.34, -0.57, 0.56, 0.28, 0.06, { c: [0.5 + 0.2 * luck(n + 1), 0.2, 0.16], gloss: 0.15 }, 0.01); // prettier-ignore
          }
      // the frame that the cloth is laced to
      for (const q of [-1, 1]) {
        b.box(q * (A + 0.3), (r.low + r.top) / 2, -0.12, 0.16, r.top - r.low + 0.8, 0.14, LATH, 0.02);
        for (let i = 0; i < 16; i++)
          b.rod(
            [q * (A + 0.08), r.low + 0.3 + i * 0.58, -0.05],
            [q * (A + 0.3), r.low + 0.58 + i * 0.58, -0.1],
            0.016,
            ROPE,
            { seg: 4, caps: false },
          );
      }
      b.box(0, r.top + 0.34, -0.12, A * 2 + 0.8, 0.16, 0.14, LATH, 0.02);
      // the sides of the stage: a wall, and scenery that leans there and waits for its film
      const far = A * 0.5 + 9;
      for (const q of [-1, 1]) {
        b.box(q * far, 8, -8, 0.3, 26, 20, { c: [0.3, 0.1, 0.12], gloss: 0.1 }, 0);
        [
          [-2.6, SKY, 5.4, 7.4, [0, 0, 1, 1]],
          [-7.4, NEAR, 5.6, 6.6, [0, 0, 1, 1]],
          [-11.8, CITY, 4.8, 5.6, [0, 0, 1, 1]],
          [-5.2, SKY, 3.6, 9.2, [0.2, 0, 0.6, 1]],
        ].forEach(([z, tile, w1, h1, part], i) => {
          // prettier-ignore
          const x = q * (far - 0.5 - 0.25 * i);
          b.at(chain(move(x, r.low, z), turn('y', q * -1.57), turn('x', -0.09)), () => {
            b.box(0, h1 / 2, -0.06, w1 + 0.1, h1 + 0.1, 0.05, LATH, 0.01);
            b.card([[-w1 / 2, 0, 0], [w1 / 2, 0, 0], [w1 / 2, h1, 0], [-w1 / 2, h1, 0]], { c: [0.9, 0.9, 0.9], tile, cut: 1, gloss: 0.12 }, part); // prettier-ignore
          });
        });
        b.at(chain(move(q * (far - 1.6), r.low, -9.6), turn('y', q * -1.2), turn('x', -0.2)), () => {
          for (const e of [-0.3, 0.3]) b.rod([e, 0, 0], [e, 6, 0], 0.05, LATH, { seg: 5 });
          for (let i = 0; i < 12; i++)
            b.rod([-0.3, 0.4 + i * 0.46, 0], [0.3, 0.4 + i * 0.46, 0], 0.035, LATH, { seg: 5 });
        });
      }
      for (const q of [-1, 1]) {
        // the lamps, taller than anybody
        const [x, y, z] = [q * A * 0.78, 6.6, -3.4];
        b.rod([x, r.low, z], [x, y, z], 0.05, STEEL, { seg: 8 });
        for (let i = 0; i < 3; i++) b.rod([x, r.low + 1.1, z], [x + Math.cos(i * 2.1 + 0.5) * 0.75, r.low, z + Math.sin(i * 2.1 + 0.5) * 0.75], 0.035, STEEL, { seg: 6 }); // prettier-ignore
        b.at(chain(move(x, y, z), turn('y', q * -0.42), turn('x', -Math.PI / 2 - 0.22)), () => {
          b.lathe([[0, -0.6], [0.4, -0.56], [0.52, -0.3], [0.54, 0.3], [0.6, 0.36], [0.6, 0.44], [0.53, 0.44], [0.5, 0.3]], fine ? 26 : 16, { ...BLACK, c: [0.12, 0.13, 0.16], gloss: 0.6 }); // prettier-ignore
          b.lathe([[0.51, 0.3], [0.4, 0.4], [0.2, 0.46], [0, 0.48]], fine ? 26 : 16, { c: [1, 0.86, 0.56], glow: 0.95, gloss: 0.8 }); // prettier-ignore
        });
        for (const e of [-1, 1]) b.at(chain(move(x, y, z - 0.42), turn('y', q * -0.42), move(e * 0.62, 0, 0), turn('y', e * 0.5)), () => b.box(0, 0, 0, 0.36, 0.9, 0.02, { ...BLACK, c: [0.14, 0.14, 0.17] }, 0.0)); // prettier-ignore
      }
      // pipes high up with ropes and bags of sand
      for (const [z, y] of [
        [-2.2, 10.6],
        [-5.4, 11.2],
        [-8.6, 10.8],
      ]) {
        // prettier-ignore
        b.rod([-A - 4, y, z], [A + 4, y, z], 0.05, STEEL, { seg: 6 });
        for (let i = 0; i < 6; i++) {
          const x = (luck(i * 3 + z) - 0.5) * 2 * (A + 1.5),
            low = y - 2.2 - 3.6 * luck(i + z * 2);
          if (Math.abs(x) < A * 0.45) continue;
          b.rod([x, y, z], [x, low, z], 0.018, ROPE, { seg: 4, caps: false });
          b.ball(x, low - 0.22, z, 0.17, { c: [0.66, 0.5, 0.34], soft: 0.6 }, { ry: 0.28, seg: 9, rows: 7 });
          b.ball(x, low, z, 0.06, ROPE, { seg: 6, rows: 5 });
        }
      }
      // a stove with a kettle: all the steam that the engine ever had
      b.at([-0.5, r.low + 0.35, -7.6], () => {
        b.lathe(
          [
            [0.3, 0],
            [0.3, 0.42],
            [0.34, 0.46],
            [0.34, 0.5],
            [0, 0.5],
          ],
          16,
          { ...BLACK, c: [0.2, 0.18, 0.2] },
        );
        b.lathe(
          [
            [0.2, 0.5],
            [0.24, 0.6],
            [0.2, 0.76],
            [0.09, 0.84],
            [0.05, 0.9],
            [0, 0.92],
          ],
          16,
          BRASS,
        );
        b.tube(
          [
            [0.2, 0.62, 0],
            [0.34, 0.7, 0],
            [0.4, 0.86, 0],
          ],
          0.035,
          BRASS,
          { seg: 6 },
        );
        b.box(0, 0.2, -0.3, 0.26, 0.16, 0.03, { c: [1, 0.4, 0.1], glow: 0.9 }, 0);
      });
    });
    yield;
    parts.rope = make((b) => b.rod([0, 0, 0], [0, 1, 0], 0.018, ROPE, { seg: 5, caps: false }), 8);
    parts.deck = make((b) => {
      b.box(0, -0.06, 0, 1, 0.09, 1.0, { ...BOARDING, c: [0.86, 0.6, 0.36] }, 0.01);
      for (const q of [-0.46, 0.46]) b.box(q, -0.15, 0, 0.03, 0.1, 1.04, LATH, 0.005);
      b.box(0, -0.06, 0.51, 1.0, 0.12, 0.02, GOLD, 0.0);
    }, 1);
    // a wooden camera on three legs, with a crank
    parts.camera = make((b) => {
      b.box(0, 0.86, 0, 0.26, 0.34, 0.4, { ...DARKWOOD, c: [0.62, 0.32, 0.16] }, 0.02);
      for (const q of [-1, 1]) for (const e of [-1, 1]) b.box(q * 0.132, 0.86, e * 0.17, 0.012, 0.35, 0.05, BRASS, 0); // prettier-ignore
      b.at(chain(move(0, 0.86, 0.2), turn('x', Math.PI / 2)), () => b.lathe([[0.09, 0], [0.09, 0.06], [0.07, 0.08], [0.07, 0.14], [0.055, 0.14], [0.05, 0.1], [0, 0.11]], 14, BRASS)); // prettier-ignore
      b.at(chain(move(0, 1.17, 0), turn('z', Math.PI / 2)), () => { for (const q of [-0.16, 0.16]) b.at([0, 0, q], () => b.lathe([[0, -0.05], [0.15, -0.05], [0.16, 0], [0.15, 0.05], [0, 0.05]], 18, { ...BLACK, c: [0.16, 0.14, 0.17] })); }); // prettier-ignore
      for (let i = 0; i < 3; i++) b.rod([0, 0.7, 0], [Math.cos(i * 2.1 + 0.52) * 0.34, 0, Math.sin(i * 2.1 + 0.52) * 0.34], 0.02, LATH, { seg: 5 }); // prettier-ignore
    }, 1);
    yield;
  };
  const back = board(S, (b, W, H, px) => {
    // the back of a flat: canvas between laths, and its ropes
    const e = 12 / px;
    b.box(0, 0, -0.012, W, H, 0.01, { ...CANVAS, c: [1, 0.9, 0.7], us: 2, vs: 2 }, 0);
    for (const q of [-1, 1]) {
      b.box(q * (W / 2 - e * 0.4), 0, 0, e, H + e, 0.02, LATH, 0.003);
      b.box(0, q * (H / 2 - e * 0.1), 0.002, W, e, 0.02, LATH, 0.003);
      b.rod([q * W * 0.36, H / 2, 0], [q * W * 0.36, H / 2 + 3, 0], 3.2 / px, ROPE, { seg: 5, caps: false });
    }
  });

  let time = 0,
    clap = 0;
  own.tick = (dt, v) => {
    time += dt;
    const stop = s.stops[1];
    own.toys.tick(dt, clamp((s.y - stop.from + s.H * 0.5) / (stop.high + s.H * 0.4)), s.speed, (e) => {
      if (e.what === 'pop' || e.what === 'fling') clap = 1;
    });
    clap *= Math.exp(-dt * 2.2);
    own.v = v;
    if (Math.floor(time * 3) !== Math.floor((time - dt) * 3) && Math.abs(v) < 0.6)
      house.steam.blow([-0.08, r.low + 1.25, -7.6], [0.25, 0.5, 0], {
        size: 0.12,
        grow: 0.42,
        life: 2.4,
        thick: 0.5,
      });
  };
  own.view = (v) => {
    const { W, H } = s,
      f = upright ? Math.min(W * 1.95, H * 0.95) : Math.min(W * 0.72, H * 1.15);
    const t = time * 0.35;
    return {
      at: [
        eye1[0] + 0.12 * Math.sin(t) - 0.5 * v,
        eye1[1] + 0.06 * Math.sin(t * 1.7) + 1.4 * smooth(v),
        eye1[2] - 1.2 * smooth(v),
      ],
      to: [-0.2 + 0.4 * v, 4.9 + 2.2 * smooth(v), 0],
      f,
      lift: H * (upright ? 0.2 : 0.0),
      aside: w.aside(1),
      roll: 0,
    };
  };
  own.draw = (cam) => {
    const [x, y, W, H] = w.play(1);
    S.draw(parts.props);
    if (y > s.H || y + H < -s.H * 0.5) return;
    // the little stage: as large as the room that the page leaves for it
    const deep = 5.2,
      k = deep / cam.f,
      w1 = Math.min(W * (upright ? 0.96 : 0.86), H * 1.05),
      h1 = H * 0.72;
    // on a wide window the poles of the town would stand before it. So it is as large as ever, but nearer and smaller
    const nearer = upright ? 1 : 0.34,
      p = cam.put(x + W / 2, y + H * 0.9, deep * nearer),
      { x: X, y: Y, z: Z } = cam,
      at = chain([X[0], Y[0], Z[0], p[0], X[1], Y[1], Z[1], p[1], X[2], Y[2], Z[2], p[2]], scale(nearer));
    for (const it of Object.values(parts)) if (it.many) it.n = 0;
    parts.deck.add(chain(at, scale(w1 * k * 1.12, 1, 0.9)));
    for (const q of [-1, 1]) for (const e of [-0.4, 0.4]) parts.rope.add(chain(at, move(q * w1 * k * 0.55, 0, e), scale(1, 9, 1))); // prettier-ignore
    own.toys.fit(w1 * k * 0.98, h1 * k);
    own.toys.draw(at);
    // Botch films it, and Fetch claps
    const size = (upright ? 0.86 : 1.05) * (H * k) * 0.36,
      left = w1 * k * 0.5;
    const low = chain(at, move(-left * 0.86, 0, 0.42));
    parts.camera.add(chain(low, turn('y', 1.9), scale(size * 0.8)));
    const crank = time * 6;
    crew.botch({ matrix: chain(low, move(-size * 0.02, 0, 0.26), turn('y', 0.7), scale(size)), arms: [[-0.02, -0.05 + 0.05 * Math.sin(crank), 0.2 + 0.05 * Math.cos(crank)], [0.1, -0.2, 0.12]], look: [0.35 + 0.3 * Math.sin(time * 0.6), 0.1], blink: own.blink(time) }); // prettier-ignore
    crew.fetch({ matrix: chain(at, move(left * 0.9, 0, 0.5), turn('y', -0.55), scale(size * 0.98)), sit: 1 - clap, up: 0.1 * clap, look: [-0.25 + 0.25 * Math.sin(time * 0.8), 0.15 * clap, 0.1], wag: Math.sin(time * 9) * 0.5, flap: 0.4 * clap, blink: own.blink(time + 1.7) }); // prettier-ignore
    for (const it of [parts.deck, parts.rope, parts.camera]) S.draw(it);
  };
  own.blink = (t) => (t % 3.7 < 0.13 ? 1 : 0);
  own.board = (cam, box) =>
    back.put(cam, box, 1.5, cam.f, {
      above: [0.92, 0.84, 0.7],
      below: [0.84, 0.74, 0.6],
      haze: [0, 0, 0, 0],
      throwA: [0, 0, 0, 0],
    });
  own.change = () => own.toys.change();
  own.tap = (px, py, cam) => {
    const [x, y, W, H] = w.play(1),
      w1 = Math.min(W * (upright ? 0.96 : 0.86), H * 1.05);
    clap = 1;
    w.noise('clack');
    own.toys.tap((px - (x + W / 2 - w1 / 2)) / w1, (py - y - H * 0.18) / (H * 0.72));
    return cam;
  };
  return own;
}
