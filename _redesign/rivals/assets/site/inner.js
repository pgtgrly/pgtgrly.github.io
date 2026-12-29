/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The other pages: the two of them sit on top of the page and keep an eye on each other. The words come first.
import { whileVisible } from './visible.js';
import { sceneRatio } from './surface.js';
import { Actor, wait, go } from './actor.js';
import { Stage } from './stage.js';
import { Line } from './line.js';
import { botch, fetch } from './crew.js';
import { mix } from './ink.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
  el = document.querySelector('.band'),
  kind = el?.dataset.band;
class Ledge extends Stage {
  layout() {
    const { w, h } = this,
      l = (this.main = new Line(40));
    l.lay(
      (t) => [w / 2, mix(-10, h + 10, t)],
      [
        [-30, h + 30],
        [-30, -30],
      ],
    );
    this.lines.push(l);
    this.fy = h - 3;
    this.s = Math.min((h * 0.8) / 112, w / 330);
    this.cx = w / 2;
    this.pose();
  }
  pose() {
    const { W, B, s, cx } = this;
    for (const [c, d] of [
      [W, -1],
      [B, 1],
    ]) {
      c.s = s;
      c.x = cx + d * 72 * s;
      c.y = this.fy;
      c.face = -d;
      c.landed = (a, b) => this.fx.puff(a, b, s * 0.9);
      c.look(null);
      c.grip('mitt');
    }
    if (kind === 'lost') {
      W.set('shrug');
      B.set('peer');
    } else {
      W.set('sit');
      B.set('proud');
    }
    W.look(() => this.mouse || B.spot(8, 80));
    B.look(() => this.mouse || W.spot(8, 80));
    this.on = true;
  }
  move(dt) {
    this.main.tick(dt);
  }
  behind(x) {
    const X = this.w * (this.w < 700 ? 0.9 : 0.93),
      o = { t: this.t, look: [-1, -0.3] };
    if (this.w > 1000) botch(x, X - 44 * this.s, this.fy, this.s * 0.66, o);
    fetch(x, X, this.fy, this.s * 0.62, o);
  }
  art(x) {
    x.fillStyle = '#000';
    x.fillRect(-5, this.fy, this.w + 10, 8);
  }
  *play() {
    const { W, B, s, fx, cx } = this,
      me = this;
    for (let n = 0; ; n++) {
      yield* wait(2.4);
      const [A, Z] = n % 2 ? [W, B] : [B, W];
      A.to('sly', 0.3);
      yield* wait(0.8);
      yield* go(A, cx - A.face * 40 * s, 'tiptoe');
      A.grip('mitt', 'claw');
      A.to('windup', 0.2, 'out');
      yield* wait(0.35);
      A.ones = true;
      A.to('swipe', 0.08, 'out');
      fx.slash(
        A.x + 6 * s * A.face,
        me.fy - 44 * s,
        60 * s,
        A.face > 0 ? 2.4 : 0.74,
        A.face > 0 ? -0.9 : 4.04,
        13 * s,
      );
      me.main.kick(cx, me.fy - 40 * s, 900 * -A.face, 5);
      Z.to('fright', 0.1, 'out');
      fx.lines(...Z.spot(0, 60), 50 * s, s * 0.8);
      yield* wait(0.3);
      A.ones = false;
      A.grip('mitt');
      yield* wait(0.4);
      A.to('laugh', 0.2);
      for (let i = 0; i < 4; i++) {
        yield* wait(0.15);
        A.to(i % 2 ? 'laugh' : 'laugh2', 0.12, 'io');
      }
      const f = A.face;
      yield* go(A, cx - f * 72 * s, 'walk');
      A.face = f;
      A.to('proud', 0.25);
      Z.to(kind === 'lost' ? 'shrug' : 'sit', 0.3);
    }
  }
}
if (el) {
  const st = new Ledge(el, { cats: [new Actor(false), new Actor(true)], lead: () => 0, sound() {} }),
    D = () =>
      sceneRatio(el.clientWidth, el.clientHeight, Math.min(2, devicePixelRatio || 1), 1, 1200000, 4096);
  let bank = 0,
    last = 0,
    W = 0;
  const fit = () => {
    if (!innerWidth || innerWidth === W) return;
    W = innerWidth;
    st.size(D());
    if (calm) {
      for (const c of st.show.cats) {
        c.n = 1;
        c.tick(0);
      }
    }
    st.draw();
    document.documentElement.classList.add('live');
  };
  addEventListener('resize', fit);
  addEventListener('load', fit);
  fit();
  if (!calm) {
    st.script = st.play();
    let glance;
    el.addEventListener('click', (e) => {
      if (e.target.closest?.('a,button')) return;
      const r = el.getBoundingClientRect();
      st.mouse = [e.clientX - r.x, e.clientY - r.y];
      clearTimeout(glance);
      glance = setTimeout(() => (st.mouse = null), 1600);
    });
    whileVisible(
      (t) => {
        const d = Math.min(0.1, Math.max(0, t - last) / 1000);
        last = t;
        if (!st.w) return;
        bank += d;
        let go = 0;
        while (bank >= 1 / 24) {
          bank -= 1 / 24;
          st.tick(1 / 24);
          go = 1;
        }
        if (go) st.draw();
      },
      {
        target: el,
        resume(time) {
          last = time;
        },
      },
    );
  }
}
