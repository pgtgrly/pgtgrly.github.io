/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The day in the wood: what the visitor can do, what is grown and lit first, and the clock.
import { bookmark, onRestart } from './reader.js';
import { state } from './state.js';
import { clamp, TAU } from './kit/shape.js';
import { before, after, speller } from './speller.js';
import { apps } from './apps.js';
import { EYES, TR, logAt, stoneAt } from './plant.js';
import { $, root, canvas, band, Q, pin, still, calm, stops, LAST, memo, fail, turnOf } from './woods.js';
import { gl, soft, weak, vw, vh, tall, L, V, WANT, P } from './stage.js';
import { FACES, room, slot, clear, need, finish, photo, dirty, cube } from './plates.js';
import { onto, meet } from './things.js';
import { S, mouse, bang, advance } from './mood.js';
import { scale, rescale, draw } from './draw.js';
import { at5, words_ } from './live.js';
import { say, touchSound, loud } from './voice.js';

function layout() {
  if (band != null) return;
  const l = logAt(),
    v = V[3],
    [cx, cy, k] = onto(v, l.at),
    R = k * l.r,
    svg = $('.rings');
  svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
  const ta = [...svg.querySelectorAll('.ta')],
    each = 0.66 / ta.length, // with more talks than three, the rings are nearer to each other
    many = ta.length > 3;
  const base = Math.min(clamp(R * (tall ? 0.078 : 0.066), 14, 25), many ? R * each * 0.46 : 99),
    cuts = many
      ? ta.map((_, j) => [0.87 - each * j, 0.87 - each * (j + 0.47)])
      : tall
        ? [
            [0.865, 0.755],
            [0.605, 0.495],
            [0.345, 0.245],
          ]
        : [
            [0.84, 0.745],
            [0.585, 0.49],
            [0.335, 0.24],
          ];
  cuts.slice(0, ta.length).forEach(([a, b], j) => {
    for (const [n, q] of [
      ['a', a],
      ['b', b],
    ]) {
      const r = R * q;
      $(`#ring-${n}${j}`).setAttribute(
        'd',
        `M ${cx - 0.01} ${cy + r} A ${r} ${r} 0 1 1 ${cx + 0.01} ${cy + r}`,
      );
    }
  });
  ta.forEach((t, j) => {
    t.style.fontSize = base + 'px';
    const w = t.getComputedTextLength?.() || 0,
      room = R * cuts[j][0] * TAU * 0.74;
    if (w > room) t.style.fontSize = (base * room) / w + 'px';
  });
  const mid = $('.rings .mid');
  mid.setAttribute('x', cx);
  mid.setAttribute('y', cy + base * 1.9);
  mid.style.fontSize = base * 1.35 + 'px';
  at5.forEach((li, j) => {
    const s = stoneAt(j),
      [x, y, q] = onto(V[5], [s[0], s[1] + s[4] * 0.62, s[2]]);
    li.style.left = x + 'px';
    li.style.top = y + 'px';
    li.style.width = q * s[3] * 1.62 + 'px';
    li.style.setProperty('--size', clamp((q * s[3] * 1.62) / 13.5, 13.5, 23) + 'px');
    li.style.setProperty('--r', [-3, 2, -1.5, 3, -2][j] + 'deg');
  });
  step = vh * 1.25;
  $('.tail').style.height = step * LAST + vh + 'px';
}
let step = vh * 1.25;
say?.addEventListener('click', loud);

/* hands */
const plainB = $('[data-plain]'),
  showPlain = () => {
    if (!plainB) return;
    plainB.setAttribute('aria-pressed', S.plain);
    plainB.textContent = S.plain ? 'Let it move' : 'Just the wood';
  };
plainB?.addEventListener('click', () => {
  S.plain = !S.plain;
  memo.set('plain', S.plain ? '1' : '0');
  showPlain();
  if (calm) {
    S.open = S.plain ? 0 : 1;
    draw();
  }
  wake();
});
showPlain();
export const hand = (t) => {
    if (S.plain) return;
    if (S.hand && !calm) {
      if (S.hand.i !== t.i) {
        S.queue = t;
        S.hand.out = true;
      }
      return;
    }
    if (calm) {
      S.hand = S.hand?.i === t.i ? null : { x: t.x, z: t.z, r: 16, k: 1, i: t.i };
      return draw();
    }
    S.hand = { x: t.x, z: t.z, r: 0.1, i: t.i };
    touchSound();
    wake();
  },
  tap = (e) => {
    const nx = (e.clientX / vw) * 2 - 1,
      ny = 1 - (e.clientY / vh) * 2,
      h = meet(nx, ny),
      i = Math.round(S.u);
    if (i === 6 && S.upAt && !S.up?.gone) {
      const [x, y] = onto(V[0], S.upAt);
      if (Math.hypot(x - e.clientX, y - e.clientY) < 52) {
        S.up = { gone: 0.01, y: S.upAt[1] };
        const f = $('[data-find]');
        f.textContent = 'That was it. The leaf was falling up.';
        return wake();
      }
    }
    if (h.tree) hand(h.tree);
    else if (h.puff && i === 2) $('[data-puff]').click();
    else if (h.ground && !S.plain) {
      S.still = 5;
      if (!S.hand) S.hand = { x: h.ground[0], z: h.ground[2], r: 0 };
      wake();
    }
  };
let run = 0,
  last = 0,
  ready = false,
  slow = 0,
  tick = 0,
  shown = false;
const seen = () => !document.hidden && (band == null || scrollY < vh),
  visit = (i) => {
    if (pin != null) return;
    scrollTo({ top: step * i, behavior: calm ? 'instant' : 'smooth' });
  };
// The page opens when the next clearing can be seen as well, and the wood between the two.
let letIn;
if (band == null && pin == null) window.loading?.wait(new Promise((go) => (letIn = go)));
// light for whichever plate needs it most
const jobs = () => {
  const i = Math.round(S.u),
    id = i % 6,
    order = [V[id]];
  // A low-cost first exposure of the next view comes before the environment cube.
  if (band == null) {
    const next = V[(id + 1) % 6],
      few = (v) => (room.get(v.id)?.plate?.k ?? 0) < Math.min(WANT, 3);
    // behind the loader first a little of everything that the page needs to open
    if (letIn && !few(order[0])) return [...(few(next) ? [next] : []), ...FACES, order[0], next];
    if (few(next)) order.push(next);
    order.push(...FACES, next);
    if (!weak) order.push(V[(id + 5) % 6]);
  }
  return order;
};
// Keep the look ahead and last view. Prioritise the clearing we land in
// over an older request that may still be growing in the worker.
function nearby(v) {
  const id = Math.round(S.u) % 6;
  return (
    v.face != null ||
    v === V[id] ||
    v === V[(id + 1) % 6] ||
    ((!weak || S.u < Math.round(S.u)) && v === V[(id + 5) % 6])
  );
}
function work(n = 1) {
  if (!shown && !L.done(P.see)) return true;
  for (const v of jobs()) {
    const s = slot(v);
    if (s.over || s.plate?.done) continue;
    if (!s.things) {
      // Start one exposure at a time. A worker reply wakes the quiet page.
      need(s, nearby);
      return !calm;
    }
    const want = v.face != null ? (weak ? 2 : 8) : WANT;
    for (let k = 0; k < n && s.plate.k < want; k++) L.expose(s.plate, s.v, s.things);
    dirty.add(v.id);
    if (s.plate.k >= want) v.face != null ? cube(s) : finish(s);
    tidy();
    return true;
  }
  return false;
}
const tidy = () => {
  for (const s of room.values()) {
    if (!s.plate || nearby(s.v)) continue;
    s.plate.drop();
    clear(s);
    room.delete(s.v.id);
    for (const p of photo) if (p.of === s.v.id) p.of = null;
  }
};
const open = () => {
  if (!letIn) return;
  const next = room.get(V[(Math.round(S.u) + 1) % 6].id)?.plate,
    round = soft || weak ? 6 : FACES.filter((v) => room.get(v.id)?.over).length,
    k = Math.min(next?.k ?? 0, 3, WANT) / Math.min(3, WANT);
  window.loading.to(0.4 * k + 0.1 * round);
  if (k < 1 || round < 6) return;
  letIn();
  letIn = null;
};
const show = () => {
  if (!shown) {
    shown = true;
    S.clock = 0;
    S.dev = 0;
    root.classList.add('lit');
  }
};
export const loop = (now) => {
    run = 0;
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    if (!seen() || !ready) return;
    // Compare stops to stops. A fractional resting scroll offset must not
    // keep a reduced-motion frame alive in perpetuity.
    const target = band ?? clamp(scrollY / step, 0, LAST),
      u = calm ? Math.round(target) : target,
      moving = Math.abs(u - S.u) > 0.0005;
    if (moving) {
      S.rush = Math.min(1, S.rush + Math.abs(u - S.u) * 1.2);
      S.still = 0;
    }
    S.u = calm
      ? u
      : Math.abs(u - S.u) < 0.0004
        ? u
        : S.u + (u - S.u) * (1 - Math.exp(-Math.min(raw, 0.1) / 0.11));
    if (mouse.on && S.T > mouse.until) mouse.on = false;
    advance(clamp(raw, 0, 0.05));
    S.dev = calm ? 1 : Math.min(1, S.dev + clamp(raw - 0.05, 0, 0.6) / 2.4);
    for (const s of room.values())
      if (s.plate?.k >= Math.min(3, WANT))
        s.fade = calm ? 1 : Math.min(1, (s.fade || 0) + clamp(raw, 0, 0.25) / 0.55);
    tick++;
    const cur = slot(V[Math.round(S.u) % 6]),
      busy =
        (!moving || !cur.plate?.k) && (soft ? tick % 3 === 0 || !cur.plate?.k : true)
          ? work(cur.plate && cur.plate.k < 3 && !soft ? 2 : 1)
          : true;
    if (cur.plate?.k >= Math.min(3, WANT)) show();
    open();
    // Behind the loader nobody sees it, and the light is for the plates
    const hidden = !calm && window.loading?.busy;
    if (shown && !hidden) draw();
    if (raw < 1.5 && raw > 0 && shown && !hidden) {
      slow = raw > 1 / 34 ? slow + raw : Math.max(0, slow - raw * 0.7);
      if (slow > 1.6 && scale > 0.45 && !busy) {
        rescale(Math.max(0.45, scale * 0.8));
        slow = -1;
      }
    }
    if (!calm || busy || S.u !== u) wake();
  },
  wake = () => {
    if (!run && ready && pin == null && !still) run = requestAnimationFrame(loop);
  };

if (pin == null) {
  addEventListener('scroll', wake, { passive: true });
  canvas.addEventListener('click', (e) => {
    const x = e.clientX / vw,
      y = 1 - e.clientY / vh;
    S.lookT = [x, y];
    mouse.x = x * 2 - 1;
    mouse.y = y * 2 - 1;
    mouse.on = true;
    mouse.until = S.T + 2;
    tap(e);
    wake();
  });
  for (const s of stops)
    s.addEventListener('focusin', (e) => {
      if (!e.target.matches(':focus-visible')) return;
      if (e.target === s) return;
      const i = +s.dataset.stop;
      if (Math.abs(S.u - i) > 0.15) scrollTo({ top: step * i, behavior: 'instant' });
    });
  for (const a of document.querySelectorAll('a[href^="#"]'))
    a.addEventListener('click', (e) => {
      const s = $(a.getAttribute('href'));
      if (s?.dataset.stop) {
        e.preventDefault();
        visit(+s.dataset.stop);
        s.focus({ preventScroll: true });
      }
    });
}
apps.on(() => {
  S.bang = null;
  S.spelt = before.length;
  S.pop = 0;
  S.drift = calm ? 0 : 1;
  wake();
});
$('[data-puff]')?.addEventListener('click', () => {
  if (calm) {
    if (apps.app === speller && before) S.spelt = S.spelt === after.length ? before.length : after.length;
    else S.drift = 1 - S.drift;
    wake();
  } else bang();
});
document.addEventListener('visibilitychange', () => {
  last = performance.now();
  wake();
  if (state.au?.on) document.hidden ? state.au.c.suspend() : state.au.c.resume();
});
if (pin != null || still) for (const e of [canvas, $('h1')]) if (e) e.style.transition = 'none';
addEventListener('resize', () => {
  const w = band == null ? innerWidth : canvas.clientWidth,
    h = canvas.clientHeight || innerHeight;
  if (!w || !h || (w === vw && Math.abs(h - vh) < 2)) return;
  clearTimeout(S.rz);
  // On a phone, keep the visible selector before its old caption leaves
  // the window. A continuous desktop resize still waits until it stops.
  if (band == null && w !== vw && w < h !== vw < vh && matchMedia('(pointer: coarse)').matches)
    return startOver();
  S.rz = setTimeout(() => (band == null || w !== vw ? startOver() : 0), 350);
});
const restore = band == null ? bookmark() : null;
const restart = band == null ? onRestart(() => S.u) : null;
root.classList.add('deep');
layout();
const resume = (i) => {
  S.u = clamp(i, 0, LAST);
  scrollTo({ top: step * S.u, behavior: 'instant' });
};
let reading = false;
restore?.((_, stop, control) => {
  reading = !!control;
  resume(+stop.dataset.stop);
  const box = control?.closest('.copy');
  if (box) box.scrollTop = box.scrollHeight;
});
restart?.((i) => {
  if (reading) return;
  resume(Math.round(i));
  const studio = $('.studio .copy');
  if (S.u === 2 && root.hasAttribute('data-other-app')) studio.scrollTop = studio.scrollHeight;
});
words_();
document.fonts?.ready.then(layout);
const takeAll = async (u) => {
  const { a, b, t } = turnOf(u),
    list = t === 0 ? [V[a % 6]] : t === 1 ? [V[b % 6]] : [V[a % 6], V[b % 6]];
  if (t > 0 && t < 1 && !Q.has('nobase')) list.push(...FACES);
  for (const v of list) {
    const s = slot(v);
    if (s.over || s.plate?.done) continue;
    need(s);
    await s.wait;
    const want = v.face != null ? 6 : WANT;
    while (s.plate.k < want) {
      L.expose(s.plate, s.v, s.things);
      if (s.plate.k % 4 === 0) {
        gl.finish();
        await new Promise((r) => setTimeout(r));
      }
    }
    v.face != null ? cube(s) : finish(s);
    tidy();
  }
};
const photograph = async (u, warm = 0) => {
  S.u = clamp(u, 0, LAST);
  // The canopy has no text stop. Keep the scroll and the view together
  // so that the last photograph reaches the evening clearing as well.
  if (pin != null && band == null) scrollTo({ top: step * S.u, behavior: 'instant' });
  $('.exits').style.visibility = u < 0.5 ? '' : 'hidden';
  await takeAll(u);
  if (Math.round(u) !== S.cur) {
    S.cur = Math.round(u);
    S.since = 0;
  }
  S.dev = 1;
  for (let i = 0; i < warm; i++) advance(0.05);
  draw();
  show();
  return [S.main.id, scale];
};
window.world = {
  peek: (x, y) => {
    const s = room.get(S.main.id),
      p = s.plate,
      o = {},
      X = Math.round(x * p.w),
      Y = Math.round((1 - y) * p.h);
    for (const [k, f] of [
      ['G', p.fG],
      ['N', p.fN],
      ['D', p.fD],
    ]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      const a = k === 'N' ? new Uint8Array(4) : new Float32Array(4);
      gl.readPixels(X, Y, 1, 1, gl.RGBA, k === 'N' ? gl.UNSIGNED_BYTE : gl.FLOAT, a);
      o[k] = [...a].map((v) => +v.toFixed(3)).join();
    }
    return JSON.stringify(o);
  },
  EYES,
  run: (n) => {
    for (let i = 0; i < n; i++) advance(0.05);
    draw();
  },
  S,
  bang,
  V,
  onto,
  hand: (i) => hand(TR[i]),
  photograph,
};
window.photograph = photograph;
last = performance.now();
ready = true;
if (pin != null || still) {
  photograph(pin ?? 0, +(Q.get('warm') || 20))
    .then(() => {
      document.title += ' ready';
    })
    .catch(fail);
} else {
  if (band == null) {
    S.u = clamp(scrollY / step, 0, LAST);
    if (calm) S.u = Math.round(S.u);
  }
  if (calm && band == null) $('[data-find]').textContent = 'It’s just a wood again.';
  wake();
}
