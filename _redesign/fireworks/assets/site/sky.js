/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The camera: a night photograph built in layers. The world upside down first, for the river; then the city, the crowd and the water; then smoke; then the stars.
// Every burning shell is also a lamp: the ten brightest light the smoke, the stone, the faces and the barge in their own colour.
import { CAM, VERT, FRAG } from './stars.js';
import { world } from './city.js';
import { lots, reach, sides, pick } from './lots.js';
export const NL = 10;
const FULL = `#version 300 es
out vec2 uv; void main(){ uv=vec2(gl_VertexID&1,gl_VertexID>>1)*2.; gl_Position=vec4(uv*2.-1.,0.,1.); }`,
  HEAD = `#version 300 es
precision highp float; precision highp sampler2D; `,
  IN = HEAD + `in vec2 uv; out vec4 o; `;
const DOWN =
  IN +
  `uniform sampler2D a; uniform vec2 px; uniform float cap; vec3 g(vec2 p){ vec3 c=texture(a,p).rgb; return cap>0.?c/(1.+max(c.r,max(c.g,c.b))/cap):c; } void main(){ o=vec4((g(uv)*4.+g(uv+px)+g(uv-px)+g(uv+vec2(px.x,-px.y))+g(uv+vec2(-px.x,px.y)))/8.,1.); }`;
const UP =
  IN +
  `uniform sampler2D a,b; uniform vec2 px; uniform float mixin; void main(){ vec3 c=vec3(0.); c+=texture(a,uv+vec2(-2.,0.)*px).rgb+texture(a,uv+vec2(2.,0.)*px).rgb+texture(a,uv+vec2(0.,2.)*px).rgb+texture(a,uv+vec2(0.,-2.)*px).rgb; c+=2.*(texture(a,uv+px).rgb+texture(a,uv-px).rgb+texture(a,uv+vec2(px.x,-px.y)).rgb+texture(a,uv+vec2(-px.x,px.y)).rgb); o=vec4(c/12.*mixin+texture(b,uv).rgb,1.); }`;
const LIGHT = `uniform vec4 uL[${NL}],uC[${NL}]; uniform vec4 uWhen; uniform vec3 uFlash;
vec3 shine(vec3 P,vec3 N,float wrap){ vec3 s=vec3(0.); for(int i=0;i<${NL};i++){ vec3 L=uL[i].xyz-P; float d=dot(L,L)+.01; s+=uC[i].rgb*max(0.,(dot(N,L)*inversesqrt(d)+wrap)/(1.+wrap))/(1.+d*uC[i].w); } return s; }
// the last blue of the evening, the city's glow along the ground, and how the air between here and there takes on both
vec3 heaven(vec3 d){ float e=clamp(d.y*1.5,0.,1.), side=d.x*.6+d.z*.4; vec3 dusk=mix(vec3(.020,.032,.078),vec3(.0026,.0062,.030),smoothstep(0.,.8,e))+vec3(.060,.022,.013)*exp(-e*8.)*(1.+.6*side), night=mix(vec3(.0040,.0056,.0150),vec3(.0008,.0014,.0056),smoothstep(0.,.8,e))+vec3(.019,.0085,.0040)*exp(-e*8.); return mix(night,dusk,uWhen.x)*mix(.55,1.,uWhen.z); }
vec3 haze(vec3 c,vec3 d,float z){ vec3 a=heaven(normalize(vec3(d.x,max(d.y,.0)+.03,d.z))); return mix(c,a,1.-exp(-z*z/(z+500.)/2300.)); }
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float bend(float x){ float a=abs(x); return -sign(x)*2.6e-4*a*a/(1.+a/900.); }`;
const SKY =
  HEAD +
  CAM +
  LIGHT +
  `in vec2 uv; out vec4 o; uniform sampler2D nz;
void main(){ vec3 d=normalize(ray(uv*2.-1.)); d.y*=uFlip; vec3 c=heaven(d); float e=max(d.y,0.); vec2 p=d.xz/(abs(d.y)+.35); vec2 g=p*190.,f=fract(g)-.5; float s=h2(floor(g)); if(s>.988) c+=vec3(.75,.85,1.)*exp(-dot(f,f)*30.)*pow(h2(floor(g)+7.),6.)*.6*smoothstep(.06,.4,e)*(1.-.7*uWhen.x);
  float t=uWhen.y*.004; vec2 q=d.xz/(e+.22)*.10+vec2(t,0.); float n=texture(nz,q).r*.55+texture(nz,q*2.7+t).g*.30+texture(nz,q*6.1).b*.15, cloud=smoothstep(.50,.80,n)*smoothstep(.02,.2,e); vec3 l=vec3(0.); for(int i=0;i<${NL};i++){ vec3 L=uL[i].xyz-uEye; L.y=abs(L.y); float a=dot(normalize(L),d); l+=uC[i].rgb*(.10+.9*pow(max(a,0.),14.))/(1.+dot(L,L)*uC[i].w*.35); } c+=cloud*(l*.022+vec3(.006,.0065,.012)*(.3+uWhen.x)); c+=l*.0005; o=vec4(c,1.); }`;
// everything solid
const BODY =
  `#version 300 es
precision highp float; layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 m0; layout(location=3) in vec4 m1; layout(location=4) in vec4 m2; layout(location=5) in vec4 aM; layout(location=6) in float aK; ` +
  CAM +
  `uniform vec4 uTrain; uniform float uTime,uCheer; out vec3 vP,vN,vL; flat out vec4 vM; flat out vec3 vS; out vec3 vA,vO; out float vK; flat out float vF;
// arms fly up when the last shell breaks, not all of them and not all at once
void main(){ vec3 q=aP,m=aN; float ph=fract(aM.y*13.7), since=uCheer-ph*.6, up=smoothstep(0.,.45,since)*smoothstep(4.6-ph,3.4-ph,since)*step(fract(aM.y*31.),.82); if(aM.x==15.&&aM.w!=8.){ float r=aM.w<8.?up*(.10+.22*ph-aM.z+sin(uTime*(7.+2.*ph)+aM.y*50.)*.14):sin(uTime*(2.2+ph)+aM.y*50.)*(.05+.13*up); float c=cos(r),s=sin(r); q.yz=vec2(q.y*c-q.z*s,q.y*s+q.z*c); m.yz=vec2(m.y*c-m.z*s,m.y*s+m.z*c); }
  vec4 p=vec4(q,1.); vec3 a=vec3(m0.x,m1.x,m2.x),b=vec3(m0.y,m1.y,m2.y),c=vec3(m0.z,m1.z,m2.z); vS=vec3(length(a),length(b),length(c)); vec3 w=vec3(dot(m0,p),dot(m1,p),dot(m2,p)); if(aM.y==.99) w.xz+=uTrain.xy*uTrain.z; if(aM.x==4.){ float k=max(0.,aP.y-.8)*.030; w.x+=sin(uTime*(.7+aM.y)+aM.y*60.)*k; } if(aM.x>13.5||(aM.x==7.&&aM.w>1.5)){ w.x+=sin(uTime*(.7+ph)+ph*60.)*max(0.,w.y-5.2)*.022; w.y+=.055*up*abs(sin(since*6.5)); } vN=normalize(a*m.x/(vS.x*vS.x)+b*m.y/(vS.y*vS.y)+c*m.z/(vS.z*vS.z)); vL=aP*vS; vA=aN; vO=aP; vK=aK; vF=aK; vM=aM; vP=w; gl_Position=clip(w); }`;
const SOLID =
  HEAD +
  CAM +
  LIGHT +
  `in vec3 vP,vN,vL,vA,vO; in float vK; flat in float vF; flat in vec4 vM; flat in vec3 vS; out vec4 o; uniform sampler2D nz,last,tiny; uniform float uDim; uniform vec2 uFilm;
float bx(float x,float a,float b,float w){ return smoothstep(a-w,a+w,x)*smoothstep(b+w,b-w,x); }
void main(){ vec3 N=normalize(vN),e=vec3(0.),d=vP-uEye; if(uFlip<0.) d.y=vP.y+uEye.y; float z=length(d); d/=z; float k=vM.x,id=vM.y,tone=vM.z,gl=vM.w,wrap=.12,pw=uWhen.z; vec3 alb=tone*vec3(1.,.95,.88), warm=vec3(1.,.50,.16);
  if(k==1.){ // a house: windows on the walls, plant and gravel on the roof
    float hue=fract(id*7.31); alb=tone*(hue<.35?vec3(1.,.66,.48):hue<.7?vec3(.95,.90,.80):vec3(.70,.80,.95)); float on=smoothstep(id*.8,id*.8+.12,pw);
    if(abs(vA.y)<.5){ float u=(abs(vA.x)>.5?vL.z+vS.z*.5:vL.x+vS.x*.5), wid=abs(vA.x)>.5?vS.z:vS.x, dx=2.6+fract(id*3.7)*1.3, n=max(1.,floor(wid/dx)); vec2 c=vec2(u/wid*n,vL.y/3.4), f=fract(c), q=floor(c), w=fwidth(c); float win=bx(f.x,.24,.76,w.x)*bx(f.y,.22,.80,w.y)*step(1.,q.y), far=smoothstep(.45,1.1,max(w.x,w.y)); float s=h2(q+vec2(id*91.,floor(vA.x*2.+vA.z+.5)+id*37.)), busy=.20+.34*fract(id*5.3); busy*=smoothstep(1.15,.35,uWhen.w+.25*fract(id*9.)); float lit=mix(step(1.-busy,s)*(.35+.65*fract(s*57.)),busy*.55,far); win=mix(win,.30,far); vec3 tint=mix(warm,vec3(.85,.92,1.),step(.8,fract(id*13.7))*.9); tint=mix(tint,vec3(1.,.72,.36),fract(s*31.)*.7);
      alb*=mix(1.,.35,win)*(1.-.18*bx(f.y,-.1,.10,w.y)); e+=tint*lit*win*1.05*on; float shop=step(.35,fract(id*17.))*bx(vL.y,.6,3.1,.1)*bx(fract(u/5.),.06,.94,fwidth(u/5.)); e+=mix(warm,vec3(1.,.8,.55),fract(id*41.))*shop*.55*on; e+=warm*exp(-vL.y*.16)*.055*on*alb*3.; }
    else { vec2 p=vL.xz,hs=vS.xz*.5; float edge=min(hs.x-abs(p.x),hs.y-abs(p.y)),st=fract(id*47.),n=texture(nz,vP.xz*.021).r; alb=(st<.3?vec3(.21,.20,.20):st<.55?vec3(.30,.25,.21):st<.8?vec3(.15,.17,.20):vec3(.38,.37,.35))*(.6+.8*n); if(edge<.8) alb*=1.7; else if(edge>2.){ vec2 c=floor(p/5.5); float h=h2(c+id*31.); vec2 f=abs(fract(p/5.5)-.5);
        if(st<.16){ alb=vec3(.06,.11,.035)*(.5+1.1*texture(nz,vP.xz*.13).g); float path=min(abs(p.x),abs(p.y)); if(path<.8||abs(edge-3.)<.5) alb=vec3(.34,.29,.22); e+=vec3(1.,.62,.26)*exp(-pow(fract(edge*.5)-.5,2.)*60.)*step(edge,4.)*.18*on; }
        else if(st<.24&&min(hs.x,hs.y)>8.){ vec2 w=abs(p)-hs*.42; float pool=max(w.x,w.y); alb=mix(alb,vec3(.46,.38,.28),step(pool,3.)); if(pool<0.){ alb=vec3(.02); e+=vec3(.05,.55,.62)*(.30+.35*texture(nz,vP.xz*.16+uWhen.y*.03).r)*on; } }
        else if(st<.42){ if(max(f.x*.8,f.y)<.36&&h>.25){ alb=vec3(.02,.028,.055); alb+=.03*step(.42,abs(fract(p.x*.9)-.5)); } }
        else if(st<.52){ alb=mix(alb,vec3(.44,.34,.24),step(.12,fract(p.x*1.1))*.8); vec2 b=mod(p+2.2,4.4)-2.2; e+=vec3(1.,.66,.30)*exp(-dot(b,b)*3.5)*.7*on; }
        else if(h>.86){ float b=step(max(f.x,f.y),.30); alb=mix(alb,vec3(.42),b); e+=vec3(1.,.72,.38)*b*step(.95,h)*.5*on; } if(id>.94&&hs.x>7.&&hs.y>7.){ float d=length(p); if(abs(d-5.6)<.35||(abs(abs(p.x)-1.5)<.32&&abs(p.y)<2.4)||(abs(p.y)<.32&&abs(p.x)<1.5)) alb=vec3(.7); } } } }
  else if(k==13.){ float r=vA.y>.1?vL.z:vL.y; alb=(id<.5?vec3(.30,.115,.065):id<.8?vec3(.12,.13,.155):vec3(.22,.17,.12))*(.7+.5*step(.25,fract(r*1.9)))*(.75+.5*texture(nz,vL.xz*.13+id).r); if(vA.y<.1){ alb=vec3(.3,.26,.21); vec2 f=vec2(vL.z,vL.y-.6); e+=vec3(1.,.62,.26)*step(max(abs(f.x),abs(f.y-.8)),.6)*step(.5,fract(id*9.))*.7*pw; } }
  else if(k==2.){ float y=vL.y/max(vS.y,.1); alb=tone*vec3(1.,.90,.72); e=vec3(1.,.58,.24)*gl*mix(.62,.20,y)*(.5+.5*abs(N.x*.4+N.z*.9)+.2)*pw*(N.y>.8?.25:1.); }
  else if(k==3.){ vec3 q=vL*mix(.34,.12,step(300.,z)); vec3 a=abs(N); float lf=texture(nz,a.x>a.z?(a.y>a.x?q.xz:q.zy):(a.y>a.z?q.xz:q.xy)).r, lg=texture(nz,(a.y>.6?q.xz:vec2(q.x+q.z,q.y))*3.1).g; if(z<300.&&abs(dot(N,d))<(lf*.7+lg*.5)*.62-.05) discard; alb=vec3(.050,.085,.026)*(.15+1.5*lf*lg*1.5); alb*=.35+.65*clamp(vL.y/vS.y+.6,0.,1.); N=normalize(N+(vec3(lf,lg,lf*lg*2.)-.5)*1.1); wrap=.35; e+=warm*alb*.35*pw*clamp(-N.y+.2,0.,1.); }
  else if(k==4.||k>13.5){ // a person: coat, hair, hands. kid is 1 for a child, in brighter colours
    float kid=k==4.?step(2.,tone):step(1.,id), i=fract(id), cq=fract(i*17.), hq=fract(i*23.), wq=fract(i*43.); vec3 skin=mix(vec3(.66,.42,.29),vec3(.20,.105,.062),pow(fract(i*11.3),1.3)), hair=hq<.45?vec3(.013,.010,.009):hq<.72?vec3(.075,.036,.017):hq<.86?vec3(.21,.125,.052):hq<.94?vec3(.17,.045,.015):vec3(.19,.18,.17);
    vec3 coat=cq<.24?vec3(.045,.056,.105):cq<.40?vec3(.095,.080,.072):cq<.54?vec3(.20,.035,.040):cq<.66?vec3(.040,.115,.100):cq<.77?vec3(.26,.150,.060):cq<.88?vec3(.21,.20,.18):vec3(.032,.032,.036), wool=wq<.35?vec3(.28,.032,.030):wq<.6?vec3(.05,.085,.22):wq<.8?vec3(.33,.20,.030):vec3(.32,.29,.24); if(kid>.5) coat=cq<.3?vec3(.34,.20,.02):cq<.55?vec3(.30,.035,.03):cq<.8?vec3(.05,.15,.30):vec3(.05,.22,.11);
    float ln=texture(nz,vO.xy*vec2(1.6,.9)+i).r;
    if(k==4.){ coat*=.42; float down=mix(.02,1.,smoothstep(.88,1.46,vO.y+kid*1.3)); if(vS.x<.75||tone<0.) alb=coat*(vS.y<1.?.10:.8); else if(vK>2.5||vK>.5&&vK<1.5) alb=skin; else if(vK>1.5) alb=fract(i*31.)<.34?wool*(.75+.35*sin(vO.x*230.)*sin(vO.y*230.)):hair*(.7+.6*texture(nz,vec2(vO.x*9.,vO.y*1.6)).r); else { alb=coat*(.6+.8*ln); float b=fract(vO.y*15.+abs(vO.x)*.6),puff=step(.55,fract(i*37.))*(1.-kid); alb*=1.-.55*puff*smoothstep(.10,.0,min(b,1.-b)); N=normalize(N+vec3(0.,(b-.5)*.9*puff,0.)+(ln-.5)*vec3(.5,.35,0.)); wrap=.2; } alb*=down; }
    else { // the ones beside us: strands, ribs, quilting, and an edge that is never quite clean
      float PART=vF>.5&&vF<2.5?(vK>1.5?2.:1.):vF, an=atan(vO.x,-vO.z-.01), nv=abs(dot(N,d)), rag=0.; wrap=.16;
      if(PART<.5||PART>7.5&&PART<8.5||(PART>4.5&&PART<5.5)){ bool bag=PART>7.5; alb=bag?wool*.45:coat; float puff=step(.45,fract(i*37.))*(bag?0.:1.), f=vO.y*(k==15.?15.:12.5)+ln*.35, b=fract(f); if(PART>4.5&&!bag){ puff=0.; alb*=1.-.5*smoothstep(.006,.002,abs(vO.x)); } alb*=(.55+.9*ln)*(1.-.75*puff*smoothstep(.13,.0,min(b,1.-b))); vec3 wv=vec3(texture(nz,vL.xy*vec2(2.1,1.3)+i).g,texture(nz,vL.zy*vec2(2.7,1.1)+i).b,texture(nz,vL.xy*vec2(1.2,3.)+i).r)-.5; N=normalize(N+vec3(0.,(b-.5)*1.1*puff,0.)+wv*mix(.95,.40,puff)); if(k==14.&&!bag&&puff<.5&&PART<.5){ alb*=1.-.45*smoothstep(.005,.001,abs(vO.x))*step(vO.y,1.33); alb*=1.-.45*smoothstep(.006,.001,abs(vO.y-1.33+.25*vO.x*vO.x)); } }
      else if(PART<1.5||PART>2.5&&PART<3.5) alb=PART>2.5&&fract(i*47.)<.4?wool*.5:skin*.62;
      else if(PART<2.5){ float w=.75+.5*step(.6,fract(i*3.)), st=texture(nz,vec2(an*.55*w,vO.y*.55+i)).r, s2=texture(nz,vec2(an*1.9,vO.y*1.1+i)).g; alb=hair*(.25+1.9*st*(.5+s2)); vec3 T=normalize(vec3(N.z,0.,-N.x)+1e-4); N=normalize(N+T*(st+s2-1.)*1.5); rag=(.05+.27*texture(nz,vec2(an*3.1,vO.y*2.3+i)).b)*smoothstep(.02,-.03,vO.z); }
      else if(PART<4.5){ float fr=an*38., rib=sin(fr)*smoothstep(1.6,.5,fwidth(fr)), rowk=sin(vO.y*420.)*smoothstep(2.,.6,fwidth(vO.y)*420.); alb=wool*(.80+.20*rib)*(.88+.12*rowk)*(fract(vO.y*9.+i)<.25&&fract(i*3.)<.6?.35:1.); vec3 T=normalize(vec3(N.z,0.,-N.x)+1e-4); N=normalize(N+T*cos(fr)*.32*smoothstep(1.6,.5,fwidth(fr))); rag=.12*texture(nz,vec2(an*4.,vO.y*9.)).g; }
      else if(PART<6.5||PART>8.5){ bool curl=PART>8.5; float f=texture(nz,vO.xy*vec2(7.,6.)+i).g*.6+texture(nz,vO.zy*vec2(13.,11.)).b*.4; alb=(curl?hair:mix(vec3(.20,.17,.14),wool,step(.5,fract(i*7.))))*(curl?.2+1.7*f*f:.4+f); N=normalize(N+(vec3(f,texture(nz,vO.yx*9.).r,f*.5)-.5)*1.5); rag=.95*f; }
      else alb=mix(vec3(.05,.045,.05),wool*.6,step(.5,fract(i*9.)))*(.8+.4*ln);
      if(uFlip>0.&&nv<rag*.62) discard; float low=smoothstep(4.75,5.85,vP.y); alb*=mix(.03,1.,low)*.25; } }
  else if(k==5.){ vec2 q=vS.x>vS.z?vL.xz:vL.zx; float pl=floor(q.y/.19),s=h2(vec2(pl,floor((q.x+pl*1.7)/3.1))); float seam=smoothstep(.0,.06,abs(fract(q.y/.19)-.5)-.42); alb=tone*vec3(.62,.44,.29)*(.65+.6*s)*(.75+.5*texture(nz,q*vec2(.07,1.3)+s).g)*(1.-.8*seam*step(1.,vS.x*vS.z)); N=normalize(N+vec3(0.,0.,(texture(nz,q*.9).r-.5)*.25)); }
  else if(k==6.){ float h=vL.y; vec3 paper=vec3(.56,.40,.25), foil=fract(id*7.)<.34?vec3(.62,.06,.05):fract(id*7.)<.67?vec3(.07,.18,.50):vec3(.55,.40,.09); alb=mix(paper,foil,bx(h/vS.y,.52,.86,.01)); alb=mix(alb,vec3(.9,.82,.65),bx(h/vS.y,.63,.72,.01)*.8); if(vA.y<.5&&length(vL.xz/vS.xz)<.43) alb=vec3(.03); if(vA.y>.5&&h/vS.y<.8) alb=vec3(.01); alb*=.8+.4*texture(nz,vL.xy*2.+id).r; }
  else if(k==7.){ // a phone, showing what it is pointed at
    vec2 s=(vL.xy-vec2(0.,vS.y*.5))/vS.xy; if(gl>1.5){ if(vA.z<-.5){ // the ones near us show the sky as their own small lens sees it, with the river under it
      s=vL.xy/vS.xy; s.y-=.5; vec2 big=vS.xy; float ra=vS.x/vS.y, zf=min(.74+.22*fract(id*5.3),.96/(ra*1.7778)), px=vS.y*uLens.y/z*uFilm.y; vec2 t=.5+vec2(s.x*zf*ra*1.7778,s.y*zf)+vec2((fract(id*9.1)-.5)*max(0.,1.-zf*ra*1.7778),(fract(id*3.7)-.5)*(1.-zf)*.8); float sea=step(t.y,uFilm.x); vec2 tt=sea>.5?vec2(t.x+(texture(nz,vec2(t.x*.3,t.y*2.2+uWhen.y*.05)).r-.5)*.10,2.*uFilm.x-t.y):t; vec3 c=textureLod(tiny,tt,clamp(log2(356.*zf/max(px,1.)),0.,5.)).rgb*(sea>.5?.55:1.); c*=c/(c+.35); c=c*.42/(1.+c*.30)+vec3(.007,.010,.020); vec2 e2=abs(s)*vS.xy, in2=vS.xy*.5-vec2(.0045); vec2 dq=e2-in2+.007; float edge=length(max(dq,0.))-.007, w=fwidth(e2.x)+1e-5; vec2 bt=ra<1.?vec2(s.x*vS.x,(s.y+.41)*vS.y):vec2((s.x-.41)*vS.x,s.y*vS.y); float rb=length(bt); c=mix(c,vec3(1.1),smoothstep(w,-w,abs(rb-.0068)-.0010)); c=mix(c,vec3(1.3,.05,.03),smoothstep(w,-w,rb-.0048)); e=c*smoothstep(w,-w,edge); } alb=vec3(.012); } else if(vA.z<-.5){ vec3 f=normalize(vec3(N.x,-.12,N.z)*-1.); f.y=.16; vec3 q=vP+f*120.+normalize(cross(vec3(0.,1.,0.),f))*s.x*vS.x*560.+vec3(0.,s.y*vS.y*560.,0.); vec3 v=view(q); vec2 t=(uLens.xy*v.xy/v.z+uLens.zw)*.5+.5; vec3 c=textureLod(last,clamp(t,.01,.99),0.).rgb; c=c/(1.+c*.35)*1.3+vec3(.012,.014,.022); float rim=step(max(abs(s.x)*2.,abs(s.y)*2.),.92); e=c*rim*.95; } alb=vec3(.02); }
  else if(k==8.){ vec2 p=vL.xz/vS.xz*2.; float r=length(p); e=vec3(1.,.85,.58)*(r<.93?1.:0.)*.8*pw; float a=atan(p.x,p.y); if(r>.74&&r<.88&&abs(fract(a/6.2832*12.+.5)-.5)<.09) e*=.05; }
  else if(k==9.){ alb=tone*(id<.15?vec3(.42,.40,.42):id<.25?vec3(.95,.30,.16):vec3(.62,.66,.72)); if(abs(id-.5)<.01) alb=tone*vec3(1.,.93,.80); if(abs(id-.6)<.01) alb=vec3(.95,.92,.82)*.7; alb*=.75+.4*texture(nz,vP.xz*.13+vP.y*.31).r; }
  else if(k==10.){ e=vec3(1.,.62,.28)*gl; }
  else if(k==12.){ vec2 f=vec2(abs(vA.x)>.5?vL.z:vS.z>vS.x?vL.z:vL.x,vL.y/vS.y); if(id==.99){ f=vec2(vL.y/2.1,vL.z/vS.z+.5); } else f.x/=1.7; float w=bx(fract(f.x),.14,.86,.04)*bx(f.y,.35,.80,.04)*(abs(vA.y)>.5&&id!=.99?0.:1.); alb=vec3(.4)*tone; e=vec3(1.,.66,.32)*w*gl*.75; }
  else if(k==11.){ if(N.y<.5){ alb=vec3(.30,.27,.23)*(.6+.5*texture(nz,vec2(vP.x*.05,vP.y*.21)).r); vec2 b=vec2(vP.x/2.4+floor(vP.y/.8)*.5,vP.y/.8); alb*=1.-.35*smoothstep(.40,.47,max(abs(fract(b.x)-.5),abs(fract(b.y)-.5))); alb*=mix(.25,1.,smoothstep(.2,1.6,vP.y)); e=warm*.03*alb*pw; }
    else { float far=step(280.,vP.z-bend(vP.x)), D0=far>.5?vP.z-bend(vP.x)-560.:-(vP.z-bend(vP.x)); vec2 uv=vec2(vP.x,D0); for(int i=0;i<4;i++){ float kk=smoothstep(20.,130.,uv.y); uv=vec2(vP.x-30.*sin(uv.y/150.+.6)*kk,D0-24.*sin(uv.x/170.+1.1)*kk); } float U=uv.x,D=uv.y; vec2 g=vec2(U/62.,(D-30.)/84.),q=abs(fract(g+.5)-.5)*vec2(62.,84.); float green=0.,round=0.; if(far>.5){ green=step(218.,U)*step(U,370.)*step(308.,D)*step(D,474.); q=mix(q,vec2(30.),green); round=length(uv-vec2(-62.,236.)); if(round<40.) q=vec2(30.); } else round=999.; if(far<.5) round=999.;
      float w=max(fwidth(vP.x),fwidth(vP.z)); float sx=smoothstep(7.4+w,6.6-w,q.x)*step(30.,D),sz=smoothstep(7.4+w,6.6-w,q.y)*step(24.,D),st=max(sx,sz); float melt=1.-smoothstep(3.,12.,w); float walk=max(smoothstep(4.6-w,5.2+w,q.x)*sx*(1.-sz),smoothstep(4.6-w,5.2+w,q.y)*sz*(1.-sx)); alb=mix(vec3(.16,.15,.14),vec3(.055,.056,.062),st*(1.-walk)); alb*=.7+.6*texture(nz,vP.xz*.043).r; if(D<27.) alb=vec3(.24,.21,.18)*(.7+.5*texture(nz,vP.xz*.09).r); if(far<.5) alb*=1.-.992*smoothstep(19.,14.,length((vP.xz-vec2(-84.,-3.))*vec2(1.,1.6))); float shim=0.;
      if(green>.5){ float n=texture(nz,vP.xz*.017).r; float path=min(abs(sin((U-262.)*.035+(D-390.)*.02)),abs(sin((U-262.)*.021-(D-390.)*.034))); alb=mix(vec3(.050,.085,.030)*(.6+.9*n),vec3(.27,.24,.19),smoothstep(.10,.07,path)); float pd=length((uv-vec2(262.,390.))*vec2(1.,1.15+.2*sin(atan(D-390.,U-262.)*3.))); alb=mix(alb,vec3(.30,.27,.22),smoothstep(39.,37.,pd)); if(pd<34.){ alb=vec3(.01,.016,.02); shim=1.; } }
      if(round<40.){ float a=atan(D-236.,U+62.); alb=mix(vec3(.13,.12,.115),vec3(.34,.29,.23),step(.5,fract(round/6.4))*.7+.3*step(.0,sin(a*22.))); if(round>31.) alb=vec3(.05,.052,.058); if(round<7.) alb=vec3(.10,.14,.16); }
      vec2 lp=vec2(mod(U+(mod(floor((D-24.)/84.),2.))*15.+15.5,31.)-15.5,q.y); float pool=exp(-dot(lp,lp)*.008)*sz+exp(-dot(vec2(mod(vP.x+8.5,17.)-8.5,D0-4.),vec2(mod(vP.x+8.5,17.)-8.5,D0-4.))*.010)*step(D,27.)+exp(-dot(vec2(q.x,mod(D,28.)-14.),vec2(q.x,mod(D,28.)-14.))*.010)*sx*.8; pool=mix(.16,pool,melt); if(green>.5) pool=.10+.5*exp(-pow(abs(length(uv-vec2(262.,390.))-38.)*.16,2.)); if(round<40.) pool=.35+.65*exp(-pow((round-26.)*.12,2.)); if(shim>.5){ pool=0.; e+=min(shine(vP,vec3(0.,1.,0.),0.)*.10,vec3(.4)); } e+=warm*alb*pool*4.2*smoothstep(.0,.3,pw-h2(floor(g+.5))*.6);
      for(int i=0;i<2;i++){ if(green>.5||round<33.) break; float al=i==0?U:D, ac=i==0?(fract(g.y+.5)-.5)*84.:(fract(g.x+.5)-.5)*62., rd=i==0?floor(g.y+.5):floor(g.x+.5)+40., on=i==0?step(24.,D):step(30.,D); float dir=ac>0.?1.:-1.; float len=26.+18.*h2(vec2(rd,dir)), s=al*dir+uWhen.y*(6.+5.*h2(vec2(rd,3.)))+rd*17., c=floor(s/len), x=(fract(s/len)-.5)*len; if(h2(vec2(c,rd*3.1+dir))>.60) continue; float y=abs(abs(ac)-2.3), b=max(.62,w*.75); float hd=exp(-(y*y+x*x)/(b*b*1.6))*.45/(b*b), tl=exp(-(y*y+(x+4.)*(x+4.))/(b*b*1.6))*.45/(b*b); float beam=exp(-y*y*.5)*smoothstep(0.,2.,x)*exp(-max(x,0.)*.16); e+=melt*(vec3(1.,.90,.70)*(hd*2.2+beam*.16)+vec3(1.,.05,.02)*tl*1.8)*on; } } }
  vec3 amb=mix(vec3(.0085,.0085,.0125),vec3(.026,.030,.052),uWhen.x)*(.45+.55*N.y)+vec3(.020,.010,.005)*(.6-.4*N.y)*pw; vec3 c=alb*(shine(vP,N,wrap)+amb+uFlash*max(.15,N.y))+e;
  if(k==4.||k==9.){ float rim=pow(1.-max(0.,-dot(N,d)),3.); c+=rim*shine(vP,normalize(N+d*.8),.2)*(k==4.?.16:.10); } else if(k>13.5){ float rim=pow(1.-max(0.,-dot(N,d)),vF>1.5&&vF<2.5||vF>5.5&&vF<6.5||vF>8.5?1.9:2.8); c+=rim*shine(vP,normalize(N+d*1.1),.1)*(alb*3.8+.085)*smoothstep(5.0,5.9,vP.y); } o=vec4(haze(c,d,z)*uDim,1.); }`;
const WATER =
  HEAD +
  CAM +
  LIGHT +
  `in vec3 vP; out vec4 o; uniform sampler2D mir,nz; uniform vec3 uTouch; uniform vec2 uReach,res; uniform int taps; uniform float uCalm;
void main(){ vec3 d=vP-uEye; float z=length(d),time=uWhen.y; d/=z; vec2 P=vP.xz, w=vec2(-.35,.9)*time; if(abs(P.y-280.-bend(P.x))>283.) discard; float near=smoothstep(60.,4.,z);
  vec2 s=(texture(nz,P*.0105+w*.0050).ba-.5)*.085+(texture(nz,P*vec2(.047,.060)+w*.019).ab-.5)*.085+(texture(nz,P*vec2(.17,.23)-w.yx*.041).ba-.5)*.075+(texture(nz,P*vec2(.61,.83)+w*.12).ab-.5)*.07*near; s*=uCalm;
  vec2 T=P-uTouch.xy; float r=length(T); s+=normalize(T+1e-4)*sin(r*1.4-(time-uTouch.z)*9.)*exp(-abs(r-(time-uTouch.z)*6.5)*.45)*exp(-(time-uTouch.z)*.55)*.12;
  float grit=texture(nz,P*vec2(.55,.9)+w*.09).b*.7+texture(nz,P*vec2(1.7,2.9)-w*.13).a*.3; grit=mix(grit,h2(gl_FragCoord.xy),.30); float rough=mix(.022,.052,smoothstep(20.,260.,z))*uCalm; vec3 sum=vec3(0.);
  for(int i=0;i<taps;i++){ float f=(float(i)+fract(grit*3.7+float(i)*.618))/float(taps), g=(f-.5)*2.; g=g*(1.+.55*g*g)*rough; float gx=(fract(f*7.31+grit*2.1)-.5)*rough*.75; vec2 F2=normalize(d.xz+1e-5); vec2 t=-s*vec2(.6,1.)-(F2*g+vec2(-F2.y,F2.x)*gx); vec3 N=normalize(vec3(t.x,1.,t.y)),R=reflect(d,N); R.y=max(R.y,.0015); float tt=min(uReach.x,uReach.y/R.y); vec3 H=vP+R*tt; H.y=-H.y; vec3 v=(H-uEye)*uAxes; vec2 q=(uLens.xy*v.xy/max(v.z,.5)+uLens.zw)*.5+.5; float F=.045+.955*pow(1.-max(dot(-d,N),0.),4.2), ok=smoothstep(1.03,.95,max(max(q.x,1.-q.x),max(q.y,1.-q.y)))*step(.5,v.z); sum+=mix(heaven(R)*.8,min(textureLod(mir,clamp(q,.002,.998),.8).rgb,vec3(7.)),ok)*F; }
  vec3 c=sum/float(taps)+vec3(.0016,.0034,.0052)*(1.+uWhen.x*1.6)+vec3(.010,.013,.015)*shine(vP,vec3(0.,1.,0.),0.); o=vec4(haze(c,d,z*.7),1.); }`;
const FLAT =
  `#version 300 es
precision highp float; ` +
  CAM +
  `out vec3 vP; void main(){ vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1); vP=vec3(mix(-4200.,4200.,c.x),0.,mix(-900.,1500.,c.y)); gl_Position=clip(vP); }`;
// smoke: soft puffs that drift, spread and take the colour of whatever burns beside them
const PUFF =
  `#version 300 es
precision highp float; layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; ` +
  CAM +
  `out vec3 vP; out vec2 vQ; flat out vec4 vB; flat out float vR; out float vZ; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vec3 v=view(aA.xyz); vec3 p=v+vec3(q*aA.w,0.); vQ=q; vB=aB; vR=aA.w; vP=aA.xyz+uAxes*vec3(q*aA.w,0.); vZ=v.z; float n=max(p.z,.01); gl_Position=v.z<1.5?vec4(9.,9.,9.,1.):vec4(uLens.xy*p.xy+uLens.zw*p.z,0.,p.z); }`;
const WISP =
  HEAD +
  CAM +
  LIGHT +
  `in vec3 vP; in vec2 vQ; flat in vec4 vB; flat in float vR; in float vZ; out vec4 o; uniform sampler2D nz,deep; uniform vec2 res;
void main(){ float r=dot(vQ,vQ); if(r>1.) discard; float a=vB.x*6.28,cs=cos(a),sn=sin(a); vec2 q=mat2(cs,sn,-sn,cs)*vQ; vec2 u=q*.13+vB.x*vec2(7.3,3.1); float n1=texture(nz,u+uWhen.y*.0013).r,n2=texture(nz,u*2.6+n1*.10-uWhen.y*.002).g,n3=texture(nz,u*6.3+n2*.08).b; float n=n1*.5+n2*.32+n3*.18; float body=smoothstep(.36,.70,n+.34*(1.-r)-.17)*pow(1.-r,1.2); float ahead=texture(nz,(q+vec2(.05,.07))*.13*2.6+vB.x*vec2(7.3,3.1)*2.6+n1*.10-uWhen.y*.002).g;
  float ds=.60003/(1.0001-(texture(deep,gl_FragCoord.xy/res).r*2.-1.)); float soft=clamp((ds-vZ)/(vR*.5)+.4,0.,1.)*smoothstep(2.,16.,vZ); vec3 N=normalize(uAxes*vec3(vQ.x+(n2-.5)*1.4,vQ.y+(n3-.5)*1.4+(n2-ahead)*4.,-sqrt(max(1.-r,.03)))); float d=1.-exp(-body*vB.y*soft*1.35); vec3 l=shine(vP,N,.75); l/=1.+max(l.r,max(l.g,l.b))*.8; vec3 c=l*.20*(.35+1.3*n)+vec3(.0045,.0045,.0065)+vec3(.016,.007,.003)*exp(-max(vP.y,0.)*.03)*uWhen.z; o=vec4(c*d,d); }`;
const GLIM =
  `#version 300 es
precision highp float; layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; ` +
  CAM +
  `uniform vec2 uPx; uniform vec4 uWhen; uniform float uQuiet; out vec3 vC; out vec2 vS; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vec3 v=view(aA.xyz); if(v.z<.4||v.z>2600.){ gl_Position=vec4(9.,9.,9.,1.); return; } float r=aA.w*1.7*uLens.y/v.z/uPx.y, w=max(r,1.15), on=aB.w<-.5?1.:aB.w>1.5?step(.45,sin(uWhen.y*(.4+fract(aB.w*7.))+aB.w*90.)*.5+.5):smoothstep(aB.w*.7,aB.w*.7+.1,uWhen.z); vS=q; vC=aB.rgb*on*(aB.w>1.5?1.6:2.6)*min(1.,r*r/(w*w)*1.6+.02)*exp(-v.z/1500.)*uQuiet*smoothstep(1.5,8.,v.z); gl_Position=vec4(uLens.xy*v.xy/v.z+uLens.zw+q*w*uPx,1.0001-.60003/max(v.z-.4,.35),1.); }`;
const SHOW =
  IN +
  `uniform sampler2D pic,star,glow,smoke,nz; uniform vec2 res; uniform vec4 uWhen,uInk,uSide; uniform float still,uTop;
float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float lu(vec3 c){ return dot(c/(1.+c),vec3(.3,.6,.1)); }
vec3 film(vec3 c){ float l=dot(c,vec3(.30,.55,.15)); c=max(mix(vec3(l),c,1.10),0.); c+=max(l-1.6,0.)*vec3(.13,.115,.08); c*=1.24; c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
void main(){ vec2 n=uv*2.-1.,p=1./res; vec3 c=texture(pic,uv).rgb; float a=lu(texture(pic,uv+vec2(p.x,0.)).rgb),b=lu(texture(pic,uv-vec2(p.x,0.)).rgb),t=lu(texture(pic,uv+vec2(0.,p.y)).rgb),u=lu(texture(pic,uv-vec2(0.,p.y)).rgb),m=lu(c); vec2 g=vec2(u-t,a-b); float e=length(g); if(e>.035){ g=g/e*p*.75; c=mix(c,(texture(pic,uv+g).rgb+texture(pic,uv-g).rgb)*.5,.62); }
  vec4 s=texture(smoke,uv); c=c*(1.-s.a)+s.rgb; vec3 gw=texture(glow,uv).rgb*.080; float gl=max(gw.r,max(gw.g,gw.b)); c+=texture(star,uv).rgb*(1.-s.a*.45)+gw*gl/(gl+.075); float k=smoothstep(-uInk.y,-uInk.z,n.y)*mix(1.,smoothstep(uSide.x,uSide.y,n.x),uSide.z); c*=mix(1.,uInk.x,k); c/=1.+max(c.r,max(c.g,c.b))*7.*k*step(uInk.x,.7); float cap=smoothstep(uTop,1.,n.y)*step(uInk.x,.7); c*=1.-.55*cap; c/=1.+max(c.r,max(c.g,c.b))*5.*cap;
  vec2 v=n*vec2(.80,.88); c*=1.-.30*dot(v,v)*.8; c=film(c*uInk.w); c+=(h2(gl_FragCoord.xy+fract(uWhen.y)*61.*(1.-still))-.5)*.018*(1.-.5*c.g); o=vec4(c,1.); }`;

// so many pixels high and smaller, a shape can do with fewer sides, and with fewer still
import { linked } from './linking.js';
const STEPS = { ball: [34, 13], drum: [26], tube: [11], people: [560] };
export class Sky {
  constructor(canvas, { soft = false, still = false, rich = true } = {}) {
    const gl = (this.gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    }));
    if (!gl) throw new Error('no WebGL 2');
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))
      throw new Error('no float targets');
    gl.getExtension('OES_texture_float_linear');
    Object.assign(this, {
      canvas,
      soft,
      still,
      scale: 1,
      eye: [0, 8, -14],
      axes: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]),
      lens: [2, 2, 0, 0],
      when: [1, 0, 1, 0.5],
      touch: [0, 0, -99],
      flash: [0, 0, 0],
      ink: [0.3, 0.4, 0.9, 1],
      side: [0, 0, 0],
      reach: [330, 180],
      calm: 1,
      wind: 6,
      near: [0, 0, 0],
      train: 0,
      dir: [0, 1],
      veil: [0, 0],
      lights: new Float32Array(NL * 4),
      colours: new Float32Array(NL * 4),
      puffs: new Float32Array(8 * 200),
      smoke: 0,
    });
    this.none = gl.createVertexArray();
    this.P = {
      star: this.program(VERT, FRAG),
      down: this.program(FULL, DOWN),
      up: this.program(FULL, UP),
      sky: this.program(FULL, SKY),
      solid: this.program(BODY, SOLID),
      water: this.program(FLAT, WATER),
      puff: this.program(PUFF, WISP),
      glim: this.program(GLIM, FRAG),
      show: this.program(FULL, SHOW),
    };
    this.pts = new Float32Array(1024 * 160 * 4);
    this.ptsT = this.texture(1024, 160, gl.RGBA32F, gl.RGBA, gl.FLOAT, this.pts, gl.NEAREST);
    this.nz = this.texture(
      256,
      256,
      gl.RGBA8,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      tile(),
      gl.LINEAR_MIPMAP_LINEAR,
      gl.REPEAT,
    );
    gl.generateMipmap(gl.TEXTURE_2D);
    this.film = { axes: this.axes, lens: [1.51, 0.85, 0, -0.55] };
    this.tiny = this.target(200, 356, { mips: true });
    this.build(world({ rich }));
  }
  // the studio's black boards: they move with the window, so they are kept apart from the rest
  boards(list) {
    const f = [];
    for (const b of list) {
      const c = Math.cos(b.yaw),
        s = Math.sin(b.yaw),
        d = b.d || 0.5,
        at = [b.at[0] + s * (b.deck ? 0 : 1.1), b.at[1], b.at[2] + c * (b.deck ? 0 : 1.1)],
        m = b.round
          ? [c * b.w, s * d, 0, at[0], 0, 0, b.w, at[1], -s * b.w, c * d, 0, at[2]]
          : [c * b.w, 0, s * d, at[0], 0, b.h, 0, at[1], -s * b.w, 0, c * d, at[2]];
      f.push([b.round ? 'drum' : 'box', [...m, b.deck ? 9 : 0, 0.1, b.deck ? 0.25 : 0.012, 0]]);
    }
    for (const name of ['drum', 'box'])
      this.own(
        name,
        name,
        f.filter((q) => q[0] === name).flatMap((q) => q[1]),
      );
  }
  // copies of a shape that may change from one picture to the next: they have a set to themselves, known by its key
  own(key, name, list) {
    const gl = this.gl,
      data = new Float32Array(list),
      n = data.length / 16,
      s = this.sets.find((q) => q.own === key);
    if (s) {
      s.lots[0].n = n;
      if (!n) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, s.buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    } else if (n)
      this.sets.push(
        this.set({
          name,
          own: key,
          data,
          levels: [this.shapes[name]],
          lots: [{ from: 0, n, always: true, size: Infinity, mid: [0, 0, 0], half: [0, 0, 0] }],
        }),
      );
  }
  // what stands on the raft: lists of copies, by shape
  props(sets) {
    for (const name in sets) this.own(`raft ${name}`, name, sets[name]);
  }
  // one row of points, as it is
  strip(row, data) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.ptsT);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, 1024, 1, gl.RGBA, gl.FLOAT, data);
  }
  buffer(data, use) {
    const gl = this.gl,
      b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, use || gl.STATIC_DRAW);
    return b;
  }
  at(i, n, stride, off, div) {
    const gl = this.gl;
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, off);
    gl.vertexAttribDivisor(i, div);
  }
  // one mesh and all its copies
  set(s, V = this.meshV, E = this.meshE) {
    const gl = this.gl,
      vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, E);
    gl.bindBuffer(gl.ARRAY_BUFFER, V);
    this.at(0, 3, 28, 0, 0);
    this.at(1, 3, 28, 12, 0);
    this.at(6, 1, 28, 24, 0);
    const { data, ...rest } = s,
      buf = this.buffer(data, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 4; i++) this.at(2 + i, 4, 64, i * 16, 1);
    gl.bindVertexArray(this.none);
    return { ...rest, vao, buf };
  }
  mesh(w) {
    const gl = this.gl,
      V = this.buffer(w.v),
      E = gl.createBuffer();
    gl.bindVertexArray(this.none);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, E);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, w.i, gl.STATIC_DRAW);
    return [V, E];
  }
  // the people round us: their shapes arrive one by one, and once all are here they take the places of the plain ones
  folk(m, out) {
    if (!m) {
      this.met = true;
      return;
    }
    if (!out[m.name]) return;
    const far = reach(m.v.filter((_, i) => i % 7 < 3)),
      { data, list } = lots(out[m.name], 'crowd', far);
    this.sets.push(
      this.set(
        { name: m.name, end: 'fine', data, lots: list, levels: [{ first: 0, count: m.i.length }] },
        ...this.mesh(m),
      ),
    );
  }
  build(w) {
    const gl = this.gl;
    [this.meshV, this.meshE] = this.mesh(w);
    this.shapes = w.shapes;
    this.sets = w.sets.map((s) => this.set(s));
    this.lampV = gl.createVertexArray();
    gl.bindVertexArray(this.lampV);
    this.buffer(w.lamps);
    this.at(0, 4, 32, 0, 1);
    this.at(1, 4, 32, 16, 1);
    this.lampN = w.lamps.length / 8;
    this.puffV = gl.createVertexArray();
    gl.bindVertexArray(this.puffV);
    this.puffB = this.buffer(this.puffs, gl.DYNAMIC_DRAW);
    this.at(0, 4, 32, 0, 1);
    this.at(1, 4, 32, 16, 1);
    gl.bindVertexArray(this.none);
  }
  program(v, f) {
    const gl = this.gl,
      p = gl.createProgram(),
      shaders = [],
      at = {};
    for (const [t, s] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const sh = gl.createShader(t);
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      shaders.push(sh);
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    linked(gl, p, () => {
      for (const sh of shaders) {
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost())
          throw new Error(gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
      }
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
        throw new Error(gl.getProgramInfoLog(p));
      for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
        const n = gl.getActiveUniform(p, i).name;
        at[n.replace('[0]', '')] = gl.getUniformLocation(p, n);
      }
    });
    return { p, at };
  }
  texture(w, h, i, f, t, data, min, wrap) {
    const gl = this.gl,
      x = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min ?? gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, min === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, wrap ?? gl.CLAMP_TO_EDGE);
    return x;
  }
  target(w, h, { mips, depth } = {}) {
    const gl = this.gl;
    w = Math.max(2, Math.round(w));
    h = Math.max(2, Math.round(h));
    const x = this.texture(
        w,
        h,
        gl.RGBA16F,
        gl.RGBA,
        gl.HALF_FLOAT,
        null,
        mips ? gl.LINEAR_MIPMAP_NEAREST : gl.LINEAR,
      ),
      f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0);
    if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { x, f, w, h, depth };
  }
  deep(w, h) {
    const gl = this.gl;
    return this.texture(
      Math.max(2, Math.round(w)),
      Math.max(2, Math.round(h)),
      gl.DEPTH_COMPONENT24,
      gl.DEPTH_COMPONENT,
      gl.UNSIGNED_INT,
      null,
      gl.NEAREST,
    );
  }
  // rows of points that shells can aim at
  points(row, list) {
    this.pts.fill(0, row * 4096, row * 4096 + Math.ceil(list.length / 1024) * 4096);
    list.forEach((p, i) => this.pts.set(p, row * 4096 + i * 4));
    this.sendPoints(row, list.length);
  }
  sendPoints(row, count) {
    const gl = this.gl;
    const rows = Math.max(1, Math.ceil(count / 1024));
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.ptsT);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row, 1024, rows, gl.RGBA, gl.FLOAT, this.pts, row * 4096);
  }
  size(w, h, dpr) {
    const gl = this.gl;
    dpr *= this.scale;
    w = Math.max(2, Math.round(w * dpr));
    h = Math.max(2, Math.round(h * dpr));
    if (this.W === w && this.H === h) return;
    this.W = this.canvas.width = w;
    this.H = this.canvas.height = h;
    for (const t of [this.star, this.pic, this.mir, this.wisp, ...(this.lo || []), ...(this.hi || [])])
      if (t) {
        gl.deleteFramebuffer(t.f);
        gl.deleteTexture(t.x);
        // The stars and the river share the same depth attachment.
        if (t.depth && t !== this.star) gl.deleteTexture(t.depth);
      }
    const d = this.deep(w, h),
      a2 = Math.round(w / 2),
      b2 = Math.round(h / 2);
    this.pic = this.target(w, h, { depth: d });
    this.star = this.target(w, h, { depth: d });
    this.mir = this.target(a2, b2, { mips: true, depth: this.deep(a2, b2) });
    this.wisp = this.target(w / 3, h / 3);
    gl.bindTexture(gl.TEXTURE_2D, this.mir.x);
    gl.generateMipmap(gl.TEXTURE_2D);
    this.lo = [];
    this.hi = [];
    let a = w,
      b = h;
    for (let i = 0; i < 8 && Math.min(a, b) > 6; i++) {
      a /= 2;
      b /= 2;
      this.lo.push(this.target(a, b));
      this.hi.push(this.target(a, b));
    }
  }
  use(P, to, tex = {}, num = {}) {
    const gl = this.gl;
    gl.useProgram(P.p);
    if (to !== undefined) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null);
      gl.viewport(0, 0, to ? to.w : this.W, to ? to.h : this.H);
    }
    let i = 0;
    for (const k in tex) {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, tex[k]);
      if (P.at[k]) gl.uniform1i(P.at[k], i);
      i++;
    }
    for (const k in num) {
      const v = num[k],
        at = P.at[k];
      if (!at) continue;
      if (typeof v === 'number') gl[k === 'taps' ? 'uniform1i' : 'uniform1f'](at, v);
      else if (k === 'uAxes') gl.uniformMatrix3fv(at, false, v);
      else if (k === 'uL' || k === 'uC') gl.uniform4fv(at, v);
      else gl[`uniform${v.length}fv`](at, v);
    }
  }
  full() {
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
  }
  solids(cam, lit, flip) {
    const gl = this.gl,
      E = this.eye,
      crowd =
        !flip &&
        ((Math.hypot(E[0], E[1], E[2] + 6) < 130 && E[0] > -58) ||
          Math.hypot(E[0] + 40, E[1], E[2] - 300) < 80),
      end = !flip && Math.hypot(E[0] + 84, E[1], E[2]) < 90 && (this.met ? 'fine' : 'plain'),
      far = E[2] < 40 && E[0] < -60;
    this.use(
      this.P.solid,
      undefined,
      { nz: this.nz, last: this.lo[1].x, tiny: this.tiny.x },
      {
        ...cam,
        ...lit,
        uTrain: [...this.dir, this.train, 0],
        uTime: this.when[1],
        uDim: 1,
        uCheer: this.cheer ?? 99,
        uFilm: [0.5 + 0.5 * this.film.lens[3], this.H / 2],
      },
    );
    // the river shows half as many pixels
    const view = sides({
      eye: E,
      axes: this.axes,
      lens: this.lens,
      flip: flip ? -1 : 1,
      high: flip ? this.H / 2 : this.H,
    });
    for (const s of this.sets) {
      if ((s.end ? s.end !== end : s.people && !crowd) || (far && s.name === 'tube')) continue;
      let list = s.lots;
      if (far && s.name === 'ball') list = list.filter(({ mid }) => mid[2] < -20 || mid[2] > 440);
      const runs = pick(list, view, s.people ? STEPS.people : STEPS[s.name] || []);
      if (!runs.length) continue;
      gl.bindVertexArray(s.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, s.buf);
      for (const { from, n, level } of runs) {
        const { first, count } = s.levels[level];
        for (let i = 0; i < 4; i++)
          gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, 64, (from * 4 + i) * 16);
        gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_INT, first * 4, n);
        this.calls++;
        this.tris += (count / 3) * n;
      }
    }
  }
  stars(list, cam, to) {
    const gl = this.gl,
      P = this.P;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.depthMask(false);
    const px = [2 / to.w, 2 / to.h];
    this.use(P.glim, undefined, {}, { ...cam, uPx: px, uWhen: this.when, uQuiet: this.quiet ?? 1 });
    gl.bindVertexArray(this.lampV);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.lampN);
    gl.bindVertexArray(this.none);
    this.use(
      P.star,
      undefined,
      { uPts: this.ptsT },
      { ...cam, uPx: px, uAir: [this.wind, ...this.near], uVeil: cam.uFlip > 0 ? this.veil : [0, 0] },
    );
    const half = cam.uFlip < 0 || to === this.tiny;
    for (const s of list) {
      if ((half && s.tag === 'fuse') || (to === this.tiny && s.thin)) continue;
      const n = half && s.thin ? s.n >> 1 : s.n;
      gl.uniform4fv(P.star.at.u, s.u);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (s.segs + 1), n);
      this.calls++;
      this.tris += n * s.segs * 2;
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
  // list: arrays of 40 numbers with how many to draw and how finely
  draw(list) {
    const gl = this.gl,
      { P, lo, hi } = this,
      cam = { uEye: this.eye, uAxes: this.axes, uLens: this.lens, uFlip: 1 },
      lit = { uL: this.lights, uC: this.colours, uWhen: this.when, uFlash: this.flash },
      full = () => {
        gl.bindVertexArray(this.none);
        this.full();
      };
    this.calls = 0;
    this.tris = 0;
    gl.depthFunc(gl.LEQUAL);
    const L = lo.length;
    const open = (to) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.f);
      gl.viewport(0, 0, to.w, to.h);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    };
    if (this.river !== false) {
      const up = { ...cam, uFlip: -1 };
      open(this.mir);
      gl.disable(gl.DEPTH_TEST);
      this.use(P.sky, undefined, { nz: this.nz }, { ...up, ...lit });
      full();
      gl.enable(gl.DEPTH_TEST);
      this.solids(up, lit, true);
      this.stars(list, up, this.mir);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.mir.x);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    // what the phones round us see
    if (
      this.met &&
      Math.hypot(this.eye[0] + 84, this.eye[1], this.eye[2]) < 40 &&
      (this.still || (this.odd = !this.odd))
    ) {
      const c = { ...cam, uAxes: this.film.axes, uLens: this.film.lens },
        t = this.tiny;
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.f);
      gl.viewport(0, 0, t.w, t.h);
      gl.disable(gl.DEPTH_TEST);
      this.use(P.sky, undefined, { nz: this.nz }, { ...c, ...lit });
      full();
      this.stars(list, c, t);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t.x);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.enable(gl.DEPTH_TEST);
    }
    open(this.pic);
    gl.disable(gl.DEPTH_TEST);
    this.use(P.sky, undefined, { nz: this.nz }, { ...cam, ...lit });
    full();
    gl.enable(gl.DEPTH_TEST);
    this.solids(cam, lit, false);
    gl.bindVertexArray(this.none);
    this.use(
      P.water,
      undefined,
      { mir: this.mir.x, nz: this.nz },
      { ...cam, ...lit, uTouch: this.touch, uReach: this.reach, uCalm: this.calm, taps: this.soft ? 8 : 16 },
    );
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.star.f);
    gl.viewport(0, 0, this.star.w, this.star.h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    this.stars(list, cam, this.star);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.wisp.f);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (this.smoke) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      this.use(
        P.puff,
        this.wisp,
        { nz: this.nz, deep: this.pic.depth },
        { ...cam, ...lit, res: [this.wisp.w, this.wisp.h] },
      );
      gl.bindVertexArray(this.puffV);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.puffB);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.puffs, 0, this.smoke * 8);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.smoke);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(this.none);
    }
    let from = this.star;
    lo.forEach((t, i) => {
      this.use(P.down, t, { a: from.x }, { px: [1 / from.w, 1 / from.h], cap: i ? 0 : 26 });
      this.full();
      from = t;
    });
    from = lo[L - 1];
    for (let i = L - 2; i >= 0; i--) {
      this.use(
        P.up,
        hi[i],
        { a: from.x, b: lo[i].x },
        { px: [0.5 / from.w, 0.5 / from.h], mixin: i > 3 ? 1.25 : 0.95 },
      );
      this.full();
      from = hi[i];
    }
    this.use(
      P.show,
      null,
      { pic: this.pic.x, star: this.star.x, glow: hi[0].x, smoke: this.wisp.x, nz: this.nz },
      {
        res: [this.W, this.H],
        uWhen: this.when,
        uInk: this.ink,
        uSide: [...this.side, 0],
        still: this.still ? 1 : 0,
        uTop: this.lid ?? 0.82,
      },
    );
    this.full();
  }
}
// four sheets of smooth noise that repeat, one in each channel
function tile() {
  const n = 256,
    out = new Uint8Array(n * n * 4);
  for (let c = 0; c < 4; c++) {
    const f = new Float32Array(n * n);
    let amp = 0.5;
    for (let o = 0, g = 6; o < 5; o++, g *= 2, amp *= 0.52) {
      const l = new Float32Array(g * g);
      let s = 77 + c * 131 + o * 17;
      for (let i = 0; i < l.length; i++) {
        s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5) | 0;
        l[i] = ((s ^ (s >>> 13)) >>> 0) / 4294967296 - 0.5;
      }
      for (let y = 0; y < n; y++) {
        const v = (y / n) * g,
          j = v | 0,
          b = v - j,
          sb = b * b * (3 - 2 * b),
          j1 = (j + 1) % g;
        for (let x = 0; x < n; x++) {
          const u = (x / n) * g,
            i = u | 0,
            a = u - i,
            sa = a * a * (3 - 2 * a),
            i1 = (i + 1) % g;
          f[y * n + x] +=
            amp *
            ((l[j * g + i] * (1 - sa) + l[j * g + i1] * sa) * (1 - sb) +
              (l[j1 * g + i] * (1 - sa) + l[j1 * g + i1] * sa) * sb);
        }
      }
    }
    let lo = 9,
      hi = -9;
    for (const v of f) {
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    for (let i = 0; i < f.length; i++) out[i * 4 + c] = ((f[i] - lo) / (hi - lo)) * 255;
  }
  return out;
}
