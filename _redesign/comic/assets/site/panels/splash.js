/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The cover: the name in letters of solid paint, the tinkerer who put them up, and a bomb that somebody else brought.
import * as T from '../kit/three.min.js';
import { at, blob, box, can, V } from '../kit/geo.js';
import { ball as B, clamp, smooth } from '../kit/shape.js';
import { Bomb } from '../cast/bomb.js';
import { Dog } from '../cast/dog.js';
import { INKS as I, solid } from '../cast/gear.js';
import { Hero } from '../cast/hero.js';
import { merge, P, tint } from '../pen.js';
import { pops, word } from './lettering.js';
import { blink, cam, half, rays, sp, spring } from './props.js';

const FOV = 26;
const FIRST = 'PRANAV';
const NAME = [FIRST, 'GARG'];
const HELLO = 4; // seconds he talks for
const WORK = [6, 2.4]; // every so many seconds he turns the wrench for so long
const LOOSE = NAME.join('').length - 1; // the last letter was never screwed on properly

const wrench = () =>
  solid(
    merge([
      P(at(box(0.05, 0.5, 0.035, 0.015), 0, 0.12, 0), I.steel, { id: 116 }),
      P(
        blob(
          (x, y, z) =>
            Math.max(
              B(x, y, z * 1.6, 0, 0.42, 0, 0.1),
              -Math.max(Math.abs(x) - 0.042, 0.39 - y),
              Math.abs(z) - 0.028,
            ),
          [-0.13, 0.28, -0.06],
          [0.13, 0.56, 0.06],
          0.014,
        ),
        I.steel,
        { id: 116 },
      ),
    ]),
  );

/* the letters: they lean away from the pointer, and jump and turn when they are hit */
class Name {
  constructor(scene) {
    this.g = word(NAME, { weight: 0.118, depth: 0.5, bevel: 0.02, each: true, out: 0, gap: 0.2 });
    this.move = this.g.L.map(() => ({ y: sp(), r: sp(), tw: sp() }));
    scene.add(this.g);
  }
  fit(tall, sy, lift) {
    this.g.L.forEach((o, i) => {
      const top = i < FIRST.length;
      const u = o.L.x / 2.7;
      const grow = tall ? 1 : 1 + 0.1 * u * u;
      o.scale.set(1, sy * grow, 1);
      o.base = [o.L.x, (top ? 1.36 * sy + 0.06 : 0) + 0.57 * sy * grow, top ? -0.55 : 0];
    });
    this.g.position.set(tall ? 0 : -0.2, lift, 0);
  }
  hit(ray) {
    const found = ray.intersectObjects(this.g.children, true)[0];
    const o = found ? found.object.parent : this.g.L[FIRST.length + 1];
    const q = this.move[this.g.L.indexOf(o)];
    q.y.v = 5.4;
    q.tw.v = (Math.random() - 0.5) * 22;
    return o.getWorldPosition(V()).add(V(0, 0.3, 0.8));
  }
  step(dt, t, m) {
    const { x, y } = this.g.position;
    this.g.L.forEach((o, i) => {
      const q = this.move[i];
      const d = m ? Math.hypot(m.x - o.base[0] - x, (m.y - o.base[1] - y) * 0.8) : 9;
      const shy = Math.max(0, 1.1 - d);
      q.r.to = shy && (o.base[0] + x - m.x) * 0.16 * shy;
      spring(q.r, 130, 9, dt);
      q.y.v -= 22 * dt;
      q.y.x += q.y.v * dt;
      if (q.y.x < 0) {
        q.y.x = 0;
        q.y.v = q.y.v < -2 ? -q.y.v * 0.35 : 0;
      }
      spring(q.tw, 90, 5, dt);
      o.position.set(o.base[0], o.base[1] + q.y.x, o.base[2] - 0.25 * shy);
      const loose = i === LOOSE ? -0.05 + 0.035 * Math.sin(t * 5) * (t % WORK[0] < WORK[1]) : 0;
      o.rotation.set(
        0,
        q.tw.x * 0.12 - o.base[0] * 0.028,
        q.r.x + 0.006 * Math.sin(t * 2.2 + i * 1.3) + loose,
      );
    });
  }
}

/* bolts that fly off a letter, and the noise */
class Clang {
  constructor(scene) {
    this.at = -9;
    this.from = V();
    this.word = word('CLANG', {
      height: 0.5,
      depth: 0.12,
      a: [0, 0, 0],
      b: tint(0, 0, 60),
      side: tint(80, 60, 0),
    });
    this.word.visible = false;
    this.bolts = [0, 1, 2, 3, 4].map(() => {
      const m = solid(P(can(0.05, 0.05, 0.05, 6), I.steel, { id: 118 }));
      m.visible = false;
      return m;
    });
    scene.add(this.word, ...this.bolts);
  }
  go(t, from) {
    this.at = t;
    this.from = from;
    this.bolts.forEach((m, k) => {
      m.position.copy(from);
      m.v = V((k - 2) * 0.9, 2.6 + (k % 2), 1.4);
    });
  }
  step(dt, t) {
    const k = t - this.at;
    pops(this.word, k, 0.8);
    this.word.position.copy(this.from).add(V(0.2, 0.5, 1.3));
    this.word.rotation.z = 0.16;
    for (const m of this.bolts) {
      if (!m.v) continue;
      m.v.y -= 9 * dt;
      m.position.addScaledVector(m.v, dt);
      m.rotation.x += dt * 9;
      m.rotation.y += dt * 7;
      m.visible = m.position.y > -0.5 && k < 1.6;
    }
  }
}

export function splash(v) {
  const scene = new T.Scene();
  const c = cam(FOV, [0, 1.7, 12], [0, 1.6, 0]);
  const name = new Name(scene);
  const clang = new Clang(scene);
  const [hero, bomb, dog, tool] = [new Hero(), new Bomb(), new Dog(), wrench()];
  hero.add(tool);
  scene.add(
    hero,
    bomb,
    dog,
    solid(P(at(box(40, 0.2, 14), 0, -0.1, 0), tint(0, 55, 70))),
    rays(0, 1.9, 26, tint(72, 6, 0), tint(26, 0, 4), -7, 50),
  );
  Object.assign(v, {
    scene,
    cam: c,
    sun: [-0.55, 0.95, 0.8],
    span: 6.2,
    at: [0, 1.6, 0],
    line: 2.5,
    blacks: [0.25, 0.46],
  });
  v.anchor = { hero: () => hero.mouth().add(V(-0.12, 0.72, 0)) }; // from above, so the tail ends at the hair
  v.fit = (w, h) => {
    const wide = w / h;
    const tall = (v.tall = wide < 1.05);
    const H = Math.max((tall ? 5.4 : 5.95) / wide, tall ? 8 : 3.2);
    const lift = tall ? 2.35 : 0;
    name.fit(tall, tall ? clamp((H - lift - 2.3) / 2.72, 1.2, 2.7) : wide < 1.5 ? 1.25 : 1, lift);
    const my = H / 2 - (tall ? 1.72 : 0.14);
    c.position.set(0, my + (tall ? 0.1 : -0.5), H / 2 / half(FOV));
    c.lookAt(0, my, 0);
    hero.position.set(tall ? 1.15 : 2.34, 0, tall ? 1.6 : 0.55);
    hero.scale.setScalar(tall ? 1.72 : 1.04);
    bomb.position.set(tall ? -1.55 : -2.42, 0, tall ? 1.4 : 0.55);
    bomb.scale.setScalar(tall ? 1.5 : 1);
    dog.position.set(tall ? -0.42 : -1.7, 0, tall ? 1.0 : 0.62);
    dog.scale.setScalar(tall ? 1.42 : 0.8);
  };
  v.tap = (ray, S) => {
    if (ray.intersectObject(dog, true).length) return S.sound('bark');
    clang.go(v.t, name.hit(ray));
    S.sound('clang');
  };
  v.step = (dt, S, t) => {
    const m = S.point(v);
    const look = S.gaze(v, hero, 1);
    name.step(dt, t, m);
    clang.step(dt, t);
    greet(hero, { t, m, look, tall: v.tall, sooty: S.boom });
    tool.position.copy(hero.hands[0].position);
    tool.quaternion.copy(hero.hands[0].quaternion);
    snooze(bomb, S, t);
    sniff(dog, S, t, m && look);
  };
  return v;
}

function greet(hero, { t, m, look, tall, sooty }) {
  const work = !m && t % WORK[0] < WORK[1];
  hero.rotation.y = tall ? -0.18 : -0.32;
  hero.pose({
    hip: [0.02, 0.5 + 0.008 * Math.sin(t * 3), 0],
    lean: [0, 0, 0.05],
    head: [clamp(-look.y * 0.35, -0.3, 0.3), clamp(look.x * 0.7 + 0.25, -0.6, 0.8), 0.08],
    hands: [
      tall ? [-0.38, 0.92, 0.28] : [-0.42, 0.82 + (work ? 0.06 * Math.sin(t * 10) : 0), 0.16],
      m ? [0.4, 0.86 + 0.05 * Math.sin(t * 9), 0.24] : [0.36, 0.5, 0.15],
    ],
    turn: [
      [0, 0.4, 0],
      [0, 0, m ? -0.25 + 0.25 * Math.sin(t * 9) : 0],
    ],
    hold: ['grip', m ? 'open' : 'grip'],
    feet: [
      [-0.16, 0.1, 0.05],
      [0.17, 0.1, 0],
    ],
    face: {
      look: [look.x, look.y],
      lid: blink(t, 3.7),
      open: t < HELLO ? 0.18 + 0.22 * Math.abs(Math.sin(t * 7)) : m ? 0.35 : 0.05,
      smile: 0.8,
      brow: [m ? 0.03 : 0, 0.12],
      soot: sooty ? 0.85 : 0,
    },
    wind: [1.02, -0.55, -0.1], // low, or the end of the scarf seems to stick out of the mouth
    wave: t * 3,
  });
}
function snooze(bomb, S, t) {
  const nap = Math.sin(t * 1.6);
  bomb.rotation.y = 0.3;
  bomb.run(0, { walk: 0, lit: S.woke && S.fuse !== 'out' && !S.boom ? 1 : 0, spin: t * 6, tilt: 0.05 * nap });
  bomb.core.scale.set(1 + 0.012 * nap, 1 - 0.012 * nap, 1);
}
// he has found something round that smells of matches
function sniff(dog, S, t, look) {
  const nose = smooth(0.2, 0.8, Math.sin(t * 0.7) * 0.5 + 0.5);
  dog.rotation.y = look ? 0.1 : -0.55;
  dog.pose({
    sit: 1,
    head: look
      ? [-look.y * 0.3, look.x * 0.5, 0.06]
      : [0.12 * nose + 0.02 * Math.sin(t * 13) * nose, -0.45 * nose, 0.08],
    flap: 0.08 + 0.05 * Math.sin(t * 2),
    wag: Math.sin(t * (look ? 13 : 6)),
    open: look ? 0.7 : 0,
    face: {
      look: look ? [look.x, look.y] : [-0.8 * nose, -0.4],
      lid: blink(t, 4.3),
      mood: S.boom ? 'pinched' : look ? 'glad' : 'open',
    },
  });
}
