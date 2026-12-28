/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio’s bomb.
import { say } from './sound.js';
import { still, lying, u, soft, any, grain, lin, layers, dust, over, loose } from './stage.js';
import { dig } from './state.js';
import { strike, puff, inTag } from './hands.js';
import { TAU } from '../kit/shape.js';
import { liftFind, scatter } from './letters.js';
import { treat } from './crew.js';
import { later, hop } from './moves.js';
import { hatch, rise } from './beasts.js';
import { layerAt, cache } from './plan.js';
import * as T from '../kit/three.min.js';
import { paint, at } from '../kit/geo.js';
import { long, vertebra, K } from './bones.js';

/* ---- the studio's bomb: small games, strange consequences, a different one each time ---- */
export function setOff() {
  dig.reveal?.();
  if (dig.word?.mark) return liftFind();
  if (still) {
    if (dig.bom.gone) dig.bom.gone = 0.01;
    else bang();
    return;
  }
  if (dig.bom.t >= 0 || dig.bom.gone > 0) return;
  dig.bom.t = 0;
  say.fuse();
  dig.crew?.brace();
}
const rain = [];
function bang() {
  const b = dig.bom,
    n = b.n++ % 4,
    R = dig.small ? 150 : 235;
  b.t = -1;
  b.gone = 6.5;
  say.boom();
  for (const m of [b.badge, b.body]) lying.remove(m);
  b.star.visible = false;
  dig.lost = true;
  u.uBoom.value.set(b.x, b.y, R * 1.1, 0);
  u.uFlash.value = 1;
  for (let i = 0; i < 5; i++) strike(4, b.x, b.y, 0, 1, R * (0.5 + i * 0.16), 0.8, 5);
  for (let i = 0; i < (soft ? 160 : 420); i++) {
    const a = any() * TAU,
      s = 120 + any() * 720,
      g = i % 3 ? grain[1] : lin(layers[1].earth).toArray();
    dust.add(
      b.x + Math.cos(a) * 30,
      -b.y + Math.sin(a) * 30,
      10,
      Math.cos(a) * s,
      Math.sin(a) * s,
      120 + any() * 420,
      0.8 + any() * any() * 5,
      0.8 + any() * 1.1,
      g,
    );
  }
  puff(b.x, b.y, 46, 420, 1, 34);
  dig.shake = 1;
  scatter(b, n === 1);
  dig.crew?.burst();
  if (n === 0) {
    later(0.5, () => hatch(b.x, b.y));
  }
  if (n === 1) {
    dig.up = -1;
    for (let i = 0; i < 9; i++)
      later(i * 0.5, () => {
        for (let j = 0; j < 26; j++) {
          const x = any() * dig.W,
            py = dig.y + any() * dig.H,
            k = layerAt(py);
          dust.add(
            x,
            -py,
            2,
            (any() - 0.5) * 30,
            40 + any() * 60,
            60 + any() * 90,
            0.8 + any() * 2,
            2.4,
            grain[k],
          );
        }
      });
    later(5.4, () => {
      dig.up = 1;
      for (let i = 0; i < 46; i++)
        later(0.35 + any() * 0.9, () => {
          const x = any() * dig.W,
            py = dig.y + any() * dig.H;
          if (!inTag(x, py)) dig.G.touch(5, x, py, 0, 1, Math.max(dig.W, dig.H) / 13, 1, 2 + any() * 5);
        });
    });
  }
  if (n === 2)
    for (let i = 0; i < (dig.small ? 26 : 54); i++)
      later(0.3 + any() * 2.6, () => {
        const x = any() * dig.W,
          py = dig.y + any() * dig.H;
        if (inTag(x, py)) return;
        const m = new T.Mesh(
          (cache['b' + (i % 5)] ??= paint(
            i % 5 < 3 ? long(44 + (i % 5) * 16, 8, 30 + i, 2) : at(vertebra(), 0, 0, 0, 0, 0, 0, 17),
            '#dcc79c',
            K.bone,
            0.2,
          )),
          over,
        );
        m.userData.keep = true;
        m.position.set(x, -py, 620);
        m.rotation.set(any() * 6, any() * 6, any() * 6);
        m.v = 0;
        m.age = 0;
        m.w = [any() * 5, any() * 5, any() * 5];
        loose.add(m);
        rain.push(m);
      });
  if (n === 3) {
    dig.wobble = 0.001;
    dig.shells.forEach((s, i) => later(i * 0.1, () => hop(s)));
    dig.big.state === 'lying' ? later(0.8, rise) : 0;
  }
}
dig.shake = 0;
dig.wobble = 0;
export function studio(dt) {
  if (dig.wobble) {
    dig.wobble += dt;
    u.uBoom.value.set(dig.bom.x, dig.bom.y, 200, dig.wobble > 6 ? (dig.wobble = 0) : dig.wobble);
  }

  const b = dig.bom,
    s = b.star,
    seen = Math.abs(b.y - dig.y - dig.H / 2) < dig.H;
  s.visible = seen && !b.gone && b.body.visible;
  if (s.visible) {
    s.rotation.z = -dig.t * 0.5 - (b.t > 0 ? b.t * b.t * 9 : 0);
    const lit = b.t >= 0;
    s.scale.setScalar(1 + (lit ? 0.3 * any() : 0.06 * Math.sin(dig.t * 4)));
    if (lit) {
      const x = s.position.x,
        py = -s.position.y;
      u.uBoom.value.set(x, py, 70 + any() * 40, 0);
      u.uFlash.value = 0.35 + any() * 0.3;
      for (let i = 0; i < 3; i++)
        dust.add(
          x,
          -py,
          10,
          (any() - 0.5) * 330,
          (any() - 0.5) * 330,
          any() * 260,
          0.8 + any() * 1.6,
          0.35 + any() * 0.3,
          [3, 1.5, 0.4],
        );
      b.t += dt;
      b.body.rotation.z = Math.sin(dig.t * 60) * 0.02 * b.t;
      if (b.t > 1.9) bang();
    }
  }
  if (b.t < 0) u.uFlash.value *= Math.exp(-dt * 6);
  dig.shake *= Math.exp(-dt * 4);
  if (b.gone > 0) {
    b.gone -= dt;
    if (b.gone <= 0) {
      b.gone = 0;
      for (const m of [b.badge, b.body]) lying.add(m);
      dig.lost = true;
      puff(b.x, b.y, 14, 160);
      strike(2, b.x, b.y, 0, 1, b.R * 1.6, 0.6);
      say.step(1);
    }
  }
  for (let i = rain.length - 1; i >= 0; i--) {
    const m = rain[i];
    m.age += dt;
    if (m.position.z > 7 || m.v > 0) {
      m.v -= 1500 * dt;
      m.position.z += m.v * dt;
      m.rotation.x += m.w[0] * dt;
      m.rotation.y += m.w[1] * dt;
      m.rotation.z += m.w[2] * dt;
      if (m.position.z < 7 && m.v < 0) {
        if (m.v < -260) {
          puff(m.position.x, -m.position.y, 2, 80);
          dig.G.touch(2, m.position.x, -m.position.y, 0, 1, 26, 0.6);
          if (any() < 0.4) say.knock(Math.floor(any() * 5));
        }
        m.v = m.v < -260 ? -m.v * 0.28 : 0;
        m.position.z = 7;
        m.rotation.x = m.rotation.y = 0;
        if (!m.v) treat(m.position.x, -m.position.y);
      }
    }
    if (m.age > 11) m.position.z -= dt * 7;
    if (m.age > 14.5) {
      loose.remove(m);
      rain.splice(i, 1);
    }
  }
}
