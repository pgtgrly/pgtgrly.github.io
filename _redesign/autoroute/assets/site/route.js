/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The router. It looks for the cheapest way from one pad to another on a fine grid, straight or at 45 degrees, round every part and every other wire.
export class Router {
  constructor(x0, z0, w, h, cell = 0.95) {
    this.x0 = x0;
    this.z0 = z0;
    this.c = cell;
    this.w = Math.ceil(w / cell);
    this.h = Math.ceil(h / cell);
    const n = (this.n = this.w * this.h);
    this.solid = new Uint8Array(n);
    this.wire = new Uint8Array(n);
    this.g = new Float32Array(n);
    this.seen = new Uint32Array(n);
    this.shut = new Uint32Array(n);
    this.from = new Int32Array(n);
    this.dir = new Int8Array(n);
    this.run = 0;
    this.K = new Float32Array(1 << 16);
    this.V = new Int32Array(1 << 16);
    this.size = 0;
  }
  i(x, z) {
    return (
      Math.max(0, Math.min(this.w - 1, Math.round((x - this.x0) / this.c))) +
      this.w * Math.max(0, Math.min(this.h - 1, Math.round((z - this.z0) / this.c)))
    );
  }
  at(i) {
    return [this.x0 + (i % this.w) * this.c, this.z0 + ((i / this.w) | 0) * this.c];
  }
  push(k, v) {
    let i = this.size++;
    const { K, V } = this;
    if (i >= K.length - 2) {
      this.size--;
      return;
    }
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (K[p] <= k) break;
      K[i] = K[p];
      V[i] = V[p];
      i = p;
    }
    K[i] = k;
    V[i] = v;
  }
  pop() {
    const { K, V } = this,
      top = V[0],
      k = K[--this.size],
      v = V[this.size];
    let i = 0;
    for (;;) {
      let c = i * 2 + 1;
      if (c >= this.size) break;
      if (c + 1 < this.size && K[c + 1] < K[c]) c++;
      if (K[c] >= k) break;
      K[i] = K[c];
      V[i] = V[c];
      i = c;
    }
    K[i] = k;
    V[i] = v;
    return top;
  }
  // block a rectangle for good (or free it again)
  rect(x, z, hw, hd, v) {
    const a = Math.max(0, Math.ceil((x - hw - this.x0) / this.c)),
      b = Math.min(this.w - 1, Math.floor((x + hw - this.x0) / this.c)),
      c = Math.max(0, Math.ceil((z - hd - this.z0) / this.c)),
      d = Math.min(this.h - 1, Math.floor((z + hd - this.z0) / this.c));
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) this.solid[j * this.w + i] += v;
  }
  // a wire keeps its neighbours away: how many wires want each cell
  lay(cells, v) {
    const { w, wire } = this;
    for (const q of cells) {
      const x = q % w;
      for (let j = -1; j < 2; j++)
        for (let i = -1; i < 2; i++) {
          const k = q + j * w + i;
          if (k >= 0 && k < this.n && Math.abs((k % w) - x) < 2) wire[k] += v;
        }
    }
  }
  // cheapest cells from a to b. free: cells near both ends that may be crossed although a part sits there
  path(ax, az, bx, bz, reach = 3.4, room = 34, wild = 0) {
    const { w, h, g, seen, shut, from, dir, solid, wire } = this,
      A = this.i(ax, az),
      B = this.i(bx, bz),
      run = ++this.run,
      D = [1, 1 + w, w, w - 1, -1, -1 - w, -w, 1 - w],
      ex = B % w,
      ez = (B / w) | 0,
      sx = A % w,
      sz = (A / w) | 0,
      pad = Math.ceil(room / this.c),
      x0 = Math.max(1, Math.min(sx, ex) - pad),
      x1 = Math.min(w - 2, Math.max(sx, ex) + pad),
      z0 = Math.max(1, Math.min(sz, ez) - pad),
      z1 = Math.min(h - 2, Math.max(sz, ez) + pad),
      R = (reach / this.c) ** 2;
    this.size = 0;
    g[A] = 0;
    seen[A] = run;
    dir[A] = -1;
    from[A] = -1;
    this.push(0, A);
    let left = 60000;
    while (this.size && left--) {
      const q = this.pop();
      if (shut[q] === run) continue;
      shut[q] = run;
      if (q === B) {
        const out = [];
        for (let k = q; k >= 0; k = from[k]) out.push(k);
        return out.reverse();
      }
      const d0 = dir[q];
      for (let d = 0; d < 8; d++) {
        let turn = 0;
        if (d0 >= 0) {
          turn = Math.abs(d - d0);
          if (turn > 4) turn = 8 - turn;
          if (turn > 2) continue;
        }
        const k = q + D[d],
          nx = k % w,
          nz = (k / w) | 0;
        if (nx < x0 || nx > x1 || nz < z0 || nz > z1 || shut[k] === run) continue;
        const near = (nx - sx) ** 2 + (nz - sz) ** 2 < R || (nx - ex) ** 2 + (nz - ez) ** 2 < R;
        if (solid[k] && !near) continue;
        const c =
          g[q] +
          (d & 1 ? 1.414 : 1) +
          (turn === 1 ? 0.8 : turn === 2 ? 4.5 : 0) +
          (near ? 0 : wire[k] * 26) +
          (wild ? wild * (Math.sin(nx * 0.31 + wild) * Math.sin(nz * 0.27 + wild * 2) > 0 ? 7 : 0) : 0);
        if (seen[k] === run && c >= g[k]) continue;
        g[k] = c;
        seen[k] = run;
        from[k] = q;
        dir[k] = d;
        const ax2 = Math.abs(nx - ex),
          az2 = Math.abs(nz - ez);
        this.push(c + Math.max(ax2, az2) + 0.414 * Math.min(ax2, az2), k);
      }
    }
    return null;
  }
  // corners only, ending exactly on the pads (the small step from pad to grid hides under the solder)
  line(cells, ax, az, bx, bz) {
    const P = [[ax, az], this.at(cells[0])];
    for (let i = 1; i < cells.length - 1; i++)
      if (cells[i] - cells[i - 1] !== cells[i + 1] - cells[i]) P.push(this.at(cells[i]));
    P.push(this.at(cells.at(-1)), [bx, bz]);
    return P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 1e-4);
  }
}

/* The circuit: one chain from the plug to the last lamp. Each part of the page is a load with a capacitor beside it, fed through copper that costs a little for every millimetre. */
export class Circuit {
  constructor(n) {
    this.n = n;
    this.v = new Float32Array(n);
    this.ohm = new Float32Array(n).fill(0.12);
    this.open = new Uint8Array(n);
    this.load = new Float32Array(n).fill(9);
    this.kick = new Float32Array(n);
    this.fuse = 1;
    this.amps = 0;
    this.a = new Float32Array(n);
    this.b = new Float32Array(n);
    this.c = new Float32Array(n);
    this.d = new Float32Array(n);
  }
  // one step of time, solved for all nodes together (a chain gives a matrix with three diagonals)
  step(dt, V = 9) {
    const { n, v, a, b, c, d } = this,
      C = 0.055;
    let g0 = this.fuse ? 1 / 0.15 : 0;
    for (let i = 0; i < n; i++) {
      const gl = this.open[i] ? 0 : 1 / this.ohm[i],
        gr = i + 1 < n && !this.open[i + 1] ? 1 / this.ohm[i + 1] : 0,
        G = 1 / this.load[i],
        k = C / dt;
      a[i] = i ? -gl : 0;
      c[i] = -gr;
      b[i] = k + G + gr + (i ? gl : this.open[0] ? 0 : 1 / (this.ohm[0] + (g0 ? 1 / g0 : 1e9)));
      d[i] = k * v[i] + this.kick[i] + (i ? 0 : this.open[0] ? 0 : V / (this.ohm[0] + (g0 ? 1 / g0 : 1e9)));
    }
    for (let i = 1; i < n; i++) {
      const m = a[i] / b[i - 1];
      b[i] -= m * c[i - 1];
      d[i] -= m * d[i - 1];
    }
    v[n - 1] = d[n - 1] / b[n - 1];
    for (let i = n - 2; i >= 0; i--) v[i] = (d[i] - c[i] * v[i + 1]) / b[i];
    this.amps = this.open[0] || !this.fuse ? 0 : (V - v[0]) / (this.ohm[0] + 0.15);
  }
}
