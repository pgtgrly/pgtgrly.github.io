/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A scarab with its ball.
import { dig } from './state.js';
import * as made from './tools.js';
import * as T from '../kit/three.min.js';
import { over, loose, any, PI, still } from './stage.js';
import { inTag, hand } from './hands.js';
import { mix } from '../kit/shape.js';
import { V } from '../kit/geo.js';

/* ---- a scarab with its ball, and the wind ---- */
dig.bug = null;
export function beetle(dt) {
  const S = dig.small ? 8 : 10.5;
  if (!dig.bug) {
    const m = made.scarab(S),
      mk = (g) => {
        const q = new T.Mesh(g, over);
        q.frustumCulled = false;
        q.userData.keep = true;
        return q;
      };
    dig.bug = {
      g: new T.Group(),
      body: mk(m.body),
      ball: mk(m.ball),
      legs: [],
      x: -40,
      y: 60,
      a: -0.3,
      n: 0,
      v: 0,
      aim: null,
    };
    dig.bug.g.add(dig.bug.body);
    m.legs.forEach((l, i) => {
      for (const q of [1, -1]) {
        const k = mk(q > 0 ? l : l.clone().applyMatrix4(new T.Matrix4().makeScale(-1, 1, 1)));
        k.position.y = (1 - i) * S * 0.5;
        dig.bug.g.add(k);
        dig.bug.legs.push([k, q, i]);
      }
    });
    dig.bug.ball.matrixAutoUpdate = false;
    dig.bug.roll = new T.Quaternion();
    loose.add(dig.bug.g, dig.bug.ball);
  }
  const b = dig.bug,
    bad = (x, py) => inTag(x, py) || dig.tops.some((e, i) => i && Math.abs(e - py) < 60);
  if (b.y < dig.y - 160 || b.y > dig.y + dig.H + 160) {
    b.y = dig.y + dig.H * (0.25 + any() * 0.5);
    b.x = any() < 0.5 ? -40 : dig.W + 40;
    b.a = b.x < 0 ? 0 : PI;
    b.aim = null;
  }
  if (!b.aim || Math.hypot(b.aim[0] - b.x, b.aim[1] - b.y) < 40)
    for (let i = 0; i < 12; i++) {
      b.aim = [dig.W * (0.06 + any() * 0.88), dig.y + dig.H * (0.1 + any() * 0.8)];
      if (![0.25, 0.5, 0.75, 1].some((k) => bad(mix(b.x, b.aim[0], k), mix(b.y, b.aim[1], k)))) break;
    }
  const near = hand.on && !hand.over && Math.hypot(hand.x - b.x, hand.y - b.y) < 80,
    w = Math.atan2(-(b.aim[1] - b.y), b.aim[0] - b.x),
    away = near ? Math.atan2(-(b.y - hand.y), b.x - hand.x) : w;
  b.a +=
    Math.atan2(Math.sin(away - b.a), Math.cos(away - b.a)) * Math.min(1, dt * (near ? 7 : 1.6)) +
    Math.sin(dig.t * 3.1) * dt * 0.5;
  b.v = mix(b.v, still ? 0 : near ? 150 : Math.sin(dig.t * 0.37) > 0.93 ? 0 : 27, 1 - Math.exp(-dt * 5));
  const d = b.v * dt;
  b.x += Math.cos(b.a) * d;
  b.y -= Math.sin(b.a) * d;
  b.n += d;
  b.g.position.set(b.x, -b.y, 2);
  b.g.rotation.z = b.a + PI / 2;
  const R = S * 1.15,
    bx = b.x + Math.cos(b.a) * S * 2.35,
    by = b.y - Math.sin(b.a) * S * 2.35;
  b.roll.premultiply(new T.Quaternion().setFromAxisAngle(V(-Math.sin(b.a), Math.cos(b.a), 0), d / R));
  b.ball.matrix.makeRotationFromQuaternion(b.roll).setPosition(bx, -by, R);
  for (const [k, q, i] of b.legs) k.rotation.z = Math.sin(b.n * 0.55 + (i + (q > 0)) * PI) * 0.3;
  b.g.visible = b.ball.visible = b.y > dig.y - 60 && b.y < dig.y + dig.H + 60;
  if ((b.left = (b.left || 0) + d) > 5 && !inTag(bx, by)) {
    b.left = 0;
    dig.G.touch(2, bx, by, 0, 1, S * 0.95, 0.34);
  }
}
dig.gust = 6;
dig.sweepT = -1;
