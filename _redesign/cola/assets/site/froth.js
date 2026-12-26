/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
import { HEAD, ROOM } from './optics.js';
// Froth: bubbles so crowded that they show as cream. Where it is comes from a small moving map (red); every bubble asks the map
// at its own middle whether it is there, so rafts break up bubble by bubble. Dew on the outside of the glass is in the same map (green).
export const FROTH = `${HEAD}${ROOM}
in vec2 uv;out vec4 o;uniform sampler2D tMap,tScene;uniform highp sampler3D tN;uniform vec4 uCam;uniform float uAsp,uPx,uTop,uCell;uniform vec4 uDrift;uniform vec3 uTint;
float den(vec2 w){vec2 t=(w-uCam.xy)/uCam.z/vec2(1.,uAsp)*.5+.5;return texture(tMap,t).r;}
float torn(vec2 w){return den(w)+(texture(tN,vec3(w*.55,uTime*.006)).r-.5)*.42;}
// which bubble of a packed crowd is this point in? Returns its middle, how far the point is from its nearest wall, and its size
void crowd(vec2 g,float seed,out vec2 c,out float wall,out float d1,out float h){vec2 i=floor(g);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 j=i+vec2(x,y);float k=h21(j+seed);vec2 m=j+.5+(vec2(h21(j+seed+7.7),h21(j+seed+3.1))-.5)*.80;float d=length(g-m)-.34*k*k;if(d<a){b=a;a=d;c=m;h=k;d1=length(g-m);}else if(d<b)b=d;}wall=(b-a)*.5;}
// a film over whatever is under it. f: from its middle, in its own radius. wall: to the film it shares with the next one
vec3 dome(vec3 under,vec2 f,float r,float wall,float px,vec3 cream,float thick){
 float d=clamp(length(f),0.,1.),near=smoothstep(.34,.0,wall/r);float slope=max(d*d*d,near*near*.92);vec2 n=normalize(f+1e-4)*slope;float lit=dot(n,vec2(-.62,.78)),nz=sqrt(max(1.-dot(n,n),0.));
 vec3 c=mix(under,cream*(.70+.5*lit),thick);c*=1.-.40*smoothstep(.25,.95,slope)*smoothstep(.5,-.5,lit);
 c+=cream*.55*smoothstep(.45,.92,-lit)*smoothstep(1.,.80,slope); // light gathers on the far side
 c+=vec3(1.,.95,.87)*uSun.z*.34*smoothstep(.50,.90,lit)*smoothstep(px*.5,px*2.,wall);c=mix(c,cream*vec3(.50,.34,.22),smoothstep(px*1.5,px*.2,wall)*.55);
 vec2 q=f-vec2(-.33,.40);q.x+=q.y*.18-f.y*f.y*.10;float s=max(abs(q.x),abs(q.y)*1.1),k=r/px;float w=smoothstep(.135,.135-min(.09,1.2/k),s)*mix(.8,smoothstep(.006,.03,abs(q.x))*smoothstep(.006,.03,abs(q.y)),smoothstep(14.,26.,k));c+=vec3(.97,.985,1.)*w*uSun.z*.55*smoothstep(1.4,3.,k);
 float g=smoothstep(.16,.02,length((f-vec2(.38,-.46))*vec2(1.,1.4)));return c+cream*g*.34;}
void main(){vec2 w=uCam.xy+(uv*2.-1.)*vec2(1.,uAsp)*uCam.z;float D=texture(tMap,uv).r;vec3 sc=textureLod(tScene,uv,3.5).rgb;
 float n=texture(tN,vec3(w*.55,uTime*.006)).r,nf=texture(tN,vec3(w*2.3,uTime*.012+.3)).r;vec4 acc=vec4(0);
 if(uTop>0.){ // seen from above: a quiet shine on the cola between the rafts
  vec2 h=uv-vec2(.30,.70);h.x+=.05*(nf-.5);h.y+=.05*(n-.5);float s=smoothstep(.17,.03,abs(h.x+h.y*.35))*smoothstep(.26,.08,abs(h.y));vec3 dark=(exp(-uSig*1.25)*.50+vec3(.004,.003,.003))*uSun.z*(.8+.7*n);acc=vec4(mix(sc,dark+vec3(1.,.72,.50)*s*.075*uSun.z,uTop)*uTop,uTop);}
 if(D+(n-.5)*.42<.10){if(acc.a<=0.)discard;o=acc;return;}
 float e=.02;float gx=den(w+vec2(e,0))-den(w-vec2(e,0)),gy=den(w+vec2(0,e))-den(w-vec2(0,e));float lump=texture(tN,vec3(w*1.15,.7+uTime*.004)).g;
 float li=.80+.60*(lump-.5)+clamp((gx*.9-gy*1.1)*.9,-.34,.30);
 float mass=smoothstep(.36,.62,D+(n-.5)*.42+(nf-.5)*.12),deep=smoothstep(.40,.95,D+(n-.5)*.3);vec3 cream=mix(vec3(.78,.42,.17),vec3(1.,.815,.565),smoothstep(.1,.85,deep*(.55+.7*lump)))*li*uSun.z*.60*uTint;
 vec2 F[2];float Rr[2],Wl[2],Th[2],Al[2];int top=0;vec2 at=w;vec3 under=cream*(.74+.24*nf);float al=mass;
 for(int k=0;k<3;k++){float s=uCell*(k==0?2.3:k==1?1.0:.42);if(s<uPx*2.6)break;vec2 m;float wall,d1,h;vec2 g=(at-uDrift.xy)/s+float(k)*13.7;crowd(g,float(k)*31.7,m,wall,d1,h);vec2 wc=(m-float(k)*13.7)*s+uDrift.xy;float dd=torn(wc);
  float h2=h21(m*7.1),life=fract(uTime*(k==0?.05:.03)*(.5+h2)+h);if(k==0&&(h2>.36||life>.86))continue;if(k==1&&(h2>.66||life>.92))continue;if(dd<.28+.16*h2+(k==0?.08:0.))continue;
  float deep0=smoothstep(.45,.80,dd);float rad=(k==0?.30+.32*h*h:k==1?.40+.34*h*h:.60+.24*h*h);if(k<2)rad*=smoothstep(0.,.05,life);rad*=mix(k==0?.86:.70,1.,deep0);float edge=rad-d1;if(edge<0.)continue;float a=smoothstep(0.,uPx*1.3,edge*s),wl=min(wall,edge)*s,r=rad*s;vec2 f=(g-m)/rad;
  if(k==2){vec3 c=cream*(.90+.18*h2);c=mix(c,dome(c,f,r,wl,uPx,cream,.25),mix(1.,.62,deep));under=mix(under,c,a);al=max(al,a);}
  else{F[top]=f;Rr[top]=r;Wl[top]=wl;Th[top]=(k==0?.05:.12)+.16*h2;Al[top]=a;top++;al=max(al,a*(.55+.45*deep));at=wc+(at-wc)*(1.35+.9*dot(f,f));vec3 see=sc*.85+vec3(.30,.13,.045)*uTint*uSun.z*.55;under=mix(see,under,.25+.5*deep);}}
 for(int k=top-1;k>=0;k--){vec3 tone=mix(vec3(1.),vec3(.80,.62,.44),k==0&&Rr[k]>uCell*.6?.75:.35);under=mix(under,dome(under*tone,F[k],Rr[k],Wl[k],uPx,cream,Th[k]),Al[k]);}
 if(al<=0.&&acc.a<=0.)discard;o=acc.a>0.?vec4(mix(acc.rgb,under,al),max(acc.a,al)):vec4(under*al,al);}`;
// Water from the air, gathered on the cold outside. Each drop turns what is behind it upside down.
export const DEW = `${HEAD}${ROOM}
in vec2 uv;out vec4 o;uniform sampler2D tMap,tScene;uniform vec4 uCam;uniform float uAsp,uPx,uCell;
void main(){float D=texture(tMap,uv).g;if(D<.02)discard;vec2 w=uCam.xy*.0+(uv*2.-1.)*vec2(1.,uAsp)*uCam.z;vec4 acc=vec4(0);
 for(int k=0;k<3;k++){float s=uCell*(k==0?.55:k==1?1.1:2.3);vec2 g=w/s+float(k)*5.3,i=floor(g);
  for(int a=0;a<4;a++){vec2 j=i+vec2(a&1,a>>1)-step(fract(g),vec2(.5));vec2 id=j+float(k)*17.3;float h=h21(id),h2=h21(id+2.3),h3=h21(id+8.8);if(h3>(k==0?.92:k==1?.60:.34))continue;vec2 c=j+.5+(vec2(h,h2)-.5)*.55;vec2 wc=(c-float(k)*5.3)*s;float dd=texture(tMap,wc/uCam.z/vec2(1.,uAsp)*.5+.5).g;float r=(.20+.27*h2)*smoothstep(.15+.5*h,.55+.45*h,dd);if(r<.03)continue;
   vec2 f=(g-c)/r;f.y*=.94;f.x*=1.+.12*(h-.5)*f.y;float d=length(f),px=uPx/s/r;if(d>1.+px)continue;float cv=smoothstep(1.+px*1.2,1.-px*1.2,d);vec2 n=f*(.35+.65*d*d);
   vec3 c0=textureLod(tScene,uv-n*r*s*5.5/uCam.z*vec2(.5,.5/uAsp),2.2).rgb;float up=f.y;vec3 col=c0*(.92+.30*smoothstep(-.1,-.9,up))+vec3(1.,.90,.76)*uSun.z*.13*smoothstep(-.35,-.95,up)*d;col*=1.-.55*smoothstep(.72,1.,d)*smoothstep(-.55,.5,up);
   vec2 q=f-vec2(-.34,.40);col+=vec3(1.)*uSun.z*.62*smoothstep(.17,.11,max(abs(q.x+q.y*.15),abs(q.y)*1.1));acc=mix(acc,vec4(col,1.),cv);}}
 // mist between the drops
 float mist=smoothstep(.45,1.,D)*.16;vec3 m=textureLod(tScene,uv,4.5).rgb*1.05+vec3(.055)*uSun.z;acc=vec4(acc.rgb*acc.a+m*mist*(1.-acc.a),acc.a+mist*(1.-acc.a));if(acc.a<.004)discard;o=acc;}`;
