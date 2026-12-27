/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that moves by itself: sheep, gulls, boats at their moorings, the lighthouse, and something large in the bay.
import { TAU, clamp, rng } from '../kit/shape.js';
import { calm } from '../page.js';
import { ground } from '../place/ground.js';
import { LAMP } from '../place/harbour.js';
import { V } from '../place/mould.js';
import { HARBOUR, MORNING } from './stops.js';

const HOP = 0.6;
const wrapped = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const jump = (t, long, high) => (t < long ? Math.sin((t / long) * Math.PI) * high : 0);

export function life(w) {
  const { place } = w;
  const lamps = place.U.uLamps.value;
  const r = rng(5);
  const spark = V();
  let breach = -9;
  let scare = 0; // how startled the gulls are

  function graze(dt) {
    for (const { userData: u } of place.sheep) {
      u.hop += dt;
      if ((u.next ?? 0) < w.t) {
        u.next = w.t + 3 + r() * 6;
        u.pace = r() > 0.5 ? 1.3 : 0;
        u.turn = u.a + (r() - 0.5) * 2;
      }
      if (!u.pace) continue;
      u.a += (u.turn - u.a) * dt;
      const x = u.x + Math.sin(u.a) * u.pace * dt;
      const z = u.z + Math.cos(u.a) * u.pace * dt;
      if (Math.hypot(x - 5, z - 28) < 30 && z > 12 && Math.hypot(x - 9, z - 42) > 8)
        Object.assign(u, { x, z });
      else u.turn = u.a + 2;
    }
  }
  function flock() {
    for (const g of place.sheep) {
      const u = g.userData;
      g.position.set(u.x, ground(u.x, u.z) + jump(u.hop, HOP, 2.6), u.z);
      g.rotation.y = u.a;
      const swing = u.pace ? 0.5 : 0;
      g.legs.forEach((leg, k) => {
        leg.rotation.x = Math.sin(w.t * 6 + (k === 0 || k === 3 ? 0 : Math.PI)) * swing;
      });
    }
  }
  function letters() {
    for (const g of place.name) {
      const { hop, home } = g.userData;
      g.position.copy(home);
      if (hop < 1.1) g.position.y += Math.sin((hop / 1.1) * Math.PI) * 6;
      else g.position.y += Math.abs(Math.sin((hop - 1.1) * 9)) * 1.1 * Math.exp(-(hop - 1.1) * 4);
      g.rotation.y = clamp(hop / 1.1) * TAU;
    }
  }
  // the beam finds the boats, and their lamps answer
  function bay(s) {
    const turn = w.t * 0.55;
    place.beam.rotation.set(0, -turn, 0);
    place.beam.visible = w.weather.night > 0.3 && s > 1.5 && s < 2.5;
    place.U.uBeam.value.set(LAMP.x, LAMP.y, LAMP.z, 1);
    place.boats.forEach((g, k) => {
      const u = g.userData;
      g.position.set(
        u.x + Math.sin(w.t * 0.09 + u.ph) * 2.5,
        0.1 + Math.sin(w.t * 1.1 + u.ph) * 0.35,
        u.z + Math.cos(w.t * 0.07 + u.ph) * 1.2,
      );
      g.rotation.set(
        Math.sin(w.t * 0.8 + u.ph) * 0.04,
        -Math.PI / 2 + ((k % 3) - 1) * 0.16,
        Math.sin(w.t * 0.9 + u.ph) * 0.05,
      );
      const off = wrapped(Math.atan2(g.position.z - LAMP.z, g.position.x - LAMP.x) - turn);
      u.find = Math.max(u.find * 0.985, Math.exp(-off * off * 40));
      if (k < 3) lamps[k].set(g.position.x - 4, 7.5, g.position.z + 1, 0.9 + u.find * 2.2);
    });
    lamps[3].set(LAMP.x, 27, LAMP.z, 1.6);
  }
  function fuse() {
    const { star, g } = place.bang;
    const lit = Math.max(0, w.hill.burning);
    star.rotation.z = w.t * (lit ? 9 : 0.7);
    star.scale.setScalar(1 + 0.1 * Math.sin(w.t * 9) + lit * 0.5);
    g.scale.setScalar(lit ? 1 + lit * 0.06 * (1 + Math.sin(w.t * 30)) : 1);
    if (g.visible) star.getWorldPosition(spark);
    else spark.set(g.position.x + 9, g.position.y - 5, g.position.z + 7);
    lamps[4].set(
      spark.x,
      spark.y,
      spark.z,
      g.visible ? 9 + 2 * Math.sin(w.t * 17) + lit * 1.6 : 5 + 0.7 * Math.sin(w.t * 2.2),
    );
    lamps[5].set(1, 11, -72, 0.55);
    lamps[6].set(1, 11, -100, 0.55);
    lamps[7].set(12, 9, -136, 1.1);
  }
  function deep(s) {
    const { whale } = place;
    const round = (w.t * 0.055) % 1;
    const up = Math.sin(round * Math.PI);
    const east = s > 2.9;
    whale.position.set(east ? 104 : 86, -4.6 + up * 5.4, east ? -200 + round * 26 : -128 - round * 20);
    whale.rotation.set(-Math.cos(round * Math.PI) * 0.22, east ? 0.1 : 3.0, 0);
    whale.spout.visible = up > 0.72;
    whale.spout.scale.y = 0.3 + (up - 0.72) * 2.8;
    const k = (w.t - breach) / 2.6;
    if (k < 0 || k >= 1) return;
    whale.position.y = -5 + Math.sin(k * Math.PI) * 19;
    whale.rotation.x = -1 + k * 2;
  }
  function gulls(s) {
    const [cx, cy, cz, wide] = s < 0.75 ? [10, 26, -10, 1] : s < 1.7 ? [6, 24, -110, 1] : [62, 13, -190, 1.1];
    place.birds.forEach((g, k) => {
      const u = g.userData;
      const a = w.t * 0.32 + u.ph * 0.16 + (k % 2) * 0.4;
      const far = (u.r + scare * 40) * wide;
      g.position.set(
        cx + Math.cos(a) * far,
        cy + u.h + Math.sin(w.t * 0.6 + u.ph) * 1.5 + scare * 14,
        cz + Math.sin(a) * far * 0.7,
      );
      g.rotation.set(0, -a, 0.25);
      const beat = Math.sin(w.t * 9 + u.ph) * 0.75;
      g.wings[0].rotation.z = -beat;
      g.wings[1].rotation.z = beat;
      g.visible = !(w.weather.night > 0.7 && s < HARBOUR + 0.6);
    });
  }

  return {
    breach: () => (breach = w.t),
    startle: () => (scare = calm ? 0 : 1),
    tick(dt) {
      scare = Math.max(0, scare - dt * 0.25);
      for (const g of place.name) g.userData.hop += dt;
      graze(dt);
    },
    draw() {
      const s = w.at[0] + w.at[2];
      letters();
      flock();
      bay(s);
      fuse();
      deep(Math.min(s, MORNING));
      gulls(s);
    },
  };
}
