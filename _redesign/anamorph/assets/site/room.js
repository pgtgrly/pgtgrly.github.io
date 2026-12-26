/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The room itself, worked out for every point the eye falls on: the arched windows, the oak floor and what it mirrors, the panelling, the words on the walls. And the air in it.
import * as T from './kit/three.min.js';
import { HALL } from './picture.js';
import { LIGHT } from './light.js';

const VERTEX =
  'varying vec3 vW,vG;void main(){vW=position;vG=-normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}';
const FRAGMENT =
  LIGHT +
  `varying vec3 vW,vG;uniform vec3 uEye;uniform sampler2D uMir,uTc,uTn,uPA,uPB;uniform mat4 uPAm,uPBm;uniform vec2 uPk,uScr;
vec2 ink(sampler2D t,mat4 m,vec3 W){vec4 q=m*vec4(W,1.);vec2 u=q.xy/max(q.w,.05)*.5+.5,a=texture2D(t,u).rg;return q.w<.2||u.x<0.||u.y<0.||u.x>1.||u.y>1.?vec2(0.):a;}
float line(float d,float w,float f){float h=max(w,f*.75);return (1.-smoothstep(h-f*.5,h+f*.75,abs(d)))*min(1.,w/h);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// oak blocks laid in a herringbone. gives: along the block, across it, a number for the block, and how close to a joint
vec4 floorAt(vec2 p,float f,out vec2 dir){p=mat2(.7071,.7071,-.7071,.7071)*p/.13;f/=.13;const float n=6.;vec2 i=floor(p),q=p-i;float d=mod(i.x-i.y,2.*n),a,c;vec2 id;if(d<n){a=d+q.x;c=q.y;id=vec2(i.x-d,i.y);dir=vec2(.7071,.7071);}else{float k=2.*n-1.-d;a=k+q.y;c=q.x;id=vec2(i.x,i.y-k)+.37;dir=vec2(-.7071,.7071);}float e=min(min(a,n-a),min(c,1.-c));return vec4(a*.13,c*.13,h2(id),(1.-smoothstep(.02,.02+f,e))*min(1.,.05/max(f,.05)));}
void main(){vec3 P=vW,G=normalize(vG),V=normalize(uEye-P),N=G;float n0=nz(gl_FragCoord.xy);vec3 c;float L=length(uEye-P);
vec2 uv=abs(G.y)>.5?P.xz:abs(G.x)>.5?P.zy:P.xy;vec4 a=texture2D(uTc,uv*.09),b=texture2D(uTc,uv*.31+.4);vec2 t=texture2D(uTn,uv*.31).xy*2.-1.,t2=texture2D(uTn,uv*.9+.2).xy*2.-1.;float g=a.r*a.r*2.,g2=b.r*b.r*2.;vec3 fw=fwidth(P)+1e-5;
vec2 pa=ink(uPA,uPAm,P)*uPk.x,pb=ink(uPB,uPBm,P)*uPk.y;float pk=max(pa.x,pb.x);
float win=0.,sd=9.;vec3 cw=vec3(0.);if(G.x>.5){sd=wsd(P.yz);float f=fwidth(sd)*.75+1e-4;win=smoothstep(f,-f,sd);
if(win>0.){// a deep opening, a steel frame, and the evening
 bool B=big(P.z);vec4 w=B?WG:WS;float zc=B?0.:sign(P.z)*10.7,sill=.5,z=P.z-zc;vec3 R=-V;float m=.6/max(-R.x,1e-3);vec3 n=vec3(0.);
 float s=sign(R.z),tz=(s*w.x-z)/(R.z+s*1e-5);if(tz>0.&&tz<m&&P.y+R.y*tz<w.y){m=tz;n=vec3(0.,0.,-s);}if(R.y<-1e-4){float ty=(sill-P.y)/R.y;if(ty<m){m=ty;n=vec3(0.,1.,0.);}}
 vec2 o=vec2(z,P.y-w.z),v=vec2(R.z,R.y);float A=dot(v,v)+1e-6,Q=dot(o,v),D=Q*Q-A*(dot(o,o)-w.w*w.w);if(D>0.){float ta=(-Q+sqrt(D))/A;if(ta>=0.&&ta<m&&P.y+R.y*ta>w.y){m=ta;vec2 e=normalize(o+v*ta);n=vec3(0.,-e.y,-e.x);}}
 vec3 H=P+R*m;if(n.y==0.&&n.z==0.){float f=fwidth(H.z)+fwidth(H.y)+.001,k=bars(H.yz,min(f*.6,.06));vec3 fr=vec3(.022,.026,.03)*(soft(P+vec3(.5,0.,0.),vec3(1.,0.,0.))*2.+.4);cw=mix(fr,out_(R,0.)*.97,k);}
 else{float dep=(P.x-H.x)/.6;cw=vec3(.66,.58,.48)*(soft(P+vec3(.6,0.,0.),n)*(1.-dep*.5)+vec3(1.1,1.05,1.05)*(.2+dep*.6)+uSunC*max(dot(n,uSunV),0.)*step(.12,dep));}}}
vec3 al=white(G);float gloss=0.,rough=.05;
if(G.y>.5){vec2 dr;vec4 h=floorAt(P.xz,max(fw.x,fw.z),dr);float w=clamp(L*.02,0.,1.);vec2 q=vec2(h.x*.35+h.z*7.,h.y*3.+h.z*13.);float gr=texture2D(uTc,q).r;gr*=gr*2.;al*=mix((.55+.8*h.z)*(.55+.55*gr),.95,w*.55);al=mix(al,al*vec3(1.12,.93,.8),fract(h.z*7.3));al*=1.-.8*h.w;al*=.8+.25*g;vec2 k=(vec2(h.z,fract(h.z*31.7))-.5)*.011;N=normalize(G+vec3(k.x+t.x*.006,0.,k.y+t.y*.006));gloss=(.75+.35*smoothstep(.2,.8,g2*.6+a.a*.5))*(1.-.7*h.w);rough=.012+.02*(1.-smoothstep(.2,.8,g2));}
else if(G.y<-.5){float x=mod(P.z,.34)-.17;al*=.75+.35*g2;al*=1.-.75*line(abs(x)-.17,.006,fw.z);}
else{float s=abs(G.x)>.5?P.z:P.x,fs=abs(G.x)>.5?fw.z:fw.x;al*=.9+.13*g;al=mix(al,al*vec3(.86,.8,.72),smoothstep(.5,.8,a.r)*.6+.22*smoothstep(4.,0.,P.y)*g2);N=normalize(G+(abs(G.x)>.5?vec3(0.,t2.y,t2.x):vec3(t2,0.))*.05+(abs(G.x)>.5?vec3(0.,t.y,t.x):vec3(t,0.))*.04);
 if(G.x>.5){float r=abs(sd-.24);al=mix(al,vec3(.7,.62,.52),smoothstep(.25,.24,r));al*=1.-.5*line(sd-.48,.012,fwidth(sd))-.3*line(sd-.06,.012,fwidth(sd))-.18*line(sd-.4,.03,fwidth(sd));}
 float d=smoothstep(1.1+fw.y,1.1-fw.y,P.y)*step(.48,sd);if(d>0.){vec3 pt=vec3(.10,.155,.13)*(.85+.3*g2);float x=mod(s,1.5)-.75,y=P.y;float bx=max(abs(x)-.6,abs(y-.6)-.3),l=line(bx,.012,max(fs,fw.y));pt*=1.-.55*l;pt*=1.+.6*line(bx+.03,.008,max(fs,fw.y))*step(0.,y-.6);pt*=1.-.8*line(y-.17,.006,fw.y);pt=mix(pt,pt*1.7,line(y-1.075,.018,fw.y));pt*=1.-.7*line(y-1.045,.008,fw.y);al=mix(al,pt,d);gloss=.55*d;rough=.12;N=normalize(mix(N,G,d*.7));}}
al=mix(al,vec3(.012,.013,.02),pk*(.98-.04*g2));
float S=sunWin(P);if(S>.002)S*=shade(P,G,1.,n0*6.28);vec3 E=around(P,G,0.);
vec3 D=abs(P-(LO+HI)*.5)-(HI-LO)*.5;float cr=1.;vec3 e=exp(D*2.2)*(1.-abs(G));cr-=.34*max(e.x,max(e.y,e.z));
c=al*(E*cr+uSunC*max(dot(N,uSunV),0.)*S+flash(P,G));
if(G.y>.5){vec3 R=reflect(-V,N);R.y=max(R.y,.004);float nv=max(V.y,0.);vec3 m=seen(P,R,rough);vec2 u=gl_FragCoord.xy*uScr+vec2(N.x,N.z)*.5*vec2(1.,-1.);vec4 o=textureLod(uMir,u,1.+rough*40.);m=mix(m,o.rgb/max(o.a,.02),clamp(o.a,0.,1.));float F=.055+.9*pow(1.-nv,4.2);F*=gloss*(1.-pk);c=mix(c,m,clamp(F,0.,1.));vec3 H=normalize(uSunV+V);c+=uSunC*S*pow(max(dot(N,H),0.),420.)*1.6*gloss;}
else if(gloss>0.){float nv=max(dot(N,V),0.);c=mix(c,seen(P,reflect(-V,N),rough),(.04+.7*pow(1.-nv,5.))*gloss);}
c=mix(c,cw,win);gl_FragColor=vec4(max(c,0.),1.);}`;
export function room(hall, sh) {
  /* the room */
  const box = new T.BoxGeometry(HALL.x1 - HALL.x0, HALL.y, HALL.z1 - HALL.z0);
  box.translate((HALL.x0 + HALL.x1) / 2, HALL.y / 2, (HALL.z0 + HALL.z1) / 2);
  const rm = (hall.room = new T.Mesh(box, sh(VERTEX, FRAGMENT, { side: T.BackSide })));
  rm.frustumCulled = false;
  rm.renderOrder = 2;
  hall.scene.add(rm); // last: most of it is behind something
}

/* dust: a few hundred specks that only show where the sun gets to them */
export function dust(hall, sh, small) {
  const M = small ? 160 : 320,
    dg = new T.InstancedBufferGeometry();
  dg.setAttribute(
    'position',
    new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
  );
  dg.setIndex([0, 1, 2, 0, 2, 3]);
  dg.setAttribute(
    'iA',
    new T.InstancedBufferAttribute(
      Float32Array.from({ length: M * 4 }, (_, i) => Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1),
      4,
    ),
  );
  dg.instanceCount = M;
  const dm = (hall.dust = new T.Mesh(
    dg,
    sh(
      LIGHT +
        `attribute vec4 iA;varying vec3 vA;uniform vec2 uScr;uniform float uPx,uTime;uniform vec3 uEye;void main(){vec3 R=vec3(9.,5.,9.),d=vec3(sin(uTime*.11+iA.w*40.),-uTime*.05*(.4+iA.w),cos(uTime*.09+iA.w*70.))*.5,w=uEye+(fract(iA.xyz+(d-uEye)/R)-.5)*R;vec4 a=projectionMatrix*viewMatrix*vec4(w,1.);float s=w.y>.05&&w.y<HI.y&&w.x>LO.x&&w.x<HI.x&&abs(w.z)<HI.z?sunWin(w):0.;if(s>.01){vec3 k=(uShM*vec4(w,1.)).xyz*.5+.5;s*=step(k.z,texture2D(uShD,k.xy).x);}float px=max(uPx*.0045*(.5+iA.w)/max(a.w,.3),1.3);s*=smoothstep(.5,1.4,a.w)*smoothstep(5.,3.,a.w)*min(1.,3./px);vA=vec3(position.xy,s*(.35+.65*sin(uTime*(.7+iA.w)+iA.x*50.)*.5+.3));a.xy+=position.xy*px*uScr*2.*a.w;gl_Position=s>.01?a:vec4(2.,2.,2.,1.);}`,
      LIGHT +
        'varying vec3 vA;void main(){float r=dot(vA.xy,vA.xy);gl_FragColor=vec4(uSunC*.55*vA.z*smoothstep(1.,.1,r),1.);}',
      { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
    ),
  ));
  dm.frustumCulled = false;
  dm.renderOrder = 6;
  hall.scene.add(dm);
}

/* the beams of the sun */
export function beams(look, U) {
  look.mRays = look.mat(
    '\n#define TAPS 1\n' +
      LIGHT +
      `uniform sampler2D tD;uniform mat4 uInv,uCam;uniform vec3 uSunS;void main(){vec4 v=uInv*vec4(vec3(vUv,texture2D(tD,vUv).x)*2.-1.,1.);vec3 q=v.xyz/v.w,w=mat3(uCam)*q,o=uCam[3].xyz;float L=length(w);w/=max(L,1e-4);L=min(L,30.);float j=nz(gl_FragCoord.xy),s=0.;for(int i=0;i<22;i++){vec3 p=o+w*L*(float(i)+j)/22.;float a=sunWin(p);if(a>.01){vec3 k=(uShM*vec4(p,1.)).xyz*.5+.5;a*=step(k.z,shD(k.xy));}s+=a;}float m=dot(w,uSunV);gl_FragColor=vec4(uSunC*s/22.*L*.014*(.5+1.7*pow(max(m,0.),6.))*uSunS.z,1.);}`,
    { ...look.U, ...U },
  );
}
