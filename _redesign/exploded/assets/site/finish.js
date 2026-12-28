/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How each surface is finished. Watchmakers' finishes are directions of tiny scratches, so that is what is described here:
// for every point, which way the scratches run. The lamps are worked out exactly, for every pixel, so polished steel has hard edges in it.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';

/* the studio: a dim tent, five big soft lamps that fall off across their width, and black cards between them, because steel is only as good as the black in it */
const norm = (v) => {
    const l = Math.hypot(...v);
    return v.map((a) => a / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  g3 = (v) => `vec3(${v.map((a) => a.toFixed(4)).join()})`;
const box = (c, u, w, h) => {
    c = norm(c);
    const x = norm(cross(u, c)),
      y = cross(c, x);
    return `bx(d,${g3(c)},${g3(x)},${g3(y)},vec2(${w.toFixed(3)},${h.toFixed(3)}),e)`;
  },
  Y = [0, 1, 0],
  X = [1, 0, 0];
export const STUDIO = `vec3 bx(vec3 d,vec3 c,vec3 x,vec3 y,vec2 s,float e){float k=dot(d,c);if(k<.02)return vec3(0.);vec2 p=vec2(dot(d,x),dot(d,y))/k,q=smoothstep(s+e,s-e,abs(p));return vec3(q.x*q.y,p/s);}
vec3 studio(vec3 d,float e){float y=d.y;vec3 b,c=mix(vec3(.13,.135,.15),vec3(.40,.41,.43),smoothstep(-.9,.9,y));
c=mix(c,vec3(.86,.87,.90),smoothstep(-.30+e*.5,-.80,d.z)*.8);c=mix(c,vec3(.70,.67,.63),smoothstep(-.34+e,-.62-e,y));
b=${box([0.42, 0.34, 1], Y, 0.2, 1.4)};c=mix(c,vec3(.012,.013,.016),b.x);b=${box([-0.62, -0.3, 1], X, 0.1, 1.6)};c=mix(c,vec3(.015),b.x*.95);b=${box([-1, 0.16, -0.52], Y, 0.22, 1.2)};c=mix(c,vec3(.02),b.x*.92);b=${box([1, -0.05, -0.42], Y, 0.24, 1.2)};c=mix(c,vec3(.02),b.x*.92);
b=${box([-0.42, 0.92, 0.62], X, 0.5, 1.05)};c+=vec3(3.30,3.18,2.98)*b.x*mix(.30,1.,smoothstep(-1.,.9,b.y));
b=${box([1.05, 0.3, 0.46], Y, 0.17, 1.05)};c+=vec3(2.25,2.42,2.75)*b.x*mix(.35,1.,smoothstep(-1.,1.,b.y));
b=${box([-1, 0.1, 0.42], Y, 0.3, 0.95)};c+=vec3(1.75,1.74,1.72)*b.x*mix(1.,.18,smoothstep(-1.,1.,b.y));
b=${box([0.25, 0.62, -1], X, 0.22, 1.3)};c+=vec3(2.5,2.5,2.55)*b.x;
b=${box([0.52, -0.72, 0.72], X, 0.13, 0.55)};c+=vec3(1.35,1.12,.9)*b.x*.6;return c;}`;
export const swing = { value: 0 };
const HEAD =
  GLSL.NOISE +
  STUDIO +
  `varying vec3 vO,vNo;varying mat3 vNM;varying vec2 vS;varying float vK;uniform vec4 uF;float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
vec3 fD;float fAmt,fLine,fDark,fPx;vec2 fTilt;float ln(vec2 p,float w){return mix(.5,wn(p),smoothstep(.9,.25,fPx*w));}
void finish(vec2 p){float r=length(p)+1e-4,an=atan(p.y,p.x);vec2 e=p/r;fD=vec3(1,0,0);fAmt=0.;fLine=1.;fDark=1.;fTilt=vec2(0.);fPx=max(length(dFdx(p)),length(dFdy(p)));
#if FIN==1
fD=vec3(e,0.);fAmt=uF.w>0.?uF.w:.30;fLine=1.+(ln(vec2(an*170.,r*.3),170./max(r,1.))+ln(vec2(an*430.,r*.4+9.),430./max(r,1.))-1.)*.42;
#elif FIN==2
fD=vec3(-e.y,e.x,0.);fAmt=.30;fLine=ln(vec2(r*14.,an*1.5),14.)+ln(vec2(r*39.,an*2.+5.),39.);
#elif FIN==3
vec2 q0=vec2(cos(uF.x),sin(uF.x));fD=vec3(q0,0.);vec2 q=vec2(dot(p,q0),dot(p,vec2(-q0.y,q0.x)));fAmt=uF.w>0.?uF.w:.30;fLine=ln(vec2(q.x*.6,q.y*17.),17.)+ln(vec2(q.x*.9,q.y*43.),43.);
#elif FIN==4
vec2 a=vec2(cos(uF.x),sin(uF.x)),b=vec2(-a.y,a.x);float w=uF.y,x=dot(p,b)/w,u=fract(x)-.5,s=clamp(u*1.7,-.86,.86);vec2 q0=normalize(b*sqrt(1.-s*s)+a*s);fD=vec3(q0,0.);fAmt=.26;float l=dot(p,a)-sqrt(max(0.,1.-s*s))*w*.6;fLine=1.+(ln(vec2(l*22.,floor(x)*7.),22.)+ln(vec2(l*55.,floor(x)*3.+4.),55.)-1.)*.45;fTilt=b*u*.30;fDark=1.-.30*smoothstep(.40,.5,abs(u));
#elif FIN==5
float S=uF.y;vec2 g=p/S;float best=-1e9;vec2 bc=vec2(0.);for(int j=-1;j<=1;j++)for(int i=-2;i<=2;i++){vec2 c=floor(g)+vec2(i,j);vec2 m=c+.5;m.x+=mod(c.y,2.)*.5-.25;float d=length(g-m);if(d<.86){float o=c.y*200.+c.x;if(o>best){best=o;bc=m;}}}vec2 v=g-bc;float d=length(v)+1e-4,k=smoothstep(.24,.06,fPx/S);v/=d;fD=vec3(mix(vec2(-e.y,e.x),vec2(-v.y,v.x),step(.3,k)),0.);fAmt=mix(.5,.22,k);fLine=mix(1.,ln(vec2(d*17.,best),17./S)+ln(vec2(d*41.,best+3.),41./S),k);fDark=1.-.10*k*smoothstep(.70,.86,d);
#elif FIN==6
float n=132.,m=smoothstep(uF.x,uF.x-.08,r)*smoothstep(uF.y,uF.y+.08,r),f=smoothstep(.5,.2,fPx/max(r*TAU_/n*.5,.01)*.6);float ph=an*n+sin(r*4.2)*1.25;fTilt=(vec2(-e.y,e.x)*cos(ph)*.24+e*cos(r*4.2)*cos(ph)*.10)*m*f;fD=vec3(e,0.);fDark=1.+.10*sin(ph)*m*f+.75*m*pow(abs(cos(an*1.-.95)),14.)*smoothstep(2.,9.,r);
#elif FIN==7
vec2 q=p*2.7;q+=vec2(wn(p*1.4),wn(p*1.4+7.))*.9;float hv[3];for(int t=0;t<3;t++){vec2 z=q+vec2(t==1?.05:0.,t==2?.05:0.),c=floor(z),f=fract(z);float m1=9.,m2=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=h23(c+vec2(i,j)).xy;vec2 g=vec2(i,j)+o*.9-f;float dd=dot(g,g);if(dd<m1){m2=m1;m1=dd;}else m2=min(m2,dd);}hv[t]=smoothstep(0.,.42,sqrt(m2)-sqrt(m1))*.75+wn(z*5.)*.14+wn(z*2.2)*.25;}
float fade=smoothstep(.55,.12,fPx);fTilt=-vec2(hv[1]-hv[0],hv[2]-hv[0])/.05*.10*fade;fDark=mix(.88,.70+.30*hv[0],fade)*(.72+.55*wn(p*.16+3.));
float inn=vS.x,sy=(vS.y-uF.x)/uF.y,st=abs(inn-1.7);fDark*=mix(1.,.62,smoothstep(.34,.10,st)*step(.5,uF.z));fTilt+=vec2(sign(p.x)*(inn-1.7),0.)*exp(-st*st*14.)*1.1*step(.5,uF.z);fDark*=mix(1.,.12,smoothstep(.24,.12,length(vec2(inn-1.7,(fract(sy)-.5)*uF.y)))*step(.5,uF.z));fDark*=mix(.42,1.,smoothstep(.05,1.0,inn));
if(uF.w>.5){for(int i=0;i<6;i++){float dh=length(vec2(p.x,vS.y-(44.+float(i)*6.6)));fDark*=mix(.05,1.,smoothstep(.72,.95,dh));fTilt+=vec2(p.x,vS.y-(44.+float(i)*6.6))*exp(-pow((dh-1.05)*4.,2.))*.35;}}
#elif FIN==8
fD=normalize(cross(vNo,vec3(0.,0.,1.))+1e-5);fAmt=.24;fLine=ln(vec2(vO.z*13.,an*3.),13.)+ln(vec2(vO.z*37.,an*4.+3.),37.);
#endif
}
vec3 mirror(vec3 N,vec3 V,float ro,float on){float e=.012+ro*.55;
#if FIN>0 && FIN<6 || FIN==8
if(on>.02){vec3 D=normalize(vNM*fD),B=normalize(cross(N,D)),c=vec3(0.);float w=0.,s=(fLine-1.)*.20;for(int i=0;i<7;i++){float u=(float(i)-3.)/3.,k=exp(-u*u*1.9);vec3 n=normalize(N+B*(u*fAmt+s)*on);c+=studio(reflect(-V,n),e+.10*on)*k;w+=k;}return c/w*1.45;}
#endif
return studio(reflect(-V,N),e);}`.replaceAll('TAU_', '6.28318');
const store = new Map();
// color, rough and metal as usual. fin: 0 polished, 1 sunburst, 2 turned, 3 brushed, 4 Geneva stripes, 5 perlage, 6 enamel over engine turning, 7 leather, 8 brushed round the side
export function finish(
  name,
  {
    color,
    rough = 0.2,
    metal = 1,
    fin = 0,
    f = [0, 0, 0, 0],
    coat = 0,
    glow = null,
    map = null,
    all = false,
    breathe = 0,
    side = T.FrontSide,
    edge = 0.03,
    heat = 0,
    shade = 0.3,
  },
) {
  if (store.has(name)) return store.get(name);
  const m = new T.MeshPhysicalMaterial({
    color: new T.Color(...color),
    roughness: rough,
    metalness: metal,
    clearcoat: coat,
    clearcoatRoughness: 0.04,
    side,
    map,
  });
  if (glow) m.emissive = new T.Color(...glow);
  m.defines = { ...m.defines, USE_UV: '', FIN: fin };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uF = { value: new T.Vector4(...f) };
    sh.uniforms.uSwing = swing;
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute float aK;varying vec3 vO,vNo;varying mat3 vNM;varying vec2 vS;varying float vK;uniform float uSwing;',
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvO=position;vNo=normal;vNM=normalMatrix;vS=uv;vK=aK;${breathe ? `{float k=clamp((length(position.xy)-${breathe[0].toFixed(2)})/${(breathe[1] - breathe[0]).toFixed(2)},0.,1.),a=uSwing*(1.-k),c=cos(a),s=sin(a);transformed.xy=mat2(c,s,-s,c)*transformed.xy*(1.-.05*uSwing*k*(1.-k));}` : ''}`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + HEAD)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\nfloat face=${all ? '1.' : fin === 8 ? '1.-smoothstep(.35,.6,abs(vNo.z))' : 'smoothstep(.93,.97,abs(vNo.z))'};finish(vO.xy);diffuseColor.rgb*=mix(1.,fDark,face);${fin === 7 ? 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.013,.006),smoothstep(.35,.65,vK));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.19,.10)*(.8+.3*wn(vO.xy*9.)),smoothstep(1.35,1.65,vK));' : ''}`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `float roughnessFactor=mix(${edge.toFixed(3)},roughness${fin === 7 ? '*(.72+.42*fDark)' : ''},face);`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>\n{vec3 t=vNM*vec3(fTilt*face,0.);normal=normalize(normal+t);}${heat ? '{float nv=abs(dot(normal,normalize(vViewPosition)));diffuseColor.rgb=mix(vec3(.20,.025,.42),diffuseColor.rgb,smoothstep(.15,.85,nv+.18*(wn(vO.xy*.7)-.5)));}' : ''}`,
      )
      .replace(
        '#include <lights_fragment_maps>',
        `irradiance+=getIBLIrradiance(geometryNormal);float lit=1.;\n#if NUM_DIR_LIGHTS>0\nlit=directLight.color.r/max(directionalLight.color.r,1e-4);\n#endif\nradiance+=mirror(geometryNormal,geometryViewDir,material.roughness,face)*mix(${shade.toFixed(2)},1.,lit);reflectedLight.directSpecular*=${metal ? '.10' : '.5'};\n#ifdef USE_CLEARCOAT\nclearcoatRadiance+=studio(reflect(-geometryViewDir,geometryClearcoatNormal),.02)*mix(.45,1.,lit)*${fin === 6 ? '.22' : '1.'};clearcoatSpecularDirect*=.4;\n#endif`,
      );
  };
  m.customProgramCacheKey = () =>
    ['fin', fin, metal, coat > 0, !!map, all, breathe, edge, heat, shade].join();
  store.set(name, m);
  return m;
}
// a ruby: what you see is mostly the far side of it, bright where the light comes out
export const ruby = () => {
  if (store.has('ruby')) return store.get('ruby');
  const m = new T.ShaderMaterial({
    vertexShader:
      'varying vec3 vN,vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:
      STUDIO +
      'varying vec3 vN,vP;void main(){vec3 V=normalize(cameraPosition-vP),N=normalize(vN);float nv=clamp(dot(N,V),0.,1.),f=.076+.92*pow(1.-nv,5.);vec3 t=refract(-V,N,.565),u=reflect(t,normalize(vec3(-N.xy*.7,1.)));float glow=pow(clamp(dot(normalize(N+V*.6),normalize(vec3(.5,-.8,.35))),0.,1.),2.2);vec3 inn=vec3(.92,.018,.085)*(.16+.55*dot(studio(u,.1),vec3(.34)))+vec3(1.5,.10,.16)*glow*.75;gl_FragColor=vec4(inn*(1.-f)+studio(reflect(-V,N),.015)*f,1.);}',
  });
  store.set('ruby', m);
  return m;
};
export const M = {
  steel: () => finish('steel', { color: [0.86, 0.865, 0.875], rough: 0.025 }),
  brushed: () => finish('brushed', { color: [0.8, 0.81, 0.83], rough: 0.16, fin: 2 }),
  straight: () => finish('straight', { color: [0.8, 0.81, 0.83], rough: 0.16, fin: 3 }),
  casing: () => finish('casing', { color: [0.84, 0.845, 0.86], rough: 0.1, fin: 8, edge: 0.02, shade: 0.55 }),
  gilt: () => finish('gilt', { color: [0.96, 0.6, 0.245], rough: 0.14, fin: 1, f: [0, 0, 0, 0.34] }),
  turned: () => finish('turned', { color: [0.96, 0.6, 0.245], rough: 0.14, fin: 2 }),
  rose: () => finish('rose', { color: [0.96, 0.52, 0.36], rough: 0.13, fin: 1, f: [0, 0, 0, 0.3] }),
  gold: () => finish('gold', { color: [0.98, 0.66, 0.3], rough: 0.025 }),
  blue: () => finish('blue', { color: [0.03, 0.105, 0.62], rough: 0.02, heat: 1 }),
  handgold: () =>
    finish('handgold', { color: [1, 0.6, 0.38], rough: 0.05, fin: 3, f: [1.571, 0, 0, 0], shade: 0.5 }),
  letter: () =>
    finish('letter', {
      color: [1, 0.985, 0.95],
      rough: 0.28,
      metal: 0.82,
      fin: 3,
      f: [1.571, 0, 0, 0.55],
      edge: 0.02,
      shade: 0.8,
    }),
  geneva: (map) =>
    finish('geneva' + (map ? 'm' : ''), {
      color: [0.86, 0.865, 0.88],
      rough: 0.13,
      fin: 4,
      f: [0.6, 2.6, 0, 0],
      map,
    }),
  perlage: () => finish('perlage', { color: [0.84, 0.845, 0.86], rough: 0.12, fin: 5, f: [0, 0.6, 0, 0] }),
  sun: () => finish('sun', { color: [0.84, 0.845, 0.86], rough: 0.12, fin: 1 }),
  ruby,
  rubber: () => finish('rubber', { color: [0.05, 0.05, 0.055], rough: 0.55, metal: 0 }),
  leather: () =>
    finish('leather', {
      color: [0.36, 0.118, 0.03],
      rough: 0.46,
      metal: 0,
      fin: 7,
      all: true,
      f: [3.0, 2.7, 1, 0],
      coat: 0.22,
      shade: 0.4,
    }),
  leather2: () =>
    finish('leather2', {
      color: [0.36, 0.118, 0.03],
      rough: 0.46,
      metal: 0,
      fin: 7,
      all: true,
      f: [3.0, 2.7, 1, 1],
      coat: 0.22,
      shade: 0.4,
    }),
  keeper: () =>
    finish('keeper', {
      color: [0.36, 0.118, 0.03],
      rough: 0.46,
      metal: 0,
      fin: 7,
      all: true,
      coat: 0.22,
      shade: 0.4,
    }),
  thread: () => finish('thread', { color: [0.88, 0.8, 0.64], rough: 0.7, metal: 0 }),
  spring: () => finish('spring', { color: [0.05, 0.16, 0.74], rough: 0.1, breathe: [0.55, 2.75] }),
  black: () => finish('black', { color: [0.01, 0.011, 0.014], rough: 0.16, metal: 0, coat: 1 }),
  ivory: () => finish('ivory', { color: [0.9, 0.87, 0.79], rough: 0.35, metal: 0 }),
  orange: () => finish('orange', { color: [1, 0.1, 0.012], rough: 0.3, metal: 0, coat: 0.6 }),
  grey: () => finish('grey', { color: [0.045, 0.05, 0.065], rough: 0.3, metal: 0 }),
  navy: () => finish('navy', { color: [0.012, 0.035, 0.16], rough: 0.3, metal: 0 }),
  fizz: () => finish('fizz', { color: [0.03, 0.21, 0.62], rough: 0.25, metal: 0, coat: 1 }),
  white: () => finish('white', { color: [0.88, 0.88, 0.86], rough: 0.3, metal: 0, coat: 0.6 }),
  honey: () => finish('honey', { color: [1, 0.56, 0.07], rough: 0.3, metal: 0, coat: 0.6 }),
};
// crystal: lamps curving across it, the faint blue of its coating, and at the rim, where you look through a lot of it, the room bent out of shape
export const glass = (k = 1, R = 17.45) =>
  new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.CustomBlending,
    blendEquation: T.AddEquation,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    side: T.FrontSide,
    uniforms: { uK: { value: k } },
    vertexShader:
      'varying vec3 vN,vP,vO;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:
      STUDIO +
      `varying vec3 vN,vP,vO;uniform float uK;void main(){vec3 V=normalize(cameraPosition-vP),N=normalize(vN);float back=step(dot(N,V),0.);if(back>.5)N=-N;float nv=dot(N,V),f=.035+.965*pow(1.-nv,5.),r=length(vO.xy)/${R.toFixed(2)},rim=smoothstep(.925,.995,r);vec3 s=studio(reflect(-V,N),.012);vec3 ar=mix(vec3(.16,.30,1.),vec3(1.),smoothstep(.04,.4,f));vec3 c=max(s-.45,0.)*f*ar*.62*uK;vec3 t=studio(refract(-V,normalize(N+vec3(vO.xy/${R.toFixed(2)},0.)*.5),.62),.03);float a=clamp(f*.35+.015,0.,1.);c+=mix(t*vec3(.80,.92,1.),vec3(.03,.05,.08),smoothstep(.45,.0,t.g))*rim*.62;a=mix(a,.72,rim);gl_FragColor=vec4(c,a*uK);}`,
  });
/* The sweep: one piece of white paper that is the floor and the wall. It takes a soft shadow, worked out from above, and a trace of a reflection. */
export class Sweep {
  constructor(gl) {
    this.gl = gl;
    const rt = (n, o = {}) =>
      new T.WebGLRenderTarget(n, n, { type: T.HalfFloatType, depthBuffer: false, ...o });
    this.a = rt(256, { depthBuffer: true });
    this.b = rt(256);
    this.c = rt(256);
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.over = new T.ShaderMaterial({
      side: T.DoubleSide,
      vertexShader:
        'varying float z;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);z=gl_Position.z*.5+.5;}',
      fragmentShader: 'varying float z;void main(){gl_FragColor=vec4(mix(.25,1.,smoothstep(0.,1.,z)));}',
    });
    this.q = new T.Mesh(new T.PlaneGeometry(2, 2));
    this.q.frustumCulled = false;
    this.qs = new T.Scene();
    this.qs.add(this.q);
    this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.mb = new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { t: { value: null }, d: { value: new T.Vector2() } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec4 s=vec4(0.);float w=0.;for(int i=-10;i<=10;i++){float k=exp(-float(i*i)*.022);s+=texture2D(t,v+d*float(i))*k;w+=k;}gl_FragColor=s/w;}',
    });
    this.r = new T.WebGLRenderTarget(4, 4, {
      type: T.HalfFloatType,
      samples: 0,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
    this.vc = new T.PerspectiveCamera();
    const U = (this.U = {
      tS: { value: this.a.texture },
      tR: { value: this.r.texture },
      mS: { value: new T.Matrix4() },
      mR: { value: new T.Matrix4() },
      uP: { value: new T.Vector3() },
      uK: { value: new T.Vector4() },
    });
    this.mesh = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: T.CustomBlending,
        blendEquation: T.AddEquation,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
        uniforms: U,
        vertexShader:
          'varying vec3 w;varying vec4 s,m;uniform mat4 mS,mR;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;s=mS*p;m=mR*p;gl_Position=projectionMatrix*viewMatrix*p;}',
        fragmentShader:
          'varying vec3 w;varying vec4 s,m;uniform sampler2D tS,tR;uniform vec3 uP;uniform vec4 uK;void main(){vec2 u=s.xy*.5+.5;vec2 e=smoothstep(vec2(0.),vec2(.08),u)*smoothstep(vec2(1.),vec2(.92),u);float a=texture2D(tS,u).r*e.x*e.y*uK.x;vec4 r=vec4(0.);if(uK.y>.001){vec2 q=m.xy/m.w;for(int i=0;i<5;i++)r+=textureLod(tR,q+vec2(0.,float(i-2)*.007),3.2)*.2;r*=uK.y;}a=clamp(a,0.,.9);gl_FragColor=vec4(vec3(.16,.17,.21)*a+r.rgb*(1.-a),a+r.a*(1.-a));}',
      }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -15;
  }
  forget() {
    // A change of size can dispose of the reflection after a context
    // loss. Detach the invalid names first, while the old context owns them.
    for (const target of [this.a, this.b, this.c, this.r]) target.dispose();
  }
  size(w, h) {
    this.r.setSize(Math.max(8, Math.round(w / 2.5)), Math.max(8, Math.round(h / 2.5)));
  }
  // a: how far the paper is tilted (90 is a wall behind, 0 a floor), h: how far below or behind, R: reach
  update(scene, cam, hide, at, a, h, R, k, ref) {
    const n = V3(0, Math.cos(a), Math.sin(a)),
      gl = this.gl,
      P = this.U.uP.value.copy(at).addScaledVector(n, -h),
      up = V3(0, Math.sin(a), -Math.cos(a)),
      was = hide.map((o) => o.visible);
    this.mesh.position.copy(P);
    this.mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V3(1, 0, 0), up, n));
    this.mesh.scale.setScalar(R * 14);
    this.mesh.updateMatrixWorld();
    this.U.uK.value.set(k, ref, 0, 0);
    hide.forEach((o) => {
      o.visible = false;
    });
    // the shadow, from a big lamp up there on the left
    const d = V3(-0.34, 0, 0)
        .addScaledVector(n, 1)
        .addScaledVector(up, a > 0.8 ? 0.42 : -0.05)
        .normalize(),
      c = this.cam,
      B = R * 2.1;
    c.left = c.bottom = -B;
    c.right = c.top = B;
    c.near = 1;
    c.far = R * 3 + h + 10;
    c.position.copy(P).addScaledVector(d, c.far - 2);
    c.up.copy(up);
    c.lookAt(P);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.U.mS.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    const env = scene.environment;
    scene.environment = null;
    scene.overrideMaterial = this.over;
    gl.setRenderTarget(this.a);
    gl.setClearColor(0, 0);
    gl.clear();
    gl.render(scene, c);
    scene.overrideMaterial = null;
    scene.environment = env;
    const s = 0.011;
    for (const [f, t, x, y] of [
      [this.a, this.b, s, 0],
      [this.b, this.c, 0, s],
      [this.c, this.b, s * 0.5, s * 0.5],
      [this.b, this.c, s * 0.5, -s * 0.5],
    ]) {
      this.mb.uniforms.t.value = f.texture;
      this.mb.uniforms.d.value.set(x, y);
      this.q.material = this.mb;
      gl.setRenderTarget(t);
      gl.render(this.qs, this.qc);
    }
    this.U.tS.value = this.c.texture;
    if (ref > 0.001) {
      const v = this.vc,
        e = cam.position.clone().sub(P);
      v.position.copy(cam.position).addScaledVector(n, -2 * e.dot(n));
      const fw = V3(0, 0, -1),
        u2 = V3(0, 1, 0);
      v.up.copy(u2.addScaledVector(n, -2 * u2.dot(n)));
      fw.addScaledVector(n, -2 * fw.dot(n));
      v.lookAt(v.position.clone().add(fw));
      v.projectionMatrix.copy(cam.projectionMatrix);
      v.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
      v.updateMatrixWorld();
      this.U.mR.value
        .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
        .multiply(v.projectionMatrix)
        .multiply(v.matrixWorldInverse);
      gl.setRenderTarget(this.r);
      gl.setClearColor(0, 0);
      gl.clear();
      gl.render(scene, v);
    }
    gl.setRenderTarget(null);
    gl.setClearColor(0, 1);
    hide.forEach((o, i) => {
      o.visible = was[i];
    });
  }
}
const V3 = (x, y, z) => new T.Vector3(x, y, z);
