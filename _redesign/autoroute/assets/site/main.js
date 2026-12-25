// The board at work: you travel along its main line, and everything you do to it has consequences further down.
import { Bench, SPEC } from './bench.js';
import { Board, STOPS, TEXT, HUES, PORTS } from './board.js';
import { Circuit } from './route.js';
import { U, NETS } from './shade.js';
import * as T from './kit/three.min.js';
import { clamp, mix, smooth, rng } from './kit/shape.js';
import { before, after } from './words.js';

const D = document,
  $ = (s, e = D) => e.querySelector(s),
  $$ = (s, e = D) => [...e.querySelectorAll(s)],
  root = D.documentElement;
const Qy = new URLSearchParams(location.search),
  pin = Qy.has('u') ? +Qy.get('u') : null,
  calm = matchMedia('(prefers-reduced-motion: reduce)'),
  held = pin != null && Qy.has('still');
let still = held || calm.matches;
const stops = $$('.stop'),
  LAST = stops.length - 1,
  blocks = $$('[data-at],[data-port]'),
  title = D.title,
  said = $('.after'),
  mend = $('.mend'),
  tidy = $('.tidy'),
  plug = $('.plug'),
  dots = $$('.line a'),
  K = 10,
  C = new T.Color();
const able = () => {
  try {
    const g = D.createElement('canvas').getContext('webgl2');
    return (
      !!g && !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'))
    );
  } catch {
    return false;
  }
};
const flat = () => {
  root.classList.remove('js');
  root.classList.add('flat');
  D.title = title + ' ready';
};
if (!able()) flat();
else start();

function start() {
  const small = Math.min(innerWidth, innerHeight) < 600,
    r = rng(8);
  let W = 0,
    H = 0,
    layout = '',
    B = null,
    S = null,
    E = null,
    u = pin ?? 0,
    time = 0,
    last = 0,
    dirty = true,
    slow = 0,
    dpr = 1,
    alive = true,
    idle = 0,
    sound = null,
    cv = $('.bench');
  let probe = null,
    wires = true,
    prints = true,
    lamps = [],
    front = 0,
    whole = false,
    over = null,
    odd = null,
    oddT = 0,
    turn = 0,
    shake = 0,
    back = 1,
    spellT = 0,
    hot = null,
    lines = 0,
    volts = 0,
    dim = false;
  const ptr = {
      x: 0,
      y: 0,
      in: false,
      down: false,
      part: null,
      tile: null,
      moved: false,
      g: [0, 0],
      type: 'mouse',
    },
    sway = { x: 0, y: 0, X: 0, Y: 0 },
    lv = new Float32Array(6),
    cam = {};

  /* ---------- the words, laid on the board ---------- */
  const spots = new Map(),
    place = () => {
      spots.clear();
      let port = 0;
      const list = [],
        tall = layout === 'tall';
      for (const e of blocks) {
        const k = e.dataset.at;
        let q;
        if (k) q = TEXT[layout][k];
        else {
          const n = port++,
            p = B0(n);
          q = tall ? [p[0] + 10.5, p[1] - 3, 0, 30, 4.6] : [p[0] - 11, p[1] + 11.4, 0, 22, 3.5];
        }
        e.style.width = q[3] * K + 'px';
        e.style.fontSize = q[4] * K + 'px';
        spots.set(e, { x: q[0], z: q[1], y: q[2], w: q[3], stop: stops.findIndex((s) => s.contains(e)), k });
        if (q[2] === 0) list.push([q[0], q[1], q[3], e.offsetHeight / K]);
      }
      for (const s of spots.values()) s.h = 0;
      for (const [e, s] of spots) s.h = e.offsetHeight / K;
      return list;
    };
  const B0 = (n) => {
      const P = portsAt[layout],
        p = P[n % P.length],
        f = Math.floor(n / P.length);
      return [p[0], p[1] + f * 9];
    },
    portsAt = {
      wide: [
        [84, 268],
        [108, 268],
        [132, 268],
        [156, 270],
        [181, 272],
      ],
      tall: [
        [-19, 733],
        [-19, 750],
        [-19, 766],
        [-19, 786],
        [-19, 805],
      ],
    };

  /* ---------- building it ---------- */
  function build() {
    B = new Board(layout, SPEC);
    S = new Bench(cv, B, { still, small });
    B.words(place());
    S.parts();
    E = new Circuit(6);
    E.v.fill(8);
    for (const n of B.nets) if (n.bus >= 0) E.ohm[n.bus] = 0.1 + n.len * 0.0011;
    S.letters(after);
    S.digits('0.0');
    S.tiles.forEach((t, i) => {
      t.in = !t.late || whole;
      t.t = 1;
      rest(t);
    });
    front = still || pin != null ? 1e4 : 0;
    U.uName.value.set(B.letters[0].hw, front, 0, 1);
    wires = prints = true;
    live();
    lines = 0;
  }
  const rest = (t) => {
    const q = t.in ? t.home : [t.out[0], t.out[1], 0];
    t.x = q[0];
    t.z = q[1];
    t.y = q[2];
    t.r = t.in ? 0 : t.out[2];
  };
  function size() {
    const w = root.clientWidth,
      h = window.innerHeight;
    if (!w || !h) return false;
    W = w;
    H = h;
    const L = w / h > 1.02 ? 'wide' : 'tall';
    root.style.setProperty('--span', span() + 'px');
    if (L !== layout) {
      const first = !layout;
      layout = L;
      root.classList.toggle('wide', L === 'wide');
      root.classList.toggle('tall', L === 'tall');
      if (!first) {
        S.look.r.dispose();
        S.look.r.forceContextLoss();
        const c = cv.cloneNode();
        cv.replaceWith(c);
        cv = c;
        listen();
      }
      build();
    }
    S.size(
      w,
      h,
      held ? Math.min(devicePixelRatio || 1, 2) : Math.min(devicePixelRatio || 1, small ? 2 : 1.75) * dpr,
    );
    dirty = true;
    return true;
  }
  const span = () => H * 2,
    wantU = () => clamp(scrollY / span(), 0, LAST);

  /* ---------- the current ---------- */
  function live() {
    for (const p of B.parts) p.live = 1;
    for (const n of B.nets)
      if (n.b.p)
        n.b.p.live = Math.min(n.b.p.live, (n.a.p ? n.a.p.live : 1) * (n.cut >= 0 && n.bus < 0 ? 0 : 1));
    E.open.fill(0);
    for (const n of B.nets) if (n.bus >= 0 && n.cut >= 0) E.open[n.bus] = 1;
    const c = B.nets.some((n) => n.cut >= 0);
    mend.hidden = !c;
    S.blobsAt(B.nets.filter((n) => n.blob).map((n) => n.blob));
  }
  function snip(h) {
    const n = h.n;
    if (n.cut >= 0) {
      n.blob = [h.x, h.z, n.w * 1.9 + 0.35];
      n.cut = -1;
      n.front = Math.max(0, h.s);
      sound?.solder();
      S.spark(h.x, 0.6, h.z, 5, 26, [2.4, 2.2, 2]);
    } else {
      n.cut = clamp(h.s, 2.2, Math.max(2.2, n.len - 2.2));
      n.blob = null;
      S.spark(h.x, 0.4, h.z, 16, 70);
      sound?.snip();
    }
    live();
    dirty = true;
  }
  const mendAll = () => {
    for (const n of B.nets)
      if (n.cut >= 0) {
        n.front = n.cut;
        n.cut = -1;
      }
    live();
    sound?.solder();
  };
  mend.addEventListener('click', mendAll);
  tidy.addEventListener('click', () => {
    const M = B.parts.filter((p) => p.home);
    for (const p of M) B.lift(p);
    for (const p of M) {
      [p.x, p.z] = p.home;
      p.home = null;
      p.vy = 34;
    }
    for (const p of M) B.land(p);
    wires = prints = true;
    tidy.hidden = true;
    sound?.click();
  });

  /* ---------- the studio's bomb is a capacitor ---------- */
  const say = (t) => {
      if (said) said.textContent = t;
    },
    ODD = [
      ['lost', 'The wires have lost their way.'],
      ['hue', 'Every lamp changed colour.'],
      ['float', 'Gravity took a break.'],
      ['back', 'The current runs backwards.'],
      ['spell', 'The letters needed a moment.'],
      ['dance', 'The parts are dancing.'],
    ].sort(() => r() - 0.5);
  function overload() {
    if (over != null) return;
    if (still) {
      whole = !whole;
      S.tiles.forEach((t, i) => {
        if (t.late) {
          t.in = whole;
          rest(t);
        }
      });
      say(`Bang. ${reads()}`);
      label();
      dirty = true;
      return;
    }
    over = 0;
    say('Charging.');
    sound?.charge(1.9);
  }
  const reads = () => (!after ? '' : whole ? `It says ${after} now.` : `Back to ${before}.`);
  const label = () => {
    if (plug) {
      plug.textContent = whole ? 'Unplug them' : 'Plug in the rest';
      plug.setAttribute('aria-pressed', whole);
    }
  };
  function modules(q) {
    whole = q;
    label();
    S.tiles.forEach((t, i) => {
      if (t.late && t.in !== q) {
        t.in = q;
        t.t = 0;
        t.wait = (i - before.length) * 0.28;
        t.from = [t.x, t.z, t.y, t.r];
      }
    });
    hop(S.fizzV, 60);
  }
  plug?.addEventListener('click', () => {
    if (still) {
      whole = !whole;
      S.tiles.forEach((t, i) => {
        if (t.late) {
          t.in = whole;
          rest(t);
        }
      });
      label();
      dirty = true;
    } else modules(!whole);
    say(reads());
  });
  $('.over')?.addEventListener('click', overload);
  const hop = (o, v) => {
    if (o) o.v = v;
  };
  function bang() {
    over = null;
    S.letters(after);
    const c = S.can.position;
    shake = 1;
    E.fuse = 0;
    E.kick.fill(0);
    U.uFlash.value.set(c.x, 16, c.z, 9000);
    S.spark(c.x, 14, c.z, 90, 150);
    S.spark(c.x, 14, c.z, 40, 90, [7, 6, 4]);
    sound?.boom();
    for (const p of B.parts) {
      const d = Math.hypot(p.x - c.x, p.z - c.z);
      if (d < 130 && p !== ptr.part) {
        p.vy = (1100 / (d + 16)) * (0.7 + r() * 0.6);
        p.wx = (r() - 0.5) * 9;
        p.wz = (r() - 0.5) * 9;
        p.late = d / 420;
      }
    }
    modules(!whole);
    S.fizzV.v = 130;
    S.fizzV.w = 7;
    const f = B.parts.find((p) => p.kind === 'fuse');
    S.spark(f.x, 4, f.z, 24, 60);
    setTimeout(() => {
      E.fuse = 1;
      for (const n of B.nets) if (n.bus >= 0) n.front = 0;
    }, 1300);
    const o = ODD[turn++ % ODD.length];
    odd = o[0];
    oddT = 0;
    say(`Bang. ${reads()} ${o[1]}`.replace('  ', ' '));
    if (odd === 'hue')
      for (const p of B.parts)
        if (/led/.test(p.kind)) S.tint(p, HUES[(HUES.indexOf(p.hue) + 1 + ((r() * 7) | 0)) % HUES.length]);
  }
  function strange(dt) {
    if (!odd) return;
    oddT += dt;
    if (odd === 'lost') {
      const near = B.nets.filter(
        (n) => n.bus < 0 && Math.abs(n.pts[0][0] - cam.x) < 90 && Math.abs(n.pts[0][1] - cam.z) < 80,
      );
      if (oddT < 5) {
        if ((strange.n = (strange.n || 0) + dt) > 0.09) {
          strange.n = 0;
          const n = near[(r() * near.length) | 0];
          if (n) {
            B.route(n, 1 + r() * 6);
            n.lost = true;
            wires = true;
          }
        }
      } else {
        const n = B.nets.find((q) => q.lost);
        if (n) {
          n.lost = false;
          B.route(n);
          n.front = 0;
          wires = true;
        } else odd = null;
      }
    } else if (odd === 'float') {
      if (oddT > 7) odd = null;
    } else if (odd === 'back') {
      back = oddT < 8 ? -1 : 1;
      if (oddT > 8) odd = null;
    } else if (odd === 'spell') {
      if ((spellT += dt) > 0.11) {
        spellT = 0;
        const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
          k = Math.floor((oddT - 1.6) / 0.75);
        S.letters([...after].map((c, i) => (i < k ? c : A[(r() * A.length) | 0])).join(''));
        if (k >= after.length) {
          S.letters(after);
          odd = null;
        }
      }
    } else if (odd === 'dance') {
      const b = Math.floor(oddT * 3.2);
      if (b !== strange.b) {
        strange.b = b;
        for (const p of B.parts)
          if ((p.id + b) % 3 === 0 && !p.up && p.y < 0.1) {
            p.vy = 30 + r() * 16;
            p.wx = (r() - 0.5) * 3;
            p.wz = (r() - 0.5) * 3;
          }
      }
      if (oddT > 6) odd = null;
    } else if (oddT > 6) odd = null;
  }

  /* ---------- parts move ---------- */
  function move(dt) {
    const g = odd === 'float' ? 26 : 520;
    let any = false;
    for (const p of B.parts) {
      if (p.late > 0) {
        p.late -= dt;
        any = true;
        continue;
      }
      if (p === ptr.part) {
        p.y += (8 - p.y) * (1 - Math.exp(-dt * 12));
        const k = 1 - Math.exp(-dt * 18),
          vx = p.x - p.X,
          vz = p.z - p.Z;
        p.X += vx * k;
        p.Z += vz * k;
        p.tz += (clamp(-vx * 0.05, -0.35, 0.35) - p.tz) * k * 0.6;
        p.tx += (clamp(vz * 0.05, -0.35, 0.35) - p.tx) * k * 0.6;
        S.put(p);
        any = true;
        continue;
      }
      const far = Math.abs(p.X - p.x) + Math.abs(p.Z - p.z);
      if (far > 0.01) {
        const k = 1 - Math.exp(-dt * 9);
        p.X += (p.x - p.X) * k;
        p.Z += (p.z - p.Z) * k;
        if (far < 0.06) {
          p.X = p.x;
          p.Z = p.z;
        }
      }
      if (p.y > 0 || p.vy > 0 || far > 0.01) {
        p.vy -= g * dt;
        p.y += p.vy * dt;
        p.tx += (p.wx || 0) * dt;
        p.tz += (p.wz || 0) * dt;
        if (p.y <= 0) {
          p.y = 0;
          if (p.vy < -60) sound?.land(SPEC[p.kind].w, -p.vy / 260);
          p.vy = p.vy < -70 ? -p.vy * 0.28 : 0;
          p.wx = p.wz = 0;
        }
        if (p.y < 5) {
          const f = Math.exp(-dt * 14);
          p.tx *= f;
          p.tz *= f;
        }
        S.put(p);
        any = true;
      } else if (p.tx || p.tz) {
        const f = Math.exp(-dt * 16);
        p.tx = Math.abs(p.tx) < 0.002 ? 0 : p.tx * f;
        p.tz = Math.abs(p.tz) < 0.002 ? 0 : p.tz * f;
        S.put(p);
        any = true;
      }
    }
    return any;
  }
  function tiles(dt) {
    S.tiles.forEach((t, i) => {
      const G = t.g;
      if (t === ptr.tile) {
        const k = 1 - Math.exp(-dt * 18);
        t.x += (t.tx - t.x) * k;
        t.z += (t.tz - t.z) * k;
        t.y += (11 - t.y) * k;
        t.r *= 1 - k * 0.3;
      } else if (t.t < 1) {
        if (t.wait > 0) t.wait -= dt;
        else {
          t.t = Math.min(1, t.t + dt / 0.75);
          const e = t.t * t.t * (3 - 2 * t.t),
            q = t.in ? t.home : [t.out[0], t.out[1], 0],
            to = [...q, t.in ? 0 : t.out[2]];
          t.x = mix(t.from[0], to[0], e);
          t.z = mix(t.from[1], to[1], e);
          t.y = mix(t.from[2], to[2], e) + Math.sin(e * Math.PI) * 20;
          t.r = mix(t.from[3], to[3], e) + (1 - e) * e * 5;
          if (t.t >= 1) {
            rest(t);
            sound?.click();
            if (t.in) S.spark(t.x, 5, t.z, 6, 36, [2, 3, 6]);
          }
        }
      }
      const bob =
          !still && t.in && t.t >= 1 && over == null
            ? Math.max(0, Math.sin(time * 1.7 - i * 0.5)) ** 14 * 0.5
            : 0,
        jit = over != null ? Math.sin(time * 70 + i * 2) * over * 0.22 : 0;
      G.position.set(t.x + jit, t.y + bob, t.z);
      G.rotation.set(0, t.r, 0);
      const on = t.in ? lv[2] * (t.t >= 1 ? 1 : 0.2) : 0;
      t.f.material.emissiveIntensity = 0.06 + on * (0.42 + (over || 0) * 0.3);
    });
  }
  const drawFizz = (dt) => {
    const f = (S.fizzV ||= { y: 0, v: 0, w: 0, a: 0, t: 3 }),
      m = S.fizz,
      h = S.fizzHome;
    if (!still) {
      f.t -= dt;
      if (f.t < 0 && f.y <= 0) {
        f.t = 3 + r() * 4;
        f.v = 32;
      }
    }
    if (f.v || f.y > 0) {
      f.v -= (odd === 'float' ? 30 : 300) * dt;
      f.y += f.v * dt;
      f.a += f.w * dt;
      if (f.y <= 0) {
        f.y = 0;
        f.v = f.v < -60 ? -f.v * 0.3 : 0;
        if (!f.v) {
          f.w = 0;
        }
      }
    }
    if (f.y <= 0 && f.a) {
      f.a = Math.atan2(Math.sin(f.a), Math.cos(f.a)) * Math.exp(-dt * 10);
      if (Math.abs(f.a) < 0.01) f.a = 0;
    }
    m.position.set(h[0], h[1] + f.y, h[2]);
    m.rotation.set(0, Math.sin(time * 1.3) * 0.05 * (still ? 0 : 1), f.a);
    const q = clamp(-f.v * 0.0012, -0.1, 0.1);
    m.scale.set(
      S.B.big.fizz[2] * (1 + q),
      S.B.big.fizz[2] * (1 + Math.min(0.8, f.y * 0.02)),
      S.B.big.fizz[2] * (1 - q),
    );
  };

  /* ---------- lamps, wires and the meter ---------- */
  function glow(dt) {
    const N = S.net.image.data,
      near = Math.round(u);
    lamps.length = 0;
    const add = (x, y, z, c, i, rad) => {
      const dx = x - cam.x,
        dz = z - cam.z;
      if (i > 0.3) lamps.push({ x, y, z, c, i, r: rad, k: i / (500 + dx * dx + dz * dz) });
    };
    for (const p of B.parts) {
      const s = SPEC[p.kind];
      if (!s.lamp) continue;
      const l = lv[p.sec] * p.live * (p.off ? 0 : 1);
      if (p.kind === 'valve') {
        const w = l * (0.85 + 0.15 * Math.sin(time * 7.3) * Math.sin(time * 3.1));
        S.on(p, w);
        add(p.X, 12, p.Z, '#ff6a1c', w * 260, 6);
      } else if (p.kind === 'bulb') {
        const w = l * (0.92 + 0.08 * Math.sin(time * 9.1));
        S.on(p, w * w);
        add(p.X, 13, p.Z, '#ffb45a', w * w * 620, 7);
      } else {
        const q = p.seed * 9,
          k =
            odd === 'dance' || odd === 'hue'
              ? 0.5 + 0.5 * Math.sin(time * 9 - p.x * 0.09 - p.z * 0.05)
              : q < 3
                ? 0.8
                : q < 5
                  ? 0.25 + 0.75 * (Math.sin(time * (1.2 + q * 0.3) + q * 9) > 0)
                  : q < 7
                    ? 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(time * 1.6 + q * 7))
                    : 0.2 + 0.8 * Math.max(0, Math.sin(time * 2.6 - p.x * 0.12 - p.z * 0.1)) ** 3,
          b = l * (still ? 0.85 : k) * (p.kick = Math.max(1, (p.kick || 1) * Math.exp(-dt * 3)));
        S.on(p, b);
        add(
          p.X,
          p.y + (p.kind === 'led' ? 6 : 1.4),
          p.Z,
          p.hue || '#fff0d8',
          b * (p.kind === 'led' ? 95 : 26),
          p.kind === 'led' ? 4 : 2,
        );
      }
    }
    const c = S.can.position;
    if (over != null) add(c.x, 15, c.z, '#ffcf8a', 80 + over * 420, 6);
    else add(c.x, 15, c.z, '#ffcf8a', 46 * lv[2], 6);
    S.heat.value = over != null ? 1 + over * 5 + Math.random() * over * 3 : 0.75 + 0.25 * Math.sin(time * 2);
    const bs = B.big;
    add(bs.screen[0], 13, bs.screen[1] + 8, '#ff9a2e', 210 * lv[3], 12);
    if (ptr.in && !still && ptr.type !== 'touch' && !ptr.over)
      lamps.push({ x: ptr.g[0], y: 9, z: ptr.g[1], c: '#fff1da', i: 150, r: 6, k: 9 });
    S.lamps(lamps, cam.x, cam.z);
    const put = (i, a, b, c2, d, col, m, sp) => {
        const o = i * 4,
          q = (NETS + i) * 4;
        N[o] = a;
        N[o + 1] = b;
        N[o + 2] = c2;
        N[o + 3] = d;
        N[q] = col[0] * m;
        N[q + 1] = col[1] * m;
        N[q + 2] = col[2] * m;
        N[q + 3] = sp;
      },
      col = (n) =>
        (n.col ||=
          n.bus >= 0 || n.w > 0.7
            ? [1, 0.6, 0.16]
            : n.b.p?.hue
              ? (C.set(n.b.p.hue), [C.r * 0.8 + 0.06, C.g * 0.8 + 0.06, C.b * 0.8 + 0.06])
              : [
                  [0.2, 1, 0.55],
                  [1, 0.66, 0.2],
                  [0.35, 0.85, 1],
                ][n.id % 3]);
    if (odd === 'hue' && oddT < 0.1) for (const n of B.nets) n.col = null;
    for (const n of B.nets) {
      const l =
        n.bus >= 0
          ? n.bus
            ? lv[n.bus - 1]
            : E.fuse && !E.open[0]
              ? 1
              : 0.7
          : lv[n.sec] * (n.a.p ? n.a.p.live : 1);
      if (n.front < 900) {
        n.front += dt * (n.bus >= 0 ? 190 : 110) * (l > 0.05 ? 1 : 0);
        if (n.front > n.len + 4) n.front = 1e3;
      }
      n.fl = (n.fl || n.id * 0.37) + dt * (n.bus >= 0 ? 1.3 : 0.5 + (n.id % 5) * 0.14) * back * (0.2 + l);
      put(n.id, l * (n.bus >= 0 ? 1.1 : 0.9), n.front, n.cut, n.fl % 1, col(n), 1, n.bus >= 0 ? 0.045 : 0.07);
    }
    for (let k = 0; k < 8; k++)
      put(
        310 + k,
        (k + Math.floor(time * 3)) % 4 === 0 ? lv[near === 4 ? 4 : 1] * 0.9 : lv[near === 4 ? 4 : 1] * 0.22,
        1e3,
        -1,
        (time * (1 + k * 0.13)) % 1,
        k % 2 ? [0.25, 1, 0.6] : [1, 0.7, 0.25],
        1,
        0.16,
      );
    if (probe) put(probe.id, 1.5, 1e3, -1, (time * 1.6) % 1, [0.75, 0.95, 1], 1, 0.09);
    S.net.needsUpdate = true;
    const v = probe?.pts ? E.v[near] : E.v[0];
    volts += (v - volts) * (1 - Math.exp(-dt * 8));
    S.digits(volts.toFixed(2));
    S.oled.material.uniforms.uLev.value = S.die.material.uniforms.uLev.value = 1;
    S.oled.material.uniforms.uLev.value = lv[3];
    S.die.material.uniforms.uLev.value = lv[4];
    S.oled.material.uniforms.uVoice.value = 0.55 + 0.45 * Math.sin(time * 0.9);
  }
  // a wire that finds its way to wherever you point
  function follow() {
    if (!ptr.in || still || ptr.type === 'touch' || ptr.part || ptr.tile || ptr.over) {
      if (probe) {
        probe = null;
        wires = true;
      }
      return;
    }
    const [x, z] = ptr.g;
    if (probe && Math.hypot(probe.x - x, probe.z - z) < 0.45) return;
    const from = (() => {
      let best = null,
        m = 1e9;
      const near = Math.round(u);
      for (const p of B.parts) {
        if (p.sec !== near || p.kind === 'jack') continue;
        SPEC[p.kind].pins.forEach((_, i) => {
          const e = { p, i },
            [a, b] = B.pin(e),
            d = Math.abs(Math.hypot(a - x, b - z) - 26) + (probe?.a?.p === p ? -14 : 0);
          if (d < m) {
            m = d;
            best = e;
          }
        });
      }
      return best;
    })();
    if (!from) return;
    const n = { id: 308, w: 0.2, a: from, b: { x, z }, bus: -1, x, z };
    if (probe?.cells) B.router.lay(probe.cells, -1);
    B.route(n);
    B.router.lay(n.cells || [], -1);
    if (n.cells) n.cells = null;
    if (n.air) {
      if (probe) probe.cells = null;
      return;
    }
    probe = n;
    wires = true;
  }

  /* ---------- hands ---------- */
  const pickPart = (px, py) => {
      let best = null,
        m = 1e9;
      for (const p of B.parts) {
        if (p.fixed) continue;
        const s = SPEC[p.kind],
          [a, b] = B.half(p),
          [x, z] = S.ground(px, py, Math.min(s.h * 0.55, 9)),
          e = ptr.type === 'touch' ? 1.6 : 0.4;
        if (Math.abs(x - p.X) < a + e && Math.abs(z - p.Z) < b + e) {
          const d = Math.hypot(x - p.X, z - p.Z);
          if (d < m) {
            m = d;
            best = p;
          }
        }
      }
      return best;
    },
    pickTile = (px, py) =>
      S.tiles.find((t, i) => {
        if (i < 3) return false;
        const [x, z] = S.ground(px, py, t.y + 4);
        return Math.abs(x - t.x) < t.s * 0.62 && Math.abs(z - t.z) < t.s * 0.62;
      });
  const see = (e) => {
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    ptr.type = e.pointerType;
    ptr.over = !!e.target.closest?.('a,button');
    if (S) ptr.g = S.ground(ptr.x, ptr.y);
  };
  let list = [];
  addEventListener(
    'pointermove',
    (e) => {
      see(e);
      ptr.in = true;
      idle = 0;
      if (still) return;
      sway.X = (e.clientX / W - 0.5) * 2;
      sway.Y = (e.clientY / H - 0.5) * 2;
      if (!ptr.down) {
        const h = !ptr.over && e.pointerType !== 'touch';
        cv.style.cursor = !h
          ? ''
          : pickTile(ptr.x, ptr.y) || pickPart(ptr.x, ptr.y)
            ? 'grab'
            : B.near(...ptr.g, 0.9)
              ? 'crosshair'
              : '';
        return;
      }
      if (!ptr.moved && Math.hypot(e.clientX - ptr.x0, e.clientY - ptr.y0) > 6) {
        ptr.moved = true;
        if (ptr.want) {
          const p = (ptr.part = ptr.want);
          p.home ||= [p.x, p.z];
          B.lift(p);
          prints = true;
          ptr.held = p.nets.filter((n) => n.id != null);
          cv.style.cursor = 'grabbing';
          sound?.lift();
        } else if (ptr.wantT) {
          ptr.tile = ptr.wantT;
          ptr.tile.t = 1;
          ptr.tile.tx = ptr.tile.x;
          ptr.tile.tz = ptr.tile.z;
          cv.style.cursor = 'grabbing';
        }
      }
      if (ptr.part) {
        const p = ptr.part,
          [x, z] = S.ground(ptr.x, ptr.y, 8),
          nx = x + ptr.dx,
          nz = z + ptr.dz,
          [a, b] = B.half(p),
          ok = (X, Z) => B.free(X, Z, a, b, p, 0, true);
        if (ok(nx, nz)) {
          p.x = nx;
          p.z = nz;
        } else if (ok(nx, p.z)) p.x = nx;
        else if (ok(p.x, nz)) p.z = nz;
        list = ptr.held;
      } else if (ptr.tile) {
        const [x, z] = S.ground(ptr.x, ptr.y, 10);
        ptr.tile.tx = x + ptr.dx;
        ptr.tile.tz = z + ptr.dz;
      }
    },
    { passive: true },
  );
  function listen() {
    cv.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      see(e);
      ptr.in = true;
      if (still) return;
      ptr.down = true;
      ptr.moved = false;
      ptr.x0 = e.clientX;
      ptr.y0 = e.clientY;
      ptr.wantT = pickTile(ptr.x, ptr.y);
      ptr.want = ptr.wantT ? null : pickPart(ptr.x, ptr.y);
      const q = ptr.want || ptr.wantT;
      if (q) {
        const [x, z] = S.ground(ptr.x, ptr.y, ptr.want ? 8 : 10);
        ptr.dx = (q.x ?? 0) - x;
        ptr.dz = q.z - z;
        if (e.pointerType !== 'touch') cv.setPointerCapture?.(e.pointerId);
      }
    });
    cv.addEventListener('webglcontextlost', (e) => {
      if (e.target !== cv) return;
      e.preventDefault();
      alive = false;
      flat();
    });
    cv.addEventListener(
      'touchmove',
      (e) => {
        if (ptr.part || ptr.tile) e.preventDefault();
      },
      { passive: false },
    );
  }
  listen();
  const up = (e) => {
    if (!ptr.down) return;
    const p = ptr.part,
      t = ptr.tile;
    ptr.down = false;
    ptr.part = ptr.tile = null;
    if (p) {
      B.spot(p);
      p.x = Math.round(p.x * 2) / 2;
      p.z = Math.round(p.z * 2) / 2;
      p.vy = 0;
      B.land(p);
      wires = prints = true;
      tidy.hidden = false;
      list = [];
    } else if (t) {
      const d = Math.hypot(t.tx - t.home[0], t.tz - t.home[1]),
        i = S.tiles.indexOf(t),
        was = t.in;
      t.in = d < 9;
      t.from = [t.x, t.z, t.y, t.r];
      t.t = 0;
      t.wait = 0;
      whole = S.tiles.every((q) => q.in);
      label();
      if (t.in && !was) {
        hop(S.fizzV, 60);
        say(whole ? reads() : '');
      }
    } else if (!ptr.moved && e.type === 'pointerup') tap();
    if (e.pointerType === 'touch') ptr.in = false;
    cv.style.cursor = '';
  };
  addEventListener('pointerup', up, { passive: true });
  addEventListener('pointercancel', up, { passive: true });
  D.addEventListener('mouseleave', () => {
    ptr.in = false;
    sway.X = sway.Y = 0;
  });
  function tap() {
    if (ptr.wantT) {
      modules(!whole);
      return;
    }
    const [x, z] = S.ground(ptr.x, ptr.y, 8),
      c = S.can.position;
    if (Math.hypot(x - c.x, z - c.z) < S.st.R + 2) {
      overload();
      return;
    }
    const f = S.fizz.position;
    if (Math.hypot(x - f.x, z - f.z) < 13 * B.big.fizz[2]) {
      S.fizzV.v = 90;
      S.fizzV.w = r() < 0.5 ? 9 : -9;
      sound?.squeak();
      return;
    }
    const p = ptr.want;
    if (p) {
      p.vy = 60;
      p.wx = (r() - 0.5) * 5;
      p.wz = (r() - 0.5) * 5;
      if (/led/.test(p.kind)) {
        p.off = !p.off;
        p.kick = 3;
      }
      sound?.click();
      return;
    }
    const h = B.near(...ptr.g, ptr.type === 'touch' ? 2.4 : 1.1);
    if (h) snip(h);
    else S.spark(ptr.g[0], 0.5, ptr.g[1], 3, 24, [1.5, 2, 2.4]);
  }
  const go = (i) => scrollTo({ top: i * span(), behavior: still ? 'instant' : 'smooth' });
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const i = stops.findIndex((q) => '#' + q.id === a.getAttribute('href'));
      if (i < 0) return;
      e.preventDefault();
      go(i);
      if (!a.closest('.line')) {
        const c = $('.copy', stops[i]);
        c.tabIndex = -1;
        c.focus({ preventScroll: true });
      }
    }),
  );
  D.addEventListener('focusin', (e) => {
    const i = stops.findIndex((c) => c.contains(e.target));
    if (i >= 0 && Math.abs(wantU() - i) > 0.1 && pin == null)
      scrollTo({ top: i * span(), behavior: 'instant' });
  });
  const hotOn = (e) => {
    const li = e.target.closest?.('li');
    if (!li) {
      hot = null;
      return;
    }
    hot = li;
    if (li.dataset.port != null) {
      const n = $$('[data-port]').indexOf(li),
        p = B0(n);
      for (const q of B.parts) if (q.hue && Math.hypot(q.x - p[0], q.z - p[1]) < 34) q.kick = 2.6;
      const c = B.parts.find((q) => PORTS.includes(q.kind) && Math.hypot(q.x - p[0], q.z - p[1]) < 3);
      if (c) {
        S.spark(c.x, 5, c.z + 6, 5, 34, [2, 3, 5]);
        for (const w of c.nets) w.front = 0;
      }
      sound?.click();
    }
    dirty = true;
  };
  for (const s of stops) {
    s.addEventListener('pointerover', hotOn);
    s.addEventListener('focusin', hotOn);
    s.addEventListener('pointerleave', () => {
      hot = null;
      dirty = true;
    });
    s.addEventListener('focusout', () => {
      hot = null;
      dirty = true;
    });
  }
  const heat = () => {
    for (const [k, m, bx] of [
      ['talks', S.oled, B.big.screen],
      ['blog', S.die, B.big.memory],
    ]) {
      const v = m.material.uniforms.uHot.value,
        e = hot && hot.closest('[data-at]');
      if (!e || e.dataset.at !== k) {
        v.set(0, 0, 0, 0);
        continue;
      }
      const s = spots.get(e),
        sz = m.material.uniforms.uSize.value,
        x0 = s.x - (m.position.x - sz.x / 2),
        z0 = s.z - (m.position.z - sz.y / 2),
        a = hot.offsetLeft / K,
        b = hot.offsetTop / K,
        w = hot.offsetWidth / K,
        h = hot.offsetHeight / K;
      v.set(x0 + a + w / 2, z0 + b + h / 2, w / 2 + 1.2, h / 2 + 0.7);
    }
  };
  $('.sound')?.addEventListener('click', async (e) => {
    const b = e.currentTarget,
      q = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', q);
    if (q) sound ||= (await import('./sound.js')).make();
    sound?.on(q);
  });

  /* ---------- the clock ---------- */
  function step(dt) {
    time += dt;
    idle += dt;
    if (pin == null) {
      const w = still ? Math.round(wantU()) : wantU();
      u = still ? w : u + (w - u) * (1 - Math.exp(-dt * 6));
      if (Math.abs(w - u) < 0.0004) u = w;
    }
    const A = Math.min(LAST, Math.floor(u)),
      Z = Math.min(LAST, A + 1),
      fr = u - A,
      t = smooth(0.14, 0.86, fr),
      hump = Math.sin(Math.PI * t),
      a = STOPS[layout][A],
      b = STOPS[layout][Z],
      g = 1 - Math.exp(-dt * 5);
    sway.x += (sway.X - sway.x) * g;
    sway.y += (sway.Y - sway.y) * g;
    cam.x = mix(a.x, b.x, t);
    cam.z = mix(a.z, b.z, t);
    cam.w = mix(a.w, b.w, t);
    cam.h = mix(a.h, b.h, t);
    const wide = layout === 'wide',
      dx = b.x - a.x,
      dr = still ? 0 : 1;
    cam.tilt = mix(a.tilt, b.tilt, t) + hump * (wide ? 23 : 20) - sway.y * 3.5 * dr;
    cam.yaw =
      mix(a.yaw, b.yaw, t) +
      (wide ? -Math.sign(dx) * hump * 16 : hump * 9) +
      (sway.x * 6 + Math.sin(time * 0.23) * 1.1) * dr;
    S.look.lens.blur = mix(a.blur || 5.5, b.blur || 5.5, t) * (small ? 0.8 : 1) + hump * 5;
    cam.zoom = 1 - hump * (wide ? 0.46 : 0.34);
    if (shake > 0.01) {
      cam.x += Math.sin(time * 71) * shake * 1.5;
      cam.z += Math.sin(time * 59) * shake * 1.5;
      shake *= Math.exp(-dt * 4);
    }
    if (over != null) {
      over += dt / 1.9;
      E.kick[2] = over * 1.4;
      const c = S.can,
        q = over * 0.035;
      c.scale.set(1 + q + Math.sin(time * 90) * q * 0.4, 1 + q * 2.4, 1 + q);
      S.crack.scale.copy(c.scale);
      S.star.rotation.y -= dt * over * 22;
      if (Math.random() < over * 0.7) {
        const s = S.star.position;
        S.spark(s.x, s.y + 1, s.z, 2, 46);
      }
      if (over >= 1) bang();
    } else {
      S.can.scale.lerp(ONE, 1 - Math.exp(-dt * 8));
      S.crack.scale.copy(S.can.scale);
      if (!still) S.star.rotation.y -= dt * 0.25;
      if (!still && Math.random() < dt * 1.6 && Math.abs(u - 2) < 0.4) {
        const s = S.star.position;
        S.spark(s.x, s.y + 1, s.z, 2, 26);
      }
    }
    U.uFlash.value.w = U.uFlash.value.w > 1 ? U.uFlash.value.w * Math.exp(-dt * 6) : 0;
    for (let i = 0; i < 2; i++) E.step(clamp(dt / 2, 0.001, 0.03));
    for (let i = 0; i < 6; i++) {
      const q = smooth(1.2, 7.4, E.v[i]);
      lv[i] += (q - lv[i]) * (1 - Math.exp(-dt * 14));
    }
    strange(dt);
    move(dt);
    drawFizz(dt);
    tiles(dt);
    if (list.length) {
      for (const n of list) B.route(n);
      wires = true;
      list = [];
    }
    if (front < 1e4) {
      const L = B.nameLen || 1e3;
      front += (dt * L) / 2.1;
      if (front > L + 30) front = 1e4;
    }
    U.uName.value.y = front;
    U.uName.value.w = 0.25 + 0.95 * lv[0];
    U.uTime.value = S.look.time = time;
    const sw = still ? -0.3 : Math.sin(time * 0.31) * 1.5 + sway.x * 0.8;
    const lit = 0.24 + 0.76 * mix(lv[A], lv[Z], t);
    S.key.intensity = 1.7 * lit;
    if (lit < 0.6 !== dim) document.documentElement.classList.toggle('dim', (dim = lit < 0.6));
    S.scene.environmentIntensity = 0.8 * lit;
    U.uSweep.value.set(sw, 0, 1.15 * lit);
    const lk = smooth(0.75, 0.2, Math.abs(u - 4)),
      m = B.big.memory;
    S.lid.position.set(
      m[0],
      4.6 + Math.sin(Math.min(1, lk * 1.05) * Math.PI) * 26 + lk * 16,
      m[1] - lk * (S.lidD * 0.7 + 52),
    );
    S.lid.rotation.x = -lk * 0.9;
    S.lid.visible = lk < 0.995;
    S.aim(cam);
    if (ptr.in) ptr.g = S.ground(ptr.x, ptr.y);
    follow();
    glow(dt);
    S.fly(dt);
    heat();
    if (wires) {
      S.rewire(probe);
      wires = false;
    }
    if (prints) {
      S.reprint();
      prints = false;
    }
    words(lk);
    const near = Math.round(u);
    dots.forEach((q, i) => {
      if ((q.getAttribute('aria-current') === 'true') !== (i === near))
        i === near ? q.setAttribute('aria-current', 'true') : q.removeAttribute('aria-current');
    });
    if (near === 2 && over == null && !still && pin == null && !whole && Math.abs(u - 2) < 0.02) {
      overload.t = (overload.t || 0) + dt;
      if (overload.t > 13 && !overload.once) {
        overload.once = true;
        overload();
      }
    }
    dirty = true;
  }
  const ONE = new T.Vector3(1, 1, 1);
  function words(lk) {
    for (const [e, s] of spots) {
      const d = Math.abs(u - s.stop),
        near = d < 0.9;
      let m = near ? S.lay(s.x, s.y, s.z, K) : null;
      const o = !m ? 0 : s.k === 'blog' ? smooth(0.8, 1, lk) : s.k === 'talks' ? 0.25 + 0.75 * lv[3] : 1;
      if (m !== s.m) {
        s.m = m;
        if (m) e.style.transform = m;
      }
      const q = o.toFixed(2);
      if (q !== s.o) {
        s.o = q;
        e.style.opacity = q;
        e.style.visibility = '';
      }
      const act = d < 0.3;
      if (act !== s.act) {
        s.act = act;
        e.classList.toggle('on', act);
      }
    }
  }
  const draw = () => {
      S.render();
      dirty = false;
    },
    calmly = () => {
      U.uName.value.y = front = 1e4;
      for (const n of B.nets) n.front = 1e3;
    };
  function frame(now) {
    requestAnimationFrame(frame);
    if (!alive || !W) return;
    const gap = Math.max(0, now - last);
    last = now;
    if (still) {
      const w = Math.round(wantU());
      if (pin == null && w !== u) dirty = true;
      if (dirty) {
        calmly();
        step(0.05);
        draw();
        dirty = false;
      }
      return;
    }
    step(Math.min(0.05, gap / 1000));
    draw();
    if (gap < 1500) {
      slow = slow * 0.92 + gap * 0.08;
      if (slow > 30 && dpr > 0.5 && time > 2.5) {
        dpr = Math.max(0.5, dpr * 0.84);
        slow = 18;
        size();
        step(0);
        draw();
      }
    }
  }
  D.addEventListener('visibilitychange', () => {
    alive = !D.hidden;
    last = performance.now();
  });
  addEventListener('resize', () => {
    if (size()) {
      step(0);
      draw();
    }
  });
  calm.addEventListener('change', () => {
    still = held || calm.matches;
    dirty = true;
  });
  window.world = {
    run(k = 1) {
      for (let i = 0; i < k; i++) step(0.05);
      draw();
    },
    get S() {
      return S;
    },
    get B() {
      return B;
    },
    get E() {
      return E;
    },
    get u() {
      return u;
    },
    set u(v) {
      u = v;
    },
    ptr,
    sway,
    overload,
    bang,
    modules,
    snip,
    step,
    draw,
    set odd(v) {
      odd = v;
      oddT = 0;
    },
  };
  window.photograph = (v, warm = 20) => {
    u = v;
    for (let i = 0; i < Math.min(warm, 60); i++) step(0.05);
    draw();
    return [S.tris, S.calls];
  };
  size();
  if (pin == null) u = still ? Math.round(wantU()) : wantU();
  for (let i = 0; i < 40; i++) E.step(0.03);
  for (let i = 0; i < 6; i++) lv[i] = smooth(1.2, 7.4, E.v[i]);
  for (let i = 0; i < 3; i++) step(still ? 0.05 : 0.016);
  draw();
  root.classList.add('live');
  if (pin != null) {
    const w = +(Qy.get('warm') || 0);
    for (let i = 0; i < Math.min(w, 80); i++) step(0.05);
    draw();
    setTimeout(() => {
      D.title = title + ' ready';
    }, 60);
  } else {
    last = performance.now();
    requestAnimationFrame(frame);
  }
}
