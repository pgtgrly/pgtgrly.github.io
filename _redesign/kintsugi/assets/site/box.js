/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Two porcelain companions on a fitted lid. Both halves move a little
// to open the gap without throwing the brush off the edge of a narrow page.
import { cos, sin, ease } from './paintbox.js';
import { pose } from './pose.js';
import { companions } from './companions.js';
import { casket } from './casket.js';
import { keepsakes } from './keepsakes.js';

const volumes = [
  [-0.313, 0.783, 0.034, 0.311],
  [-0.303, 0.319, 0.005, 0.226],
  [0.346, 0.621, 0.189, 0.234],
  [0.385, 0.271, 0.018, 0.229],
];
export function box(d, h) {
  const paint = companions(h),
    pot = casket(d),
    surprise = keepsakes(d, h);
  const label = document.querySelector('[data-lid]');
  const initial = label.textContent;
  let then = -10,
    // The reader can switch apps before the kiln or even this stop exists.
    open = document.documentElement.hasAttribute('data-other-app'),
    from = 0,
    stamp = -10,
    direction = 1;
  function describe() {
    label.textContent = open ? 'Close the lid' : initial;
  }
  if (open) describe();
  function height(s) {
    const u = s.calm ? 1 : ease((s.t - then) / 0.63);
    return from * (1 - u) + (open ? u : 0);
  }
  function lift(s) {
    from = height(s);
    then = s.t;
    open = !open;
    describe();
    document.dispatchEvent(new CustomEvent('noise', { detail: 'jar' }));
  }
  function change(s, sign) {
    direction = sign;
    stamp = s.t;
    if (!open) lift(s);
  }
  function draw(s, x, y, k) {
    const t = s.t,
      a = height(s);
    const yaw = 0.113 * sin(t * 0.621);
    const jolt = s.calm ? 0 : Math.exp(-3.12 * (t - then)) * sin((t - then) * 13);
    const nod = s.calm ? 0 : Math.exp(-5.3 * (t - stamp)) * direction;
    const scale = 1 - 0.193 * a;
    d.view(s, x, y + k * 0.065, k * 0.944);
    d.shade(0.04, -0.979, 0.914, 0.247, 0.71, 0.44);
    d.shade(0, -0.968, 0.696, 0.114, 0.84, 0.72);
    const body = pose(null, 0, 0.012 - 0.188 * a, 0, scale, 0.164, yaw + 0.61 * nod);
    pot.jar(body, s.app);
    const cap = pose(
      body,
      0.05 * a * sin(t * 1.62),
      a * (0.46 + 0.024 * cos(t * 2.96)),
      0,
      1,
      -0.009 * a,
      0,
      a * 0.045 + 0.066 * jolt,
    );
    const figures = pose(cap, 0, -0.134, 0);
    d.cover(figures, volumes);
    pot.lid(cap, s.app);
    d.shadow(pose(figures, -0.301, 0.019, 0.019, [0.363, 0.243, 1], Math.PI * 0.5), 0.83, 0.47);
    d.shadow(pose(figures, 0.354, 0.017, 0.112, [0.298, 0.285, 1], Math.PI * 0.5), 0.91, 0.44);
    surprise(s, body, a, t - Math.max(stamp, then));
    paint(figures, t, a, jolt + nod, s.calm);
    d.cover();
  }
  return { draw, lift, change };
}
