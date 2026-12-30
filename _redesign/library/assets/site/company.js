/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Who else is here, and what they do all night.
import { state } from './state.js';
import { clamp, mix } from './kit/shape.js';
import { DOOR } from './hall.js';
import { BAY, WIDE, Y1, XE, TX, TZ } from './light.js';
import { still } from './main.js';
import { apps } from './apps.js';
import { guest, cam, narrow, P, flock, bot, dog, fizz, mo, mike, hoist, mid, ans } from './room.js';
import { p1 } from './stand.js';
import { ptr } from './pointing.js';
import { round } from './round.js';

// the little lift for books, in the tower
const LIFT = [TX + (narrow ? 1.5 : 2.45), narrow ? 6.4 : 4.2, TZ - 0.2];
// where Fetch waits at each stop: x, y, z, which way he faces, how big, and how. At the studio's wall he has work to do: see round.js
const POSTS = [
  {
    at: narrow ? [mid + 1.72, 0, 5.5] : [5.5, 0, 1.25],
    turn: narrow ? -0.35 : -0.25,
    size: narrow ? 0.5 : 0.62,
    how: 'sit',
    load: true,
  },
  { at: [3.4, 0.535, WIDE - 0.42], turn: Math.PI + 0.35, size: 0.6, how: 'stand', load: false },
  null,
  {
    at: [LIFT[0] - 0.12, LIFT[1], LIFT[2] - 0.16],
    turn: Math.PI + 0.5,
    lean: 0.5,
    size: 0.8,
    how: 'sit',
    load: false,
  },
  narrow
    ? { at: [15.2, 0, 1.5], turn: -0.3, size: 0.6, how: 'sit', load: false } // on the floor, clear of the words
    : { at: [9.35, Y1 + 0.26, 0.62], turn: 0.4, size: 0.62, how: 'sniff', load: false },
  { at: [DOOR * BAY + 0.3, 0.47, -2.86], turn: 0.62, size: 0.44, how: 'sit', load: false },
];
let scared = 0;
function wait(dt) {
  const i = Math.round(state.u),
    post = POSTS[i],
    g = dog.group;
  bot.group.visible = false;
  state.pat = Math.max(0, state.pat - dt * 0.35);
  scared = Math.max(0, scared - dt * 1.5);
  if (!post) return round(dt);
  g.visible = !ans.busy || ans.k < 0.5;
  g.position.set(...post.at);
  g.position.y += Math.sin(clamp(scared) * Math.PI) * 0.7;
  g.scale.setScalar(post.size);
  g.rotation.set(post.lean || 0, post.turn, 0, 'YXZ');
  dog.joints.load.visible = post.load;
  dog.pose(state.pat > 0.1 ? 'bow' : post.how);
  p1.set(g.position.x, g.position.y + post.size, g.position.z).project(cam);
  dog.x = p1.z < 1 ? ((p1.x + 1) / 2) * state.W : -999;
  dog.y = ((1 - p1.y) / 2) * state.H;
  // up in the tower he leans out to see who is down there
  const down = post.lean ? -0.7 : 0;
  if (ptr.in) dog.look(((ptr.x - dog.x) / state.W) * 2.4, down + ((dog.y - ptr.y) / state.H) * 1.6);
  else dog.look(Math.sin(state.time * 0.31) * (down ? 0.25 : 0.6), down + Math.sin(state.time * 0.5) * 0.15);
  if (still) dog.pose(post.how, { snap: true });
  else dog.tick(dt);
}
// Fizz belongs to the app that has him in it, and keeps the place of the letters that are missing
function penguin(dt) {
  fizz.visible =
    guest && state.u > 1.1 && state.u < 2.9 && !narrow && !P.pics[2].key && apps.app?.guest === 'fizz';
  if (!fizz.visible) return;
  state.hop = Math.max(0, state.hop - dt * 0.8);
  const t = P.pics[2].tiles,
    m = t ? flock.u.uMore.value : 0,
    late = t ? t.n - t.early : 0,
    z =
      0.3 +
      (t
        ? t.x +
          t.pitch * mix((t.early + t.n) / 2 - 0.06 + Math.sin(state.time * 0.5) * late * 0.3, t.n + 0.1, m)
        : 10.1 + Math.sin(state.time * 0.5) * 1.6),
    going = Math.cos(state.time * 0.5) * (1 - m);
  fizz.position.set(
    XE - 0.3,
    0.535 +
      Math.abs(Math.sin(state.hop * 9.4)) * 0.5 * state.hop +
      Math.abs(Math.sin(state.time * 5)) * 0.03 * Math.abs(going),
    z,
  );
  fizz.scale.setScalar(2.7);
  fizz.rotation.set(0, -Math.PI / 2 - going * 0.7, Math.sin(state.time * 5) * 0.07 * Math.abs(going));
}
// a microphone let down into the tower, and moths that have never seen one
function tower() {
  mo.visible = mike.visible = hoist.visible = state.u > 2.2 && state.u < 3.8;
  hoist.position.set(...LIFT);
  mike.position.set(
    TX - (state.tall ? 1.75 : 2.35),
    (state.tall ? 8.6 : 4.5) + Math.sin(state.time * 0.37) * 0.02,
    TZ + (state.tall ? 0.6 : -0.4),
  );
  mike.rotation.set(Math.sin(state.time * 0.6) * 0.012, 0, Math.cos(state.time * 0.47) * 0.014);
  const { m, w } = mike.userData;
  m.rotation.set(
    -0.62 + Math.sin(state.time * 0.7) * 0.04,
    Math.sin(state.time * 0.23) * 0.12,
    0.3 + Math.sin(state.time * 0.5) * 0.05,
  );
  w.position.set(0, 0.83 * 1.5, 0).applyEuler(m.rotation);
}
export function company(dt) {
  if (state.scare) {
    scared = state.scare;
    state.scare = 0;
  }
  wait(dt);
  penguin(dt);
  tower();
}
