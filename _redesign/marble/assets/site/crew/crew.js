/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's two at work on the shelf. A marble dropped into Botch's hat runs through him and out at his side, and rolls away.
// Fetch goes after it, brings it back and flings it into the hat again. Touch Botch and there is one more to fetch.
import * as T from '../kit/three.min.js';
import { clamp, mix, TAU } from '../kit/shape.js';
import { V, Many } from '../kit/geo.js';
import { towards } from '../kit/mascot.js';
import { S } from '../shared.js';
import { glass } from '../run/glass.js';
import { botch, HAT, THROUGH } from './botch.js';
import { fetch, WHEEL } from './fetch.js';

const TALL = 1.12, // the size of each of them
  LONG = 1.08;
const r = 0.18, // their marbles are smaller than the ones on the rails
  MOST = 5;
const FAST = 6.4, // Fetch, with nothing to carry
  LADEN = 3.7;
const FALL = 15;

export function crew(w, shelf) {
  const { scene, acts, rand } = w,
    group = new T.Group(),
    bot = botch(),
    dog = fetch();
  scene.add(group);
  group.add(bot.group, dog.group);
  bot.group.scale.setScalar(TALL);
  dog.group.scale.setScalar(LONG);
  bot.group.position.set(shelf.x0 + 1.65, shelf.y, shelf.z - 0.05);
  bot.group.rotation.y = 0.16;
  const out = bot.group.position.x + THROUGH.at(-1)[1] * TALL, // where a marble meets the shelf
    home = out + 1.35; // and where Fetch waits for it

  const g = new T.SphereGeometry(1, 28, 20);
  // [what is inside, two colours, a grain]: see run/glass.js
  const looks = [
    0, 0.02, 0.3, 0.2, 2, 0.3, 0.55, 0.7, 1, 0.7, 0.2, 0.4, 0, 0.55, 0.28, 0.9, 2, 0.02, 0.9, 0.1,
  ];
  g.setAttribute('aS', new T.InstancedBufferAttribute(new Float32Array(looks), 4));
  const balls = new Many(g, glass(S), MOST);
  scene.add(balls.mesh);

  const P = V(),
    marbles = [];
  let dx = home, // Fetch
    speed = 0,
    turned = 1, // 1 facing the way they roll, -1 facing Botch
    job = { is: 'wait', t: 0 },
    hop = 0,
    jump = 0, // how high the bang has thrown them, and how fast
    rise = 0,
    glad = 0,
    greet = 0;
  const drop = () => {
    if (marbles.length >= MOST) return false;
    marbles.push({ is: 'above', t: 0, x: 0, v: 0, spin: rand() * TAU, p: V(0, 99, 0) });
    return true;
  };

  /* ---- a marble, wherever it is ---- */
  const hat = (to) => bot.joints.head.localToWorld(to.copy(HAT));
  const moves = {
    above(m, dt) {
      m.v += FALL * dt;
      hat(m.p);
      m.y = (m.y ?? 3.4) - m.v * dt;
      m.p.y += Math.max(0, m.y);
      if (m.y <= 0) into(m);
    },
    inside(m) {
      const last = THROUGH.length - 1;
      let i = 0;
      while (i < last - 1 && m.t > THROUGH[i + 1][0]) i++;
      const [t0, x0, y0] = THROUGH[i],
        [t1, x1, y1] = THROUGH[i + 1],
        k = clamp((m.t - t0) / (t1 - t0));
      // it falls quicker and quicker, and rolls the same way
      m.p.set(mix(x0, x1, k), mix(y0, y1, i % 2 ? k * k : k), 0.02);
      if (i === 0) {
        const wide = 0.24 * (1 - k); // once or twice round the hat first
        m.p.x += Math.cos(m.t * 26) * wide;
        m.p.z += Math.sin(m.t * 26) * wide;
        m.p.y = mix(HAT.y + 1.26, 1.92, k);
      }
      if (i !== m.at && (i === 3 || i === 5)) w.noise('chute', { pitch: i === 3 ? 1 : 0.8, pan: out / 16 });
      m.at = i;
      bot.joints.body.localToWorld(m.p);
      if (m.t < THROUGH[last][0]) return;
      m.is = 'loose';
      m.x = out;
      m.v = 5 + rand() * 1.4;
      m.z = m.p.z;
      w.noise('tock', { pan: out / 16 });
    },
    loose(m, dt) {
      m.v *= Math.exp(-dt * 0.42);
      m.x += m.v * dt;
      if (m.x > shelf.end - r) {
        m.x = shelf.end - r;
        if (m.v > 0.7) w.noise('tock', { pan: m.x / 16, gain: 0.7 });
        m.v *= -0.34;
      }
      if (m.x < out - 0.1) m.v = Math.abs(m.v);
      m.spin -= (m.v * dt) / r;
      m.z += (shelf.z + 0.12 - m.z) * Math.min(1, dt * 2.5);
      m.p.set(m.x, shelf.y + r + jump, m.z);
    },
    held(m) {
      dog.mouth.getWorldPosition(m.p);
    },
    thrown(m) {
      const k = clamp(m.t / 0.62);
      m.p.lerpVectors(m.from, hat(P), k);
      m.p.y += Math.sin(k * Math.PI) * 1.25;
      if (k === 1) into(m);
    },
  };
  const into = (m) => {
    m.is = 'inside';
    m.t = 0;
    m.at = -1;
    w.noise('hat', { pan: out / 16 });
  };

  /* ---- Fetch ---- */
  const next = () => marbles.filter((m) => m.is === 'loose').sort((a, b) => a.x - b.x)[0];
  const reach = 1.12 * LONG; // from his middle to the front of his mouth
  const go = (to, most, dt) => {
    const want = clamp((to - dx) * 5, -most, most);
    speed += clamp(want - speed, -24 * dt, 24 * dt);
    dx += speed * dt;
  };
  const jobs = {
    wait(dt) {
      go(home, LADEN, dt);
      const m = next();
      if (m && job.t > 0.35 && !danger()) start('chase', m);
    },
    chase(dt) {
      const m = job.m;
      go(m.x - reach + 0.12, FAST, dt);
      if (Math.abs(dx + reach - 0.12 - m.x) < 0.24 && turned > 0.6) {
        m.is = 'held';
        w.noise('snap', { pan: dx / 16 });
        start('back', m);
      }
    },
    back(dt) {
      go(home - 0.25, LADEN, dt);
      if (Math.abs(dx - home + 0.25) < 0.1 && Math.abs(speed) < 0.6 && turned < -0.8) start('toss', job.m);
    },
    toss(dt) {
      go(home - 0.25, LADEN, dt);
      const m = job.m;
      if (job.t > 0.42 && m.is === 'held') {
        m.is = 'thrown';
        m.t = 0;
        m.from = m.p.clone();
        w.noise('fling', { pan: dx / 16 });
      }
      if (job.t > 1.35) start('wait');
    },
  };
  const start = (is, m = null) => (job = { is, t: 0, m });
  const danger = () => w.bomb.left !== null && w.bomb.left < 2.2;

  const pose = () => {
    if (danger()) return ['brace', job.is === 'wait' || job.is === 'chase' ? 'cower' : 'carry'];
    const near = job.is === 'toss',
      b = near ? 'catch' : glad > 0 ? 'cheer' : greet > 0 ? 'wave' : 'stand',
      moving = Math.abs(speed) > 0.35;
    if (near) return [b, job.t < 0.22 ? 'dip' : job.t < 0.9 ? 'fling' : 'wag'];
    if (job.is === 'back') return [b, 'carry'];
    return [b, moving ? 'roll' : glad > 0 || hop > 0 ? 'wag' : job.is === 'wait' ? 'sit' : 'stand'];
  };
  // what they watch: the bomb once it is lit, then whoever is at the pointer, then the marble
  const watch = () => {
    if (w.bomb.left !== null) return w.bomb.at;
    if (w.pointing()) return w.floorAt(w.ray()) ?? P;
    return marbles.find((m) => m.is !== 'inside')?.p ?? P.set(dx, shelf.y + 1, 3);
  };

  const act = (dt) => {
    job.t += dt;
    glad -= dt;
    greet -= dt;
    hop -= dt;
    // thrown up by the bang, and down again
    rise -= FALL * dt;
    jump = Math.max(0, jump + rise * dt);
    if (!jump) rise = Math.max(0, rise);
    if (!danger() || job.is !== 'chase') jobs[job.is](dt);
    const look = job.is === 'back' || job.is === 'toss' ? -1 : 1;
    turned += (look - turned) * Math.min(1, dt * 7);
    const [b, d] = pose(),
      seen = watch();
    towards(bot, seen);
    if (d === 'sit' || d === 'wag') towards(dog, seen);
    else dog.look(0, 0);
    bot.pose(b).tick(dt);
    dog.pose(d).tick(dt);
    bot.group.position.y = shelf.y + jump;
    dog.group.position.set(dx, shelf.y + jump * 1.25 + Math.max(0, Math.sin(hop * 9)) * 0.22, shelf.z);
    // side on to us, and round by the front when he turns
    dog.group.rotation.y = turned * 1.22;
    for (const round of dog.wheels)
      round.rotation.x += (Math.abs(speed) * Math.sign(speed * turned) * dt) / WHEEL;
    group.updateMatrixWorld(true);
    marbles.forEach((m, i) => {
      m.t += dt;
      moves[m.is](m, dt);
      balls.put(m.p.x, m.p.y, m.p.z, 0.4, 0, m.spin + (m.is === 'inside' ? m.t * -9 : 0), r, r, r, i);
    });
    balls.done();
  };
  // two marbles to begin with: one on its way through him, one on its way back
  marbles.push({ is: 'inside', t: 1.0, x: 0, v: 0, spin: 1, p: V() });
  marbles.push({ is: 'held', t: 0, x: 0, v: 0, spin: 2, p: V() });
  dx = home + 3.4;
  turned = -1;
  start('back', marbles[1]);
  bot.pose('wave', { snap: true });
  dog.pose('carry', { snap: true });
  greet = 2.5;
  act(0.016);
  acts.push((dt) => {
    if (Math.abs(w.A.y - shelf.y) < 24) act(dt);
  });

  const size = V(1.1, 1.6, 9);
  const on = (ray, puppet, up) => {
    puppet.group.getWorldPosition(P).y += up;
    const q = ray.intersectPlane(new T.Plane(V(0, 0, 1), -P.z), V());
    return q && Math.abs(q.x - P.x) < size.x && Math.abs(q.y - P.y) < size.y;
  };
  return {
    bang() {
      rise = 5.2;
      jump = 0.01;
      glad = 3;
    },
    // true when it was one of them that was touched
    touch(ray) {
      if (on(ray, bot, 1.5)) {
        greet = 2.2;
        w.noise('hello', { pan: out / 16 });
        drop();
        return true;
      }
      if (on(ray, dog, 0.8)) {
        hop = 0.7;
        w.noise('bark', { pan: dx / 16 });
        return true;
      }
      return false;
    },
  };
}
