/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The blog, the posts and the lost page: a strip of the same cloth, with the company on its way somewhere.
import { whileVisible } from './visible.js';
import { clamp } from './kit/shape.js';
import { Light } from './light.js';
import { setRes } from './hide.js';
import { Puppet } from './puppet.js';
import * as C from './cast.js';
import { STANDS } from './cast/botch.js';
import { TALL } from './cast/fetch.js';
import { Beat } from './drum.js';

const root = document.documentElement,
  cv = document.querySelector('.bill canvas'),
  lost = document.body.classList.contains('lost'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(location.search);
async function begin() {
  const L = new Light(cv, { keep: /[?&]still/.test(location.search) }),
    dpr = Math.min(devicePixelRatio || 1, document.documentElement.hasAttribute('data-low-power') ? 1 : 1.5),
    W = { t: 0, lamp: { x: 0, y: 1, D: 7, out: 0 }, hits: [0, 0], quake: 0, flash: 0, hx: 8, phone: true };
  await L.ready;
  let vw,
    vh,
    val,
    crowd,
    bw = 0;
  const put = (p) => {
    if (p && !p.tex && p.cv) L.upload(p);
    return p;
  };
  setRes(clamp(((cv.clientHeight * dpr) / 1000) * 1.1, 0.3, 1.2));
  Puppet.stick = put(C.stick());
  const all = [];
  const man = C.person({ kind: 'turban', prop: 'hammer' });
  let walkers = [];
  const beat = new Beat({ on: false }); // the strip is silent, but he drums all the same
  if (lost) all.push(man);
  else {
    const E = C.elephant(),
      M = C.monkey(),
      fetch = new C.Fetch(),
      botch = new C.Botch(),
      lady = C.person({ kind: 'bun', lady: true, cloth: C.DY.green, trim: C.DY.red });
    walkers = [
      [E, 0, 1.3, 2.04, 'four'],
      [man, -4.6, 1.15, 2.0, 'two'],
      [lady, -6.9, 1.1, 2.0, 'two'],
      [fetch, -10, 1.2, TALL / 100, 'dog'],
      [botch, -13.2, 1.15, STANDS / 100, 'drum'],
      [M, -16.4, 1.15, 2.0, 'two'],
    ];
    all.push(...walkers.map((q) => q[0]));
  }
  for (const P of all) for (const n of P.list) put(n.piece);
  const board0 = new Puppet({ d: 0.16, tilt: 0.0004 });
  const fit = () => {
    vw = cv.clientWidth;
    vh = cv.clientHeight;
    if (!vw || !vh) return;
    L.size(vw, vh, dpr);
    W.hx = L.half[0];
    L.drop(val);
    val = put(
      C.valance(2 * W.hx * 100 + 40, ((document.querySelector('.nav').offsetHeight + 6) * 1000) / vh + 26),
    );
    crowd = C.crowd(W, put);
    if (lost) {
      const w = Math.min(W.hx * 1.7, 9.5);
      if (Math.abs(w - bw) > 0.2) {
        bw = w;
        const p = put(
          C.nameBoard(['404'], Math.round(w * 100), Math.round(Math.min(5, w * 0.52) * 100), {
            small: w < 7,
          }),
        );
        if (board0.list.length) {
          L.drop(board0.by.b.piece);
          board0.by.b.piece = p;
        } else board0.add('b', p);
      }
    }
  };
  let mx = null,
    my = 1;
  addEventListener(
    'click',
    (e) => {
      const r = cv.getBoundingClientRect();
      if (e.target.closest?.('a,button') || e.clientY < r.top || e.clientY > r.bottom) return;
      mx = (((e.clientX - r.left) / r.width) * 2 - 1) * W.hx;
      my = clamp((1 - ((e.clientY - r.top) / r.height) * 2) * 5, -2, 3.5);
    },
    { passive: true },
  );
  const FLOOR = -3.9,
    step = (dt) => {
      W.t += dt;
      const t = W.t,
        l = W.lamp;
      l.x += ((mx ?? Math.sin(t * 0.2) * W.hx * 0.35) - l.x) * Math.min(1, dt * 4);
      l.y += ((mx == null ? 1 : my) - l.y) * Math.min(1, dt * 4);
      const span = Math.max(W.hx * 2 + 8, 27);
      for (const [P, off, s, h, how] of walkers) {
        P.scale = s;
        const X = ((((off + t * 0.62 + W.hx * 1.0) % span) + span) % span) - span + W.hx + 5;
        P.x = X < -W.hx - 6 ? X + 0 : X;
        P.y = FLOOR + h * s;
        const ph = (t * 0.62 * 1.35) / s + off;
        if (how === 'two') {
          C.stride(P, ph * 1.3, 0.8);
          P.set('upR', 0.3 + Math.sin(ph * 2) * 0.2)
            .set('foreR', 0.5)
            .set('upL', -0.4)
            .set('foreL', -1.2)
            .set('prop', 1.5);
          if (P.by.tail0)
            for (let i = 0; i < 11; i++)
              P.set('tail' + i, i ? Math.sin(t * 2.2 - i * 0.5) * 0.18 - 0.2 : 1.9);
        } else if (how === 'drum') {
          P.y += Math.abs(Math.sin(ph * 1.6)) * 0.05;
          P.live(dt, t, { beats: beat.step(dt), walk: ph * 1.6 });
        } else if (how === 'dog') P.live(dt, t);
        else {
          [
            ['A', 0],
            ['B', Math.PI],
            ['C', 1.6],
            ['D', 4.7],
          ].forEach(([q, o]) => {
            const a = ph * 2 + o;
            P.set('leg' + q, Math.sin(a) * 0.36).set('foot' + q, Math.max(0, Math.cos(a)) * 0.5);
          });
          P.set('ear', Math.sin(t * 1.7) * 0.2);
          P.curl('trunk', 9, 30, P.x + 3.0 * s, P.y + (0.3 + Math.sin(t * 0.9)) * s, dt);
        }
      }
      if (lost) {
        board0.y = 0.75;
        board0.a = -0.1 + Math.sin(t * 0.9) * 0.03;
        const s = (man.scale = Math.min(0.95, W.hx / 5.2));
        man.x = Math.min(bw / 2 + 1.0, W.hx - 0.8);
        man.turnTo = Math.PI;
        man.y = FLOOR + 2 * s;
        man
          .reach('upR', 'foreR', 80, 92, man.x - 0.15 * s, man.y + (3.0 + Math.sin(t * 9) * 0.05) * s, 1)
          .set('prop', 2.4)
          .set('head', -0.12 + Math.sin(t * 0.8) * 0.12);
        man.reach('upL', 'foreL', 80, 92, man.x - 0.6 * s, man.y + 0.4 * s, -1);
        board0.step(dt, t);
      }
      for (const P of all) P.step(dt, t);
      crowd.step(W, dt);
    };
  const paint = () => {
    const f = Math.sin(W.t * 11.3 + Math.sin(W.t * 7.1) * 2),
      l = W.lamp;
    L.lamp = [l.x, l.y, lost ? 8 : 12, 0.17];
    L.begin();
    if (lost) board0.draw(L);
    for (const P of all) P.draw(L);
    L.draw(val, [0.01, 0, 0, -0.01, -W.hx - 0.2, 5], [0.05, 0, 0]);
    L.show(W.t, [1.35 + 0.04 * f, 0, 0.5 + 0.5 * f], 0, -4.6);
    L.front();
    crowd.draw(L, W);
    L.end(W.t, 0);
  };
  fit();
  for (let i = 0; i < 70; i++) step(0.05);
  paint();
  root.classList.add('lit');
  addEventListener('resize', () => {
    fit();
    if (vw && vh) {
      step(0.001);
      paint();
    }
  });
  if (still) return;
  let last = 0,
    slow = 0;
  const loop = (t) => {
    const raw = Math.max(0, t - last) / 1000;
    if (raw < 0.03) return;
    last = t;

    if (raw < 1.5) slow = raw > 0.09 ? slow + raw : Math.max(0, slow - raw);
    if (slow > 3) {
      slow = 3;
      if (raw < 0.9 && Math.random() > 0.35) return;
    }
    step(Math.min(raw, 0.05));
    paint();
  };
  const stop = whileVisible(loop, {
    resume(time) {
      last = time;
    },
    target: cv,
  });
  cv.addEventListener('webglcontextlost', () => {
    stop();
    root.classList.remove('lit');
  });
}
const go = async () => {
  if (!cv.clientWidth || !cv.clientHeight) return addEventListener('resize', go, { once: true });
  try {
    await begin();
  } catch (e) {
    console.info(
      'The lamp would not light, so the page is showing its words alone.',
      String(e?.stack || e).slice(0, 600),
    );
    root.classList.remove('lit');
  }
};
go();
