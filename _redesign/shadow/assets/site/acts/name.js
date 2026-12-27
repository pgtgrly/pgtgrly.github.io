/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The first act: the name, a maker with a hammer, a peacock.
import { mix, smooth as ease } from '../kit/shape.js';
import words from '../words.js';
import { Puppet } from '../puppet.js';
import * as C from '../cast.js';
import { near, settle, spark, drift, scenery, fly } from './common.js';

export const name = {
  make(w) {
    const board = new Puppet({ d: 0.16, tilt: 0.0004 }),
      man = C.person({ kind: 'turban', prop: 'hammer' }),
      pea = C.peacock({});
    board.grab = false;
    const birds = [0, 1, 2].map(() => C.bird());
    birds.forEach((b, i) => {
      b.grab = false;
      b.scale = 0.8;
      b.ph = i * 2.1;
    });
    return {
      board,
      man,
      pea,
      birds,
      back: [],
      all: [board, ...birds, pea, man],
      hitAt: 0,
      fan: 0,
      sw: 0,
      sv: 0,
    };
  },
  lay(w, m, S) {
    const wide = w.phone ? S.w * 0.94 : Math.min(S.w * 0.73, 11.8),
      h = w.phone ? wide * 0.74 : Math.min(4.95, wide * 0.44),
      key = Math.round(wide * 20) + 'x' + Math.round(h * 20);
    if (m.key !== key) {
      m.key = key;
      const p = C.nameBoard(
        words.name.toUpperCase().split(/\s+/),
        Math.round(wide * 100),
        Math.round(h * 100),
        {
          small: w.phone,
        },
      );
      if (m.board.list.length) {
        w.light.drop(m.board.by.b.piece);
        m.board.by.b.piece = p;
      } else m.board.add('b', p);
      w.need(m.board);
    }
    m.W = wide;
    m.H = h;
    m.by = w.phone ? 2.05 : 1.12;
    const k = w.phone ? 0.5 : 0.86;
    m.man.scale = k;
    m.pea.scale = k * 1.06;
    m.mx = w.phone ? -S.w * 0.28 : -wide / 2 - 0.55;
    m.my = w.phone ? -0.72 : -1.2;
    m.px = w.phone ? S.w * 0.27 : wide / 2 + 0.55;
    m.py = w.phone ? -1.05 : -1.75;
    if (!m.set) {
      m.set = 1;
      m.man.x = m.mx - 5;
      m.man.y = m.my;
      m.pea.x = m.px + 5;
      m.pea.y = m.py;
      m.pea.turn = m.pea.turnTo = Math.PI;
    }
    const T = C.thing('tree');
    m.back = w.phone
      ? []
      : [
          { p: T, x: -w.hx + 0.5, y: -3.9, s: 1.25, d: 1.7, v: 0, t: 0.0006, o: 0.9 },
          { p: T, x: w.hx - 0.4, y: -3.9, s: 1.35, d: 1.9, v: 0, f: -1, t: 0.0006, o: 0.9 },
        ];
  },
  scene: scenery,
  glow: 1.25,
  lamp: (w, m) => m.by - 0.4,
  play(w, m, dt, t, S) {
    m.sv += (-m.sw * 9 - m.sv * 0.55) * dt;
    m.sw += m.sv * dt;
    m.board.x = m.sw * 0.9;
    m.board.y = m.by + m.sw * m.sw * 0.4;
    m.board.a = m.sw * 0.05 + Math.sin(t * 0.6) * 0.004;
    m.board.tilt = 0.0004 + m.sw * 0.0009;
    // the maker swings, and the board rings
    settle(m.man, m.mx + Math.sin(t * 0.4) * 0.06, m.my, dt);
    const k = t % 3.2,
      up = k < 2.3 ? ease(1.2, 2.2, k) : 1 - ease(2.3, 2.42, k),
      e = m.man.held;
    const bx = m.board.x - m.W / 2 + 0.1,
      by = m.man.y + 1.75 * m.man.scale;
    if (!e)
      m.man.reach(
        'upR',
        'foreR',
        80,
        92,
        mix(bx - 0.3, m.man.x - 0.75 * m.man.scale, up),
        mix(by - 0.2, m.man.y + 2.9 * m.man.scale, up),
        1,
        14,
      ).aim;
    m.man.set('prop', mix(1.05, 2.6, up), 16);
    m.man.set('torso', mix(0.1, -0.1, up), 10).set('head', mix(-0.06, 0.1, up));
    m.man.reach('upL', 'foreL', 80, 92, m.man.x + 0.9 * m.man.scale, m.man.y + 0.55 * m.man.scale, -1, 6);
    m.man.set('thighL', -0.24).set('shinL', 0.3).set('thighR', 0.22).set('shinR', 0.06);
    if (k >= 2.42 && m.hitAt !== Math.floor(t / 3.2) && !e) {
      m.hitAt = Math.floor(t / 3.2);
      m.sv += 0.55;
      spark(w, bx, by, 26, 3.2);
      w.say('hammer', bx);
    }
    settle(m.pea, m.px, m.py, dt, 1.6);
    m.fan = near(m.fan, Math.sin(t * 0.5 - 0.9) > -0.35 ? 1 : 0, 1.6, dt);
    C.fanOut(m.pea, m.fan);
    for (let i = 0; i < m.pea.fan; i++) m.pea.by['f' + i].to += Math.sin(t * 9 + i * 1.3) * 0.014 * m.fan;
    m.pea.set('body', Math.sin(t * 0.9) * 0.05);
    m.birds.forEach((b, i) => fly(w, b, t * 0.5 + b.ph, 2.9 - i * 0.3, S.w * 0.62));
    if (w.phone) m.birds.forEach((b) => (b.show = false));
    drift(w, m, dt);
  },
  poke(w, m, P, x) {
    if (P === m.board) {
      m.sv += (x > m.board.x ? -1 : 1) * 1.5;
      w.say('hammer', x, { gain: 0.6 });
      return true;
    }
  },
};
