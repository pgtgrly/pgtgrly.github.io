/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The glass everything is shown on. Every age hands over a finished picture of the whole window; the stage lays them on top of or beside each other.
//
//   stage.show(picture, cut)     cut: {} the whole window | { ring: [x, y, r] } only inside a circle | { from, to } an upright strip
//                                | { from, to, box: { y, h } } a strip of a picture that is only as high as h, and stands at y
//   A picture is { tex, x, y, w, h, tube }: a texture, the part of the window it covers, and the kind of glass it is seen through:
//     'mono' a black and white tube, 'beam' a tube drawn on by a beam, 'tube' a colour tube, 'dots' plain square dots, 'soft' stretched and blurred, 'clear'
const QUAD = `#version 300 es
in vec2 a; out vec2 uv; void main(){ uv = a; gl_Position = vec4(a * 2. - 1., 0., 1.); }`;

const SHOW = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D tex; uniform vec2 win, dots, shift; uniform vec4 rect; uniform vec3 ring; uniform vec4 rim; uniform float t, dpr, flip;
// square dots with edges as sharp as this screen can draw them, whatever size they are
vec2 crisp(vec2 p){ vec2 q = p * dots, c = floor(q) + .5, d = q - c, w = max(fwidth(q), 1e-4); return (c + clamp(d / w, -.5, .5) * step(w, vec2(1.)) + (d) * (1. - step(w, vec2(1.)))) / dots; }
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 pic(vec2 p){
#if KIND == 0 // black and white: big dots that glow into each other, and lines
  vec2 s = 1. / dots; vec2 q = p * dots; vec2 c = floor(q) + .5, d = q - c;
  float v = 0.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 e = vec2(i, j); float g = texture(tex, (c + e) * s).r; vec2 k = abs(d - e); k = max(k - .36, 0.); v += g * exp(-dot(k, k) * vec2(34.).x); }
  float line = .80 + .20 * cos((p.y * rect.w) * 6.2832 / 4.);
  float halo = textureLod(tex, p, 2.).r * .20 + textureLod(tex, p, 3.5).r * .22 + textureLod(tex, p, 5.).r * .20;
  float hum = .012 + .010 * sin(p.y * 5. - t * 1.7) + (hash(gl_FragCoord.xy + fract(t) * 91.) - .5) * .03;
  float w = min(v, 1.15) * line; return vec3(.93, .97, 1.) * w + vec3(.42, .60, 1.) * halo + vec3(.55, .7, 1.) * max(hum, 0.);
#elif KIND == 1 // lines drawn by a beam
  vec3 c = texture(tex, p).rgb; vec3 g = textureLod(tex, p, 2.).rgb * .55 + textureLod(tex, p, 4.).rgb * .75 + textureLod(tex, p, 6.).rgb * .8;
  float v = c.r, h = g.r; return vec3(.75, .95, 1.) * v + vec3(.16, .62, .95) * (c.g + h * 1.05) + vec3(.008, .016, .022);
#elif KIND == 2 // a colour tube
  vec3 c = texture(tex, crisp(p)).rgb; c *= c; vec3 l = textureLod(tex, p, 0.).rgb; c = mix(c, l * l, .25); vec3 g = textureLod(tex, p, 3.).rgb; g *= g;
  float y = fract(p.y * dots.y) - .5; float lum = max(c.r, max(c.g, c.b)); float line = 1. - (.42 - .22 * lum) * smoothstep(.12, .5, abs(y));
  c = c * line * 1.10 + g * .13; return sqrt(c);
#elif KIND == 3 // dots, and nothing to soften them
  vec3 c = texture(tex, crisp(p)).rgb; float y = fract(p.y * dots.y) - .5; return c * (1. - .09 * smoothstep(.2, .5, abs(y)));
#elif KIND == 4 // stretched to fit, and blurred by it
  return texture(tex, p).rgb;
#else
  return texture(tex, p).rgb;
#endif
}
void main(){
  vec2 px = vec2(uv.x, 1. - uv.y) * win; vec2 q = px + shift; float a = 1.; vec3 edge = vec3(0.);
  if (ring.z >= 0.) { // the new picture arrives in thick squares, and every step behind the edge it has twice as many of them
    vec2 c = (floor((px - ring.xy) / 16.) + .5) * 16.; float d = length(c) - ring.z; if (d > 40.) discard;
    float cell = d > -30. ? 16. : d > -74. ? 8. : d > -130. ? 4. : 0.; if (cell > 0.) q = (floor((px - ring.xy) / cell) + .5) * cell + ring.xy + shift;
    float hot = d > 0. ? exp(-d * .09) * .55 : exp(d * .10) * 1.1 + exp(d * .022) * .22; edge = rim.rgb * hot * rim.a; a = d > 0. ? hot * rim.a : 1.; if (d > 0.) { o = vec4(rim.rgb, a); return; } }
  vec2 p = (q - rect.xy) / rect.zw;
  if (flip > .5) p.y = 1. - p.y;
  vec3 c = pic(clamp(p, 0., 1.));
#if KIND < 3
  vec2 e = uv * (1. - uv); c *= mix(.55, 1., smoothstep(0., .055, e.x * e.y * 4.)); // a tube is darker in its corners
#endif
  o = vec4(c + edge, a);
}`;
const KINDS = ['mono', 'beam', 'tube', 'dots', 'soft', 'clear'];

export class Stage {
  constructor(canvas) {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('no WebGL 2');
    this.canvas = canvas;
    this.gl = gl;
    this.deep = !!(
      gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')
    );
    gl.getExtension('OES_texture_float_linear');
    this.beside = gl.getExtension('KHR_parallel_shader_compile'); // programs can be built while the page goes on
    this.programs = [];
    this.known = new Map();
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    this.quad = gl.createVertexArray();
    gl.bindVertexArray(this.quad);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    this.shows = {};
    this.dpr = 1;
  }

  size(W, H, dpr) {
    Object.assign(this, { W, H, dpr });
    const w = Math.round(W * dpr),
      h = Math.round(H * dpr);
    if (this.canvas.width !== w) this.canvas.width = w;
    if (this.canvas.height !== h) this.canvas.height = h;
  }

  // Time the two most demanding machines offscreen. Never wait on the main
  // thread for the GPU. Allow the browser to handle taps and scrolling in between.
  async time(draw) {
    const { gl } = this;
    const sample = async () => {
      const began = performance.now();
      draw();
      const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!fence) return Infinity;
      gl.flush();
      try {
        let pause = 0;
        for (;;) {
          await new Promise((done) => setTimeout(done, pause));
          const status = gl.clientWaitSync(fence, 0, 0);
          const elapsed = performance.now() - began;
          if (status === gl.WAIT_FAILED || elapsed > 600) return Infinity;
          if (status !== gl.TIMEOUT_EXPIRED) return elapsed;
          pause = Math.min(12, 1 + pause * 2);
        }
      } finally {
        gl.deleteSync(fence);
      }
    };
    if (!Number.isFinite(await sample())) return Infinity; // allow time for shader setup
    const first = await sample();
    return first > 130 ? first : Math.min(first, await sample());
  }

  /* a program, with its uniforms by name: use(p, { name: value }) sets them. The same text gives the same program */
  program(vertex, fragment, attributes = ['a']) {
    const { gl } = this;
    const key = vertex + fragment;
    if (this.known.has(key)) return this.known.get(key);
    const p = gl.createProgram();
    for (const [type, text] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
      gl.deleteShader(s); // retained by the program until linking and diagnostics finish
    }
    attributes.forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    const prog = { p, at: null };
    this.programs.push(prog);
    this.known.set(key, prog);
    return prog;
  }
  // is it built yet? Asking a browser that cannot say so would make it stop and wait
  built(prog) {
    return (
      !!prog.at || !this.beside || this.gl.getProgramParameter(prog.p, this.beside.COMPLETION_STATUS_KHR)
    );
  }
  check(prog) {
    const { gl } = this;
    if (!gl.getProgramParameter(prog.p, gl.LINK_STATUS)) {
      const logs = gl.getAttachedShaders(prog.p).map((s) => gl.getShaderInfoLog(s));
      throw new Error(`shader: ${logs.join('\n')} ${gl.getProgramInfoLog(prog.p)}`);
    }
    for (const s of gl.getAttachedShaders(prog.p)) gl.detachShader(prog.p, s);
    prog.at = {};
    const n = gl.getProgramParameter(prog.p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const u = gl.getActiveUniform(prog.p, i);
      const name = u.name.replace('[0]', '');
      prog.at[name] = { at: gl.getUniformLocation(prog.p, u.name), type: u.type, size: u.size };
    }
  }
  use(prog, values) {
    const { gl } = this;
    if (!prog.at) this.check(prog);
    gl.useProgram(prog.p);
    let unit = 0;
    for (const [name, v] of Object.entries(values)) {
      const u = prog.at[name];
      if (!u) continue;
      switch (u.type) {
        case gl.SAMPLER_2D:
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, v);
          gl.uniform1i(u.at, unit++);
          break;
        case gl.FLOAT:
          u.size > 1 ? gl.uniform1fv(u.at, v) : gl.uniform1f(u.at, v);
          break;
        case gl.INT:
          u.size > 1 ? gl.uniform1iv(u.at, v) : gl.uniform1i(u.at, v);
          break;
        case gl.FLOAT_VEC2:
          gl.uniform2fv(u.at, v);
          break;
        case gl.FLOAT_VEC3:
          gl.uniform3fv(u.at, v);
          break;
        case gl.FLOAT_VEC4:
          gl.uniform4fv(u.at, v);
          break;
        case gl.FLOAT_MAT4:
          gl.uniformMatrix4fv(u.at, false, v);
          break;
        default:
          throw new Error(`uniform ${name}: a type nobody has needed yet`);
      }
    }
  }
  // run a program over a whole target
  fill(prog, values, target = null) {
    this.into(target);
    this.lay(prog, values);
  }
  lay(prog, values) {
    this.use(prog, values);
    const { gl } = this;
    gl.bindVertexArray(this.quad);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindVertexArray(null);
  }
  into(target) {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.fb ?? null);
    gl.viewport(0, 0, target?.w ?? this.canvas.width, target?.h ?? this.canvas.height);
  }

  texture(w, h, { data = null, deep = false, one = false, smooth = true, mips = false, wrap = false } = {}) {
    const { gl } = this;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    const [inside, format, type] = one
      ? [gl.R8, gl.RED, gl.UNSIGNED_BYTE]
      : deep && this.deep
        ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT]
        : [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE];
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, inside, w, h, 0, format, type, data);
    const near = smooth ? gl.LINEAR : gl.NEAREST;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : near);
    for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, s, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D); // without its smaller copies a texture like this reads as black
    return tex;
  }
  // new dots for a texture that a small machine has painted
  upload(tex, w, h, data, { one = false, mips = false } = {}) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, one ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, data);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  }
  target(w, h, { depth = false, ...how } = {}) {
    const { gl } = this;
    const t = { w, h, tex: this.texture(w, h, how), fb: gl.createFramebuffer(), depth: null };
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
    if (depth) {
      t.depth = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t.depth);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.DEPTH_COMPONENT24,
        w,
        h,
        0,
        gl.DEPTH_COMPONENT,
        gl.UNSIGNED_INT,
        null,
      );
      for (const [k, v] of [
        [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
        [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t.depth, 0);
    }
    return t;
  }
  mips(tex) {
    const { gl } = this;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  // let go of targets and textures that no longer fit the window
  drop(...things) {
    const { gl } = this;
    for (const t of things) {
      if (!t) continue;
      if (t.fb) {
        gl.deleteFramebuffer(t.fb);
        gl.deleteTexture(t.tex);
        if (t.depth) gl.deleteTexture(t.depth);
      } else gl.deleteTexture(t);
    }
  }

  // only this part of whatever is being drawn into is touched: an upright strip of the window
  strip(cut, w, h, W = this.W) {
    const { gl } = this;
    if (cut?.to === undefined) return gl.disable(gl.SCISSOR_TEST);
    const from = Math.max(0, Math.floor((cut.from / W) * w));
    const to = Math.min(w, Math.ceil((cut.to / W) * w));
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(from, 0, Math.max(0, to - from), h);
  }

  show(pic, { ring = null, rim = [0.6, 0.8, 1, 1], shift = [0, 0], from, to, box = null } = {}, t = 0) {
    const { gl } = this;
    const kind = KINDS.indexOf(pic.tube);
    const prog = (this.shows[kind] ??= this.program(
      QUAD,
      SHOW.replace('precision highp float;', `precision highp float;\n#define KIND ${kind}`),
    ));
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    if (ring) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    } else gl.disable(gl.BLEND);
    this.into(null);
    const { width, height } = this.canvas;
    const [y, h] = box ? [box.y, box.h] : [0, this.H];
    const [low, tall] = [Math.round(height - (y + h) * this.dpr), Math.round(h * this.dpr)];
    gl.viewport(0, low, width, tall);
    if (to !== undefined) {
      const [a, b] = [from, to].map((x) => Math.round((x / this.W) * width));
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(a, low, Math.max(0, b - a), tall);
    } else gl.disable(gl.SCISSOR_TEST);
    this.lay(prog, {
      tex: pic.tex,
      win: [this.W, h],
      dots: [pic.cols ?? 1, pic.rows ?? 1],
      rect: [pic.x ?? 0, pic.y ?? 0, pic.w ?? this.W, pic.h ?? h],
      ring: ring ?? [0, 0, -1],
      rim,
      shift,
      t: t % 1000,
      dpr: this.dpr,
      flip: pic.flip ? 1 : 0,
    });
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.BLEND);
  }
}
export { QUAD };
