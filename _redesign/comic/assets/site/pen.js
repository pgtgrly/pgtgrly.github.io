/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The pen: a shape gets its tints, its line and the way its hatching runs, and one material draws them all.
// Nothing is shaded here. It writes down what the inker needs to know (press.js does the inking).
import * as T from './kit/three.min.js';
import { NOISE } from './glsl.js';

/* tints as printers give them: ink(100, 25, 0) is all cyan and a quarter magenta */
export const tint = (c, m, y) => [c / 100, m / 100, y / 100];
let ids = 1;
export const newId = () => (ids = (ids % 97) + 1);
// dark: how far it falls into black by itself. line: how heavy its outline is. axis: which way the hatching runs round it
export function P(g, c, { dark = 0, line = 1, axis = [0, 1, 0], id = newId(), flat = 0, freq = 1 } = {}) {
  const p = g.attributes.position,
    n = p.count,
    C = new Float32Array(n * 3),
    I = new Float32Array(n * 4),
    H = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    C.set(c, i * 3);
    I.set([dark, line, id > 97 ? (id % 97) + 1 : id, flat], i * 4);
    H[i] = (p.getX(i) * axis[0] + p.getY(i) * axis[1] + p.getZ(i) * axis[2]) * freq;
  }
  g.setAttribute('aC', new T.BufferAttribute(C, 3));
  g.setAttribute('aI', new T.BufferAttribute(I, 4));
  g.setAttribute('aH', new T.BufferAttribute(H, 1));
  return g;
}
export function merge(L) {
  const n = L.reduce((a, g) => a + g.attributes.position.count, 0),
    o = new T.BufferGeometry(),
    A = { position: 3, normal: 3, aC: 3, aI: 4, aH: 1 },
    ix = [];
  for (const [k, s] of Object.entries(A)) {
    const b = new Float32Array(n * s);
    let q = 0;
    for (const g of L) {
      b.set(g.attributes[k].array, q);
      q += g.attributes[k].array.length;
    }
    o.setAttribute(k, new T.BufferAttribute(b, s));
  }
  let q = 0;
  for (const g of L) {
    const c = g.attributes.position.count;
    if (g.index) for (const i of g.index.array) ix.push(i + q);
    else for (let i = 0; i < c; i++) ix.push(i + q);
    q += c;
  }
  o.setIndex(ix);
  return o;
}

// what every pen shares: the light, its shadow map and the clock
export const S = {
  uSun: { value: new T.Vector3(0.5, 0.8, 0.6) },
  uLM: { value: new T.Matrix4() },
  tS: { value: null },
  uShade: { value: 1 },
  uT: { value: 0 },
  uHz: { value: 26 },
};
/* one material for everything. frag may change c (cyan, magenta, yellow), K (black drawn on), t (light), dark and hatch h; vert may move p */
export function pen({
  frag = '',
  head = '',
  vert = '',
  vhead = '',
  uniforms = {},
  side = T.DoubleSide,
  out = 0,
} = {}) {
  const m = new T.ShaderMaterial({
    side,
    glslVersion: '300 es',
    uniforms: { ...S, uOut: { value: out }, ...uniforms },
    vertexShader: `in vec3 aC;in vec4 aI;in float aH;out vec3 vC,vN,vW,vP,vE;out vec4 vI;out float vH;uniform float uT;${vhead}void main(){vec3 p=position,n=normal;mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=modelMatrix*instanceMatrix;
#endif
vC=aC;vI=aI;vH=aH;vP=position;{${vert}}vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*n;vec4 e=viewMatrix*w;vE=e.xyz;gl_Position=projectionMatrix*e;}`,
    fragmentShader: `precision highp float;precision highp sampler2D;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;layout(location=2) out vec4 oC;in vec3 vC,vN,vW,vP,vE;in vec4 vI;in float vH;uniform vec3 uSun;uniform mat4 uLM;uniform sampler2D tS;uniform float uShade,uOut,uT,uHz;${NOISE}${head}
float lit(vec3 w,float nl){vec4 q=uLM*vec4(w,1.);vec3 s=q.xyz/q.w*.5+.5;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.)return 1.;float b=.0016+.004*(1.-nl),r=0.;for(int i=0;i<4;i++)r+=step(s.z-b,texture(tS,s.xy+(vec2(i&1,i>>1)-.5)*1.14/vec2(textureSize(tS,0))).x);return r*.25;}
void main(){vec3 Nn=normalize(vN),V=normalize(cameraPosition-vW),L=normalize(uSun),c=vC;if(dot(Nn,V)<0.)Nn=-Nn;float K=0.,dark=vI.x,h=vH,nl=dot(Nn,L),flt=vI.w,weight=vI.y,id=vI.z;float sh=mix(1.,lit(vW+Nn*.012,max(nl,0.)),uShade),t=.5+.5*nl;t=mix(min(t,.30+.12*nl),t,sh);
{${frag}}
vec3 H=normalize(L+V);float sp=pow(max(dot(Nn,H),0.),26.)*sh+.55*pow(1.-max(dot(Nn,V),0.),3.)*step(0.,dot(Nn,vec3(-L.x,.2,.2)));t=mix(t,sp,dark);t=mix(t,1.,flt);
float hz=h*uHz,f=length(vec2(dFdx(hz),dFdy(hz)))+1e-6,k=exp2(floor(log2(.17/f)+.5));float tri=abs(fract(hz*k)-.5)*2.;tri=1.-tri;
vec3 ve=normalize(mat3(viewMatrix)*Nn);oA=vec4(clamp(c,0.,1.),clamp(K,0.,1.));oB=vec4(ve.xy,-vE.z,id+uOut*100.);oC=vec4(clamp(t,0.,1.),1.-tri,weight*.33,1.);}`,
  });
  m.defaultAttributeValues = { aC: [0, 0, 0], aI: [0, 1, 1, 0], aH: [0] };
  return m;
}
