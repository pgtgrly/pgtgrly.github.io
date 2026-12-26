/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The robot and the dog as they stand and run behind the wall. One measure is one card's width. Both face along z, up is y.
import { C } from '../wall/paint.js';

/* he stands on 0, 0, 0. m: { t, wave (0 to 1), look (how far his head turns), blink, pull (0 to 1: the lever), glad,
   step: where he is in his walk, stride: how much of a walk it is } */
export function robot(at, { t, wave, look, blink, pull, glad, step, stride }) {
  const bob = Math.sin(t * 2.1) * 0.05 + Math.abs(Math.sin(step)) * 0.35 * stride;
  for (const s of [-1, 1]) {
    const up = Math.max(0, s * Math.sin(step)) * 0.7 * stride;
    at.move(s * 0.95, 1.1 + bob / 2, 0).put(0.6, 2, 0.6, 0.3, C.navy);
    at.move(s * 1, 0.32 + up, 0.35).put(1.5, 0.75, 2, 0.34, C.butter);
  }
  const body = at.move(0, 3.2 + bob, 0);
  body.put(3.6, 2.9, 2.2, 0.5, C.cobalt);
  const dial = body.move(0, 0.1, 1.12);
  dial.put(1.7, 1.7, 0.3, [0.85, 0.85, 0.12], C.ivory);
  dial.move(0, 0.28, 0.16).put(0.18, 0.7, 0.12, 0.05, C.ink);
  dial.move(0.22, -0.06, 0.16).turn('z', -0.3).put(0.5, 0.16, 0.12, 0.05, C.coral);
  arms(body, { t, wave, pull });
  head(
    body
      .move(0, 1.7, 0)
      .turn('y', look)
      .turn('z', glad ? Math.sin(t * 6) * 0.07 : 0),
    { blink, glad },
  );
}
function arms(body, { t, wave, pull }) {
  const swing = Math.sin(t * 7) * 0.5 * wave;
  const right = body.move(1.8, 0.8, 0.1);
  const elbow = right.rod(1.1, 0.5 * wave - 0.9 * (1 - wave), 0.35, 0.55, C.navy);
  const up = [0.5 + swing, 1.9 * wave - 0.7 * (1 - wave), 0.5 * (1 - wave)];
  elbow.rod(...up, 0.55, C.navy).ball(0.58, C.ivory);
  const left = body.move(-1.8, 0.8, 0.1);
  const hand = left
    .rod(-0.9, -0.7 + pull * 0.6, 0.6, 0.55, C.navy)
    .rod(-0.2, 0.6 - pull * 0.9, 1.4, 0.55, C.navy);
  hand.ball(0.58, C.ivory);
}
function head(neck, { blink, glad }) {
  neck.put(1, 0.9, 1, 0.3, C.navy);
  const skull = neck.move(0, 2.3, 0);
  skull.put(6, 4.4, 3, 0.7, C.cobalt);
  skull.put(7, 1.1, 1.1, 0.5, C.butter); // the axle his face turns on
  skull.move(0.4, 2.2, 0).rod(0.35, 0.8, 0, 0.22, C.navy).ball(0.42, C.coral);
  const card = skull.move(0, 0, 1.45);
  card.move(0, 0.86, 0).put(4.6, 1.64, 0.34, 0.12, C.ivory);
  card.move(0, -0.86, 0).put(4.6, 1.64, 0.34, 0.12, C.ivory);
  const eyes = card.move(0, 0.1, 0.18);
  for (const s of [-1, 1]) {
    const eye = eyes.move(s * 0.95, 0, 0);
    if (!glad) eye.put(0.66, blink ? 0.2 : 1.8, 0.1, 0.05, C.ink);
    else
      for (const k of [-1, 1])
        eye
          .move(k * 0.3, 0.1, 0)
          .turn('z', -k * 0.9)
          .put(0.3, 0.95, 0.1, 0.05, C.ink);
  }
}

const STRIDE = [0, 0.55, 3.3, 3.9]; // when each foot is at the front: back pair, front pair
/* he runs along z, his feet on 0. phase: goes round once a stride. hop: how much of a gallop it is. m: { t, bark, look } */
export function dog(at, phase, { t, bark = 0, look = 0 }) {
  const lean = Math.sin(phase) * 0.1;
  const body = at.move(0, 3.5 + Math.sin(phase * 2 + 0.6) * 0.24, 0).turn('x', lean);
  body.put(2.3, 2.2, 5, 0.75, C.ivory);
  body.move(0, 0.06, -0.7).put(2.4, 2.2, 1.7, 0.6, C.moss);
  for (let i = 0; i < 4; i++) leg(body, i, phase);
  const wag = Math.sin(t * 13) * 0.35;
  body.move(0, 0.8, -2.4).rod(wag, 1.1, -0.9, 0.34, C.moss).ball(0.34, C.butter);
  const neck = body.move(0, 0.9, 2.1).turn('x', -0.35 - lean);
  neck.put(1.5, 1.9, 1.5, 0.6, C.ivory);
  neck.move(0, -0.05, 0.1).put(1.85, 0.5, 1.85, 0.24, C.butter);
  skull(
    neck
      .move(0, 1.6, 0.75)
      .turn('x', 0.35 - bark * 0.45)
      .turn('y', look),
    phase,
    bark,
  );
}
function leg(body, i, phase) {
  const front = i > 1;
  const a = phase + STRIDE[i];
  const swing = Math.sin(a);
  const lift = Math.max(0, Math.cos(a));
  const hip = body.move((i % 2 ? 1 : -1) * 0.8, -0.7, front ? 1.8 : -1.8);
  const knee = hip.rod(0, -1.15, swing * 1.15 + (front ? 0.12 : -0.2), 0.62, C.ivory);
  const foot = knee.rod(0, -1.3 + lift * 0.7, swing * 0.75 - lift * 0.7, 0.5, C.ivory);
  foot.move(0, -0.05, 0.2).put(0.8, 0.5, 1.1, 0.24, C.moss);
}
function skull(at, phase, bark) {
  at.put(2.7, 2.2, 2.3, 0.6, C.ivory);
  at.move(0, 0.12, 1.08).put(2.2, 1.35, 0.3, 0.13, C.night);
  for (const s of [-1, 1]) at.move(s * 0.5, 0.14, 1.24).put(0.36, 0.82, 0.08, 0.04, C.mint, 1);
  at.move(0, -0.62, 1.5).put(1.35, 0.8, 1.5, 0.34, C.ivory);
  at.move(0, -0.36, 2.25).ball(0.3, C.ink);
  if (bark)
    at.move(0, -1.0, 1.1)
      .turn('x', bark * 0.5)
      .move(0, -0.1, 0.5)
      .put(1.1, 0.35, 1.2, 0.16, C.coral);
  // his ears are cards off the wall, and flap like them
  for (const s of [-1, 1]) {
    const ear = at
      .move(s * 1.3, 0.95, -0.2)
      .turn('z', s * (0.25 + 0.65 * Math.max(0, Math.sin(phase * 2 + s * 0.3))));
    ear.move(s * 0.1, -0.85, 0).put(0.18, 1.8, 1.25, 0.08, C.moss);
  }
}
