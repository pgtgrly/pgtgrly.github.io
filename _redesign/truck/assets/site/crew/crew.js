/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch rides on the studio's roof and waves the traffic past; behind the other trucks he leans out when you sound the horn.
// Fetch nods on your own dashboard wherever you go. Both answer a tap.
import * as T from '../kit/three.min.js';
import { smooth as ease } from '../kit/shape.js';
import { STUDIO } from '../page.js';
import { botch } from './botch.js';
import { fetch } from './fetch.js';

const PEEK = 3.4; // seconds he stays out

export function crew(w) {
  const bot = botch();
  const dog = fetch();
  dog.group.traverse((o) => (o.castShadow = o.receiveShadow = false));
  w.cam.add(dog.group);

  const now = { act: null, left: 0, out: -9, barks: 0 };
  const act = (pose, seconds) => {
    now.act = pose;
    now.left = seconds;
  };

  // his place on the studio's roof, or just behind the edge of any other back board
  function stand() {
    const home = w.i === STUDIO;
    const k = w.t - now.out;
    const out = home ? 1 : ease(0, 0.35, k) * (1 - ease(PEEK - 0.5, PEEK, k));
    bot.group.visible = out > 0.01;
    if (!bot.group.visible) return;
    if (bot.group.parent !== w.cur) w.cur.add(bot.group);
    const { roof, y0, bh } = w.cur.userData;
    const half = w.WD / 2;
    const p = bot.group.position;
    if (home) p.set(half * (w.tall ? 0.74 : 0.77), roof + 0.015, w.tall ? -0.3 : -0.34);
    else if (w.tall) p.set(half * 0.6, y0 + bh + 0.42 - (1 - out) * 1.1, -0.34);
    else p.set(half - 0.36 + out * 0.62, y0 + bh - 0.62, -0.42);
    bot.group.rotation.y = home ? -0.12 : 0;
  }
  function pose(busy) {
    if (now.left > 0) return now.act;
    if (busy) return 'wobble';
    return w.i === STUDIO || w.tall ? 'flag' : 'lean';
  }

  const ray = new T.Raycaster();
  const spot = new T.Vector2();
  return {
    // how big they are, for the shape of this screen
    fit() {
      bot.group.removeFromParent();
      w.cam.add(dog.group);
      bot.group.scale.setScalar(w.WD * (w.tall ? 0.15 : 0.137));
      dog.group.scale.setScalar(w.tall ? 0.072 : 0.1);
    },
    // another truck in front
    met() {
      now.out = -9;
      now.left = 0;
      if (w.i !== STUDIO) return;
      act('wave', 2.2);
    },
    horn() {
      now.out = w.t;
      dog.knock(2.6);
      dog.puppet.feel('happy');
      now.barks = 1.4;
    },
    bang() {
      act('cover', 1.1);
      now.after = 'cheer';
    },
    // an app's plank is coming down: he shows where to look
    show() {
      act('point', 1.6);
      dog.knock(2.2);
      dog.puppet.feel('happy');
      now.barks = 1.2;
    },
    tap(x, y) {
      ray.setFromCamera(spot.set((x / w.vw) * 2 - 1, 1 - (y / w.vh) * 2), w.cam);
      for (const [name, group] of [
        ['dog', dog.group],
        ['robot', bot.group],
      ]) {
        if (!group.visible || !ray.intersectObject(group, true).length) continue;
        if (name === 'dog') {
          dog.knock(4);
          dog.puppet.feel('happy');
          now.barks = 1.6;
        } else act(now.act === 'cheer' && now.left > 0 ? 'wave' : 'cheer', 1.8);
        return name;
      }
      return null;
    },
    tick(dt, { shelf, busy }) {
      now.left -= dt;
      if (now.left <= 0 && now.after) {
        act(now.after, 2.6);
        now.after = null;
      }
      now.barks -= dt;
      if (now.barks <= 0) dog.puppet.feel(null);
      stand();
      if (bot.group.visible) bot.pose(pose(busy)).tick(dt);
      // The reading flap covers the dashboard on a narrow road. Fetch
      // gets to ride up on the roof beside Botch for the studio stop.
      const roof = w.tall && w.i === STUDIO;
      const seat = roof ? w.cur : w.cam;
      if (dog.group.parent !== seat) seat.add(dog.group);
      if (roof) {
        dog.group.scale.setScalar(w.WD * 0.142);
        dog.group.position.set(-w.WD * 0.375, w.cur.userData.roof + 0.012, -0.25);
        dog.group.rotation.y = 0.52;
      } else {
        const edge = Math.tan((w.FOV * Math.PI) / 360) * -shelf.z * w.cam.aspect;
        dog.group.scale.setScalar(w.tall ? 0.072 : 0.1);
        dog.group.position.set(-edge * (w.tall ? 0.76 : 0.82), shelf.y, shelf.z);
        dog.group.rotation.y = 0.75;
      }
      // he looks at the truck, and at you when you pull out
      dog.puppet.look(Math.min(0.9, w.x * 0.25), 0.1);
      dog.puppet.pose('stand');
      dog.tick(dt, {
        push: (w.calm ? 0 : w.bounce * 900) + w.jolt * 3 - w.brake * 6,
        lean: -w.wheel * 5,
        wind: Math.min(1, w.v / 24),
      });
    },
  };
}
