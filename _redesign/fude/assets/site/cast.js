/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who lives here: Botch and Fetch, who are at every stop before you are, and a few people under straw hats who come out once their part of the valley is awake.
import { SWELL, pigment } from './brush.js';
import { clamp, dice, mix, smooth } from './chance.js';
import { botch, fetch, villager } from './crew.js';

const BLINK = (t, seed) => (t * 0.31 + seed) % 1 < 0.035;
const SPLASH = pigment('#2f6592');
const arms = (left, right) => [left, right];
const HANG = [-0.24, 0.3, -0.23, 0.18];

export class Cast {
  constructor(world, wake) {
    Object.assign(this, { world, wake, joy: 0, wave: 0, gaze: [0, 0], hop: 0 });
    const { plan, inn, yard, ground } = world;
    const roll = dice(41);
    // the places where the two of them are. at: [Botch, Fetch]
    const { botch: b, fetch: f } = plan.crew;
    const on = ([x, z]) => {
      const rock = world.stones.find((s) => Math.hypot(s.x - x, s.z - z) < s.w * 1.1);
      return rock ? [x, rock.y + rock.h * 0.93, z] : ground(x, z);
    };
    const [gx, gz] = plan.gate;
    this.places = [
      { u: 0, at: [on(b), on(f)], size: [b[2], f[2]] },
      {
        u: 1,
        at: inn.sides.map((p) => ground(p[0], p[2])),
        size: (world.wide ? [4.3, 3.8] : [6.4, 5.8]).map((v) => v * (inn.small ?? 1)),
      },
      {
        u: 2,
        at: [ground(gx - 1.6, gz + 0.9), ground(gx - (world.wide ? 4.2 : 5.4), gz + 1.4)],
        size: world.wide ? [3.1, 2.8] : [4.4, 4],
      },
      { u: 4, at: yard.spots(), size: world.wide ? [3.9, 3.7] : [3.5, 3.4] },
      { u: 5, at: this.ledge(plan.ledge), size: world.wide ? [4.6, 4.2] : [3.8, 3.5] },
    ];
    for (const [i, p] of this.places.entries()) wake.watch('crew' + i, p.at[0][0], p.at[0][2]);
    // the others: where they walk, and which part of the map has to be awake first
    this.walkers = plan.paths.flatMap((path, i) =>
      i === 1
        ? []
        : [0, 1, 2].map((n) => ({
            path,
            off: n / 3 + roll.in(0, 0.12),
            speed: roll.in(0.008, 0.013) * (n % 2 ? -1 : 1),
            pole: n === 1,
            seed: roll(),
            size: roll.in(2, 2.5),
            coat: roll.pick(['#3f6478', '#8a4a3a', '#5b7a4a', '#6b5a86']),
          })),
    );
    this.walkers.forEach((w, i) => {
      const [x, z] = w.path[w.path.length >> 1];
      wake.watch('walk' + i, x, z);
    });
    // and in the rice, bent over it
    this.farmers = (
      world.wide
        ? [
            [-24, -13],
            [-14.5, -12.6],
            [3.6, -13.4],
            [-20, 13.6],
            [2.2, 12],
          ]
        : [
            [-8, 10],
            [4.4, -13],
          ]
    ).map(([x, z], i) => {
      wake.watch('rice' + i, x, z);
      return { at: ground(x, z), seed: 0.2 + i * 0.17, flip: i % 2 ? 1 : -1 };
    });
  }
  ledge([x, z, w, h]) {
    const y = this.world.land.base(x, z) + h * 0.97;
    return [
      [x + w * 0.3, y, z + 1],
      [x - w * 0.28, y - 0.4, z + 1.5],
    ];
  }
  // where they hold the strings of their kites, at the end
  get hands() {
    const { at, size } = this.places.at(-1);
    const [b, f] = at;
    return [
      [b[0] + 0.33 * size[0], b[1] + 0.6 * size[0], b[2] + 1],
      [f[0] + 0.13 * size[1], f[1] + 0.58 * size[1], f[2] + 1.8],
    ];
  }
  // someone touched them, or something good happened
  cheer(k = 1) {
    this.joy = Math.max(this.joy, k);
  }
  look(x, y) {
    this.gaze = [clamp(x, -1, 1), clamp(y, -1, 1)];
  }
  tick(dt) {
    this.joy = Math.max(0, this.joy - dt / 2.2);
  }
  draw(pad, t, { u, wheel, talk, ferry }) {
    const { yard } = this.world;
    if (Math.abs(u - 3) < 0.62 && ferry.deck) this.afloat(pad, t, ferry);
    for (const [i, place] of this.places.entries()) {
      if (Math.abs(place.u - u) > 0.62) continue;
      const life = this.wake.life('crew' + i);
      const eyes = (seed) =>
        yard.soot > 0.55 && place.u === 4
          ? 'wide'
          : life < 0.3
            ? 'shut'
            : this.joy > 0.05
              ? 'glad'
              : BLINK(t, seed)
                ? 'shut'
                : 'open';
      const hop = Math.abs(Math.sin(t * 9)) * 0.16 * smooth(0, 0.6, this.joy);
      const [bAt, fAt] = place.at;
      const [bs, fs] = place.size;
      const breathe = Math.sin(t * 2.2) * 0.012 * life;
      const o = {
        at: bAt,
        size: bs,
        eyes: eyes(0.1),
        look: this.gaze,
        t,
        hop,
        stretch: breathe,
        tilt: 0.05 * Math.sin(t * 0.7) * life,
      };
      const d = {
        at: fAt,
        size: fs,
        eyes: eyes(0.6),
        look: this.gaze,
        hop: hop * 1.2,
        stretch: breathe,
        tail: life * (0.15 + 0.5 * this.joy) * Math.sin(t * (5 + 8 * this.joy)),
        tilt: 0.12 * Math.sin(t * 0.53) * life,
        ears: this.joy * 0.7,
      };
      if (place.u === 0) {
        const sip = smooth(0.9, 1, Math.sin(t * 0.5)) * life;
        botch(pad, {
          ...o,
          holds: 'mug',
          arms: arms(this.joy > 0.05 ? [-0.27, 0.42, -0.34 + 0.05 * Math.sin(t * 12), 0.62] : HANG, [
            0.24,
            0.29 + sip * 0.05,
            mix(0.31, 0.2, sip),
            mix(0.35, 0.5, sip),
          ]),
        });
        fetch(pad, { ...d, flip: this.world.plan.crew.fetch[3] });
      } else if (place.u === 1) {
        botch(pad, {
          ...o,
          holds: 'stick',
          tilt: 0.1 * Math.sin(t * 0.8),
          arms: arms(HANG, [0.26, 0.36 + 0.02 * Math.sin(t * 1.4), 0.33, 0.52 - talk * 0.16]),
        });
        fetch(pad, { ...d, flip: -1, tilt: 0.16 * Math.sin(t * 0.6), look: [0.5, 0.7] });
      } else if (place.u === 2) {
        botch(pad, {
          ...o,
          flip: 1,
          arms:
            wheel > 0.3
              ? arms([-0.28, 0.42, -0.3, 0.62], [0.28, 0.42, 0.3, 0.62])
              : arms(HANG, [0.27, 0.36, 0.38, 0.32 + 0.03 * Math.sin(t * 3)]),
          hop: Math.max(hop, wheel > 0.3 ? Math.abs(Math.sin(t * 5)) * 0.05 : 0),
        });
        fetch(pad, d);
      } else if (place.u === 4) {
        this.yard(pad, o, d, t, yard);
      } else {
        botch(pad, {
          ...o,
          awake: 1,
          eyes: BLINK(t, 0.1) ? 'shut' : 'glad',
          flip: 1,
          arms: arms(HANG, [0.27, 0.42, 0.33, 0.6 + 0.02 * Math.sin(t * 1.7)]),
        });
        fetch(pad, { ...d, awake: 1, flip: 1, eyes: BLINK(t, 0.6) ? 'shut' : 'glad' });
      }
    }
    if (u < 2.7 || u > 4.3) this.people(pad, t);
  }
  // in a boat of their own: he paddles, the dog looks out
  afloat(pad, t, { deck: [x, y, z], size }) {
    const eyes = (seed) => (this.joy > 0.05 ? 'glad' : BLINK(t, seed) ? 'shut' : 'open');
    const s = Math.sin(t * 1.8) * 0.05;
    botch(pad, {
      at: [x - size * 0.3, y, z - 0.05 * size],
      size: size * 0.92,
      eyes: eyes(0.1),
      look: this.gaze,
      t,
      holds: 'paddle',
      lean: s * 0.6,
      arms: arms([-0.2, 0.3, 0.1, 0.3], [0.25, 0.32 + s, 0.33, 0.24 + s]),
    });
    fetch(pad, {
      at: [x + size * 0.42, y, z + 0.05 * size],
      size: size * 0.8,
      eyes: eyes(0.6),
      look: [0.6, 0.2],
      tail: Math.sin(t * 6) * 0.25,
      ears: 0.12 + 0.1 * Math.sin(t * 1.7),
    });
  }
  yard(pad, o, d, t, yard) {
    const { fuse, blast, soot } = yard;
    const sooty = soot > 0.42 || (soot > 0.3 && Math.sin(t * 40) > 0) ? 1 : 0;
    const shake = soot > 0.3 && soot < 0.46 ? Math.sin(t * 38) * 0.16 : 0; // they shake it off
    const blown = blast > 0 && blast < 0.25 ? 1 - blast * 4 : 0;
    const holds = fuse > 0 && fuse < 0.35 ? 'match' : undefined;
    botch(pad, {
      ...o,
      sooty,
      holds,
      lean: 0.35 * blown + shake,
      hop: o.hop + blown * 0.3,
      arms:
        fuse > 0.35
          ? arms([-0.3, 0.52, -0.3, 0.66], [0.3, 0.52, 0.3, 0.66])
          : holds
            ? arms(HANG, [0.25, 0.32, 0.36, 0.34])
            : arms(HANG, [0.24, 0.3, 0.25, 0.18]),
      eyes: fuse > 0.35 ? 'shut' : o.eyes,
    });
    fetch(pad, {
      ...d,
      flip: -1,
      sooty,
      lean: -0.35 * blown - shake,
      hop: d.hop + blown * 0.35,
      eyes: fuse > 0.35 ? 'shut' : d.eyes,
      ears: fuse > 0 ? -0.35 : blown * 1.4 + d.ears,
    });
  }
  people(pad, t) {
    this.walkers.forEach((w, i) => {
      const life = this.wake.life('walk' + i);
      if (life < 0.35) return;
      const long = w.path.length - 1;
      const k = (((w.off + t * w.speed) % 1) + 1) % 1;
      const s = k * long;
      const n = Math.min(long - 1, s | 0);
      const [x, z] = [mix(w.path[n][0], w.path[n + 1][0], s - n), mix(w.path[n][1], w.path[n + 1][1], s - n)];
      const size = w.size * smooth(0.35, 0.7, life) * smooth(0, 0.04, k) * smooth(1, 0.96, k);
      if (size > 0.2)
        villager(pad, {
          at: this.world.ground(x, z),
          size,
          seed: 1 + i,
          step: t * 1.1 + w.seed,
          pole: w.pole,
          coat: w.coat,
          flip: Math.sign(w.speed),
        });
    });
    this.farmers.forEach((f, i) => {
      const life = smooth(0.4, 0.8, this.wake.life('rice' + i));
      if (life < 0.1) return;
      villager(pad, {
        at: f.at,
        size: 2 * life,
        seed: 9 + i,
        bow: f.flip * (0.75 + 0.3 * Math.sin(t * 1.2 + i * 2)),
        step: 0.04,
        flip: f.flip,
        coat: i % 2 ? '#8a4a3a' : '#3f6478',
      });
      if (Math.sin(t * 1.2 + i * 2) > 0.9)
        pad.put(
          [
            [f.at[0] + 0.6 * f.flip, f.at[1] + 0.2, f.at[2]],
            [f.at[0] + 1 * f.flip, f.at[1] + 0.7, f.at[2]],
            [f.at[0] + 1.3 * f.flip, f.at[1] + 0.3, f.at[2]],
          ],
          { w: 0.05, kind: SWELL, dye: SPLASH, short: true, seed: 0.5 },
        );
    });
  }
}
