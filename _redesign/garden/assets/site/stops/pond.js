/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Summer, at noon. Botch has his feet in the water. Fetch and the heron both want the gold fish, and Fetch jumps.
import { mix } from '../kit/shape.js';
import { mesh, paint } from '../kit/geo.js';
import { TOP } from '../pond/boards.js';
import { pad } from '../pond/plants.js';
import { leap, shake } from '../crew/moves.js';
import { until, wait } from '../crew/walker.js';

const UNDER = -0.5; // how low he swims

// round the pool once, and back to where he came from. The gold fish swims behind him to see what that was
function* swim(fetch, pond, w) {
  const { mid, k } = pond.bank,
    low = UNDER * fetch.size,
    [hx, hz] = pond.where.shore,
    a = Math.atan2(fetch.x - mid[0], fetch.z - mid[1]),
    way = [0.9, 1.9, 2.9, 3.9].map((e) => [
      mid[0] + Math.sin(a + e) * 0.95 * k,
      mid[1] + Math.cos(a + e) * 0.62 * k,
    ]);
  let rings = 0;
  way.push([mix(mid[0], hx, 0.62), mix(mid[1], hz, 0.62)]);
  for (const [x, z] of way)
    for (let t = 0; t < 2.2 && Math.hypot(x - fetch.x, z - fetch.z) > 0.2;) {
      const dt = yield;
      t += dt;
      fetch.turn(fetch.towards(x, z), dt, 5);
      fetch.x += Math.sin(fetch.face) * 1.7 * dt;
      fetch.z += Math.cos(fetch.face) * 1.7 * dt;
      fetch.up = low + Math.sin(w.t * 5) * 0.03;
      fetch.pose('swim');
      if ((rings += dt) < 0.32) continue;
      rings = 0;
      pond.ring(fetch.x, fetch.z, 0.03);
      pond.shoal.near = { x: fetch.x, z: fetch.z, t: w.t };
      w.sound.play('plop', { gain: 0.35, pitch: 0.8, pan: fetch.x / w.span });
    }
}
// the lily leaf he came up with goes flying when he shakes himself
function* lose(hat) {
  for (let t = 0; t < 0.8;) {
    t += yield;
    hat.position.set(t * 1.4, 0.62 + 3.4 * t - 5 * t * t, -t);
    hat.rotation.z = -t * 5;
  }
  hat.visible = false;
}

export const pond = {
  *botch() {
    const { botch, fetch, tool, w } = this,
      { boards, shoal } = w.pond,
      p = boards.planks[w.tall ? 1 : 2];
    tool.gone = true;
    botch.up = TOP - 0.37 * botch.size;
    botch.place(p.x - p.uz * 0.26, p.z + p.ux * 0.26, 0).pose('perch', true);
    for (;;) {
      const dt = yield,
        wet = fetch.puppet.now === 'leap' || fetch.puppet.now === 'shake';
      botch.turn(0, dt, 5);
      if (this.greeted > 0) continue;
      botch.pose('perch').feel(wet ? 'shut' : fetch.puppet.now === 'swim' ? 'happy' : null);
      botch.look(wet || fetch.up != null ? fetch : Math.sin(w.t * 0.4) > 0 ? shoal.gold : null);
    }
  },
  *fetch() {
    const { fetch, w } = this,
      { pond: at } = w,
      [x, z] = at.where.shore,
      face = Math.atan2(at.bank.mid[0] - x, at.bank.mid[1] - z),
      head = fetch.puppet.joints.head,
      hat = (this.hat ??= mesh(paint(pad(), '#4f8a2c', 0.5), this.S.plain));
    hat.scale.setScalar(0.42);
    head.add(hat);
    hat.visible = false;
    if (!fetch.within(0.4)) fetch.place(x, z, face);
    else yield* fetch.go(x, z, { pace: 4, pose: 'trot', room: null });
    for (let i = 0; ; i++) {
      yield* fetch.turnTo(face, 0.5);
      fetch.pose('sit').feel(null).look(at.shoal.gold);
      yield* until(() => this.called, i ? 12 : 3.2);
      this.called = false;
      // down on his front paws, his tail in the air, and then he can't help it
      fetch.pose('bow');
      yield* wait(0.9);
      const [a, b] = at.open();
      fetch.face = fetch.towards(a, b);
      w.sound.play('bark', { pan: fetch.x / w.span, gain: 0.7 });
      yield* leap(fetch, a, b, UNDER * fetch.size, 1.1);
      at.plunge(a, b);
      hat.position.set(0, 0.62, 0);
      hat.rotation.set(0.08, 0.6, 0.1);
      hat.visible = true;
      yield* swim(fetch, at, w);
      yield* leap(fetch, x, z, 0.02, 0.5);
      fetch.up = null;
      fetch.look(null).pose('stand');
      yield* wait(0.35);
      this.scripts.push(lose(hat));
      yield* shake(fetch, w, (...drop) => at.drop(...drop, 0.55, 0.016 + w.random() * 0.022));
      fetch.pose('sit').feel('happy');
      yield* wait(2.4);
    }
  },
};
