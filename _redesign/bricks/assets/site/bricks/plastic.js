/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One brick of each shape, and what it is made of: hard, shiny, moulded, with a small gap round it. The edges are rounded by the shader, so a brick is only a box and its studs.
import * as T from '../kit/three.min.js';
import { TYPES } from './pieces.js';

const STUD = 0.3,
  HIGH = 0.2;
function shape(w, d, h, top, n, { studs = top === 1, box = true } = {}) {
  const P = [],
    N = [],
    U = [],
    I = [],
    add = (p, m, u) => {
      P.push(...p);
      N.push(...m);
      U.push(...u);
      return P.length / 3 - 1;
    },
    hx = w / 2 - 0.012,
    hz = d / 2 - 0.012,
    hy = h / 2 - 0.004;
  if (box && top < 2)
    for (let a = 0; a < 3; a++)
      for (const s of [-1, 1]) {
        const m = [0, 0, 0];
        m[a] = s;
        const H = [hx, hy, hz],
          b = (a + 1) % 3,
          c = (a + 2) % 3,
          v = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].map(([p, q]) => {
            const k = [0, 0, 0];
            k[a] = s * H[a];
            k[b] = p * H[b] * s;
            k[c] = q * H[c];
            return add(k, m, [0, 0, 0]);
          });
        I.push(v[0], v[1], v[2], v[0], v[2], v[3]);
      }
  const can = (cx, cz, r, y0, y1, k, low) => {
    const a0 = P.length / 3;
    for (let i = 0; i <= k; i++) {
      const a = (i / k) * Math.PI * 2,
        c = Math.cos(a),
        s = Math.sin(a);
      for (const y of [y0, y1]) add([cx + c * r, y, cz + s * r], [c, 0, s], [cx, cz, r]);
    }
    for (let i = 0; i < k; i++) {
      const o = a0 + i * 2;
      I.push(o, o + 1, o + 3, o, o + 3, o + 2);
    }
    for (const [y, s] of low
      ? [
          [y1, 1],
          [y0, -1],
        ]
      : [[y1, 1]]) {
      const c0 = P.length / 3;
      for (let i = 0; i < k; i++) {
        const a = (i / k) * Math.PI * 2;
        add([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r], [0, s, 0], [cx, cz, r]);
      }
      for (let i = 1; i + 1 < k; i++) s > 0 ? I.push(c0, c0 + i + 1, c0 + i) : I.push(c0, c0 + i, c0 + i + 1);
    }
  };
  if (top >= 2) can(0, 0, w / 2 - 0.02, -hy, hy, n + 6, true);
  if (top === 2) can(0, 0, STUD, hy, hy + HIGH, n);
  if (studs)
    for (let z = 0; z < d; z++)
      for (let x = 0; x < w; x++) can(x + 0.5 - w / 2, z + 0.5 - d / 2, STUD, hy, hy + HIGH, n);
  const g = new T.InstancedBufferGeometry(),
    f = (k, a, s) => g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), s));
  f('position', P, 3);
  f('normal', N, 3);
  f('aU', U, 3);
  f(
    'aH',
    P.map((_, i) => [hx, hy, hz][i % 3]),
    3,
  );
  f(
    'aT',
    P.filter((_, i) => i % 3 === 0).map(() => (top === 1 ? 1 : 0)),
    1,
  );
  g.setIndex(I);
  return g;
}

const TURN = 'vec3 turn(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}',
  HEAD = 'attribute vec4 iP,iQ,iC;attribute vec3 aH,aU;attribute float aT;' + TURN;
export function plastic(uniforms, fine) {
  const m = new T.MeshStandardMaterial({ roughness: 0.2 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\n' +
          HEAD +
          'varying vec3 vL,vM;flat varying vec4 vC,vQ;flat varying vec3 vH,vU;flat varying vec2 vX;',
      )
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=turn(iQ,normal);')
      .replace(
        '#include <begin_vertex>',
        'vec3 transformed=turn(iQ,position*iP.w)+iP.xyz;vL=position;vM=normal;vC=iC;{float k=clamp(modelMatrix[0][0],-1.,1.),c=sqrt((1.+k)*.5),s=sqrt((1.-k)*.5)*(modelMatrix[0][2]>0.?-1.:1.);vQ=vec4(c*iQ.x+s*iQ.z,c*iQ.y+s*iQ.w,c*iQ.z-s*iQ.x,c*iQ.w-s*iQ.y);}vH=aH;vU=aU;vX=vec2(aT,iP.x+iP.y*.4);',
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uT;uniform vec4 uBotch,uFetch;varying vec3 vL,vM;flat varying vec4 vC,vQ;flat varying vec3 vH,vU;flat varying vec2 vX;' +
          TURN +
          `
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define Q(o) fract(sin(dot(i+o,vec3(12.9898,78.233,37.719)))*43758.5453)
return mix(mix(mix(Q(vec3(0)),Q(vec3(1,0,0)),f.x),mix(Q(vec3(0,1,0)),Q(vec3(1,1,0)),f.x),f.y),mix(mix(Q(vec3(0,0,1)),Q(vec3(1,0,1)),f.x),mix(Q(vec3(0,1,1)),Q(vec3(1)),f.x),f.y),f.z);}
float screen(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float dotAt(vec2 p,vec2 c,float r,float w){return 1.-smoothstep(r-w,r+w,length(p-c));}`,
      )
      .replace(
        '#include <color_fragment>',
        `float ink=step(dot(vC.rgb,vec3(1.)),.06),K=floor(vC.w+.001),R=fract(vC.w);vec3 nl=normalize(vM),bc=vC.rgb*(1.+(fract(R*91.)-.5)*.10);float fw=length(fwidth(vL))+1e-4,near=clamp(.07/fw,0.,1.),shade=1.,rough=.19-.07*ink;vec3 glow=vec3(0.);
if(vU.z<.01){vec3 a=abs(vL),sd=vH-a,side=1.-step(.5,abs(vM)),k=clamp(1.-sd/.075,0.,1.)*side;nl=normalize(nl+sign(vL)*k*k*near+(fract(vec3(R*17.,R*31.,R*57.))-.5)*.05*side+side*.012*sin(vL.yzx*2.6+R*40.));
 vec3 e3=mix(vec3(9.),sd,side);float e=min(e3.x,min(e3.y,e3.z));shade*=mix(.93,mix(.42,1.,smoothstep(-.01,.045,e)),near);
 if(vM.y>.5&&vX.x>.5){vec2 q=fract(vL.xz+vH.xz+.012)-.5;shade*=mix(1.,mix(.62,1.,smoothstep(.27,.46,length(q))),near);}
 if(vM.y<-.5&&K!=3.){vec2 h=vH.xz-a.xz;float w=min(h.x,h.y);vec2 q=fract(vL.xz+vH.xz+.012+.5)-.5;float tube=smoothstep(.05,.0,abs(length(q)-.33))*step(.55,w);shade*=mix(mix(.28,.8,tube),1.,1.-smoothstep(.14,.18,w));}
 if(K==4.&&vM.z>.5){vec2 p=vL.xy;float w=fw*.8;for(float s=-1.;s<2.;s+=2.){float o=dotAt(p,vec2(s*.45,.12),.30,w);bc=mix(bc,vec3(.95),o);bc=mix(bc,vec3(.008),dotAt(p,vec2(s*.41,.10),.19,w));bc=mix(bc,vec3(1.),dotAt(p,vec2(s*.41+.06,.18),.06,w));}bc=mix(bc,vec3(.008),(1.-smoothstep(.02,.02+w,abs(length(p-vec2(0.,-.22))-.10)))*step(p.y,-.22));}
}else{vec2 q=vL.xz-vU.xy;float l=max(length(q),.001);vec3 o=vec3(q.x,0.,q.y)/l;if(vM.y>.5){float k=clamp(1.-(vU.z-l)/.06,0.,1.);nl=normalize(nl+o*k*k*near);}else{nl=o;shade*=mix(.9,mix(.55,1.,smoothstep(0.,.09,vL.y-vH.y+(vU.z>.31?9.:0.))),near);}}
if(K>4.&&vM.y>.5){vec4 F=K==5.?uBotch:uFetch;vec2 big=vH.xz,p=vec2(vL.x,-vL.z)/big.y,e;float side=big.x/big.y,w=fw/big.y;
 float edge=screen(p,vec2(side,1.)-.1,.42);bc=mix(vec3(.02,.021,.026),vec3(.012,.03,.036)*(1.+.8*p.y),1.-smoothstep(-w,w,edge));rough=mix(.3,.06,step(edge,0.));
 e=p-vec2(F.x*side*.2,-F.y*.22+.08);e.x=abs(e.x)-side*.36;float o;
 if(F.w>.5){o=abs(e.y-.16+abs(e.x)*1.15)-.12;o=max(o,abs(e.x)-.32);}else o=screen(e,vec2(.17,max(.05,.4*F.z)),min(.15,.05+.2*F.z));
 float lit=1.-smoothstep(-w,w,o);vec2 m=p-vec2(F.x*side*.1,-.52);float s=max(abs(m.y-.35*m.x*m.x*(F.w>.5?4.:2.))-.05,abs(m.x)-(F.w>.5?.3:.17));if(K==5.)lit=max(lit,1.-smoothstep(-w,w,s));glow=vec3(.80,1.,.93)*lit*1.15;shade=1.;}
if(K==3.&&(vM.y<-.5||(vM.y<.5&&dot((viewMatrix*vec4(turn(vQ,vec3(0,1,0)),0.)).xyz,vViewPosition)<0.)))bc=vec3(.010,.011,.014)*(1.+R*.6);
${fine ? 'float sm=n3(vL*1.7+R*60.);rough+=.16*smoothstep(.52,.8,sm);{vec2 p=(abs(vM.y)>.5?vL.xz:vL.xy+vL.z)-vec2(R-.5,.1);float d=length(p*vec2(1.,1.35));if(fract(R*7.)>.72&&d<.42)rough+=.16*(.5+.5*sin((d+.03*sin(p.x*22.))*150.))*near*smoothstep(.42,.25,d);}rough+=.10*step(.93,n3(vL*vec3(3.,40.,3.)+R*9.))*near;' : ''}
if(K==1.){vec3 v=normalize(vViewPosition);float f=pow(1.-abs(dot(normalize(vNormal),v)),2.);glow=bc*(.30+.7*f)*shade;bc*=.55;rough=.07;}
if(K==2.){float b=smoothstep(-.1,.7,sin(uT*2.6-vX.y*.42));glow=bc*(.75+2.6*b)*mix(.6,1.,shade);bc*=.5;rough=.1;}
diffuseColor.rgb=bc;`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(rough+(1.-near)*.10,.04,1.);')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(turn(vQ,nl),0.)).xyz);')
      .replace(
        '#include <lights_fragment_end>',
        '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=shade;reflectedLight.indirectSpecular*=shade*shade;reflectedLight.directDiffuse*=mix(1.,shade,.55);reflectedLight.directSpecular*=shade;',
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;',
      );
  };
  m.customProgramCacheKey = () => 'plastic' + fine;
  return m;
}
const shadow = () => {
  const m = new T.MeshDepthMaterial();
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n' + HEAD)
      .replace('#include <begin_vertex>', 'vec3 transformed=turn(iQ,position*iP.w)+iP.xyz;');
  };
  m.customProgramCacheKey = () => 'plasticshade';
  return m;
};

// all the bricks of one shape. P, Q and C are windows onto the arrays that hold the whole box
export function heap(scene, material, t, P, Q, C, phone) {
  const [w, d, h, top] = TYPES[t],
    n = P.length / 4,
    g = shape(w, d, h, top, phone ? 8 : 10),
    s = shape(w, d, h, top, 5, { studs: top === 1 && !phone }),
    at = [P, Q, C].map((a) => {
      const b = new T.InstancedBufferAttribute(a, 4);
      b.setUsage(T.DynamicDrawUsage);
      return b;
    });
  for (const x of [g, s]) {
    ['iP', 'iQ', 'iC'].forEach((k, i) => x.setAttribute(k, at[i]));
    x.instanceCount = n;
  }
  const mesh = new T.Mesh(g, material),
    cast = new T.Mesh(s, material);
  mesh.frustumCulled = cast.frustumCulled = false;
  mesh.receiveShadow = true;
  cast.castShadow = true;
  cast.customDepthMaterial = shadow();
  const all = s.index.count;
  cast.onBeforeShadow = () => s.setDrawRange(0, all);
  cast.onBeforeRender = () => s.setDrawRange(0, 0);
  scene.add(mesh, cast);
  return {
    mesh,
    cast,
    touch() {
      at[0].needsUpdate = at[1].needsUpdate = true;
    },
    colour() {
      at[2].needsUpdate = true;
    },
  };
}
// the green plate everything stands on. Gives back what has to turn when it turns
export function plate(scene, material, x0, z0, w, d, c, phone) {
  const one = (g, P, C) => {
    const n = P.length / 4,
      Q = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) Q[i * 4 + 3] = 1;
    [
      ['iP', P],
      ['iQ', Q],
      ['iC', C],
    ].forEach(([k, a]) => g.setAttribute(k, new T.InstancedBufferAttribute(a, 4)));
    g.instanceCount = n;
    const m = new T.Mesh(g, material);
    m.frustumCulled = false;
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  const slab = one(
    shape(w, d, 0.32, 1, 12, { studs: false }),
    new Float32Array([x0 + w / 2, -0.16, z0 + d / 2, 1]),
    new Float32Array([...c, 0.5]),
  );
  const P = [],
    C = [];
  for (let z = 0; z < d; z++)
    for (let x = 0; x < w; x++) {
      P.push(x0 + x + 0.5, -0.16, z0 + z + 0.5, 1);
      C.push(...c, 0.5);
    }
  return [
    slab,
    one(shape(1, 1, 0.32, 1, phone ? 6 : 8, { box: false }), new Float32Array(P), new Float32Array(C)),
  ];
}
