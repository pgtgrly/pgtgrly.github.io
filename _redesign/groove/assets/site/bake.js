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
    for (let i = 0; i < 14; i++) {
      const one = paper(wide, 256);
      figure(one.ctx, 'fetch', { x: 128, y: 236, height: 176, pose: 'run', time: i / 14 });
      ctx.drawImage(outline(one.c), (i % 7) * wide, i < 7 ? 256 : 0);
    }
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
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      n,
      rows * LEVELS,
      gl.RGBA,
      gl.FLOAT,
      new Float32Array(n * rows * LEVELS * 4),
    );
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
function outline(c) {
  const { width: w, height: h } = c,
    from = c.getContext('2d').getImageData(0, 0, w, h).data,
    to = paper(w, h),
    out = to.ctx.createImageData(w, h),
    tone = (x, y) => {
      const k = (clampTo(y, h) * w + clampTo(x, w)) * 4;
      return [from[k + 3], (from[k] + from[k + 1] + from[k + 2]) * (from[k + 3] / 765)];
    };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [a, b] = tone(x, y);
      let most = 0;
      for (const [i, j] of [
        [2, 0],
        [0, 2],
        [-2, 0],
        [0, -2],
        [1, 1],
        [-1, 1],
      ]) {
        const [p, q] = tone(x + i, y + j);
        most = Math.max(most, Math.abs(p - a), Math.abs(q - b) * 0.9);
      }
      const k = (y * w + x) * 4;
      out.data[k] = out.data[k + 1] = out.data[k + 2] = Math.min(255, most * 1.6);
      out.data[k + 3] = 255;
    }
  to.ctx.putImageData(out, 0, 0);
  return to.c;
}
const clampTo = (v, n) => Math.max(0, Math.min(n - 1, v));
