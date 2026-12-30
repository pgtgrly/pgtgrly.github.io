/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the light meets: skin whose colour comes from the reaction on it, hair rooted in that skin, wet eyes, and the studio around them.
import * as T from './kit/three.min.js';
import { reflection } from './kit/mirror.js';

export const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const COMMON = `
mat3 turn(vec3 a,float t){float c=cos(t),s=sin(t),k=1.-c;return mat3(c+a.x*a.x*k,a.y*a.x*k+a.z*s,a.z*a.x*k-a.y*s,a.x*a.y*k-a.z*s,c+a.y*a.y*k,a.z*a.y*k+a.x*s,a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,c+a.z*a.z*k);}
float vh1(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(vh1(i),vh1(i+vec3(1,0,0)),f.x),mix(vh1(i+vec3(0,1,0)),vh1(i+vec3(1,1,0)),f.x),f.y),mix(mix(vh1(i+vec3(0,0,1)),vh1(i+vec3(1,0,1)),f.x),mix(vh1(i+vec3(0,1,1)),vh1(i+vec3(1)),f.x),f.y),f.z);}
`;
// Round grains packed together. x: how far from the middle of the nearest one, y: its own number. sG gathers which way the skin slopes there, so the light can roll over each.
const CELLS = `vec3 sG=vec3(0.);float sC=1.;vec3 ch(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5453);}
vec2 grains(vec3 p,float s,float j,float k){p*=s;vec3 i=floor(p-.5),f=p-i,b=vec3(0.);float a=9.,id=0.;for(int q=0;q<8;q++){vec3 g=vec3(q&1,q>>1&1,q>>2);vec3 r=g+.5+(ch(i+g)-.5)*j-f;float d=dot(r,r);if(d<a){a=d;b=r;id=vh1(i+g+.5);}}sG+=b*s*k;return vec2(sqrt(a),id);}
void rough(vec3 p,vec3 s,float k){vec3 q=p*s;float a=vn(q);sG+=vec3(vn(q+vec3(.2,0.,0.))-a,vn(q+vec3(0.,.2,0.))-a,vn(q+vec3(0.,0.,.2))-a)*5.*s*k;}
`;
/* pose: GLSL that moves a resting point p by the weights w and may turn n. coat: GLSL that sets c (and may set ro, bump h) from the base colour, the pattern a, the mask k, the resting place R. */
/* lib: helpers for the pose; head: helpers for the coat; own: uniforms it declares itself; trim: how much of a hair rooted at R is left, 0 to 1 */
export function hide({
  pose = '',
  lib = '',
  coat = '',
  head = '',
  own = [],
  trim = '',
  uniforms = {},
  sheen = 0,
  gloss = 0,
  relief = 0,
  key = '',
  irid = 0,
}) {
  const U = { uT: { value: 0 }, uBreath: { value: 0 }, ...uniforms },
    decl = Object.entries(U)
      .filter(([n]) => !own.includes(n))
      .map(
        ([n, u]) =>
          `uniform ${u.value.isVector4 ? 'vec4' : u.value.isVector3 || u.value.isColor ? 'vec3' : u.value.isVector2 ? 'vec2' : 'float'} ${n};`,
      )
      .join('');
  const POSE = COMMON + decl + lib + `void pose(inout vec3 p,inout vec3 n,vec4 w){${pose}}`,
    COAT =
      decl +
      COMMON +
      (relief ? CELLS : '') +
      head +
      `void coatOf(inout vec3 c,inout float ro,inout float h,float a,float k,vec3 R,vec4 w){${coat}}`;
  const skin = new T.MeshPhysicalMaterial({
    roughness: 0.6,
    clearcoat: gloss,
    clearcoatRoughness: 0.22,
    iridescence: irid,
    iridescenceIOR: 1.6,
    iridescenceThicknessMinimum: 180,
    iridescenceThicknessMaximum: 420,
  });
  if (sheen) {
    skin.sheen = sheen;
    skin.sheenRoughness = 0.55;
    skin.sheenColor = new T.Color(1, 0.95, 0.85);
  }
  skin.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\nattribute vec4 aB,aW;attribute float aO,aA,aK;varying vec4 vB,vWt;varying vec3 vR;varying float vO,vA,vKk;${POSE}`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        'vec3 PP=position,objectNormal=normalize(normal);pose(PP,objectNormal,aW);',
      )
      .replace(
        '#include <begin_vertex>',
        'vec3 transformed=PP;vB=vec4(aB.rgb*aB.rgb,aB.a);vWt=aW;vR=position;vO=aO;vA=aA;vKk=aK;',
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec4 vB,vWt;varying vec3 vR;varying float vO,vA,vKk;float sR,sH;${COAT}`,
      )
      .replace(
        '#include <color_fragment>',
        'vec3 sc=vB.rgb;sR=vB.a;sH=0.;coatOf(sc,sR,sH,vA,vKk,vR,vWt);diffuseColor.rgb=sc;',
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(sR,.04,1.);')
      .replace(
        '#include <normal_fragment_maps>',
        relief
          ? `{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),rx=dFdx(vR),ry=dFdy(vR);sG*=smoothstep(.05,.014,length(rx)+length(ry));float hx=dot(sG,rx),hy=dot(sG,ry);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2)*${relief.toFixed(4)});}`
          : '',
      )
      .replace(
        '#include <lights_physical_fragment>',
        '#include <lights_physical_fragment>' + (relief && gloss ? '\nmaterial.clearcoat*=sC;' : ''),
      )
      .replace(
        '#include <lights_fragment_end>',
        '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=vO*vO;reflectedLight.indirectSpecular*=vO;reflectedLight.directDiffuse*=mix(.35,1.,vO);',
      );
  };
  skin.customProgramCacheKey = () => 'skin' + key;
  const shade = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  shade.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec4 aW;${POSE}`)
      .replace('#include <begin_vertex>', 'vec3 transformed=position,nn=normal;pose(transformed,nn,aW);');
  };
  shade.customProgramCacheKey = () => 'shade' + key;
  // hair: a ribbon for each root, bent along the coat, thin at the tip
  const wide = { value: 1 },
    hand = { value: new T.Vector4() },
    push = { value: V3() };
  const fur = new T.MeshPhysicalMaterial({
    roughness: 0.62,
    side: T.DoubleSide,
    sheen: sheen ? 0.6 : 0,
    sheenRoughness: 0.5,
  });
  fur.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\nattribute vec4 iP,iN,iD,iC,iW;attribute float iA;varying vec4 vB,vWt;varying vec3 vR;varying float vA,vKk,vL,vAo,vS;${POSE}${trim ? head + `float trimOf(vec3 R){${trim}}` : ''}`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        `float t=position.y,rnd=iD.w*2.;vec3 N0=normalize(iN.xyz),D=normalize(iD.xyz);float LL=iP.w${trim ? '*trimOf(iP.xyz)' : ''};float lift=mix(.62,.18,t);vec3 q=iP.xyz-N0*LL*.06+(D*t*(1.-lift*.25)+N0*(t*.62-t*t*.34))*LL;vec3 wv=vec3(vn(iP.xyz*9.)-.5,vn(iP.xyz*9.+7.)-.5,vn(iP.xyz*9.+13.)-.5);q+=(wv*.55+(vec3(fract(rnd*17.),fract(rnd*31.),fract(rnd*53.))-.5)*.22)*LL*t*t;vec3 hd=iP.xyz-uHand.xyz;float hh=exp(-dot(hd,hd)*7.)*uHand.w;q+=(uPush*.9-N0*.45)*hh*LL*t;vec3 nn=N0;pose(q,nn,iW);
vec3 q2=iP.xyz+D*.01,n2=N0;pose(q2,n2,iW);vec3 q3=iP.xyz;vec3 n3=N0;pose(q3,n3,iW);vec3 dir=normalize(q2-q3);vec3 eye=normalize((inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-q);vec3 sd=normalize(cross(dir+nn*.35,eye));q+=sd*position.x*(1.-t*.86)*(.0055+.0035*fract(rnd*7.))*clamp(LL*7.5,.5,1.25)*uWide;vec3 objectNormal=normalize(nn*1.+sd*position.x*.55-dir*(.15-.35*t)+wv*.5);`,
      )
      .replace(
        '#include <begin_vertex>',
        'vec3 transformed=q;vB=vec4(iC.rgb*iC.rgb,.6);vKk=iC.a;vWt=iW;vR=iP.xyz;vA=iA;vL=t;vAo=iN.w*2.;vS=rnd;',
      );
    sh.uniforms.uWide = wide;
    sh.uniforms.uHand = hand;
    sh.uniforms.uPush = push;
    sh.vertexShader = 'uniform float uWide;uniform vec4 uHand;uniform vec3 uPush;\n' + sh.vertexShader;
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec4 vB,vWt;varying vec3 vR;varying float vA,vKk,vL,vAo,vS;${COAT}`,
      )
      .replace(
        '#include <color_fragment>',
        'vec3 sc=vB.rgb;float ro=.6,hh=0.;coatOf(sc,ro,hh,vA,vKk,vR,vWt);diffuseColor.rgb=sc*(.82+.42*fract(vS*91.7))*mix(.5,1.16,smoothstep(.0,.75,vL));',
      )
      .replace(
        '#include <lights_fragment_end>',
        '#include <lights_fragment_end>\nfloat fo=vAo*mix(.45,1.,vL);reflectedLight.indirectDiffuse*=fo;reflectedLight.indirectSpecular*=fo*.6;reflectedLight.directDiffuse*=mix(.45,1.,fo);',
      );
  };
  fur.customProgramCacheKey = () => 'fur' + key;
  return { U, skin, fur, shade, wide, hand, push };
}
export function body(d, H, { cast = true } = {}) {
  // the parts a worker sends back, made into something to draw
  const g = new T.BufferGeometry(),
    A = (n, a, s, norm = false) => g.setAttribute(n, new T.BufferAttribute(a, s, norm));
  A('position', d.P, 3);
  A('normal', d.nor, 4, true);
  A('aB', d.base, 4, true);
  A('aW', d.wts, 4, true);
  A('aO', d.ao, 1, true);
  A('aK', d.mk, 1, true);
  A('aA', new Uint8Array(d.P.length / 3), 1, true);
  g.setIndex(new T.BufferAttribute(d.I, 1));
  g.attributes.aA.setUsage(T.DynamicDrawUsage);
  g.computeBoundingSphere();
  const G = new T.Group(),
    m = new T.Mesh(g, H.skin);
  m.customDepthMaterial = H.shade;
  m.castShadow = cast;
  m.receiveShadow = true;
  m.frustumCulled = false;
  // the end of the list of sides is a plainer skin, for the shadow
  g.setDrawRange(0, d.seen);
  m.onBeforeShadow = () => g.setDrawRange(d.seen, d.I.length - d.seen);
  m.onAfterShadow = () => g.setDrawRange(0, d.seen);
  G.add(m);
  let f = null;
  if (d.hp) {
    const h = new T.InstancedBufferGeometry(),
      n = d.hp.length / 4,
      S = 2,
      p = [],
      I = [];
    for (let i = 0; i <= S; i++) {
      const t = i / S;
      if (i < S) p.push(-1, t, 0, 1, t, 0);
      else p.push(0, 1, 0);
    }
    for (let i = 0; i < S - 1; i++) {
      const a = i * 2;
      I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    I.push(S * 2 - 2, S * 2 - 1, S * 2);
    h.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    h.setIndex(I);
    const B = (k, a, s, norm) => h.setAttribute(k, new T.InstancedBufferAttribute(a, s, norm));
    B('iP', d.hp, 4, false);
    B('iN', d.hn, 4, true);
    B('iD', d.hd, 4, true);
    B('iC', d.hc, 4, true);
    B('iW', d.hw, 4, true);
    B('iA', new Uint8Array(n), 1, true);
    h.attributes.iA.setUsage(T.DynamicDrawUsage);
    h.instanceCount = n;
    f = new T.Mesh(h, H.fur);
    f.frustumCulled = false;
    f.receiveShadow = true;
    G.add(f);
  }
  return {
    group: G,
    mesh: m,
    fur: f,
    skin(a, h) {
      g.attributes.aA.array.set(a);
      g.attributes.aA.needsUpdate = true;
      if (f && h) {
        f.geometry.attributes.iA.array.set(h);
        f.geometry.attributes.iA.needsUpdate = true;
      }
    },
  };
}

/* an eye. kind: colours of the iris, how wide the iris and the pupil are, slit or round */
export function eyeball(
  r,
  {
    inner = '#e8c04a',
    outer = '#6f7a22',
    iris = 0.62,
    pupil = 0.24,
    slit = 0,
    white = '#1a1210',
    ring = '#120b08',
  } = {},
) {
  const U = {
      uPupil: { value: pupil },
      uIn: { value: new T.Color(inner) },
      uOut: { value: new T.Color(outer) },
      uWhite: { value: new T.Color(white) },
      uRing: { value: new T.Color(ring) },
    },
    m = new T.MeshPhysicalMaterial({
      roughness: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.25,
    });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vD;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=normalize(position);');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vD;uniform float uPupil;uniform vec3 uIn,uOut,uWhite,uRing;float eh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float en(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(eh(i),eh(i+vec2(1,0)),f.x),mix(eh(i+vec2(0,1)),eh(i+vec2(1)),f.x),f.y);}`,
      )
      .replace(
        '#include <color_fragment>',
        `vec3 d=normalize(vD);float a=acos(clamp(d.z,-1.,1.)),I=${iris.toFixed(3)},th=atan(d.y,d.x),q=a/I;float pr=${slit ? `length(vec2(d.x*mix(4.2,1.3,clamp(uPupil/I*1.4-.2,0.,1.)),d.y*mix(.75,1.1,clamp(uPupil/I,0.,1.))))` : 'a'};
float fib=en(vec2(th*26.,q*3.))*.6+en(vec2(th*61.,q*5.+3.))*.4;vec3 ir=mix(uIn,uOut,smoothstep(.25,1.,q+(fib-.5)*.5));ir*=.55+.95*fib;ir=mix(ir,uIn*1.4,smoothstep(.13,.0,abs(q-uPupil/I-.13))*.5);ir=mix(ir,uRing,smoothstep(.8,1.,q));vec3 ec=mix(ir,uWhite,smoothstep(.97,1.04,q));ec=mix(vec3(.004),ec,smoothstep(uPupil-.012,uPupil+.02,pr));ec*=mix(.35,1.,smoothstep(.75,.1,d.y));diffuseColor.rgb=ec;`,
      );
  };
  const e = new T.Mesh(new T.SphereGeometry(r, 48, 32), m);
  e.castShadow = false;
  e.receiveShadow = true;
  e.U = U;
  return e;
}

/* Lids: a thin shell that starts at the edge of an almond opening and runs back into the socket. shut(k) closes them. */
export function eyelids(E, s, { edge = '#0a0706', skin = '#d6a45c', out = 1.62 } = {}) {
  const n = 28,
    m = 9,
    r = E.r * 1.045,
    g = new T.BufferGeometry(),
    P = new Float32Array((n + 1) * (m + 1) * 2 * 3),
    C = new Float32Array(P.length),
    I = [],
    a = new T.Color(edge),
    b = new T.Color(skin),
    q = new T.Color();
  for (let L = 0; L < 2; L++)
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const o = L * (n + 1) * (m + 1) + j * (n + 1) + i;
        q.copy(a).lerp(b, T.MathUtils.smoothstep(j / m, 0.3, 0.62));
        C[o * 3] = q.r;
        C[o * 3 + 1] = q.g;
        C[o * 3 + 2] = q.b;
        if (i < n && j < m)
          L
            ? I.push(o, o + 1, o + n + 1, o + 1, o + n + 2, o + n + 1)
            : I.push(o, o + n + 1, o + 1, o + 1, o + n + 1, o + n + 2);
      }
  g.setAttribute('position', new T.BufferAttribute(P, 3));
  g.setAttribute('color', new T.BufferAttribute(C, 3));
  g.setIndex(I);
  const M = new T.Mesh(
    g,
    new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.62, side: T.DoubleSide }),
  );
  M.position.set(s * E.at[0], E.at[1], E.at[2]);
  M.rotation.set(0, s * E.yaw, s * E.tilt, 'YXZ');
  let last = -1;
  M.shut = (k) => {
    if (Math.abs(k - last) < 0.004) return;
    last = k;
    const [w, up, dn] = E.open;
    for (let L = 0; L < 2; L++)
      for (let j = 0; j <= m; j++)
        for (let i = 0; i <= n; i++) {
          const o = (L * (n + 1) * (m + 1) + j * (n + 1) + i) * 3,
            x = (i / n) * 2 - 1,
            h = 1 - x * x,
            y = L ? -dn * h * (1 - k * 0.12) : up * h * (1 - k) - dn * h * k * 0.86,
            px = x * w * s,
            l = Math.hypot(px, y),
            A = Math.asin(Math.min(1, l)),
            B = Math.atan2(L ? Math.min(y, -1e-3) : Math.max(y, 1e-3 - 1), px),
            far = Math.atan2(L ? -Math.max(0.02, h) : Math.max(0.02, h), x * 1.02 * s),
            t = j / m,
            ang = A + (out - A) * t,
            th = B + Math.atan2(Math.sin(far - B), Math.cos(far - B)) * t,
            R = r * (1 + (j === 0 ? -0.03 : j === 1 ? 0.035 : 0.02) + Math.max(0, t - 0.5) * 0.42);
          P[o] = R * Math.sin(ang) * Math.cos(th);
          P[o + 1] = R * Math.sin(ang) * Math.sin(th);
          P[o + 2] = R * Math.cos(ang);
        }
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
  };
  M.shut(0);
  return M;
}

/* the studio: big soft lamps, seen only as reflections, and paper that takes a shadow */
export function studio(r, back, { key = 1, fill = 1, rim = 1 } = {}) {
  // light from the paper comes back up onto the animal
  const s = new T.Scene(),
    B = new T.Color(back),
    box = (w, h, x, y, z, c, k) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }),
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
  s.add(
    new T.Mesh(
      new T.SphereGeometry(30, 24, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        uniforms: { c: { value: B } },
        vertexShader:
          'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 d;uniform vec3 c;void main(){vec3 n=normalize(d);float b=smoothstep(.35,-.75,n.z),f=smoothstep(.1,-.8,n.y);gl_FragColor=vec4(c*(b*.7+f*.3)+vec3(.06),1.);}',
      }),
    ),
  );
  box(9, 7, -7, 8, 7, '#fff6ea', 8.5 * key);
  box(3, 11, 10, 2, 3, '#eef4ff', 5 * rim);
  box(8, 2.4, 1.5, 11, -5, '#ffffff', 7 * rim);
  box(5, 5, 3, 0, 13, '#ffffff', 1.1 * fill);
  const t = reflection(r, s, 0.025, 0.1, 100, { size: 128 });
  for (const box of s.children) {
    box.geometry.dispose();
    box.material.dispose();
  }
  return t;
}
export function paper(w, h, z, dark = 0.42) {
  const m = new T.ShaderMaterial({
    lights: true,
    transparent: true,
    depthWrite: false,
    uniforms: T.UniformsUtils.merge([T.UniformsLib.lights, { uK: { value: dark } }]),
    vertexShader:
      '#include <common>\n#include <shadowmap_pars_vertex>\nvoid main(){\n#include <beginnormal_vertex>\n#include <defaultnormal_vertex>\n#include <begin_vertex>\n#include <project_vertex>\n#include <worldpos_vertex>\n#include <shadowmap_vertex>\n}',
    fragmentShader:
      'uniform float uK;\n#include <common>\n#include <packing>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\nvoid main(){float s=1.-getShadowMask();gl_FragColor=vec4(0.,0.,0.,s*uK);}',
  });
  const o = new T.Mesh(new T.PlaneGeometry(w, h), m);
  o.position.z = z;
  o.receiveShadow = true;
  o.renderOrder = -5;
  return o;
}
export function lamp(x, y, z, k, size = 8, map = 1024, soft = 7) {
  const l = new T.DirectionalLight('#fff3e2', k);
  l.position.set(x, y, z);
  l.castShadow = true;
  l.shadow.mapSize.set(map, map);
  const c = l.shadow.camera;
  c.left = c.bottom = -size;
  c.right = c.top = size;
  c.near = 1;
  c.far = 40;
  l.shadow.bias = -0.0008;
  l.shadow.normalBias = 0.035;
  l.shadow.radius = soft;
  return l;
}
