/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the eye gets to see: every lamp a tall soft dot of whole pixels, the red haze round what is bright, and the rim of the visor, so close that it is out of focus. The rim has no light of its own: it only catches some of the picture's.
import { linked } from './linking.js';
import { LINES } from './tube.js';
import { lowPower } from './surface.js';

const FADE = 0.09; // seconds the eye holds on to a lamp: it takes the shimmer out of everything that moves
export const RED = [255, 55, 39]; // the one colour, at its brightest
export const LIGHT = [0, 0.24, 0.48, 0.76, 1]; // and how much of it each level is

const VERTEX = `#version 300 es
void main(){ vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(p, 0., 1.); }`;
const FRAGMENT = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D lamps; uniform vec2 full, corner, dot_, count; uniform vec3 red; uniform float halves; // corner: where the picture begins; dot_: pixels to a lamp; halves: 1, or 2 pictures side by side
out vec4 o;
/** Light at a place of the picture that has been smeared: 0 sharp, 5 very soft. */
float soft(vec2 uv, float much){ return textureLod(lamps, clamp(uv, .002, .998), much).r; }
float sq(float x){ return x*x; }
void main(){
  vec2 px = vec2(gl_FragCoord.x, full.y - gl_FragCoord.y), at = px - corner, uv = at / (dot_ * count);
  vec2 cell = floor(at / dot_), in_ = (floor(at) - cell * dot_ + .5) / dot_ * 2. - 1.; // -1 to 1 inside one lamp
  float inside = step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.);
  float lamp = inside > 0. ? texelFetch(lamps, ivec2(cell), 0).r : 0.;
  // a tall dot: round at its ends, a dark gap to the next line
  float shape = (1. - .42 * smoothstep(.45, 1.05, abs(in_.x))) * (1. - .8 * smoothstep(.52, 1.02, abs(in_.y)));
  float haze = soft(uv, 2.) * .05 + soft(uv, 3.6) * .05 + soft(uv, 5.2) * .045;
  float light = lamp * shape * 1.04 + haze * (1. - lamp * .5);
  // the rim: an oblong hole with round corners and a place for the nose, which is between the pictures when there are two
  vec2 h = vec2(full.x / halves, full.y), q = vec2(mod(px.x, h.x), px.y) - h * .5; float unit = min(h.x, h.y);
  vec2 room = min(h * .5 - unit * vec2(.012, .02), dot_ * count * vec2(.5 / halves, .5) + unit * vec2(.02, -.004)); // it closes over the ends of the column of lamps
  float round_ = unit * .2;
  vec2 d = abs(q) - room + round_; float out_ = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - round_;
  out_ += (2. - halves) * unit * .055 * exp(-sq(q.x / (unit * .13))) * smoothstep(-.1, .5, q.y / h.y);
  float blur = unit * .05, open_ = 1. - smoothstep(-blur, blur * .55, out_);
  float lip = exp(-sq((out_ - blur * .3) / (blur * .75))); // the rubber facing us
  vec2 away = normalize(q + 1e-4), from = uv - away * vec2(.10, .16);
  float caught = soft(from, 5.) + .7 * soft(from - away * .08, 6.);
  light = light * open_ + lip * (.012 + caught * .16);
  o = vec4(pow(clamp(light, 0., 1.), .92) * red, 1.);
}`;

/** How many columns there are in a window, and how many pixels each lamp has. Always whole pixels, or the lines would beat against the screen. */
export function measure(width, height, halves = 1) {
  const tall = Math.max(1, Math.floor(height / LINES));
  const wide = tall < 3 ? Math.max(1, tall) : Math.max(2, Math.round(tall * 0.56));
  const columns = Math.floor(width / halves / wide);
  return { tall, wide, columns, ratio: wide / tall };
}

export class Visor {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: lowPower ? 'low-power' : 'default',
    });
    if (this.gl) this.build();
    else this.flat = canvas.getContext('2d', { alpha: false });
  }

  build() {
    const { gl } = this;
    const compile = (type, text) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      return s;
    };
    const p = gl.createProgram();
    for (const shader of [compile(gl.VERTEX_SHADER, VERTEX), compile(gl.FRAGMENT_SHADER, FRAGMENT)]) {
      gl.attachShader(p, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(p);
    linked(gl, p, () => {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      gl.useProgram(p);
      gl.bindVertexArray(gl.createVertexArray());
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      for (const [k, v] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
      const at = {};
      for (const name of ['full', 'corner', 'dot_', 'count', 'halves', 'red'])
        at[name] = gl.getUniformLocation(p, name);
      this.at = (name) => at[name];
    });
  }

  /** size: the window in real pixels. m: from measure(). */
  resize([width, height], m, halves = 1) {
    this.m = m;
    const changed = this.columns !== m.columns * halves;
    this.columns = m.columns * halves;
    if (changed) {
      this.seen = new Float32Array(this.columns * LINES); // what the eye holds of every lamp
      this.bytes = new Uint8Array(this.columns * LINES);
    }
    const { gl, canvas } = this;
    const w = gl ? width : this.columns,
      h = gl ? height : LINES;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    if (!gl) {
      if (changed) this.picture = this.flat.createImageData(this.columns, LINES);
      return;
    }
    gl.viewport(0, 0, width, height);
    if (changed)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, this.columns, LINES, 0, gl.RED, gl.UNSIGNED_BYTE, null);
    const wide = this.columns * m.wide;
    gl.uniform2f(this.at('full'), width, height);
    gl.uniform2f(
      this.at('corner'),
      Math.floor((width - wide) / 2),
      Math.floor((height - LINES * m.tall) / 2),
    );
    gl.uniform2f(this.at('dot_'), m.wide, m.tall);
    gl.uniform2f(this.at('count'), this.columns, LINES);
    gl.uniform1f(this.at('halves'), halves);
    gl.uniform3f(this.at('red'), ...RED.map((v) => v / 255));
  }

  /** levels: 0 to 4 for every lamp. dt: seconds since the last picture, or Infinity for a still. glow: how much of its light the picture has. */
  show(levels, dt = Infinity, glow = 1) {
    const { seen, bytes, gl } = this;
    const k = 1 - Math.exp(-dt / FADE);
    const light = LIGHT.map((v) => v * glow);
    for (let i = 0; i < seen.length; i++) {
      seen[i] += (light[levels[i]] - seen[i]) * k;
      bytes[i] = seen[i] * 255;
    }
    if (!gl) return this.paint();
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, this.columns, LINES, gl.RED, gl.UNSIGNED_BYTE, bytes);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Without a graphics card: one pixel for a lamp, and the style sheet makes them large. */
  paint() {
    const { data } = this.picture;
    for (let i = 0, j = 0; i < this.bytes.length; i++, j += 4) {
      const level = this.bytes[i];
      data[j] = level;
      data[j + 1] = (level * RED[1]) / 255;
      data[j + 2] = (level * RED[2]) / 255;
      data[j + 3] = 255;
    }
    this.flat.putImageData(this.picture, 0, 0);
  }
}
