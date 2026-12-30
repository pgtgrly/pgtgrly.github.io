/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is played. A small picture that everything in the hall is lit by: the scenery behind the cloth as somebody in the last row
// sees it, dyed in one colour as silent films were, and on top of it the name as light, scratches, and the marks of burns.
// It has 16 pictures a second, like the films it is about.
import { HEAD } from '../stage/card.js';
import { NOISE } from './glsl.js';
import { window_ } from './eye.js';
import { font } from '../faces.js';
import { nameRows } from '../words.js';
import { smooth } from './sums.js';

const OVER = `${HEAD}
uniform sampler2D name;
uniform vec4 box; // of the name: middle and half its size, in parts of the picture
uniform vec4 show; // how bright the name is, how far out of focus, how much light lies over all, and the time
uniform vec4 lamp; // the light of the engine: where, how big, how bright
uniform vec3 ink; // the colour of the name's light
uniform vec4 burn[5]; // where the film stuck: place, how big, how hot. Cold ones are only brown
uniform vec2 size;
uniform vec4 fill_; // a plain light for places that have no film
${NOISE}
float lettersAt(vec2 q, float lod) {
  vec2 k = step(abs(q - 0.5), vec2(0.5));
  return textureLod(name, q, lod).r * k.x * k.y;
}
void main() {
  float t = show.w;
  vec2 p = v;
  // it never lies quite still in its gate
  vec2 weave = vec2(hash1(vec2(floor(t * 8.0), 1.0)) - 0.5, hash1(vec2(floor(t * 8.0), 7.0)) - 0.5) * 0.0016;
  vec2 q = (p + weave - box.xy) / box.zw * 0.5 + 0.5;
  float lod = show.y * 6.0;
  float a = lettersAt(q, lod);
  if (lod > 0.5) {
    vec2 d = exp2(lod) / vec2(1024.0, 512.0) * 0.6;
    a = (a + lettersAt(q + vec2(d.x, d.y), lod) + lettersAt(q + vec2(-d.x, d.y), lod) + lettersAt(q + vec2(d.x, -d.y), lod) + lettersAt(q - d, lod)) / 5.0;
  }
  float halo = textureLod(name, clamp(q, 0.0, 1.0), 4.0).r * 0.5 + textureLod(name, clamp(q, 0.0, 1.0), 5.5).r * 0.6;
  vec2 far1 = max(abs(q - 0.5) - 0.5, 0.0);
  halo *= max(0.0, 1.0 - length(far1) * 3.0);
  vec3 add = ink * (a * 1.25 + halo * 0.2) * show.x;
  // round the letters the film is darker, so that a cloud behind them never eats a leg
  float hide = (a * 0.94 + (1.0 - a) * min(halo, 1.0) * 0.62) * show.x;
  // the engine's lamp, with a star round it
  vec2 e = (p - lamp.xy) * vec2(size.x / size.y, 1.0);
  float r = length(e) / max(lamp.z, 1e-4);
  float star = pow(max(0.0, 1.0 - abs(e.x) / (lamp.z * 5.0)), 3.0) * exp(-abs(e.y) / lamp.z * 5.0) + pow(max(0.0, 1.0 - abs(e.y) / (lamp.z * 5.0)), 3.0) * exp(-abs(e.x) / lamp.z * 5.0);
  add += vec3(1.0, 0.86, 0.6) * lamp.w * (exp(-r * r * 1.6) * 1.5 + 0.34 / (1.0 + r * r * 0.7) + star * 0.5);
  add += show.z * vec3(1.0, 0.9, 0.72);
  // grain, a hair, a scratch that wanders
  float g = hash1(floor(p * size * 0.75) + floor(t * 16.0) * 17.0);
  float dark = (g - 0.5) * 0.09;
  float sx = 0.72 + 0.05 * sin(floor(t * 16.0) * 0.21);
  float scratch = smoothstep(0.0022, 0.0, abs(p.x - sx - 0.002 * sin(p.y * 9.0 + t))) * step(0.55, hash1(vec2(floor(t * 2.0), 3.0)));
  add += scratch * 0.05;
  vec2 c = v - 0.5;
  dark += dot(c, c) * dot(c, c) * 1.9;
  // where it burns
  for (int i = 0; i < 5; i++) {
    vec4 b = burn[i];
    if (b.z <= 0.0) continue;
    vec2 d = (p - b.xy) * vec2(size.x / size.y, 1.0);
    float n = mist(d * 26.0 + b.xy * 90.0) * 0.5 + mist(d * 60.0) * 0.22;
    float k = length(d) / b.z - n * 0.62 + 0.2;
    float in1 = smoothstep(0.72, 0.6, k), rim = smoothstep(1.3, 0.72, k) * (1.0 - in1);
    vec3 hot = vec3(1.0, 0.87, 0.62) * 0.92;
    add = mix(add, hot * b.w, in1 * step(0.02, b.w));
    add += vec3(1.0, 0.36, 0.06) * smoothstep(0.16, 0.0, abs(k - 0.72)) * b.w * 1.1;
    hide = max(hide, max(in1, rim * 0.94));
    add *= 1.0 - rim * 0.9 * (1.0 - smoothstep(0.16, 0.0, abs(k - 0.72)));
  }
  o = vec4(mix(add, fill_.rgb, fill_.a), clamp(max(hide, fill_.a) + max(0.0, dark), 0.0, 1.0));
}`;

// the name as a picture, both rows as wide as each other
export function* lettering(kit) {
  const { gl } = kit,
    c = Object.assign(document.createElement('canvas'), { width: 1024, height: 512 }).getContext('2d');
  c.fillStyle = '#000';
  c.fillRect(0, 0, 1024, 512);
  c.fillStyle = '#fff';
  c.textBaseline = 'alphabetic';
  c.textAlign = 'left';
  const rows = nameRows.filter(Boolean),
    W = 984;
  const made = rows.map((text) => {
    c.font = font(200);
    const m = c.measureText(text),
      w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
      size = (200 * W) / w;
    return {
      text,
      size,
      high: (m.actualBoundingBoxAscent * size) / 200,
      left: (m.actualBoundingBoxLeft * size) / 200,
    };
  });
  const gap = 30,
    total = made.reduce((n, q) => n + q.high, 0) + gap * (rows.length - 1),
    k = Math.min(1, 492 / total);
  let y = (512 - total * k) / 2;
  for (const q of made) {
    y += q.high * k;
    c.font = font(q.size * k);
    c.fillText(q.text, 512 - (W * k) / 2 + q.left * k, y);
    y += gap * k;
  }
  yield;
  const t = kit.texture();
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c.canvas);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.generateMipmap(gl.TEXTURE_2D);
  // how high the two rows are together, in parts of their width
  c.canvas.width = 1;
  return {
    t,
    high: Math.min(512, total * k) / (W * k) || 0.5,
    across: (W * k) / 1024,
    tall: (total * k) / 512,
  };
}

export function film(kit, r, wide) {
  const { gl } = kit,
    over = kit.program(OVER),
    high = Math.round((wide * (r.top - r.low)) / (2 * r.a));
  const t = kit.texture(),
    f = gl.createFramebuffer(),
    d = gl.createRenderbuffer();
  gl.bindTexture(gl.TEXTURE_2D, t);
  const levels = Math.floor(Math.log2(Math.max(wide, high))) + 1;
  gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, wide, high);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  gl.bindRenderbuffer(gl.RENDERBUFFER, d);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, wide, high);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  // a plain warm light, for what the scenery itself is lit by
  const soft = kit.texture();
  gl.bindTexture(gl.TEXTURE_2D, soft);
  const dots = new Uint8Array(64 * 64 * 4);
  for (let i = 0; i < 4096; i++) {
    const e = smooth(1.35 - Math.hypot((i % 64) - 31.5, (i >> 6) - 31.5) / 34) * 255;
    dots.set([e, e, e, 255], i * 4);
  }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 64, 64, 0, gl.RGBA, gl.UNSIGNED_BYTE, dots);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);

  return {
    t,
    soft,
    w: wide,
    h: high,
    fuzz: Math.log2(Math.max(wide, high) / 64),
    // `scene(rows)` draws what stands behind the cloth. Leave it out where there is none
    play({ eye, scene, ...values }) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.viewport(0, 0, wide, high);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // look.js leaves both the other way round, and then the back of the moon hangs in front of it
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      if (scene) scene(window_(eye, [-r.a, r.low, r.a, r.top]));
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      kit.use(over, { size: [wide, high], fill_: [0, 0, 0, 0], ...values });
      kit.fill();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    },
    putAway() {
      gl.deleteFramebuffer(f);
      gl.deleteRenderbuffer(d);
      kit.drop({ t });
      kit.drop({ t: soft });
    },
  };
}
