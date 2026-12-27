/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The end of the belt, in daylight: the same things, but now you see their outsides. A low sun comes through a window; steel rollers, then a pale bench.
import { sampleLimit } from './surface.js';
import { HEAD } from './gpu.js';
import { looks, NAMES, painted, shine, slot } from './matter.js';

const N = NAMES.length,
  { hypot, sqrt } = Math;
// where the light comes from: the left, a little from above, and low
const SUN = [-0.62, 0.42, 0.9].map((v) => v / hypot(0.62, 0.42, 0.9));

const LOOK = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec3 aAt; layout(location=1) in vec3 aOut; layout(location=2) in float aStuff;
uniform mat4 uView; uniform vec4 uPut[3]; uniform vec3 uLooks[${N}]; uniform vec2 uShine[${N}];
out vec3 vAt, vOut, vLook; flat out vec2 vShine; flat out int vStuff;
void main(){ vec4 p=vec4(aAt,1.); vAt=vec3(dot(uPut[0],p),dot(uPut[1],p),dot(uPut[2],p)); vOut=vec3(dot(uPut[0].xyz,aOut),dot(uPut[1].xyz,aOut),dot(uPut[2].xyz,aOut)); int k=int(aStuff+.5); vLook=uLooks[k]; vShine=uShine[k]; vStuff=k; gl_Position=uView*vec4(vAt,1.); }`,
  FLAT = `#version 300 es
precision highp float;
uniform mat4 uView; uniform vec4 uField; out vec3 vAt, vOut, vLook; flat out vec2 vShine; flat out int vStuff;
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; vAt=vec3(uField.xy+p*uField.zw,-1.15); vOut=vec3(0,0,1); vLook=vec3(.8); vShine=vec2(0.,.5); vStuff=-1; gl_Position=uView*vec4(vAt,1.); }`,
  DARK = `#version 300 es
precision highp float;
layout(location=0) in vec3 aAt; uniform mat4 uFrom; uniform vec4 uPut[3];
void main(){ vec4 p=vec4(aAt,1.); gl_Position=uFrom*vec4(dot(uPut[0],p),dot(uPut[1],p),dot(uPut[2],p),1.); }`,
  LIT = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
${HEAD.split('\n').slice(2).join('\n')}
in vec3 vAt, vOut, vLook; flat in vec2 vShine; flat in int vStuff;
uniform sampler2DShadow uSun, uSky; uniform mat4 uSunAt, uSkyAt; uniform vec3 uEye, uTo; uniform float uClear, uEdge, uDown, uRush; out vec4 o;
float dice(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float seen(sampler2DShadow m, mat4 to, vec3 p, float r, float lift){
  vec4 q=to*vec4(p,1.); vec3 c=q.xyz*.5+.5; if(any(lessThan(c.xy,vec2(.004)))||any(greaterThan(c.xy,vec2(.996)))) return 1.;
  float a=dice(gl_FragCoord.xy)*6.2832, s=0.; for(int i=0;i<12;i++){ float k=(float(i)+.5)/12., b=a+float(i)*2.39996; s+=texture(m,vec3(c.xy+vec2(cos(b),sin(b))*sqrt(k)*r,c.z-lift)); } return s/12.; }
// the window: two rows of panes, thrown over everything by a low sun
float panes(vec3 p){
  vec2 q=p.xy-uTo.xy/uTo.z*(p.z+1.15); q=mat2(.94,.34,-.34,.94)*(q-(uDown>.5?vec2(0.,uEdge):vec2(uEdge,0.))); q+=vec2(-1.,1.6);
  vec2 g=vec2(12.4,8.4), f=abs(fract(q/g)-.5)*g; float w=smoothstep(0.,.5,g.x*.5-.28-f.x)*smoothstep(0.,.5,g.y*.5-.28-f.y); return mix(.12,1.,w); }
vec3 around(vec3 d, float rough){ // what a shiny thing sees: a white ceiling, a bright window, a brown room
  vec3 c=mix(vec3(.34,.27,.20),vec3(.93,.90,.84),smoothstep(-.35,.75,d.z)); float w=smoothstep(.62-rough*.6,.86,dot(d,normalize(uTo+vec3(0.,0.,.2)))); return c*.8+vec3(3.2,2.7,2.05)*w*(1.-rough*.8); }
void main(){
  vec3 n=normalize(vOut), v=normalize(uEye-vAt), base=vLook; float metal=vShine.x, rough=vShine.y, hush=1.;
  bool glass=vStuff==${slot('glass')};
  if((uClear>.5)!=glass) discard;
  if(vStuff<0){
    float a=uDown>.5?uEdge-vAt.y:vAt.x-uEdge, b=uDown>.5?vAt.x:vAt.y;
    if(a<.42){ base=vec3(.05,.055,.07)*(1.+2.*smoothstep(.3,.42,a)); rough=.4; } // the lip of the machine
    else if(a<5.4){ // steel rollers in a frame
      float t=mod(a,1.08)-.54, r=.45; if(abs(t)<r){ float s=t/r*(1.-uRush), c=sqrt(max(0.,1.-s*s)); n=normalize(uDown>.5?vec3(0.,-s,c):vec3(s,0.,c)); base=vec3(.50,.51,.53); metal=1.; rough=.5; hush=.3+.7*c; } else { base=vec3(.035,.032,.03); hush=.4; }
      if(uRush>0.){ float k=abs(t)<r?0.:uRush; metal=mix(metal,1.,k); base=mix(base,vec3(.5,.51,.53),k); hush=mix(hush,.82,uRush); } }
    else { base=vec3(.83,.735,.60)*(.98+.04*grain(floor(vAt.xy*46.),1.)); // the bench
      vec2 c=floor(vAt.xy*3.1); float k=grain(c+400.,2.); vec2 at=fract(vAt.xy*3.1)-.5; if(k>.93) base*=1.-.13*smoothstep(.085,.05,length(at*vec2(1.,1.+k)+vec2(k-.965,.965-k)*5.)); base*=1.-.4*smoothstep(.05,.0,abs(a-5.45)); rough=.42; }
  }
  float d=max(0.,dot(n,uTo)), sun=seen(uSun,uSunAt,vAt+n*.03,.0065,.0012)*panes(vAt)*d, open=mix(.22,1.,seen(uSky,uSkyAt,vAt+n*.05,.021,.0016)*.65+.35*seen(uSky,uSkyAt,vAt+n*.05,.055,.003));
  vec3 fill=mix(vec3(.40,.33,.26),vec3(.56,.555,.57),n.z*.5+.5)*open, light=fill+vec3(2.15,1.72,1.18)*sun;
  vec3 h=normalize(uTo+v); float nh=max(0.,dot(n,h)), q=rough*rough, dd=nh*nh*(q*q-1.)+1., s=q*q/(3.1416*dd*dd)*.25/max(.12,dot(n,v)), fr=pow(1.-max(0.,dot(n,v)),5.);
  vec3 f0=mix(vec3(.04),base,metal), c=base*(1.-metal)*light*hush;
  c+=f0*s*vec3(2.4,2.0,1.5)*sun*2.+mix(f0,vec3(1.),fr*(1.-rough)*.6)*around(reflect(-v,n),rough)*mix(.25,1.,open)*hush*(metal>.5?.95:.55*(1.-rough));
  float a=1.; if(glass){ a=.16+.5*fr; c=around(reflect(-v,n),.05)*.5+vec3(1.4)*min(1.,s*.3*sun); }
  c*=.80; c=c*(1.+c*.12)/(1.+c*.34); o=vec4(pow(c,vec3(.4545)),a);
}`,
  SHADE = `#version 300 es
precision highp float; out vec4 o; void main(){ o=vec4(1.); }`,
  LAY =
    HEAD +
    `uniform sampler2D uFrom; uniform vec2 uRes; out vec4 o; void main(){ o=texture(uFrom,gl_FragCoord.xy/uRes); }`;

// Every corner gets the direction its surface faces: rounded where the shape is round, sharp where it has an edge
export function smooth(forge, crease = 0.72) {
  const { points: P, faces: F, stuff } = forge,
    n = F.length / 3,
    face = new Float32Array(F.length),
    many = new Uint32Array(P.length / 3 + 1);
  for (let i = 0; i < n; i++) {
    const [a, b, c] = [F[i * 3] * 3, F[i * 3 + 1] * 3, F[i * 3 + 2] * 3],
      [ux, uy, uz, vx, vy, vz] = [
        P[b] - P[a],
        P[b + 1] - P[a + 1],
        P[b + 2] - P[a + 2],
        P[c] - P[a],
        P[c + 1] - P[a + 1],
        P[c + 2] - P[a + 2],
      ];
    face.set([uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], i * 3);
    for (let k = 0; k < 3; k++) many[F[i * 3 + k] + 1]++;
  }
  for (let i = 1; i < many.length; i++) many[i] += many[i - 1];
  const next = many.slice(),
    near = new Uint32Array(F.length),
    long = (i) => sqrt(face[i * 3] ** 2 + face[i * 3 + 1] ** 2 + face[i * 3 + 2] ** 2) || 1;
  for (let i = 0; i < F.length; i++) near[next[F[i]]++] = (i / 3) | 0;
  const out = new Float32Array(F.length * 5),
    turn = new Int8Array(out.buffer);
  for (let i = 0; i < F.length; i++) {
    const p = F[i],
      f = (i / 3) | 0,
      l = long(f);
    let [x, y, z] = [0, 0, 0];
    for (let k = many[p]; k < many[p + 1]; k++) {
      const g = near[k];
      if (
        (face[f * 3] * face[g * 3] + face[f * 3 + 1] * face[g * 3 + 1] + face[f * 3 + 2] * face[g * 3 + 2]) /
          (l * long(g)) >
        crease
      ) {
        x += face[g * 3];
        y += face[g * 3 + 1];
        z += face[g * 3 + 2];
      }
    }
    const q = 127 / (hypot(x, y, z) || 1);
    out.set([P[p * 3], P[p * 3 + 1], P[p * 3 + 2]], i * 5);
    turn.set([x * q, y * q, z * q], i * 20 + 12);
    out[i * 5 + 4] = stuff[p];
  }
  return out;
}

export function daylight(m) {
  const { gl } = m,
    dark = m.make(SHADE, DARK, 'dark'),
    lit = m.make(LIT, LOOK, 'lit'),
    ground = m.make(LIT, FLAT, 'ground'),
    lay = m.make(LAY, undefined, 'lay');
  looks.n = 3;
  shine.n = 2;
  const none = gl.createVertexArray();
  let film = null,
    maps = null;

  const load = (forge) => {
    const data = smooth(forge),
      vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    for (const [i, n, type, norm, at] of [
      [0, 3, gl.FLOAT, false, 0],
      [1, 3, gl.BYTE, true, 12],
      [2, 1, gl.FLOAT, false, 16],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, type, norm, 20, at);
    }
    gl.bindVertexArray(none);
    return { vao, count: data.length / 5 };
  };
  const shadows = (size) => {
    const t = gl.createTexture(),
      f = Object.assign(gl.createFramebuffer(), { w: size, h: size, t });
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0);
    return f;
  };
  const choose = sampleLimit(gl, gl.RGBA8);
  const resize = (w, h) => {
    if (film && film.w === w && film.h === h) return;
    if (film) {
      film.r.forEach((r) => gl.deleteRenderbuffer(r));
      if (film !== film.out) gl.deleteFramebuffer(film);
      m.kill(film.out);
    }
    const n = choose(m.weak ? 0 : w * h < 725000 ? 4 : 2);
    const out = m.target(m.tex(w, h, gl.RGBA8));
    film = n ? gl.createFramebuffer() : out;
    const r = [];
    Object.assign(film, { w, h, r, out });
    gl.bindFramebuffer(gl.FRAMEBUFFER, film);
    function buffer(kind, attachment) {
      const b = gl.createRenderbuffer();
      r.push(b);
      gl.bindRenderbuffer(gl.RENDERBUFFER, b);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, kind, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, attachment, gl.RENDERBUFFER, b);
    }
    if (n) buffer(gl.RGBA8, gl.COLOR_ATTACHMENT0);
    buffer(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT);
  };
  // a square of the bench, `r` each way round (x, y), seen from direction d
  const from = (d, [x, y], r) => {
    const l = hypot(d[0], d[1]) || 1,
      a = hypot(d[0], d[1]) < 0.01 ? [1, 0, 0] : [-d[1] / l, d[0] / l, 0],
      b = [d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]],
      row = (q, k) => [q[0] / k, q[1] / k, q[2] / k, -(q[0] * x + q[1] * y) / k],
      R = [
        row(a, r),
        row(b, r),
        row(
          d.map((v) => -v),
          24,
        ),
        [0, 0, 0, 1],
      ];
    return R[0].flatMap((_, c) => R.map((q) => q[c]));
  };
  const rowsOf = (p) =>
    Object.assign([p[0], p[3], p[6], p[9], p[1], p[4], p[7], p[10], p[2], p[5], p[8], p[11]], { n: 4 });

  // `part`: the piece of the picture that is out in the light, as [left, bottom, wide, high] in its own dots. `edge`: where the machine ends
  const draw = (things, { view, eye, part, edge, down, mid, reach, rush = 0, size = 2048 }) => {
    if (part[2] < 1 || part[3] < 1) return;
    resize(gl.canvas.width, gl.canvas.height);
    if (maps && maps[0].w !== size) {
      maps.forEach((f) => {
        gl.deleteTexture(f.t);
        gl.deleteFramebuffer(f);
      });
      maps = null;
    }
    maps ||= [shadows(size), shadows(size / 2)];
    const at = [from(SUN, mid, reach), from([0, 0, 1], mid, reach)],
      shown = things.filter((t) => t.mesh.day);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    maps.forEach((f, i) => {
      m.use(dark, f);
      gl.colorMask(false, false, false, false);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.4, 3);
      gl.uniformMatrix4fv(dark.u.uFrom, false, at[i]);
      for (const t of shown) {
        m.put({ uPut: rowsOf(t.put) });
        gl.bindVertexArray(t.mesh.day.vao);
        gl.drawArrays(gl.TRIANGLES, 0, t.mesh.day.count);
      }
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.colorMask(true, true, true, true);
    });
    const light = (p) => {
      m.use(p, film, { uEye: eye, uTo: SUN, uEdge: edge, uRush: rush, uDown: down ? 1 : 0, uClear: 0 });
      gl.uniformMatrix4fv(p.u.uView, false, view);
      gl.uniformMatrix4fv(p.u.uSunAt, false, at[0]);
      gl.uniformMatrix4fv(p.u.uSkyAt, false, at[1]);
      [
        ['uSun', 0],
        ['uSky', 1],
      ].forEach(([k, i]) => {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, maps[i].t);
        gl.uniform1i(p.u[k], i);
      });
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(...part);
    };
    light(ground);
    gl.clearColor(0.8, 0.72, 0.6, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    m.put({ uField: [eye[0], eye[1], 60, 60] });
    gl.bindVertexArray(none);
    m.tri();
    light(lit);
    m.put({ uShine: shine });
    for (const clear of [0, 1]) {
      m.put({ uClear: clear });
      if (clear) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
      }
      for (const t of shown) {
        if (clear && !t.mesh.glass) continue;
        m.put({ uPut: rowsOf(t.put), uLooks: t.paint ? (t.colours ||= painted(t.paint)) : looks });
        gl.bindVertexArray(t.mesh.day.vao);
        gl.drawArrays(gl.TRIANGLES, 0, t.mesh.day.count);
      }
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(none);
    if (film !== film.out) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, film);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, film.out);
      gl.blitFramebuffer(0, 0, film.w, film.h, 0, 0, film.w, film.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    }
    m.use(lay, null, { uFrom: film.out.t[0] });
    m.tri();
    gl.disable(gl.SCISSOR_TEST);
  };
  return { load, draw };
}
