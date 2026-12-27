/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Black water and what light does in it. A lamp with a real beam (scattered once, dimmed on the way out and again on the way back, red first),
// small living lights that fill the water round them, a shadow map that also cuts shafts into the beam, and a camera with a wide-open lens.
import { sampleLimit } from './surface.js';
import { prepared } from './linking.js';
export const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow; precision highp sampler3D;
uniform mat4 uVP, uSM; uniform vec3 uCam, uAim, uLampC, uShockC; uniform vec4 uLamp, uShock; uniform float uT, uHalf, uDark; uniform vec4 uGlow[8]; uniform vec3 uGlowC[8]; uniform vec4 uWake[12]; uniform sampler3D uN; uniform sampler2DShadow uSh; uniform sampler2D uInk;
const float PI=3.14159265, TAU=6.2831853; const vec3 K=vec3(.058,.021,.018);
float h1(float n){ return fract(sin(n*12.9898)*43758.5453); } vec3 h3(float n){ return fract(sin(vec3(n,n+17.3,n+41.7)*vec3(12.9898,78.233,37.719))*43758.5453); }
vec4 n3(vec3 p){ p=p*32.-.5; vec3 i=floor(p), f=p-i; f=f*f*(3.-2.*f); return texture(uN,(i+f+.5)/32.); } float fb(vec3 p){ return n3(p).r*.6+n3(vec3(p.x*.8-p.z*.6,p.y,p.x*.6+p.z*.8)*2.7+.31).g*.4; }
vec3 qr(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
mat2 ro(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float shadow(vec3 p){ vec4 q=uSM*vec4(p,1.); if(q.w<=.1) return 1.; vec3 s=q.xyz/q.w*.5+.5; if(s.x<0.||s.y<0.||s.x>1.||s.y>1.) return 1.; return texture(uSh,vec3(s.xy,s.z-.0012)); }
float shadow4(vec3 p){ vec4 q=uSM*vec4(p,1.); if(q.w<=.1) return 1.; vec3 s=q.xyz/q.w*.5+.5; float a=0., e=1.3/1024.; for(int j=0;j<2;j++) for(int i=0;i<2;i++) a+=texture(uSh,vec3(s.xy+(vec2(i,j)-.5)*e*1.6,s.z-.0016)); return a*.25; }
float cone(vec3 v){ float r=acos(clamp(dot(v,uAim),-1.,1.))/uHalf; return smoothstep(1.,.80,r)*(.60+.40*smoothstep(.70,.0,r))+.10*smoothstep(.07,.0,abs(r-.82))+.022*smoothstep(2.6,.9,r); }
vec3 lampAt(vec3 p){ vec3 v=p-uLamp.xyz; float d=length(v); return uLampC*uLamp.w*cone(v/d)*exp(-K*d)/(1.+d*d*.006); }
float shell(vec3 p){ float d=length(p-uShock.xyz)-uShock.w; return d>0.?exp(-d*d*1.4):exp(d*.16); }
vec3 veil(vec3 c,vec3 p){ return c*exp(-K*distance(uCam,p)); }
float wake(vec3 p,float w){ float s=0.; for(int i=0;i<12;i++){ float a=uT-uWake[i].w; if(a<6.){ vec3 d=(p-uWake[i].xyz)*vec3(1.,1.,.45); s+=exp(-dot(d,d)*w)*exp(-a*1.1); } } return s; }
vec3 hue(float t){ return clamp(abs(fract(t+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.); }
vec3 spec3(float t){ t=fract(t); return clamp(vec3(1.7*exp(-pow((t-.86)*5.2,2.))+1.1*exp(-pow((t-.70)*7.,2.))+.55*exp(-pow((t-.05)*8.,2.)),1.35*exp(-pow((t-.55)*4.4,2.)),1.6*exp(-pow((t-.22)*5.,2.))),0.,2.); }
`;
// how skin, bone, iron and jelly take the light
export const LIT = `
vec3 lit(vec3 alb,vec3 N,vec3 p,float gloss,float wet,float wrap,float thru){ vec3 V=normalize(uCam-p), C=vec3(0.); float fr=pow(1.-max(dot(N,V),0.),4.); { vec3 L=normalize(uLamp.xyz-p); float nl=dot(N,L), sh=shadow4(p+N*.03); vec3 Li=lampAt(p)*sh, H=normalize(L+V); float nh=max(dot(N,H),0.), g=exp2(gloss*9.+1.); C+=Li*(alb*max((nl+wrap)/(1.+wrap),0.)+alb*thru*pow(max(dot(-L,V),0.),2.)*2.+wet*(pow(nh,g)*(g+8.)*.012+fr*.10)*smoothstep(-.1,.2,nl)); }
  for(int i=0;i<8;i++){ vec4 g=uGlow[i]; if(g.w<=0.) continue; vec3 v=g.xyz-p; float d=length(v); v/=d; float a=g.w*g.w/(d*d+g.w*g.w*.12+.02); vec3 Li=uGlowC[i]*a*exp(-K*d); C+=Li*(alb*max((dot(N,v)+wrap)/(1.+wrap),0.)+wet*pow(max(dot(N,normalize(v+V)),0.),48.)*.8); }
  if(uShock.w>0.){ vec3 v=normalize(uShock.xyz-p); C+=uShockC*shell(p)*alb*(max(dot(N,v)*.7+.3,0.)+.12); } return C; }
`;
const FULL =
  '#version 300 es\nout vec2 uv; void main(){ vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2); uv=q; gl_Position=vec4(q*2.-1.,0.,1.); }';
// the beam: walked through step by step, with its shadows; then the glow each living light leaves in the water, worked out exactly
const BEAM =
  HEAD +
  `uniform sampler2D uDep; uniform mat4 uInv; uniform vec2 uNF; uniform float uSeed; uniform int uSteps; in vec2 uv; out vec4 o;
void main(){ vec4 a=uInv*vec4(uv*2.-1.,1.,1.); vec3 rd=normalize(a.xyz/a.w-uCam), ro=uCam; float z=texture(uDep,uv).r*2.-1., far=2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x)); vec4 c0=uInv*vec4(0.,0.,1.,1.); vec3 fw=normalize(c0.xyz/c0.w-uCam); float tm=min(far/max(dot(rd,fw),.1),44.); vec3 C=vec3(0.);
  if(uLamp.w>.001){ vec3 co=ro-uLamp.xyz; float cs=cos(min(uHalf*1.5,1.5)), k=cs*cs, dv=dot(rd,uAim), cv=dot(co,uAim), A=dv*dv-k, B=dv*cv-dot(rd,co)*k, Q=cv*cv-dot(co,co)*k, D=B*B-A*Q, t0=0., t1=0.; if(D>0.){ D=sqrt(D); float x=(-B-D)/A, y=(-B+D)/A; if(x>y){ float s=x; x=y; y=s; } bool ix=cv+x*dv>0., iy=cv+y*dv>0.; if(Q>0.&&cv>0.){ t0=0.; t1=ix&&x>0.?x:iy&&y>0.?y:tm; } else if(ix&&iy){ t0=x; t1=y; } else if(ix){ t0=x; t1=tm; } else if(iy){ t0=y; t1=tm; } }
    t0=clamp(t0,0.,tm); t1=clamp(t1,0.,tm); if(t1>t0){ float n=float(uSteps), j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uSeed), dt=(t1-t0)/n; for(int i=0;i<uSteps;i++){ float t=t0+(float(i)+j)*dt; vec3 p=ro+rd*t; float den=.18+2.2*pow(texture(uN,p*.045+vec3(0.,uT*.006,uT*.004)).r,2.6)+.6*pow(texture(uN,p*.17-vec3(uT*.01)).g,2.); vec3 Li=lampAt(p)*smoothstep(3.2,10.5,distance(p,uLamp.xyz)); if(Li.b>.0005) Li*=shadow(p); float mu=dot(normalize(p-uLamp.xyz),-rd), ph=.35+.55*pow(max(mu,0.),6.)+.12*mu*mu; C+=Li*den*ph*exp(-K*t)*dt; } } C*=vec3(.0045,.0150,.0185); }
  for(int i=0;i<8;i++){ vec4 g=uGlow[i]; if(g.w<=0.) continue; vec3 q=g.xyz-ro; float b=dot(q,rd), h=sqrt(max(dot(q,q)-b*b,0.)+.03+g.w*g.w*.10); float I=(atan((tm-b)/h)+atan(b/h))/h; C+=uGlowC[i]*g.w*g.w*I*exp(-K*b)*exp(-h*.62)*.014; }
  if(uShock.w>0.){ float n=10., dt=tm/n; for(int i=0;i<10;i++){ vec3 p=ro+rd*(float(i)+.5)*dt; float d=abs(length(p-uShock.xyz)-uShock.w); C+=uShockC*exp(-d*d*.9)*dt*.004*exp(-K*(float(i)+.5)*dt); } }
  o=vec4(C,1.); }`;
const DOWN = `#version 300 es
precision highp float; uniform sampler2D uA, uB; uniform vec2 uPx; uniform float uFirst; in vec2 uv; out vec4 o; vec3 g(vec2 d){ vec3 c=texture(uA,uv+d*uPx).rgb; if(uFirst>.5){ c+=texture(uB,uv+d*uPx).rgb; c=min(c,vec3(30.)); float l=max(c.r,max(c.g,c.b)); c*=1./(1.+l*.06); } return c; }
void main(){ vec3 c=g(vec2(0.))*.25; c+=(g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1)))*.125; c+=(g(vec2(-2,0))+g(vec2(2,0))+g(vec2(0,-2))+g(vec2(0,2)))*.0625; o=vec4(c,1.); }`;
const UP = `#version 300 es
precision highp float; uniform sampler2D uA; uniform vec2 uPx; uniform float uK; in vec2 uv; out vec4 o; vec3 g(vec2 d){ return texture(uA,uv+d*uPx).rgb; }
void main(){ o=vec4((g(vec2(0.))*4.+(g(vec2(-1,0))+g(vec2(1,0))+g(vec2(0,-1))+g(vec2(0,1)))*2.+g(vec2(-1,-1))+g(vec2(1,-1))+g(vec2(-1,1))+g(vec2(1,1)))/16.*uK,1.); }`;
const LAST = `#version 300 es
precision highp float; precision highp sampler3D; uniform sampler2D uA, uB, uC; uniform sampler3D uN; uniform vec2 uRes; uniform float uT, uInkA, uDark, uSeed, uSoft; uniform vec2 uInkP; uniform vec4 uBox[2]; in vec2 uv; out vec4 o;
float h(vec2 p){ vec3 a=fract(vec3(p.xyx)*.1031); a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
void main(){ vec2 px=1./uRes, q=uv; float as=uRes.x/uRes.y, ink=0.; if(uInkA>.001){ vec2 d=(uv-uInkP)*vec2(as,1.); float a=atan(d.y,d.x), r=length(d); vec3 w=vec3(d*1.1-vec2(0.,uT*.03),uT*.05); vec4 n=texture(uN,w*.55), m=texture(uN,w*1.7+n.rgb*.35); float f=n.r*.65+m.g*.35; ink=smoothstep(.0,.32,uInkA*1.55-r*.62+(f-.5)*1.25)*smoothstep(0.,.18,uInkA); q+=(n.gb-.5)*.03*ink; }
  vec3 b=texture(uC,q).rgb; vec3 bm=vec3(0.); vec2 hp=px*2.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) bm+=texture(uB,q+vec2(i,j)*hp*.9).rgb; bm/=9.; vec3 c=texture(uA,q).rgb+bm+b*.085; c*=1.-ink*.985; c+=ink*vec3(.0012,.0018,.0026);
  for(int i=0;i<2;i++){ if(uBox[i].z<=0.) continue; vec2 d=max(abs(uv-uBox[i].xy)-uBox[i].zw,0.)*vec2(as,1.); float b1=smoothstep(.13,.0,length(d)), b2=smoothstep(.21,.0,length(d)); c=mix(c*(1.-.84*b1),c*(1.-.32*b2)/(1.+c*10.*b2),uSoft); } c*=1.15*(1.+uDark*.7); float v=length((uv-.5)*vec2(as>1.?1.:as*1.2,1.)); c*=1.-.42*smoothstep(.42,.86,v); c=max(c-.0012,0.); vec3 x=c*1.05; c=x*(1.+x*.18)/(1.+x*1.02); c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.10); c=pow(clamp(c,0.,1.),vec3(1./2.2)); c+=(h(gl_FragCoord.xy+uSeed*91.)-.5)*.018*smoothstep(0.,.12,c.g+c.b+.02); o=vec4(c,1.); }`;

export function water(cv, { keep }) {
  const gl = cv.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: keep,
  });
  if (!gl) throw new Error('No WebGL2.');
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))
    throw new Error('No deep colour.');
  gl.getExtension('OES_texture_float_linear');
  const wait = gl.getExtension('KHR_parallel_shader_compile');
  const available = sampleLimit(gl);
  const make = (name, v, f) => {
    const p = gl.createProgram();
    p.name = name;
    p.sh = [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ].map(([t, s]) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      gl.attachShader(p, o);
      return o;
    });
    gl.linkProgram(p);
    return p;
  };
  const done = (p) => !wait || gl.getProgramParameter(p, wait.COMPLETION_STATUS_KHR);
  const check = (p) => {
    if (p.u) return p;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(
        p.name + ' ' + p.sh.map((s) => gl.getShaderInfoLog(s)).join(' ') + gl.getProgramInfoLog(p),
      );
    for (const shader of p.sh) {
      gl.detachShader(p, shader);
      gl.deleteShader(shader);
    }
    p.sh = null;
    p.u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const a = gl.getActiveUniform(p, i);
      p.u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name);
    }
    return p;
  };
  const ready = async (list) => {
    await prepared(gl, list);
    for (const p of list) check(p);
  };
  const post = {
    beam: make('beam', FULL, BEAM),
    down: make('down', FULL, DOWN),
    up: make('up', FULL, UP),
    last: make('last', FULL, LAST),
  };
  const tex = (w, h, int, fmt, type, filter = gl.LINEAR) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, int, w, h, 0, fmt, type, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    },
    target = (w, h) => {
      const t = tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT),
        f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, f, w, h };
    };
  // four soft noises in one small block that repeats
  const n3 = (() => {
    const n = 32,
      d = new Uint8Array(n * n * n * 4);
    let s = 11;
    const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let c = 0; c < 4; c++) {
      const f = new Float32Array(n * n * n);
      let a = 0.62;
      for (const m of [4, 8, 16]) {
        // Interpolate once along each axis. Neighbouring voxels share
        // whole rows. No short-lived function or array per voxel.
        const grid = new Float32Array(m * m * m),
          row = new Float64Array(n * m * m),
          plane = new Float64Array(n * n * m),
          weight = new Float64Array(n),
          step = n / m,
          mask = m - 1;
        for (let i = 0; i < grid.length; i++) grid[i] = R();
        for (let i = 0; i < n; i++) {
          const f = (i % step) / step;
          weight[i] = f * f * (3 - 2 * f);
        }
        for (let base = 0; base < m * m; base++) {
          for (let x = 0; x < n; x++) {
            const i = (x / step) | 0,
              u = weight[x];
            row[base * n + x] = grid[base * m + i] * (1 - u) + grid[base * m + ((i + 1) & mask)] * u;
          }
        }
        for (let z = 0; z < m; z++) {
          for (let y = 0; y < n; y++) {
            const j = (y / step) | 0,
              w = weight[y],
              at = (z * n + y) * n,
              from = (z * m + j) * n,
              to = (z * m + ((j + 1) & mask)) * n;
            for (let x = 0; x < n; x++) plane[at + x] = row[from + x] * (1 - w) + row[to + x] * w;
          }
        }
        for (let z = 0; z < n; z++) {
          const l = (z / step) | 0,
            q = weight[z],
            at = z * n * n,
            from = l * n * n,
            to = ((l + 1) & mask) * n * n;
          for (let i = 0; i < n * n; i++) f[at + i] += a * (plane[from + i] * (1 - q) + plane[to + i] * q);
        }
        a *= 0.42;
      }
      for (let i = 0; i < f.length; i++)
        d[i * 4 + c] = Math.max(0, Math.min(255, ((f[i] / 0.98 - 0.5) * 1.75 + 0.5) * 255));
    }
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_3D, t);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, n, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
    gl.generateMipmap(gl.TEXTURE_3D);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return t;
  })();
  const SM = 1024,
    sh = tex(SM, SM, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  const shf = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shf);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sh, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  let W = 0,
    H = 0,
    msf,
    msc,
    msd,
    scene,
    depth,
    depf,
    beam,
    chain = [],
    empty = gl.createVertexArray();
  const free = (o) => {
    if (!o) return;
    gl.deleteTexture(o.t);
    gl.deleteFramebuffer(o.f);
  };
  function size(w, h, samples = 4) {
    const s = available(samples);
    if (w === W && h === H && s === size.samples) return;
    size.samples = s;
    W = cv.width = w;
    H = cv.height = h;
    free(scene);
    free(beam);
    chain.forEach(free);
    if (depth) gl.deleteTexture(depth);
    if (msc) {
      gl.deleteRenderbuffer(msc);
      gl.deleteRenderbuffer(msd);
      gl.deleteFramebuffer(msf);
      gl.deleteFramebuffer(depf);
      msf = msc = msd = depf = null;
    }
    scene = target(w, h);
    depth = tex(w, h, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST);
    if (!s) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, scene.f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
    } else {
      depf = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, depf);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
      msc = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, msc);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.RGBA16F, w, h);
      msd = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, msd);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT24, w, h);
      msf = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, msf);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, msc);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, msd);
    }
    beam = target(Math.max(1, w >> 1), Math.max(1, h >> 1));
    chain = [];
    for (let i = 0, a = w, b = h; i < 6; i++) {
      a = Math.max(2, a >> 1);
      b = Math.max(2, b >> 1);
      chain.push(target(a, b));
    }
  }
  const at = (unit, t, target = gl.TEXTURE_2D) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target, t);
  };
  let S = null,
    ink = null; // what every shader is told, this frame
  const world = (p, m) => {
    const u = p.u;
    gl.useProgram(p);
    u.uVP && gl.uniformMatrix4fv(u.uVP, false, m || S.vp);
    u.uSM && gl.uniformMatrix4fv(u.uSM, false, S.sm);
    u.uCam && gl.uniform3fv(u.uCam, S.cam);
    u.uAim && gl.uniform3fv(u.uAim, S.aim);
    u.uLampC && gl.uniform3fv(u.uLampC, S.lampC);
    u.uLamp && gl.uniform4fv(u.uLamp, S.lamp);
    u.uHalf && gl.uniform1f(u.uHalf, S.half);
    u.uT && gl.uniform1f(u.uT, S.t);
    u.uDark && gl.uniform1f(u.uDark, S.dark);
    u.uGlow && gl.uniform4fv(u.uGlow, S.glow);
    u.uGlowC && gl.uniform3fv(u.uGlowC, S.glowC);
    u.uShock && gl.uniform4fv(u.uShock, S.shock);
    u.uShockC && gl.uniform3fv(u.uShockC, S.shockC);
    u.uWake && gl.uniform4fv(u.uWake, S.wake);
    u.uN && gl.uniform1i(u.uN, 0);
    u.uSh && gl.uniform1i(u.uSh, 1);
    u.uInk && gl.uniform1i(u.uInk, 2);
  };
  const pass = (p, to, w, h) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to);
    gl.viewport(0, 0, w, h);
    gl.useProgram(p);
  };
  return {
    gl,
    make,
    ready,
    done,
    check,
    size,
    world,
    get w() {
      return W;
    },
    get h() {
      return H;
    },
    shadow: SM,
    first: Object.values(post),
    set ink(t) {
      ink = t;
    },
    frame(s, draw, { steps = 18, seed = 0 } = {}) {
      S = s;
      at(0, n3, gl.TEXTURE_3D);
      at(1, null);
      at(2, ink);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shf);
      gl.viewport(0, 0, SM, SM);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      if (s.lamp[3] > 0.001) {
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1.5, 2);
        draw('shade');
        gl.disable(gl.POLYGON_OFFSET_FILL);
      }
      at(1, sh);
      gl.bindFramebuffer(gl.FRAMEBUFFER, msf || scene.f);
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      draw('solid');
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      draw('glass');
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      if (msf) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msf);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, scene.f);
        gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, depf);
        gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      }
      gl.bindVertexArray(empty);
      let p = post.beam;
      gl.bindFramebuffer(gl.FRAMEBUFFER, beam.f);
      gl.viewport(0, 0, beam.w, beam.h);
      world(p);
      at(3, depth);
      gl.uniform1i(p.u.uDep, 3);
      gl.uniformMatrix4fv(p.u.uInv, false, s.inv);
      gl.uniform2f(p.u.uNF, s.near, s.far);
      gl.uniform1f(p.u.uSeed, seed);
      gl.uniform1i(p.u.uSteps, steps);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      p = post.down;
      let from = scene;
      chain.forEach((c, i) => {
        pass(p, c.f, c.w, c.h);
        at(3, from.t);
        at(4, beam.t);
        gl.uniform1i(p.u.uA, 3);
        gl.uniform1i(p.u.uB, 4);
        gl.uniform2f(p.u.uPx, 1 / from.w, 1 / from.h);
        gl.uniform1f(p.u.uFirst, i ? 0 : 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        from = c;
      });
      p = post.up;
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      for (let i = chain.length - 1; i > 0; i--) {
        const a = chain[i],
          b = chain[i - 1];
        pass(p, b.f, b.w, b.h);
        at(3, a.t);
        gl.uniform1i(p.u.uA, 3);
        gl.uniform2f(p.u.uPx, 1 / a.w, 1 / a.h);
        gl.uniform1f(p.u.uK, 0.92);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.disable(gl.BLEND);
      p = post.last;
      pass(p, null, W, H);
      at(3, scene.t);
      at(4, beam.t);
      at(5, chain[0].t);
      gl.uniform1i(p.u.uA, 3);
      gl.uniform1i(p.u.uB, 4);
      gl.uniform1i(p.u.uC, 5);
      gl.uniform1i(p.u.uN, 0);
      gl.uniform4fv(p.u.uBox, s.box);
      gl.uniform2f(p.u.uRes, W, H);
      gl.uniform1f(p.u.uT, s.t);
      gl.uniform1f(p.u.uInkA, s.ink);
      gl.uniform2f(p.u.uInkP, ...s.inkP);
      gl.uniform1f(p.u.uDark, s.dark);
      gl.uniform1f(p.u.uSoft, s.soft || 0);
      gl.uniform1f(p.u.uSeed, seed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
