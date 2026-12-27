/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where every part is at this moment: at home, pulled apart, blown apart, left over, or in the visitor's hand.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth as ease } from './kit/shape.js';
import { swing } from './finish.js';

const deg = Math.PI / 180,
  // where the bomb waits, from the middle of the letter disc
  BESIDE = { wide: [6.5, -2.9, 3.4], tall: [4.0, -5.3, 3.4] };
const v = new T.Vector3(),
  v2 = new T.Vector3(),
  q = new T.Quaternion(),
  q2 = new T.Quaternion(),
  euler = new T.Euler(),
  inverse = new T.Matrix4();

/** How far apart everything is after a bang, 0 to 1: out in a moment, and together again. since: seconds since the bang. */
const scattered = (since) => (since < 9 ? (1 - Math.exp(-since * 3.4)) * (1 - ease(2.7, 5.6, since)) : 0);

/** Each part leaves in its turn, the outside first, and in a bang each flies its own way. */
export function rehearse(parts, r) {
  for (const s of [1, -1]) {
    const L = parts.filter((p) => p.front === s > 0),
      far = Math.max(...L.map((p) => Math.abs(p.E)));
    for (const p of L) p.lag = 1 - Math.abs(p.E) / far;
  }
  for (const p of parts) {
    const a = r() * Math.PI * 2,
      b = r() * 2 - 1,
      k = Math.sqrt(1 - b * b),
      far = 28 + r() * 78;
    p.fly = [Math.cos(a) * k * far, Math.sin(a) * k * far, b * far * 0.8];
    p.tw = new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
    p.tv = 3 + r() * 12;
    p.slot = p.home.clone();
  }
}

/** w: everything there is. P: the pose of this moment. */
export function place(w, P) {
  const { stage, group, parts, clockwork } = w,
    since = w.bangs ? w.t - w.bang : 99,
    time = clockwork.time;
  group.quaternion.setFromEuler(
    euler.set(P.pitch * deg, (P.yaw + Math.sin(w.t * 0.35) * 0.9) * deg, P.roll * deg, 'ZXY'),
  );
  stage.aim(P, group.quaternion);
  w.out = scattered(since);
  group.updateMatrixWorld();
  inverse.copy(group.matrixWorld).invert();
  const disc = w.turntable.pivot,
    beside = BESIDE[stage.tall ? 'tall' : 'wide'];
  for (const p of parts) {
    const o = p.mesh,
      e = ease(0, 1, clamp((p.front ? P.f : P.b) * 1.45 - p.lag * 0.45)),
      down = p.hang ? P.o : 1;
    o.position.set(
      p.home.x + p.out[0] * e * down,
      p.home.y + p.out[1] * e * down + (p.strap || 0) * P.s * 110,
      p.home.z +
        p.E * e * P.e -
        (p.E < -37 ? P.g * 190 * e : 0) +
        (p.E > -14 && !p.strap ? P.q * 190 * e : 0) +
        (p.E > 14 ? P.d * 900 * e : 0),
    );
    if ((p.out[0] > 8 || p.kind === 'bomb') && !p.front) o.position.x += P.d * 160 * e;
    if (p.kind === 'bomb' && P.n > 0)
      o.position.lerp(
        v.set(disc.x + beside[0], disc.y + beside[1], disc.z + beside[2] + Math.sin(w.t * 0.9) * 0.12),
        P.n,
      );
    if (p.kind === 'fizz') o.visible = !w.turntable.turned;
    if (p.strap) o.visible = P.s < 0.97;
    if (p.orbit) {
      const a = p.orbit[1] + clockwork.turn('rotorball', time);
      o.position.x = Math.cos(a) * p.orbit[0];
      o.position.y = Math.sin(a) * p.orbit[0];
      o.rotation.set(0, 0, 0);
    } else o.rotation.set(0, 0, p.turn ? clockwork.turn(p.turn, time) : 0);
    if (p.about) {
      // a stone in the pallet fork goes with it
      const a = clockwork.turn('fork', time),
        x = p.home.x - p.about[0],
        y = p.home.y - p.about[1];
      o.position.x = p.about[0] + x * Math.cos(a) - y * Math.sin(a);
      o.position.y = p.about[1] + x * Math.sin(a) + y * Math.cos(a);
      o.rotation.z = a;
    }
    if (p.flips) w.turntable.carry(p, P.n);
    o.scale.setScalar(p.kind === 'bomb' ? 1 + P.n * 0.42 : 1);
    if (p.kind === 'bomb') {
      w.sit.copy(o.position);
      if (w.turntable.turned)
        o.rotation.z = clockwork.turn('word', time) - (w.turntable.d ?? 1) * w.turntable.hurry * 0.67;
    }
    if (w.out > 0.001) blow(p, w.out, spread(P));
    if (p.left != null) leave(w, P, p, since);
    if (p === w.pick && w.picked > 0) lift(w, p);
  }
  swing.value = clockwork.turn('balance', time);
  w.by('hairspring').mesh.rotation.z = 0;
  group.updateMatrixWorld(true);
  stage.light(P, w.pick ? ease(0, 1, w.picked) : 0, since);
}
/** Close up, things don't fly as far. */
export const spread = (P) => (P.w / 150) * (0.4 + 0.6 * clamp(P.w / 90));

function blow({ mesh: o, fly, tw, tv }, out, near) {
  const far = out * near;
  o.position.x += fly[0] * far;
  o.position.y += fly[1] * far;
  o.position.z += fly[2] * far;
  o.quaternion.premultiply(q.setFromAxisAngle(tw, tv * out));
}
// one screw each time that nobody knows the place of: it stays in a corner of the picture
function leave({ stage, t, last }, P, p, since) {
  const { cam, H, aspect, dist } = stage,
    o = p.mesh,
    f = p === last ? ease(2.7, 5.6, since) : 1;
  v.set(
    cam.position.x + H * aspect * P.l[0] * 0.9,
    cam.position.y + H * (P.l[1] * 0.9 + p.left * 0.05),
    cam.position.z - dist * 0.9,
  ).applyMatrix4(inverse);
  o.position.lerp(v, f);
  o.quaternion.slerp(q.setFromEuler(euler.set(t * 0.4 + p.left, t * 0.3, 0.5)), f);
  o.scale.setScalar(mix(1, clamp(H / 46, 0.6, 3), f));
}
// held up in front of the lens, and turned slowly
function lift({ stage, group, picked, leftward, t }, p) {
  const { cam, tall, dist, half, aspect } = stage,
    o = p.mesh,
    k = ease(0, 1, picked),
    z = dist * 0.5,
    S = z * half * 2,
    want = ((S * (tall ? 0.15 : 0.2)) / p.r) * (p.r > 12 ? 1.25 : 1);
  v.set(
    cam.position.x + (tall ? 0 : S * aspect * (leftward ? -0.24 : -0.1)),
    cam.position.y + S * (tall || leftward ? 0.06 : 0.02),
    cam.position.z - z,
  );
  q2.setFromEuler(euler.set(0.35 + Math.sin(t * 0.7) * 0.15, t * 0.75, 0.12));
  v.sub(v2.copy(p.c).multiplyScalar(want).applyQuaternion(q2)).applyMatrix4(inverse);
  o.position.lerp(v, k);
  o.quaternion.slerp(q.copy(group.quaternion).invert().multiply(q2), k);
  o.scale.setScalar(mix(1, want, k));
}
