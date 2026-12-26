/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One moment of the book: the page that turns, everything that folds with it, and the light.
import { state } from './state.js';
import { look, wob, w, lamps, fill, scene, cam, PW, tight } from './lamp.js';
import { where, N, pops, build, light } from './place.js';
import { still, root, PI } from './page.js';
import { clamp, mix } from './kit/shape.js';
import { mouse, frame3, aim, overlay } from './view.js';
import { sheets, sides, pool, inkOn, wipe } from './leaves.js';
import { sound } from './noise.js';
import { print } from './print.js';
import { page } from './paper.js';
import { uNight } from './stock.js';
import { dust, cv, blockL, blockR, desk } from './desk.js';

export const ease = (v) => (v < 0.5 ? 2 * v * v : 1 - (2 - 2 * v) ** 2 / 2);
export function tick(dt, blind) {
  state.t += dt;
  look.time = state.t;
  const target = where();
  state.pos = state.held
    ? state.pos
    : still || state.pin != null
      ? target
      : state.pos + (target - state.pos) * Math.min(1, dt * 14);
  if (Math.abs(target - state.pos) > 1.2 && !state.held) state.pos = target;
  const s = Math.min(N - 1, Math.floor(state.pos + 1e-4)),
    f = clamp(state.pos - s),
    k = state.held ? f : ease(clamp((f - 0.04) / 0.92)),
    phi = Math.max(k * PI, state.corner),
    turning = phi > 0.004 && s < N - 1;
  mouse.sx += (mouse.px - mouse.sx) * Math.min(1, dt * 3);
  mouse.sy += (mouse.py - mouse.sy) * Math.min(1, dt * 3);
  const at0 = Math.round(state.pos);
  if (at0 !== state.current) {
    state.current = at0;
    sheets.forEach((e, i) => e.classList.toggle('here', i === at0));
    if (!still) wob.v += 3.2;
    sound.mood(at0);
    if (state.t > 1) sound.play('page');
  }
  wob.v += (-wob.x * 130 - wob.v * 7) * dt;
  wob.x += wob.v * dt;
  w.thump *= Math.exp(-dt * 6);
  w.jolt *= Math.exp(-dt * 4);
  const q3 = Math.abs(wob.x) * 0.06 + (still ? 0 : 0.0035 * (1 + Math.sin(state.t * 0.9)));
  let dark = 0;
  w.dark = (v) => {
    dark = Math.max(dark, v);
  };
  const op = state.open * PI,
    a = pops[s] || build(s),
    b = turning ? pops[s + 1] || build(s + 1) : null,
    thA = Math.min(op, PI - (turning ? phi : 0)) - q3,
    thB = phi - q3;
  // [left of s, right of s, left of s+1, right of s+1]
  const show = (o, on) => {
    o.g.visible = on;
  };
  show(sides[0], true);
  show(sides[1], true);
  show(sides[2], turning);
  show(sides[3], turning);
  if (root.classList.contains('flat') === turning) root.classList.toggle('flat', !turning);
  if (wipe.value < 1) wipe.value = Math.min(1, wipe.value + dt / 1.1);
  print(s, -1, pool[0]);
  print(s, 1, pool[1]);
  if (turning) {
    print(s + 1, -1, pool[2]);
    print(s + 1, 1, pool[3]);
  }
  const leafUp = turning ? phi : 0;
  sides[0].g.matrix
    .makeRotationZ(state.open < 1 ? op - PI : 0)
    .setPosition(0, turning ? (-0.1 * phi) / PI : 0, 0);
  const L = (o, ang, off) => {
    o.g.matrix.makeRotationZ(ang);
    o.g.matrix.setPosition(-Math.sin(ang) * off, Math.cos(ang) * off - 0.05, 0);
  };
  if (turning) {
    L(sides[1], leafUp, 0.05);
    L(sides[2], leafUp - PI, 0.05);
    sides[3].g.matrix.makeTranslation(0, -0.1 * (1 - phi / PI) - 0.004, 0);
  } else sides[1].g.matrix.identity();
  for (const o of sides) o.b.visible = o !== sides[0] || state.open >= 1;
  for (const p of pops) if (p) p.group.visible = false;
  if (thA > 0.03) {
    a.group.visible = true;
    const fd = page(thA);
    if (turning) fd.r.set(Math.cos(phi), Math.sin(phi), 0);
    a.update(fd, dt, turning ? phi : 0);
  }
  if (b && thB > 0.03) {
    b.group.visible = true;
    b.update(page(thB), dt, 0);
  }
  state.night += (dark - state.night) * Math.min(1, dt * 3.2);
  if (still || blind) state.night = dark;
  uNight.value = state.night;
  inkOn.value = state.night;
  const on = (1 - state.night * 0.965) * (still ? 1 : 1 + w.thump * 0.5 * Math.sin(state.t * 60));
  for (const l of lamps) l.intensity = l.userData.k * on * light;
  fill.intensity = mix(0.55, 0.16, state.night);
  scene.environmentIntensity = mix(0.85, 0.12, state.night);
  dust.material.uniforms.uK.value = on;
  dust.material.uniforms.uT.value = state.t;
  cv.visible = state.open < 1;
  if (cv.visible) {
    cv.rotation.z = op;
    blockL.visible = false;
  }
  blockL.visible = state.open >= 1;
  blockR.visible = true;
  desk.visible = true;
  if (blind) return;
  const d = frame3(),
    sw = still ? 0 : 1,
    ox = (mouse.sx * 1.5 + Math.sin(state.t * 0.21) * 0.25) * sw,
    oy = (-mouse.sy * 0.9 + Math.sin(state.t * 0.17) * 0.15) * sw,
    shut = 1 - state.open;
  cam.position.x += (ox * d) / 30 + Math.sin(state.t * 47) * w.jolt * 0.22 + shut * PW * 0.5;
  cam.position.y += (oy * d) / 30 + Math.sin(state.t * 53) * w.jolt * 0.2;
  aim.x += shut * PW * 0.5;
  cam.lookAt(aim);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  look.lens = {
    ...look.lens,
    focus: d * 0.985,
    blur: tight ? 0.5 : 0.62,
    exposure: mix(1.1, 1.2, state.night),
    grain: 0.022,
    vignette: 0.62,
    ao: [1.1, 0.85, 90],
    sat: 1.06,
    glow: mix(0.7, 1.5, state.night),
    warm: 0.12,
    low: [1.02, 1, 1.03],
  };
  scene.updateMatrixWorld();
  if (blind !== 0) overlay();
  look.render(scene, cam);
}
