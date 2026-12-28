/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is on Botch's glass: his eyes most of the time, and one of the studio's apps when he changes the channel.
import * as T from '../kit/three.min.js';
import { smooth, TAU } from '../kit/shape.js';
import { apps } from '../apps.js';
import { state } from '../state.js';
import { U } from '../skin.js';
import { draw } from '../marks.js';

const canvas = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }),
  pen = canvas.getContext('2d'),
  shown = new T.CanvasTexture(canvas),
  STEP = TAU / 12, // from one channel to the next
  tv = { t: 99, slip: 0, dial: 0, dialTo: 0, warm: 0, open: 0, glad: 0 };
U.uPict.value = shown;

function put(app) {
  pen.fillStyle = '#000';
  pen.fillRect(0, 0, 256, 256);
  pen.fillStyle = '#fff';
  // Leave the ink inside the round glass and the foil on the toy.
  if (app) draw(pen, app, 128, 128, state.toy ? 178 : 205);
  shown.needsUpdate = true;
  U.uShown.value = app ? 1 : 0;
  U.uChannel.value = state.toy ? { attract: 1, orbit: 2, pour: 3 }[app.motion] || 4 : 0;
}
put(apps.app);

// another app: snow, then its mark over the whole glass, then its mark small in the corner
export function picture(app, way) {
  tv.dialTo -= way * STEP;
  put(app);
  tv.t = state.live ? 0 : 99;
}

export function glass(botch, dt, { warm, slipping }) {
  const { joints, gaze } = botch,
    ease = (from, to, speed) => (state.live ? from + (to - from) * (1 - Math.exp(-dt * speed)) : to);
  tv.t += dt;
  const busy = tv.t < 3 || !!state.toy,
    snow = smooth(0, 0.04, tv.t) * (1 - smooth(0.06, 0.27, tv.t)),
    full = state.toy
      ? state.live
        ? 0.96 - 0.73 * smooth(2.4, 3.4, tv.t) * (0.5 - 0.5 * Math.cos(state.time * 1.64))
        : 1
      : smooth(0, 0.18, tv.t) * (1 - smooth(1.9, 2.5, tv.t));
  // the picture slips while he is pulling at his aerial, and always comes to rest where it should
  tv.slip = slipping
    ? tv.slip + dt * 0.32 * Math.max(0, Math.sin(state.time * 2.1))
    : ease(tv.slip, Math.round(tv.slip), 5);
  tv.dial = ease(tv.dial, tv.dialTo, 12);
  joints.dial.rotation.z = tv.dial;
  tv.warm = ease(tv.warm, busy ? 1 : warm, 4);
  tv.open = ease(tv.open, joints.shut.visible ? 0 : 1, 22);
  tv.glad = ease(tv.glad, joints.happy.visible ? 1 : 0, 16);
  U.uTv.value.set(tv.warm, tv.slip % 1, Math.max(snow, slipping ? 0.13 : 0.02), full);
  U.uEyes.value.set(gaze[0], gaze[1], tv.open, tv.glad);
}
