/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { HEAD, ROOM } from './optics.js';
// A bubble is a hole in the cola, so it bends light outwards: through its middle you see the glass behind it, small and wide, and past three
// quarters of the way out the light can't get in at all and is thrown back like a mirror. That is the bright ring.
export const BEADV = `#version 300 es
in vec2 p;in vec4 iA,iB;uniform vec4 uCam;uniform float uAsp,uPx;out vec2 q;out vec2 suv;flat out vec4 v;flat out vec3 at;
void main(){float s=(uCam.w-1.)/(uCam.w-1.+iA.z);float blur=iB.x,R=iA.w*s,pad=1.+blur/max(R,1e-5)+uPx*1.6/max(R,1e-5);vec2 c=(iA.xy-uCam.xy)*s;
 vec2 w=c+p*R*pad*vec2(iB.w,1./iB.w);q=p*pad;v=vec4(blur/max(R,1e-5),iB.y,iB.z,R);at=vec3(iA.xy,iA.z);vec2 n=w/uCam.z/vec2(1.,uAsp);suv=c/uCam.z/vec2(1.,uAsp)*.5+.5;gl_Position=vec4(n,0,1);if(iA.w<=0.)gl_Position=vec4(9,9,9,1);}`;
export const BEAD = `${HEAD}${ROOM}
in vec2 q;in vec2 suv;flat in vec4 v;flat in vec3 at;out vec4 o;uniform sampler2D tScene;uniform vec4 uCam;uniform float uAsp,uPx,uGain;
vec3 around(vec3 d,float lod){float zf=1.-at.z*.9;vec2 h=d.xz;float l=length(h)+1e-4;h/=l;float ch=max(-(at.x*h.x+zf*h.y)*2.,.0);if(at.z>.02){float b=at.x*h.x+zf*h.y;ch=-b+sqrt(max(b*b-(at.x*at.x+zf*zf)+1.,0.));}ch=max(ch,0.)/l;
 if(d.y>.02)ch=min(ch,max(uLevel-at.y,0.)/d.y);vec3 far=room(d)*exp(-uSig*ch*.8);vec2 off=d.xy/max(-d.z,.30)*.42/uCam.z/vec2(1.,uAsp);vec3 near=textureLod(tScene,suv+off,lod).rgb;return mix(far,near,smoothstep(-.35,-.75,d.z));}
void main(){if(v.z>2.5){float r=length(q),bl=v.x,cv=smoothstep(1.+bl+uPx*1.3/v.w,1.-bl,r);if(cv<=0.)discard;float nz=sqrt(max(1.-r*r,.02));if(v.z>3.5){float k=1.-sat(r);o=vec4(vec3(3.2,1.5,.45)*k*k*uSun.z,k*k*.3);return;}vec3 c=textureLod(tScene,suv-q*.05,2.5).rgb*exp(-uSig*nz*.34)*1.1+room(vec3(2.*nz*q,2.*nz*nz-1.))*.07+vec3(1.,.7,.4)*.22*uSun.z*smoothstep(-.2,-.9,q.y);c*=1.-.6*smoothstep(.75,1.,r);o=vec4(c*cv,cv);return;}float r=length(q),bl=v.x,e=uPx*1.3/v.w;float cov=smoothstep(1.+bl+e,1.-bl-e*.2,r);if(cov<=0.)discard;float soft=1./(1.+bl);vec2 u=q*soft;float b=min(length(u),.9995),nz=sqrt(1.-b*b);vec2 dir=u/max(b,1e-4);
 vec3 c;float si=1.345*b;vec3 R=vec3(2.*nz*u,2.*nz*nz-1.);
 float f=smoothstep(.62,.7435,b);vec3 refl=around(R,2.5);
 if(si<1.){float dl=2.*(asin(si)-asin(b));vec3 D=vec3(sin(dl)*dir,-cos(dl));vec3 tr=around(D,1.2+4.*b);float F=.02+.98*pow(f,7.);c=mix(tr*.97,refl,F);}else c=refl;
 c*=1.-.72*smoothstep(.86,1.,b)/(1.+bl);
 // the small window in front, seen on the near side of the bubble and again, upside down, in the far side
 vec3 K=room(vec3(2.*nz*u,2.*nz*nz-1.)*vec3(1,1,1));if(2.*nz*nz-1.>0.)c+=K*.10/(1.+bl*2.);
 vec2 g=-u*1.55;float g2=dot(g,g);if(g2<.96){float gz=sqrt(1.-g2);c+=room(vec3(2.*gz*g,2.*gz*gz-1.))*.045*vec3(1.,.86,.66);}
 if(v.z<.5){float k=smoothstep(.035,.0,abs(b-.33))*step(2.5*uPx,v.w);c+=c*k*.35;} // where it holds on to the glass
 c*=uGain;float a=cov*(v.z>.5?1./(1.+bl*bl*1.6+bl*.7):1.);o=vec4(min(c,vec3(12))*a,a);}`;
// the scratched glass under the letters, always beaded with bubbles too small to count
export const ETCHV = `#version 300 es
in vec2 p;uniform vec4 uCam,uBox;uniform float uAsp;out vec2 t;out vec2 w;out vec2 suv;void main(){t=p*.5+.5;w=uBox.xy+p*uBox.zw;vec2 n=(w-uCam.xy)/uCam.z/vec2(1.,uAsp);suv=n*.5+.5;gl_Position=vec4(n,0,1);}`;
export const ETCH = `${HEAD}${ROOM}
in vec2 t;in vec2 w;in vec2 suv;out vec4 o;uniform sampler2D tMask,tScene;uniform float uPx,uAmt,uCell,uEmpty;uniform vec4 uCam;uniform float uAsp;
void main(){float m=texture(tMask,vec2(t.x,1.-t.y)).r;float in_=smoothstep(.42,.58,m);if(in_*uAmt<=.003)discard;vec3 c=vec3(0);float al=0.;vec3 sc=textureLod(tScene,suv,4.).rgb;
 if(uEmpty>0.||w.y>uLevel+.004){ // dry: only the scratched glass, matt, with light caught on its upper edges
  vec2 e=vec2(.0022,.0045);float hi=texture(tMask,vec2(t.x,1.-t.y)+e).r-texture(tMask,vec2(t.x,1.-t.y)-e).r;float gr=h21(floor(gl_FragCoord.xy*.8));c=sc*(.66+.15*gr)+hi*uSun.z*.34;c+=uSun.z*.05*gr;float a=in_*uAmt*.86;o=vec4(max(c,0.)*a,a);return;}
 for(int k=0;k<2;k++){float s=uCell*(k==0?1.:.55);vec2 g=w/s,i=floor(g);for(int a=0;a<4;a++){vec2 j=i+vec2(a&1,a>>1)-step(fract(g),vec2(.5));float h=h21(j+float(k)*31.7);vec2 f=g-j-.5-(vec2(h21(j+7.1),h21(j+3.7))-.5)*.55;float r=(.16+.26*h);float d=length(f)/r,px=uPx/s/r;float cv=smoothstep(1.+px,1.-px,d)*step(h21(j+1.3),.86);
  float ring=smoothstep(.45,.82,d)*smoothstep(1.02,.86,d),hi=smoothstep(.34,.1,length(f/r-vec2(-.34,.38)));vec3 b=sc*.8+vec3(1.,.80,.56)*(.10+.62*ring*(.55+.45*abs(f.x/r)))*uSun.z*.55+vec3(1.)*hi*1.3*uSun.w;c=mix(c,b,cv);al=mix(al,1.,cv);}}
 vec3 base=sc*1.25+vec3(.30,.17,.09)*.16*uSun.z;c=mix(base,c,al);float a=in_*uAmt*mix(.55,.96,al);o=vec4(c*a,a);}`;
// the traced picture is grainy where it is out of focus, so it is smoothed there, and only there
export const FLAT = `${HEAD}
in vec2 uv;out vec4 o;uniform sampler2D tA;uniform vec4 uFoot;uniform vec3 uDeep;void main(){vec2 z=vec2(textureSize(tA,0)),e=1./z;vec4 m=texture(tA,uv);vec3 b=vec3(0),b2=vec3(0);float f=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 s=texture(tA,uv+vec2(x,y)*e);b+=s.rgb;f=max(f,s.a);b2+=texture(tA,uv+(vec2(x,y)*2.6+vec2(y,-x)*.6)*e).rgb;}
 vec3 c=mix(m.rgb,b/9.,.62+.38*smoothstep(.02,.12,f));c=mix(c,(b+b2)/18.,smoothstep(.30,.70,f));
 c*=mix(vec3(1),uDeep,uFoot.x*max(smoothstep(1.,.45,length(uv/uFoot.yz)),smoothstep(1.,.45,length((uv-vec2(1,0))/vec2(uFoot.w,uFoot.z*.86))))); // more cola in front of the light where the words are
 o=vec4(c,1);}`;
export const DOWN = `${HEAD}
in vec2 uv;out vec4 o;uniform sampler2D tA;uniform vec2 uD;uniform float uCut;void main(){vec3 c=vec3(0);float w=0.;for(int i=-4;i<=4;i++){float k=exp(-float(i*i)/7.);vec3 s=min(texture(tA,uv+uD*float(i)).rgb,vec3(9));if(uCut>0.){float l=max(s.r,max(s.g,s.b));s*=smoothstep(uCut,uCut*2.4,l);}c+=s*k;w+=k;}o=vec4(c/w,1);}`;
export const FINISH = `${HEAD}
in vec2 uv;out vec4 o;uniform sampler2D tA,tB,tC;uniform float uTime,uHead;uniform vec3 uDeep;uniform vec2 uRes;
vec3 film(vec3 x){vec3 a=x*(x*2.51+.03),b=x*(x*2.43+.59)+.14;return sat(a/b);}
void main(){vec3 c=texture(tA,uv).rgb+texture(tB,uv).rgb*.15+texture(tC,uv).rgb*.12;vec2 v=uv-.5;c*=1.-dot(v,v)*.42;c*=mix(vec3(1),uDeep,uHead*smoothstep(.835,.955,uv.y));float l=dot(c,vec3(.35,.5,.15));c*=mix(.50,1.,smoothstep(.0,.30,l));c=max(mix(vec3(l),c,1.06),0.);c=film(c);c=pow(c,vec3(1./2.2));float g=h21(gl_FragCoord.xy+fract(uTime)*61.)-.5;c+=g*.022*(1.-c*.6);o=vec4(c,1);}`;
