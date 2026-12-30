/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name as a drop of ink. A small picture says for every place how far it is from the edge of the nearest letter, and in
// which direction, so that the ink around can be pushed out of the way.
export const FAR = 34; // px on the page: how far around the letters that is known

// after a known way to do it: along the columns, then along the rows, with what is left at the edges counted in parts
function distance(grid, w, h) {
  const n = Math.max(w, h),
    f = new Float64Array(n),
    v = new Uint16Array(n),
    z = new Float64Array(n + 1);
  const line = (from, step, many) => {
    let k = 0;
    v[0] = 0;
    z[0] = -1e20;
    z[1] = 1e20;
    for (let q = 0; q < many; q++) f[q] = grid[from + q * step];
    for (let q = 1, s; q < many; q++) {
      do {
        const r = v[k];
        s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
      } while (s <= z[k] && --k > -1);
      v[++k] = q;
      z[k] = s;
      z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < many; q++) {
      while (z[k + 1] < q) k++;
      grid[from + q * step] = f[v[k]] + (q - v[k]) ** 2;
    }
  };
  for (let x = 0; x < w; x++) line(x, w, h);
  for (let y = 0; y < h; y++) line(y * w, 1, w);
}

/* `box` is where the picture lies on the page, in px: [left, top, width, height] */
export function letters(kit) {
  const { gl } = kit,
    t = kit.texture();
  const out = { t, box: [0, 0, 1, 1], made: false };
  out.make = (heading, most) => {
    const font = getComputedStyle(heading),
      walk = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT),
      range = document.createRange(),
      all = [];
    const spaced = parseFloat(font.letterSpacing) || 0;
    for (let n; (n = walk.nextNode());)
      [...n.data].forEach((as, i) => {
        range.setStart(n, i);
        range.setEnd(n, i + 1);
        const r = range.getBoundingClientRect();
        if (as.trim() && r.width)
          all.push([
            font.textTransform === 'uppercase' ? as.toUpperCase() : as,
            r.left,
            r.top + scrollY,
            r.width - spaced,
            r.height,
          ]);
      });
    if (!all.length) return;
    const edge = FAR + 4,
      left = Math.min(...all.map((a) => a[1])) - edge,
      top = Math.min(...all.map((a) => a[2])) - edge,
      wide = Math.max(...all.map((a) => a[1] + a[3])) + edge - left,
      high = Math.max(...all.map((a) => a[2] + a[4])) + edge - top;
    const k = Math.min(most / wide, 2.2),
      w = Math.round(wide * k),
      h = Math.round(high * k);
    const sheet = document.createElement('canvas');
    Object.assign(sheet, { width: w, height: h });
    const c = sheet.getContext('2d', { willReadFrequently: true });
    c.setTransform(k, 0, 0, k, -left * k, -top * k);
    c.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
    for (const [as, x, y, , high] of all) {
      const m = c.measureText(as);
      c.fillText(
        as,
        x,
        y + (high - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent,
      );
    }
    const a = c.getImageData(0, 0, w, h).data,
      inner = new Float64Array(w * h),
      outer = new Float64Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const v = a[i * 4 + 3] / 255;
      outer[i] = v === 1 ? 0 : v === 0 ? 1e20 : Math.max(0, 0.5 - v) ** 2;
      inner[i] = v === 1 ? 1e20 : v === 0 ? 0 : Math.max(0, v - 0.5) ** 2;
    }
    distance(outer, w, h);
    distance(inner, w, h);
    const d = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) d[i] = (Math.sqrt(inner[i]) - Math.sqrt(outer[i])) / k;
    // which way is out. From further apart, so that the ink bends round the letters and not round each corner
    const px = new Uint8Array(w * h * 4),
      s = Math.max(2, Math.round(3.4 * k));
    const at = (x, y) => d[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x,
          j = i * 4;
        let u =
            at(x - s, y) -
            at(x + s, y) +
            0.5 * (at(x - s, y - s) - at(x + s, y - s) + at(x - s, y + s) - at(x + s, y + s)),
          v =
            at(x, y - s) -
            at(x, y + s) +
            0.5 * (at(x - s, y - s) - at(x - s, y + s) + at(x + s, y - s) - at(x + s, y + s));
        const l = Math.max(1e-3, (4 * s) / k, Math.hypot(u, v));
        u /= l;
        v /= l;
        px[j] = Math.max(0, Math.min(255, 128 + (d[i] / FAR) * 127));
        px[j + 1] = 128 + u * 127;
        px[j + 2] = 128 + v * 127;
        // near the edge once more, and finer
        px[j + 3] = Math.max(0, Math.min(255, 128 + d[i] * 20));
      }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
    Object.assign(out, { box: [left, top, wide, high], size: parseFloat(font.fontSize), made: true });
  };
  return out;
}
