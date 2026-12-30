/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Fetch and one spot of sun. He wants it, and nobody has told him what light is. He runs after it, jumps, misses, looks up.
// Now and then he sits on it and can't find it. Beside the clean mirror he jumps against its post, and its spot swings away.
//
//   const c = chase(random);
//   c.step(dt, { room, wall, below, ground, z, reach, light, post })
//                     metres. `room` and `wall`: from where to where he and the spot may go. `below`: where he has to stand to be
//                     under a place of the wall. `ground`: how high it is there. `reach`: how high the spot goes, 0 when it lies
//                     on the floor. `post`: a mirror he can hit
//   c.call(x, y)      somebody has thrown light there
//   c.place(where)    he sits and looks at it: for a picture that is held still
//   c.dog, c.spot     what to draw. c.knock: how far the mirror is out of place, 0 to 1. c.since: seconds since he hit it
import { clip, ease, min, max, mix, sin } from './paintbox.js';

const within = (v, a, b) => min(b, max(a, v));

const FAST = 11, // metres a second
  PUSH = 34,
  AIR = 0.62, // seconds in the air
  FIXED = 2.1; // seconds after the knock Botch has got hold of the mirror
const SCRIPT = ['leap', 'leap', 'sit'];

export function chase(random) {
  const dog = {
      x: 0,
      y: 0,
      z: 2,
      up: 0,
      way: 1,
      run: 0,
      gait: 0,
      crouch: 0,
      sit: 0,
      air: 0,
      look: 0,
      tilt: 0,
      high: 0,
    },
    spot = { x: 0, y: 3, light: 0 };
  let state = 'run',
    t = 0,
    next = 0,
    speed = 0,
    goal = [0, 3], // where the spot wants to be
    from = 0,
    held = 0,
    since = 99;

  const be = (name) => {
    state = name;
    t = 0;
  };
  // the light goes on to another place, not too near to him
  function wander(w, low) {
    const [a, b] = w.wall,
      wide = b - a;
    const side = spot.x > (a + b) / 2 ? -1 : 1;
    goal = [
      within(spot.x + side * wide * (0.35 + 0.4 * random()), a, b),
      low ? min(0.6, w.reach) : mix(0.35, 1, random()) * w.reach,
    ];
  }
  const near = (value, to, dt, quick) => value + (to - value) * (1 - Math.exp(-dt * quick));

  const me = {
    dog,
    spot,
    get since() {
      return since;
    },
    get knock() {
      if (since > FIXED + 1) return 0;
      const back = ease((since - FIXED) / 0.7);
      return ease(since / 0.16) * (1 - back) * (1 + 0.25 * Math.exp(-since * 2.5) * sin(since * 19));
    },
    enter(w) {
      const [a, b] = w.room;
      dog.x = a - (b - a) * 0.12;
      dog.y = w.ground(dog.x);
      dog.z = w.z;
      dog.way = 1;
      dog.up = speed = 0;
      next = 0;
      since = 99;
      goal = [mix(...w.wall, 0.62), w.reach * 0.8];
      [spot.x, spot.y] = goal;
      be('run');
    },
    place(w) {
      me.enter(w);
      dog.x = mix(...w.room, w.post ? 0.2 : 0.4);
      dog.y = w.ground(dog.x);
      Object.assign(dog, { run: 0, crouch: 0, air: 0, sit: 1, look: 0.5, high: 0.8, tilt: 0.12 });
      spot.x = goal[0];
      spot.y = goal[1];
      spot.light = w.light;
      be('wait');
    },
    call(x, y, w) {
      if (w.post && since < FIXED + 1.5) return; // Botch is still at it
      goal = [x, min(y, w.reach * 1.6)];
      held = 2.6;
      if (state !== 'air') be('run');
    },
    step(dt, w) {
      t += dt;
      since += dt;
      held -= dt;
      const [a, b] = w.room;
      let aim = null, // where he runs to
        sit = 0,
        crouch = 0,
        look = 0.55,
        high = 0.15,
        tilt = 0;
      const dark = w.light < 0.04;
      // beside the mirror he only has eyes for its spot
      const target = w.post ? w.post.x - 1.9 : w.below(spot.x) - dog.way * (w.reach ? 0.7 : 1.6);

      if (dark && state !== 'air') be('gaze');
      if (state === 'run') {
        aim = within(target, a, b);
        high = 0.35;
        if (Math.abs(aim - dog.x) < 0.45) {
          speed *= 0.3;
          be(SCRIPT[next % 3] === 'sit' && !w.post && held < 0 ? 'under' : 'crouch');
          next++;
        }
      } else if (state === 'crouch') {
        crouch = 1;
        high = 0.7;
        if (w.post) dog.way = 1;
        if (t > (w.post ? 0.8 : 0.34)) {
          from = dog.x;
          be('air');
        }
      } else if (state === 'air') {
        const k = clip(t / AIR);
        const far = w.post ? w.post.x - 0.75 : from + dog.way * 1.7;
        dog.x = mix(from, far, k);
        dog.up = 4 * k * (1 - k) * (w.post ? 1.1 : clip(spot.y / 4) * 2.2 + 0.8);
        dog.air = 1 - 2 * k;
        high = 0.6;
        if (!w.post && k > 0.42 && held < 2.2 && goal[2] !== next) {
          held = -1;
          wander(w, SCRIPT[next % 3] === 'sit');
          goal[2] = next;
        }
        if (k >= 1) {
          dog.up = dog.air = 0;
          speed = 0;
          if (w.post) since = 0;
          be(w.post ? 'daze' : 'puzzle');
        }
      } else if (state === 'puzzle') {
        // missed. Where has it gone?
        crouch = 0.6 * (1 - ease(t / 0.25));
        look = t < 0.5 ? -0.5 : 0.6;
        high = 0.75;
        tilt = 0.3 * sin(t * 4);
        if (t > 1.15) be('run');
      } else if (state === 'under') {
        // it lies at his feet: he sits down on it, and looks for it everywhere
        goal = w.reach ? [w.behind(dog.x), 0.8] : [dog.x, 0];
        sit = 1;
        look = t < 0.6 ? 0.4 : 1.15 * sin((t - 0.6) * 2.6);
        high = t > 2.6 ? 0.7 : -0.1;
        tilt = t > 2.6 ? 0.34 : 0;
        if (t > 3.5) {
          wander(w);
          be('puzzle');
        }
      } else if (state === 'daze') {
        sit = 1;
        look = t < 0.9 ? 0.5 * sin(t * 26) * (1 - t) : 0.75;
        high = t < 0.9 ? 0 : 0.95;
        tilt = t > 0.9 ? 0.24 : 0;
        if (t > 10) {
          from = dog.x;
          be('run');
        }
      } else if (state === 'gaze') {
        sit = 1;
        look = 0.35;
        high = 1.15;
        tilt = 0.12 * sin(t * 0.9);
        if (!dark) {
          next = 0;
          wander(w);
          be('run');
        }
      } else if (state === 'wait') {
        sit = 1;
        high = 0.8;
      }

      if (aim !== null) {
        const d = aim - dog.x,
          want = Math.sign(d) * min(FAST, Math.abs(d) * 4 + 1.2);
        speed += within(want - speed, -PUSH * dt, PUSH * dt);
        dog.x += speed * dt;
        if (Math.abs(d) > 0.5) dog.way = Math.sign(d);
      } else if (state !== 'air') speed = near(speed, 0, dt, 12);
      dog.run = near(dog.run, clip(Math.abs(speed) / 5), dt, 14);
      dog.gait += dt * (4 + Math.abs(speed) * 1.5);
      dog.z = near(dog.z, w.z, dt, 5);
      dog.y = near(dog.y, w.ground(dog.x), dt, 16);
      dog.sit = near(dog.sit, sit, dt, 9);
      dog.crouch = near(dog.crouch, crouch, dt, 14);
      dog.look = near(dog.look, look, dt, 11);
      dog.high = near(dog.high, high, dt, 9);
      dog.tilt = near(dog.tilt, tilt, dt, 9);
      if (state !== 'air') dog.air = near(dog.air, 0, dt, 12);
      // the spot is quick, but not at once there
      spot.x = near(spot.x, goal[0], dt, 5);
      spot.y = near(spot.y, goal[1] + 0.12 * sin(since * 3 + spot.x), dt, 5);
      spot.light = near(spot.light, w.post || dark ? 0 : 1, dt, 6);
      return state;
    },
  };
  return me;
}
