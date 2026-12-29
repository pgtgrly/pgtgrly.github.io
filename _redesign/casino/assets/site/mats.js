/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the table is made of. Every material shares one lamp: a warm pool of light over each place on the table, and the dark between them.
import * as T from './kit/three.min.js';
import { drawn } from './kit/geo.js';
import { drawMark } from './kit/studio.js';
import { TAU } from './kit/shape.js';
import { yarn, weave } from './nap.js';

export const GAP = 84; // from one lamp to the next, in chip radii
// One lattice for the little changes in clay, timber, metal and leather.
// The driver used to inline every corner hash at every octave of every
// surface into one huge program. The same smooth interpolation now takes
// a single bilinear fetch from a 16 KiB repeating seed.
function lattice() {
  const data = new Uint8Array(128 * 128);
  for (let y = 0; y < 128; y++) {
    const b = (y * 0.1031) % 1;
    for (let x = 0; x < 128; x++) {
      const a = (x * 0.1031) % 1;
      const d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33);
      data[(y << 7) + x] = Math.round((((a + b + 2 * d) * (a + d)) % 1) * 255);
    }
  }
  const t = new T.DataTexture(data, 128, 128, T.RedFormat);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.needsUpdate = true;
  return t;
}
export const U = {
  uGrain: { value: lattice() },
  uDim: { value: 1 },
  uUV: { value: 0 },
  uPool: { value: new T.Vector4(33, 21, 2, 0.035) },
  uTime: { value: 0 },
  uTrail: { value: null },
  uTrailAt: { value: new T.Vector4(0, 0, 1, 1) },
  uFelt: { value: null },
  uFace: { value: null },
  uCards: { value: null },
  uFrom: { value: 0 },
};
const HEAD = `
varying vec3 vO,vWp;uniform float uDim,uUV,uTime;uniform vec4 uPool;
uniform sampler2D uGrain;
float n2(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);return textureLod(uGrain,(floor(p)+f+.5)/128.,0.).r;}
float n3(vec3 p){float a=floor(p.z);return mix(n2(p.xy+a*37.1),n2(p.xy+a*37.1+37.1),smoothstep(0.,1.,p.z-a));}
float fb(vec2 p){return n2(p)*.5+n2(p*2.03+7.)*.25+n2(p*4.1+3.)*.125+n2(p*8.3)*.0625;}
float pool(vec3 p){float x=p.x+${(GAP / 2).toFixed(1)};x=x-floor(x/${GAP.toFixed(1)})*${GAP.toFixed(1)}-${(GAP / 2).toFixed(1)};vec2 d=vec2(x/uPool.x,(p.z-uPool.z)/uPool.y);float r=dot(d,d);return uPool.w+(1.-uPool.w)*exp(-r*1.15);}
vec3 lump(vec3 n,float h){vec3 P=-vViewPosition,a=dFdx(P),b=dFdy(P),r=cross(b,n),s=cross(n,a);float d=dot(a,r);vec3 g=sign(d)*(dFdx(h)*r+dFdy(h)*s);return normalize(abs(d)*n-g);}
`;
/* o: vert (may move "transformed"), head/vhead, frag: may set diffuseColor.rgb, R, M (rough, metal), E (light of its own), H (bumps), AO; uv: what shows under the strip */
export function mat(
  name,
  {
    vert = '',
    vhead = '',
    head = '',
    frag = '',
    normal = '',
    uniforms = {},
    side = T.FrontSide,
    physical = null,
    after = '',
    transparent = false,
    offset = 0,
    defines,
  } = {},
) {
  const m = physical
    ? new T.MeshPhysicalMaterial({ side, ...physical })
    : new T.MeshStandardMaterial({ side });
  m.roughness = 1;
  m.metalness = 1;
  m.transparent = transparent;
  if (defines) m.defines = { ...m.defines, ...defines };
  if (offset) {
    m.polygonOffset = true;
    m.polygonOffsetFactor = -offset;
    m.polygonOffsetUnits = -offset;
  }
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vO,vWp;' + vhead)
      .replace(
        '#include <beginnormal_vertex>',
        '#include <beginnormal_vertex>\nvO=position;' + (vert.includes('//n') ? vert.split('//n')[1] : ''),
      )
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vert.split('//n')[0])
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWp=(modelMatrix*q).xyz;}',
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + HEAD + head)
      .replace(
        '#include <color_fragment>',
        `float R=.6,M=0.,H=0.,AO=1.;vec3 E=vec3(0.),V=vec3(0.);float glow=0.;\n${frag}`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(R,.03,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=M;')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>\n${normal || 'normal=lump(normal,H);'}`,
      )
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=E;')
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>\n{float P=pool(vWp)*uDim;reflectedLight.directDiffuse*=P*AO;reflectedLight.directSpecular*=P*AO;reflectedLight.indirectDiffuse*=(.12+.88*P)*AO;reflectedLight.indirectSpecular*=(.25+.75*P)*AO;
if(uUV>0.){float k=uUV*pool(vWp);vec3 a=diffuseColor.rgb;reflectedLight.indirectDiffuse+=a*vec3(.10,.03,.42)*k*.5+vec3(.004,.001,.02)*k;totalEmissiveRadiance+=(V+a*a*glow*vec3(.25,.45,1.1))*k;}}${after}`,
      );
  };
  m.customProgramCacheKey = () => name;
  m.name = name;
  return m;
}
// Four layers of wool, brushed one way by a thousand hands.
// Expand the precomputed stitches once. Two 15-bit samples per word,
// four 7-bit stitch indices per word. No intermediate render targets.
function wool(w) {
  const book = new Uint8Array(128 * 16 * 4);
  for (let i = 0; i < 128 * 16; i++) {
    const rgb = yarn[i >> 1] >>> ((i & 1) * 15);
    for (let j = 0; j < 3; j++) book[i * 4 + j] = Math.round((((rgb >>> (j * 5)) & 31) * 255) / 31);
    book[i * 4 + 3] = 255;
  }
  const pixels = new Uint8Array(256 * 256 * 4),
    source = new Uint32Array(book.buffer),
    out = new Uint32Array(pixels.buffer);
  for (let i = 0; i < 4096; i++) {
    const stitch = ((weave[i >> 2] >>> ((i & 3) * 7)) & 127) * 16;
    const start = (i >> 6) * 1024 + (i & 63) * 4;
    for (let j = 0; j < 16; j++) out[start + (j >> 2) * 256 + (j & 3)] = source[stitch + j];
  }
  const t = new T.DataTexture(pixels, 256, 256);
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.generateMipmaps = true;
  t.anisotropy = Math.min(w.lean ? 2 : 6, w.look.r.capabilities.getMaxAnisotropy());
  t.needsUpdate = true;
  return t;
}
export function felt(w) {
  U.uFelt.value = wool(w);
  return mat('felt', {
    vhead: 'attribute vec4 ink;varying vec4 vI;',
    vert: 'vI=ink;',
    head: 'varying vec4 vI;uniform sampler2D uFelt,uTrail;uniform vec4 uTrailAt;vec2 nap;',
    frag: `
vec2 p=vWp.xz;vec4 a=texture2D(uFelt,p*.46),b=texture2D(uFelt,p.yx*.071+.3);float far=smoothstep(.02,.35,length(fwidth(p)));
vec3 c=vec3(.0085,.060,.033);c*=mix(.62+a.r*.86,1.02,far*.5)*(.82+.42*b.r);c*=.86+.3*fb(p*.09+2.);c=mix(c,c*vec3(1.25,1.02,.8),n2(p*.31)*.3);
vec2 q=(p-uTrailAt.xy)*uTrailAt.zw+.5;vec4 tr=vec4(.5,.5,0.,0.);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)tr=texture2D(uTrail,q);
float s=fb(vec2(p.x*.05,p.y*.6)+n2(p*.12)*1.4)-.47;nap=vec2(.32+s*.9,s*1.1)+(tr.xy-.5)*2.6*tr.a;
float ik=max(vI.a,0.)*(.74+.26*smoothstep(.18,.6,a.r));glow=0.;c=mix(c,vI.rgb*(.72+.45*a.r),ik);V=vI.a>.5?vec3(.25,.55,1.1)*.55:vec3(0.);if(vI.a<0.){V=vI.rgb*2.2*(.6+.7*a.r);}
diffuseColor.rgb=c;R=1.;`,
    normal: `{vec2 t=a.gb*2.-1.;float k=1.-smoothstep(.012,.17,length(fwidth(vWp.xz)));vec3 g=normalize(vec3(t.x*.85*k-nap.x*.34,1.,t.y*-.85*k-nap.y*.34));normal=normalize((viewMatrix*vec4(g,0.)).xyz);}`,
    after:
      '{float f=1.-saturate(dot(normalize(vViewPosition),normal));reflectedLight.directDiffuse+=diffuseColor.rgb*pow(f,3.)*directLight.color*.32*pool(vWp)*uDim;}',
  });
}
export const strips = (list, rgb, on = 1, y = 0.004) => {
  // lines printed on the felt: [[x, z], ...] with a width, closed or not
  const P = [],
    I = [],
    K = [];
  for (const { pts, w = 0.09, shut = false } of list) {
    const n = pts.length,
      o = P.length / 3;
    for (let i = 0; i < n; i++) {
      const a = pts[shut ? (i + n - 1) % n : Math.max(0, i - 1)],
        b = pts[shut ? (i + 1) % n : Math.min(n - 1, i + 1)],
        p = pts[i];
      let ux = p[0] - a[0],
        uz = p[1] - a[1],
        vx = b[0] - p[0],
        vz = b[1] - p[1];
      const l = Math.hypot(ux, uz) || 1,
        m = Math.hypot(vx, vz) || 1;
      ux /= l;
      uz /= l;
      vx /= m;
      vz /= m;
      let tx = ux + vx,
        tz = uz + vz;
      const L = Math.hypot(tx, tz) || 1;
      tx /= L;
      tz /= L;
      const c = Math.max(0.35, Math.abs(tx * (vx || ux) + tz * (vz || uz)) || 1),
        h = w / 2 / c;
      P.push(p[0] - tz * h, y, p[1] + tx * h, p[0] + tz * h, y, p[1] - tx * h);
    }
    for (let i = 0; i < (shut ? n : n - 1); i++) {
      const a = o + i * 2,
        b = o + ((i + 1) % n) * 2;
      I.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const g = new T.BufferGeometry(),
    n = P.length / 3;
  for (let i = 0; i < n; i++) K.push(...rgb, on);
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute(
    'normal',
    new T.BufferAttribute(
      new Float32Array(n * 3).map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2));
  g.setAttribute('ink', new T.BufferAttribute(new Float32Array(K), 4));
  g.setIndex(I);
  return g;
};
/* clay chips. The edge spots go right through the clay, the ring of stars is pressed in by the mould, and the middle is a printed paper disc */
export const CLAY = ['#e6d5b4', '#8e1b1e', '#1c1b1f', '#dc4a17', '#17495a', '#c58a22'];
export function clay() {
  const lin = CLAY.map((c) => new T.Color(c));
  U.uFace.value = drawn(1024, 512, (x, W, H) => {
    x.fillStyle = '#efe6d2';
    x.fillRect(0, 0, W, H);
    const r = 250;
    x.save();
    x.translate(256, 256); // a plain one, with the star from a cron line
    x.fillStyle = '#f0e7d3';
    x.beginPath();
    x.arc(0, 0, 256, 0, TAU);
    x.fill();
    x.strokeStyle = '#7d1b1d';
    x.lineWidth = 7;
    for (const q of [236, 170]) {
      x.beginPath();
      x.arc(0, 0, q, 0, TAU);
      x.stroke();
    }
    x.lineWidth = 2.4;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU;
      x.beginPath();
      x.arc(Math.cos(a) * 17, Math.sin(a) * 17, 203, a - 2.2, a - 0.9);
      x.stroke();
    }
    x.lineCap = 'round';
    x.lineWidth = 38;
    for (let i = 0; i < 3; i++) {
      x.save();
      x.rotate((i * Math.PI) / 3);
      x.beginPath();
      x.moveTo(0, -92);
      x.lineTo(0, 92);
      x.stroke();
      x.restore();
    }
    x.restore();
    drawMark(x, 768, 256, 2 * r);
  });
  return mat('clay', {
    vhead: 'attribute vec4 kind;varying vec4 vK;varying vec3 vN2;',
    vert: 'vK=kind;\n//nvN2=normal;',
    uniforms: { uClay: { value: lin.map((c) => new T.Vector3(c.r, c.g, c.b)) } },
    head: 'varying vec4 vK;varying vec3 vN2;uniform sampler2D uFace;uniform vec3 uClay[6];float star(vec2 p){float a=atan(p.x,p.y),k=mod(a+.5236,1.0472)-.5236;p=length(p)*vec2(sin(k),cos(k));p.y-=clamp(p.y,0.,.030);return length(p)-.0105;}',
    frag: `
float r=length(vO.xz),a=atan(vO.z,vO.x),px=fwidth(r)+1e-4;int ci=int(vK.x+.5),si=int(vK.y+.5);vec3 c=uClay[ci],sc=uClay[si];float n=vK.z,seed=vK.w,face=abs(vN2.y);
float k=a/${TAU.toFixed(5)}*n,f=abs(fract(k+seed*.13)-.5)/n*${TAU.toFixed(5)},wob=(n2(vec2(a*9.+seed*50.,r*22.))-.5)*.03,e=fwidth(f)*1.2+.006;if(f>1.)e=.01;float W=n<5.?.30:.155;
float sp=smoothstep(W+e,W-e,f+wob);if(n<5.)sp*=1.-smoothstep(.035+e,.035-e,abs(f-.13)+wob);float in1=smoothstep(.735-px,.735+px,r+wob*.4);
vec3 col=mix(c,sc,sp*in1);float g=n3(vec3(vO.xz*34.,seed*40.+vO.y*30.));col*=.80+.34*g;col*=.92+.16*n2(vO.xz*5.+seed*90.);
float R0=.605,in0=smoothstep(R0+px,R0-px,r)*step(.5,face);if(in0>0.){vec2 q=vO.xz/R0;q=vec2(q.x*cos(seed*6.283)-q.y*sin(seed*6.283),q.x*sin(seed*6.283)+q.y*cos(seed*6.283));q.x*=sign(vN2.y);vec2 uv=vec2((q.x*.488+.5)*.5+(vK.w>.86?.5:0.),q.y*.488+.5);vec3 t=texture2D(uFace,uv).rgb;t*=.93+.09*g;col=mix(col,t,in0);}
float wear=smoothstep(.90,1.,r)*smoothstep(.055,.1,abs(vO.y));col=mix(col,mix(c,vec3(.75,.66,.52),.45),wear*smoothstep(.45,.75,n2(vec2(a*14.,seed*70.)))*.55);
R=mix(.60+.16*g,.34,in0);float side=1.-face;AO=mix(1.,1.-.62*smoothstep(.050,.1,abs(vO.y)),side);
float d=1.;if(face>.5&&r>.62&&r<.93){float N=18.,s=a/${TAU.toFixed(5)}*N,i=floor(s);vec2 q=vec2((fract(s)-.5)*${TAU.toFixed(5)}/N*r,r-.835);d=mod(i,3.)<.5?min(max(abs(q.x)-.055,abs(q.y)-.012),max(abs(q.x)-.012,abs(q.y)-.045)):star(q);}
float near=1.-smoothstep(.01,.03,px);H=(-.016*smoothstep(.006,-.006,d)-.010*in0+.006*smoothstep(.012,0.,abs(r-.64))+g*.0035+.004*n2(vO.xz*11.))*near;AO*=1.-.35*smoothstep(.008,-.004,d)*near;
diffuseColor.rgb=col;glow=ci==0?.9:.25;if(in0>.5)glow=.8;`,
  });
}
