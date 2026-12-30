/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lamplighters' round: Botch rides the ladder along the end wall with his pole, Fetch pushes it.
// When another app is asked for they roll to the other side of its picture. When somebody wants the fuse lit, that is his job.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { apps } from './apps.js';
import { RH, XE } from './light.js';
import { state } from './state.js';
import { still } from './main.js';
import { ans, bot, cam, dog, narrow, raised, scene, P } from './room.js';
import { lit } from './bomb.js';
import { place } from './pics.js';
import { ladder, solid } from './timber.js';
import { sound } from './noises.js';
import { p1 } from './stand.js';
import { ptr } from './pointing.js';

const HIGH = narrow ? 9.6 : 7.2, // the ladder
  RUN = 1.75,
  STEP = narrow ? 6.1 + raised * RH : 4.3, // where he stands on it
  SIZE = narrow ? 0.64 : 1.05,
  POLE = 3.98; // how long his pole is, for a robot of size 1
// along the wall: by the fuse, and on the other side of the picture. Beside each, where the dog waits: along, up, out from the wall
const STOPS = narrow
  ? [
      { x: 9.42, wait: [8.4, 0, 2.05] },
      { x: 4.98, wait: [6.1, 0, 2.05] },
    ]
  : [
      { x: 13.75, wait: [12.95, 0, 2.05] },
      { x: 6.95, wait: [8.1, 0.535, 0.46] },
    ];
const { b: disc } = P.pics[2].where,
  fuse = place('E', disc.x + disc.s * 0.234, disc.y + disc.s * 0.258, 0.4);

const car = new T.Group();
car.add(new T.Mesh(ladder(HIGH, RUN, HIGH - 0.23, narrow ? STEP - 0.45 : 0), solid()));
scene.add(car);
let x = STOPS[0].x,
  v = 0,
  beat = 0,
  rolling = false,
  reach = 0, // how far the pole has got to the fuse
  rest = 1; // how settled the dog is

const hand = new T.Vector3(),
  to = new T.Vector3(),
  UP = new T.Vector3(0, 1, 0),
  want = new T.Quaternion(),
  home = new T.Quaternion();
// the pole slides through his hand until its flame is at the fuse
function point(dt) {
  reach = clamp(reach + dt * (lit != null ? 2.6 : -2));
  const pole = bot.joints.pole,
    k = smooth(0, 1, reach);
  pole.position.y = pole.userData.home.y;
  if (!k) return;
  bot.group.updateMatrixWorld(true);
  pole.parent.getWorldQuaternion(home);
  pole.getWorldPosition(hand);
  to.copy(fuse).sub(hand);
  const far = to.length() / SIZE;
  want.setFromUnitVectors(UP, to.normalize()).premultiply(home.invert());
  pole.quaternion.slerp(want, k);
  pole.position.addScaledVector(to.set(0, 1, 0).applyQuaternion(pole.quaternion), (far - POLE) * k);
}
// the dog pushes while it rolls, and sits down beside it when it stands
function push(dt, way, moving) {
  const d = dog.group,
    [along, up, out] = STOPS[apps.at % 2].wait;
  rest = clamp(rest + dt * (moving ? -4 : 1.6));
  const k = smooth(0, 1, rest);
  d.position.set(
    XE - mix(0.95 + RUN * 0.62, out, k),
    mix(0, up, k) + Math.sin(k * Math.PI) * 0.35,
    0.3 + mix(x - way * 0.95, along, k),
  );
  d.rotation.set(0, mix(way > 0 ? 0 : -Math.PI, -Math.PI / 2 - way * 0.35, k), 0);
  d.scale.setScalar(SIZE * 0.95);
  dog.joints.load.visible = false;
}

// one step of time while the end wall is in sight
export function round(dt) {
  const seen = state.u > 1.15 && state.u < 2.85 && ans.k < 0.5,
    goal = STOPS[apps.at % 2].x,
    since = state.bangAt >= 0 ? state.time - state.bangAt : 9;
  car.visible = bot.group.visible = dog.group.visible = seen;
  if (!seen) return;
  v = clamp(v + ((goal - x) * 9 - v * 5) * dt, -5.2, 5.2);
  x = still ? goal : x + v * dt;
  const moving = !still && Math.abs(v) > 0.25,
    way = moving ? Math.sign(v) : apps.at % 2 ? -1 : 1;
  if (moving && !rolling) sound.play('roll');
  rolling = moving;
  beat += dt;
  // the wall faces -x: along it is z, out of it is -x
  car.position.set(XE, 0, 0.3 + x);
  car.rotation.set(0, -Math.PI / 2, -v * 0.004);
  const g = bot.group;
  g.position.set(XE - 0.42 - RUN * (1 - STEP / HIGH), STEP + 0.04, 0.3 + x);
  g.rotation.set(0, -Math.PI / 2 + (moving ? way * 0.5 : 0.25), v * 0.03);
  g.scale.setScalar(SIZE);
  push(dt, way, moving);
  const happy = state.pat > 0.1,
    waves = beat % 11 < 2.4 && since > 6 && !moving;
  bot.pose(since < 1.5 ? 'duck' : lit != null ? 'light' : happy ? 'cheer' : waves ? 'wave' : 'pole');
  dog.pose(moving ? 'push' : since < 2 || happy ? 'bow' : 'sit');
  // both look at whoever is looking
  for (const who of [bot, dog]) {
    p1.copy(who.group.position);
    p1.y += 1.2 * SIZE;
    p1.project(cam);
    who.x = ((p1.x + 1) / 2) * state.W;
    who.y = ((1 - p1.y) / 2) * state.H;
    if (who === bot && lit != null) who.look(0, 0.5);
    else if (ptr.in) who.look(((ptr.x - who.x) / state.W) * 2, ((who.y - ptr.y) / state.H) * 1.4);
    else who.look(Math.sin(state.time * 0.4 + who.x) * 0.3, 0.1);
    if (still) who.pose(who.now, { snap: true });
    else who.tick(dt);
  }
  point(still ? 1 : dt);
}
