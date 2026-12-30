/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The size of the picture, where each wall is on the page, and drawing it: every animal against its own wall.
import { lowPower } from './window.js';
import { clamp } from './kit/shape.js';
import { $, S, px, r, cv, cam, key, wall, scene, held, VIEW, FAR, OVER } from './set.js';
import { acts, present } from './cast.js';
import { stars } from './burst.js';

export function size() {
  const w = document.documentElement.clientWidth,
    h = window.innerHeight;
  if (!w || !h) return false;
  const was = S.small,
    full = h * (1 + OVER * 2),
    budget = lowPower ? 8.5e5 : Math.min(w, h) < 700 ? 2e6 : 3e6,
    max = Math.min(devicePixelRatio || 1, lowPower ? 1 : 2, Math.sqrt(budget / (w * full)));
  Object.assign(S, { W: w, H: h, small: w < 700, U: h / VIEW, dirty: true, moved: true });
  const density = held ? max : max * S.dpr;
  if (
    cv.width !== Math.floor(w * density) ||
    cv.height !== Math.floor(full * density) ||
    r.getPixelRatio() !== density
  )
    r.setDrawingBufferSize(w, full, density);
  cv.style.height = full + 'px';
  cam.aspect = w / full;
  cam.fov = (2 * Math.atan((VIEW * (1 + OVER * 2)) / 2 / FAR) * 180) / Math.PI;
  cam.updateProjectionMatrix();
  // hairs must not get thinner than the screen can show
  const f = (r.getPixelRatio() * h) / 900;
  for (const c of acts) if (c.a) c.a.H.wide.value = clamp(1.25 / Math.max(0.6, f), 0.85, 1.9);
  lay();
  if (was !== S.small)
    for (const c of acts) if (c.hairs) c.w.postMessage({ t: 'mode', mode: { small: S.small } });
  return true;
}
// measure the page and give each animal its place
export function lay() {
  for (const c of acts) {
    const b = c.el.getBoundingClientRect(),
      text = $('.copy', c.el);
    c.top = b.top + scrollY;
    c.high = b.height;
    if (!c.a) continue;
    const words = text ? px(b.bottom - text.getBoundingClientRect().top) : 0;
    c.at = c.place({ w: px(S.W), h: px(b.height), words }, c.a);
    c.a.group.scale.setScalar(c.at.s);
  }
}
// put everyone where the scroll has brought them
let last = null;
export function stand() {
  const s = scrollY;
  for (const c of acts) {
    c.seen = c.top < s + S.H * 1.45 && c.top + c.high > s - S.H * 0.75;
    if (!c.a) continue;
    c.a.group.visible = c.seen;
    if (!c.seen) continue;
    const foot = -px(c.top + c.high - s - S.H / 2);
    c.a.group.position.set(c.at.x, foot + c.at.y, 0);
    if (c.plane) c.plane.setComponents(0, 1, foot / FAR, -foot);
  }
  const y = s - S.H * OVER;
  if (!S.moved && y === last) return;
  last = y;
  S.moved = false;
  cv.style.transform = `translate3d(0,${y}px,0)`;
}
// One pass for each animal, so no shadow falls on the neighbours. Lowest wall first, because animals hang over the edge below them;
// whoever stands at another's wall comes right after that one
const order = acts
  .filter((c) => !c.on)
  .reverse()
  .flatMap((c) => [c, ...acts.filter((o) => o !== c && o.back === c)]);
export function draw() {
  r.info.reset();
  r.clear();
  cam.position.x = S.shake ? px(Math.sin(S.t * 60) * S.shake * 9) : 0;
  for (const c of order) {
    if (!present(c) || !c.seen || c.a.away) continue;
    const behind = c.behind?.[S.small ? 1 : 0] ?? 2.6, // how far behind them the wall is
      k = (FAR + behind) / FAR,
      w = c.back,
      at = c.a.group.position;
    for (const o of acts) if (o.a) o.a.group.visible = o === c;
    stars.mesh.visible = c.k === 'puffer';
    wall.scale.set(px(S.W) * k * 1.06, px(w.high) * k, 1);
    wall.position.set(0, -px(w.top + w.high / 2 - scrollY - S.H / 2) * k, -behind);
    wall.material.uniforms.uK.value = c.dark ?? 0.36;
    key.position.set(-5 + at.x, (c.low ?? 7.5) + at.y, 10);
    key.target.position.copy(at);
    r.clearDepth();
    r.render(scene, cam);
    // the name in plain type goes as the one in the fur comes
    if (c === acts[0] && c.ready === 2) document.documentElement.classList.add('grown');
  }
  S.dirty = false;
}
