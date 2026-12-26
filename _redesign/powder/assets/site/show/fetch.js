/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot dog, as a heap of ivory and teal grains: one floppy ear, an orange collar, a bent wire of a tail, a plus on the hip.
import { M } from '../look/stuff.js';
import { mix } from '../kit/shape.js';
import { eyes } from './botch.js';

export const TALL = 92;
export const OWN = {
  shell: [M.bone, 0, 0.2, 1],
  under: [M.sand, 158, 0, 0.34],
  light: [M.snow, 0, 0.3, 1],
  ear: [M.sand, 162, 0.1, 0.7],
  joint: [M.sand, 150, 0, 0.12],
  collar: [M.sand, 30, 0.4, 1],
  tail: [M.sand, 164, 0.3, 0.9],
  tip: [M.sand, 214, 0.6, 1],
};

/* pose: step (running), gait (how wide), sit 0..1, bow 0..1 (chest down, for digging and asking to play), lie 0..1,
   wag, head [x, y] and nod, ear (how far it flies), look, how. Hands back where the mouth is, in units */
export function draw(b, p) {
  const {
    step = 0,
    gait = 0,
    sit = 0,
    bow = 0,
    lie = 0,
    wag = 0,
    head = [0, 0],
    nod = 0,
    ear = 0,
    look,
    how,
    bob = 0,
  } = p;
  b.clear();
  const hip = [-20, mix(mix(-38, -24, sit), -15, lie) + bob];
  const chest = [18, mix(mix(-38, -44, sit), -15, lie) + bow * 17 + bob];
  const paw = (x, y, far) => b.block(far ? 'under' : 'shell', x - 5, y - 7, 15, 7.5, 3.5);
  // each leg swings about its own joint. When they sit the hind legs fold under
  const leg = (from, phase, far, hind) => {
    const swing = Math.sin(step + phase) * gait;
    const lift = Math.max(0, Math.cos(step + phase)) * gait * 8;
    const fold = hind ? Math.max(sit, lie) : lie;
    const foot = [from[0] + swing * 17 + fold * 15 + (hind ? 0 : bow * 17), -lift];
    const knee = [mix(from[0], foot[0], 0.5) + (hind ? -4 : 3) * (1 - fold), mix(from[1], foot[1] - 5, 0.55)];
    b.limb(far ? 'under' : 'shell', [from, knee, [foot[0], foot[1] - 5]], 10, 7.5);
    paw(foot[0], foot[1], far);
  };
  // the tail
  const end = [hip[0] - 21 + wag * 7, hip[1] - 27 + lie * 34];
  b.limb('tail', [[hip[0] - 6, hip[1] - 4], [hip[0] - 20, hip[1] - 7 + lie * 8], end], 6, 4); // prettier-ignore
  b.oval('tip', ...end, 5.2);
  leg([hip[0] + 6, hip[1]], Math.PI, true, true);
  leg([chest[0] + 5, chest[1]], 0, true, false);
  b.limb('under', [hip, chest], 27, 25);
  b.limb('shell', [[hip[0] - 1, hip[1] - 7], [chest[0] - 2, chest[1] - 7]], 15); // prettier-ignore
  leg(hip, 0, false, true);
  leg(chest, Math.PI, false, false);
  const plus = [hip[0], hip[1] + 1];
  b.block('joint', plus[0] - 6, plus[1] - 2, 12, 4, 1);
  b.block('joint', plus[0] - 2, plus[1] - 6, 4, 12, 1);
  // neck, collar and head
  const top = [chest[0] + 13 + head[0] + bow * 6, chest[1] - 27 + head[1] + lie * 14 + bow * 6];
  b.limb('under', [[chest[0] + 3, chest[1] - 4], top], 16, 14); // prettier-ignore
  b.limb('collar', [[mix(chest[0], top[0], 0.5) - 5, mix(chest[1], top[1], 0.5) - 4], [mix(chest[0], top[0], 0.5) + 12, mix(chest[1], top[1], 0.5) + 3]], 6.5); // prettier-ignore
  b.place(top[0], top[1], nod);
  b.limb('joint', [[2, -20], [2, -30]], 3); // prettier-ignore
  b.block('collar', -2.5, -36, 9, 9, 2);
  b.block('shell', -19, -22, 42, 38, 14);
  b.block('light', 8, 0, 27, 14, 6);
  b.oval('screen', 33, 2, 4, 3.4);
  b.block('screen', -9, -15, 33, 22, 7);
  b.limb('ear', [[-15, -15], [-21 - ear * 9, -2 - ear * 10], [-20 - ear * 17, 9 - ear * 20]], 12, 9); // prettier-ignore
  const c = Math.cos(nod);
  const d = Math.sin(nod);
  b.place(top[0] + 7.5 * c + 4 * d, top[1] - 4 * c + 7.5 * d, nod);
  eyes(b, { look, how }, 7, 4.6, 12);
  const s = b.flip ? -1 : 1;
  return {
    mouth: [s * (top[0] + 24), top[1] + 8],
    back: [s * -4, chest[1] - 16],
    tail: [s * end[0], end[1]],
  };
}
export const STAND = { look: [0, 0], how: 'open' };
