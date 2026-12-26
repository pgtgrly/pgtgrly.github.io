/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Light. A lamp under the bench shines up through everything, and one tall window throws its shape on whatever is wet.
import * as T from '../kit/three.min.js';
import { GLSL } from '../kit/look.js';
import { SIDE } from './grow.js';
export const LAMP = {
  uLamp: { value: 1 },
  uDark: { value: 0 },
  uFlash: { value: 0 },
  uT: { value: 0 },
  uSpot: { value: Array.from({ length: 8 }, () => new T.Vector4(0, -99, 0, 1)) },
  uSpotC: { value: Array.from({ length: 8 }, () => new T.Vector3()) },
};
export const ROOM = `${GLSL.NOISE}uniform float uLamp,uDark,uFlash,uT;
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float pane(vec2 q,vec2 c,vec2 h,float s){vec2 d=abs(q-c)-h;return smoothstep(s,-s,max(d.x,d.y));}
// what a ray meets after it leaves a wet surface: the window at the back on the left, a long lamp on the right, and a dim ceiling
vec3 room(vec3 P,vec3 R,float s){vec3 c=mix(vec3(.05,.055,.065),vec3(.2,.21,.23),clamp(R.y,0.,1.));float day=1.-uDark;if(R.z<-.02){float t=(-34.-P.z)/R.z;vec2 q=vec2(P.x+R.x*t-floor(P.x/24.+.5)*24.,P.y+R.y*t);float w=0.;for(int i=0;i<2;i++)for(int j=0;j<5;j++)w+=pane(q,vec2(-20.+float(i)*7.4,19.+float(j)*9.4),vec2(3.3,4.3),.22+s*26.);c+=vec3(.93,.98,1.08)*w*15.*(day+.012);}
if(R.x>.02){float t=(26.-(P.x-floor(P.x/24.+.5)*24.))/R.x;vec2 q=vec2(P.z+R.z*t,P.y+R.y*t);c+=vec3(1.,.95,.86)*pane(q,vec2(-4.,26.),vec2(9.,3.),.3+s*20.)*3.4*(day+.01);}
c+=vec3(1.,.62,.25)*uFlash*3.*max(0.,R.y);return c*mix(.05,1.,day);}
const vec3 BOX=vec3(1.34,1.32,1.27);
`;
const VERT =
  'varying vec3 vP,vN;varying vec2 vU;void main(){vU=uv;vec4 p=vec4(position,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;n=mat3(instanceMatrix)*n;\n#endif\np=modelMatrix*p;vP=p.xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*p;}';
export const RELIEF = 0.175;

// the jelly and everything growing on it, lit from below, with the window on every wet back
export function jelly(dish, { lift = null } = {}) {
  const u = {
    ...LAMP,
    tA: { value: dish.A.texture },
    tB: { value: dish.B.texture },
    uTx: { value: 1 / dish.n },
    uLod: { value: Math.max(0, Math.log2(dish.n / 360) + 0.75) },
    uWall: dish.u.uWall,
    uWalls: dish.u.uWalls,
    uLift: { value: lift || [0, 0, 0, 0, 0, 0] },
    uGel: { value: new T.Vector3(0.93, 0.8, 0.56) },
    uBlast: dish.u.uBlast,
  };
  return new T.ShaderMaterial({
    uniforms: u,
    vertexShader: `uniform sampler2D tA;uniform float uLod;uniform vec3 uWall[6];uniform int uWalls;uniform float uLift[6];varying vec3 vP;varying vec2 vU,vQ;varying float vE;void main(){vU=uv;vec3 p=position;vQ=vec2(p.x,-p.z);float e=-9.;for(int i=0;i<uWalls;i++){float d=uWall[i].z-length(vQ-uWall[i].xy);if(d>e){e=d;p.y=position.y+uLift[i];}}vE=e;p.y+=textureLod(tA,uv,uLod).a*${RELIEF.toFixed(3)}+.1*exp(-max(e,0.)*11.);vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:
      ROOM +
      `uniform sampler2D tA,tB;uniform vec3 uWall[6];uniform vec3 uGel;uniform vec4 uBlast;uniform float uTx;varying vec3 vP;varying vec2 vU,vQ;varying float vE;
void main(){if(vE<0.)discard;vec4 a=texture2D(tA,vU),b=texture2D(tB,vU);float e=uTx*1.1,h=a.a,G=${(RELIEF / SIDE).toFixed(5)}/(2.*e);vec2 g=vec2(texture2D(tA,vU+vec2(e,0.)).a-texture2D(tA,vU-vec2(e,0.)).a,texture2D(tA,vU+vec2(0.,e)).a-texture2D(tA,vU-vec2(0.,e)).a)*G;
vec2 w=vec2(vn(vQ*1.7+3.)-vn(vQ*1.7+vec2(3.3,3.)),vn(vQ*1.7+3.)-vn(vQ*1.7+vec2(3.,3.3)))*.05;float men=1.1*exp(-max(vE,0.)*11.);vec2 c0=vec2(0.);float best=-9.;for(int i=0;i<6;i++){float d=uWall[i].z-length(vQ-uWall[i].xy);if(uWall[i].z>0.&&d>best){best=d;c0=uWall[i].xy;}}vec2 out2=normalize(vQ-c0+1e-5);
float dead=b.a;g+=dead*.02*(vec2(vn(vQ*40.),vn(vQ*40.+9.))-.5);vec3 N=normalize(vec3(-g.x-w.x-out2.x*men,1.,g.y+w.y+out2.y*men)),V=normalize(cameraPosition-vP),R=reflect(-V,N);float nv=max(dot(N,V),0.),occ=smoothstep(.03,.16,h),slope=1.-N.y;
vec3 ab=a.rgb,T=exp(-ab*(.35+1.35*h)/max(nv,.45)),alb=exp(-ab*.82);
// light from the bench, bent away where a colony is steep, and browner where the jelly is deep
vec3 gel=pow(uGel,vec3(1.+.35*exp(-vE*2.4)));vec3 up=BOX*uLamp*gel*(1.-.28*exp(-vE*7.))*(1.06-.2*smoothstep(.5,4.6,length(vQ-vec2(-.6,-.4))));up*=mix(1.,.5,smoothstep(.02,.5,slope)*occ);up*=1.-.12*dead*vn(vQ*22.);{vec2 q=(vQ+vec2(V.x,-V.z)*.16)*3.1;vec3 r=h23(floor(q)+11.);float R=.02+.045*r.z,l=length(fract(q)-.2-.6*r.xy);if(r.z>.86)up*=1.-(.34*smoothstep(R,R*.72,l)*smoothstep(R*.45,R*.8,l)-.12*smoothstep(R*.4,0.,l))*(1.-occ);}
vec3 L=normalize(vec3(-.5,.74,-.62));float sh=0.,k=0.;for(int i=1;i<7;i++){float t=float(i)*.035;vec2 q=vU+vec2(L.x,-L.z)*t/${SIDE.toFixed(2)};sh=max(sh,texture2D(tA,q).a*${RELIEF.toFixed(3)}-h*${RELIEF.toFixed(3)}-t*L.y*.55);}sh=1.-smoothstep(0.,.05,sh)*.55;
float day=1.-uDark;vec3 top=vec3(.92,.96,1.04)*max(dot(N,L),0.)*sh*.62*day+vec3(.2,.2,.21)*day*(.6+.4*N.y);vec3 c=up*T*mix(1.,.72,occ)+alb*top*occ*(.42+.3*h);
// a little of the light runs sideways inside the thick ones
c+=up*alb*alb*smoothstep(.25,.9,h)*.1;
vec3 deep=vec3(0.);if(uDark>.001)for(int i=0;i<12;i++){float t=float(i)+.5,q=t*2.39996,r=sqrt(t/12.);vec2 o=vec2(cos(q),sin(q))*r;deep+=textureLod(tB,vU+o*.028,3.4).rgb*.06*(1.-r*.6)+textureLod(tB,vU+o*.085,4.6).rgb*.062*(1.-r*.7);}c+=uDark*(b.rgb*(2.6+3.*h)+deep*1.5*gel+vec3(.0015,.003,.006));
float F=.028+.972*pow(1.-nv,5.);vec3 E=mix(room(vP,R,.012+dead*.05),room(vP,R,.2),occ*.35);c=c*(1.-F)+E*F*mix(.8,1.2,occ);
if(uBlast.w>0.){float l=length(vQ-uBlast.xy)-uBlast.z;c+=vec3(1.,.75,.4)*exp(-l*l*22.)*.5*uBlast.w;}
gl_FragColor=vec4(max(c,0.),1.);}`,
  });
}
// clear plastic: you only see it where it turns away from you, where it is cut, and where the window lands on it
export function clear({ tint = [0.9, 0.95, 0.97], strength = 1, wet = 0 } = {}) {
  return new T.ShaderMaterial({
    uniforms: { ...LAMP, uTint: { value: new T.Vector3(...tint) }, uWet: { value: wet } },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: VERT,
    fragmentShader:
      ROOM +
      `uniform vec3 uTint;uniform float uWet;varying vec3 vP,vN;varying vec2 vU;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(dot(N,V)<0.)N=-N;float a0=0.;if(uWet>0.&&N.y>.5){vec2 q=vP.xz*2.6;float m=0.;for(int k=0;k<2;k++){vec2 i=floor(q),f=fract(q);vec3 r=h23(i+float(k)*7.);vec2 d=f-.25-.5*r.xy;float R=.1+.2*r.z,l=length(d);if(l<R){N=normalize(N+vec3(d.x,0.,d.y)/R*.8);m=1.;}q=q*1.9+3.;}a0=m*.16*uWet;}float nv=abs(dot(N,V)),F=.04+.96*pow(1.-nv,4.);vec3 R=reflect(-V,N),E=room(vP,R,.02);float edge=pow(1.-nv,2.2),a=clamp(.035+edge*.5+a0,0.,.8)*${strength.toFixed(2)};vec3 body=uTint*BOX*uLamp*mix(.8,.38,edge)+vec3(.004,.01,.018)*uDark;vec3 c=body*a+E*F*.9;gl_FragColor=vec4(c,clamp(a+F*.55,0.,1.));gl_FragColor.rgb/=max(gl_FragColor.a,.001);}`,
  });
}
// coloured water in a tube
export function broth() {
  return new T.ShaderMaterial({
    uniforms: { ...LAMP },
    vertexShader: 'attribute vec3 aInk;varying vec3 vInk;' + VERT.replace('vU=uv;', 'vU=uv;vInk=aInk;'),
    fragmentShader:
      ROOM +
      `varying vec3 vP,vN,vInk;varying vec2 vU;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float nv=max(dot(N,V),0.),F=.04+.96*pow(1.-nv,5.);float pad=.09+1.1*exp(-max(abs(vP.x-floor(vP.x/24.+.5)*24.)-5.3,0.)*.75);vec3 c=BOX*uLamp*pad*exp(vInk*(.3+1.1*nv))*mix(.55,1.05,nv)+vec3(.3,.32,.35)*(1.-uDark)*exp(vInk*1.2)*max(N.y,0.);c+=exp(vInk*1.35)*uDark*(.5+.9*nv)*.85;c=c*(1.-F)+room(vP,reflect(-V,N),.02)*F*1.2;gl_FragColor=vec4(c,1.);}`,
  });
}
// the bench is dark resin, a little scratched and dusty, and it picks up the light that spills off each pad
export const PAD = 5.02;
export function bench() {
  return new T.ShaderMaterial({
    uniforms: { ...LAMP },
    vertexShader: VERT,
    fragmentShader:
      ROOM +
      `uniform vec4 uSpot[8];uniform vec3 uSpotC[8];varying vec3 vP,vN;float box2(vec2 p,float r){vec2 d=abs(p)-r+.35;return length(max(d,0.))+min(max(d.x,d.y),0.)-.35;}
void main(){vec2 p=vP.xz;vec2 q=vec2(p.x-floor(p.x/24.+.5)*24.,p.y);float d=max(box2(q,${(5.24).toFixed(2)}),0.);vec3 V=normalize(cameraPosition-vP);float sp=h21(floor(p*46.)),dust=smoothstep(.988,1.,h21(floor(p*70.+3.)))*.09,cl=vn(p*.6)*.5+vn(p*2.3)*.3;vec3 alb=vec3(.021,.024,.027)*(.75+.7*cl)+vec3(.02)*step(.93,sp)+dust;
float spill=uLamp*(.75*exp(-d*1.15)+.22*exp(-d*.3)),shade=smoothstep(-.05,.55,d);vec3 c=alb*(BOX*spill*2.4*shade+vec3(.5,.54,.6)*(1.-uDark)*.85);
vec2 g=(vec2(vn(p*.6),vn(p*.6+7.))-.5)*.016;vec3 N=normalize(vec3(g.x,1.,g.y)),R=reflect(-V,N);float F=.035+.965*pow(1.-max(dot(N,V),0.),5.);c+=room(vP,R,.12)*F*(.5+.1*cl);
// the lit edge of the pad, mirrored
c+=BOX*uLamp*F*1.4*exp(-d*2.2)*shade;for(int i=0;i<8;i++){vec4 a=uSpot[i];if(a.w>0.){float l=length(p-a.xy)/a.z;c*=1.-a.w*(1.-smoothstep(.7,1.3,l));c+=uSpotC[i]*exp(-max(l-.9,0.)*1.7)*uDark*.2*alb*30.;}}gl_FragColor=vec4(max(c,0.),1.);}`,
  });
}
// the pad itself: light led in from its edges through a milky sheet
export function pad() {
  return new T.ShaderMaterial({
    uniforms: { ...LAMP },
    vertexShader: VERT,
    fragmentShader:
      ROOM +
      `uniform vec4 uSpot[8];varying vec3 vP,vN;varying vec2 vU;void main(){vec2 u=abs(vU-.5)*2.;float g=1.04-.26*smoothstep(.1,1.35,length(u))+.1*max(pow(u.x,8.),pow(u.y,8.))+.02*vn(vP.xz*.7);vec3 c=BOX*uLamp*g;float o=1.;for(int i=0;i<8;i++){vec4 q=uSpot[i];if(q.w<=0.)continue;float l=length(vP.xz-q.xy)/q.z;o*=1.-q.w*(1.-smoothstep(.9,1.12,l));o*=1.+.14*smoothstep(1.,1.02,l)*smoothstep(1.09,1.03,l);}c*=o;c*=1.-.06*step(.9975,h21(floor(vP.xz*42.)));vec3 V=normalize(cameraPosition-vP),R=reflect(-V,vec3(0.,1.,0.));float F=.04+.96*pow(1.-max(V.y,0.),5.);c=c*(1.-F)+room(vP,R,.03)*F*.8+vec3(.006,.008,.011)*uDark;gl_FragColor=vec4(c,1.);}`,
  });
}
// brushed aluminium round it
export function frame() {
  return new T.ShaderMaterial({
    uniforms: { ...LAMP },
    vertexShader: VERT,
    fragmentShader:
      ROOM +
      `varying vec3 vP,vN;varying vec2 vU;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float b=vn(vP.xz*2.+vP.y*3.)-.5;N=normalize(N+vec3(b,0.,-b)*.03);vec3 R=reflect(-V,N);float F=.05+.95*pow(1.-max(dot(N,V),0.),5.);vec3 c=vec3(.03,.031,.034)*(1.-uDark*.95)*(1.2+N.y)+room(vP,R,.2)*(.02+F*.4)+BOX*uLamp*.018;gl_FragColor=vec4(c,1.);}`,
  });
}
