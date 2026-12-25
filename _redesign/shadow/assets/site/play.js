// The play. The pointer holds the lamp; the company does the rest.
import { clamp, mix, smooth as ease, rng } from './kit/shape.js';
import { Light } from './light.js';
import { setRes } from './hide.js';
import { Puppet } from './puppet.js';
import * as C from './cast.js';
import { acts } from './acts.js';
import { Drums, TALA } from './drum.js';

const root = document.documentElement,
  canvas = document.querySelector('.cloth'),
  Q = new URLSearchParams(location.search),
  PIN = Q.has('u'),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || Q.has('still'),
  sections = [...document.querySelectorAll('.act')],
  boards = sections.map((s) => s.querySelector('.board'));
const w = {
  t: 0,
  lamp: { x: 0, y: 0.6, D: 7, gx: 0, gy: 0.6, press: 0, out: 0 },
  flash: 0,
  beat: 0,
  still,
  mouse: null,
  sparks: [],
  phone: false,
  C,
  pull: null,
  r: rng(5),
  quake: 0,
  glow: 1.5,
  hits: [0, 0],
};

function begin() {
  const L = (w.light = new Light(canvas, { keep: PIN }));
  let vw = 0,
    vh = 0,
    scale = 1,
    dpr = 1;
  const card = L.gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      L.gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : L.gl.RENDERER),
    ),
    full = still || PIN;
  dpr = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 2 : 1.6);
  if (soft && !full) scale = 0.6;
  setRes(clamp(((innerHeight * dpr * scale) / 1000) * 1.08, 0.5, 1.7));
  Puppet.stick = L.upload(C.stick());
  const put = (p) => {
    if (p && !p.tex && p.cv) L.upload(p);
    return p;
  };
  w.need = (P) => {
    for (const n of P.list || []) put(n.piece);
    return P;
  };
  w.put = put;
  const view = () => {
    vw = canvas.clientWidth || innerWidth;
    vh = canvas.clientHeight || innerHeight;
    L.size(vw, vh, dpr * scale);
    w.hx = L.half[0];
    w.phone = vw < 832;
  };
  /* the frame, the boards for the words, the people in front */
  let val = null,
    bw = [];
  const frame = () => {
    L.drop(val);
    const wide = 2 * w.hx * 100 + 40;
    val = put(
      C.valance(wide, Math.max(46, ((document.querySelector('.top')?.offsetHeight || 44) * 1000) / vh + 21)),
    );
    w.crowd = C.crowd(w, put);
  };
  const cutBoards = () => {
    sections.forEach((s, i) => boards[i].style.setProperty('--h', boards[i].offsetHeight + 'px'));
    boards.forEach((b, i) => {
      const W = Math.round((b.offsetWidth * 1000) / vh),
        H = Math.round((b.offsetHeight * 1000) / vh);
      if (bw[i] && bw[i].W === W && bw[i].H === H) return;
      L.drop(bw[i]?.p);
      bw[i] = { W, H, p: put(C.board(W, H)), a: 0, v: 0 };
    });
  };
  let tops = [];
  const measure = () => {
    view();
    cutBoards();
    tops = sections.map((s) => s.getBoundingClientRect().top + scrollY);
  };
  const where = () => {
    if (PIN) return w.pin;
    const y = scrollY + innerHeight * 0.45;
    let i = 0;
    while (i < tops.length - 1 && y >= tops[i + 1]) i++;
    return i;
  };
  w.pin = +(Q.get('u') || 0);
  let now = -1,
    old = -1,
    change = 1;
  const stage = (i) => {
    const b = boards[i],
      r = b.getBoundingClientRect(),
      side = sections[i].classList.contains('right'),
      wide = sections[i].classList.contains('wide'),
      u = (v) => ((v / vw) * 2 - 1) * w.hx;
    w.floor = w.phone ? -3.3 : -3.35;
    if (w.phone || wide)
      return {
        x0: -w.hx,
        x1: w.hx,
        cx: 0,
        w: w.hx * 2,
        k: clamp((w.hx * 2) / 9.2, 0.5, 1),
        top: wide ? 4.2 : 5 - ((90 + b.offsetHeight) / vh) * 10,
        wide,
      };
    const a = side ? -w.hx : u(r.right) + 0.1,
      z = side ? u(r.left) - 0.1 : w.hx;
    return { x0: a, x1: z, cx: (a + z) / 2, w: z - a, k: clamp((z - a) / 9.6, 0.6, 1.08), top: 4.2 };
  };
  const ready = (i) => {
    const A = acts[i];
    if (!A) return;
    w.S = stage(i);
    if (!A.made) {
      A.made = A.make(w) || {};
      for (const P of A.made.all || []) w.need(P);
    }
    if (A.lay) A.lay(w, A.made, w.S);
  };
  const go = (i) => {
    if (i === now) return;
    old = now;
    now = i;
    acts[old]?.leave?.(w);
    w.side = sections[i].classList.contains('right') ? 1 : 0;
    change = old < 0 || still ? 1 : 0;
    ready(i);
    acts[i].t = 0;
    w.pull = null;
    acts[i].enter?.(w, acts[i].made, w.S);
  };

  const drums = new Drums(),
    knob = document.querySelector('[data-drum]');
  w.boom = () => drums.boom();
  w.hit = (v) => drums.bell(v * 1.4);
  if (knob && !still) {
    knob.hidden = false;
    knob.addEventListener('click', () => {
      drums.on ? drums.stop() : drums.start();
      knob.textContent = drums.on ? 'Turn off the drums' : 'Turn on the drums';
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) drums.a?.suspend();
      else if (drums.on) drums.a.resume();
    });
  }

  /* the hand that holds the lamp */
  const toStage = (e) => [((e.clientX / vw) * 2 - 1) * w.hx, (1 - (e.clientY / vh) * 2) * 5];
  addEventListener(
    'pointermove',
    (e) => {
      const [x, y] = toStage(e);
      w.mouse = { x, y, at: w.t };
      if (w.pull) {
        w.pull.gx = x;
        w.pull.gy = y;
      } else {
        w.lamp.gx = x;
        w.lamp.gy = y;
      }
    },
    { passive: true },
  );
  addEventListener(
    'pointerdown',
    (e) => {
      if (e.target.closest?.('a,button,.board')) return;
      const [x, y] = toStage(e),
        lamp = [w.lamp.x, w.lamp.y, w.lamp.D];
      w.mouse = { x, y, at: w.t };
      for (const P of [...(acts[now].made?.all || [])].reverse()) {
        const n = P.hit?.(x, y, lamp);
        if (n) {
          if (acts[now].poke?.(w, acts[now].made, P, n, x, y)) break;
          if (P.grab !== false) {
            w.pull = { P, ox: P.x - x, oy: P.y - y, gx: x, gy: y };
            P.held = true;
          }
          break;
        }
      }
      if (!w.pull) {
        w.lamp.press = 1;
        w.lamp.gx = x;
        w.lamp.gy = y;
      }
      canvas.classList.toggle('grip', !!w.pull);
      if (still) requestAnimationFrame(() => paint(0.03));
    },
    { passive: true },
  );
  const free = () => {
    w.lamp.press = 0;
    if (w.pull) {
      w.pull.P.held = false;
      w.pull.P.dropped = w.t;
    }
    w.pull = null;
  };
  for (const e of ['pointerup', 'pointercancel', 'blur']) addEventListener(e, free);

  function advance(dt) {
    w.t += dt;
    const A = acts[now],
      P = w.lamp,
      idle = !w.mouse || w.t - w.mouse.at > 7;
    {
      const a = Math.floor(w.beat * 7.4);
      w.beat += dt;
      const b = Math.floor(w.beat * 7.4);
      for (const i of [0, 1]) w.hits[i] = Math.max(0, w.hits[i] - dt * 8);
      if (b !== a) {
        const c = TALA[b % TALA.length];
        if (c !== '.') {
          w.hits[c === 'D' || c === 'k' ? 0 : 1] = 1;
          drums.stroke(c, c === 'D' || c === 'N' ? 0.8 : 0.5);
        }
        if (b % 8 === 0) drums.bell(0.35);
      }
    }
    if (idle) {
      const S = w.S;
      P.gx = mix(-1, 1, 0.5 + 0.5 * Math.sin(w.t * 0.23)) * Math.min(2.4, S.w * 0.22) + S.cx * 0.8;
      P.gy = (A.lamp ? A.lamp(w, A.made) : 0.9) + Math.sin(w.t * 0.31) * 0.7;
    }
    const k = Math.min(1, dt * 5.5);
    P.x += (P.gx - P.x) * k;
    P.y += (clamp(P.gy, -3.4, 4.4) - P.y) * k;
    P.D += (mix(7, 4.1, P.press) - P.D) * Math.min(1, dt * 4);
    const f = 0.5 + 0.5 * Math.sin(w.t * 11.3 + Math.sin(w.t * 7.1) * 2),
      g = Math.sin(w.t * 23.7 + 1.3) * 0.5 + Math.sin(w.t * 3.1);
    w.fl = [
      clamp(
        (1 - P.out) *
          (0.96 + 0.035 * f + 0.025 * g) *
          (w.glow += ((A.glow || 1) - w.glow) * Math.min(1, dt * 2)),
        0,
        2.4,
      ),
      g * 0.035 + (P.gx - P.x) * 0.02,
      f,
    ];
    w.flash = Math.max(0, w.flash - dt * 2.6);
    w.quake = Math.max(0, w.quake - dt * 1.8);
    if (change < 1) change = Math.min(1, change + dt / 1.5);
    if (w.pull) {
      const q = w.pull,
        B = q.P,
        m = 1 - Math.exp(-dt * 12);
      B.x += (q.gx + q.ox - B.x) * m;
      B.y += (q.gy + q.oy - B.y) * m;
    }
    A.t = (A.t || 0) + dt;
    A.play(w, A.made, dt, A.t, w.S);
    for (const B of A.made.all || []) B.step?.(dt, w.t);
    if (change < 1 && old >= 0) for (const B of acts[old].made.all || []) B.step?.(dt, w.t);
    for (const b of bw) {
      b.v += (-b.a * 30 - b.v * 2.2) * dt;
      b.a += b.v * dt;
    }
    w.crowd?.step(w, dt);
    w.moths?.forEach((m) => m.step(w, dt));
    for (let i = w.sparks.length; i--;) {
      const s = w.sparks[i];
      s.l -= dt / s.life;
      if (s.l <= 0) {
        w.sparks.splice(i, 1);
        continue;
      }
      s.vy -= s.g * dt;
      const q = Math.exp(-s.drag * dt);
      s.vx *= q;
      s.vy *= q;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
  }
  const company = (A, on) => {
    if (!A?.made) return;
    const lift = (1 - on) * 4.6,
      fade = ease(0.02, 0.45, on);
    A.scene?.(w, A.made, fade, lift);
    for (const B of A.made.all || []) {
      const a = B.lift,
        b = B.fade;
      B.lift = a + lift;
      B.fade = b * fade;
      B.draw(L);
      B.lift = a;
      B.fade = b;
    }
  };
  function paint(dt) {
    if (dt) advance(dt);
    L.lamp = [w.lamp.x + w.fl[1], w.lamp.y, w.lamp.D, 0.15 + 0.03 * w.fl[2]];
    L.begin();
    const A = acts[now];
    if (change < 1) company(acts[old], 1 - ease(0, 0.55, change));
    company(A, ease(0.42, 1, change));
    w.moths?.forEach((m) => m.draw(L));
    const px = 10 / vh;
    boards.forEach((b, i) => {
      const r = b.getBoundingClientRect();
      if (r.bottom < -20 || r.top > vh + 20) return;
      const B = bw[i],
        x = (((r.left + r.right) / 2 / vw) * 2 - 1) * w.hx,
        y = 5 - r.top * px,
        s = (r.width * px) / B.W,
        c = Math.cos(B.a * 0.02),
        n = Math.sin(B.a * 0.02);
      const foot = sections[i].classList.contains('wide') && !sections[i].classList.contains('last');
      for (const k of [-1, 1])
        L.draw(
          Puppet.stick,
          [0.0032, 0, 0, -0.09, x + k * r.width * px * 0.36, foot ? y - r.height * px + 0.1 : y + 9],
          [0.1, 0, 0],
          0.9,
        );
      L.draw(B.p, [c * s, -n * s, -n * s, -c * s, x, y], [0.07, 0, 0.0002]);
    });
    if (val) L.draw(val, [0.01, 0, 0, -0.01, -w.hx - 0.2, 5], [0.05, 0, 0]);
    L.show(w.t, w.fl, w.flash, -4.2);
    if (w.sparks.length)
      L.sparks(w.sparks.map((s) => [s.x, s.y, s.s, 0, s.c[0], s.c[1], s.c[2], s.l * s.l * (3 - 2 * s.l)]));
    L.front();
    w.crowd?.draw(L, w);
    L.end(w.t, 0);
  }
  measure();
  frame();
  w.moths = C.moths ? C.moths(w, put) : [];
  go(where());
  if (!acts[now]) throw 'no play';
  for (let i = 0; i < 60; i++) advance(0.05);
  paint(0.016);
  if (PIN || still) root.classList.add('now');
  root.classList.add('lit');
  const fit = () => {
    if (!innerWidth || !innerHeight) return;
    const a = w.hx;
    measure();
    if (Math.abs(a - w.hx) > 0.01) frame();
    w.S = stage(now);
    for (const A of acts) if (A.made && A.lay) A.lay(w, A.made, stage(acts.indexOf(A)));
    paint(still ? 0 : 0.001);
  };
  addEventListener('resize', fit);
  document.fonts?.ready.then(() => {
    measure();
    if (still) paint(0);
  });
  if (PIN) {
    w.run = (n) => {
      for (let i = 1; i < n; i++) advance(0.05);
      paint(0.016);
    };
    window.world = w;
    w.acts = acts;
    window.photograph = (u, n = 30) => {
      w.pin = u;
      scrollTo({ top: tops[Math.floor(u)] + 30, behavior: 'instant' });
      go(Math.floor(u));
      w.S = stage(now);
      acts[now].lay?.(w, acts[now].made, w.S);
      w.run(n);
      return [0, 0];
    };
    if (w.pin) window.photograph(w.pin, +(Q.get('warm') || 30));
    else w.run(+(Q.get('warm') || 20));
    document.title += ' ready';
    return;
  }
  if (still) {
    let q = 0;
    addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(q);
        q = requestAnimationFrame(() => {
          const i = where();
          if (i !== now) {
            go(i);
            for (let k = 0; k < 60; k++) advance(0.05);
          }
          paint(0);
        });
      },
      { passive: true },
    );
    return;
  }
  let last = performance.now(),
    slow = 0;
  const loop = (t) => {
    requestAnimationFrame(loop);
    const raw = Math.max(0, t - last) / 1000;
    last = t;
    if (document.hidden) return;
    go(where());
    paint(clamp(raw, 0.001, 0.05));
    if (raw < 1.5) {
      slow = raw > 1 / 36 ? slow + raw : Math.max(0, slow - raw * 0.5);
      if (slow > 1.5 && scale > 0.45) {
        scale = Math.max(0.45, scale * 0.8);
        slow = -1;
        view();
      }
    }
  };
  requestAnimationFrame(loop);
  // cut the leather for the later acts while nobody is waiting
  let q = 1;
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200)),
    next = () => {
      while (q < acts.length && acts[q].made) q++;
      if (q >= acts.length) return;
      const S = w.S,
        i = q++;
      acts[i].made = acts[i].make(w) || {};
      for (const P of acts[i].made.all || []) w.need(P);
      w.S = S;
      idle(next);
    };
  setTimeout(() => idle(next), 1500);
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
}
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  try {
    begin();
  } catch (e) {
    console.info(
      'The lamp would not light, so the page is showing its words alone.',
      String(e?.stack || e).slice(0, 1200),
    );
    if (PIN) document.title += ' ready';
    root.classList.remove('lit');
  }
};
go();
