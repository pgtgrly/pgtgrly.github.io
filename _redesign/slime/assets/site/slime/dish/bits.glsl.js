/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What lies on the plate and is not alive: oats, salt, bombs. And the drops that fly.
import { HEAD, LIB } from '../glsl.js';
import { CAM, LAY, FILM } from './look.glsl.js';
// 0 an oat flake, 1 salt, 2 a bomb, 3 a small blue penguin. uFilm: it lies on top of everything, so it goes straight to the screen
export const BIT_V =
  HEAD +
  CAM +
  LAY +
  'in vec2 a;in vec4 b;in vec4 c;out vec2 q;flat out vec4 k;flat out float an;void main(){q=a*1.12;k=c;an=b.w;float cc=cos(b.w),s=sin(b.w);vec2 p=q*b.z;gl_Position=lay(vec3(b.xy+vec2(p.x*cc-p.y*s,p.x*s+p.y*cc),0.));}';
export const BIT_F =
  HEAD +
  LIB +
  FILM +
  `in vec2 q;uniform float uFilm;flat in vec4 k;flat in float an;uniform vec2 uLd;uniform float uTime;out vec4 o;float seg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
void main(){vec2 l=ro(-an)*uLd;vec3 L=normalize(vec3(l,.8)),c=vec3(0.);float a=0.,px=fwidth(q.x)*1.2,s=k.y;vec3 n=vec3(0.,0.,1.);
if(k.x<.5){vec2 p=q*vec2(1.,1.42);p.y+=.12*p.x*p.x*(h2(vec2(s,2.))-.5)*4.;float r=length(p)+.10*(fb(p*2.6+s*9.)-.5)+.05*(fb(p*7.+s)-.5);a=ss(.94,.94-px*1.4,r);float cr=abs(p.y+.07*sin(p.x*3.+s*5.)),g=ss(.13,.0,cr)*ss(.9,.55,abs(p.x));vec2 gd=vec2(fb(p*6.+s+vec2(.06,0.))-fb(p*6.+s-vec2(.06,0.)),fb(p*6.+s+vec2(0.,.06))-fb(p*6.+s-vec2(0.,.06)));n=normalize(vec3(p*vec2(.55,.9)*pow(r,2.)-gd*2.2+vec2(0.,sign(p.y)*-g*.6),1.));c=mix(vec3(.80,.62,.36),vec3(.93,.80,.56),fb(p*5.+s*3.));c*=1.-.45*g;c=mix(c,vec3(.50,.30,.12),ss(.70,.98,r)*.7);c*=.35+.95*max(dot(n,L),0.);c+=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),24.)*.08;c=mix(c,c*vec3(1.05,.78,.30),k.z);}
else if(k.x<1.5){for(int i=0;i<22;i++){float f=float(i);vec2 p=q-(vec2(h2(vec2(f,s)),h2(vec2(s,f+3.)))-.5)*1.5*vec2(1.,.9);if(length(q-p)>.86)continue;float z=.07+.11*h2(vec2(f,s+7.));p=ro(h2(vec2(f+9.,s))*3.)*p;float e=max(abs(p.x),abs(p.y))-z;float m=ss(px,-px,e);if(m<=0.)continue;float br=.35+.5*h2(vec2(f*3.,s))+.5*step(abs(p.x)+abs(p.y),z*.9)*h2(vec2(f,s*2.))+.6*ss(-.03,.0,e);c=mix(c,vec3(.80,.90,1.)*br,m);a=max(a,m*.92*k.z);}}
else if(k.x<2.5){float R=.60;vec2 p=q*1.06-vec2(-.03,.09);float dsk=length(q);a=ss(1.,1.-px*1.5,dsk);c=mix(vec3(.90,.87,.78),vec3(1.,.105,.012),ss(.90,.90-px*1.5,dsk));float gr=fb(q*9.);c*=.72+.4*gr;c*=.62+.5*max(dot(normalize(vec3(q*pow(dsk,6.)*1.2,1.)),L),0.);
vec2 cp=p-vec2(.33,-.50);cp=ro(-.58)*cp;float cap=max(abs(cp.x)-.155,abs(cp.y)-.12),fu=min(min(seg(p,vec2(.40,-.60),vec2(.50,-.71)),seg(p,vec2(.50,-.71),vec2(.62,-.70))),seg(p,vec2(.62,-.70),vec2(.68,-.62)));c=mix(c,vec3(.90,.86,.74)*(.7+.4*sin(dot(p,vec2(60.,40.)))),ss(.034,.034-px,fu));float b=length(p)-R;float shd=ss(.16,-.02,length(p-l*-.07)-R);c*=1.-.45*shd*step(0.,b);vec3 m=normalize(vec3(p/R,sqrt(max(.02,1.-dot(p,p)/R/R))));vec3 blk=vec3(.012,.012,.016)+vec3(.10,.105,.12)*pow(max(dot(m,L),0.),1.4)+vec3(1.)*pow(max(dot(m,normalize(L+vec3(0.,0.,1.))),0.),60.)*.8+vec3(.5,.2,.08)*pow(1.-m.z,3.)*.5+.02*gr;c=mix(c,blk,ss(px,-px,cap));c=mix(c,blk,ss(px,-px,b));
float ck=min(min(seg(p,vec2(-.42,-.36),vec2(-.24,-.17)),seg(p,vec2(-.24,-.17),vec2(-.33,-.01))),min(seg(p,vec2(-.33,-.01),vec2(-.10,.12)),min(seg(p,vec2(-.10,.12),vec2(-.20,.30)),seg(p,vec2(-.24,-.17),vec2(-.08,-.24)))));c=mix(c,vec3(.93,.90,.82),ss(.030,.030-px,ck));vec2 sp=p-vec2(.70,-.60);float st=9.;for(int i=0;i<3;i++){float g=float(i)*1.0472+.3+k.z*uTime*3.;vec2 d=vec2(cos(g),sin(g))*(.17+.05*k.z*sin(uTime*23.+float(i)*2.));st=min(st,seg(sp,-d,d));}float sa=ss(.034,.034-px,st);c=mix(c,mix(vec3(.95,.92,.83),vec3(2.2,1.5,.7),k.z),sa);a=max(a,sa);c=mix(c,c*vec3(.9,.62,.18),k.w*.35);}
else{vec2 p=q*vec2(1.,-1.);p.y-=.02;float fl=sin(uTime*5.)*.10*k.z,bd=length((p-vec2(0.,-.08))*vec2(1.45,1.08))-.80;float wl=length(ro(.55+fl)*(vec2(abs(p.x),p.y)-vec2(.62,-.12))*vec2(3.2,1.25))-.52;float ft=length((vec2(abs(p.x),p.y)-vec2(.24,-.84))*vec2(1.,1.9))-.20;vec3 N=normalize(vec3(p*.9,.75));N.y=-N.y;float li=.45+.75*max(dot(N,L),0.);float m1=ss(px,-px,ft);c=mix(c,vec3(1.,.42,.05)*li,m1);a=max(a,m1);float m2=ss(px,-px,wl);c=mix(c,vec3(.03,.22,.62)*li,m2);a=max(a,m2);float m3=ss(px,-px,bd);c=mix(c,vec3(.05,.42,.86)*li,m3);a=max(a,m3);float bl=length((p-vec2(0.,-.26))*vec2(1.65,1.25))-.62;c=mix(c,vec3(.90,.95,1.)*li,ss(px,-px,bl)*m3);vec2 ep=vec2(abs(p.x)-.20,p.y-.32);c=mix(c,vec3(1.),ss(.135,.135-px,length(ep)));c=mix(c,vec3(.01,.015,.05),ss(.068,.068-px,length(ep-vec2(.0,-.02))));vec2 bk=p-vec2(0.,.13);c=mix(c,vec3(1.,.45,.04)*li*1.1,ss(px,-px,max(abs(bk.x)*.9+bk.y*-.6-.09,bk.y-.06)));c+=pow(max(dot(N,normalize(L+vec3(0.,0.,1.))),0.),40.)*.35*m3;}
if(a<.004)discard;c=max(c,0.);if(uFilm>0.)c=film(c);o=vec4(c*a,a);}`;
export const DUST_V =
    HEAD +
    CAM +
    LAY +
    'in vec4 b;in vec4 c;uniform float uDpr;out vec4 k;void main(){vec4 p=lay(b.xyz);k=c;gl_Position=p;gl_PointSize=clamp(b.w*uB.z/max(p.w,1.),1.,60.)*uDpr;}',
  DUST_F =
    HEAD +
    LIB +
    'in vec4 k;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);float a=ss(1.,.35,r)*k.w;float hl=ss(.5,.0,length(q-vec2(-.3,-.35)));o=vec4((k.rgb*(.55+.6*(1.-r))+hl*.5)*a,a);}';
