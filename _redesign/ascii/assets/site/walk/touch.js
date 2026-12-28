/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A tap wakes things up or throws a stone into the sea.
import * as T from '../kit/three.min.js';
import { INK } from '../inks.js';
import { canvas, calm } from '../page.js';
import { shore } from '../place/ground.js';

// by how far you have walked: what is too far away to touch
const IN_REACH = {
  bomb: (s) => s > 2.3,
  boat: (s) => s > 0.9 && s < 2.6,
  whale: (s) => s > 1.2,
  tile: (s) => s > 2.3,
  mark: (s) => s > 2.3,
};

export function touch(w, redraw) {
  const { eyes, says } = w;
  const ray = new T.Raycaster();
  ray.layers.enable(1);
  const things = {
    letter: (g) => {
      g.userData.hop = 0;
      w.noise('letter');
    },
    sheep: (g) => {
      g.userData.hop = 0;
      says.say(g, 'baa', INK.main, 5);
      w.noise('baa');
    },
    boat: (g) => {
      says.say(g, 'ahoy', INK.main, 17);
      w.noise('horn');
    },
    tile: (g) => {
      says.say(g, 'pop', INK.gold, 5);
      w.noise('block');
    },
    mark: (g) => {
      w.hill.press();
      says.say(g, 'ding', INK.gold, 6);
      w.noise('letter');
    },
    whale: () => {
      w.life.breach();
      w.noise('splash');
    },
    bomb: () => w.light(),
    bot: () => w.crew.meet('bot'),
    dog: () => w.crew.meet('dog'),
  };
  const aim = (x, y) => ray.setFromCamera(new T.Vector2((x / w.vw) * 2 - 1, 1 - (y / w.vh) * 2), eyes.cam);
  const hot = [];
  const collect = () => {
    hot.length = 0;
    w.place.scene.traverseVisible((o) => o.userData.hot && hot.push(o));
  };
  function hit(x, y) {
    collect();
    aim(x, y);
    const s = w.at[0] + w.at[2];
    const first = ray
      .intersectObjects(hot, false)
      .find((q) => IN_REACH[q.object.userData.hot[0]]?.(s) !== false);
    return first?.object.userData.hot;
  }
  // nothing there: the gulls fly up, and if it was the sea a ring goes out
  function stone(x, y) {
    w.life.startle();
    w.noise('key');
    aim(x, y);
    const { origin, direction } = ray.ray;
    const t = -origin.y / direction.y;
    if (!(t > 0 && t < 400)) return;
    const at = origin.clone().addScaledVector(direction, t);
    if (at.x > shore(at.z)) w.ripple(at.x, at.z);
  }

  canvas.addEventListener('click', ({ clientX: x, clientY: y }) => {
    says.ring(x, y);
    const found = hit(x, y);
    if (found) things[found[0]](found[1]);
    else stone(x, y);
    if (calm) redraw(6);
  });
}
