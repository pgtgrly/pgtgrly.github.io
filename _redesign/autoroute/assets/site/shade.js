/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What light does here: copper under lacquer, bare gold, holes you can look down into, small lamps, glass. No pictures, only sums.
import * as T from './kit/three.min.js';

export const LAMPS = 14,
  NETS = 320;
export const U = {
  tCu: { value: null },
  tSk: { value: null },
  tNet: { value: null },
  uPx: { value: new T.Vector2() },
  uTime: { value: 0 },
  uLp: { value: Array.from({ length: LAMPS }, () => new T.Vector4()) },
  uLc: { value: Array.from({ length: LAMPS }, () => new T.Vector4()) },
  uSweep: { value: new T.Vector3(0, 0, 1) },
  uName: { value: new T.Vector4(3, 0, 1e4, 1) },
  uDim: { value: 1 },
  uFlash: { value: new T.Vector4() },
};

// the room round the board: a dark studio with a big soft lamp overhead and two strips of coloured light
export const ROOM = `
float rbox(vec2 p,vec2 b,float e){vec2 q=abs(p)-b;return smoothstep(e,-e,max(q.x,q.y));}
vec3 room(vec3 d,float r){float e=.05+r*.8;vec3 c=mix(vec3(.012,.014,.02),vec3(.05,.058,.075),d.y*.5+.5);if(d.y>.02){vec2 p=d.xz/d.y;
c+=vec3(1.,.93,.8)*2.5*rbox(p-vec2(.55,-1.75),vec2(1.5,.62),e*1.5);c+=vec3(1.,.82,.6)*.3*rbox(p-vec2(.1,-.45),vec2(2.6,1.2),.7+e);c+=vec3(.35,.75,1.)*2.4*rbox(p-vec2(-2.5,.1),vec2(.3,2.2),e);c+=vec3(1.,.62,.3)*2.*rbox(p-vec2(2.7,.7),vec2(.26,1.5),e);c+=vec3(.8,.9,1.)*.5*rbox(p-vec2(0.,2.4),vec2(3.,.4),e);}return c;}`;
export const NOISE = `float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),f.x),f.y);}`;
// the small lamps light everything near them
const GLOWS = `uniform vec4 uLp[${LAMPS}],uLc[${LAMPS}],uFlash;uniform float uDim;
float sq(float x){return x*x;}
vec3 lamps(vec3 P,vec3 N,vec3 Vd,vec3 alb,vec3 spec,float rough){vec3 s=vec3(0.);float pw=mix(260.,10.,sqrt(rough)),nk=(pw+8.)*.02;for(int i=0;i<${LAMPS};i++){vec4 c=uLc[i];if(c.a<=.001)continue;vec3 L=uLp[i].xyz-P;float d2=dot(L,L),a=uLp[i].w,f=c.a/(a*a*.35+d2);L*=inversesqrt(d2);float nl=max(dot(N,L)*.85+.15,0.);vec3 H=normalize(L+Vd);s+=c.rgb*f*(alb*nl+spec*pow(max(dot(N,H),0.),pw)*nk*nl);}if(uFlash.w>.01){vec3 L=uFlash.xyz-P;float d2=dot(L,L);L*=inversesqrt(d2);s+=vec3(1.,.72,.4)*uFlash.w/(30.+d2)*(alb+spec*2.)*max(dot(N,L)*.8+.2,0.);}return s;}`;

const base = (o = {}) =>
  new T.MeshPhysicalMaterial({
    vertexColors: !o.board,
    roughness: 1,
    metalness: 1,
    clearcoat: o.coat || 0,
    clearcoatRoughness: 0.12,
    side: o.side || T.FrontSide,
  });
/* everything that stands on the board. Copies carry aOn: how brightly their lamp burns. */
export function skin({ coat = 0, frag = '', key = '', uniforms = {}, side } = {}) {
  const m = base({ coat, side });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, uniforms);
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec3 aM;\n#ifdef USE_INSTANCING\nattribute float aOn;\n#endif\nvarying vec3 vM,vWp,vWn,vO;varying float vOn;',
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
{vec4 q=vec4(transformed,1.);vec3 g=objectNormal;vM=aM;vO=position;vOn=1.;
#ifdef USE_INSTANCING
q=instanceMatrix*q;g=mat3(instanceMatrix)*g;vOn=aOn;
#endif
vWp=(modelMatrix*q).xyz;vWn=mat3(modelMatrix)*g;}`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vM,vWp,vWn,vO;varying float vOn;vec3 gl=vec3(0.);${NOISE}${GLOWS}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\nfloat pr=vM.x,pm=vM.y;{float g=n2(vO.xz*9.+vO.y*7.),k=h2(floor(vO.xz*14.)+floor(vO.y*14.)*3.1);pr=clamp(pr*(.86+.3*g),.05,1.);if(pm<.5&&pr>.4)diffuseColor.rgb*=.86+.28*k;}gl=diffuseColor.rgb*vM.z*vOn*uDim;${frag}`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=pr;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=pm;')
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n{vec3 N=normalize(vWn);if(!gl_FrontFacing)N=-N;vec3 a=diffuseColor.rgb;totalEmissiveRadiance+=gl+lamps(vWp,N,normalize(cameraPosition-vWp),a*(1.-pm)*.32,mix(vec3(.05),a,pm),pr);}',
      );
  };
  m.customProgramCacheKey = () => 'skin' + coat + frag.length + key;
  return m;
}

/* first pass: copper as distance to the nearest edge, written for every pixel you can see */
const QUADV = `attribute vec4 aS,aK;varying vec2 vP;varying vec4 vS,vKk;uniform float uGrow;void main(){vec2 a=aS.xy,b=aS.zw,d=b-a;float l=length(d);d=l>1e-5?d/l:vec2(1.,0.);vec2 n=vec2(-d.y,d.x);float R=aK.x+uGrow;vec2 p=mix(a-d*R,b+d*R,position.x)+n*R*position.y;vP=p;vS=aS;vKk=aK;gl_Position=projectionMatrix*viewMatrix*vec4(p.x,.0,p.y,1.);}`;
const quad = (mat) => {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute(
    'position',
    new T.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3),
  );
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const m = new T.Mesh(g, mat);
  m.frustumCulled = false;
  m.fill = (a) => {
    const b = new T.InstancedInterleavedBuffer(a, 8);
    g.dispose();
    g.setAttribute('aS', new T.InterleavedBufferAttribute(b, 4, 0));
    g.setAttribute('aK', new T.InterleavedBufferAttribute(b, 4, 4));
    g.instanceCount = a.length / 8;
  };
  return m;
};
export const copperMesh = () =>
  quad(
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { uGrow: { value: 1.9 } },
      vertexShader: QUADV,
      fragmentShader: `varying vec2 vP;varying vec4 vS,vKk;void main(){vec2 a=vS.xy,e=vS.zw-a,p=vP-a;float l=length(e),t=clamp(dot(p,e)/max(l*l,1e-9),0.,1.);vec2 q=p-e*t;float d=length(q),D=d-vKk.x;if(D>1.9)discard;float sd=e.x*p.y-e.y*p.x;gl_FragColor=vec4(D,vKk.z+t*l,vKk.y,atan(q.y,q.x+1e-7)+(sd<0.?10.:0.));float pad=vKk.y>=320.&&D<0.?.2:0.;gl_FragDepth=clamp(.5+D*.03-pad,0.,1.);}`,
    }),
  );
export const printMesh = () =>
  quad(
    new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      blending: T.CustomBlending,
      blendEquation: 104 /* keep the brighter */,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      depthTest: false,
      depthWrite: false,
      uniforms: { uGrow: { value: 0.22 } },
      vertexShader: QUADV,
      fragmentShader: `varying vec2 vP;varying vec4 vS,vKk;void main(){vec2 a=vS.xy,e=vS.zw-a,p=vP-a;float t=clamp(dot(p,e)/max(dot(e,e),1e-9),0.,1.),D=length(p-e*t)-vKk.x;gl_FragColor=vec4(clamp(.5-D*2.4,0.,1.));}`,
    }),
  );

/* the board itself */
export function board() {
  const m = base({ board: true });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp;')
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;',
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vWp;uniform sampler2D tCu,tSk,tNet;uniform vec2 uPx;uniform float uTime;uniform vec3 uSweep;uniform vec4 uName;vec3 gl=vec3(0.),bN;float bGold;${NOISE}${GLOWS}${ROOM}`,
      )
      .replace(
        '#include <color_fragment>',
        `
vec2 W=vWp.xz,su=gl_FragCoord.xy*uPx;vec3 Vd=normalize(cameraPosition-vWp);vec4 q=texture2D(tCu,su);float d=q.x,px=clamp(length(vec2(length(dFdx(W)),length(dFdy(W))))*.55,.004,.6);
int code=int(q.z+.5),kind=code/320,net=code-kind*320;float ang=q.w,sd=1.;if(ang>5.){ang-=10.;sd=-1.;}vec2 dir=vec2(cos(ang),sin(ang)),run=vec2(-dir.y,dir.x)*sd;
vec4 n0=texelFetch(tNet,ivec2(net,0),0),n1=texelFetch(tNet,ivec2(net,1),0);float s=q.y,cut=0.;
if(kind==0&&n0.z>=0.){cut=smoothstep(.62+px,.62-px,abs(s-n0.z))*step(d,.5);if(cut>.5)d=max(d,.2);}
float tr=smoothstep(px,-px,d),gap=smoothstep(px,-px,d-.42)-tr,pour=1.-tr-gap;
float weave=.5+.5*sin(W.x*4.4)*sin(W.y*4.4),fine=n2(W*3.),spk=n2(W*21.);
float hx=abs(fract((W.x+W.y)*.42)-.5),hy=abs(fract((W.x-W.y)*.42)-.5),hatch=smoothstep(.5,.62,n2(W*.021+7.));float hol=hatch*pour*smoothstep(.17,.17+px*.6,min(hx,hy))*smoothstep(1.9,1.2,-1.+0.*d);
vec3 fr=mix(vec3(.0024,.014,.012),vec3(.004,.021,.017),weave),cu=mix(vec3(.007,.056,.04),vec3(.0105,.075,.052),fine);vec3 col=mix(fr,cu,(tr*1.25+pour*.62)*(1.-hol*.8));
float ro=mix(.3,.2,tr)+.1*(spk-.5),me=0.;vec2 tilt=vec2(0.);tilt+=dir*exp(-d*d*90.)*.5;tilt-=dir*exp(-(d-.42)*(d-.42)*90.)*.34;tilt+=(vec2(n2(W*1.1),n2(W*1.1+9.))-.5)*.02+(vec2(n2(W*14.),n2(W*14.+5.))-.5)*.012;
if(cut>.5){col=vec3(.05,.036,.02)*(.6+.8*spk);ro=.85;tilt=(vec2(spk,n2(W*17.+3.))-.5)*.9;}
vec3 lit=vec3(0.);float lev=n0.x,front=n0.y;
{float on=lev*step(s,front)*(n0.z>=0.?step(s,n0.z):1.),b=pow(max(.5+.5*cos(6.2832*(s*n1.w-n0.w)),0.),22.),hd=exp(-abs(front-s)*.7)*step(s,front+.6)*step(front,900.)*2.2;
if(kind==0){float o=max(d,0.);vec3 c=n1.rgb;float I=on*(.2+2.5*b)+hd*step(.02,lev);lit=c*I*(tr*vec3(.8,1.,.8)*.34+exp(-o*3.)*(1.-tr)*vec3(.72,1.,.8)*.2);}}
float g=0.,hole=0.;vec2 off=dir*(d+0.);
if(kind>0){float hw=kind==3?uName.x:0.;g=smoothstep(px,-px,d);float rim=smoothstep(px,-px,d-.13)-g;col=mix(col,vec3(.006,.026,.018),rim);
 vec3 au=vec3(1.,.6,.2);float gr=n2(W*34.),gr2=n2(W*7.);vec2 gt=(vec2(gr,n2(W*34.+11.))-.5)*.1+(vec2(gr2,n2(W*7.+3.))-.5)*.07;
 float grv=0.;vec2 hv=vec2(9.);float hr=0.;
 if(kind==3){float D=d+hw,gA=hw*.56,gW=hw*.085;grv=smoothstep(gW+px,gW-px,abs(D-gA));float e=D-gA;tilt=mix(tilt,-dir*sign(e)*exp(-sq(abs(e)-gW)*160.)*.7,step(.05,g));float on=uName.w*step(s,uName.y),b=pow(max(.5+.5*cos(6.2832*(s*.021-uTime*.42*sd+.25*sd)),0.),26.),hd=exp(-abs(uName.y-s)*.16)*step(s,uName.y+3.)*2.;float I=on*(.55+3.6*b)+hd;vec3 lc=vec3(1.,.55,.16);lit=lc*I*(grv*3.4+exp(-abs(e)*2.6/hw*3.)*.3);
  float ax=mod(s,hw*2.1)-hw*1.05;hv=dir*D+run*ax;hr=hw*.17;if(fract(floor(s/(hw*2.1))*.5)>.4)hv=vec2(9.);}
 if(kind==2){float D=d;hv=dir*max(0.,length(vec2(0.))+0.);}
 col=mix(col,au*(.8+.25*gr2),g*(1.-grv));me=g*(1.-grv);ro=mix(ro,.2+.16*gr,me);tilt=mix(tilt,tilt*step(-.3,d)+gt,g);tilt+=dir*exp(-d*d*50.)*.5*step(kind==3?-1e3:-.3,d);
 if(grv>.5){col=vec3(.004,.02,.014);ro=.3;}
 if(kind==2){float R=n1.x*0.;}
 float hl=length(hv);if(hl<hr*1.9){float ring_=smoothstep(hr*1.9,hr*1.5,hl);tilt+=normalize(hv+1e-5)*ring_*.55*step(hr,hl);if(hl<hr){vec2 vv=-Vd.xz/max(Vd.y,.05);float A=dot(vv,vv)+1e-6,B=dot(hv,vv),C=hl*hl-hr*hr,t=(-B+sqrt(max(B*B-A*C,0.)))/A;float sh=exp(-t*.85/hr*.5);vec2 wn=-(hv+vv*t)/hr;col=au*sh*.7*(.5+.5*max(dot(wn,normalize(vec2(-.5,-.8))),0.));me=.6;ro=.45;hole=1.;tilt=wn*1.4;if(t>4.5*hr)col*=.05;}}
}
float dust=smoothstep(.965,1.,h2(floor(W*7.)))*smoothstep(.2,.02,length(fract(W*7.)-.5-.25*(vec2(h2(floor(W*7.)+3.),h2(floor(W*7.)+8.))-.5)));col=mix(col,vec3(.5,.48,.43),dust*.55);ro=mix(ro,.9,dust);me*=1.-dust;
float sk=texture2D(tSk,su).x;sk=smoothstep(.5-2.4*px,.5+2.4*px,sk)*(1.-g)*(.86+.14*spk);col=mix(col,vec3(.72,.71,.66),sk);ro=mix(ro,.62,sk);
diffuseColor.rgb=col;gl=lit*uDim;bN=normalize(vec3(tilt.x,1.,tilt.y));bGold=me;float pr=clamp(ro,.06,1.),pm=me;`,
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=pr;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=pm;')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(bN,0.)).xyz);')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
{vec3 a=diffuseColor.rgb,R=reflect(-Vd,bN);vec3 sp=mix(vec3(.045),a,pm);float fr=pow(clamp(1.-dot(bN,Vd),0.,1.),5.);vec2 p=R.xz/max(R.y,.05);float st=exp(-sq((p.x*.94+p.y*.34-uSweep.x)*(5.-3.*pr)))*uSweep.z;totalEmissiveRadiance+=gl+lamps(vWp,bN,Vd,a*(1.-pm)*.34,sp,pr)+(sp+fr*.5)*st*(.3+.9*pm)*vec3(1.,.9,.72);}`,
      );
  };
  m.customProgramCacheKey = () => 'board';
  return m;
}

/* thin glass: only what it reflects */
export function glass({ tint = [1, 1, 1], strong = 1 } = {}) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: { uTint: { value: new T.Vector3(...tint) }, uK: { value: strong }, ...U },
    vertexShader:
      'varying vec3 vN,vWp;void main(){vec4 q=vec4(position,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;n=mat3(instanceMatrix)*n;\n#endif\nq=modelMatrix*q;vWp=q.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec3 vN,vWp;uniform vec3 uTint;uniform float uK;${GLOWS}${ROOM}void main(){vec3 V=normalize(cameraPosition-vWp),N=normalize(vN);if(dot(N,V)<0.)N=-N;float f=.05+.95*pow(clamp(1.-dot(N,V),0.,1.),4.);vec3 R=reflect(-V,N);vec3 c=room(R,.02)*f*1.5+lamps(vWp,N,V,vec3(0.),vec3(.12),.1);gl_FragColor=vec4(c*uTint*uK,clamp(f*.55,0.,.6));}`,
  });
}

/* the little screen: a grid of dots with a voice running along the bottom */
export const oled = () =>
  new T.ShaderMaterial({
    uniforms: {
      uSize: { value: new T.Vector2(1, 1) },
      uLev: { value: 1 },
      uVoice: { value: 0 },
      uHot: { value: new T.Vector4(0, 0, 0, 0) },
      ...U,
    },
    vertexShader:
      'varying vec2 vUv;varying vec3 vWp;void main(){vUv=uv;vec4 q=modelMatrix*vec4(position,1.);vWp=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec2 vUv;varying vec3 vWp;uniform vec2 uSize;uniform float uLev,uVoice,uTime;uniform vec4 uHot;${NOISE}${GLOWS}${ROOM}void main(){vec2 p=vec2(vUv.x,1.-vUv.y)*uSize,c=floor(p/.62),f=fract(p/.62)-.5;float dotm=smoothstep(.46,.34,max(abs(f.x),abs(f.y)));vec3 k=vec3(.0035,.005,.0055);float row=uSize.y/.62-c.y,a=(.5+.5*sin(c.x*.21+uTime*2.1))*(.5+.5*sin(c.x*.083-uTime*1.3))*(.45+.55*n2(vec2(c.x*.35,uTime*3.)))*uVoice,h=1.+a*(uSize.y>uSize.x?uSize.y*.11:uSize.y*.23),on=step(row,h)*step(1.5,row);vec3 col=mix(vec3(1.,.5,.08),vec3(1.,.2,.12),smoothstep(0.,uSize.y*.2,row));k+=dotm*(.012*vec3(1.,.6,.25)+on*col*.75)*uLev;vec2 hq=abs(p-uHot.xy)-uHot.zw;k+=dotm*step(max(hq.x,hq.y),0.)*vec3(.16,.075,.012)*uLev;vec3 V=normalize(cameraPosition-vWp),R=reflect(-V,vec3(0.,1.,0.));k+=room(R,.05)*.018;gl_FragColor=vec4(k,1.);}`,
  });
/* a memory chip with its lid off: thousands of cells in long rows, coloured only by the angle you look from */
export const silicon = () =>
  new T.ShaderMaterial({
    uniforms: {
      uSize: { value: new T.Vector2(1, 1) },
      uLev: { value: 1 },
      uHot: { value: new T.Vector4(0, 0, 0, 0) },
      ...U,
    },
    vertexShader:
      'varying vec2 vUv;varying vec3 vWp;void main(){vUv=uv;vec4 q=modelMatrix*vec4(position,1.);vWp=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader: `varying vec2 vUv;varying vec3 vWp;uniform vec2 uSize;uniform float uLev,uTime;uniform vec4 uHot;${NOISE}${GLOWS}${ROOM}
vec3 hue(float t){return .5+.5*cos(6.2832*(t+vec3(0.,.33,.62)));}
void main(){vec2 p=vec2(vUv.x,1.-vUv.y)*uSize,e=min(p,uSize-p);float m=min(e.x,e.y);vec3 V=normalize(cameraPosition-vWp),R=reflect(-V,vec3(0.,1.,0.));vec2 bk=vec2(uSize.x/6.,uSize.y/7.),b=floor(p/bk),f=(fract(p/bk)-.5)*bk;float in_=smoothstep(.42,.36,max(abs(f.x)-bk.x*.5+.9,abs(f.y)-bk.y*.5+.9));float ln=.5+.5*sin(p.x*38.),ln2=.5+.5*sin(p.y*31.),px=length(fwidth(p));float fade=smoothstep(.16,.05,px);float ph=dot(V.xz,vec2(1.7,1.2))*1.25+h2(b)*.13+p.x*.006+p.y*.011;vec3 ir=hue(ph);vec3 c=vec3(.006,.007,.012);c+=ir*vec3(.05,.045,.07)*in_*(1.-fade*.55+fade*(.6*ln*ln2));float bus=step(abs(fract(p.y/bk.y)-.5),.02)*0.+(1.-in_);c+=bus*vec3(.024,.018,.011)*(.6+.4*sin(p.y*9.)*sin(p.x*9.));
float cell=h2(floor(p/vec2(.55,.42))+floor(uTime*3.+h2(b)*7.)*.37);c+=in_*step(.9965,cell)*hue(h2(b)*.4+.1)*.9*uLev;float sc=exp(-abs(p.y-mod(uTime*9.+0.,uSize.y+30.)+6.)*1.4);c+=in_*sc*vec3(.05,.16,.2)*uLev;
vec2 hq=abs(p-uHot.xy)-uHot.zw;float hb=smoothstep(.3,-.3,max(hq.x,hq.y));c+=hb*ir*vec3(.03,.06,.075)+smoothstep(.22,.0,abs(max(hq.x,hq.y)))*step(.1,uHot.z)*vec3(.4,.9,1.)*.5;
float pad=step(.7,m)*step(m,1.7);vec2 pq=fract((e.x<e.y?p.yy:p.xx)/2.4)-.5;c=mix(c,vec3(.75,.55,.24)*(.25+room(R,.3)*.7),pad*step(abs(pq.x),.24));c+=(room(R,.06)*.055*(.5+ir*.8));gl_FragColor=vec4(c,1.);}`,
  });
