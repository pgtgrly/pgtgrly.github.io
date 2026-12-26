/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch at home. To begin with they are a television and a footstool; nobody has looked at them properly yet.
import { state } from '../state.js';
import { mix, smooth, TAU } from '../kit/shape.js';
import { U } from '../skin.js';
import { V } from '../page.js';
import { B, cam, scene, soft } from '../stage.js';
import { NOW } from '../moods.js';
import { eye } from '../gaze.js';
import { bang } from '../bang.js';
import { before, tiles } from '../words.js';
import { sound } from '../scene.js';
import { TALL, telly } from './telly.js';
import { pouf } from './pouf.js';
import { glass, picture } from './picture.js';

export const botch = telly(),
  fetch = pouf();
scene.add(botch.group, fetch.group);

/* something one of them was asked to do, and until when */
const asked = new Map(),
  ask = (who, pose, seconds) => asked.set(who, { pose, until: state.time + seconds }),
  wanted = (who) => (asked.get(who)?.until > state.time ? asked.get(who).pose : null);

export function hello(who) {
  if (who === botch) {
    ask(botch, 'wave', 2.4);
    sound.play('hello');
  } else {
    ask(fetch, 'hop', 1.5);
    sound.play('bark');
    sound.play('boing', { wait: 0.12 });
  }
}
// he puts another app on: his hand goes to the dial, and the new words wait for the picture
export function channel(app, way) {
  ask(botch, 'dial', 1.2);
  picture(app, way);
  sound.play('click');
  sound.play('snow', { gain: 0.7 });
  const [x, z] = B.plan.botch;
  U.uRing.value[state.ring++ % 6].set(x, 0.5 - z * 0.05, state.time, state.ring % 6);
  return state.live ? new Promise((done) => setTimeout(done, 480)) : null;
}

/* where they stand: at the end he is on his head, and the footstool has done well for itself */
function stand() {
  const [x, z, turn, size] = B.plan.botch,
    [fx, fz, fturn, fsize] = B.plan.fetch,
    [cx, cz, yaw] = B.plan.chair,
    b = botch.group,
    f = fetch.group;
  b.position.set(x, NOW.up * TALL * size, z);
  b.rotation.set(0, turn, Math.PI * NOW.up);
  b.scale.setScalar(size);
  f.position.set(mix(fx, cx, NOW.up), 0, mix(fz, cz, NOW.up));
  f.rotation.y = mix(fturn, yaw, NOW.up);
  f.scale.setScalar(fsize * mix(1, 2.05, NOW.up));
}

// where a puppet looks, as the two numbers it takes
const P = V();
const face = (puppet, point, high) => {
  puppet.group.worldToLocal(P.copy(point));
  return puppet.look(Math.atan2(P.x, P.z) / (TAU / 4), Math.atan2(P.y - high, Math.hypot(P.x, P.z)));
};
// every so often, when nobody is pointing at it, the furniture has a look round
const glance = (every, from, name) => {
  const t = state.time % every;
  return eye.on && eye.name === name
    ? 0
    : smooth(from, from + 0.35, t) * (1 - smooth(from + 2.6, from + 2.9, t));
};
const loaded = () => tiles.length > before.length && state.wk < 0.5;
const during = () => (bang ? (bang.t > 1 && bang.t < 5.6 ? 'stand' : 'cheer') : null);

let arms = 0,
  shaded = 0;
export function company(dt) {
  stand();
  const home = 1 - smooth(0.45, 0.8, state.u),
    k = state.live ? 1 - Math.exp(-dt * 5) : 1,
    peek = glance(13, 5, 'botch'),
    nod = glance(17, 9, 'fetch'),
    atWork = state.u > 2.4 && state.u < 3.6,
    fiddling = atWork && state.time % 11 < 5.5,
    aim = eye.on ? eye.p : cam.position;

  const his = wanted(botch) ?? during() ?? (home > 0.5 && peek < 0.5 ? 'stand' : fiddling ? 'tune' : 'watch'),
    dogs =
      wanted(fetch) ??
      (during() === 'cheer' ? 'hop' : null) ??
      (home > 0.5 && nod < 0.5 ? 'stand' : atWork && loaded() ? 'carry' : 'watch');
  if (home > 0.5) {
    botch.look(peek * Math.sin((state.time % 13) * 2.6) * 0.5, 0);
    fetch.look(nod * Math.sin((state.time % 17) * 3) * 0.6, 0);
  } else {
    face(botch, aim, 0.45);
    face(fetch, eye.on || state.time % 9 < 6 ? aim : botch.group.position, 0.35);
  }
  botch.pose(his, { snap: !state.live }).tick(dt, state.live);
  fetch.pose(dogs, { snap: !state.live }).tick(dt, state.live);

  // his arms only come out once he has been noticed, and go in again for a headstand
  arms += ((wanted(botch) || home < 0.5) && NOW.up < 0.3 ? 1 - arms : -arms) * k;
  for (const side of ['armL', 'armR']) botch.joints[side].scale.setScalar(Math.max(0.001, arms));
  glass(botch, dt, { warm: his === 'stand' ? 0 : 1, slipping: his === 'tune' });

  // their shadows follow, a few times a second
  if (!soft && state.live && home < 0.5 && state.time - shaded > 0.12) {
    shaded = state.time;
    state.dirty = true;
  }
}
