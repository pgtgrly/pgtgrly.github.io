/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pictures that the shaders read: the name as distances to its strokes, noise, the small print of the label, the scratches in the calm, and the walls.
import { HEAD } from './gpu.js';
import { pieces } from './letters.js';
import { FINE, LEVELS, LONG } from './sizes.js';
import { draw as figure } from './kit/mascot-flat.js';

const NAME =
  HEAD +
  `uniform sampler2D uList; uniform vec2 uRes; uniform float uCount; out vec4 o;
void main(){ vec2 p=gl_FragCoord.xy/uRes*vec2(4.6,2.6)-vec2(.2,.15); float row=p.y>1.15?1.:0.; p.y-=row*1.3; float d=1.;
  for(int i=0;i<int(uCount);i++){ vec4 a=texelFetch(uList,ivec2(i,0),0); if(texelFetch(uList,ivec2(i,1),0).x!=row) continue; vec2 pa=p-a.xy,ba=a.zw-a.xy; d=min(d,length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))); } o=vec4(d); }`;

export class Bakery {
  constructor(m) {
    this.m = m;
    this.name = m.make(NAME, undefined, 'name');
  }
  #mips(t) {
    const { gl } = this.m;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  // a canvas as a picture for the shaders, the right way up
  canvas(c, into, format) {
    const { gl } = this.m,
      t = into ?? this.m.tex(c.width, c.height, format ?? gl.RGBA8, { mip: 1 });
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    c.width = c.height = 1;
    return this.#mips(t);
  }
  // two words, one above the other: for every dot how far the nearest stroke is. Also says how wide each is
  words(name) {
    const { m } = this,
      { gl } = m,
      gap = name.indexOf(' '),
      two = gap < 0 ? [name] : [name.slice(0, gap), name.slice(gap + 1)],
      rows = two.map((w) => pieces(w.toUpperCase())),
      list = rows.flatMap((r, i) => r.list.map((q) => [q, i])),
      n = list.length,
      data = new Float32Array(n * 8);
    list.forEach(([q, i], k) => {
      data.set(q, k * 4);
      data[(n + k) * 4] = i;
    });
    const from = m.tex(n, 2, gl.RGBA32F, { near: 1 });
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, n, 2, gl.RGBA, gl.FLOAT, data);
    const t = m.tex(1472, 832, gl.R16F, { mip: 1 }),
      into = m.target(t);
    m.use(this.name, into, { uList: from, uCount: n });
    m.tri();
    gl.deleteFramebuffer(into);
    gl.deleteTexture(from);
    return { picture: this.#mips(t), wide: [rows[0].wide, rows[1]?.wide ?? 0] };
  }
  noise() {
    const { m } = this,
      { gl } = m;
    let v = 7;
    const d = new Uint8Array(256 * 256 * 4).map(
        () => ((v = (Math.imul(v, 1664525) + 1013904223) >>> 0), v >>> 24),
      ),
      t = m.tex(256, 256, gl.RGBA8, { mip: 1, wrap: gl.REPEAT });
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 256, gl.RGBA, gl.UNSIGNED_BYTE, d);
    return this.#mips(t);
  }
  // what is printed small round the edge of the label, in the same letters as the name
  print(text) {
    const n = 1024,
      { ctx, c } = paper(n, n),
      high = 33,
      r = 402,
      word = pieces(text, 0.21),
      a = (word.wide * high) / r / 2;
    ctx.translate(n / 2, n / 2);
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (const [x0, y0, x1, y1] of word.list) {
      const at = (x, y) => {
        const t = (x * high) / r - a,
          far = r + y * high;
        return [Math.sin(t) * far, -Math.cos(t) * far];
      };
      ctx.moveTo(...at(x0, y0));
      ctx.lineTo(...at(x1, y1));
    }
    ctx.stroke();
    return this.canvas(c);
  }
  // Fetch at a run, in fourteen moments, as somebody would scratch him with a pin
  etchings() {
    const wide = 256,
      { ctx, c } = paper(wide * 7, 512);
    const one = paper(wide, 256);
    const tones = new Float32Array(wide * 256);
    for (let i = 0; i < 14; i++) {
      one.ctx.clearRect(0, 0, wide, 256);
      figure(one.ctx, 'fetch', { x: 128, y: 236, height: 176, pose: 'run', time: i / 14 });
      // Transfer the finished etching directly into the atlas.
      ctx.putImageData(outline(one, tones), (i % 7) * wide, i < 7 ? 256 : 0);
    }
    one.c.width = one.c.height = 1;
    return this.canvas(c);
  }
  // the ride as a table, and room for the walls. A wall that is not cut yet is a smooth one
  groove(table, rows) {
    const { m } = this,
      { gl } = m,
      t = m.tex(table.wide, table.tall, gl.RGBA16F);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, table.wide, table.tall, gl.RGBA, gl.FLOAT, table.data);
    const n = LONG * FINE,
      wave = m.tex(n, rows * LEVELS, gl.RGBA16F);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    // WebGL clears the storage to zero until a track is ready.
    return { stretch: t, wave };
  }
  wall(wave, row, all) {
    const { gl } = this.m;
    gl.bindTexture(gl.TEXTURE_2D, wave);
    all.forEach((d, l) =>
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row * LEVELS + l, LONG * FINE, 1, gl.RGBA, gl.FLOAT, d),
    );
  }
}
export function paper(w, h) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }),
    ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.strokeStyle = ctx.fillStyle = '#fff';
  ctx.lineCap = ctx.lineJoin = 'round';
  return { c, ctx };
}
// only the edges between one tone and the next, as lines
function outline({ c, ctx }, tone) {
  const { width: w, height: h } = c,
    from = ctx.getImageData(0, 0, w, h).data,
    out = ctx.createImageData(w, h),
    rgb = out.data;
  for (let i = 0; i < tone.length; ++i) {
    const a = i * 4;
    tone[i] = (from[a] + from[a + 1] + from[a + 2]) * (from[a + 3] / 765);
  }
  // Same six neighbours everywhere. Reuse the indices and tones in
  // all fourteen drawings instead of making little arrays per pixel.
  const ix = new Uint32Array(6);
  for (let y = 0; y < h; ++y) {
    const row = y * w,
      up = w * Math.max(0, y - 2),
      down = w * Math.min(h - 1, y + 2),
      next = w * Math.min(h - 1, y + 1);
    for (let x = 0; x < w; ++x) {
      const i = row + x,
        k = i * 4;
      ix[0] = row + Math.min(w - 1, x + 2);
      ix[1] = down + x;
      ix[2] = row + Math.max(0, x - 2);
      ix[3] = up + x;
      ix[4] = next + Math.min(w - 1, x + 1);
      ix[5] = next + Math.max(0, x - 1);
      let most = 0;
      for (let j = 0; j < 6; ++j) {
        const b = ix[j];
        most = Math.max(most, Math.abs(from[b * 4 + 3] - from[k + 3]), Math.abs(tone[i] - tone[b]) * 0.9);
      }
      rgb[k] = rgb[k + 1] = rgb[k + 2] = most * 1.6;
      rgb[k + 3] = 255;
    }
  }
  return out;
}
