/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A hollow in the sand, from a drawing: for every dot, how far it is to the edge. Below zero is inside. Kept that way a small
// picture has sharp edges at any size, and the shader can round them, light them and cool the iron from them.
//
//   const { data, w, h } = yield* hollow(draw, W, H, dots);     draw(c) fills what is hollow, in px of the box

// how far each dot is from the nearest one that counts, squared: first down the columns, then along the rows
function far(grid, w, h, f, d, v, z) {
  const line = (from, step, n) => {
    let k = 0;
    v[0] = 0;
    z[0] = -1e20;
    z[1] = 1e20;
    for (let q = 0; q < n; q++) f[q] = grid[from + q * step];
    for (let q = 1; q < n; q++) {
      let s;
      do {
        const r = v[k];
        s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
      } while (s <= z[k] && --k > -1);
      k++;
      v[k] = q;
      z[k] = s;
      z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      d[q] = f[v[k]] + (q - v[k]) ** 2;
    }
    for (let q = 0; q < n; q++) grid[from + q * step] = d[q];
  };
  return function* () {
    for (let x = 0; x < w; x++) {
      line(x, w, h);
      if (x % 16 === 15) yield;
    }
    for (let y = 0; y < h; y++) {
      line(y * w, 1, w);
      if (y % 16 === 15) yield;
    }
  };
}

export function* hollow(draw, W, H, dots) {
  const k = Math.min(2, Math.sqrt(dots / (W * H))),
    w = Math.max(8, Math.round(W * k)),
    h = Math.max(8, Math.round(H * k));
  const canvas = document.createElement('canvas');
  Object.assign(canvas, { width: w, height: h });
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.scale(w / W, h / H);
  c.lineCap = c.lineJoin = 'round';
  draw(c);
  yield;
  const { data } = c.getImageData(0, 0, w, h);
  canvas.width = canvas.height = 0;
  yield;
  const n = w * h,
    big = Math.max(w, h) + 2,
    outer = new Float64Array(n),
    inner = new Float64Array(n);
  // a dot that is half covered lies on the edge
  for (let i = 0; i < n; i++) {
    if (i % 40000 === 39999) yield;
    const a = data[i * 4 + 3] / 255;
    outer[i] = a === 1 ? 0 : a === 0 ? 1e12 : Math.max(0, 0.5 - a) ** 2;
    inner[i] = a === 1 ? 1e12 : a === 0 ? 0 : Math.max(0, a - 0.5) ** 2;
  }
  const lines = [new Float64Array(big), new Float64Array(big), new Int32Array(big), new Float64Array(big)];
  yield* far(outer, w, h, ...lines)();
  yield* far(inner, w, h, ...lines)();
  const out = new Float32Array(n);
  yield;
  for (let i = 0; i < n; i++)
    out[i] = Math.max(-200, Math.min(200, (Math.sqrt(outer[i]) - Math.sqrt(inner[i])) / k));
  return { data: out, w, h };
}
