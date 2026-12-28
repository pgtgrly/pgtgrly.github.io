/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The words: on a white tile at the first stop, and in the building instructions that belong to the bricks at all the others.
// Each page shows its build half made, drawn from the bricks themselves, and the pieces it takes, counted from the real thing.
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { PAINT, T11, TYPES } from './pieces.js';
import { LAST, leaves, now } from './now.js';
import { N, box, sets } from './set.js';
import { V, cam, scene } from './room.js';
import { viewOf } from './view.js';

const slab = new T.Mesh(
    new T.BoxGeometry(1, 1, 1),
    new T.MeshPhysicalMaterial({ color: '#f6f3ea', roughness: 0.3 }),
  ),
  paper = [],
  BLUEP = ['#dfeaf0', '#e4ecf2', '#f0ecdf', '#dff0f6', '#eceae2'],
  sheetGeo = () => {
    const g = new T.PlaneGeometry(1, 1, 24, 1);
    return g;
  };
slab.castShadow = slab.receiveShadow = true;
scene.add(slab);
// each page shows the build half made, drawn from the bricks themselves, and the pieces it takes, counted from the real thing
function drawStep(x, S, part, X, Y, w, h) {
  const top = S.box[3] * part,
    cs = Math.cos(-0.5),
    sn = Math.sin(-0.5),
    cp = Math.cos(0.42),
    sp = Math.sin(0.42),
    pr = (a, b, c) => {
      const p = a * cs + c * sn,
        q = -a * sn + c * cs;
      return [p, b * cp - q * sp, q * cp + b * sp];
    },
    L = [];
  let x0 = 1e9,
    x1 = -1e9,
    y0 = 1e9,
    y1 = -1e9;
  for (let i = 0; i < N; i++) {
    if (S.spare[i] || S.up[i] > top || Math.abs(S.P[i * 3]) > 60) continue;
    const p = pr(S.P[i * 3], S.P[i * 3 + 1], S.P[i * 3 + 2]);
    L.push([p[2], i, p]);
    x0 = Math.min(x0, p[0]);
    x1 = Math.max(x1, p[0]);
  }
  for (let i = 0; i < N; i++)
    if (!S.spare[i]) {
      const p = pr(S.P[i * 3], S.P[i * 3 + 1], S.P[i * 3 + 2]);
      if (S.up[i] <= top) {
        y0 = Math.min(y0, p[1]);
        y1 = Math.max(y1, p[1]);
      }
    }
  const k = Math.min(w / (x1 - x0 + 6), h / (y1 - y0 + 6)),
    ox = X + w / 2 - (k * (x0 + x1)) / 2,
    oy = Y + h / 2 + (k * (y0 + y1)) / 2;
  L.sort((a, b) => a[0] - b[0]);
  x.lineWidth = Math.max(0.5, k * 0.09);
  x.strokeStyle = 'rgba(10,20,30,.62)';
  x.lineJoin = 'round';
  const see = [-sn * cp, sp, cs * cp],
    q = [0, 0, 0, 1],
    turnV = (q, v) => {
      const tx = 2 * (q[1] * v[2] - q[2] * v[1]),
        ty = 2 * (q[2] * v[0] - q[0] * v[2]),
        tz = 2 * (q[0] * v[1] - q[1] * v[0]);
      return [
        v[0] + q[3] * tx + q[1] * tz - q[2] * ty,
        v[1] + q[3] * ty + q[2] * tx - q[0] * tz,
        v[2] + q[3] * tz + q[0] * ty - q[1] * tx,
      ];
    };
  for (const [, i] of L) {
    const [bw, bd, bh] = TYPES[box.T[i]],
      c = [S.P[i * 3], S.P[i * 3 + 1], S.P[i * 3 + 2]];
    q[0] = S.Q[i * 4];
    q[1] = S.Q[i * 4 + 1];
    q[2] = S.Q[i * 4 + 2];
    q[3] = S.Q[i * 4 + 3];
    const A = [
      [bw / 2, 0, 0],
      [0, bh / 2, 0],
      [0, 0, bd / 2],
    ].map((v) => turnV(q, v));
    for (let a = 0; a < 3; a++) {
      let n = A[a];
      const s = n[0] * see[0] + n[1] * see[1] + n[2] * see[2] < 0 ? -1 : 1,
        u = A[(a + 1) % 3],
        v = A[(a + 2) % 3],
        l = Math.hypot(...n),
        up = (s * n[1]) / l,
        sd = (s * n[0]) / l;
      x.fillStyle = tint(box.C[i], up > 0.6 ? 1.06 : sd > 0.4 || sd < -0.4 ? 0.62 : 0.84);
      x.beginPath();
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].forEach(([e, f], m) => {
        const p = pr(
          c[0] + s * n[0] + e * u[0] + f * v[0],
          c[1] + s * n[1] + e * u[1] + f * v[1],
          c[2] + s * n[2] + e * u[2] + f * v[2],
        );
        m ? x.lineTo(ox + p[0] * k, oy - p[1] * k) : x.moveTo(ox + p[0] * k, oy - p[1] * k);
      });
      x.closePath();
      x.fill();
      x.stroke();
    }
  }
}
const tints = new Map(),
  tint = (c, m) => {
    const k = c + ':' + m;
    if (!tints.has(k))
      tints.set(
        k,
        '#' +
          new T.Color(PAINT[c])
            .lerp(new T.Color('#ffffff'), m > 1 ? 0.14 : 0.03)
            .multiplyScalar(Math.min(1, m))
            .getHexString(),
      );
    return tints.get(k);
  };
// Keep a page's geometry and paper across resizes. Its ink can have
// the screen's resolution, but a blank leaf needs only a small gradient.
function pageArt(i, old) {
  const e = leaves[i],
    S = sets[i];
  const W1 = e.w,
    H1 = e.h;
  let low = 0;
  for (const c of e.children) if (c.className !== 'art') low = Math.max(low, c.offsetTop + c.offsetHeight);
  const bh = now.tall ? 56 : 62,
    Y = H1 - 16 - bh;
  const printed = Y > low + 8;
  const R = printed
    ? Math.min(2, Math.max(1.35, devicePixelRatio), Math.sqrt(950000 / (W1 * H1)))
    : Math.min(128 / W1, 174 / H1);
  const w = Math.max(1, Math.round(W1 * R)),
    h = Math.max(1, Math.round(H1 * R));
  const previous = old?.userData.print;
  if (
    previous?.w === w &&
    previous.h === h &&
    previous.low === low &&
    previous.tall === now.tall &&
    (!printed || previous.build === S)
  )
    return old;
  const ink = e.querySelector('.art') ?? document.createElement('canvas'),
    x = ink.getContext('2d');
  ink.width = printed ? w : 1;
  ink.height = printed ? h : 1;
  ink.className = 'art';
  ink.setAttribute('aria-hidden', 'true');
  x.scale(R, R);
  if (printed) {
    const tally = new Map();
    for (let b = 0; b < N; b++)
      if (!S.spare[b] && box.T[b] !== T11) {
        const k = box.T[b] * 32 + box.C[b];
        tally.set(k, (tally.get(k) || 0) + 1);
      }
    const X = W1 * 0.055,
      bw = W1 * 0.89,
      n = Math.floor(bw / 72),
      L = [...tally].sort((a, b) => b[1] - a[1]).slice(0, n);

    x.fillStyle = 'rgba(255,255,255,.6)';
    x.strokeStyle = '#3f6478';
    x.lineWidth = 1.5;
    x.beginPath();
    x.roundRect(X, Y, bw, bh, 7);
    x.fill();
    x.stroke();
    L.forEach(([k, m], j) => {
      const cx = X + (bw * (j + 0.5)) / n,
        [a, d, hh] = TYPES[k >> 5],
        s = 7.4,
        col = k & 31,
        iso = (px, py, pz) => [
          cx + (px - pz) * s * 0.87,
          Y + bh * 0.39 + (px + pz) * s * 0.5 - (py - 0.4) * s,
        ],
        poly = (P, f) => {
          x.fillStyle = f;
          x.beginPath();
          P.forEach((p, i) => (i ? x.lineTo(...iso(...p)) : x.moveTo(...iso(...p))));
          x.closePath();
          x.fill();
          x.strokeStyle = 'rgba(0,0,0,.5)';
          x.lineWidth = 0.7;
          x.stroke();
        },
        A = a / 2,
        D = d / 2;
      poly(
        [
          [-A, 0, D],
          [A, 0, D],
          [A, hh, D],
          [-A, hh, D],
        ],
        tint(col, 0.84),
      );
      poly(
        [
          [A, 0, D],
          [A, 0, -D],
          [A, hh, -D],
          [A, hh, D],
        ],
        tint(col, 0.62),
      );
      poly(
        [
          [-A, hh, D],
          [A, hh, D],
          [A, hh, -D],
          [-A, hh, -D],
        ],
        tint(col, 1.06),
      );
      for (let q = 0; q < d; q++)
        for (let p = 0; p < a; p++) {
          const [ex, ey] = iso(p + 0.5 - A, hh, q + 0.5 - D);
          x.strokeStyle = 'rgba(0,0,0,.45)';
          x.fillStyle = tint(col, 0.84);
          x.beginPath();
          x.ellipse(ex, ey, s * 0.32, s * 0.19, 0, 0, 7);
          x.fill();
          x.stroke();
          x.fillStyle = tint(col, 1.06);
          x.beginPath();
          x.ellipse(ex, ey - s * 0.2, s * 0.32, s * 0.19, 0, 0, 7);
          x.fill();
          x.stroke();
        }
      x.fillStyle = '#17212b';
      x.font = `700 14px ${getComputedStyle(document.body).fontFamily}`;
      x.textAlign = 'center';
      x.fillText(m + '×', cx, Y + bh - 7);
    });
    const free = Y - low - 20;
    if (free > 84) {
      const two = free > bw * 0.56,
        hh = two ? (free - 14) / 2 : free,
        parts = two ? [0.34, 0.72] : [0.42];
      parts.forEach((p, m) => {
        const y = low + 10 + m * (hh + 14);
        drawStep(x, S, p, X, y, bw * (two ? 0.92 : 1), hh);
        if (m) {
          x.strokeStyle = x.fillStyle = '#ff6a1c';
          x.lineWidth = 4;
          x.lineCap = 'round';
          const ax = X + bw - 12,
            ay = y - 30;
          x.beginPath();
          x.moveTo(ax - 16, ay);
          x.quadraticCurveTo(ax + 4, ay + 4, ax, ay + 32);
          x.stroke();
          x.beginPath();
          x.moveTo(ax - 9, ay + 27);
          x.lineTo(ax + 8, ay + 29);
          x.lineTo(ax - 2, ay + 44);
          x.fill();
        }
      });
    }
  }
  if (!ink.parentElement) e.prepend(ink);
  const c = old?.image ?? document.createElement('canvas'),
    y = c.getContext('2d', { alpha: false });
  if (c.width !== w || c.height !== h) {
    old?.dispose();
    c.width = w;
    c.height = h;
  }
  y.fillStyle = BLUEP[i - 1];
  y.fillRect(0, 0, w, h);
  const g = y.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, 'rgba(20,40,60,.30)');
  g.addColorStop(0.035, 'rgba(20,40,60,.04)');
  g.addColorStop(0.12, 'rgba(255,255,255,.25)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  y.fillStyle = g;
  y.fillRect(0, 0, w, h);
  y.fillStyle = ['', '#0c5bc4', '#2f9c44', '#cf1f14', '#ff6a1c', '#0c5bc4'][i];
  y.fillRect(0, h - 6 * R, w, 6 * R);
  if (printed) y.drawImage(ink, 0, 0);
  const t = old ?? new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  t.userData.print = { w, h, low, tall: now.tall, build: printed ? S : null };
  t.needsUpdate = true;
  return t;
}
export function pages() {
  for (let i = 1; i <= LAST; i++) {
    const m = paper[i - 1],
      map = pageArt(i, m?.material.map);
    if (m) {
      m.build = sets[i];
      continue;
    }
    const leaf = new T.Mesh(
      sheetGeo(),
      new T.MeshStandardMaterial({ map, roughness: 0.42, side: T.DoubleSide }),
    );
    leaf.receiveShadow = leaf.castShadow = true;
    leaf.frustumCulled = false;
    leaf.build = sets[i];
    paper.push(leaf);
    scene.add(leaf);
  }
}
// the board for a moment: the slab for the first stop, the booklet for the others
const boardAt = (u) => {
  const i = clamp(Math.floor(u), 1, LAST - 1),
    k = clamp(u - i),
    e = smooth(0.2, 0.8, k),
    a = viewOf(i).board,
    b = viewOf(i + 1).board;
  return { at: a.at.clone().lerp(b.at, e), w: mix(a.w, b.w, e), h: mix(a.h, b.h, e), lean: a.lean };
};
const turned = (i, u) => smooth(0.06, 0.52, u - i); // how far page i has been turned over
export function layPages(u = now.u) {
  const off = 1 - smooth(0.42, 0.86, u);
  {
    const b = viewOf(0).board,
      d = smooth(0.02, 0.3, u),
      U = V(0, Math.cos(b.lean), -Math.sin(b.lean)),
      n = V(0, Math.sin(b.lean), Math.cos(b.lean)),
      pad = b.w * 0.012;
    slab.visible = d < 1;
    slab.scale.set(b.w + pad * 2, b.h + pad * 2, 1.1);
    slab.rotation.x = -b.lean;
    slab.position
      .copy(b.at)
      .addScaledVector(V(1, 0, 0), b.w / 2)
      .addScaledVector(U, b.h / 2)
      .addScaledVector(n, -0.58);
    slab.position.y -= d * d * 22;
    slab.position.z += d * 16;
    slab.updateMatrixWorld();
  }
  const b = boardAt(Math.max(1, u));
  b.at.x -= off * off * (b.w + 70);
  b.at.y += Math.sin(off * Math.PI) * 1.5;
  paper.forEach((m, n) => {
    const i = n + 1,
      t = i === LAST ? 0 : turned(i, u);
    m.visible = off < 0.999 && t < 1 && i <= Math.ceil(u + 0.05) + 1;
    if (!m.visible) return;
    if (m.build !== sets[i]) {
      pageArt(i, m.material.map);
      m.build = sets[i];
    }
    const pos = m.geometry.attributes.position,
      nor = m.geometry.attributes.normal,
      S = 24,
      U = [0, Math.cos(b.lean), -Math.sin(b.lean)],
      Nn = [0, Math.sin(b.lean), Math.cos(b.lean)],
      th = Math.PI * 1.04 * t,
      curl = 1.5 * Math.sin(Math.PI * t);
    let x = 0,
      z = 0.12 * (LAST - i);
    for (let s = 0; s <= S; s++) {
      const f = th + curl * (0.5 - s / S) - 0.03 * Math.sin((s / S) * Math.PI) * (1 - t);
      if (s) {
        x += (Math.cos(f) * b.w) / S;
        z += (Math.sin(f) * b.w) / S;
      }
      for (let r = 0; r < 2; r++) {
        const h = r ? 0 : b.h,
          k = r * (S + 1) + s;
        pos.setXYZ(k, b.at.x + x, b.at.y + U[1] * h + Nn[1] * z, b.at.z + U[2] * h + Nn[2] * z);
        nor.setXYZ(k, -Math.sin(f), Nn[1] * Math.cos(f), Nn[2] * Math.cos(f));
      }
    }
    pos.needsUpdate = nor.needsUpdate = true;
  });
  leaves.forEach((e, i) => {
    const show =
        i === 0
          ? 1 - smooth(0.02, 0.14, u)
          : u < i
            ? smooth(0.58, 0.8, u - i + 1)
            : 1 - smooth(0.04, 0.13, u - i),
      on = show > 0.01;
    if (on !== e.on) {
      e.on = on;
      e.classList.toggle('on', on);
    }
    if (!on) return;
    e.style.opacity = i === 0 || now.tall ? show * (1 - now.hush) : show;
    let c;
    if (i === 0) {
      const s = viewOf(0).board,
        d = smooth(0.02, 0.3, u),
        U = V(0, Math.cos(s.lean), -Math.sin(s.lean)),
        a = s.at.clone();
      a.y -= d * d * 22;
      a.z += d * 16;
      c = [
        a.clone().addScaledVector(U, s.h),
        a
          .clone()
          .addScaledVector(U, s.h)
          .add(V(s.w, 0, 0)),
        a.clone().add(V(s.w, 0, 0)),
        a,
      ];
    } else {
      const g = paper[i - 1].geometry.attributes.position,
        S = 24;
      c = u > i ? null : [[0], [S], [S + S + 1], [S + 1]].map(([k]) => V(g.getX(k), g.getY(k), g.getZ(k)));
      if (!c) c = e.last;
      else e.last = c;
      if (u > i) {
        const U = V(0, Math.cos(b.lean), -Math.sin(b.lean));
        c = [
          b.at.clone().addScaledVector(U, b.h),
          b.at
            .clone()
            .addScaledVector(U, b.h)
            .add(V(b.w, 0, 0)),
          b.at.clone().add(V(b.w, 0, 0)),
          b.at.clone(),
        ];
      }
    }
    const R = c.map((p) => {
        p.project(cam);
        return [(p.x * 0.5 + 0.5) * now.W, (0.5 - p.y * 0.5) * now.H];
      }),
      w = e.w,
      h = e.h,
      [A, B, D, E] = R,
      dx1 = B[0] - D[0],
      dx2 = E[0] - D[0],
      dy1 = B[1] - D[1],
      dy2 = E[1] - D[1],
      sx = A[0] - B[0] + D[0] - E[0],
      sy = A[1] - B[1] + D[1] - E[1],
      det = dx1 * dy2 - dx2 * dy1,
      g = (sx * dy2 - dx2 * sy) / det,
      k = (dx1 * sy - sx * dy1) / det;
    const M3 = `matrix3d(${[(B[0] - A[0] + g * B[0]) / w, (B[1] - A[1] + g * B[1]) / w, 0, g / w, (E[0] - A[0] + k * E[0]) / h, (E[1] - A[1] + k * E[1]) / h, 0, k / h, 0, 0, 1, 0, A[0], A[1], 0, 1].map((x) => +x.toFixed(7)).join()})`;
    if (M3 !== e.was) e.style.transform = e.was = M3;
  });
}
