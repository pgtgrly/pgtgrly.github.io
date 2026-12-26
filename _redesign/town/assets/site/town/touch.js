/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What a tap on the town means, and the controls at the edge of the page.
import { V } from './make.js';

export function touch(town) {
  const { homes, still } = town;
  const any = Math.random;
  const A = V();
  const B = V();

  /* ---- what a tap means ---- */
  const near = (r, p, d) => {
      A.copy(p).sub(r.origin);
      const t = A.dot(r.direction);
      return B.copy(r.origin).addScaledVector(r.direction, t).distanceTo(p) < d ? t : 0;
    },
    P = V();
  town.onTap((r) => {
    const hits = (p, d) => near(r, p, d);
    if (Math.abs(town.u - town.stops.indexOf('studio')) < 1) {
      if (town.signHit(hits)) {
        town.bomb();
        return true;
      }
      if (town.crew.poke(hits)) return true;
      const { tiles, hook, fizz } = town.word;
      for (const o of tiles)
        if (hits(P.copy(o.position), 1.4 * town.stage.size)) {
          town.word.nudge(o);
          return true;
        }
      const board = town.word.sign();
      if (board && hits(P.copy(board).setY(board.y + 3), 2.6)) {
        town.word.spin();
        return true;
      }
      for (const o of [fizz, hook])
        if (o && hits(P.copy(o.position).setY(o.position.y + 0.9), 1.6)) {
          town.word.send();
          town.word.cheer(1.6);
          return true;
        }
    }
    for (const c of town.cows)
      if (near(r, P.copy(c.p).setY(c.p.y + 0.8 * c.size), 1.3 * c.size)) {
        town.heard('moo', { size: c.size });
        c.to = V(c.p.x + (any() - 0.5) * 5, 0.02, c.p.z + (any() < 0.5 ? -1 : 1) * 2.5);
        c.d.set(c.to.x - c.p.x, 0, c.to.z - c.p.z).normalize();
        return true;
      }
    if (town.train.visible && near(r, P.copy(town.train.position).setY(town.train.position.y + 1.8), 3)) {
      town.heard('horn');
      return true;
    }
    for (const c of town.fleet)
      if (c.x != null && near(r, P.set(c.x, 0.9 + c.hop, c.z), c.d.l * 0.42)) {
        c.hv = 5.5;
        c.hop = 0.01;
        town.heard('honk');
        return true;
      }
    const hit = town.house(r),
      g = town.ground(r, 0.2);
    if (hit) {
      town.lift(hit.b);
      town.heard('lid');
      return true;
    }
    if (!g) return;
    const pt = town.pitch2;
    if (Math.abs(g.x - pt.cx) < pt.rx && Math.abs(g.z - pt.cz) < pt.rz) {
      town.six();
      town.heard('crack');
      return true;
    }
    if (Math.hypot(g.x - town.temple[0], g.z - town.temple[1] + 4) < 8) {
      town.heard('bell');
      town.pigeons.scare(g.x, 6, g.z, 60);
      return true;
    }
    for (const [x, z, k, s] of town.trees)
      if (Math.hypot(g.x - x, g.z - z) < 3.4 || near(r, P.set(x, 5 * s, z), 2.6)) {
        const c = [
          [0.9, 0.16, 0.03],
          [0.42, 0.3, 0.78],
          [0.2, 0.34, 0.08],
          [0.25, 0.38, 0.1],
        ][k];
        for (let i = 0; i < 46; i++)
          town.drops.add(
            x + (any() - 0.5) * 4,
            4 + any() * 2.6 * s,
            z + (any() - 0.5) * 4,
            (any() - 0.5) * 2,
            any() * 1.5,
            (any() - 0.5) * 2,
            1.1 + any() * 0.5,
            0.13,
            ...c,
          );
        return true;
      }
    if (!town.paved.some(([a, b, c, d]) => g.x > a && g.x < c && g.z > b && g.z < d)) {
      town.dropCow(g.x, g.z);
      return true;
    }
  });
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' || !town.pigeons || still) return;
      const g = town.ground(town.ray(e.clientX, e.clientY), 6.8);
      if (g) town.pigeons.scare(g.x, 7, g.z, 4.5);
    },
    { passive: true },
  );

  /* ---- the controls ---- */
  const q = (s) => document.querySelectorAll(s),
    press = (n, on) => q(`[data-do="${n}"]`).forEach((b) => b.setAttribute('aria-pressed', on));
  town.said = () => press('rain', town.raining);
  let off = false;
  const all = () => {
    off = !off;
    press('roofs', off);
    const e = town.eye,
      L1 = homes
        .filter((h) => h.id)
        .sort(
          (a, b) =>
            Math.hypot(a.x - e.x, a.z - e.z) -
            (a.letter ? 40 : 0) -
            (Math.hypot(b.x - e.x, b.z - e.z) - (b.letter ? 40 : 0)),
        );
    if (off) {
      L1.filter((h) => town.sees(h.x, h.z, h.letter ? 16 : 8))
        .slice(0, town.small ? 16 : 30)
        .forEach((h, i) => town.lift(h, true, i * 0.07));
      town.heard('lid');
    } else {
      let i = 0;
      for (const [id, on] of town.lidsOpen)
        if (on)
          town.lift(
            homes.find((h) => h.id === id),
            false,
            i++ * 0.04,
          );
    }
  };
  const DO = {
    in: () => town.zoom(1.45),
    out: () => town.zoom(1 / 1.45),
    rain: () => {
      town.asked = true;
      town.raining = !town.raining;
      if (still) town.wet = town.raining ? 0.85 : 0;
      town.said();
    },
    roofs: all,
    bomb: () => town.bomb(),
  };
  for (const b of q('[data-do]'))
    b.addEventListener('click', () => {
      DO[b.dataset.do]?.();
      if (still) {
        town.wake();
        if (b.dataset.do === 'roofs') town.run(80);
      }
    });
  const hour = document.querySelector('[data-hour]');
  if (hour) {
    hour.value = town.hour.toFixed(1);
    const clock = () => {
      const h = Math.floor(town.hour) % 24,
        m = Math.floor((town.hour % 1) * 60);
      hour.setAttribute(
        'aria-valuetext',
        `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'in the morning' : h < 17 ? 'in the afternoon' : 'in the evening'}`,
      );
    };
    clock();
    let aim = null;
    hour.addEventListener('input', () => {
      aim = +hour.value;
      if (still) {
        town.hour = aim;
        town.wake();
      }
      clock();
    });
    town.every((dt) => {
      if (aim != null && !still) {
        town.hour += (aim - town.hour) * Math.min(1, dt * 5);
        if (Math.abs(aim - town.hour) < 0.01) {
          town.hour = aim;
          aim = null;
        }
      }
    });
  }
  addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '+' || e.key === '=') DO.in();
    else if (e.key === '-') DO.out();
    else if (e.shiftKey && /^Arrow/.test(e.key)) {
      const k = 90 / town.S,
        a = (town.yaw * Math.PI) / 180,
        r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1.4], ArrowDown: [0, 1.4] }[e.key];
      town.pan.x += (Math.cos(a) * r[0] + Math.sin(a) * r[1]) * k;
      town.pan.z += (-Math.sin(a) * r[0] + Math.cos(a) * r[1]) * k;
      e.preventDefault();
      town.wake();
    }
  });
}
