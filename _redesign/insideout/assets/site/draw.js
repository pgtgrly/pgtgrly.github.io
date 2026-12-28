/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One picture.
import { state } from './state.js';
import { m4, unit, cross, sub, LAMP } from './stage.js';
import { point, shapeAt } from './turn.js';
import {
  PI,
  sin,
  cos,
  min,
  max,
  hypot,
  floor,
  exp,
  abs,
  round,
  root,
  pin,
  mix,
  mixv,
  ease,
  step,
  hex,
  LAST,
  FAR,
  ORANGE,
  IVORY,
  TURNS,
  SHOW,
  tipAt,
} from './insideout.js';
import {
  sewn,
  canvas,
  band,
  S,
  leaves,
  live,
  W,
  H,
  dpr,
  tall,
  short,
  blank,
  pages,
  boomPage,
  art,
  viewOf,
  printOf,
  lensFor,
  spin,
  dent,
  hand,
  lean,
} from './ball.js';
import { C, fuseN, fuseR, rope, cap, needle, star, sparks, sparkInk } from './blast.js';
import { curve, stir, spinM, fuseTip, act } from './step.js';
import { den } from './scene.js';

const artOf = (k) =>
    k === 0 && !band
      ? [art.name, 0.55]
      : k === 2
        ? [art.bomb, 0.35]
        : k === 'boom'
          ? [art.boom, sewn() ? 0.36 : 0]
          : null,
  pageOf = (k) => (k === 'boom' ? boomPage[0] : typeof k === 'number' ? pages[k] : null);
export function show() {
  let { a, b, t } = act();
  const way = typeof a === 'number' && b === a + 1 ? TURNS[a] : SHOW;
  if (t === 1) {
    a = b;
    t = 0;
  }
  state.turnNow = t;
  const A = C(a),
    B = C(b),
    mid = sin(PI * t) ** 2,
    tip = tipAt(t, way),
    [sx_, sz_, far_] = shapeAt(t),
    sh = [sx_, sz_, 0],
    tipA = (state.held = tipAt(0, way)),
    tipB = tipAt(1, way),
    f = step(0.12, 0.88, t),
    w = mixv(A.wall, B.wall, f),
    fl = mixv(A.floor, B.floor, f),
    at = hypot(...spin) + (state.down && !state.down.tap ? 1 : 0);
  const flat =
      t === 0 && at < 0.002 && state.intro >= 1 && state.inside < 0.02 && abs(dent[2]) < 0.02 && !hand.on,
    on = t === 0 && (typeof a === 'number' ? a : 2); // the browser's own letters when nothing moves, the print when it does
  const want = band
    ? -1
    : short
      ? hand.on || state.insideTo || state.inside > 0.02 || state.intro < 1
        ? -1
        : t < 0.03 && typeof a === 'number'
          ? a
          : t < 0.03
            ? 2
            : t > 0.97
              ? typeof b === 'number'
                ? b
                : 2
              : -1
      : flat
        ? on
        : -1;
  if (want !== state.shown) {
    state.shown = want;
    leaves.forEach((l, i) => l.classList.toggle('on', i === want));
  }
  const near_ = min(LAST, round(state.u));
  if (root.dataset.at !== String(near_)) {
    root.dataset.at = near_;
  }
  const size = 1,
    zoom = ((tall ? mix(1, 0.66, step(0, 0.3, t) * step(1, 0.74, t)) : 1) * mix(1, 1.02, mid)) / max(1, far_),
    va = viewOf(a),
    vb = viewOf(b),
    vf = step(0.1, 0.9, t),
    r_ = mix(va.r, vb.r, vf) * zoom * mix(1, way.zoom || 1, step(0.1, 0.45, t) * step(0.9, 0.6, t)),
    up = mix(va.up, vb.up, vf),
    side = va.side,
    l0 = lensFor(r_),
    it = max(ease(state.inside), way.dive ? 1 : 0),
    eyeO = [0, 0, FAR],
    down_ = den,
    ax = (z) => stir([0, 0, z], tip, size, sh),
    deep = it > 0 ? ax(down_ + sin(state.time * 0.23) * 0.02) : eyeO,
    fw = unit(sub(ax(-1), ax(1))),
    rt = unit(cross(fw, [0, 1, 0.02])),
    uu = cross(rt, fw),
    ly = state.inside > 0.01 ? state.look[1] : 0,
    lp = state.inside > 0.01 ? state.look[0] : 0,
    face_ = fw.map((v, i) => v * cos(ly) * cos(lp) + rt[i] * sin(ly) * cos(lp) + uu[i] * sin(lp)),
    eye = mixv(eyeO, deep, it),
    tgt =
      it > 0
        ? mixv(
            [0, 0, 0],
            deep.map((v, i) => v + face_[i]),
            it,
          )
        : [0, 0, 0],
    wide_ = max(0.85, (0.85 * H) / W),
    tn = [mix(l0[0], (wide_ * W) / H, it), mix(l0[1], wide_, it)],
    shake = state.bang?.gone ? exp(-(state.bang.t - 1.25) * 3.4) * 0.05 : 0;
  eye[0] += sin(state.time * 71) * shake;
  eye[1] += cos(state.time * 63) * shake;
  const grey = [0.2126, 0.7152, 0.0722].reduce((s, k, i) => s + (k * (w[i] + fl[i])) / 2, 0),
    tone = it > 0.4 ? 'deep' : grey > 0.2 ? 'dark' : 'light';
  if (root.dataset.ink !== tone) root.dataset.ink = tone;
  state.seen = { r: r_, up, side };
  const view = m4.look(eye, tgt, [0, 1, 0]),
    VP = m4.mul(m4.lens(tn[0], tn[1], it > 0.3 ? 0.02 : 0.5, 40, up * (1 - it), side * (1 - it)), view),
    aa = artOf(a),
    ab = artOf(b),
    pa = pageOf(a),
    pb = pageOf(b),
    disc = mix(A.disc ?? 0, B.disc ?? 0, step(0.3, 0.8, t)),
    blowing = a === 2 && b === 'boom',
    solids = [];

  if (!sewn() && ((a === 2 && !band && t < 0.2) || (b === 2 && t > 0.86))) {
    const grow = b === 2 && t > 0 ? step(0.86, 1, t) : blowing ? 0 : step(0.14, 0, t);
    if (grow > 0.01) {
      const sm = spinM(),
        g = [...sm.slice(0, 3), 0, ...sm.slice(3, 6), 0, ...sm.slice(6, 9), 0, 0, 0, 0, 1],
        sc = [grow, 0, 0, 0, 0, grow, 0, 0, 0, 0, grow, 0, 0, (1 - grow) * 0.9, 0, 1],
        M = m4.mul(g, sc);
      solids.push({ mesh: cap, at: M, ink: hex('#1b1c21'), stuff: [0.3, 0] });
      const burn = state.bang ? min(1, state.bang.t / 1.25) : 0,
        n = rope.n;
      rope.n = max(0, floor(fuseN * (1 - burn))) * fuseR * 6;
      solids.push({
        mesh: { v: rope.v, n: rope.n },
        at: M,
        ink: hex('#d9cba6'),
        stuff: [0.8, 0],
        twist: 90,
      });
      rope.n = n;
      const tip_ = fuseTip(),
        z = state.time * (state.bang ? 9 : 0.9),
        sz = 1 + 0.1 * sin(state.time * 9);
      solids.push({
        mesh: star,
        at: m4.mul(
          M,
          m4.mul(
            [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...tip_, 1],
            [cos(z) * sz, sin(z) * sz, 0, 0, -sin(z) * sz, cos(z) * sz, 0, 0, 0, 0, sz, 0, 0, 0, 0, 1],
          ),
        ),
        ink: IVORY.map((v) => v * 2.2),
        stuff: [0, -1],
      });
    }
  }
  if ((state.sew > 0 && state.sew < 1) || (state.sew === 1 && live && state.sewTo)) {
    const h = state.sew < 1 ? state.sew : (state.time * 0.045) % 1,
      [phi, tau] = curve(h),
      o = point(t, phi, tau),
      [p2, t2] = curve(h + 0.004),
      o2 = point(t, p2, t2),
      P = stir(o.p, tip, size, sh),
      P2 = stir(o2.p, tip, size, sh),
      d = unit(sub(P2, P)),
      eyeD = unit(sub(eye, P));
    let n = stir(o.n, tip, 1, [1, 1, 0]);
    if (n[0] * eyeD[0] + n[1] * eyeD[1] + n[2] * eyeD[2] < 0) n = n.map((v) => -v);
    const up = unit(d.map((v, i) => v + n[i] * 0.35)),
      x = unit(cross(up, n)),
      z = cross(x, up),
      c = P.map((v, i) => v + n[i] * 0.012);
    solids.push({
      mesh: needle,
      at: [...x, 0, ...up, 0, ...z, 0, ...c, 1],
      ink: [0.75, 0.76, 0.8],
      stuff: [0.18, 1],
    });
  }
  S.draw(
    {
      lamp: unit(
        LAMP.map(
          (v, i) =>
            v +
            (i < 2
              ? lean[i] * [0.26, 0.18][i] +
                (live && pin == null
                  ? [0.09 * sin(state.time * 0.43), 0.05 * sin(state.time * 0.31 + 1)][i]
                  : 0)
              : 0),
        ),
      ),
      turn: t,
      tip,
      spin: spinM(),
      shape: sh,
      dent,
      wob: [
        0.012 * state.wob + 0.006 * state.away,
        0.01 * state.wob * abs(state.wob) + 0.003 * state.away + (live ? 0.0012 * mid : 0),
        0,
        0,
      ],
      time: state.time,
      size,
      restA: tipA,
      restB: tipB,
      VP,
      view,
      tan: tn,
      eye,
      wall: w,
      floor: fl,
      key: mix(A.key, B.key, f),
      card: mix(A.card || 0, B.card || 0, f),
      solid: 1 - 0.75 * step(0.55, 0.95, a === 5 ? 1 : b === 5 ? t : 0),
      down: 1,
      shift: [side * (1 - it), up * (1 - it)],
      disc: [FAR / (FAR + 2.2), 0, tall ? 1.3 : 1.5, disc],
      discCol: ORANGE,
      ring: IVORY,
      page: [pa || blank, pb || blank],
      pages: [pa && !flat && !short ? 1 : 0, pb && t > 0 && !short ? 1 : 0],
      art: [aa?.[0] || blank, ab?.[0] || blank],
      arts: [aa ? 1 : 0, ab ? 1 : 0],
      raise: [aa?.[1] || 0, ab?.[1] || 0],
      stitch: [a, b].map((k) => {
        const app = sewn();
        if (!app || (k !== 2 && k !== 'boom')) return 0;
        if (!live) return -1;
        return { attract: 1, orbit: 2, pour: 3 }[app.motion] ?? 4;
      }),
      print: [printOf(a), printOf(b)],
      hush: [step(0.14, 0, t), a === b && t < 0.5 ? step(0.14, 0, t) : step(0.86, 1, t)],
      kind: [A.kind, B.kind],
      col: [...A.col, ...B.col],
      col2: [...A.col2, ...B.col2],
      loose: [b === 5 && a === 4 ? step(0.18, 0.72, t) : 0, 0],
      mid,
      sew: state.sew ? state.sew : 0,
      near: step(0.6, 1, it),
      thread: 1 / (dpr * 1.5),
      far: FAR,
      holes: A.kind === 5 || B.kind === 5,
      solids,
      sparks: sparks.flatMap((s) => [...s.p, s.a]),
      sparkInk,
      still: !live,
    },
    canvas.width,
    canvas.height,
  );
}
