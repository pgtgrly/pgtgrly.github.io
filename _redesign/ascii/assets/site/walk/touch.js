/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a pointer and the keys do: look around, walk off, and touch things.
import * as T from '../kit/three.min.js';
import { clamp, mix } from '../kit/shape.js';
import { INK } from '../inks.js';
import { canvas, calm } from '../page.js';
import { shore } from '../place/ground.js';

const KEYS = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', ArrowLeft: 'left', ArrowRight: 'right' };
const NOWHERE = [-9, -9];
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
  let down = null;
  let looked = 0;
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

  canvas.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), far: 0 };
    w.home = false;
    if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
  });
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse') w.mouse = [e.clientX, e.clientY];
      if (!down) {
        const now = performance.now();
        if (e.target !== canvas || e.pointerType !== 'mouse' || now - looked < 120) return;
        looked = now;
        canvas.style.cursor = hit(e.clientX, e.clientY) ? 'pointer' : 'grab';
        return;
      }
      const [dx, dy] = [e.clientX - down.x, e.clientY - down.y];
      Object.assign(down, { x: e.clientX, y: e.clientY, far: down.far + Math.abs(dx) + Math.abs(dy) });
      const k = ((eyes.cam.fov * Math.PI) / 180 / w.vh) * 1.3;
      w.yaw += dx * k;
      w.spin = mix(w.spin, dx * k * 50, 0.3);
      if (e.pointerType === 'mouse') w.pitch = clamp(w.pitch + dy * k, -0.9, 0.9);
      if (calm) redraw();
    },
    { passive: true },
  );
  const up = (e) => {
    if (down && e.type === 'pointerup' && down.far < 8 && performance.now() - down.t < 700) {
      says.ring(down.x0, down.y0);
      const found = hit(down.x0, down.y0);
      if (found) things[found[0]](found[1]);
      else stone(down.x0, down.y0);
      if (calm) redraw(6);
    }
    down = null;
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  document.addEventListener('pointerleave', () => (w.mouse = NOWHERE));
  addEventListener('keydown', (e) => {
    const key = KEYS[e.code];
    if (!key || e.metaKey || e.ctrlKey || e.altKey) return;
    w.keys[key] = 1;
    w.home = false;
    if (calm) redraw(1);
  });
  addEventListener('keyup', (e) => {
    if (KEYS[e.code]) w.keys[KEYS[e.code]] = 0;
  });
  addEventListener('blur', () => (w.keys = {}));
  return {
    get held() {
      return !!down;
    },
  };
}
