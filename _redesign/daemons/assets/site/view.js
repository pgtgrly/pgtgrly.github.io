/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
/* The picture, a column at a time: rooms with their own floor and ceiling heights, looked at through one another.
   Every pixel is a number from 0 to 255; the light tables in pal.js turn it down with distance. */
import { MAPS, mixes } from './pal.js';
const CELL = 4;
// which row of the sky; above its top it folds back, so stars stay stars
const skyrow = (y, hz, H, h) => {
  const v = (((y - hz) * h * 1.4) / H + h * 0.72) | 0;
  return v < 0 ? Math.min(h - 1, -v) : v >= h ? h - 1 : v;
};
export class View {
  constructor(w, h) {
    this.size(w, h);
    this.masks = [];
    this.t = 0;
  }
  size(w, h) {
    this.W = w;
    this.H = h;
    this.px = new Uint8Array(w * h);
    this.z = new Float32Array(w * h);
    this.rowz = new Float32Array(h);
  }
  /* cam: x, y, z (the eye), a (which way), hz (middle of the picture, in rows), f (how long the lens is, in pixels) */
  draw(map, cam, boost = 0) {
    const { W, H, px, z: Z, rowz } = this,
      F = cam.f,
      hz = cam.hz,
      ca = Math.cos(cam.a),
      sa = Math.sin(cam.a),
      eye = cam.z,
      lm = map.lm,
      lt = map.lt,
      lw = map.lw,
      lx = map.lx,
      ly = map.ly,
      masks = this.masks;
    masks.length = 0;
    for (let y = 0; y < H; y++) {
      const d = y + 0.5 - hz;
      rowz[y] = F / (Math.abs(d) < 0.25 ? 0.25 * (Math.sign(d) || 1) : d);
    }
    const home = map.at(cam.x, cam.y, cam.s);
    cam.s = home;
    if (!home) return;
    const sky = map.sky,
      skw = sky.w,
      skh = sky.h;
    for (let x = 0; x < W; x++) {
      const k = (x + 0.5 - W / 2) / F,
        dx = ca - sa * k,
        dy = sa + ca * k;
      let s = home,
        a = 0,
        b = H,
        near = 0.01,
        from = null,
        prev = null,
        closed = false;
      const sx = (((Math.atan2(dy, dx) / Math.PI / 2 + 1) * skw * 3 + (sky.turn || 0)) | 0) % skw;
      for (let hop = 0; hop < 70; hop++) {
        // the nearest way out of this room along this column
        let t = 1e9,
          hit = null,
          hu = 0;
        for (let i = 0, ws = s.walls, n = ws.length; i < n; i++) {
          const w = ws[i];
          if (w === from) continue;
          const den = dx * w.nx + dy * w.ny;
          if (den <= 1e-9) continue;
          const q = ((w.x1 - cam.x) * w.nx + (w.y1 - cam.y) * w.ny) / den;
          if (q < near - 0.02 || q >= t || (prev && w.next === prev && q < near + 0.06)) continue;
          const u = (cam.x + dx * q - w.x1) * w.ux + (cam.y + dy * q - w.y1) * w.uy;
          if (u < -0.01 || u > w.len + 0.01) continue;
          t = q;
          hit = w;
          hu = u;
        }
        if (!hit) break;
        const inv = F / t,
          nx = hit.next,
          yc = Math.max(a, Math.min(b, Math.ceil(hz - (s.c - eye) * inv - 0.5))),
          yf = Math.max(a, Math.min(b, Math.ceil(hz - (s.f - eye) * inv - 0.5)));
        // ceiling, or the sky where there is none
        if (yc > a) {
          const cs = s.cs;
          if (cs === null) {
            for (let y = a, i = y * W + x; y < yc; y++, i += W) {
              const v = skyrow(y, hz, H, skh);
              px[i] = sky.d[sx * skh + v];
              Z[i] = 1e9;
            }
          } else this.flat(cs, s, s.c - eye, a, yc, x, dx, dy, cam, s.cl ?? s.light, boost, map, -1);
        }
        if (yf < b) this.flat(s.fs, s, s.f - eye, yf, b, x, dx, dy, cam, s.light, boost, map, 1);
        a = Math.max(a, yc);
        b = Math.min(b, Math.max(yf, yc));
        if (a >= b) {
          closed = true;
          break;
        }
        // light at the foot of the wall, from the lamps near it
        const wx = cam.x + dx * t - hit.nx * 3,
          wy = cam.y + dy * t - hit.ny * 3,
          c = (((wy - ly) / CELL) | 0) * lw + (((wx - lx) / CELL) | 0),
          li = lm[c] | 0,
          tm = MAPS[lt[c] || s.tint],
          L =
            Math.max(
              0,
              Math.min(31, (s.light - 8 + Math.min(10, 900 / (t + 40)) + li + hit.sh + boost) | 0),
            ) << 8;
        closed = !nx;
        if (!nx && !hit.mid) {
          for (let y = a, i = y * W + x; y < b; y++, i += W) {
            px[i] = sky.d[sx * skh + skyrow(y, hz, H, skh)];
            Z[i] = 1e9;
          }
          break;
        }
        if (!nx) {
          this.wall(hit.mid, s.c + (hit.yo || 0), a, b, x, t, hu + (hit.xo || 0), eye, hz, F, tm, L);
          break;
        }
        // a room beyond: draw what hangs down and what steps up, then go on through the gap
        const open = s.cs === null && nx.cs === null;
        let yt = a,
          yb = b;
        if (nx.c < s.c && !open) {
          yt = Math.max(a, Math.min(b, Math.ceil(hz - (nx.c - eye) * inv - 0.5)));
          if (yt > a)
            this.wall(
              hit.up || hit.mid,
              nx.c + (hit.up || hit.mid).h * 8 + (hit.yo || 0),
              a,
              yt,
              x,
              t,
              hu + (hit.xo || 0),
              eye,
              hz,
              F,
              tm,
              L,
            );
        } else if (open && nx.c < s.c) {
          yt = Math.max(a, Math.min(b, Math.ceil(hz - (nx.c - eye) * inv - 0.5)));
          for (let y = a, i = y * W + x; y < yt; y++, i += W) {
            const v = skyrow(y, hz, H, skh);
            px[i] = sky.d[sx * skh + v];
            Z[i] = 1e9;
          }
        }
        if (nx.f > s.f) {
          yb = Math.max(yt, Math.min(b, Math.ceil(hz - (nx.f - eye) * inv - 0.5)));
          if (yb < b)
            this.wall(
              hit.lo || hit.mid,
              nx.f + (hit.yo || 0),
              yb,
              b,
              x,
              t,
              hu + (hit.xo || 0),
              eye,
              hz,
              F,
              tm,
              L,
            );
        }
        a = yt;
        b = yb;
        if (a >= b) {
          closed = true;
          break;
        }
        if (hit.bar) masks.push([hit.bar, hit.bt ?? Math.min(s.c, nx.c), a, b, x, t, hu, tm, L]);
        near = t;
        from = hit.twin;
        prev = s;
        s = nx;
      }
      // a ray that slipped through a corner: borrow the column beside it
      if (!closed && x)
        for (let y = a, i = y * W + x; y < b; y++, i += W) {
          px[i] = px[i - 1];
          Z[i] = Z[i - 1];
        }
    }
    for (let i = masks.length - 1; i >= 0; i--) {
      const m = masks[i];
      this.bars(...m, eye, hz, F);
    }
  }
  flat(tx, s, h, a, b, x, dx, dy, cam, light, boost, map) {
    const { W, px, z: Z, rowz } = this,
      d = tx.d,
      w = tx.w,
      m = w - 1,
      sh = tx.sh,
      lm = map.lm,
      lt = map.lt,
      lw = map.lw,
      ox = cam.x + (s.sx || 0),
      oy = cam.y + (s.sy || 0),
      gx = cam.x - map.lx,
      gy = cam.y - map.ly,
      tint = s.tint,
      lit = tx.lit;
    let i = a * W + x;
    for (let y = a; y < b; y++, i += W) {
      const t = -h * rowz[y],
        X = dx * t,
        Y = dy * t,
        v = d[(((oy + Y) & m) << sh) | ((ox + X) & m)];
      Z[i] = t;
      if (lit) {
        px[i] = v;
        continue;
      }
      const c = (((gy + Y) / 4) | 0) * lw + (((gx + X) / 4) | 0);
      let L = (light - 8 + Math.min(10, 900 / (t + 40)) + lm[c] + boost) | 0;
      L = L < 0 ? 0 : L > 31 ? 31 : L;
      px[i] = MAPS[lt[c] || tint][(L << 8) | v];
    }
  }
  wall(tx, top, a, b, x, t, u, eye, hz, F, tm, L) {
    const { W, px, z: Z } = this,
      h = tx.h,
      d = tx.d,
      dv = t / F,
      o = ((((u | 0) % tx.w) + tx.w) % tx.w) * h;
    let v = top - eye + (a + 0.5 - hz) * dv,
      i = a * W + x;
    v = ((v % h) + h) % h;
    for (let y = a; y < b; y++, i += W) {
      px[i] = tm[L | d[o + (v | 0)]];
      Z[i] = t;
      v += dv;
      if (v >= h) v %= h;
    }
  }
  bars(tx, top, a, b, x, t, u, tm, L, eye, hz, F) {
    const { W, px, z: Z } = this,
      h = tx.h,
      d = tx.d,
      dv = t / F,
      o = ((((u | 0) % tx.w) + tx.w) % tx.w) * h;
    let v = top - eye + (a + 0.5 - hz) * dv,
      i = a * W + x;
    for (let y = a; y < b; y++, i += W, v += dv) {
      if (v < 0 || v >= h) continue;
      const q = d[o + (v | 0)];
      if (q && Z[i] > t) {
        px[i] = tm[L | q];
        Z[i] = t;
      }
    }
  }
  /* boards: flat pictures standing or hanging in a room. one = { x1, y1, x2, y2, z (its foot), img, lit, tall (how high, if not one unit a pixel) } */
  boards(list, map, cam, boost = 0) {
    const { W, H, px, z: Z } = this,
      F = cam.f,
      ca = Math.cos(cam.a),
      sa = Math.sin(cam.a),
      hz = cam.hz;
    for (const o of list) {
      const im = o.img,
        X = o.x2 - o.x1,
        Y = o.y2 - o.y1,
        len = Math.hypot(X, Y),
        nx = Y / len,
        ny = -X / len,
        D = (o.x1 - cam.x) * nx + (o.y1 - cam.y) * ny,
        k0 = im.w / len,
        tall = o.tall || im.h,
        v0 = im.h / tall,
        s = map.at(o.x1 + X / 2, o.y1 + Y / 2),
        L0 = s ? s.light : 14,
        // A close sprite can brush a sign before it steps aside. During
        // reading, keep that board's opaque pixels in front of the cast.
        reading = o.sign && o.sign === cam.reading;
      if (!D) continue;
      for (let x = 0; x < W; x++) {
        const k = (x + 0.5 - W / 2) / F,
          dx = ca - sa * k,
          dy = sa + ca * k,
          den = dx * nx + dy * ny,
          t = D / den;
        if (!(t > 4 && t < 4000)) continue;
        let u = ((cam.x + dx * t - o.x1) * X + (cam.y + dy * t - o.y1) * Y) / len;
        if (u < 0 || u >= len) continue;
        if (den < 0 && o.two) u = len - u;
        else if (den < 0) continue;
        const top = hz - ((o.z + tall - cam.z) * F) / t,
          inv = (t / F) * v0,
          a = Math.max(0, Math.ceil(top - 0.5)),
          b = Math.min(H, Math.ceil(top + im.h / inv - 0.5)),
          O = ((u * k0) | 0) * im.h,
          tm = MAPS[s ? s.tint : 0],
          L = o.lit
            ? 31 << 8
            : Math.max(0, Math.min(31, (L0 + 2 + Math.min(10, 900 / (t + 40)) + boost) | 0)) << 8;
        let v = (a + 0.5 - top) * inv;
        for (let y = a, i = a * W + x; y < b; y++, i += W, v += inv) {
          const c = im.d[O + Math.min(im.h - 1, v | 0)];
          if (c && Z[i] > t) {
            px[i] = tm[L | c];
            Z[i] = reading ? 0 : t;
          }
        }
      }
    }
  }
  /* things that always face you. one = { x, y, z, img, flip, mode, light } , furthest first */
  things(list, map, cam, boost = 0) {
    const { W, H, px, z: Z } = this,
      F = cam.f,
      ca = Math.cos(cam.a),
      sa = Math.sin(cam.a),
      eye = cam.z,
      hz = cam.hz;
    for (const o of list) {
      const X = o.x - cam.x,
        Y = o.y - cam.y;
      o.t = X * ca + Y * sa;
      o.k = Y * ca - X * sa;
    }
    list.sort((a, b) => b.t - a.t);
    for (const o of list) {
      const t = o.t;
      if (t < 6) continue;
      const im = o.img;
      if (!im) continue;
      const inv = F / t,
        sc = o.size || 1,
        w = im.w * sc,
        h = im.h * sc,
        x0 = W / 2 + (o.k - (o.flip ? im.w - im.ox : im.ox) * sc) * inv,
        y0 = hz - (o.z + im.oy * sc - eye) * inv,
        x1 = x0 + w * inv,
        y1 = y0 + h * inv,
        a = Math.max(0, Math.ceil(x0 - 0.5)),
        b = Math.min(W, Math.ceil(x1 - 0.5)),
        p = Math.max(0, Math.ceil(y0 - 0.5)),
        q = Math.min(H, Math.ceil(y1 - 0.5));
      if (a >= b || p >= q) continue;
      const cx = ((o.x - map.lx) / 4) | 0,
        cy = ((o.y - map.ly) / 4) | 0,
        c = cy * map.lw + cx,
        s = o.s || map.at(o.x, o.y),
        L = o.lit
          ? 31
          : Math.max(
              0,
              Math.min(
                31,
                ((s ? s.light : 16) - 8 + Math.min(10, 900 / (t + 40)) + (map.lm[c] | 0) + boost + 1) | 0,
              ),
            ),
        tm = MAPS[map.lt[c] || (s ? s.tint : 0)],
        du = 1 / (inv * sc),
        mix = o.mode ? mixes() : null,
        tb = o.mode === 1 ? mix?.add : mix?.glass,
        zt = t - (o.near || 0);
      for (let x = a; x < b; x++) {
        let u = ((x + 0.5 - x0) * du) | 0;
        if (o.flip) u = im.w - 1 - u;
        if (u < 0 || u >= im.w) continue;
        let i = p * W + x,
          v = (p + 0.5 - y0) * du;
        const O = u * im.h;
        for (let y = p; y < q; y++, i += W, v += du) {
          const c = im.d[O + (v | 0)];
          if (!c || Z[i] <= zt) continue;
          const e = tm[(L << 8) | c];
          if (tb) px[i] = tb[(e << 8) | px[i]];
          else {
            px[i] = e;
            Z[i] = t;
          }
        }
      }
    }
  }
  // straight onto the glass: hands, faces, letters
  blit(im, x0, y0, flip = false, light = 31, tint = 0, mode = 0) {
    const { W, H, px } = this,
      tm = MAPS[tint],
      L = light << 8,
      tb = mode ? (mode === 1 ? mixes().add : mixes().glass) : null;
    x0 |= 0;
    y0 |= 0;
    for (let u = 0; u < im.w; u++) {
      const x = x0 + (flip ? im.w - 1 - u : u);
      if (x < 0 || x >= W) continue;
      for (let v = Math.max(0, -y0), e = Math.min(im.h, H - y0); v < e; v++) {
        const c = im.d[u * im.h + v];
        if (c) {
          const i = (y0 + v) * W + x,
            q = tm[L | c];
          px[i] = tb ? tb[(q << 8) | px[i]] : q;
        }
      }
    }
  }
}
/* the plan: rooms as outlines. Outlines that share an edge open into each other by themselves */
export class Plan {
  constructor() {
    this.rooms = [];
    this.lamps = [];
    this.sky = null;
  }
  // o: f floor, c ceiling, fs/cs their surfaces (cs null: open to the sky), light 0..31, tint, wall, up, lo; within: the room it stands in
  room(pts, o) {
    let A = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i],
        q = pts[(i + 1) % pts.length];
      A += p[0] * q[1] - q[0] * p[1];
    }
    if (A < 0) pts = [...pts].reverse();
    const s = { f: 0, c: 128, light: 18, tint: 0, ...o, loops: [pts], walls: [] };
    this.rooms.push(s);
    if (s.within) s.within.loops.push([...pts].reverse());
    return s;
  }
  // something solid standing in a room
  block(pts, room, wall, o = {}) {
    let A = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i],
        q = pts[(i + 1) % pts.length];
      A += p[0] * q[1] - q[0] * p[1];
    }
    if (A < 0) pts = [...pts].reverse();
    const l = [...pts].reverse();
    l.look = { mid: wall, ...o };
    room.loops.push(l);
  }
  finish() {
    // corners that nearly meet are one corner
    const all = [],
      net = new Map(),
      near = (p) => {
        const X = Math.floor(p[0]),
          Y = Math.floor(p[1]);
        for (let i = -1; i < 2; i++)
          for (let j = -1; j < 2; j++)
            for (const q of net.get((X + i) * 9973 + Y + j) || [])
              if (Math.abs(q[0] - p[0]) < 0.4 && Math.abs(q[1] - p[1]) < 0.4) return q;
        const k = X * 9973 + Y;
        net.has(k) ? net.get(k).push(p) : net.set(k, [p]);
        all.push(p);
        return p;
      };
    for (const s of this.rooms) s.loops = s.loops.map((l) => Object.assign(l.map(near), { look: l.look }));
    const key = (x, y) => Math.round(x * 4) + ',' + Math.round(y * 4);
    const E = new Map();
    for (const s of this.rooms)
      for (const l of s.loops)
        for (let i = 0; i < l.length; i++) {
          const p = l[i],
            q = l[(i + 1) % l.length],
            X = q[0] - p[0],
            Y = q[1] - p[1],
            len = Math.hypot(X, Y),
            on = [
              [0, p],
              [len, q],
            ];
          for (const v of all) {
            const a = ((v[0] - p[0]) * X + (v[1] - p[1]) * Y) / len,
              d = Math.abs((v[0] - p[0]) * Y - (v[1] - p[1]) * X) / len;
            if (d < 0.2 && a > 0.3 && a < len - 0.3) on.push([a, v]);
          }
          on.sort((a, b) => a[0] - b[0]);
          const look = { ...(l.look || {}), ...(p[2] && typeof p[2] === 'object' ? p[2] : {}) };
          for (let j = 0; j + 1 < on.length; j++) {
            const a = on[j][1],
              b = on[j + 1][1],
              n = on[j + 1][0] - on[j][0],
              ux = (b[0] - a[0]) / n,
              uy = (b[1] - a[1]) / n,
              w = {
                x1: a[0],
                y1: a[1],
                x2: b[0],
                y2: b[1],
                len: n,
                ux,
                uy,
                nx: uy,
                ny: -ux,
                mid: s.wall,
                up: s.up,
                lo: s.lo,
                ...look,
                xo: (look.xo || 0) + on[j][0],
                s,
                next: null,
                twin: null,
                sh: Math.abs(ux) > 0.92 ? 1 : Math.abs(uy) > 0.92 ? -2 : -1,
              };
            s.walls.push(w);
            const k = key(a[0], a[1]) + '>' + key(b[0], b[1]),
              r = key(b[0], b[1]) + '>' + key(a[0], a[1]),
              o = E.get(r);
            if (o && !l.look && !o.shut) {
              w.next = o.s;
              w.twin = o;
              o.next = s;
              o.twin = w;
            } else E.set(k, w);
          }
        }
    // a door, a crate or a pool brings its own sides with it
    for (const r of this.rooms)
      for (const w of r.walls) {
        const n = w.next;
        if (n && (n.door || n.within === r)) {
          w.up = n.up;
          w.lo = n.lo;
        }
      }
    this.lx = Math.min(...all.map((p) => p[0])) - 16;
    this.ly = Math.min(...all.map((p) => p[1])) - 16;
    this.lw = Math.ceil((Math.max(...all.map((p) => p[0])) - this.lx) / 4) + 6;
    this.lh = Math.ceil((Math.max(...all.map((p) => p[1])) - this.ly) / 4) + 6;
    for (const s of this.rooms) {
      const X = s.loops[0].map((p) => p[0]),
        Y = s.loops[0].map((p) => p[1]);
      s.box = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
    }
    this.light();
    return this;
  }
  inside(s, x, y) {
    if (x < s.box[0] || y < s.box[1] || x > s.box[2] || y > s.box[3]) return false;
    let c = false;
    for (const w of s.walls)
      if (w.y1 > y !== w.y2 > y && x < ((w.x2 - w.x1) * (y - w.y1)) / (w.y2 - w.y1) + w.x1) c = !c;
    return c;
  }
  at(x, y, guess) {
    if (guess && this.inside(guess, x, y)) return guess;
    if (guess) for (const w of guess.walls) if (w.next && this.inside(w.next, x, y)) return w.next;
    for (const s of this.rooms) if (this.inside(s, x, y)) return s;
    return guess || null;
  }
  // how far a straight line gets before something solid
  reach(x, y, dx, dy, far, z = null, s = this.at(x, y)) {
    let near = 1e-3,
      from = null;
    for (let hop = 0; s && hop < 60; hop++) {
      let t = 1e9,
        hit = null;
      for (const w of s.walls) {
        if (w === from) continue;
        const den = dx * w.nx + dy * w.ny;
        if (den <= 1e-9) continue;
        const q = ((w.x1 - x) * w.nx + (w.y1 - y) * w.ny) / den;
        if (q < near - 0.02 || q >= t) continue;
        const u = (x + dx * q - w.x1) * w.ux + (y + dy * q - w.y1) * w.uy;
        if (u < -0.01 || u > w.len + 0.01) continue;
        t = q;
        hit = w;
      }
      if (!hit || t > far) return far;
      const n = hit.next;
      if (!n || n.c - n.f < 8 || (z != null && (z < n.f || z > n.c))) return t;
      near = t;
      from = hit.twin;
      s = n;
    }
    return far;
  }
  /* lamps: worked out once, with their shadows. Each square of floor keeps how much brighter it is and which colour won */
  light() {
    const n = this.lw * this.lh;
    this.lm = new Int8Array(n);
    this.lt = new Uint8Array(n);
    // Precompute each lamp's horizon. The 720 rays all start in the same
    // room, and the next lamp uses the very same set of directions.
    const M = 720,
      dx = new Float64Array(M),
      dy = new Float64Array(M);
    for (let i = 0; i < M; i++) {
      const a = (i / M) * Math.PI * 2;
      dx[i] = Math.cos(a);
      dy[i] = Math.sin(a);
    }
    const lamps = this.lamps.map(([x, y, z, r, p, tint = 0]) => {
      const reach = new Float32Array(M + 1),
        start = this.at(x, y);
      for (let i = 0; i < M; i++) reach[i] = this.reach(x, y, dx[i], dy[i], r, z, start);
      reach[M] = reach[0];
      for (let i = 0; i < M; i++) reach[i] = Math.max(reach[i], reach[i + 1]);
      return {
        x,
        y,
        r,
        p,
        tint,
        reach,
        left: Math.max(0, ((x - r - this.lx) / 4) | 0),
        right: Math.min(this.lw, ((x + r - this.lx) / 4) | 0),
        top: Math.max(0, ((y - r - this.ly) / 4) | 0),
        bottom: Math.min(this.lh, ((y + r - this.ly) / 4) | 0),
      };
    });
    // Sum one row at a time. The old full-size accumulators alone held
    // eight megabytes, even on the phone.
    const light = new Float32Array(this.lw),
      best = new Float32Array(this.lw);
    for (let j = 0, at = 0; j < this.lh; j++, at += this.lw) {
      light.fill(0);
      best.fill(0);
      for (const lamp of lamps) {
        if (j < lamp.top || j >= lamp.bottom) continue;
        const { x, y, r, p, tint, reach, left, right } = lamp;
        const Y = this.ly + j * 4 + 2 - y;
        for (let i = left; i < right; i++) {
          const X = this.lx + i * 4 + 2 - x,
            sq = X * X + Y * Y;
          if (sq > r * r) continue;
          const a = ((Math.atan2(Y, X) / Math.PI / 2 + 1) % 1) * M,
            d = Math.sqrt(sq);
          if (d > reach[a | 0] + 7) continue;
          const g = p * (1 - d / r) ** 1.35;
          light[i] += g;
          if (g > best[i]) {
            best[i] = g;
            if (g > 0.8) this.lt[at + i] = tint;
          }
        }
      }
      for (let i = 0; i < this.lw; i++) this.lm[at + i] = Math.min(24, Math.round(light[i]));
    }
  }
}
