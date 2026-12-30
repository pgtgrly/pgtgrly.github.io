/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's spread: its mark, folded, with its two at work on it, and in front of it the ice where the next app is being made.
import { V } from './kit/geo.js';
import { still, signal } from './page.js';
import { smooth } from './kit/shape.js';
import { apps } from './apps.js';
import { game, guest, tiles } from './speller.js';
import { Pop, PI, sp, spring } from './pop.js';
import { bomb } from './bomb.js';
import { Blast, crumbs } from './blast.js';
import { dog } from './dog.js';
import { fizz } from './fizz.js';
import { letters } from './letters.js';
import { floe, sky, snow } from './snow.js';
import { mood } from './mood.js';
import { robot } from './robot.js';
import { standing } from './standing.js';

// where everything stands, on a wide book and on the tall one a phone gets
const WIDE = {
    bomb: [-4.6, 0.74],
    ice: { wide: 9.4, back: -3.5, mid: -2.95, front: 1.5 },
    letters: { z: 0.75, wide: 15 },
    fizz: { x: -7.3, z: 1.7, s: 0.66 },
    robot: { x: 6.2, z: -3.7, s: 1.12, lean: 0.06 },
    dog: { x: 3.1, z: -0.75, s: 0.9, lean: 0.08, slit: 2.5, back: 1.5 },
    mark: { x: -2.75, z: -0.35, high: 7.25, lean: 0.21 },
    high: 5.2,
  },
  TALL = {
    bomb: [-5.4, 0.72],
    ice: { wide: 7.1, back: -3.6, mid: -2.6, front: 2.89 },
    letters: { z: 2, wide: 13.85 },
    fizz: { x: -5.1, z: 0.85, s: 0.8 },
    robot: { x: 5.1, z: -3.2, s: 1.13, lean: 0.3 },
    dog: { x: 0.6, z: -0.15, s: 1.02, lean: 0.24, slit: 2.2, back: 1.1 },
    mark: { x: -3.48, z: -0.16, high: 6.21, lean: 0.23 },
    high: 7,
  };

// Somebody pulls the strip after a while, even if no visitor does
const patience = (p) => {
  let time = 0;
  p.each((f, dt) => {
    if (p.waited || f.th < PI - 0.05 || !p.home()) return;
    time += dt;
    if (p.goals.wait != null || p.wait > 0.1) p.waited = true;
    else if (time > 4.5 && p.state === 'whole') {
      p.waited = true;
      p.goals.wait = 1;
    }
  });
};

export function studio(w) {
  const p = new Pop(w, 'studio'),
    at = w.tight ? TALL : WIDE,
    [zBomb, K] = at.bomb,
    gone = [sp(), sp(), sp()], // the ice and all that is on it: how far it is under the page
    under = (i) => gone[i].x;
  Object.assign(p, { state: 'whole', when: 0, hot: 0, home: () => !apps.app || apps.app === game });

  p.each((f, dt) => {
    // the ice goes first at the front; it comes back from the back
    gone.forEach((o, i) => {
      const go = p.home() ? 0 : 1;
      p.since = (p.since ?? 9) + dt / 3;
      if (still) {
        o.x = go;
        o.v = 0;
      } else if (p.since > (go ? 2 - i : i + 2) * 0.12) spring(o, go, dt, go ? 90 : 70, go ? 19 : 9);
      if (o.x > 1) o.x = 1;
    });
  });
  const mark = bomb(p, zBomb, K),
    fold = snow(p, at.ice, under),
    row = tiles.length ? letters(p, at.letters, () => under(2)) : null,
    bird = guest === 'fizz' ? fizz(p, fold, at.fizz, () => under(1)) : null,
    others = standing(p, at.mark),
    robo = robot(p, {
      ...at.robot,
      star: () =>
        !p.home() || p.state === 'gone' ? null : V(-0.42, -0.32, 0.2).applyMatrix4(mark.end.matrix),
    }),
    hound = dog(p, { ...at.dog, strip: 'Tap the strip' }),
    blast = new Blast(p, w, mark, zBomb, at.ice.front + 0.7, () => under(0)),
    onRobot = crumbs(
      p,
      () => robo.meshes[0].matrix,
      (r) => [(r() - 0.5) * 2.2, 2.36, (r() - 0.5) * 1.3],
      3,
    ),
    onDog = crumbs(
      p,
      () => hound.back(),
      (r) => [(r() - 0.5) * 1.2, 1.42, (r() - 0.5) * 1.1],
      8,
    );

  mood(p, robo, hound);

  // the fuse
  p.bang = () => {
    if (p.state === 'gone' || !p.home()) return;
    p.state = 'gone';
    p.when = 0;
    if (bird) bird.dizzy = 1;
    w.shake(1);
    w.thump = 1;
    p.waited = true;
    p.goals.wait = 1;
    row?.burst(w.tight ? 7 : 5.2);
    blast.go();
    onRobot.lie = onDog.lie = true;
    w.sound?.('bang');
  };
  p.each((f, dt) => {
    const flat = f.th < PI - 0.25;
    if (p.state === 'whole') {
      if (p.pull > 0.93 && !flat) {
        if (p.home()) {
          p.state = 'lit';
          p.when = 0;
          w.sound?.('fuse');
        } else p.goals.pull = 0;
      }
    } else if (flat) {
      p.state = 'whole';
      p.pull = 0;
      p.used = true;
    }
    p.hot = p.state === 'lit' ? smooth(0, 0.5, p.when) : 0;
    if (p.state === 'lit' && p.when > 0.75) p.bang();
    if (p.state === 'gone') p.pull = Math.max(0, p.pull - dt * 1.5);
    if (blast.step(dt)) {
      p.state = 'whole';
      p.pull = 0;
      p.used = true;
      p.shake.v += 6;
      w.quiver(0.5);
    }
  });
  if (tiles.length) patience(p);

  // what a touch does
  p.hop = (what) => {
    if (what === 'fizz') {
      bird?.hop();
      row?.all(3);
    } else if (what === 'dog') {
      hound.touch();
      onDog.lie = false;
    } else if (what === 'robot') {
      robo.touch();
      robo.glad = 1.6;
      onRobot.lie = false;
    } else if (what === 'mark') others.nudge();
    else row?.hop(what);
    w.sound?.(what === 'dog' ? 'bark' : 'card');
  };
  for (const m of robo.meshes) p.handle(m, { kind: 'press', tile: 'robot' });
  p.press = (ch) => {
    const i = ch.length === 1 && row ? row.find(ch) : -1;
    if (i >= 0) p.hop(i);
  };
  // another app: the ice goes down through its slits, and the app's own picture comes up
  let here = true;
  const update = (app) => {
    p.state = 'whole';
    p.pull = p.hot = p.when = 0;
    p.goals.pull = 0;
    // from one of the others to the next, the ice stays on its way down
    if (p.home() !== here) p.since = 0;
    here = p.home();
    onDog.lie = onRobot.lie = false;
    others.show(p.home() ? null : app, apps.at);
  };
  if (!p.home()) update(apps.app);
  const stop = apps.onFrame(({ app }) => {
    w.sound?.('change');
    p.tugs = 0.9;
    p.used = true;
    robo.touch();
    update(app);
  });
  signal.addEventListener('abort', stop, { once: true });
  p.finish = () => {
    if (p.waited || !tiles.length) return;
    p.waited = true;
    p.wait = 1;
    row.finish();
    bird?.finish();
  };
  p.print = (x, PW, PH) => {
    sky(x, p, { PW, PH }, { bomb: zBomb - 0.6, end: at.ice.front + 0.9 });
    if (game && p.home()) floe(x, p, at.ice);
  };
  return p;
}
