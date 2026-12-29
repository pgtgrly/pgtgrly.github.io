/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's big sign is a bomb. It shakes, drops on the shelf, bowls the letters over, and goes off.
import { V, TAU } from './make.js';
import { smooth } from '../kit/shape.js';

export function bang(town) {
  const { L, still } = town;
  const any = Math.random;
  const A = V();
  const sign = town.sign;
  const home = sign.position.clone();
  const yaw0 = sign.rotation.y;
  const word = town.stage.shelf;
  const R = 3.02 * town.signBig;
  let act = null;
  // smoke, and sparks that glow
  const puff = (town.puff = (p, n, v = 7) => {
    for (let i = 0; i < n; i++) {
      const a = any() * TAU,
        e = any() * 1.4,
        s = v * (0.3 + any());
      town.fumes.add(
        p.x,
        p.y + 0.5,
        p.z,
        Math.cos(a) * Math.cos(e) * s,
        Math.sin(e) * s,
        Math.sin(a) * Math.cos(e) * s,
        1.4 + any(),
        1.2 + any() * 1.2,
        0.24,
        0.2,
        0.18,
      );
    }
  });
  const fire = (p, n, v = 15) => {
    for (let i = 0; i < n; i++) {
      const a = any() * TAU,
        e = any() * 1.5,
        s = v * (0.2 + any());
      town.fire.add(
        p.x,
        p.y + 0.5,
        p.z,
        Math.cos(a) * Math.cos(e) * s,
        Math.sin(e) * s,
        Math.sin(a) * Math.cos(e) * s,
        0.5 + any() * 1,
        0.16 + any() * 0.3,
        9,
        3.2,
        0.7,
      );
    }
  };
  town.raiseSign = (y) => {
    home.y = y;
    if (!act) sign.position.y = y;
  };
  town.resetSign = () => {
    if (act) town.crew.brave();
    act = null;
    town.word.busy = false;
    sign.visible = true;
    sign.position.copy(home);
    sign.rotation.set(0, yaw0, 0);
    sign.scale.setScalar(town.signBig);
  };
  town.bomb = () => {
    if (town.wheel.visible) return town.word.spin();
    if (act) return;
    if (still) {
      town.word.bang();
      town.crew.cheer();
      return;
    }
    act = { t: 0, v: V() };
    town.word.busy = true;
    town.crew.brace();
    town.heard('fuse');
  };
  const signTick = (dt) => {
    if (town.wheel.visible) return;
    const sp = town.spark;
    if (!act) {
      if (town.sees(home.x, home.z, 6) && any() < dt * 14) {
        A.copy(sp).applyMatrix4(sign.matrixWorld);
        town.fire.add(A.x, A.y, A.z, (any() - 0.5) * 3, any() * 3, 1 + any() * 2, 0.4, 0.05, 7, 3, 0.8);
      }
      return;
    }
    const a = act;
    a.t += dt;
    if (a.t < 1.3) {
      const k = a.t / 1.3;
      sign.position.copy(home);
      sign.position.x += Math.sin(a.t * 60) * 0.06 * k;
      sign.rotation.set(0, yaw0, Math.sin(a.t * 47) * 0.05 * k);
      A.copy(sp).applyMatrix4(sign.matrixWorld);
      for (let i = 0; i < 3; i++)
        town.fire.add(
          A.x,
          A.y,
          A.z,
          (any() - 0.5) * 6,
          any() * 6,
          any() * 5,
          0.5,
          0.08 + 0.1 * k,
          9,
          3.4,
          0.8,
        );
    } else if (!a.done) {
      if (!a.go) {
        a.go = 1;
        a.v.set(-2.6, 6, 0);
        town.shake = 0.5;
        town.heard('clank');
      }
      const p = sign.position,
        floor = word.y + R;
      a.v.y -= 16 * dt;
      a.v.x += ((L.narrow ? -5.2 : -8.4) - a.v.x) * Math.min(1, dt * 1.6);
      p.addScaledVector(a.v, dt);
      p.z += (word.z - p.z) * Math.min(1, dt * 3.4);
      if (p.y < floor) {
        p.y = floor;
        if (a.v.y < -3) {
          town.shake = Math.min(1.2, -a.v.y * 0.12);
          town.heard('clank');
          town.jolt(p.x, p.z, 14, 5);
        }
        a.v.y *= -0.36;
      }
      sign.rotation.y += (0 - sign.rotation.y) * Math.min(1, dt * 4);
      sign.rotation.z -= (a.v.x * dt) / R; // it lands on the shelf and bowls the letters over
      if (town.word.knock(p.x, R * 0.95)) {
        town.heard('clank');
        town.shake = Math.max(town.shake, 0.35);
        puff(A.copy(p).setY(word.y + 1), 6, 3);
      }
      if (p.x < word.x - (L.narrow ? 3 : 4.4) || a.t > 6) boom();
    } else {
      const k = a.t - a.done;
      if (k > 5.4) {
        const g = smooth(5.4, 6.4, k);
        sign.visible = true;
        sign.position.copy(home).y += (1 - g) * 9;
        sign.rotation.set(0, yaw0, 0);
        sign.scale.setScalar(Math.max(0.01, g) * town.signBig);
        if (k > 6.4) {
          sign.scale.setScalar(town.signBig);
          act = null;
        }
      }
    }
  };
  const boom = () => {
    const p = sign.position.clone();
    act.done = act.t;
    sign.visible = false;
    fire(p, 340, 19);
    puff(p, 110, 10);
    for (let i = 0; i < 26; i++) {
      const q = i * 2.4,
        k = 1 + (i % 5);
      town.fire.add(
        p.x + Math.cos(q) * k * 0.5,
        p.y + (i % 7) * 0.4,
        p.z + Math.sin(q) * k * 0.5,
        Math.cos(q) * k,
        1 + (i % 4),
        Math.sin(q) * k,
        0.35 + (i % 3) * 0.12,
        1.5 + (i % 4) * 0.5,
        7,
        2.4,
        0.5,
      );
    }
    town.shake = 2.2;
    town.heard('bang');
    town.jolt(p.x, p.z, 34, 9);
    town.pigeons.scare(0, 8, 0, 90);
    town.word.bang();
    town.crew.brave();
    town.odd(p);
  };
  if (!still) town.every(signTick);
  Object.assign(town, {
    get lit() {
      return !!act;
    },
    // was the sign touched?
    signHit: (near) => !act && near(home, 3.1 * town.signBig),
  });
}
