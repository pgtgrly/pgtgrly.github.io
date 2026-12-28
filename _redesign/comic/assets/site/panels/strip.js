/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps, in one strip cut into narrow windows. Only one of them is in the strip at a time; for the next one every window is
// overprinted in the new inks.
import * as T from '../kit/three.min.js';
import { at, box } from '../kit/geo.js';
import { apps } from '../apps.js';
import { solid } from '../cast/gear.js';
import { P, tint } from '../pen.js';
import { game, spelling } from '../speller.js';
import { Chase } from './chase.js';
import { Letters, shelf } from './letters.js';
import { Prints } from './prints.js';
import { cam, flat, half } from './props.js';

const FOV = 22;
const TALL = 4.15; // how much of the world fits from floor to top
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
  const ledge = shelf();
  scene.add(ledge);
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

  // Cut one set of type and one set of printing blocks while the press
  // prepares the strip. Both sets of inks can compile together, even
  // when a different app has the opening page.
  const count = () => v.mids?.length || v.el.querySelectorAll('.win').length || 5;
  const first = apps.list.find((app) => app !== game);
  const print = first ? new Prints(first, count()) : null;
  const word = game && spelling(game).before ? new Letters() : null;
  for (const set of [print, word]) {
    if (!set) continue;
    set.panel = v;
    set.visible = false;
    scene.add(set);
  }
  let room = null;
  let play = nobody;
  const enter = (app) => {
    if (play !== nobody) play.visible = false;
    play = !app ? nobody : app === game && word ? word : (print ?? nobody);
    if (play === print) print.show(app);
    if (play !== nobody) play.visible = true;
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
    ledge.position.y = lift;
    room.size = 0.92 * Math.min(1, ((H * wide * 2) / count() / 1.02) * 1 + 0.1);
    if (play === nobody) enter(apps.app);
    else play.fit(room);
  };
  v.turn = (app, S) => {
    enter(app);
    if (!S.still) S.sound('rub');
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
    play.step(dt, S, t, S.point(v));
    chase.step(dt, S, t, { ...room, ready: play.ready, passed: (a, b) => play.passed(a, b, S) });
    ledge.visible = play === word || S.still;
    // In a still the runners would forever cover two letters. Put the
    // chase on the upper ledge and leave the penguin's space free.
    if (S.still && chase.x !== null) {
      const spare =
        play === word && word.fizz ? Math.min(3, Math.max(0, Math.floor(2 + (2 * word.at) / room.half))) : 3;
      const size = Math.min(0.57, room.half * 0.36);
      chase.all.forEach((piece, i) => {
        const k = 2 - i;
        piece.position.set(((k >= spare ? k + 1 : k) * 0.5 - 0.75) * room.half, room.top + 0.06, 0.14);
        piece.scale.multiplyScalar(size / room.size);
      });
    }
    if (play === print) print.follow(chase, t);
  };
  v.printed = (i, q) => play.printed(i, q);
  return v;
}
