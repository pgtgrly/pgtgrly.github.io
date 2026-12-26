/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The top of the inner pages: a strip of the same wallpaper, with its lines running round the name. It gets stranger where you look, and only there.
import { field, half } from './type.js';
const c = document.querySelector('.paper'),
  slow = matchMedia('(prefers-reduced-motion: reduce)').matches,
  gl = c.getContext('webgl2', { alpha: false, antialias: false });
let calm = slow;
try {
  calm ||= localStorage.getItem('trip-calm') === '1';
} catch {}
if (gl) {
  const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
      return o;
    },
    p = gl.createProgram();
  gl.attachShader(
    p,
    sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'),
  );
  gl.attachShader(
    p,
    sh(
      gl.FRAGMENT_SHADER,
      `#version 300 es
precision highp float;uniform sampler2D F;uniform vec2 uR;uniform vec4 uAt;uniform float uT,uK;uniform vec3 uH;out vec4 o;
vec3 P(float i){vec3 K[6]=vec3[6](vec3(.70,.17,.023),vec3(.27,.32,.045),vec3(.028,.32,.25),vec3(.74,.27,.026),vec3(.11,.33,.14),vec3(.68,.14,.07));return K[int(mod(i,6.))];}
void main(){vec2 X=(gl_FragCoord.xy/uR.y-vec2(.5*uR.x/uR.y,.5))*uAt.w;vec2 h=X-uH.xy;float st=uH.z*exp(-dot(h,h)*2.4);vec2 Q=X+st*.05*vec2(sin(X.y*7.+uT*.6),sin(X.x*6.-uT*.5));vec2 u=(Q-uAt.xy)/vec2(uAt.z,1.6),f=clamp(u,.004,.996);float d=texture(F,f).r,e=-d;e=length(vec2(max(e,0.),length((u-f)*vec2(uAt.z,1.6))))+min(e,0.);float s=e/.078-uT*uK,w=fwidth(s),q=fract(s*.5),t=smoothstep(0.,w*.5+.01,q)*smoothstep(.5+w*.5+.01,.5,q);vec3 c=mix(vec3(.405,.430,.300),vec3(.500,.525,.380),t);float i=floor(s);vec3 k=mix(P(i),P(i+1.),smoothstep(1.-clamp(w*1.3,.01,1.),1.,fract(s)));c=mix(c,k,smoothstep(.12,.45,st));
float a=fwidth(d);vec3 L=mix(vec3(.085,.022,.012),vec3(.66,.155,.022),smoothstep(.012-a,.012+a,d));L=mix(L,vec3(.80,.40,.055),smoothstep(.026-a,.026+a,d));L=mix(L,vec3(.86,.775,.60),smoothstep(.040-a,.040+a,d));c=mix(c,L,smoothstep(-a,a,d));c*=.93+.09*smoothstep(-.5,.9,X.y-X.x*.12);o=vec4(pow(c,vec3(1./2.2)),1.);}`,
    ),
  );
  gl.linkProgram(p);
  gl.useProgram(p);
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(p, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const un = (n) => gl.getUniformLocation(p, n),
    tex = gl.createTexture();
  let tall = null,
    wide = 4,
    W,
    H,
    hx = 9,
    hy = 0,
    k = 0,
    on = false,
    t = 0,
    last = 0,
    going = false;
  const letters = () => {
    const two = c.clientWidth / c.clientHeight < 2.4;
    if (two === tall) return;
    tall = two;
    const R = two
      ? [
          ['PRANAV', -1.0, 0.6, 0.325, 0.56, 0.01],
          ['GARG', -1.0, 0.02, 0.4925, 0.56, 0.01],
        ]
      : [
          ['PRANAV', -2.36, 0.32, 0.4, 0.64, 0.012],
          ['GARG', 0.2, 0.32, 0.53, 0.64, 0.012],
        ];
    wide = two ? 2.6 : 5.2;
    const F = field(R, { x0: -wide / 2, x1: wide / 2, y0: -0.8, y1: 0.8, k: 140 }),
      d = new Uint16Array(F.a.length);
    for (let i = 0; i < d.length; i++) d[i] = half(F.a[i]);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 2);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, F.W, F.H, 0, gl.RED, gl.HALF_FLOAT, d);
    for (const [a, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, a, v);
  };
  const zoom = () => (tall ? Math.max(1.75, (2.35 * H) / W) : Math.max(1.45, (5.3 * H) / W)),
    draw = () => {
      gl.viewport(0, 0, W, H);
      gl.uniform2f(un('uR'), W, H);
      gl.uniform4f(un('uAt'), -wide / 2, -0.8, wide, zoom());
      gl.uniform1f(un('uT'), t);
      gl.uniform1f(un('uK'), 0.06);
      gl.uniform3f(un('uH'), hx, hy, k);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  const fit = () => {
    const r = Math.min(2, devicePixelRatio);
    if (!c.clientWidth) return;
    W = c.width = Math.round(c.clientWidth * r);
    H = c.height = Math.round(c.clientHeight * r);
    letters();
    draw();
  };
  const frame = (n) => {
      const dt = Math.min(0.05, Math.max(0, n - last) / 1000);
      last = n;
      t += dt;
      k += ((on ? (calm ? 0.15 : 1) : 0) - k) * (1 - Math.exp(-dt * (on ? 1.4 : 0.8)));
      draw();
      if (!document.hidden && scrollY < c.clientHeight && !slow) requestAnimationFrame(frame);
      else going = false;
    },
    go = () => {
      if (going || slow) return;
      going = true;
      last = performance.now();
      requestAnimationFrame(frame);
    };
  addEventListener(
    'pointermove',
    (e) => {
      const r = c.getBoundingClientRect();
      on = e.clientY < r.bottom && scrollY < r.height;
      if (on) {
        hx = ((e.clientX - r.left - r.width / 2) / r.height) * zoom();
        hy = (0.5 - (e.clientY - r.top) / r.height) * zoom();
      }
      go();
    },
    { passive: true },
  );
  addEventListener('scroll', go, { passive: true });
  addEventListener('visibilitychange', go);
  addEventListener('resize', fit);
  fit();
  go();
}
