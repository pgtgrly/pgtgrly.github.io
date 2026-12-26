/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What everything back here is made of. One material that knows pine, plywood, beech, paint, rope, sacking and iron, drawn by the shader from the piece's own grain.
import * as T from './kit/three.min.js';

export const KIND = {
  paint: 0,
  beech: 1,
  pine: 2,
  ply: 3,
  edge: 4,
  rope: 5,
  sack: 6,
  iron: 7,
  letter: 8,
  page: 9,
  ivory: 10,
};
const col = (c) => (c.isColor ? c : new T.Color(c));
let nth = 0;
// one piece of stock: colour, kind, and which way its grain runs. Do this before moving the piece into place
export function piece(
  g,
  {
    c = '#fff',
    k = 'pine',
    rough = 0.7,
    metal = 0,
    glow = 0,
    dir = 'x',
    shift = ((nth++ * 0.618) % 1) * 7,
  } = {},
) {
  const p = g.attributes.position,
    n = p.count,
    C = new Float32Array(n * 3),
    M = new Float32Array(n * 3),
    G = new Float32Array(n * 4),
    q = col(c),
    id = typeof k === 'number' ? k : KIND[k],
    get = {
      x: (i) => [p.getX(i), p.getY(i), p.getZ(i)],
      y: (i) => [p.getY(i), p.getX(i), p.getZ(i)],
      z: (i) => [p.getZ(i), p.getX(i), p.getY(i)],
    }[dir];
  for (let i = 0; i < n; i++) {
    const a = get(i);
    C[i * 3] = q.r;
    C[i * 3 + 1] = q.g;
    C[i * 3 + 2] = q.b;
    M[i * 3] = rough;
    M[i * 3 + 1] = metal;
    M[i * 3 + 2] = glow;
    G[i * 4] = a[0] + shift;
    G[i * 4 + 1] = a[1];
    G[i * 4 + 2] = a[2];
    G[i * 4 + 3] = id;
  }
  g.setAttribute('color', new T.BufferAttribute(C, 3));
  g.setAttribute('aM', new T.BufferAttribute(M, 3));
  g.setAttribute('aG', new T.BufferAttribute(G, 4));
  return g;
}
export function join(list) {
  list = list.flat(9).filter(Boolean);
  const W = { position: 3, normal: 3, uv: 2, color: 3, aM: 3, aG: 4 };
  let nv = 0,
    ni = 0;
  for (const g of list) {
    if (!g.index) {
      const n = g.attributes.position.count,
        i = new Uint32Array(n);
      for (let k = 0; k < n; k++) i[k] = k;
      g.setIndex(new T.BufferAttribute(i, 1));
    }
    nv += g.attributes.position.count;
    ni += g.index.count;
  }
  const out = new T.BufferGeometry(),
    I = new Uint32Array(ni);
  for (const k in W) out.setAttribute(k, new T.BufferAttribute(new Float32Array(nv * W[k]), W[k]));
  let v = 0,
    o = 0;
  for (const g of list) {
    for (const k in W) if (g.attributes[k]) out.attributes[k].array.set(g.attributes[k].array, v * W[k]);
    const x = g.index.array;
    for (let i = 0; i < x.length; i++) I[o + i] = x[i] + v;
    o += x.length;
    v += g.attributes.position.count;
    g.dispose();
  }
  out.setIndex(new T.BufferAttribute(I, 1));
  return out;
}

export const NOISE = `float hh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.5+vn(p*2.03+7.1)*.25+vn(p*4.1+3.7)*.125+vn(p*8.3+1.3)*.0625;}`;
const STOCK = `
float hgt=0.;
// g: along the grain, then two ways across it. The log's middle sits outside the piece, so every face shows the rings it should
vec3 pine(vec3 g,float s,float tight,vec3 lite,vec3 dark){vec2 q=g.yz+vec2(.7+s*1.3,.45-s*.8);float kn=0.;vec3 kc=vec3(floor(g.x/2.6+s*5.),0.,0.);vec2 kd=vec2(g.x-(kc.x+.5+.3*sin(kc.x*7.))*2.6+s*13.,(g.y-.13*sin(kc.x*5.+s*9.))*1.7);float kr=length(kd);q+=vec2(.3,.18)*exp(-kr*kr*22.);
q+=.16*vec2(vn(vec3(g.x*.55+s*9.,q*1.3)),vn(vec3(g.x*.5+3.,q*1.4+5.)))+.02*vn(vec3(g.x*2.5,q*9.));float r=length(q)*tight,f=fract(r),ring=smoothstep(.05,.8,f)*(1.-smoothstep(.86,1.,f));float fine=fwidth(r);ring=mix(ring,.42,smoothstep(.5,1.6,fine));
float fib=vn(vec3(g.x*2.2,g.yz*70.)),pore=smoothstep(.8,.97,vn(vec3(g.x*5.,g.yz*130.)));vec3 c=mix(lite,dark,ring*.62+.16*fb(vec3(g.x*.6,g.yz*2.)+s*20.));c*=.93+.14*fib;c*=1.-.07*pore;hgt=ring*.35+fib*.25-pore*.4;
float k=smoothstep(.075,.05,kr)*step(.45,fract(s*17.3+kc.x*.37));c=mix(c,dark*.32,k*(.7+.3*sin(kr*300.)));return c;}
vec3 ply(vec3 g,float s){float t=fb(vec3(g.x*.16+s*9.,g.y*.75,s*3.))*13.+g.y*.8,f=fract(t),w=fwidth(t),ring=smoothstep(.0,.72,f)*(1.-smoothstep(.8,1.,f));ring=mix(ring,.4,smoothstep(.35,1.1,w));float fib=vn(vec3(g.x*1.7,g.y*85.,1.)),fl=smoothstep(.78,1.,vn(vec3(g.x*9.,g.y*90.,9.)));vec3 c=mix(vec3(.72,.5,.285),vec3(.5,.29,.13),ring*.5+.3*fb(vec3(g.xy*.5,s*5.)));c*=.9+.2*fib;c*=1.-.16*fl;hgt=ring*.3+fib*.35-fl*.2;return c;}
vec3 grain(vec3 tone,vec3 g,float kind,float s,vec2 uv,inout float rough,inout float metal){
if(kind<.5){float b=vn(vec3(g.x*3.,g.yz*42.)),w=smoothstep(.66,.8,fb(g*5.+s*30.));hgt=b*.12;rough+=.12*(b-.5)+.1*w;return tone*(.93+.12*b)*(1.+.1*w);}
if(kind<1.5){vec3 c=pine(g*vec3(1.,2.4,2.4),s,15.,vec3(.83,.6,.375),vec3(.62,.385,.205));float fl=smoothstep(.62,.9,vn(vec3(g.x*26.,g.yz*90.)));c*=1.-.13*fl;hgt*=.4;return c*tone;}
if(kind<2.5)return pine(g,s,9.,vec3(.78,.55,.31),vec3(.52,.29,.125))*tone;
if(kind<3.5)return ply(g,s)*tone;
if(kind<4.5){float t=g.z*1.,l=fract(t),d=step(.5,fract(t*.5));float fib=vn(vec3(g.x*(d>.5?1.6:40.),t*9.,g.y*40.));hgt=d*.3+fib*.4;return mix(vec3(.74,.53,.32),vec3(.4,.23,.115),d*.75)*(.82+.3*fib)*tone*(1.-.5*smoothstep(.42,.5,abs(l-.5)));}
if(kind<5.5){float a=fract(uv.x*3.+uv.y*7.5);float st=sin(a*3.1416),yarn=vn(vec3(uv.x*40.+uv.y*90.,uv.y*30.,s));hgt=st*1.2+yarn*.2;return tone*(.42+.62*st)*(.8+.34*yarn);}
if(kind<6.5){vec2 w=g.xy*46.;float a=abs(sin(w.x*1.57)),b=abs(sin(w.y*1.57)),o=step(.5,fract((floor(w.x)+floor(w.y))*.5));float t=mix(a,b,o),fw=max(fwidth(w.x),fwidth(w.y));t=mix(t,.6,smoothstep(.5,1.5,fw));hgt=t*.6;return tone*(.62+.42*t)*(.82+.3*fb(g*2.6+s*7.));}
if(kind<7.5){float b=vn(vec3(g.x*2.,g.yz*110.)),r=smoothstep(.55,.8,fb(g*4.+s*9.));rough+=.2*r+.1*(b-.5);hgt=b*.1;return mix(tone*(.85+.25*b),vec3(.2,.085,.035),r*.35);}
if(kind<8.5){vec3 c=pine(g,s,8.,vec3(.84,.62,.37),vec3(.62,.37,.17));float z=uv.y-.03*vn(vec3(uv.x*7.,s*9.,1.))-.05*smoothstep(.62,.9,vn(vec3(uv.x*2.6,s*5.,3.)));c=mix(c,vec3(.8,.58,.345),.42);float k=smoothstep(.3,.27,z*.9+.06*vn(vec3(uv.x*1.3,s,7.)));rough=mix(rough,.42,k);hgt*=1.-k;return mix(c,vec3(.006,.006,.007),k);}
return tone;}`;
/* The material. "frag" may change c (linear colour), rough, metal and glowC; vO is the piece in its own space */
export function stock({
  coat = 0,
  side = T.FrontSide,
  vhead = '',
  vert = '',
  head = '',
  frag = '',
  end = '',
  uniforms = {},
  key = '',
  inst = false,
  bump = 1,
} = {}) {
  const m = new T.MeshPhysicalMaterial({
    vertexColors: true,
    side,
    clearcoat: coat,
    clearcoatRoughness: 0.28,
    roughness: 1,
    metalness: 1,
  });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\nattribute vec3 aM;attribute vec4 aG;${inst ? 'attribute vec4 aI;' : ''}varying vec3 vM,vO;varying vec4 vG,vI;varying vec2 vR;${vhead}`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvM=aM;vG=aG;vO=position;vR=uv;vI=${inst ? 'aI' : 'vec4(0.)'};${vert}`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vM,vO;varying vec4 vG,vI;varying vec2 vR;vec3 glowC=vec3(0.);${NOISE}${STOCK}${head}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\nfloat rough=vM.x,metal=vM.y;{float kind=vG.w;${inst ? 'if(vI.x>=0.)kind=vI.x;' : ''}vec3 c=grain(diffuseColor.rgb,vG.xyz,kind,${inst ? 'vI.y' : '.37'},vR,rough,metal);glowC=c*vM.z;${frag}diffuseColor.rgb=c;}`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rough,.06,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=metal;')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>\n{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec2 dh=clamp(vec2(dFdx(hgt),dFdy(hgt)),-.6,.6)*${(0.006 * bump).toFixed(4)};vec3 r1=cross(py,normal),r2=cross(normal,px);float d=dot(px,r1);vec3 gr=sign(d)*(dh.x*r1+dh.y*r2);normal=normalize(abs(d)*normal-gr);}`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glowC;',
      )
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>\n${end}`);
  };
  m.customProgramCacheKey = () =>
    ['stock', inst, bump, vert, frag.length, head.length, end.length, key].join();
  return m;
}

/* The painted front. While keep is 1 it leaves the lens as the exact white and black of the web page, with only soft shadows on it; at 0 it is a painted board in a theatre */
export const dim = { value: 1 };
export const front = (keep) =>
  stock({
    key: 'front',
    uniforms: { uKeep: keep, uDim: dim },
    head: 'uniform float uKeep,uDim;',
    frag: 'float wv=vn(vec3(vG.xy*vec2(26.,30.),1.));hgt=wv*.5;c*=1.-.05*wv*(1.-uKeep);',
    bump: 0.7,
    end: `float sh=1.;
#if NUM_DIR_LIGHT_SHADOWS>0
DirectionalLightShadow ds=directionalLightShadows[0];sh=0.;for(int i=0;i<4;i++){vec4 q=vDirectionalShadowCoord[0];q.xy+=(vec2(i&1,i>>1)-.5)*5./ds.shadowMapSize*q.w;sh+=.25*getShadow(directionalShadowMap[0],ds.shadowMapSize,ds.shadowIntensity,ds.shadowBias,ds.shadowRadius,q);}
#endif
sh=vG.w>9.5?1.:smoothstep(.0,.7,sh);
gl_FragColor=mix(vec4(gl_FragColor.rgb,1.),vec4(vColor.rgb*mix(.68,1.,sh)*uDim,0.),uKeep);`,
  });
