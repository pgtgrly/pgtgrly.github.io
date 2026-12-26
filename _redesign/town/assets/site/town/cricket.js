/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A match on the green that never ends.
import { V, clamp, mix, TAU } from './make.js';
import { person } from '../kit/life.js';
import { smooth } from '../kit/shape.js';
import { F } from './plan.js';
import { col } from './life.js';

export function* cricket(town, life) {
  const { L, letters, r, pick, SKIN, LEGS, BRIGHT, HAIR, mob, look, V2, V3, ballC, VA, VB } = life;
  /* ---- cricket ---- */
  const pt = town.pitch2,
    team = Array.from({ length: 9 }, (_, i) => ({
      skin: pick(SKIN),
      hair: pick(HAIR),
      top: i < 2 ? BRIGHT[6] : pick(BRIGHT),
      legs: pick(LEGS),
      size: 0.8 + r() * 0.2,
      home: V(),
      p: V(),
      d: V(0, 0, 1),
      ph: r() * 9,
      k: r() * 9,
    })),
    balls = { p: V(pt.x + pt.l, 1, pt.z), v: V(), live: 0 },
    spots = [
      [-0.98, 0],
      [0.96, 0.02],
      [-0.75, 0.8],
      [0.1, 0.85],
      [0.72, 0.72],
      [0.55, -0.85],
      [-0.3, -0.85],
      [1.24, 0.1],
      [-1.2, 0.7],
    ];
  spots.forEach(([a, b], i) => {
    const x = i < 2 ? pt.x + a * pt.l : pt.cx + clamp(a, -1, 1) * pt.rx * 0.82,
      z = i < 2 ? pt.z + b : pt.cz + b * pt.rz * 0.72;
    team[i].home.set(x, 0.19, z);
    team[i].p.copy(team[i].home);
  });
  const bowler = {
      ...team[0],
      ...look(),
      top: BRIGHT[2],
      legs: LEGS[0],
      size: 0.95,
      p: V(),
      d: V(1, 0, 0),
      ph: 0,
    },
    bat = col('#e3c188');
  team[0].home.set(pt.x - pt.l - 0.2, 0.19, pt.z + 1);
  team[7].home.set(Math.min(pt.x + pt.l + 1.8, pt.cx + pt.rx - 0.3), 0.19, pt.z);
  let ct = 0,
    six = false,
    runs = 0,
    shot = null;
  town.six = () => {
    six = true;
    ct = Math.max(ct % 9, 0) > 1.4 && ct % 9 < 8 ? 0 : ct;
  };
  const game = (dt, t) => {
    ct += dt;
    const c = ct % 9;
    if (!town.sees(pt.cx, pt.cz, 28)) return;
    const wk = pt.x + pt.l,
      bw = pt.x - pt.l;
    if (c < 1.55) shot = null;
    const run = clamp(c / 1.5),
      bx = mix(bw - 5.5, bw + 0.2, run);
    bowler.p.set(
      c < 7.2 ? bx + clamp(c - 1.5, 0, 1) * 1.2 : mix(bw + 1.4, bw - 5.5, (c - 7.2) / 1.8),
      0.19,
      pt.z - 0.7,
    );
    const arm = c > 1 && c < 1.9 ? ((c - 1) / 0.9) * TAU : 0,
      bp = bowler.p;
    if (!town.party)
      person(mob, bp, c < 7.2 ? 1 : -1, 0, {
        ...bowler,
        go: c < 1.6 || c > 7.2 ? 1 : 0,
        ph: t * 1.9,
        arms: arm
          ? [
              null,
              V2.set(bp.x + Math.sin(arm) * 0.5, bp.y + 1.4 + Math.cos(arm + Math.PI) * -0.55, bp.z + 0.15),
            ]
          : null,
      });
    else person(mob, bp, 1, 0, { ...bowler, go: 0.4, ph: t });
    if (c > 1.55 && c < 2.25) {
      const k = (c - 1.55) / 0.7;
      balls.p.set(
        mix(bw + 0.4, wk - 0.5, k),
        k < 0.62 ? mix(1.95, 0.28, Math.pow(k / 0.62, 1.5)) : mix(0.28, 0.85, (k - 0.62) / 0.38),
        pt.z + 0.1,
      );
    }
    if (c >= 2.25 && !shot) {
      const a = six ? -2.05 + r() * 0.5 : r() * TAU,
        far = six;
      runs = far ? 6 : Math.floor(r() * 4);
      const q = letters[6 + Math.floor(r() * 4)],
        T1 = far ? 3 : 1.6 + r() * 0.7,
        land = far
          ? VA.set(q.x + 2, 0.17 + 2 * F + 0.4, q.oz + L.H * 0.5)
          : VA.set(
              pt.cx + Math.cos(a) * pt.rx * (0.45 + r() * 0.4),
              0.3,
              pt.cz + Math.sin(a) * pt.rz * (0.45 + r() * 0.4),
            );
      shot = {
        from: V(wk - 0.4, 0.85, pt.z + 0.1),
        to: land.clone(),
        T: T1,
        high: far ? 15 : r() * 3 + 0.4,
        far,
      };
      six = false;
      if (far) town.cheer = 3;
    }
    if (shot && c >= 2.25) {
      const k = clamp((c - 2.25) / shot.T);
      if (k < 1) balls.p.lerpVectors(shot.from, shot.to, k).y += Math.sin(k * Math.PI) * shot.high;
      else if (c < 6.6) {
        balls.p.copy(shot.to);
        if (shot.far && !shot.hit) {
          shot.hit = 1;
          town.splash?.(shot.to);
        }
      } else {
        const j = clamp((c - 6.6) / 0.9);
        balls.p.lerpVectors(shot.to, VA.set(bw - 2, 1.2, pt.z), j).y += Math.sin(j * Math.PI) * 4;
      }
    }
    if (c > 1.5 && c < 7.5) mob.add(balls.p, balls.p, 0.13, 0.13, ballC, 0.3);
    team.forEach((m, i) => {
      let tx = m.home.x,
        tz = m.home.z;
      if (i < 2 && shot && !shot.far && runs && c > 2.5 && c < 6) {
        const k = ((c - 2.5) * 0.55) % 2,
          f = k < 1 ? k : 2 - k;
        tx = mix(i ? wk - 0.8 : bw + 0.8, i ? bw + 0.8 : wk - 0.8, f);
        tz = pt.z + (i ? 0.75 : -0.9);
      }
      if (i > 1 && shot && !shot.far && c > 2.3 && c < 6.6) {
        let near = i;
        let bd = 1e9;
        team.forEach((n, j) => {
          if (j > 1) {
            const d = Math.hypot(n.home.x - shot.to.x, n.home.z - shot.to.z);
            if (d < bd) {
              bd = d;
              near = j;
            }
          }
        });
        if (near === i) {
          tx = shot.to.x;
          tz = shot.to.z;
        }
      }
      const dx = tx - m.p.x,
        dz = tz - m.p.z,
        l = Math.hypot(dx, dz),
        v = 5.2,
        go = l > 0.12;
      if (go) {
        const s = Math.min(l, v * dt);
        m.p.x += (dx / l) * s;
        m.p.z += (dz / l) * s;
        m.d.set(dx / l, 0, dz / l);
        m.ph += dt * 2.1;
      } else m.d.lerp(VA.set(balls.p.x - m.p.x, 0, balls.p.z - m.p.z).normalize(), 0.1);
      const o = { ...m, go: go ? 1 : 0, lean: go ? 0.2 : i > 1 ? 0.28 : 0.15, look: 0 };
      if (town.cheer > 0 && i > -1) {
        const s = Math.sin(t * 9 + m.k) * 0.15;
        o.arms = [
          V2.set(m.p.x - 0.25, m.p.y + 1.85 * m.size + s, m.p.z),
          V3.set(m.p.x + 0.25, m.p.y + 1.85 * m.size - s, m.p.z),
        ];
      } else if (i === 1 && !go) {
        const sw = c > 2.1 && c < 2.7 ? smooth(2.1, 2.35, c) : 0,
          ax = m.p.x - 0.35 + sw * 0.1,
          az = m.p.z + 0.35 - sw * 0.7,
          ay = m.p.y + 0.8 + sw * 0.35;
        o.arms = [V2.set(ax, ay, az), V3.set(ax, ay + 0.12, az)];
        mob.add(
          VA.set(ax, ay, az),
          VB.set(ax - 0.2 - sw * 0.5, ay - 0.72 + sw * 0.95, az + 0.1 - sw * 0.35),
          0.045,
          0.07,
          bat,
        );
        m.d.set(-0.5, 0, 0.8);
      }
      person(mob, m.p, m.d.x, m.d.z, o);
    });
    if (town.cheer > 0) town.cheer -= dt;
  };
  yield;
  Object.assign(life, { game });
}
