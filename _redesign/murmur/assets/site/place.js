// The marsh, the water and the light on the birds. sky.js makes the evening, marsh.js makes the things standing in it, and this puts the two together.
import { COMMON, QUAD, GRID, W as ROW } from './flock.js';
import { hour, sky, LIGHT, BEYOND } from './sky.js';
import { reed, shop, pier, watcher, dog } from './marsh.js';
import { rng, TAU, clamp } from './kit/shape.js';
export { hour };

const LENS = `uniform vec3 uEye;uniform vec2 uLens;uniform float uHz,uUp;
vec4 seen(vec3 p){float w=uEye.z-p.z;return vec4((p.x-uEye.x)/uLens.x,(p.y*uUp-uEye.y)/uLens.y+uHz*w,.9998*w-1.,w);}
`;
// film. Everything is worked out as real light and only here does it become a picture
const FILM = `uniform float uLinear;
vec4 film(vec3 c,vec2 at){c=max(c,0.);if(uLinear>.5)return vec4(min(c,vec3(400.)),1.);c*=uWarm;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));return vec4(c+(h2(at+fract(uTime)*61.)-.5)*.011,1.);}
`;
const SKY =
  COMMON +
  LIGHT +
  BEYOND +
  FILM +
  `in vec2 uv;out vec4 o;uniform vec4 uView;uniform float uFlip;
void main(){vec2 d=mix(uView.xy,uView.zw,uv);d.y*=uFlip;if(d.y<-.03){o=vec4(0,0,0,1);return;}vec3 c=beyond(d,uPx,1.);c*=veil(d);// birds between the haze and the sun throw shadows through it
c*=mix(1.,texture(uVeil,(d-uBox.xy)/(uBox.zw-uBox.xy)).g,.55);c=far(d,c,uPx);
if(uLamp>.2&&d.y>0.&&d.y<.05){float g=floor(d.x*40.),x=(g+.2+.6*h2(vec2(g,2.)))/40.,on=step(.80,h2(vec2(g,5.)));vec2 v=d-vec2(x,.007+.007*h2(vec2(g,8.)));c+=vec3(1.,.55,.20)*on*(uLamp-.2)*(1.6*exp(-dot(v,v)/(uPx*uPx*1.6))+.010*exp(-length(v)*160.));}
o=film(c,gl_FragCoord.xy);}`;

/* the flock as a smoke: how much light it holds back in each direction */
const HAZE =
    COMMON +
    `uniform sampler2D uP,uV;uniform vec4 uBox,uSee;uniform vec2 uCell;out float a;void main(){ivec2 id=ivec2(gl_VertexID%${ROW},gl_VertexID/${ROW});vec3 p=texelFetch(uP,id,0).xyz;vec4 v=texelFetch(uV,id,0);float w=uSee.z-p.z;vec2 d=vec2(p.x-uSee.x,p.y-uSee.y)/w,q=(d-uBox.xy)/(uBox.zw-uBox.xy);gl_Position=vec4(q*2.-1.,0.,1.);if(p.y<-3.||length(v.xyz)<.7)gl_Position=vec4(2,2,2,1);gl_PointSize=1.;a=uSee.w/(w*w*uCell.x*uCell.y)*(v.w>0.?1.+2.2*sin(v.w*3.1416):.8);}`,
  HAZEF = `#version 300 es
precision highp float;in float a;out vec4 o;void main(){o=vec4(a,0.,0.,1.);}`;
const SOFT =
  COMMON +
  `in vec2 uv;out vec4 o;uniform sampler2D uSrc;uniform vec2 uStep;void main(){float s=0.,w=0.;for(int i=-3;i<=3;i++){float k=exp(-float(i*i)*.22);s+=texture(uSrc,uv+uStep*float(i)).r*k;w+=k;}o=vec4(s/w,1.,0.,1.);}`;
const SHAFT =
  COMMON +
  `in vec2 uv;out vec4 o;uniform sampler2D uSrc;uniform vec4 uBox;uniform vec2 uSunAt;uniform float uThick;void main(){float a=texture(uSrc,uv).r;vec2 s=(uSunAt-uBox.xy)/(uBox.zw-uBox.xy),q=s-uv;float l=0.,w=0.;for(int i=0;i<16;i++){float k=(float(i)+h2(gl_FragCoord.xy))/16.;float g=1.-k*.6;l+=exp(-texture(uSrc,uv+q*k).r*uThick*1.4)*g;w+=g;}o=vec4(a,l/w,0.,1.);}`;
const DIM =
  COMMON +
  `in vec2 uv;out vec4 o;uniform sampler2D uVeil;uniform vec4 uBox;uniform vec2 uSunAt;uniform float uSunR,uThick;void main(){float s=0.;for(int i=0;i<40;i++){float k=float(i)+.5,r=sqrt(k/40.)*uSunR*1.05,a=k*2.39996;vec2 d=uSunAt+vec2(cos(a),sin(a))*r;s+=exp(-texture(uVeil,(d-uBox.xy)/(uBox.zw-uBox.xy)).r*uThick*1.7);}o=vec4(s/40.);}`;

/* water. Every point of it is a small mirror, tilted by ripples of four sizes. What it holds is the world drawn again upside down */
const WATER =
  COMMON +
  LIGHT +
  FILM +
  `in vec2 uv;out vec4 o;uniform sampler2D uBack;uniform vec4 uView;uniform vec3 uEye;uniform vec3 uDrop[8];uniform float uDay;uniform vec4 uGlowAt;
vec2 tilt(vec2 p,float foot,float calm){vec2 s=vec2(0);vec2 w=vec2(texture(uN,vec3(p*.013,.3)).a,texture(uN,vec3(p*.013+.4,.7)).a)*2.-1.;float k=.55,a=.0085;for(int i=0;i<11;i++){float fi=float(i),an=1.57+sin(fi*2.399+1.)*(.45+.06*fi);vec2 u=vec2(cos(an),sin(an));float ph=dot(p+w*(3.2/(1.+fi*.25)),u)*k-uTime*sqrt(9.8*k)*.55+fi*1.7,fade=smoothstep(1.5,.35,k*foot);if(fade<=0.)break;float g=i<4?mix(.55,1.,calm):calm*(.35+.65*texture(uN,vec3(p*.021+fi*.13+uTime*.002,fi*.09)).a*1.6);s+=u*cos(ph)*a*fade*g;k*=1.46;a*=1.09;}return s;}
void main(){vec2 d=mix(uView.xy,uView.zw,uv);if(d.y>=-1e-4)discard;float t=uEye.y/-d.y;vec2 p=vec2(uEye.x+d.x*t,uEye.z-t);
 float wind=smoothstep(.46,.66,texture(uN,vec3(p*vec2(.006,.016)+vec2(uTime*.004,0),.4)).a),calm=.16+1.05*wind;float foot=t*t*uPx/uEye.y*.5;vec2 s=tilt(p,foot,calm);for(int i=0;i<8;i++){vec3 q=uDrop[i];if(q.z<=0.||q.z>5.)continue;float r=length(p-q.xy),x=r-q.z*3.2;s+=normalize(p-q.xy+1e-3)*sin(x*3.6)*exp(-x*x*.55)*.075*exp(-q.z*.65);}
 vec3 v=normalize(vec3(d,-1.));float rough=(.003+.016*smoothstep(8.,90.,t))*(.45+1.1*wind),near=smoothstep(60.,8.,t);vec3 c=vec3(0);float F=0.;
 // several glances at once: far off the ripples are too small to see one by one, and the picture in them is drawn out downwards
 float j=h2(gl_FragCoord.xy)-.5;for(int i=0;i<7;i++){float g=(float(i)-3.+j)/3.;vec3 n=normalize(vec3(-s.x+g*rough*.5,1.,-s.y+g*rough*1.8));vec3 r=reflect(v,n);r.y=max(r.y,.0015);vec2 q=r.xy/max(-r.z,.05);vec2 at=(vec2(q.x,-q.y)-uView.xy)/(uView.zw-uView.xy);float cs=max(dot(-v,n),0.);float f=.02+.98*pow(1.-cs,5.);F+=f;vec3 b=texture(uBack,vec2(clamp(at.x,.002,.998),max(at.y,.004))).rgb;c+=min(b,vec3(60.))*f;}c/=7.;F/=7.;
 // brown marsh water, lit from inside a little where the sun goes into it
 vec3 body=(uTop*.5+uLow*.5)*vec3(.020,.026,.018)+uKey*vec3(.0040,.0026,.0008)*uDay*sunleft()*(1.+2.*ahead(d));c+=body*(1.-F);
 {vec2 q=p-uGlowAt.xy;c+=vec3(1.,.50,.16)*uLamp*uGlowAt.w*.05/(1.+dot(q,q)*.10)*(1.-F);}
 // specks lying on it: seeds from the reeds, a few feathers
 {vec2 g=p*vec2(1.7,1.7)+vec2(0.,uTime*.02),i=floor(g);float h=h2(i);if(h>.93&&t<34.){vec2 q=fract(g)-.5-vec2(h2(i+4.)-.5,h2(i+8.)-.5)*.6;float a=h*90.;q=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));float m=smoothstep(1.,.5,length(q*vec2(14.,48.)));c=mix(c,(uTop+uLow)*.20+uKey*.012*uDay*sunleft(),m*.55*smoothstep(34.,14.,t));}}
 vec3 hz=airAt(vec2(d.x,.004));c=mix(c,hz*(.80+.30*ahead(d)*sunleft()),1.-exp(-pow(t*.0058,1.6)*uMist));o=film(c,gl_FragCoord.xy);}`;

/* thin sheets of mist lying between the beds */
const MIST =
  `#version 300 es
precision highp float;` +
  LENS +
  `layout(location=0)in vec2 q;uniform float uFar[8];out vec2 at;flat out float dist;out vec2 slope;void main(){float d=uFar[gl_InstanceID],h=1.6+d*.030;vec2 k=vec2(q.x*uLens.x*1.02,(q.y*.5+.5)*(h+.02)/d);dist=d;vec3 p=vec3(uEye.x+k.x*d,(q.y*.5+.5)*h,uEye.z-d);at=p.xy;slope=vec2(k.x,(p.y-uEye.y)/d);gl_Position=seen(p);}`;
const MISTF =
  COMMON +
  LIGHT +
  FILM +
  `in vec2 at,slope;flat in float dist;out vec4 o;uniform float uDay;uniform vec4 uGlowAt;void main(){float h=1.6+dist*.030,y=at.y/h;vec3 q=vec3(at.x*.017+dist*.31+uTime*(.0045+.0002*dist),y*.20+dist*.13,uTime*.006+dist*.21);float a=texture(uN,q).a*.62+texture(uN,q*vec3(3.1,2.6,2.)+.3).a*.38;float n=smoothstep(.36,.70,a-.16*y);n*=smoothstep(0.,.10,y)*smoothstep(1.,.12+.4*a,y);vec2 d=slope;float f=ahead(d),s=sunleft();vec3 c=airAt(vec2(d.x,.012))*(.72+.18*f)+uKey*uDay*.030*f*s+uTop*.05;{vec3 g=vec3(at.x,at.y,-dist)-vec3(uGlowAt.x,3.,-uGlowAt.z);c+=vec3(1.,.55,.20)*uLamp*.55/(1.+dot(g,g)*.05);}vec4 k=film(c,gl_FragCoord.xy);o=vec4(k.rgb,n*.62*uMist*smoothstep(8.,30.,dist));}`;

/* a starling, twelve corners. Its colour is the light that gets to it through the rest of the flock */
const BIRD =
  COMMON +
  LENS +
  LIGHT +
  GRID +
  FILM +
  `uniform sampler2D uP,uV,uJob,uAirMap;uniform int uMode,uSkip,uMates;uniform vec4 uOne[24];uniform vec3 uTo;uniform float uScale,uFine,uPale,uT,uForm,uDay;out vec3 col;
const vec3 B[12]=vec3[12](vec3(.33,0,.0),vec3(-.02,.060,0),vec3(-.02,-.060,0),vec3(-.36,.055,0),vec3(-.02,.060,0),vec3(-.02,-.060,0),vec3(.14,0,1),vec3(-.13,0,1),vec3(-.11,.54,1),vec3(.14,0,-1),vec3(-.13,0,-1),vec3(-.11,.54,-1));
void main(){int k=(gl_InstanceID/uMates)*uSkip,mate=gl_InstanceID%uMates;vec4 p,v;float white=0.,held=0.,S=uScale,n=float(k)+float(mate)*.37,own=1.;if(uMode==0){ivec2 id=ivec2(k%${ROW},k/${ROW});p=texelFetch(uP,id,0);v=texelFetch(uV,id,0);float j=texelFetch(uJob,id,0).w;white=(j>1.1&&j<1.6)?uPale:0.;held=(j>.5&&j<1.7)?uForm:0.;
 // two more fly close behind each bird that was steered
 if(mate>0){vec3 e=vec3(hash(n+1.3),hash(n*1.7+2.1),hash(n*2.3+5.7))-.5;vec3 f0=normalize(v.xyz+1e-4);p.xyz+=mix(e*vec3(5.4,4.2,5.4),f0*e.x*2.6+e*.34,held);p.w+=float(mate)*2.1;if(length(v.xyz)<.7||j>1.7)own=0.;}S*=1.-.12*white-.10*held;}
else{p=uOne[gl_InstanceID*2];v=uOne[gl_InstanceID*2+1];S*=v.w;v.w=0.;}
float s=length(v.xyz);bool sit=s<.7&&uMode==0;vec3 f=sit?normalize(vec3(sin(n),.9,cos(n)*.3)):v.xyz/max(s,1e-3),r=normalize(cross(f,vec3(0,1,.02))),u=cross(r,f);
// they turn on edge, one after another, and the flock goes dark along a line; as they come level again their backs take the light
float turn=v.w>0.?sin(v.w*3.1416):0.,back=v.w<0.?smoothstep(-.55,-.97,v.w):0.;float roll=(hash(n)-.5)*.8+turn*1.45;float c=cos(roll),q=sin(roll);vec3 r2=r*c+u*q,u2=u*c-r*q,b=B[gl_VertexID];float fl=sit?0.:sin(uMode==1?uT*8.+float(gl_InstanceID)*1.7:p.w)*.95*(1.-.7*turn)+.12;
vec3 w=f*b.x*(b.z!=0.&&uMode==1&&gl_InstanceID==0?1.35:1.)+r2*b.y*(b.z==0.?1.:0.);if(b.z!=0.)w=f*b.x+(r2*b.z*cos(fl)+u2*sin(fl))*b.y*(sit?.12:1.);
S*=1.+.42*turn-.12*back;float dist=uEye.z-p.z;S=max(S,uFine*dist*uLens.y);vec3 at=p.xyz+w*S;if(uUp<0.)at.y=max(at.y,.02);gl_Position=seen(at);if(p.y<-3.||own<.5)gl_Position=vec4(2,2,2,1);
vec2 d=(p.xy-uEye.xy)/dist;vec3 sky=airAt(d);float tau=0.;if(uMode==0){vec3 q0=p.xyz;for(int i=0;i<3;i++){q0+=uTo*(2.5+3.*float(i));tau+=look(uAirMap,cell(q0)).w*(2.5+3.*float(i));}}float thru=exp(-tau*.085),ph=ahead(d),wing=abs(b.z)*b.y*1.8;
vec3 dark=(uTop*.55+uLow*.45)*vec3(.185,.155,.140)*(1.-.92*turn)*(.40+.60*exp(-tau*.045))*(.55+.75*abs(u2.y));// thin feathers let some of the sun through
vec3 g=uKey*uDay*(thru*(.018+.060*ph)*(.35+wing)*(1.-.8*turn)+back*thru*.075)+(uTop+uLow)*back*.13*uDay;c=1.;vec3 C=dark*(1.-.62*held)+g*(1.-.55*held);C=mix(C,sky,(1.-exp(-pow(dist*.0019,1.5)))*(1.-.6*max(turn,held)));C=mix(C,vec3(1.65,1.42,1.12),white);col=C;}`;
const BIRDF =
  COMMON +
  `uniform vec3 uWarm;uniform float uTime;` +
  FILM +
  `in vec3 col;out vec4 o;void main(){o=film(col,gl_FragCoord.xy);}`;

const REED =
  COMMON +
  LENS +
  `layout(location=0)in vec3 a;layout(location=1)in vec3 t;layout(location=2)in vec3 k;layout(location=3)in vec4 g;uniform float uTime,uPx,uWide;uniform vec4 uHawk;out vec4 q;out vec2 slope;out float dist;flat out float sd;
void main(){float h=g.z,s=g.w,ya=(s-.5)*1.9+(s>.5?0.:3.14),C=cos(ya),K=sin(ya);vec3 c=vec3(a.x*C+a.z*K,a.y,a.z*C-a.x*K),d=vec3(t.x*C+t.z*K,t.y,t.z*C-t.x*K);if(k.y>1.5){c=vec3(a.x+(c.x-a.x)*.25,a.y,c.z);d=t;}
 float gust=n2(vec2(g.x*.06-uTime*.55,g.y*.06+uTime*.05))*1.1+.35*n2(vec2(g.x*.21-uTime*1.3,g.y*.2));float lean=(s-.5)*.30+(.10+.30*gust)*(1.+.22*sin(uTime*1.9+s*40.+g.x));vec2 hk=vec2(g.x,g.y)-uHawk.xz;lean+=uHawk.w*sign(hk.x)*.8*exp(-dot(hk,hk)*.02)*smoothstep(16.,4.,uHawk.y);
 float y=c.y;vec3 p=vec3(g.x,0.,g.y)+h*(c+vec3(lean*y*y*.42,-.09*lean*lean*y*y,.05*lean*y));d.x+=lean*y*.84;if(k.y>.5){float fl=sin(uTime*(2.2+3.*s)+a.y*11.+s*90.+k.z*2.4)*k.z*(.4+gust);p+=h*vec3(.012,.010,.012)*fl*(k.y>1.5?.7:1.);}
 vec4 A=seen(p),B=seen(p+normalize(d)*h*.02);vec2 e=(B.xy/B.w-A.xy/A.w)*uLens;e=vec2(-e.y,e.x)/max(length(e),1e-7);float w=k.x*h*uWide/A.w,m=sign(k.x)*uPx*.50;if(abs(w)<abs(m))w=m;A.xy+=e*w/uLens*A.w;q=vec4(sign(k.x),k.y,k.z,a.y);slope=(p.xy-uEye.xy)/A.w;dist=A.w;sd=s;gl_Position=A;}`;
const REEDF =
  COMMON +
  LIGHT +
  FILM +
  `in vec4 q;in vec2 slope;in float dist;flat in float sd;uniform float uDay,uUp;uniform vec4 uGlowAt;uniform vec3 uEye;out vec4 o;
void main(){vec2 d=slope;float s=sunleft(),f=ahead(d),e=h2(vec2(floor(sd*977.),3.));vec3 al,tr;float gl=0.;if(q.y<.5){al=mix(vec3(.34,.26,.13),vec3(.22,.20,.09),e);tr=vec3(.03);}else if(q.y<1.5){al=mix(vec3(.20,.18,.060),vec3(.44,.29,.12),clamp(e*1.3-.1+q.z*.4,0.,1.));tr=al*vec3(1.35,1.02,.55)*(.72+.28*abs(q.x));gl=.35;}else{al=mix(vec3(.42,.32,.26),vec3(.34,.22,.20),e);tr=vec3(.95,.70,.44)*(.55+.45*q.z);}
 // the bed shades its own feet; up at the top the sun comes straight through
 float up=smoothstep(.10,.92,q.w),in0=mix(.10,1.,up*up),nx=q.x*.7;vec3 amb=mix(uLow,uTop,.45+.3*nx)*al*mix(.16,.62,up);vec3 L=uKey*uDay*s*in0*(tr*(.020+.115*f)+al*.012*max(0.,nx*sign(uSunAt.x-d.x)+.35));L+=uKey*uDay*s*in0*f*pow(abs(q.x),4.)*(q.y>1.5?.10:.045)*vec3(1.,.86,.62);vec3 c=amb+L+uTop*gl*.05*pow(1.-abs(q.x),2.)*up;
 {vec3 g=vec3(d.x*dist+uEye.x,d.y*dist+uEye.y,uEye.z-dist)-vec3(uGlowAt.x,2.85,uGlowAt.y);c+=al*vec3(1.,.50,.17)*uLamp*uGlowAt.w*1.5/(1.+dot(g,g)*.16);}
 if(uUp<0.)c*=.8;vec3 hz=airAt(vec2(d.x,max(d.y,.004)));c=mix(c,hz*(.86+.25*f*s),1.-exp(-pow(max(dist-9.,0.)*.0072,1.35)*uMist));o=film(c,gl_FragCoord.xy);}`;

const SOLID =
  `#version 300 es
precision highp float;` +
  LENS +
  `layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in vec2 k;uniform vec4 uPart[3];out vec3 at,nn,raw;flat out float mat;
void main(){vec3 p=a,n=b;int i=int(k.y+.5);if(i>0){vec4 z=uPart[i];vec3 v=p-z.xyz;float c=cos(z.w),s=sin(z.w);if(i==1){v=vec3(v.x*c-v.y*s,v.x*s+v.y*c,v.z);n=vec3(n.x*c-n.y*s,n.x*s+n.y*c,n.z);}else{v=vec3(v.x*c+v.z*s,v.y,v.z*c-v.x*s);n=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);}p=z.xyz+v;}at=p;raw=a;nn=n;mat=k.x;gl_Position=seen(p);}`;
const SOLIDF =
  COMMON +
  LIGHT +
  FILM +
  `in vec3 at,nn,raw;flat in float mat;uniform vec3 uEye,uTo;uniform vec4 uGlowAt,uDeck,uFolk[2];uniform float uDay,uUp;out vec4 o;
void main(){if(at.y<0.)discard;vec3 V=normalize(at-uEye),N=normalize(nn);float dist=uEye.z-at.z,s=sunleft();vec2 d=(at.xy-uEye.xy)/dist;float f=ahead(d);vec3 al=vec3(.1),L=uTo;float gloss=0.,fuzz=0.,shade=1.;
if(mat<1.5){float C=uDeck.x,K=uDeck.y;vec2 w=vec2(raw.x*C-raw.z*K,raw.x*K+raw.z*C);bool deck=abs(N.y)>.5;vec3 g=deck?vec3(w.x*.16+mat*7.,w.y*2.2,mat*3.):vec3(raw.y*.18+mat*5.,(raw.x+raw.z)*2.1,mat*3.);float a=texture(uN,g).a,b=texture(uN,g*vec3(3.,1.7,1.)).a,cr=smoothstep(.60,.72,texture(uN,g*vec3(.6,2.4,1.)+.4).a);al=mix(vec3(.19,.155,.125),vec3(.36,.32,.28),a*.8+.25*mat)*(.62+.5*b)*(1.-.55*cr);N=normalize(N+vec3((a-.5)*.30,0.,(b-.5)*.40));gloss=.55*(1.-cr)*(.5+b);if(at.y<.55)al*=mix(vec3(.42,.46,.36),vec3(1),smoothstep(.12,.55,at.y));
 // the long shadows of the two of them, coming towards us along the boards
 if(deck&&nn.y>.5)for(int i=0;i<2;i++){vec2 q=raw.xz-uFolk[i].xy,l=-normalize(L.xz);float al2=dot(q,l),ac=abs(q.x*l.y-q.y*l.x);shade*=1.-.85*smoothstep(uFolk[i].z+al2*.045,uFolk[i].z*.6,ac)*step(0.,al2)*smoothstep(uFolk[i].w*1.6,uFolk[i].w*.6,al2);}}
else if(mat<3.5){float w=texture(uN,raw*vec3(9.,2.,9.)).a,t=h2(floor(raw.xy*vec2(160.,160.)));al=vec3(.055,.062,.085)*(.7+.5*w+.2*t);fuzz=.7;}
else if(mat<4.5){al=vec3(.42,.25,.18);fuzz=.2;}
else if(mat<5.5){float k=sin(raw.y*210.+sin(raw.x*150.)*1.2);al=vec3(.40,.085,.045)*(.72+.28*k);fuzz=1.1;}
else if(mat<6.5){float w=texture(uN,raw*vec3(5.,2.4,5.)).g;al=mix(vec3(.23,.12,.045),vec3(.40,.24,.10),w);fuzz=1.2;}
else if(mat<7.8){al=mat>7.2?vec3(.050,.055,.070):vec3(.045,.030,.020);gloss=.2;}
else if(mat<8.5){al=vec3(.30,.24,.15)*(.6+.6*step(.5,fract((raw.x+raw.y+raw.z)*22.)));fuzz=.5;}
else if(mat<9.5){al=vec3(.05,.05,.052);gloss=.6;}
float nv=max(dot(-V,N),0.),fr=pow(1.-nv,4.);vec3 am=mix(uLow,uTop,N.y*.5+.5)*al*(.50+.22*max(N.y,0.));vec3 c=am+uKey*uDay*s*shade*al*max(dot(N,L),0.)*.10;
c+=uKey*uDay*s*shade*f*pow(1.-nv,2.2)*fuzz*(al+.03)*.32;// light caught in wool and fur, all round the edge
vec3 R=reflect(V,N);if(gloss>0.){vec3 sk=airAt(vec2(R.x,max(R.y,.01))/max(-R.z,.12));c+=sk*gloss*(.04+.60*fr)*mix(.5,1.,shade);c+=uKey*uDay*s*shade*gloss*pow(max(dot(R,L),0.),18.)*.085;}
{vec3 q=vec3(uGlowAt.x,2.80,uGlowAt.y)-at;float r2=dot(q,q);c+=al*vec3(1.,.52,.19)*uLamp*uGlowAt.w*2.6*(max(dot(N,normalize(q)),0.)*.8+.2)/(.25+r2);}
if(mat>9.5)c=mix(vec3(.10,.09,.07)+uKey*uDay*s*f*.05,vec3(5.2,2.7,.95)*(1.15-.35*abs(N.x)),uLamp*uGlowAt.w);
vec3 hz=airAt(vec2(d.x,.004));c=mix(c,hz*(.86+.25*f*s),1.-exp(-pow(max(dist-9.,0.)*.0062,1.35)*uMist));o=film(c,gl_FragCoord.xy);}`;
// the lantern's halo in the damp air
const HALO =
    `#version 300 es
precision highp float;` +
    LENS +
    `layout(location=0)in vec2 q;uniform vec3 uAtP;uniform float uR;out vec2 p;void main(){p=q;vec4 c=seen(uAtP);c.xy+=q*uR/uLens;gl_Position=c;}`,
  HALOF = `#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform float uLamp;void main(){float r=length(p);float a=.030/(r*r+.030)-.0292;o=vec4(vec3(1.,.60,.25)*max(a,0.)*.75*uLamp,0.);}`;

export function place(gl, make, w) {
  const P = {},
    tex = (W, H, inner, filter = gl.LINEAR) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, 1, inner, Math.max(1, W), Math.max(1, H));
      for (const [k, v] of [
        [gl.TEXTURE_MIN_FILTER, filter],
        [gl.TEXTURE_MAG_FILTER, filter],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    };
  const room = (t) => {
      const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return f;
    },
    bind = (l, t, at) => {
      if (!l) return;
      gl.activeTexture(gl.TEXTURE0 + at);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(l, at);
    };
  const array = (data, spec, stride, div = 0, v = null) => {
    if (v) gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    for (const [at, n, off] of spec) {
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, n, gl.FLOAT, false, stride * 4, off * 4);
      gl.vertexAttribDivisor(at, div);
    }
  };
  const quad = gl.createVertexArray();
  array(new Float32Array([-1, -1, 3, -1, -1, 3]), [[0, 2, 0]], 2, 0, quad);
  const strip = gl.createVertexArray();
  array(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), [[0, 2, 0]], 2, 0, strip);
  const none = gl.createVertexArray();
  P.quad = quad;
  const prog = {
    sky: make(QUAD, SKY),
    bird: make(BIRD, BIRDF),
    haze: make(HAZE, HAZEF),
    soft: make(QUAD, SOFT),
    shaft: make(QUAD, SHAFT),
    dim: make(QUAD, DIM),
  };
  if (!w.band)
    Object.assign(prog, {
      water: make(QUAD, WATER),
      mist: make(MIST, MISTF),
      reed: make(REED, REEDF),
      solid: make(SOLID, SOLIDF),
      halo: make(HALO, HALOF),
    });
  const NAMES = {
    at: 'uSunAt',
    r: 'uSunR',
    stars: 'uStars',
    ring: 'uRing',
    lamp: 'uLamp',
    mist: 'uMist',
    sun: 'uSun',
    key: 'uKey',
    top: 'uTop',
    low: 'uLow',
    warm: 'uWarm',
  };
  let to = [0, 0, -1],
    linear = 0,
    px = 0.001,
    up = 1;
  const pass = (p, h = P.h) => {
    gl.useProgram(p.p);
    const u = p.u;
    for (const k in NAMES) {
      const l = u[NAMES[k]],
        v = h[k];
      if (l) Array.isArray(v) ? gl['uniform' + v.length + 'f'](l, ...v) : gl.uniform1f(l, v);
    }
    u.uBox && gl.uniform4f(u.uBox, ...w.box);
    u.uTime && gl.uniform1f(u.uTime, w.t);
    u.uMoonAt && gl.uniform2f(u.uMoonAt, w.moonAt[0], h.moon);
    u.uPx && gl.uniform1f(u.uPx, px);
    u.uThick && gl.uniform1f(u.uThick, w.thick);
    u.uEye && gl.uniform3f(u.uEye, ...w.eye);
    u.uLens && gl.uniform2f(u.uLens, ...w.lens);
    u.uHz && gl.uniform1f(u.uHz, w.hz);
    u.uUp && gl.uniform1f(u.uUp, up);
    u.uLinear && gl.uniform1f(u.uLinear, linear);
    u.uTo && gl.uniform3f(u.uTo, ...to);
    u.uDay && gl.uniform1f(u.uDay, h.day);
    u.uGlowAt && gl.uniform4f(u.uGlowAt, ...P.glow);
    bind(u.uAir, K.air, 0);
    bind(u.uCloud, K.cloud, 1);
    bind(u.uVeil, veil, 2);
    bind(u.uDim, dim, 3);
    if (u.uN) {
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_3D, K.noise);
      gl.uniform1i(u.uN, 4);
    }
    return u;
  };
  const K = sky(gl, make, w, { pass, tex, room, bind, quad }),
    VW = 232,
    VH = 148,
    v0 = tex(VW, VH, gl.RGBA16F),
    v1 = tex(VW, VH, gl.RGBA16F),
    veil = tex(VW, VH, gl.RGBA16F),
    f0 = room(v0),
    f1 = room(v1),
    fv = room(veil),
    dim = tex(1, 1, gl.RGBA16F, gl.NEAREST),
    fd = room(dim);
  let back,
    fb = gl.createFramebuffer(),
    depth = gl.createRenderbuffer(),
    BW = 2,
    BH = 2;
  P.size = (W, H) => {
    BW = Math.max(2, W >> 1);
    BH = Math.max(2, H >> 1);
    if (!w.band) {
      gl.deleteTexture(back);
      back = tex(BW, BH, gl.RGBA16F);
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, BW, BH);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, back, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    }
    K.size(W, H, w.still ? 150000 : Math.min(90000, (W * H) / 9));
  };

  /* the reeds: beds in the middle distance with open water between them, and a few tall ones close by on either hand */
  const r = rng(12),
    D = w.D,
    near = [],
    mid = [],
    add = (l, x, z, h) => l.push(x, z, h, r()),
    beds = [];
  P.glow = [0, 0, 0, 0];
  P.tips = [];
  P.perches = [];
  const bed = (list, kinds) =>
    kinds.map((q, i) => {
      const v = gl.createVertexArray(),
        some = [];
      for (let j = i * 4; j < list.length; j += kinds.length * 4) some.push(...list.slice(j, j + 4));
      array(
        q.v,
        [
          [0, 3, 0],
          [1, 3, 3],
          [2, 3, 6],
        ],
        9,
        0,
        v,
      );
      array(new Float32Array(some), [[3, 4, 0]], 4, 1);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, q.ix, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { v, n: q.n, many: some.length / 4 };
    });
  if (!w.band) {
    const spots = w.tall
      ? [
          [-12.5, 30, 6.5, 6, 260],
          [-15, 44, 9, 7, 280],
          [17, 52, 9, 8, 280],
          [-24, 78, 14, 10, 300],
          [27, 92, 17, 10, 300],
        ]
      : [
          [-32, 34, 12, 7, 420],
          [-33, 47, 13, 7, 420],
          [36, 50, 15, 8, 480],
          [-56, 76, 22, 11, 420],
          [58, 84, 24, 12, 420],
          [-3, 128, 26, 7, 260],
        ];
    const out = w.tall ? 1 : Math.max(1, w.lens[0] / 0.6624);
    for (const [b0, bd, sx, sz, n] of spots)
      for (let i = 0; i < n; i++) {
        const a = r() * TAU,
          m = Math.sqrt(r()),
          bx = b0 * out,
          x = bx + Math.cos(a) * m * sx * (0.85 + 0.3 * Math.sin(a * 3 + b0)),
          z = D - bd + Math.sin(a) * m * sz;
        add(mid, x, z, (3.3 + r() * 1.7) * (1 - 0.3 * m * m));
      }
    const half = 9 * w.lens[0];
    for (let i = 0; i < (w.tall ? 46 : 120); i++) {
      const s = r() < (w.tall ? 0.6 : 0.56) ? -1 : 1,
        e = Math.pow(r(), 1.8),
        d = 6.6 + r() * 5.4,
        x = s * half * (1.16 - e * (w.tall ? 0.42 : 0.4));
      if (s > 0 && w.tall && e > 0.1) continue;
      add(
        near,
        (x * d) / 9,
        D - d,
        s < 0 ? 2.75 * (1 - e * 0.34) + r() * 0.55 : 3.3 * (1 - e * 0.42) + r() * 0.8,
      );
    }
    const low = w.low;
    P.near = bed(
      near,
      [1, 2, 3, 4].map((s) =>
        reed(
          s,
          low ? { seg: 7, leaves: 5, strands: 22, bits: 3 } : { seg: 10, leaves: 7, strands: 64, bits: 5 },
        ),
      ),
    );
    P.mid = bed(
      mid,
      [5, 6, 7].map((s) => reed(s, { seg: 4, leaves: 4, strands: low ? 5 : 9, bits: 2 })),
    );
    for (let i = 0; i < mid.length; i += 4)
      if (mid[i + 1] > D - 60) P.tips.push([mid[i], mid[i + 2] * 0.93, mid[i + 1]]);
    P.funnel = w.tall ? [-6, 17, D - 46] : [-22, 30, D - 52];
  }
  /* the pier and the two on it */
  const S = shop();
  let solidN = 0,
    parts = [0, 0, 0, 0];
  const vs = gl.createVertexArray();
  if (!w.band) {
    const q = pier(S, w.tall, D);
    Object.assign(P, { perches: q.perches, end: q.end, dog: q.dog, lamp: q.lamp });
    P.deck = [Math.cos(q.rot), Math.sin(q.rot), q.wd, 0];
    watcher(S, q.end, 0.25);
    dog(S, q.dog, -0.55);
    solidN = S.v.length / 8;
    array(
      new Float32Array(S.v),
      [
        [0, 3, 0],
        [1, 3, 3],
        [2, 2, 6],
      ],
      8,
      0,
      vs,
    );
    P.glow = [q.lamp[0], q.lamp[2], D - q.lamp[2], 1];
  }
  const turned = (at, a, p) => [
    at[0] + p[0] * Math.cos(a) + p[2] * Math.sin(a),
    at[1] + p[1],
    at[2] - p[0] * Math.sin(a) + p[2] * Math.cos(a),
  ];
  P.weight = {
    near: (P.near || []).reduce((s, b) => s + (b.n / 3) * b.many, 0),
    mid: (P.mid || []).reduce((s, b) => s + (b.n / 3) * b.many, 0),
    solid: solidN / 3,
  };

  const view = () => [-w.lens[0], (-1 - w.hz) * w.lens[1], w.lens[0], (1 - w.hz) * w.lens[1]],
    full = (f, W, H) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.viewport(0, 0, W, H);
      gl.bindVertexArray(quad);
    };
  const birds = (b, skip, mates, ones) => {
    const u = pass(prog.bird);
    gl.bindVertexArray(none);
    bind(u.uP, b.pos[b.i], 5);
    bind(u.uV, b.vel[b.i], 6);
    bind(u.uJob, b.job, 7);
    bind(u.uAirMap, b.air, 8);
    gl.uniform3f(u.uLo, ...b.lo);
    gl.uniform3f(u.uSize, ...b.size);
    gl.uniform1i(u.uMode, 0);
    gl.uniform1i(u.uSkip, skip);
    gl.uniform1i(u.uMates, mates);
    gl.uniform1f(u.uScale, w.span * (skip > 1 ? 1.5 : 1));
    gl.uniform1f(u.uFine, w.fine * (up < 0 ? 1.6 : 1));
    gl.uniform1f(u.uPale, w.pale);
    gl.uniform1f(u.uForm, w.form);
    gl.uniform1f(u.uT, w.t);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 12, Math.floor(b.count / skip) * mates);
    if (ones.length) {
      gl.uniform1i(u.uMode, 1);
      gl.uniform1i(u.uMates, 1);
      gl.uniform1f(u.uFine, 0);
      gl.uniform4fv(u.uOne, ones.flat());
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 12, ones.length / 2);
    }
  };
  const reeds = (l, wide = 1) => {
    const u = pass(prog.reed);
    gl.uniform4f(u.uHawk, ...w.hawk);
    gl.uniform1f(u.uWide, wide);
    for (const b of l) {
      gl.bindVertexArray(b.v);
      gl.drawElementsInstanced(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0, b.many);
    }
  };
  const solid = () => {
    const u = pass(prog.solid);
    gl.uniform4f(u.uDeck, ...P.deck);
    gl.uniform4fv(u.uFolk, [P.end[0], P.end[2], 0.27, 15, P.dog[0], P.dog[2], 0.2, 7]);
    gl.uniform4fv(u.uPart, [
      0,
      0,
      0,
      0,
      ...turned(P.end, 0.25, [0.19, 1.36, 0]),
      w.arm || 0,
      ...turned(P.dog, -0.55, [0, 0.07, 0.22]),
      w.tail || 0,
    ]);
    gl.bindVertexArray(vs);
    gl.drawArrays(gl.TRIANGLES, 0, solidN);
  };
  const FAR = new Float32Array([150, 112, 86, 66, 52, 40, 30, 22]);
  P.draw = (b, ones) => {
    const W = gl.drawingBufferWidth,
      H = gl.drawingBufferHeight,
      h = P.h,
      vw = view();
    w.box = [vw[0], -0.004, vw[2], vw[3] + 0.004];
    px = (2 * w.lens[1]) / H;
    h.day = clamp((h.alt + 1.2) / 2.6);
    {
      const e = Math.max(h.at[1], 0.03),
        l = Math.hypot(h.at[0], e, 1);
      to = [h.at[0] / l, e / l, -1 / l];
    }
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    up = 1;
    linear = 1;
    K.grain();
    // the flock as smoke, softened; then the shadow it throws; then how much sun is left
    {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f0);
      gl.viewport(0, 0, VW, VH);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      const p = prog.haze;
      gl.useProgram(p.p);
      bind(p.u.uP, b.pos[b.i], 5);
      bind(p.u.uV, b.vel[b.i], 6);
      gl.uniform4f(p.u.uBox, ...w.box);
      gl.uniform4f(p.u.uSee, ...w.eye, (w.span * w.span * 0.1 * w.mates * 32768) / b.count);
      gl.uniform2f(p.u.uCell, (w.box[2] - w.box[0]) / VW, (w.box[3] - w.box[1]) / VH);
      gl.bindVertexArray(none);
      gl.drawArrays(gl.POINTS, 0, b.count);
      gl.disable(gl.BLEND);
      const s = prog.soft;
      gl.useProgram(s.p);
      for (const [src, dst, x, y] of [
        [v0, f1, 1 / VW, 0],
        [v1, f0, 0, 1 / VH],
      ]) {
        full(dst, VW, VH);
        bind(s.u.uSrc, src, 5);
        gl.uniform2f(s.u.uStep, x, y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      full(fv, VW, VH);
      let u = pass(prog.shaft);
      bind(u.uSrc, v0, 5);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      full(fd, 1, 1);
      pass(prog.dim);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    K.step(h, w.u, {
      patient: w.patient || 0,
      steps: w.patient ? 56 : w.low ? 20 : 32,
      bands: w.low ? 10 : 5,
    });
    w.patient = 0;
    const sheet = (flip) => {
      const u = pass(prog.sky);
      gl.uniform4f(u.uView, ...vw);
      gl.uniform1f(u.uFlip, flip);
      gl.bindVertexArray(quad);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    if (!w.band) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, BW, BH);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, BW, Math.ceil(BH * (w.hz * 0.5 + 0.5)) + 2);
      gl.clearDepth(1);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      const q = px;
      px *= 2;
      sheet(-1);
      up = -1;
      gl.enable(gl.DEPTH_TEST);
      birds(b, w.low ? 2 : 1, 1, ones);
      reeds(P.mid, 1.3);
      solid();
      reeds(P.near);
      up = 1;
      px = q;
      gl.disable(gl.SCISSOR_TEST);
    }
    linear = 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    sheet(1);
    if (!w.band) {
      const u = pass(prog.water);
      bind(u.uBack, back, 5);
      gl.uniform4f(u.uView, ...vw);
      gl.uniform3fv(u.uDrop, w.drops.flat());
      gl.bindVertexArray(quad);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.enable(gl.DEPTH_TEST);
    birds(b, 1, w.mates, ones);
    if (w.band) return;
    reeds(P.mid);
    solid();
    reeds(P.near);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    {
      const u = pass(prog.mist);
      gl.uniform1fv(u.uFar, FAR);
      gl.bindVertexArray(strip);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 8);
    }
    if (h.lamp > 0.05) {
      gl.blendFunc(gl.ONE, gl.ONE);
      const u = pass(prog.halo);
      gl.uniform3f(u.uAtP, ...P.lamp);
      gl.uniform1f(u.uR, 2.6);
      gl.bindVertexArray(strip);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  };
  return P;
}
