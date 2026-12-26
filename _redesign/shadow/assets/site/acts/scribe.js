/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fourth act: the clerk with the trunk writes a page, and a bird takes it away.
import { clamp, smooth as ease } from '../kit/shape.js';
import * as C from '../cast.js';
import { near, settle, drift, scenery } from './common.js';

export const scribe = {
  make(w) {
    const E = C.elephant(),
      leaf = C.single('leafbook', undefined, { d: 0.2 }),
      pen = C.single('pen', undefined, { d: 0.24 }),
      pea = C.bird();
    leaf.rod('a', [-200, 120], 620, -0.04).rod('a', [200, 120], 620, 0.04);
    pen.grab = false;
    pea.grab = false;
    const words = [];
    for (let l = 0; l < 5; l++)
      for (let c = 0; c < 7; c++) {
        const p = C.thing('word', (l * 3 + c) % 9);
        leaf.add('w' + l + c, p, 'a', [-176 + c * 58.6 + (c > 0 ? 0 : 0), -112 + l * 56 + 1]);
        words.push('w' + l + c);
      }
    return { E, leaf, pen, bird: pea, words, back: [], all: [leaf, E, pen, pea] };
  },
  lay(w, m, S) {
    const k = w.phone ? Math.min(S.k, (S.top - w.floor) / 5.1) : S.k;
    m.E.scale = k * (w.phone ? 0.96 : 1.12);
    m.leaf.scale = k * (w.phone ? 0.62 : 0.78);
    m.pen.scale = k * 0.8;
    m.bird.scale = k * 0.85;
    m.ex = S.cx - S.w * (w.phone ? 0.2 : 0.19);
    m.ey = w.floor + 2.04 * m.E.scale;
    m.lx = w.phone ? S.cx + S.w * 0.26 : S.x1 - 2.15 * k;
    m.ly = w.phone ? w.floor + 3.2 * k : 1.45;
    if (!m.set) {
      m.set = 1;
      m.E.x = m.ex - 9;
      m.E.y = m.ey;
      m.leaf.x = m.lx;
      m.leaf.y = m.ly;
    }
    m.back = w.phone
      ? []
      : [{ p: C.thing('tree'), x: S.x0 + 0.4, y: -3.9, s: 1.3 * k, d: 1.8, v: 0, t: 0.0006, o: 0.9 }];
  },
  scene: scenery,
  play(w, m, dt, t, S) {
    const E = m.E,
      s = E.scale,
      T = 15.5,
      k = t % T,
      prog = clamp((k - 1.4) / 10.6) * m.words.length,
      i = Math.min(m.words.length - 1, Math.floor(prog)),
      off = ease(12.6, 14.4, k),
      arr = 1 - ease(0, 1.1, k);
    m.words.forEach((n, j) => {
      m.leaf.by[n].fade = j < prog ? clamp((prog - j) * 1.4) : 0;
    });
    if (!m.leaf.held) {
      m.leaf.x = near(m.leaf.x, m.lx + off * 6, off > 0 ? 6 : 5, dt);
      m.leaf.y = near(m.leaf.y, m.ly + off * 5 + arr * 6 + Math.sin(t) * 0.04, 6, dt);
    }
    m.leaf.a = off * -0.25 + Math.sin(t * 0.8) * 0.012;
    const X = E.x;
    settle(E, m.ex, m.ey, dt, 1.6);
    const v = (E.x - X) / Math.max(dt, 0.001),
      sp = clamp(Math.abs(v) * 0.8);
    m.ph = (m.ph || 0) + (v * dt * 1.1) / s;
    [
      ['A', 0],
      ['B', Math.PI],
      ['C', Math.PI * 0.5],
      ['D', Math.PI * 1.5],
    ].forEach(([q, o]) => {
      const a = m.ph * 2.2 + o;
      E.set('leg' + q, Math.sin(a) * 0.34 * sp, 10).set('foot' + q, Math.max(0, Math.cos(a)) * 0.4 * sp, 10);
    });
    E.a = Math.sin(t * 0.9) * 0.012;
    E.set('head', -0.08 + Math.sin(t * 0.7) * 0.05).set('ear', Math.sin(t * 1.7) * 0.22 - 0.06);
    // the trunk goes where the word goes
    const u = prog % 1,
      busy = k > 1.3 && k < 12.1 && !m.leaf.held;
    if (busy && i !== m.wrote) w.say('scratch', m.leaf.x);
    m.wrote = i;
    let g = busy
      ? m.leaf.point(m.words[i], -20 + u * 40, Math.sin(t * 31) * 5)
      : [E.x + (2.9 + Math.sin(t * 1.3) * 0.15) * s, E.y + (0.1 + Math.sin(t) * 0.3) * s];
    m.g = m.g ? [near(m.g[0], g[0], 13, dt), near(m.g[1], g[1], 13, dt)] : g;
    const tip = [m.g[0] - 0.28 * m.pen.scale, m.g[1] + 0.8 * m.pen.scale];
    E.curl('trunk', 9, 30, tip[0], tip[1], dt);
    const e = E.point('trunk8', 0, 30);
    m.pen.x = m.g[0] + (e[0] - tip[0]);
    m.pen.y = m.g[1] + 0.14 * m.pen.scale + (e[1] - tip[1]);
    m.pen.a = -0.34;
    const b = m.bird;
    if (off > 0) {
      b.show = true;
      b.x = m.leaf.x - 0.2;
      b.y = m.leaf.y + 1.5 * m.leaf.scale + 0.3;
      b.turnTo = 0;
    } else {
      b.x = E.x - 0.1 * s;
      b.y = E.y + 3.35 * s;
      b.turnTo = Math.sin(t * 0.4) > 0 ? 0 : Math.PI;
    }
    const f = off > 0 ? Math.sin(w.t * 15) * 0.9 : 0;
    b.set('w', off > 0 ? f + 0.2 : 0.9, 40).set('v', off > 0 ? -f * 0.7 + 0.6 : 1.0, 40);
    b.a = off > 0 ? -0.1 : Math.sin(t * 2) * 0.05;
    drift(w, m, dt);
  },
};
