// What both drawers share: a little shader language, the lamp at the edge of the world, and the plumbing of the graphics chip.
export const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`,
  FLAT = HEAD + 'in vec2 a;out vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
export const LIB = `float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return .5*vn(p)+.3*vn(p*2.1+7.)+.2*vn(p*4.3+3.);}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
`;
// down at its own height everything is lit from behind: a low lamp, haze, and at the end a far row of the same things out of focus
export const BACK = `vec3 lamp(vec3 d){float e=d.z-.030,g=exp(-e*e*(e>0.?300.:80.));float x=d.x-.10;return vec3(.60,.215,.026)*g*(.22+.78*exp(-x*x*6.))+vec3(1.15,.66,.20)*exp(-(x*x*14.+e*e*620.))+vec3(.0085,.0052,.0050);}
vec3 back(vec3 d,float slide,float row){vec3 c=lamp(d);if(row>0.)for(int l=0;l<2;l++){float L=float(l),z=l<1?17.:10.,x=d.x*z+L*3.7+slide*(.6+L),i=floor(x),f=x-i-.5,k=h2(vec2(i,L+2.)),h=(l<1?.028:.032)+(l<1?.040:.060)*k,R=(l<1?.011:.020)*(.75+.6*h2(vec2(i,L+5.))),so=l<1?.006:.012;f=(f-(h2(vec2(i,L+9.))-.5)*.3)/z;float ball=ss(R+so,R-so,length(vec2(f,d.z-h))),st=ss(so+.001,-so*.4,abs(f)-.0022)*ss(h,h-so,d.z)*step(-.03,d.z);float a=row*max(ball,st*.8)*(l<1?.62:.8)*step(.24,h2(vec2(i,L+13.)));c=mix(c,c*vec3(.20,.13,.10)+vec3(.045,.024,.006),a);c+=row*vec3(.55,.30,.06)*exp(-pow((length(vec2(f,d.z-h))-R)/so,2.))*.10*step(.24,h2(vec2(i,L+13.)))*exp(-d.x*d.x*4.);}return c;}
`;

// programs are asked for early and only waited for when they are first used
export function bench(gl) {
  const progs = {},
    make = (k, v, f) => {
      const p = gl.createProgram(),
        S = (t, s) => {
          const x = gl.createShader(t);
          gl.shaderSource(x, s);
          gl.compileShader(x);
          gl.attachShader(p, x);
          return x;
        },
        a = S(gl.VERTEX_SHADER, v),
        b = S(gl.FRAGMENT_SHADER, f);
      ['a', 'b', 'c'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
      gl.linkProgram(p);
      progs[k] = { k, p, a, b, u: {} };
    };
  const ready = (o) => {
    if (!gl.getProgramParameter(o.p, gl.LINK_STATUS))
      throw o.k + ' ' + (gl.getShaderInfoLog(o.a) || gl.getShaderInfoLog(o.b) || gl.getProgramInfoLog(o.p));
    for (let i = 0; i < gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS); i++) {
      const { name, type } = gl.getActiveUniform(o.p, i);
      o.u[name.replace('[0]', '')] = [gl.getUniformLocation(o.p, name), type];
    }
    o.ok = true;
  };
  const use = (k, v) => {
    const o = progs[k];
    if (!o.ok) ready(o);
    gl.useProgram(o.p);
    for (const n in v) {
      const e = o.u[n];
      if (!e) continue;
      const x = v[n];
      switch (e[1]) {
        case gl.FLOAT:
          gl.uniform1f(e[0], x);
          break;
        case gl.FLOAT_VEC2:
          gl.uniform2fv(e[0], x);
          break;
        case gl.FLOAT_VEC3:
          gl.uniform3fv(e[0], x);
          break;
        case gl.FLOAT_VEC4:
          gl.uniform4fv(e[0], x);
          break;
        default:
          gl.uniform1i(e[0], x);
      }
    }
  };
  // wait for one program that is not ready yet, so that they do not all hold up the same frame
  const wake = () => {
    const o = Object.values(progs).find((o) => !o.ok);
    if (o) ready(o);
    return !!o;
  };
  const tex = (inner, w, h, fmt, type, f = gl.LINEAR, data = null) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, type, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f === gl.NEAREST ? f : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    },
    fbo = (t) => {
      const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, f };
    },
    drop = (o) => {
      if (o) {
        gl.deleteTexture(o.t);
        gl.deleteFramebuffer(o.f);
      }
    },
    on = (i, t) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
    };
  const buf = (d) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      if (d) gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
      return b;
    },
    vao = (per, n, inst) => {
      const v = gl.createVertexArray();
      gl.bindVertexArray(v);
      if (per) {
        gl.bindBuffer(gl.ARRAY_BUFFER, per);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, n, gl.FLOAT, false, 0, 0);
      }
      if (inst) {
        gl.bindBuffer(gl.ARRAY_BUFFER, inst);
        for (const i of [1, 2]) {
          gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 1) * 16);
          if (per) gl.vertexAttribDivisor(i, 1);
        }
      }
      gl.bindVertexArray(null);
      return v;
    };
  return { progs, wake, make, use, tex, fbo, drop, on, buf, vao };
}
