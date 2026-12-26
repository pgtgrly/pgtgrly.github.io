/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps, in one strip cut into narrow windows. Only one of them is in the strip at a time; for the next one every window is
// rubbed out down to the paper and drawn again: pencil, pen, then the three plates.
import * as T from '../kit/three.min.js';
import { at, box } from '../kit/geo.js';
import { clamp } from '../kit/shape.js';
import { solid } from '../cast/gear.js';
import { P, tint } from '../pen.js';
import { game, spelling } from '../words.js';
import { Chase } from './chase.js';
import { Letters } from './letters.js';
import { Prints } from './prints.js';
import { cam, flat, half } from './props.js';

const FOV = 22;
const TALL = 4.15; // how much of the world fits from floor to top
const RUB = 0.32; // seconds to rub out one window
const NEXT = 0.05; // and the next one starts this much later

const nobody = {
  ready: true,
  fit() {},
  settle() {},
  hitBy() {},
  passed() {},
  step() {},
  printed: (i, q) => q,
};

export function strip(v) {
  const scene = new T.Scene();
  const c = cam(FOV, [0, 1.6, 9], [0, 1.6, 0]);
  const chase = new Chase(scene);
  scene.add(
    solid(P(at(box(40, 0.5, 4), 0, -0.25, 0), tint(10, 0, 0), { id: 11 })),
    flat(
      40,
      18,
      'float g=clamp((q.y+1.5)/6.,0.,1.),h=.55*abs(fract(q.x*.23)-.5)+.3*abs(fract(q.x*.61+.3)-.5)+.1*vn(q*3.),e=h*2.2-.35;c=mix(vec3(.10,0.,.02),vec3(.62,.04,0.),g);if(q.y<e){c=vn(q*vec2(1.6,5.))>.62?vec3(.5,.1,0.):vec3(.22,0.,0.);if(e-q.y<.04)K=1.;}',
      -5,
      1.6,
    ),
  );
  Object.assign(v, {
    scene,
    cam: c,
    sun: [-0.5, 0.95, 0.75],
    span: 4.2,
    at: [0, 1.3, 0],
    line: 2.3,
    anchor: {},
  });

  const kept = new Map(); // each app is built the first time it is asked for
  const count = () => v.mids?.length || 5;
  const build = (app) => {
    if (!app) return nobody;
    if (!kept.has(app)) {
      const set = app === game && spelling(app).before ? new Letters() : new Prints(app, count());
      set.panel = v;
      kept.set(app, set);
    }
    return kept.get(app);
  };
  let room = null;
  let play = nobody;
  let coming = null; // { app, left } while the old one is being rubbed out
  const enter = (app) => {
    if (play !== nobody) scene.remove(play);
    play = build(app);
    if (play !== nobody) scene.add(play);
    if (room) play.fit(room);
  };

  v.fit = (w, h) => {
    const wide = w / h;
    const d = (TALL / 2 / half(FOV)) * Math.max(1, 0.8 / wide);
    const H = d * half(FOV);
    c.position.set(0, H - 0.35, d);
    c.lookAt(0, H - 0.35, 0);
    const across = (k) => (k - 0.5) * 2 * H * wide;
    const lift = 2 * H - TALL;
    room = { half: H * wide, lift, top: lift + 2.6, xs: v.mids.map(across), cuts: v.gut.map(across) };
    room.size = 0.92 * Math.min(1, ((H * wide * 2) / count() / 1.02) * 1 + 0.1);
    if (play === nobody) enter(game);
    else play.fit(room);
  };
  /* the next app, please. Tells when the paper is empty, so that the words can change with it */
  v.turn = (app, S) => {
    if (!room || S.still) {
      enter(app);
      return null;
    }
    S.sound('rub');
    return new Promise((done) => {
      coming?.done();
      coming = { app, left: 0, done };
    });
  };
  v.tap = (ray, S) => {
    play.hitBy(ray);
    S.sound('pop');
  };
  // for a picture that holds still: everything has landed, and the chase will be half way after so many more steps
  v.skip = (S, steps) => {
    S.spell(S.fuse !== 'out');
    play.settle(S);
    chase.show(room.half * 0.62, S.still ? 0 : steps);
  };
  v.step = (dt, S, t) => {
    if (coming) {
      coming.left += dt;
      if (coming.left > RUB + NEXT * count()) {
        enter(coming.app);
        v.age = 0;
        coming.done();
        coming = null;
      }
    }
    play.step(dt, S, t, S.point(v));
    chase.step(dt, S, t, { ...room, ready: play.ready, passed: (a, b) => play.passed(a, b, S) });
  };
  v.printed = (i, q) =>
    coming ? Math.min(q, clamp(1 - (coming.left - i * NEXT) / RUB)) : play.printed(i, q);
  return v;
}
