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
import { door, opening } from './door.js';
import { garden, makeGarden } from './garden.js';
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
    made = 0,
    book = null,
    round = null,
    near = -1,
    grown = null; // the garden, once it is painted
  const night = garden();
  const strike = (x, y, hard) => Object.assign(blow, { x, y, far: 0, hard });

  const plan = {
    nudge: 0,
    size(s) {
      const { W, H } = s;
      // how many px of the window one unit of the key takes at the first stop, and where its middle is
      const low = H < 520 && W > H;
      s.wide = W > H * 1.2;
      s.unit = low
        ? min((H * 0.56) / 292, (W * 0.5) / 344)
        : s.wide
          ? min((W * 0.93) / 344, (H * 0.6) / 292)
          : // the springs end below the menu
            min((W * 0.93) / 344, (H * 0.42) / 292, (H * 0.445 - 102) / 268);
      s.high = low ? H * 0.02 : s.wide ? -H * 0.035 : -H * 0.055;
      s.near = H / 2 / lock.SHEAR; // the same, when the barrel fills the window
      const full = level.now === 'full',
        page = full ? 2048 : 1024;
      const fine = min(3, max(s.unit * s.sharp * 1.25, s.sharp * min(W / 360, H / 700)));
      if (!own || fine > made * 1.2 || fine < made * 0.55) {
        const fresh = fire.book(page, 2),
          set = [lock.make(fresh, fine), fresh.waiting, makeParts(fresh, fine)],
          crew = {
            botch: makeBotch(fresh, fine),
            fetch: makeFetch(fresh, fine),
            cord: makeCord(fresh, fine),
          };
        const use = () => {
          book?.drop();
          [book, own, parts, folk] = [fresh, set[0], set[2], crew];
          round?.crew(parts, folk);
        };
        made = fine;
        if (!own) {
          use();
          plan.first = function* () {
            b.grain = yield* fire.grain(finishes, full ? 512 : 256);
            yield* fresh.work(set[1]);
          };
        }
        // with another size the old sheets serve until the new ones are ready
        next.add(
          function* () {
            yield* fresh.work();
            if (made !== fine) fresh.drop();
            else if (own !== set[0]) use();
          },
          { at: 0 },
        );
      }
      round ??= sides(b, fire, next, [0, count[0], 0, count[1]], gl);
      round.crew(parts, folk);
      round.size(s, page, full ? 2 : 1);
      // the garden is painted for this window
      const f = s.frames[5],
        g = min(H / 820, W / 300),
        line = f.h * (W > H ? 0.5 : 0.62);
      s.garden = { unit: g, line: line / g };
      const key = `${Math.round(W / g)} ${Math.round(H / g)} ${full}`;
      if (grown?.key !== key) {
        const old = grown,
          fresh = { key, o: null };
        grown = fresh;
        next.add(
          function* () {
            if (grown !== fresh) return;
            old?.book?.drop();
            const album = (fresh.book = fire.book(page, 2));
            fresh.o = yield* makeGarden(album, min(3, g * s.sharp), {
              w: (W / g) * 1.04,
              h: H / g,
              line: line / g,
              moon: [min(W / g / 2 - 90, 190) * (W > H ? 1 : 0.9), (line / g) * 0.42],
            });
            album.dry();
          },
          { at: 4.4 },
        );
      }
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
      if (i === 4)
        return {
          seen: s.u > 3.8 && s.u < 4.2,
          transform: '',
          faint: min(clip((s.u - 3.84) / 0.1), clip((4.16 - s.u) / 0.1)),
        };
      if (i === 5) return { seen: s.u > 4.6, transform: '', faint: clip((s.u - 4.66) / 0.24) };
      if (i) return null;
      const c = plan.camera(s),
        r = c.k / (s.unit / s.near);
      // in a wide window they stand beside the key, and go with it
      if (s.wide)
        return {
          turns: true,
          rest: !c.dive,
          after: `translate(0,${((-s.high * s.near) / s.unit).toFixed(2)}px) scale(${(s.near / s.unit).toFixed(4)})`,
        };
      return {
        seen: s.u < 0.5,
        transform: c.dive
          ? `translate(0,${(c.y * c.k - s.high * r).toFixed(2)}px) scale(${r.toFixed(4)})`
          : '',
        origin: `50% ${s.H / 2}px`,
      };
    },
    jump(s) {
      next.now((job) => !job.at || abs(job.at - s.u) < 1 || s.u > 4);
      if (s.calm) night.still(pick.set);
      else night.begin(pick.set);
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
      round.step(dt);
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
      if (s.u > 4) {
        if (near < 5 && i === 5 && !s.held && !s.calm) night.begin(pick.set);
        if (s.u > 4.5) night.step(dt);
      }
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
          ? [mix(view[0], 0, first), mix(view[1], s.high, first), mix(view[2], wide * 0.84, first)]
          : view;
      const lit = first > 0 ? mix(1, pick.light, first) : 1;
      l.beam = [bx + sway * wide * 1.4, by, big * (0.55 + 0.45 * lit), 0.95 * (0.7 + 0.3 * lit)];
      l.mood = [0.95, mix(0.3, 0.6, first) * lit, 0.75, 0.0005];
      l.far_[3] = c.z;
      const ring = round.shiver(s);
      l.wave = blow.hard ? [blow.x, blow.y, blow.far, blow.hard] : (ring ?? [0, 0, 0, 0]);
      gl.clearColor(0.03, 0.02, 0.06, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (u > 4) return outside(s, c);
      round.draw(s, c, () => barrel(s));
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
      if (s.u > 4.4) return void night.tap();
      if (s.u < 0.3 || abs(s.u - 4) < 0.3) return void pick.pick(X / s.unit, (Y - s.high) / s.unit);
      const i = Math.round(s.u);
      const k = round.set[i];
      if (k?.scene && !k.scene.tap(...round.inside(s, i, x, y))) {
        round.mark(s, i, x, y);
        noise('star');
      }
    },
    press(s, i) {
      if (i === 0) {
        const at = pick.next();
        return strike(at.x * s.unit, s.high + at.y * s.unit, 0.5);
      }
      if (i === 5) {
        noise('cat');
        return night.tap();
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
  // the last way: the two halves swing open, and the eye goes through
  function outside(s, c) {
    const { W, H, u } = s,
      w = u - 4,
      o = opening(w, s.eye / c.k),
      l = b.light;
    if (o.swing > 0 && grown?.o) {
      l.beam = [-W * 0.1, H * 0.02, min(W, H) * 0.9, 0.35];
      l.mood = [1.15, 0.62, 1.5, 0.00004];
      l.wave = [0, 0, 0, 0];
      night.draw(b, grown.o, folk, s, {
        ...s.garden,
        far: o.far,
        down: u >= 5 ? s.inside : 0,
        light: mix(0.72, 1, clip(w * 1.6)),
        calm: s.calm,
        t: s.t,
        marks: round.marks.length,
      });
    }
    if (o.at < 40) return b.flush();
    b.flush();
    l.beam = [0, s.high, min(W, H * 1.25) * 0.74, 0.95 * (1 - ease(w * 1.6))];
    l.mood = [mix(0.95, 0.8, w), mix(0.5, 0.2, clip(w * 1.5)), mix(0.75, 1.15, clip(w * 3)), 0.0003];
    l.far_[3] = s.eye - o.at;
    door(b, own, parts, s, {
      swing: o.swing,
      at: o.at,
      y: c.y,
      size: s.near,
      wide: (W / 2 / s.unit) * 1.04,
      rise: (H / s.unit) * 0.62,
      pick,
    });
    // before it gives, moonlight stands in the crack
    if (o.crack > 0 && o.swing < 0.16) {
      b.m = mat.flat();
      b.glow(0, 0, H * 1.5, 34 * o.crack, {
        turn: Math.PI / 2,
        thread: 1,
        ink: [0.6, 0.8, 1],
        alpha: 0.7 * o.crack,
      });
      b.glow(0, 0, H * 1.5, 5 * o.crack, {
        turn: Math.PI / 2,
        thread: 1,
        ink: [0.9, 0.97, 1],
        alpha: 1.6 * o.crack,
      });
    }
    b.flush();
  }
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
