/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Every animal on the page comes from one rig. A species is a handful of distance functions, some lengths and a palette.
// The legs are solved on the graphics card for each animal: a tripod gait, feet that stay where they land, knees that bend to suit.
import * as T from './kit/three.min.js';
import { STRIDE, DUTY, SPECIES } from './species.js';
import { growInsect, buildWings, LEVELS } from './body.js';
import { levels, thrifty } from './lighter.js';

/* ---------- posing, on the graphics card ---------- */
const INSTANCE = `attribute vec4 iPS,iQ,iA,iB,iC,iD;
vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}
vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
uniform float uTime;`;
const POSE = `${INSTANCE}
attribute vec4 aCol;attribute vec3 aKind;varying vec4 vCol;varying vec3 vRest;varying vec3 vMat;varying float vUnder;
uniform vec3 uHip[3],uFoot[3],uSeg[3],uNeck,uWaist,uJaw,uScapeAt;uniform vec2 uAnt;
void tubeAt(vec3 a,vec3 b,vec3 p,vec3 n,inout vec3 P,inout vec3 N){vec3 d=b-a;float l=max(length(d),1e-4);d/=l;vec3 r=abs(d.y)>.96?vec3(0,0,1):vec3(0,1,0);vec3 s=normalize(cross(r,d)),u=cross(d,s);P=a+d*l*p.z+s*p.x+u*p.y;N=normalize(s*n.x+u*n.y+d*n.z);}
void insect(vec3 p,vec3 n,out vec3 P,out vec3 N){
  float part=aKind.x,ph=iA.x,go=iA.y,sd=iA.z,tuck=iA.w,t=uTime+sd*37.;P=p;N=n;vRest=p;vCol=aCol;vCol.rgb*=iC.rgb;vCol.rgb=mix(vCol.rgb,vec3(.82,.7,.5),iD.w*(1.-step(.5,aKind.y)*step(aKind.y,1.5)*.85));vCol.a=max(vCol.a,iD.w*.8);vMat=vec3(aKind.y,aKind.z,part);
  float bob=go*.008*sin(ph*12.566+1.)+.003*sin(t*1.3)*(1.-go);
  if(part>19.5){int k=int(part+.5)-20,leg=k/4,seg=k-leg*4,pair=leg/2;float side=leg-pair*2==0?1.:-1.;vRest=vec3(p.xy,p.z*.25+float(k)*.37);
    float g=mod(float(pair)+(side>0.?0.:1.),2.),q=fract(ph+.5*g+.04*float(pair)),off,up=0.;
    if(q<${DUTY})off=.5-q/${DUTY};else{float s=(q-${DUTY})/${(1 - DUTY).toFixed(3)};off=-.5+s*s*(3.-2.*s);up=sin(3.1416*s);}
    vec3 hip=uHip[pair]*vec3(side,1,1);hip.y+=bob;vec3 rest=uFoot[pair]*vec3(side,1,1);rest.xz*=1.+.07*sin(sd*91.+float(k-seg)*3.3);vec3 foot=rest+vec3(0,up*.075*go,off*${STRIDE.toFixed(3)}*go);
    float fid=(1.-go)*smoothstep(.93,1.,sin(t*.9+float(leg)*2.1));foot+=vec3(0,.05,.05)*fid*sin(t*9.);
    vec3 curl=hip+vec3(side*(.09+.03*float(pair)),-.13-.03*sin(sd*40.+float(leg)),(1.-float(pair))*.1);foot=mix(foot,curl,tuck);
    vec3 o=foot-hip;o.y=0.;o=normalize(o+vec3(side*1e-3,0,0));float tar=uSeg[pair].z;vec3 ank=foot-o*tar*.9+vec3(0,tar*.34,0);if(tuck>.0)ank=mix(ank,foot+vec3(side*.05,tar*.6,0),tuck);
    vec3 c=hip+normalize(o*.75+vec3(0,-.55,0))*.05,d=ank-c;float a=uSeg[pair].x,b=uSeg[pair].y,l=clamp(length(d),abs(a-b)+.02,(a+b)*.998);d=normalize(d);ank=c+d*l;float x=(a*a-b*b+l*l)/(2.*l),h=sqrt(max(a*a-x*x,0.));vec3 w=vec3(o.x*.25,1.,o.z*.25);w=normalize(w-d*dot(w,d));vec3 knee=c+d*x+w*h;
    if(seg==0)tubeAt(hip,c,p,n,P,N);else if(seg==1)tubeAt(c,knee,p,n,P,N);else if(seg==2)tubeAt(knee,ank,p,n,P,N);else tubeAt(ank,foot,p,n,P,N);
  }else{
    if(part>8.5){float br=1.+.012*sin(t*2.1);vec3 c=p-uWaist;c*=br;c.xy*=1.+iC.w;c.z*=1.+iC.w*.9;P=uWaist+rx(c,iB.w);N=rx(n,iB.w);}
    else if(part>7.5){vec3 c=p-uWaist*vec3(1,1,.4);P=uWaist*vec3(1,1,.4)+rx(c,iB.w*.5);N=rx(n,iB.w*.5);}
    else if(part>.5){
      float side=mod(part,2.)<.5?1.:-1.;
      if(part>5.5||part>3.5){float touch=iD.z;vec3 at=uScapeAt*vec3(side,1,1);float a1=side*(.78+.22*sin(t*2.1+side)-.5*touch),e1=.42+.2*sin(t*1.7+side*2.);vec3 d1=vec3(sin(a1)*cos(e1),sin(e1),cos(a1)*cos(e1)),el=at+d1*uAnt.x;
        if(part<5.5)tubeAt(at,el,p,n,P,N);else{float q=p.z,a2=side*(.12+.42*sin(t*2.6+side*1.3)*(1.-.6*touch))-side*.25*q*.5,e2=-.62+.3*sin(t*3.1+side*2.2)-.5*q+touch*.45;vec3 d2=vec3(sin(a2)*cos(e2),sin(e2),cos(a2)*cos(e2));vec3 mid=el+d2*uAnt.y*q;vec3 r=normalize(cross(vec3(0,1,0),d2)),u=cross(d2,r);P=mid+r*p.x+u*p.y;N=normalize(r*n.x+u*n.y+d2*n.z);}vRest=vec3(p.xy,p.z*.3+part);}
      else if(part>1.5){vec3 at=uJaw*vec3(side,1,1);float o=side*(iB.z+.05*sin(t*1.9)*step(iB.z,.6));P=at+ry(p-at,o);N=ry(n,o);}
      float yaw=iB.x+.1*sin(t*.7)*(1.-go*.6),pit=iB.y+.05*sin(t*1.1);P=uNeck+ry(rx(P-uNeck,-pit),yaw);N=ry(rx(N,-pit),yaw);}
    P.y+=bob;}
  vUnder=smoothstep(-.9,.35,N.y);P=qrot(iQ,P)*iPS.w+iPS.xyz;N=qrot(iQ,N);}
`;
const SURFACE = `varying vec4 vCol;varying vec3 vRest;varying vec3 vMat;varying float vUnder;uniform float uRough,uShine;
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cells(vec3 p){p-=.5;vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=0;x<=1;x++)for(int y=0;y<=1;y++)for(int z=0;z<=1;z++){vec3 g=vec3(x,y,z),o=vec3(h31(i+g),h31(i+g+7.3),h31(i+g+13.7))*.6-.3,r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(b)-sqrt(a);}
vec3 bump(vec3 n,vec2 dh,vec3 v){vec3 sx=dFdx(v),sy=dFdy(v),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);vec3 g=sign(det)*(dh.x*r1+dh.y*r2);return normalize(abs(det)*n-g);}
float skin(vec3 p){return (min(cells(p*150.)*1.5,.55)*uRough+.5*vn(p*210.)+.5*vn(p*60.))*.0009;}
float facet(vec3 p){return min(cells(p*420.)*2.,.55)*.0011;}`;
const time = { value: 0 };
export const insectClock = time;
function dress(mat, s, fine) {
  const v = (a) => new T.Vector3(...a),
    u = {
      uTime: time,
      uHip: { value: s.hip.map(v) },
      uFoot: { value: s.foot.map(v) },
      uSeg: { value: s.seg.map(v) },
      uNeck: { value: v(s.neck) },
      uWaist: { value: v(s.waist) },
      uJaw: { value: v(s.jaw) },
      uScapeAt: { value: v(s.scapeAt) },
      uAnt: { value: new T.Vector2(s.scape, s.fun) },
      uRough: { value: s.rough },
      uShine: { value: s.shine },
    };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + POSE)
      .replace(
        '#include <beginnormal_vertex>',
        'vec3 wP,wN;insect(position,normal,wP,wN);vec3 objectNormal=wN;',
      )
      .replace(
        '#include <begin_vertex>',
        mat.isMeshDepthMaterial
          ? 'vec3 wP,wN;insect(position,normal,wP,wN);vec3 transformed=wP;'
          : 'vec3 transformed=wP;',
      );
    if (mat.isMeshDepthMaterial) return;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + SURFACE)
      .replace('#include <color_fragment>', `diffuseColor.rgb=vCol.rgb*(.8+.4*vn(vRest*38.));`)
      .replace(
        '#include <roughnessmap_fragment>',
        `float roughnessFactor=uShine+.16*(vn(vRest*70.)-.3)+.1*(1.-vMat.y);if(vMat.x>.5)roughnessFactor=vMat.x>1.5?.38:.07;bool jaw=vMat.z>1.5&&vMat.z<3.5;if(jaw)roughnessFactor=.46;`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        fine
          ? `if(vMat.x<.5){float w=length(fwidth(vRest))*150.,k=1.-smoothstep(.35,1.1,w);if(k>.01){float h=skin(vRest);normal=bump(normal,vec2(skin(vRest+dFdx(vRest))-h,skin(vRest+dFdy(vRest))-h)*k*IPS,-vViewPosition);}}else if(vMat.x<1.5){float w=length(fwidth(vRest))*420.,k=1.-smoothstep(.4,1.2,w);if(k>.01){float h=facet(vRest);normal=bump(normal,vec2(facet(vRest+dFdx(vRest))-h,facet(vRest+dFdy(vRest))-h)*k*IPS,-vViewPosition);}}`
          : '',
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
float ao=vMat.y*mix(.42,1.,vUnder);if(jaw)ao*=.45;reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;
#if NUM_DIR_LIGHTS>0
{vec3 L=directionalLights[0].direction;float back=pow(saturate(dot(-geometryViewDir,L)*.6+.4),3.)*.9+.25*saturate(-dot(normal,L)*.5+.5);vec3 warm=pow(max(vCol.rgb,vec3(.004)),vec3(.62))*vec3(1.25,.8,.45);reflectedLight.directDiffuse+=vCol.a*back*warm*directionalLights[0].color*.2;}
#endif`,
      );
    sh.fragmentShader = sh.fragmentShader.replaceAll('IPS', 'uScale');
    sh.uniforms.uScale = { value: 1 };
    sh.fragmentShader = sh.fragmentShader.replace(
      'uniform float uRough,uShine;',
      'uniform float uRough,uShine,uScale;',
    );
  };
  mat.customProgramCacheKey = () => (mat.isMeshDepthMaterial ? 'insect-depth' : 'insect' + fine) + mat.type;
  return mat;
}

/* ---------- the herd: say where each animal is, every frame, and it picks the right level of detail ---------- */
const F = 24;
class Pool {
  // one species at one level of detail, with the plainer body its shadow is cast from
  constructor(herd, name, level, cap, shapes) {
    this.cap = cap;
    this.n = 0;
    this.data = new Float32Array(cap * F);
    this.buf = new T.InstancedInterleavedBuffer(this.data, F, 1);
    this.buf.setUsage(T.DynamicDrawUsage);
    const s = SPECIES[name],
      g = levels(shapes, new T.InstancedBufferGeometry());
    this.bind(g);
    const fine = level < 2,
      M = level < 3 ? T.MeshPhysicalMaterial : T.MeshStandardMaterial,
      mat = dress(
        new M({
          roughness: s.shine,
          metalness: 0,
          ...(level < 3 ? { clearcoat: 0.3, clearcoatRoughness: 0.32, specularIntensity: 0.8 } : {}),
        }),
        s,
        fine,
      ),
      mesh = (this.mesh = thrifty(new T.Mesh(g, mat)));
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.customDepthMaterial = dress(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }), s, false);
    mesh.visible = false;
    herd.group.add(mesh);
    if (s.wing && name !== 'queen') {
      const w = buildWings(name, level);
      this.bind(w);
      const wm = new T.Mesh(w, wingMaterial(s));
      wm.frustumCulled = false;
      wm.renderOrder = 5;
      wm.visible = false;
      this.wings = wm;
      herd.group.add(wm);
    }
  }
  bind(g) {
    ['iPS', 'iQ', 'iA', 'iB', 'iC', 'iD'].forEach((k, i) =>
      g.setAttribute(k, new T.InterleavedBufferAttribute(this.buf, 4, i * 4)),
    );
  }
  flush() {
    const g = this.mesh.geometry;
    g.instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    if (this.wings) {
      this.wings.geometry.instanceCount = this.n;
      this.wings.visible = this.n > 0;
    }
    if (this.n) {
      this.buf.clearUpdateRanges();
      this.buf.addUpdateRange(0, this.n * F);
      this.buf.needsUpdate = true;
    }
  }
}
function wingMaterial(s) {
  const mat = new T.MeshPhysicalMaterial({
    color: s.wing.wasp ? '#c9a06a' : '#d8c8a8',
    roughness: 0.22,
    metalness: 0,
    transparent: true,
    opacity: 0.34,
    side: T.DoubleSide,
    forceSinglePass: true,
    depthWrite: false,
    iridescence: 1,
    iridescenceIOR: 1.5,
    iridescenceThicknessMinimum: 180,
    iridescenceThicknessMaximum: 420,
    envMapIntensity: 1.4,
  });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = time;
    sh.uniforms.uAt = { value: new T.Vector3(...s.wing.at) };
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
${INSTANCE}
attribute vec3 aKind;uniform vec3 uAt;varying vec2 vW;varying float vHind,vOpen;
void wing(vec3 p,vec3 n,out vec3 P,out vec3 N){float side=mod(aKind.x,2.)<.5?1.:-1.,hind=step(1.5,aKind.x),t=p.x/aKind.y;vW=uv;vHind=hind;float open=iD.x;vOpen=1.+.55*open;float fl=sin(iD.y-hind*.5-t*.7),lift=mix(.05-hind*.03,.12+1.02*fl,open),sweep=mix(1.42-hind*.02,.16+hind*.35+.18*cos(iD.y),open),tw=mix(0.,.5*cos(iD.y-t*.8),open);
vec3 q=p,m=n;q=rx(q,tw);m=rx(m,tw);q=ry(q,sweep);m=ry(m,sweep);q=rz(q,lift+mix(0.,.18*t*t*cos(iD.y),open));m=rz(m,lift);q.x*=side;m.x*=side;P=uAt*vec3(side,1,1)+q+vec3(0,(1.-open)*(.02+.012*side-.012*hind),0);N=m;P=qrot(iQ,P)*iPS.w+iPS.xyz;N=normalize(qrot(iQ,N));}`,
      )
      .replace(
        '#include <beginnormal_vertex>',
        'vec3 wP,wN;wing(position,normal,wP,wN);vec3 objectNormal=wN;',
      )
      .replace('#include <begin_vertex>', 'vec3 transformed=wP;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vW;varying float vHind,vOpen;float ln(float d,float w){float f=fwidth(d)*.9+w;return 1.-smoothstep(f*.45,f,abs(d));}`,
      )
      .replace(
        '#include <color_fragment>',
        `float t=vW.x,v=vW.y;float ve=ln(v-.03,.03);ve=max(ve,ln(v-.28-.1*sin(t*3.),.018));ve=max(ve,ln(v-.55-.12*sin(t*2.6+.4),.016)*step(t,.86));ve=max(ve,ln(v-.8+.1*t,.014)*step(t,.6));ve=max(ve,ln(t-.42-.12*v,.012)*step(v,.6));ve=max(ve,ln(t-.66+.1*v,.012)*step(v,.34));ve=max(ve,ln(t-.24-.06*v,.012)*step(.28,v));float spot=smoothstep(.09,.03,length(vec2((t-.68)*1.,(v-.06)*.35)));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.04,.015),max(ve,spot*.9)*.9);diffuseColor.a=clamp(diffuseColor.a*(.75+.25*sin(t*40.+v*9.))*vOpen+max(ve,spot)*.62,0.,1.);`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
{float back=pow(saturate(dot(-geometryViewDir,directionalLights[0].direction)*.7+.3),4.);reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*(back*1.5+.07)*vOpen;}
#endif`,
      );
  };
  mat.customProgramCacheKey = () => 'wing';
  return mat;
}
export class Herd {
  // hero: how many animals at most are drawn at the finest level, and how many at the next
  constructor(scene, { hero = 3, close = 11, detail = 0 } = {}) {
    this.detail = detail;
    this.wanted = new Map();
    this.group = new T.Group();
    scene.add(this.group);
    this.budget = [hero, hero + close];
    this.caps = [hero, hero + close, 300, 900, 3200];
    // Only two coarse bodies are ever needed again, to cast shadows.
    this.shadows = new Map();
    this.big = [];
    this.pools = new Map();
    this.cam = new T.Vector3();
    this.planes = [];
    this.k = 1;
    this.total = 0;
    this.levels = [400, 180, 75, 30]; // how many pixels long an animal must be for each level
    this.cut = [...this.levels];
  }
  // build a species ahead of time; call between frames
  *ready(name, from = LEVELS - 1, to = this.detail) {
    for (let l = from; l >= to; l--) {
      const key = name + l;
      if (this.pools.has(key)) continue;
      const body = yield* growInsect(name, l);
      if (this.pools.has(key)) continue;
      const set = [body];
      if (l >= 3) this.shadows.set(key, body);
      if (l < LEVELS - 1) {
        const shadow = name + (l < 2 ? 3 : 4);
        set.push(this.shadows.get(shadow));
        if (l === 2 || l === 0) this.shadows.delete(shadow);
      }
      this.pools.set(key, new Pool(this, name, l, this.caps[l], set));
      yield;
    }
  }
  has(name) {
    return this.pools.has(name + (LEVELS - 1));
  }
  begin(camera, height, dt) {
    time.value += dt;
    this.total = 0;
    this.wanted.clear();
    this.big.length = 0;
    for (const p of this.pools.values()) p.n = 0;
    camera.getWorldPosition(this.cam);
    const f = new T.Frustum().setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    this.planes = f.planes;
    this.k = height / (2 * Math.tan((camera.fov * Math.PI) / 360));
  }
  // o: { yaw, pitch, jaw, gaster, tint: [r,g,b], swell, wing, flap, touch, tuck }
  put(name, x, y, z, qx, qy, qz, qw, size, phase, go, seed, o = EMPTY) {
    const dx = x - this.cam.x,
      dy = y - this.cam.y,
      dz = z - this.cam.z,
      r = size * 1.1;
    for (const p of this.planes)
      if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < -r * 2.2) return; // off screen
    const px = (size * this.k) / Math.max(0.2, Math.sqrt(dx * dx + dy * dy + dz * dz));
    let l = this.cut.findIndex((v) => px > v),
      p = null;
    if (l < 0) l = LEVELS - 1;
    if (px > this.levels[1]) this.big.push(px);
    // An ant in the distance never needs a close-up model. Record
    // the finest visible request for each species in just this frame.
    if (l < this.detail && !this.pools.has(name + l) && this.pools.has(name + this.detail)) {
      this.wanted.set(name, Math.min(l, this.wanted.get(name) ?? this.detail));
    }
    for (; l < LEVELS; l++) {
      p = this.pools.get(name + l);
      if (p && p.n < p.cap) break;
      p = null;
    }
    if (!p) return;
    const d = p.data,
      i = p.n++ * F,
      t = o.tint || ONE;
    this.total++;
    d[i] = x;
    d[i + 1] = y;
    d[i + 2] = z;
    d[i + 3] = size;
    d[i + 4] = qx;
    d[i + 5] = qy;
    d[i + 6] = qz;
    d[i + 7] = qw;
    d[i + 8] = phase;
    d[i + 9] = go;
    d[i + 10] = seed;
    d[i + 11] = o.tuck || 0;
    d[i + 12] = o.yaw || 0;
    d[i + 13] = o.pitch || 0;
    d[i + 14] = o.jaw || 0;
    d[i + 15] = o.gaster || 0;
    d[i + 16] = t[0];
    d[i + 17] = t[1];
    d[i + 18] = t[2];
    d[i + 19] = o.swell || 0;
    d[i + 20] = o.wing || 0;
    d[i + 21] = o.flap || 0;
    d[i + 22] = o.touch || 0;
    d[i + 23] = o.pale || 0;
  }
  end() {
    for (const p of this.pools.values()) p.flush();
    // the finest levels go to the animals that are largest in the picture, and there are only so many of them
    this.big.sort((a, b) => b - a);
    this.budget.forEach((n, i) => (this.cut[i] = Math.max(this.levels[i], this.big[n] || 0)));
  }
}
const EMPTY = {},
  ONE = [1, 1, 1];
// An orientation from "which way am I facing" and "which way is up here". Writes into q = [x, y, z, w].
export function stand(q, fx, fy, fz, ux, uy, uz) {
  let d = fx * ux + fy * uy + fz * uz;
  fx -= ux * d;
  fy -= uy * d;
  fz -= uz * d;
  d = Math.hypot(fx, fy, fz);
  if (d < 1e-5) {
    fx = 1;
    fy = 0;
    fz = 0;
    d = ux;
    fx -= ux * d;
    fy -= uy * d;
    fz -= uz * d;
    d = Math.hypot(fx, fy, fz) || 1;
  }
  fx /= d;
  fy /= d;
  fz /= d;
  const rx = uy * fz - uz * fy,
    ry = uz * fx - ux * fz,
    rz = ux * fy - uy * fx,
    tr = rx + uy + fz;
  let s;
  if (tr > 0) {
    s = 0.5 / Math.sqrt(tr + 1);
    q[3] = 0.25 / s;
    q[0] = (uz - fy) * s;
    q[1] = (fx - rz) * s;
    q[2] = (ry - ux) * s;
  } else if (rx > uy && rx > fz) {
    s = 2 * Math.sqrt(1 + rx - uy - fz);
    q[3] = (uz - fy) / s;
    q[0] = 0.25 * s;
    q[1] = (ux + ry) / s;
    q[2] = (fx + rz) / s;
  } else if (uy > fz) {
    s = 2 * Math.sqrt(1 + uy - rx - fz);
    q[3] = (fx - rz) / s;
    q[0] = (ux + ry) / s;
    q[1] = 0.25 * s;
    q[2] = (fy + uz) / s;
  } else {
    s = 2 * Math.sqrt(1 + fz - rx - uy);
    q[3] = (ry - ux) / s;
    q[0] = (fx + rz) / s;
    q[1] = (fy + uz) / s;
    q[2] = 0.25 * s;
  }
  return q;
}
