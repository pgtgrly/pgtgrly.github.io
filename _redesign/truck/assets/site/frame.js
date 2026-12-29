/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One frame: time goes on, everything is put in its place, and a picture is taken.
import { clamp, TAU } from './kit/shape.js';
import { gap, place } from './driving.js';
import { PIN, POSTS, still, STUDIO } from './page.js';
import { amberM } from './trucks/materials.js';
import { oncoming } from './trucks/oncoming.js';

const WHEEL = 0.53; // the radius of one

/* w: the state of the drive; the rest is what world.js has put on the road */
export function frame(w, { trucks, drive, eye, light, screen, cab, folk, air, flowers, crew, text, sound }) {
  const { look } = w;
  const others = []; // coming the other way

  // the truck in front rolls and bobs, and one of them misbehaves
  function lead(dt) {
    const { cur, t, jolt } = w;
    const bob = Math.sin(t * 7.3 + 2) * 0.008 + Math.sin(t * 11.9) * 0.006 + jolt * 0.012 * Math.sin(t * 40);
    place(cur, w.lead, 0, 0, still ? 0 : bob);
    if (!still) cur.rotation.z = Math.sin(t * 2.3) * 0.0045 + jolt * 0.006 * Math.sin(t * 33);
    for (const o of cur.userData.wheels) o.rotation.x = ((-t * 15) / WHEEL) % TAU;
    const waving = w.i === 0 && (t > 6 || w.heard);
    amberM.emissiveIntensity = w.mode === 'follow' && waving && t % 0.8 < 0.4 ? 5 : 0;
    if (trucks.lids && w.i === POSTS) {
      const since = t - w.blink;
      trucks.lids.visible = since < 0.22 || (since > 0.4 && since < 0.6) || (t % 5.3 < 0.13 && !still);
    }
    if (w.i !== STUDIO) return;
    const { odd, letters, gate } = trucks.studio;
    const { bomb } = cur.userData;
    odd.tick(dt);
    bomb.tick(t, odd.k, light.now.head * 0.2, odd.size);
    letters.tick(dt, t, still ? 0 : Math.abs(bob) * 2);
    gate?.tick(dt);
    cur.updateMatrixWorld(true);
    if (!still && bomb.group.visible && odd.size > 0.2) air.fuse(bomb.tip, odd.k === null ? 3 : 7);
  }
  function traffic() {
    for (const o of drive.jam) {
      if (!others[o.v]) w.scene.add((others[o.v] = oncoming(o.v, 2.6, 2.4)));
      const g = others[o.v];
      place(g, o.s, 8.4, 0, Math.sin(w.t * 8 + o.v * 3) * 0.01);
      g.visible = o.s > w.S - 12 && o.s < w.S + 420;
    }
  }
  function boards() {
    const { odd, gate, words } = (w.i === STUDIO && trucks.studio) || {};
    text.tick(odd?.busy);
    const { chain } = w.cur.userData;
    if (chain) {
      chain.visible = text.studio.classList.contains('unfold');
      chain.rotation.x = still ? 0 : -0.11 - 0.08 * Math.sin(w.t * 4.2);
      chain.scale.y = still ? 1 : 1 + 0.055 * Math.sin(w.t * 2.4);
    }
    if (!words || w.upright || chain?.visible) return;
    const { falling, w: wide, h: high } = gate;
    words.tick(text.cornersOf(w.cur.userData.planks.app), falling && text.cornersOn(falling, wide, high));
  }
  let folded = 0; // what has gone by since the last picture
  function step(dt) {
    drive.tick(dt);
    w.time.value = w.wind.value = w.t;
    flowers.tick(dt);
    if (w.mode === 'follow' && w.dust < 0.1) air.wheels(dt, light.now, w.v);
    folded += dt;
    sound.tick();
  }
  function draw() {
    const dt = PIN ? folded : Math.min(folded, 0.1);
    const odd = w.i === STUDIO ? trucks.studio.odd : null;
    folded = 0;
    w.U.uS.value = w.S;
    w.U.uFast.value = clamp((w.v - 2) / 10) * (still ? 0.75 : 1);
    lead(dt);
    eye.tick({ over: odd?.over ?? 0, gap: gap(w) });
    w.cur.updateMatrixWorld(true);
    traffic();
    light.tick();
    w.side.run(w.S);
    folk.tick();
    cab.tick(dt);
    crew.tick(dt, { shelf: cab.shelf, busy: odd?.busy });
    air.tick(light.now);
    screen.tick({ ...w, fov: w.FOV, wide: w.WD, wet: light.now.wet, speed: w.v, still });
    look.U.uFlash.value = 0;
    w.scene.updateMatrixWorld();
    look.time = w.t;
    boards();
    look.render(w.scene, w.cam);
  }
  const run = (n) => {
    for (let i = 0; i < n; i++) step(0.05);
    draw();
  };
  return { step, draw, run };
}
