/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera stand. Painted planes lie one behind the other, cels and loose pieces lie on top, and all of it is photographed on film.
import { program, texture } from './paint/brush.js';

const PLANE = `#version 300 es
uniform vec4 box, cam, spin, part; out vec2 uv; // spin: turning point, cosine, sine. part: the bit of the picture that is used
void main(){ vec2 k = vec2(gl_VertexID % 2, gl_VertexID / 2); uv = mix(part.xy, part.zw, vec2(k.x, 1. - k.y));
  vec2 p = mix(box.xy, box.zw, k) - spin.xy; p = spin.xy + vec2(p.x * spin.z - p.y * spin.w, p.x * spin.w + p.y * spin.z);
  gl_Position = vec4((p - cam.xy) / cam.zw * 2., 0, 1); }`;
const PAINT = `#version 300 es
precision highp float; uniform sampler2D pic; uniform vec4 wash; uniform vec4 flat_; uniform float add; in vec2 uv; out vec4 o; // wash: the light of the hour, and how much of the plane is there
void main(){ vec4 c = texture(pic, uv); c.rgb = mix(c.rgb * wash.rgb, flat_.rgb * c.a, flat_.a); o = vec4(c.rgb, c.a * (1. - add)) * wash.a; }`;
const LAMP = `#version 300 es
precision highp float; uniform vec4 wash; in vec2 uv; out vec4 o;
void main(){ float d = length(uv * 2. - 1.); float a = pow(max(0., 1. - d), 2.4) * wash.a; o = vec4(wash.rgb * a, 0.); }`;
const ROPE = `#version 300 es
layout(location=0) in vec4 at; uniform vec4 cam; out vec2 uv; // x, y, along, across
void main(){ uv = at.zw; gl_Position = vec4((at.xy - cam.xy) / cam.zw * 2., 0, 1); }`;
const TWIST = `#version 300 es
precision highp float; uniform vec3 body, dark, line; uniform float fade; in vec2 uv; out vec4 o;
void main(){ float y = abs(uv.y), w = fwidth(uv.y) * 1.2; float t = fract(uv.x * 13. + uv.y * .55); float s = smoothstep(.5, .5 + fwidth(uv.x) * 13. + .08, abs(t - .5) * 2. - .2);
  vec3 c = mix(body, dark, s * .85); c = mix(c, dark, smoothstep(.1, .62, -uv.y) * .5); c = mix(c, line, smoothstep(.6 - w, .6 + w, y)); float a = (1. - smoothstep(1. - w, 1., y)) * fade; o = vec4(c * a, a); }`;
const FILM = `#version 300 es
precision highp float; uniform sampler2D pic, glow; uniform vec2 size, weave; uniform float frame, flash, tear; in vec2 uv; out vec4 o;
float h(vec2 p){ p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec2 p = vec2(uv.x, 1. - uv.y); p = (p - .5) * .994 + .5 + weave / size; p.y += tear * .03;
  vec3 c = texture(pic, p).rgb;
  vec3 g = vec3(0); for (int i = 0; i < 4; i++) g += max(vec3(0), textureLod(glow, p, 1. + float(i)).rgb - .46) * vec3(1.25, .72, .42); // light that creeps into the film round what is bright
  c += g * .16;
  c = mix(c, c * c * (3. - 2. * c), .22);
  c = c * vec3(.985, .972, .955) + vec3(.012, .013, .02);
  vec2 v = uv - .5; c *= 1. - dot(v, v) * .42;
  c = mix(c, vec3(1., .93, .8), flash);
  vec2 q = uv * size / 1.35 + vec2(frame * 37.1, frame * 71.7); float l = dot(c, vec3(.3, .6, .1));
  float gr = n(q) + n(q * .53 + 9.) - 1.; c += gr * (.014 + .022 * (1. - abs(l * 2. - .8)) + flash * .06);
  o = vec4(c, 1);
}`;
const NONE = [0, 0, 0, 0];
const DAY = [1, 1, 1, 1];
const WHOLE = [0, 0, 1, 1];
const STRAIGHT = [0, 0, 1, 0];
const SLIP = [0.035, -0.05]; // how far a cel's shadow falls to the side

export class Film {
  constructor(canvas) {
    const gl = (this.gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    }));
    this.canvas = canvas;
    this.plane = program(gl, PLANE, PAINT);
    this.lamp = program(gl, PLANE, LAMP);
    this.rope = program(gl, ROPE, TWIST);
    this.last = program(gl, PLANE, FILM);
    this.none = gl.createVertexArray();
    this.ribbon = new Float32Array(64 * 8);
    this.line = gl.createVertexArray();
    gl.bindVertexArray(this.line);
    gl.bindBuffer(gl.ARRAY_BUFFER, (this.points = gl.createBuffer()));
    gl.bufferData(gl.ARRAY_BUFFER, this.ribbon.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    this.frame = 0;
    this.flash = 0;
    this.tear = 0;
  }

  size(w, h) {
    const { gl } = this;
    this.canvas.width = this.w = w;
    this.canvas.height = this.h = h;
    const make = (old, W, H, levels, near) => {
      if (old) {
        gl.deleteTexture(old.tex);
        gl.deleteFramebuffer(old.fb);
      }
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, W, H);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, near);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fb, w: W, h: H };
    };
    const [W, H] = [Math.max(8, w >> 2), Math.max(8, h >> 2)];
    this.shot = make(this.shot, w, h, 1, gl.LINEAR);
    this.glow = make(this.glow, W, H, Math.floor(Math.log2(Math.max(W, H))) + 1, gl.LINEAR_MIPMAP_LINEAR);
  }

  /** A canvas that is drawn anew all the time, as a texture. Give the old one back to use it again. */
  cel(canvas, old) {
    const { gl } = this;
    if (!old || old.w !== canvas.width || old.h !== canvas.height) {
      if (old) gl.deleteTexture(old.tex);
      return { tex: texture(gl, canvas, { mips: false }), w: canvas.width, h: canvas.height };
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, old.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    return old;
  }

  start() {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shot.fb);
    gl.viewport(0, 0, this.w, this.h);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.activeTexture(gl.TEXTURE0);
    this.on = null;
    this.calls = 0;
    this.area = 0; // screens painted over: the overdraw of this frame
  }

  #use(p, vao) {
    if (this.on === p) return;
    this.on = p;
    this.gl.useProgram(p.p);
    this.gl.bindVertexArray(vao);
  }

  /** What the camera shows of a plane this deep: 1 is the ground they walk on, less is further off; at `home` everything lies as it was painted. */
  static view(cam, deep = 1, home = cam) {
    if (deep === 1) return cam;
    const k = (a, b) => b + (a - b) * deep;
    return {
      x: k(cam.x, home.x),
      y: k(cam.y, home.y),
      wide: k(cam.wide, home.wide),
      tall: k(cam.tall, home.tall),
    };
  }

  /** One picture. box in units; wash: the light on it; fade 0…1; turn round `about`; part of the picture; add for light. */
  lay(view, tex, box, { wash = DAY, fade = 1, turn = 0, about, part = WHOLE, add = 0, cel = false } = {}) {
    if (fade <= 0.003 || !tex) return;
    const hit = turn
      ? 1
      : (Math.min(box[2], view.x + view.wide / 2) - Math.max(box[0], view.x - view.wide / 2)) / view.wide;
    const high = turn
      ? 0.05
      : (Math.min(box[3], view.y + view.tall / 2) - Math.max(box[1], view.y - view.tall / 2)) / view.tall;
    if (hit <= 0 || high <= 0) return;
    const { gl, plane: f } = this;
    this.#use(f, this.none);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform4f(f.u('cam'), view.x, view.y, view.wide, view.tall);
    gl.uniform4f(f.u('part'), ...part);
    gl.uniform1f(f.u('add'), add);
    const spin = turn
      ? [...(about ?? [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2]), Math.cos(turn), Math.sin(turn)]
      : STRAIGHT;
    if (cel) {
      gl.uniform4f(f.u('box'), box[0] + SLIP[0], box[1] + SLIP[1], box[2] + SLIP[0], box[3] + SLIP[1]);
      gl.uniform4f(f.u('spin'), ...spin);
      gl.uniform4f(f.u('flat_'), 0.05, 0.06, 0.12, 1);
      gl.uniform4f(f.u('wash'), 1, 1, 1, 0.34 * fade);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      this.calls++;
    }
    gl.uniform4f(f.u('box'), ...box);
    gl.uniform4f(f.u('spin'), ...spin);
    gl.uniform4f(f.u('flat_'), ...NONE);
    gl.uniform4f(f.u('wash'), wash[0], wash[1], wash[2], fade);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    this.calls++;
    this.area += hit * high * (cel ? 2 : 1);
  }

  /** Light round a lamp. */
  light(view, x, y, r, [cr, cg, cb, a]) {
    if (a <= 0.004 || Math.abs(x - view.x) > view.wide / 2 + r || Math.abs(y - view.y) > view.tall / 2 + r)
      return;
    const { gl, lamp: f } = this;
    this.#use(f, this.none);
    gl.uniform4f(f.u('cam'), view.x, view.y, view.wide, view.tall);
    gl.uniform4f(f.u('box'), x - r, y - r, x + r, y + r);
    gl.uniform4f(f.u('spin'), ...STRAIGHT);
    gl.uniform4f(f.u('part'), ...WHOLE);
    gl.uniform4f(f.u('wash'), cr, cg, cb, a);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    this.calls++;
    this.area += (4 * r * r) / (view.wide * view.tall);
  }

  /** A twisted line through points, `w` units thick. */
  cord(
    view,
    pts,
    w,
    { body = [0.86, 0.72, 0.47], dark = [0.54, 0.37, 0.22], line = [0.165, 0.11, 0.133], fade = 1 } = {},
  ) {
    const n = pts.length;
    if (n < 2) return;
    const { gl, rope: f } = this;
    if (this.ribbon.length < n * 8) {
      this.ribbon = new Float32Array(n * 16);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.points);
      gl.bufferData(gl.ARRAY_BUFFER, this.ribbon.byteLength, gl.DYNAMIC_DRAW);
    }
    const data = this.ribbon;
    let run = 0;
    for (let i = 0; i < n; i++) {
      const [x, y] = pts[i];
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(n - 1, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [nx, ny] = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w];
      if (i) run += Math.hypot(x - a[0], y - a[1]);
      data.set([x + nx, y + ny, run, 1, x - nx, y - ny, run, -1], i * 8);
    }
    this.#use(f, this.line);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.points);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 8);
    gl.uniform4f(f.u('cam'), view.x, view.y, view.wide, view.tall);
    gl.uniform3f(f.u('body'), ...body);
    gl.uniform3f(f.u('dark'), ...dark);
    gl.uniform3f(f.u('line'), ...line);
    gl.uniform1f(f.u('fade'), fade);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, n * 2);
    this.calls++;
  }

  /** Photograph the table: the light creeps, the grain moves, the film never sits quite still in the gate. */
  shoot() {
    const { gl, last: f, frame: k } = this;
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.shot.fb);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.glow.fb);
    gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.glow.w, this.glow.h, gl.COLOR_BUFFER_BIT, gl.LINEAR);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.glow.tex);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.shot.tex);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.BLEND);
    this.#use(f, this.none);
    gl.uniform4f(f.u('box'), -0.5, -0.5, 0.5, 0.5);
    gl.uniform4f(f.u('cam'), 0, 0, 1, 1);
    gl.uniform4f(f.u('spin'), ...STRAIGHT);
    gl.uniform4f(f.u('part'), ...WHOLE);
    gl.uniform1i(f.u('pic'), 0);
    gl.uniform1i(f.u('glow'), 1);
    gl.uniform2f(f.u('size'), this.w, this.h);
    gl.uniform2f(
      f.u('weave'),
      Math.sin(k * 0.9) * 0.5 + Math.sin(k * 0.37) * 0.5,
      Math.sin(k * 0.71 + 2) * 0.6,
    );
    gl.uniform1f(f.u('frame'), k % 97);
    gl.uniform1f(f.u('flash'), this.flash);
    gl.uniform1f(f.u('tear'), this.tear);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    this.on = null;
  }
}
