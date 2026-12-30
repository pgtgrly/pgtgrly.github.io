/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name is a key. It slides into a lock that is cut open, thirteen pins ride over its letters until they all part at one line,
// and then the page itself, which is the barrel, can turn.
import { card } from './stage/card.js';
import { ahead } from './stage/ahead.js';
import { level } from './stage/levels.js';
import { surface } from './surface.js';
import { apps } from './apps.js';
import { clip, ease, min, max, abs, sin, exp, mix } from './art.js';
import { drive } from './drive.js';
import { metal, mat } from './metal.js';
import { forge } from './forge.js';
import { finishes } from './finish.js';
import * as lock from './lock.js';
import { picking } from './picking.js';
import { sides } from './sides.js';
import { makeParts } from './parts.js';
import { makeBotch, makeFetch, makeCord } from './folk.js';

const noise = (name) => document.dispatchEvent(new CustomEvent('noise', { detail: name }));
const query = new URLSearchParams(location.search);
const canvas = document.querySelector('canvas.world');
const held = query.has('u');
if (await surface(canvas, { colour: false, preserveDrawingBuffer: held }))
  start().catch((error) => {
    document.documentElement.classList.remove('lit', 'developing');
    console.error(error);
  });

async function start() {
  const gl = canvas.getContext('webgl2'),
    kit = card(gl),
    b = metal(kit),
    fire = forge(kit);
  await Promise.all([kit.ready(), document.fonts.load("900 30px 'Piazzolla'").catch(() => {})]);
  const next = ahead(),
    pick = picking((what) => !held && noise(what));
  const count = ['[data-stop="chime"] li', '[data-stop="writing"] li'].map(
    (q) => document.querySelectorAll(q).length,
  );
  const blow = { x: 0, y: 0, far: 0, hard: 0 };
  let own = null,
    folk = null,
    parts = null,
    grain = null,
    made = 0,
    book = null,
    round = null,
    near = -1;
  const strike = (x, y, hard) => Object.assign(blow, { x, y, far: 0, hard });

  const plan = {
    nudge: 0,
    size(s) {
      const { W, H } = s;
      // how many px of the window one unit of the key takes at the first stop, and where its middle is
      const low = H < 520 && W > H;
      s.unit = low
        ? min((H * 0.56) / 292, (W * 0.5) / 344)
        : min((W * 0.93) / 344, (H * (W > H ? 0.6 : 0.42)) / 292);
      s.high = low ? H * 0.02 : W > H ? -H * 0.035 : -H * 0.055;
      s.near = H / 2 / lock.SHEAR; // the same, when the barrel fills the window
      const full = level.now === 'full',
        page = full ? 2048 : 1024;
      grain ??= b.grain = fire.grain(finishes, full ? 512 : 256);
      const fine = min(3, max(s.unit * s.sharp * 1.25, s.sharp * min(W / 360, H / 700)));
      if (!parts || fine > made * 1.2 || fine < made * 0.55) {
        book?.drop();
        book = fire.book(page, 2);
        own = lock.make(book, fine);
        parts = makeParts(book, fine);
        folk = { botch: makeBotch(book, fine), fetch: makeFetch(book, fine), cord: makeCord(book, fine) };
        book.dry();
        made = fine;
      }
      round ??= sides(b, fire, next, [0, count[0], 0, count[1]], gl);
      round.size(s, parts, folk, page, full ? 2 : 1);
    },
    level(now, s) {
      plan.size(s);
    },
    // Where the barrel is: far away at the first stop and at the last, and between them it fills the window
    camera(s) {
      const out = s.u < 1 ? s.u : s.u > 3 ? min(1, max(0, 4 - s.u)) : 1,
        dive = ease(clip((out - 0.02) / 0.46)),
        k = Math.pow(s.unit / s.near, 1 - dive);
      return { k, dive, y: (s.high * (1 - dive)) / k, z: s.eye * (1 - 1 / k) };
    },
    // the words of the first side stand on the housing, which stays where it is while the barrel turns
    words(s, i) {
      if (i && i !== 4) return null;
      if (i === 4) return { seen: s.u > 3.86, transform: '' };
      const c = plan.camera(s),
        r = c.k / (s.unit / s.near);
      return {
        seen: s.u < 0.5,
        transform: c.dive
          ? `translate(0,${(c.y * c.k - s.high * r).toFixed(2)}px) scale(${r.toFixed(4)})`
          : '',
        origin: `50% ${s.H / 2}px`,
      };
    },
    jump(s) {
      next.now((job) => abs(job.at - s.u) < 1);
      if (s.calm || !query.has('since') || s.u > 0.5) pick.rest();
      else {
        pick.begin();
        for (let t = +query.get('since'); t > 0; t -= 1 / 60) pick.step(1 / 60);
      }
      round.set.forEach((k) => (s.calm ? k?.scene?.done() : k?.scene?.start()));
    },
    step(s, dt) {
      next.go(s.u);
      pick.step(dt);
      plan.nudge = s.u < 0.03 ? pick.nudge : 0;
      if (blow.hard > 0.004) {
        blow.far += dt * 900;
        blow.hard *= exp(-dt * 3.2);
      } else blow.hard = 0;
      const i = Math.round(s.u);
      round.set.forEach((k, j) => {
        if (!k?.scene || abs(s.u - j) > 0.62) return;
        if (near !== i && i === j && !s.held && !s.calm) k.scene.start();
        k.scene.step(dt, () => !held && noise(j === 1 ? 'toll' : 'pluck'), s);
      });
      near = i;
    },
    draw(s) {
      const { W, H, u } = s,
        c = plan.camera(s),
        l = b.light,
        first = 1 - clip(c.dive * 1.5),
        wide = min(W, H * 1.25);
      const sway = s.calm ? 0 : sin(s.t * 0.31) * 0.03 + sin(s.t * 0.83) * 0.008;
      l.view[3] = sway * 0.6 + s.kick * 0.5 + (s.turned % 1) * 0.02;
      b.begin(W, H, s.eye);
      // the bright keyhole: on the name at first, later beside the words
      const view = round.eye(s);
      const [bx, by, big] =
        first > 0
          ? [mix(view[0], 0, first), mix(view[1], s.high, first), mix(view[2], wide * 0.74, first)]
          : view;
      const lit = first > 0 ? mix(1, pick.light, first) : 1;
      l.beam = [bx + sway * wide * 1.4, by, big * (0.55 + 0.45 * lit), 0.95 * (0.7 + 0.3 * lit)];
      l.mood = [0.95, mix(0.3, 0.5, first) * lit, 0.75, 0.0005];
      l.far_[3] = c.z;
      const ring = round.shiver(s);
      l.wave = blow.hard ? [blow.x, blow.y, blow.far, blow.hard] : (ring ?? [0, 0, 0, 0]);
      gl.clearColor(0.03, 0.02, 0.06, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (u < 4.0001) round.draw(s, c, () => barrel(s));
      if (c.dive < 0.985) {
        // the housing stands a little in front, and passes the eye first
        b.m = mat.mul(mat.move(0, c.y, c.z + s.eye * 0.5 * c.dive * c.dive), mat.size(s.near));
        lock.housing(b, own, {
          wide: (W / 2 / s.unit) * 1.04,
          rise: (H / s.unit) * 0.62,
          up: pick.up,
          reach: pick.reach,
          bright: (pick.lit ?? 1) * clip(1 - c.dive * 5),
          flash: pick.flash,
          star: pick.star,
        });
      }
      b.flush();
    },
    // a finger: on the first side it picks the lock. Everywhere the blow runs through the metal
    tap(s, x, y) {
      const X = x - s.W / 2,
        Y = y - s.H / 2;
      strike(X, Y, 0.5);
      if (s.u < 0.3 || abs(s.u - 4) < 0.3) return void pick.pick(X / s.unit, (Y - s.high) / s.unit);
      const i = Math.round(s.u);
      const k = round.set[i];
      if (k?.scene) k.scene.tap(...round.inside(s, i, x, y));
    },
    press(s, i) {
      if (i === 0) {
        const at = pick.next();
        return strike(at.x * s.unit, s.high + at.y * s.unit, 0.5);
      }
      const k = round.set[i];
      if (k?.scene) {
        k.scene.tap(0, 40);
        const [x, y] = round.middle(s, i);
        strike(x, y, 0.4);
      }
    },
    change() {
      round.set[2].scene.app(apps.app);
    },
  };
  function barrel(s) {
    b.within(mat.size(s.near), () =>
      lock.barrel(b, own, {
        wide: (s.W / 2 / min(s.unit, s.near)) * 1.3,
        away: pick.away + pick.shake,
        up: pick.up,
      }),
    );
  }
  if (!held) pick.begin();
  await drive(gl, canvas, plan);
}
