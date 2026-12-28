/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { linked, prepared } from './linking.js';

// Shadows done the way they really happen. A lamp hangs behind a cloth, thin things hang in between, and every
// point of cloth looks back at the flame through whatever is in the way. Far from the cloth means bigger and softer.
const HEAD = '#version 300 es\nprecision highp float;';
const QUAD_V =
  HEAD +
  `in vec2 c;uniform vec4 uR,uM;uniform vec2 uT,uPx;uniform vec4 uDz,uL;uniform float uPad;out vec2 vUv;out float vB;
void main(){vec2 q=mix(uR.xy-uPad,uR.xy+uR.zw+uPad,c);vec2 W=mat2(uM.xy,uM.zw)*q+uT;float d=clamp(uDz.x+uDz.y*q.x+uDz.z*q.y,.01,uL.z*.93);float w=(uL.z-d)/uL.z;gl_Position=vec4((uL.xy*w+W-uL.xy-vec2(0.,0.)*w)*uPx,0.,w);vUv=(q-uR.xy)/uR.zw;vB=uL.w*d/uL.z/uDz.w;}`;
const TAPS =
  'const vec2 K[16]=vec2[16](vec2(-.94,-.40),vec2(.95,-.77)*.8,vec2(-.09,-.93),vec2(.34,.29),vec2(-.92,.46),vec2(-.82,-.88)*.8,vec2(-.38,.28),vec2(.97,.10),vec2(.44,-.97)*.9,vec2(.54,-.47),vec2(-.26,-.42),vec2(.79,.62)*.95,vec2(-.24,.95),vec2(-.81,.91)*.8,vec2(.20,.79),vec2(.14,-.14));';
const QUAD_F =
  HEAD +
  `in vec2 vUv;in float vB;out vec4 o;uniform sampler2D uS;uniform vec4 uR;uniform vec2 uSz;uniform float uFade,uMode;uniform vec3 uTint;${TAPS}
void main(){vec2 r=vB*vec2(.8,1.5)/uR.zw;float tx=vB*uSz.y/uR.w;vec4 s=vec4(0.);if(tx<.9){s=texture(uS,vUv);s.rgb=pow(s.rgb,vec3(2.2));}else{float l=max(0.,log2(tx*.62));for(int i=0;i<16;i++){vec4 t=textureLod(uS,vUv+K[i]*r,l);s+=vec4(pow(t.rgb,vec3(2.2)),t.a);}s/=16.;vec2 e=max(r*.9,vec2(.004)),k=smoothstep(-e,e*.6,vUv)*smoothstep(-e,e*.6,1.-vUv);if(uMode<.5)s.rgb=mix(vec3(1.),s.rgb,k.x*k.y);}
if(uMode<.5)o=vec4(mix(vec3(1.),s.rgb*uTint,uFade),1.);else o=vec4(s.rgb*uTint*uFade,s.a*uFade);}`;
const FULL_V = HEAD + 'in vec2 c;out vec2 uv;void main(){uv=c;gl_Position=vec4(c*2.-1.,0.,1.);}';
const NOISE =
  'float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.5+n(p*2.1+7.)*.27+n(p*4.3+3.)*.15+n(p*8.9)*.08;}';
const CLOTH_F =
  HEAD +
  `in vec2 uv;out vec4 o;uniform sampler2D uS;uniform vec2 uHalf;uniform vec4 uL;uniform vec3 uFl;uniform float uTime,uPxu,uFlash,uFoot;${NOISE}
void main(){vec2 p=(uv*2.-1.)*uHalf;float a=uTime*.35;vec2 sw=vec2(sin(p.y*.9+a*2.1)+sin(p.y*2.3-a*1.3)*.4,sin(p.x*.7+a*1.7)+sin(p.x*1.9+p.y+a)*.4)*.012;vec2 P=p+sw;
// threads: two sets, each with its own thick and thin places
float g=max(1.,floor(uPxu/44.+.5));vec2 f=P*uPxu/(2.6*g);float sl=n(vec2(P.x*1.3,floor(f.y)*7.1)),sv=n(vec2(P.y*1.3,floor(f.x)*5.3));float wy=.5+.5*cos(f.y*6.283),wx=.5+.5*cos(f.x*6.283);float weave=1.-.075*wy*(.4+sl)-.075*wx*(.4+sv)-.07*smoothstep(.72,.9,sl)*wy-.06*smoothstep(.76,.9,sv)*wx;
float crease=fb(vec2(P.x*.5+fb(P*.35)*1.2,P.y*.16));float fold=1.+.22*(crease-.5)+.05*(fb(P*1.7)-.5);float seam=smoothstep(.035,.0,abs(P.y+1.72+.02*sin(P.x*3.)))*.16;
vec2 j=(vec2(h(floor(f)),h(floor(f)+9.))-.5)*.010;vec3 T=texture(uS,uv+(sw+j)/uHalf*.5).rgb;T=T*.94+textureLod(uS,uv,5.).rgb*.06;
vec2 d=P-uL.xy;float D=uL.z,r2=dot(d,d);float fall=1./pow(1.+r2/(D*D*.72),1.7);float I=(uFl.x*fall*1.85+.045)*(1.+uFlash*1.4);
vec3 warm=mix(vec3(1.,.27,.04),vec3(1.,.575,.165),clamp(fall*1.1,0.,1.));vec3 c=warm*I*weave*fold*(1.-seam)*T;
// the flame itself, soft through the cotton
vec2 q=(d-vec2(uFl.y,.10))/vec2(.17,.40+.05*uFl.z);q.x*=1.+.7*smoothstep(-.2,1.2,q.y);float fl=exp(-dot(q,q)*1.6);c+=vec3(1.,.72,.34)*fl*1.35*uFl.x*T*weave+vec3(1.,.5,.16)*exp(-r2*.55)*.42*uFl.x*mix(vec3(1.),T,.8);
c+=vec3(.05,.085,.17)*(1.-uFl.x)*smoothstep(.2,1.,1.-uFl.x)*weave*fold*mix(vec3(1.),T,.55)*.5;float edge=smoothstep(0.,1.1,uHalf.x-abs(p.x))*.5+.5;c*=edge;c*=mix(.55,1.,smoothstep(uFoot-.2,uFoot+1.5,p.y));o=vec4(c,1.);}`;
const POST_F =
  HEAD +
  `in vec2 uv;out vec4 o;uniform sampler2D uS;uniform vec2 uPix;uniform float uTime,uDark;${NOISE}
vec3 L(float l){vec2 e=exp2(l)*uPix*.5;return (textureLod(uS,uv+e,l).rgb+textureLod(uS,uv-e,l).rgb+textureLod(uS,uv+vec2(e.x,-e.y),l).rgb+textureLod(uS,uv+vec2(-e.x,e.y),l).rgb)*.25;}
void main(){vec3 c=texture(uS,uv).rgb;vec3 b=L(2.)*.3+L(3.5)*.3+L(5.)*.24+L(6.5)*.16;c=c*.88+b*vec3(.30,.22,.16);c*=1.-uDark;float mx=max(c.r,max(c.g,c.b));float over=max(mx-.75,0.);float to=mx<.75?mx:.75+over/(1.+over*1.25)*.62;c*=to/max(mx,1e-4);c=mix(c,vec3(1.,.80,.47)*to,clamp(over*.17,0.,.40)*smoothstep(.12,.5,c.g/max(c.r,1e-4)));float y=dot(c,vec3(.3,.59,.11));c=mix(vec3(y),c,1.05);c=max(c,0.);c+=vec3(.0035,.0016,.0022);
c=pow(c,vec3(1./2.2));c+=(h(gl_FragCoord.xy+fract(uTime)*97.)-.5)*.022;o=vec4(c,1.);}`;
const SPARK_V =
  HEAD +
  'in vec4 s;in vec4 k;uniform vec2 uPx;uniform float uPxu;out vec4 vK;void main(){gl_Position=vec4(s.xy*uPx,0.,1.);gl_PointSize=max(1.5,s.z*uPxu);vK=k;}';
const SPARK_F =
  HEAD +
  'in vec4 vK;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);o=vec4(vK.rgb*vK.a*exp(-r*3.2)*step(r,1.),0.);}';

export class Light {
  constructor(canvas, { keep = false } = {}) {
    const gl = (this.gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: keep,
    }));
    if (!gl) throw 'no WebGL 2';
    this.canvas = canvas;
    this.float = !!(
      gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')
    );
    this.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const sh = (t, s) => {
        const x = gl.createShader(t);
        gl.shaderSource(x, s);
        gl.compileShader(x);
        return x;
      },
      P = (v, f) => {
        const p = gl.createProgram(),
          a = sh(gl.VERTEX_SHADER, v),
          b = sh(gl.FRAGMENT_SHADER, f);
        gl.attachShader(p, a);
        gl.attachShader(p, b);
        ['c', 's', 'k'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
        gl.linkProgram(p);
        const u = { p };
        linked(gl, p, () => {
          if (!gl.getProgramParameter(p, gl.LINK_STATUS))
            throw gl.getShaderInfoLog(a) + gl.getShaderInfoLog(b) + gl.getProgramInfoLog(p);
          for (let i = 0, count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < count; i++) {
            const n = gl.getActiveUniform(p, i).name;
            u[n] = gl.getUniformLocation(p, n);
          }
          for (const shader of [a, b]) {
            gl.detachShader(p, shader);
            gl.deleteShader(shader);
          }
        });
        return u;
      };
    this.quad = P(QUAD_V, QUAD_F);
    this.cloth = P(FULL_V, CLOTH_F);
    this.post = P(FULL_V, POST_F);
    this.spark = P(SPARK_V, SPARK_F);
    this.ready = prepared(gl);
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.svao = gl.createVertexArray();
    gl.bindVertexArray(this.svao);
    this.sbuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.sbuf);
    this.sdata = new Float32Array(1600 * 8);
    gl.bufferData(gl.ARRAY_BUFFER, this.sdata, gl.DYNAMIC_DRAW);
    for (const i of [1, 2]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16);
    }
    this.A = this.target();
    this.B = this.target();
    this.half = [8, 5];
    this.lamp = [0, 0, 7, 0.2];
  }
  target() {
    const gl = this.gl;
    return { t: gl.createTexture(), f: gl.createFramebuffer() };
  }
  size(w, h, scale) {
    const gl = this.gl,
      c = this.canvas,
      W = Math.max(2, Math.round(w * scale)),
      H = Math.max(2, Math.round(h * scale));
    if (this.W === W && this.H === H && c.width === W && c.height === H) return;
    if (c.width !== W || c.height !== H) {
      c.width = W;
      c.height = H;
    }
    this.W = W;
    this.H = H;
    this.half = [(5 * W) / H, 5];
    this.pxu = H / 10;
    for (const T of [this.A, this.B]) {
      gl.bindTexture(gl.TEXTURE_2D, T.t);
      if (this.float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.HALF_FLOAT, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.t, 0);
    }
  }
  // a piece of leather: a canvas that becomes a texture. x,y,w,h say where it sits in its own units (y down)
  upload(part) {
    const gl = this.gl;
    part.tex ||= gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, part.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!part.front);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, part.cv);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    part.tw = part.cv.width;
    part.th = part.cv.height;
    if (!part.keep) {
      part.cv.width = part.cv.height = 0;
      part.cv = null;
    }
    return part;
  }
  drop(part) {
    if (part?.tex) {
      this.gl.deleteTexture(part.tex);
      part.tex = null;
    }
  }
  begin() {
    const gl = this.gl;
    gl.bindVertexArray(this.vao);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.A.f);
    gl.viewport(0, 0, this.W, this.H);
    gl.clearColor(1, 1, 1, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.DST_COLOR, gl.ZERO);
    this.on(0);
  }
  on(mode) {
    const gl = this.gl,
      u = this.quad;
    gl.useProgram(u.p);
    gl.uniform2f(u.uPx, 1 / this.half[0], 1 / this.half[1]);
    gl.uniform4f(u.uL, ...this.lamp);
    gl.uniform1i(u.uS, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1f(u.uMode, mode);
  }
  // m: [a, b, c, d, x, y] takes the piece's own units (y down) to the world (y up). dz: [depth, change per unit x, per unit y]
  draw(part, m, dz, fade = 1, tint, soft) {
    if (!part?.tex || fade < 0.004) return;
    const gl = this.gl,
      u = this.quad,
      k = Math.hypot(m[0], m[1]) || Math.hypot(m[2], m[3]) || 1,
      d =
        Math.max(dz[0], dz[0] + dz[1] * part.x, dz[0] + dz[1] * (part.x + part.w)) +
        Math.max(0, dz[2] * (part.y + part.h), dz[2] * part.y);
    if (dz[0] > this.lamp[2] * 0.94 && soft == null) return;
    gl.bindTexture(gl.TEXTURE_2D, part.tex);
    gl.uniform4f(u.uR, part.x, part.y, part.w, part.h);
    gl.uniform4f(u.uM, m[0], m[1], m[2], m[3]);
    gl.uniform2f(u.uT, m[4], m[5]);
    gl.uniform4f(u.uDz, dz[0], dz[1], dz[2], Math.max(k, Math.hypot(m[2], m[3])));
    if (soft != null) {
      gl.uniform4f(u.uDz, soft, 0, 0, k);
      gl.uniform1f(u.uPad, (soft * 1.5) / k);
    } else
      gl.uniform1f(
        u.uPad,
        (1.6 * this.lamp[3] * Math.max(0.02, d)) / this.lamp[2] / Math.max(k, Math.hypot(m[2], m[3])),
      );
    gl.uniform2f(u.uSz, part.tw, part.th);
    gl.uniform1f(u.uFade, fade);
    gl.uniform3f(u.uTint, ...(tint || [1, 1, 1]));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  // the cloth, seen from the audience; after it, things on this side of it are drawn with front()
  show(time, flame, flash, foot) {
    const gl = this.gl,
      u = this.cloth;
    gl.bindTexture(gl.TEXTURE_2D, this.A.t);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.B.f);
    gl.disable(gl.BLEND);
    gl.useProgram(u.p);
    gl.uniform1i(u.uS, 0);
    gl.uniform2f(u.uHalf, ...this.half);
    gl.uniform4f(u.uL, ...this.lamp);
    gl.uniform3f(u.uFl, ...flame);
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uPxu, this.pxu);
    gl.uniform1f(u.uFlash, flash);
    gl.uniform1f(u.uFoot, foot);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  sparks(list) {
    if (!list.length) return;
    const gl = this.gl,
      u = this.spark,
      n = Math.min(1600, list.length),
      d = this.sdata;
    for (let i = 0; i < n; i++) d.set(list[i], i * 8);
    gl.bindVertexArray(this.svao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.sbuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, n * 8);
    gl.useProgram(u.p);
    gl.uniform2f(u.uPx, 1 / this.half[0], 1 / this.half[1]);
    gl.uniform1f(u.uPxu, this.pxu);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.drawArrays(gl.POINTS, 0, n);
    gl.bindVertexArray(this.vao);
  }
  // here depth only means "out of focus by this much"
  front() {
    const gl = this.gl;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.on(1);
    gl.uniform4f(this.quad.uL, 0, 0, 1e3, 1e3);
  }
  end(time, dark) {
    const gl = this.gl,
      u = this.post;
    gl.bindTexture(gl.TEXTURE_2D, this.B.t);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.W, this.H);
    gl.disable(gl.BLEND);
    gl.useProgram(u.p);
    gl.uniform1i(u.uS, 0);
    gl.uniform2f(u.uPix, 1 / this.W, 1 / this.H);
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uDark, dark);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
