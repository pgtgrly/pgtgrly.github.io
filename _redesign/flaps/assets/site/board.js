// The wall itself: thousands of modules, each a box on a rail with a drum of cards inside it: a top card, a bottom card and one falling between them.
// A module can slide out of the wall, so a picture can stand up from it. Drawn as real boxes with a shadow map, under light from tall station windows,
// with the hall round it and the machinery behind. Nothing here knows what the pages say.
export const PAL = [
  '#f4b4ad',
  '#6b1029',
  '#ff5f2e',
  '#2340d6',
  '#f8ecd4',
  '#ffc93c',
  '#8fdcc0',
  '#0f3d37',
  '#111215',
  '#a5dcf6',
  '#13225a',
  '#ffffff',
  '#ee958f',
  '#ff5a1f',
  '#f4f0e6',
  '#19564c',
  '#ffa27a',
  '#1a2f9e',
  '#dcc9a6',
  '#3a6ee8',
  '#c8431c',
  '#5fb8e0',
  '#e8dcc0',
  '#2a1216',
];
export const C = {
  pink: 0,
  wine: 1,
  coral: 2,
  cobalt: 3,
  cream: 4,
  butter: 5,
  mint: 6,
  bottle: 7,
  ink: 8,
  sky: 9,
  navy: 10,
  white: 11,
  rose: 12,
  orange: 13,
  ivory: 14,
  moss: 15,
  peach: 16,
  deep: 17,
  sand: 18,
  blue: 19,
  rust: 20,
  lake: 21,
  bone: 22,
  night: 23,
};
// one face of a card: what kind (0 letter, 1 dot, 2 six little blocks, 3 a piece of a poster, 4 a piece of a long card with a line of print, two rows high), which one, ground colour, ink colour
export const face = (kind, v, g, i) => (kind | (v << 3) | (g << 13) | (i << 18)) >>> 0,
  solid = (c) => face(1, 0, c, c),
  dot = (l, g, i) => (l <= 0 || g === i ? solid(g) : l >= 15 ? solid(i) : face(1, l, g, i));

const GLSL = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow; precision highp sampler2DArray;
uniform vec4 uPg; uniform vec2 uGrid, uSlope; uniform float uCh, uTime; uniform vec4 uSun; uniform vec3 uEye; uniform mat4 uVP;
float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
vec2 along(vec3 p){ return p.xy+p.z*uSlope; }
vec4 sunward(vec3 p){ vec2 s=(along(p)-uSun.xy)/uSun.zw; return vec4(s*2.-1.,-p.z*.03,1.); }
`;
const LEN = 1.9,
  POSE = `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in uvec2 aF; layout(location=3) in vec3 aT;
uniform int uPart; uniform float uAge; uniform vec4 uBlast; const float PI=3.14159265; const float HH=.468;
flat out uint vF; out vec2 vU; out vec3 vP, vN, vL; flat out vec4 vK; flat out ivec2 vC;
mat3 spin(vec3 a,float t){ float c=cos(t),s=sin(t),k=1.-c; return mat3(a.x*a.x*k+c,a.y*a.x*k+a.z*s,a.z*a.x*k-a.y*s,a.x*a.y*k-a.z*s,a.y*a.y*k+c,a.z*a.y*k+a.x*s,a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,a.z*a.z*k+c); }
vec3 pose(){ int id=gl_InstanceID, cx=id%int(uGrid.x)-int(uPg.z), cy=id/int(uGrid.x)-int(uPg.w); float th=aT.x, br=aT.y; vF=uPart==1?(th>=3.1?aF.y:aF.x):uPart==2&&aN.z>0.?aF.x:aF.y; bool lg=(vF&7u)==4u; float gp=lg?.007:.012, hh=lg?.5-gp/uCh:HH, hu=lg?gp/uCh:.008; vec3 q=vec3(aP.x*(lg?1.:.94),aP.y*hh*uCh+gp,aP.z*.035), n=aN; vL=vec3(0.);
  if(uPart==3){ // cards knocked off by the blast
    float i=float(id), a=h1(i)*6.283, r=sqrt(h1(i+.7))*uBlast.z; vec3 o=vec3(uBlast.xy+vec2(cos(a),sin(a))*r,1.2), v=vec3(cos(a),sin(a),0.)*(6.+r*1.6)*(.5+h1(i+.2))+vec3(0.,9.*h1(i+.4)+3.,5.+17.*h1(i+.9)); float t=uAge, d=(1.-exp(-t*.5))/.5; vec3 c=o+v*d+vec3(0.,-17.,0.)*t*t; mat3 m=spin(normalize(vec3(h1(i+.3)-.5,h1(i+.5)-.5,h1(i+.8)-.5)+.01),t*(4.+9.*h1(i+.6))); vF=0u; uint g=uint(h1(i+.11)*6.); g=g==0u?13u:g==1u?8u:g==2u?14u:g==3u?5u:g==4u?20u:13u; vF=1u|(g<<13)|(g<<18); vU=vec2(aP.x+.5,.55+aP.y*.4); vN=m*aN; vK=vec4(9.,3.,h1(i),abs(aN.z)<.5?1.:0.); vC=ivec2(0); return c+m*vec3(q.x,q.y-.3,q.z); }
  if(uPart==4){ q=vec3(aP.x*.985,(aP.y-.5)*uCh*.985,-.075+(aP.z-.5)*${LEN.toFixed(1)}); vU=aP.xy; }
  else if(uPart==0){ vU=vec2(aP.x+.5,.5+aP.y*hh+hu); q.z-=.05; }
  else if(uPart==1){ vU=vec2(aP.x+.5,.5-aP.y*hh-hu); q.y=-q.y; q.x=-q.x; vU.x=1.-vU.x; q.z-=.05; }
  else { float c=cos(th), s=sin(th); vU=vec2(aP.x+.5,aN.z>0.?.5+aP.y*hh+hu:.5-aP.y*hh-hu); q=vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c); n=vec3(n.x,n.y*c-n.z*s,n.y*s+n.z*c); }
  vL=q; q*=1.-br; if(br>.99) q=vec3(0.,0.,-900.);
  vK=vec4(th,float(uPart),h1(lg?float((vF>>4)&511u)*.37:float(id)*.731),abs(aN.z)<.5?1.:0.); vC=ivec2(cx,cy); vN=n; return vec3(float(cx)+.5,(uPg.y-float(cy)-.5)*uCh,aT.z-br*7.)+q; }
`;
const VS = GLSL + POSE + `void main(){ vec3 p=pose(); vP=p; gl_Position=uVP*vec4(p,1.); }`;
const VD = GLSL + POSE + `void main(){ vec3 p=pose(); vP=p; gl_Position=sunward(p); }`;
const FD = GLSL + `void main(){}`;
const LIGHT = `
uniform sampler2DShadow uSh; uniform sampler2D uNz; uniform float uSunny, uFlash; uniform vec4 uMan[3]; uniform vec2 uFl; uniform vec4 uLamp[5];
float shade(vec3 p){ vec4 c=sunward(p); vec2 s=c.xy*.5+.5, t=1.1/vec2(textureSize(uSh,0)); if(p.z<-2.&&(s.x<0.||s.y<0.||s.x>1.||s.y>1.)) return 0.; float z=c.z*.5+.5-.0012, a=0.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++) a+=texture(uSh,vec3(s+vec2(i,j)*t,z)); return a/9.; }
float sash(float x,float w,float e){ x=abs(fract(x)-.5); return smoothstep(.5*w+e,.5*w-e,x); }
float windows(vec3 p3){ vec2 p=along(p3); float H=uPg.y*uCh; vec2 q=vec2(p.x+(p.y-H)*.62-uTime*.035,p.y)/H; float per=.62, k=fract(q.x/per+.18), y=q.y; float in1=smoothstep(.0,.02,k-.12)*smoothstep(.0,.02,.88-k); float ar=(k-.5)/.38; float top=1.06-.20*ar*ar; float v=in1*smoothstep(.0,.03,top-y)*smoothstep(-.12,-.05,y); float mull=1.-.85*sash((k-.12)/.2533+.5,.075,.035); float tran=1.-.85*sash(y/.235+.5,.05,.022); return v*mull*tran; }
float seg(vec2 p,vec2 a,vec2 b,float r){ p-=a; b-=a; return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.))-r; }
// travellers walking past the windows: one with a case, one in a hat and long coat, one small and quick
float people(vec3 p3){ vec2 p=along(p3); float H=uPg.y*uCh, s=1.; for(int i=0;i<3;i++){ vec4 m=uMan[i]; if(m.z<=0.) continue; vec2 q=vec2(p.x-m.x+p.y*.30,p.y)/(H*m.z); if(abs(q.x)>.6||q.y>1.1) continue; float w=i==1?-1.:1., g=sin(m.w), f=cos(m.w); q.x*=w; q.y-=abs(f)*.012; float d=length((q-vec2(.035,.90))*vec2(1.08,.92))-.062; d=min(d,seg(q,vec2(.0,.76),vec2(-.01,.48),.088)); d=min(d,seg(q,vec2(.0,.46),vec2(.075*g,.24),.044)); d=min(d,seg(q,vec2(.075*g,.24),vec2(.15*g-.05*max(0.,f),.03),.030)); d=min(d,seg(q,vec2(.0,.46),vec2(-.075*g,.24),.044)); d=min(d,seg(q,vec2(-.075*g,.24),vec2(-.15*g-.05*max(0.,-f),.03),.030)); d=min(d,seg(q,vec2(.0,.74),vec2(-.11*g,.50),.028));
  if(i==0){ d=min(d,seg(q,vec2(.0,.74),vec2(.09,.47),.028)); vec2 c=abs(q-vec2(.11,.345))-vec2(.105,.075); d=min(d,length(max(c,0.))+min(max(c.x,c.y),0.)-.012); } else if(i==1){ d=min(d,seg(q,vec2(-.075,.955),vec2(.135,.955),.012)); d=min(d,seg(q,vec2(.0,.985),vec2(.06,.985),.044)); d=min(d,max(abs(q.x+.01)-.10-(.55-q.y)*.16,abs(q.y-.46)-.16)); } else d=min(d,seg(q,vec2(-.10,.74),vec2(-.10,.58),.07));
  s*=1.-.86*smoothstep(.014,-.010,d); } return s; }

vec3 lamps(vec3 p,vec3 N){ vec3 c=vec3(0.); for(int i=0;i<5;i++){ vec3 d=uLamp[i].xyz-p; float r=dot(d,d); c+=vec3(1.5,.86,.40)*uLamp[i].w*(.25+.75*max(0.,dot(N,d)*inversesqrt(r)))/(1.+r*.034); } return c; }
vec3 lit(vec3 base,vec3 N,vec3 p,float ao,float gloss,float thin){ vec3 S=normalize(vec3(-uSlope.x,-uSlope.y,1.)); vec3 V=normalize(uEye-p); float in0=smoothstep(-1.2,-2.6,p.z), sh=shade(p), w=people(p), g=windows(p)*w*uSunny; float nl=max(dot(N,S),0.)+thin*max(dot(-N,S),0.); vec3 sun=vec3(1.52,1.17,.80)*nl*sh*g*1.12; vec3 amb=mix(vec3(.42,.38,.45),vec3(.76,.83,.95),clamp(N.y*.55+N.z*.35+.35,0.,1.))*(.92+.22*p.y/(uPg.y*uCh))*ao*mix(.70,1.,w); amb=mix(amb,vec3(.055,.065,.095)*ao,in0); vec3 H2=normalize(S+V); float sp=pow(max(dot(N,H2),0.),38.)*gloss*sh*g; vec3 R=reflect(-V,N); float env=smoothstep(.15,.75,R.y+.55)*(.5+.5*sin(R.x*9.+p.x*.05)); vec3 c=base*(amb+sun)+vec3(1.,.9,.75)*sp*.42+vec3(.75,.85,1.)*env*gloss*.028*ao*(1.-in0); if(p.z<.2) c+=base*lamps(p,N)*ao*smoothstep(.2,-1.2,p.z); c+=base*vec3(3.,1.5,.6)*uFlash*exp(-length(p.xy-uFl)*.055); return c; }
vec3 film(vec3 c){ c=c*(1.+c*.12)/(1.+c*.42); return pow(clamp(c*1.13,0.,1.),vec3(1./2.2)); }

vec3 air(vec3 c,vec3 p){ float d=length(p-uEye); return mix(c,mix(vec3(.030,.034,.050),vec3(.62,.44,.33),smoothstep(-6.,30.,p.z)*.35),1.-exp(-max(0.,d-60.)*.0035)); }
`;
const FS =
  GLSL +
  LIGHT +
  `
uniform sampler2D uAt, uTx, uHt; uniform float uLines; uniform sampler2DArray uPo; uniform vec3 uPal[24], uSide; flat in uint vF; in vec2 vU; in vec3 vP, vN, vL; flat in vec4 vK; flat in ivec2 vC; out vec4 o;
float tall(int x,int y){ ivec2 q=clamp(ivec2(vC.x+int(uPg.z)+x,vC.y+int(uPg.w)+y),ivec2(0),ivec2(uGrid)-1); return texelFetch(uHt,q,0).r; }
void main(){ if(vK.y>3.5){ // the box the drum sits in
    vec3 N=normalize(gl_FrontFacing?vN:-vN); if(abs(N.z)>.5){ o=vec4(film(lit(vec3(.022,.018,.022),N,vP,.6,.2,0.)),1.); return; } float nb=abs(N.x)>.5?tall(N.x>0.?1:-1,0):tall(0,N.y>0.?-1:1), up=vP.z-nb; vec4 n1=texture(uNz,vec2(vP.x+vP.y,vP.z)*.21+vK.z*3.); float lip=smoothstep(.10,.03,-vL.z-.07); vec3 b=mix(uSide*(.80+.36*n1.r),vec3(.16,.13,.12),smoothstep(.62,.80,n1.g)*.55); b*=1.-.5*smoothstep(.02,.0,abs(fract((-vL.z)*.9)-.5)-.47); b=mix(b,b*1.5+.03,lip); if(!gl_FrontFacing) b=vec3(.10,.095,.10)*(.7+.5*n1.r); float ao=gl_FrontFacing?mix(.30,1.,smoothstep(-.1,1.5,up)):.8; o=vec4(film(air(lit(b,N,vP,ao,.35,0.),vP)),1.); return; }
  uint k=vF&7u, v=(vF>>3)&1023u; vec3 g=uPal[(vF>>13)&31u], ink=uPal[(vF>>18)&31u]; float cov=0.; vec2 u=vU; bool lg=k==4u; float seed=fract(vK.z*7.31+(lg?0.:float(vF%977u)*.0137)); bool under=lg&&(v&1u)==1u, over=lg&&(v&1u)==0u;
  if(k==0u){ vec2 c=vec2(float(v&31u),float(v>>5)); cov=smoothstep(.40,.60,texture(uAt,(c+vec2(u.x,1.-u.y))/vec2(32.,8.),-.6).r); }
  else if(k==1u){ if(v>0u){ float a=float(v)/15.; vec2 q=(u-.5)*vec2(1.,uCh); float r=a<.72?sqrt(a*uCh/3.1416):mix(.575,.93,(a-.72)/.28); float d=length(q), e=fwidth(d)*.7+.004; cov=smoothstep(r+e,r-e,d); } }
  else if(k==2u){ ivec2 q=clamp(ivec2(floor(vec2(u.x*2.,(1.-u.y)*3.))),ivec2(0),ivec2(1,2)); cov=float((v>>uint(q.x+q.y*2))&1u); }
  else if(lg){ cov=smoothstep(.22,.72,texture(uTx,vec2((float(vC.x)+u.x)/uPg.x,(float(v>>1)+(float(v&1u)+1.-u.y)*.5)/uLines),-.7).r); }
  else { vec2 q=(vec2(vC)+vec2(u.x,1.-u.y))/uPg.xy; cov=smoothstep(.36,.64,texture(uPo,vec3(q,float(v))).r); }
  
  vec4 n1=texture(uNz,vec2((lg?float(vC.x)+u.x:u.x)*.23,u.y*.33)+seed*vec2(7.3,3.1)), n2=texture(uNz,vP.xy*.013); float ed=lg?1.:min(min(u.x-.03,.97-u.x)*1.0,min(u.y-.03,.97-u.y)*uCh), worn=smoothstep(.70,.86,n1.g+.16*smoothstep(.10,.0,ed)); cov*=1.-worn*(k==0u?.18:lg?.05:.75); vec3 base=mix(g,ink,cov); base*=.93+.13*n1.r; base*=.95+.09*vK.z; base=mix(base,base*.72+.05,worn*.35*(1.-cov)); base*=1.-.10*smoothstep(.45,.75,n2.b);
  float hy=abs(u.y-.5); if(vK.y<2.9){ base*=lg?mix(.86,1.,smoothstep(.0,.02,hy)):mix(.55,1.,smoothstep(.0,.035,hy)); float pin=lg?0.:smoothstep(.075,.055,max(abs(abs(u.x-.5)-.47)*1.5,hy*uCh)); base=mix(base,vec3(.03,.025,.03),pin*.85); }
  float th=vK.x; bool falling=vK.y>1.5&&vK.y<2.5&&th<3.05; if(vK.w>.5) base=mix(vec3(.90,.83,.70),g,.22); vec3 N=normalize(vN); if(vK.y<2.9) N=normalize(N+vec3((seed-.5)*.12,(fract(seed*13.7)-.5)*.17,0.));
  float ao=1.; if(vK.y<.5) ao=mix(.35,1.,smoothstep(.0,1.3,th))*(under?1.:mix(.72,1.,smoothstep(.0,.10,.985-u.y))); else if(vK.y<1.5) ao=mix(1.,.30,smoothstep(1.4,3.0,th))*(over?1.:mix(.8,1.,smoothstep(.0,.14,u.y))); else ao=th>1.57?mix(lg?.94:.82,1.,smoothstep(0.,.16,.5-u.y)):1.;
  if(vK.y<2.9&&!lg){ float D=tall(0,0); vec2 bl=texelFetch(uHt,ivec2(vC.x+int(uPg.z),vC.y+int(uPg.w)),0).rg; vec4 up=clamp(vec4(tall(-1,0),tall(1,0),tall(0,-1),tall(0,1))-D,0.,3.), e=vec4(u.x,1.-u.x,(1.-u.y)*uCh,u.y*uCh); vec4 k4=up/(up+.6)*exp(-e*1.7/(.35+up*.5)); ao*=1.-.55*clamp(k4.x+k4.y+k4.z*1.2+k4.w*.7,0.,1.); ao*=1.-clamp((bl.g-bl.r)*.20,0.,.45); }
  o=vec4(film(air(lit(base,N,vP,ao,vK.w>.5?1.6:.9,falling?.42:0.),vP)),1.); }`;
// the back of a module: a drum with its cards standing out like the pages of a book, the plates that carry it, the motor and its lamp
const VR =
  GLSL +
  `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in uvec2 aF; layout(location=3) in vec3 aT; layout(location=4) in vec2 aK; out vec3 vP, vN; flat out vec4 vK; flat out uint vF; flat out float vH; out vec2 vU;
void main(){ vH=smoothstep(.05,.9,-aT.z); int id=gl_InstanceID, cx=id%int(uGrid.x)-int(uPg.z), cy=id/int(uGrid.x)-int(uPg.w); float sd=h1(float(id)*.37), a=0.; vec3 q=aP, n=aN; if(aK.x<1.5){ a=aK.y+aT.x*.2+sd*6.283; float c=cos(a), s=sin(a); q=vec3(aP.x,aP.y*c-aP.z*s,aP.y*s+aP.z*c); n=vec3(aN.x,aN.y*c-aN.z*s,aN.y*s+aN.z*c); q.z-=1.40; } vU=aP.xy; vK=vec4(aK.x,h1(float(id)*.73+aK.y*3.1),aT.x,sd); vF=h1(float(id)*.19+aK.y)<.55?aF.y:aF.x; q*=1.-aT.y; vec3 p=vec3(float(cx)+.5,(uPg.y-float(cy)-.5)*uCh,aT.z-aT.y*7.)+q; if(aT.y>.99) p.z=-900.; vP=p; vN=n; gl_Position=uVP*vec4(p,1.); }`;
const FR =
  GLSL +
  LIGHT +
  `uniform vec3 uPal[24]; in vec3 vP, vN; flat in vec4 vK; flat in uint vF; flat in float vH; in vec2 vU; out vec4 o;
void main(){ vec3 N=normalize(vN); if(dot(N,uEye-vP)<0.) N=-N; vec3 b; float gl=.3, ao=1.; vec4 n1=texture(uNz,vP.xy*.31+vK.w); if(vK.x<.5){ vec3 g=uPal[(vF>>13)&31u], k=uPal[(vF>>18)&31u]; b=mix(g,k,step(.5,vK.y)); b=mix(b,vec3(.80,.74,.62),smoothstep(.485,.53,vU.y)); ao=mix(.16,1.,smoothstep(.12,.50,vU.y)); b*=.85+.3*n1.r; } else if(vK.x<1.5){ b=vec3(.52,.43,.28)*(.7+.5*n1.r); gl=1.; float r=length(vec2(0.)); } else if(vK.x<2.5){ b=mix(vec3(.17,.17,.19),vec3(.50,.26,.12),step(abs(vU.y+.42),.07)*step(.25,fract(vU.x*22.)))*(.8+.4*n1.r); gl=.6; } else { float on=step(vK.z,3.1); o=vec4(film(mix(vec3(.05,.10,.06),vec3(1.9,1.05,.25),on)),1.); return; }
  if(vK.x<1.5) b=mix(b,vec3(1.,.60,.18),.7*vH); vec3 hot=vec3(1.9,.72,.12)*vH*(vK.x<1.5?.35+.65*ao:.25); // a drum that has been set going glows
  o=vec4(film(air(lit(b,N,vP,ao,gl,0.)+hot,vP)),1.); }`;
// everything that is not a module: the frame, the rails and beams behind it, cables, gears, lamps, brick, and the floor of the hall
const VI =
  GLSL +
  `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aM; layout(location=3) in vec3 aG; out vec3 vP, vN, vO; flat out vec2 vM; void main(){ vec3 p=aP, n=aN; if(aG.z!=0.){ float a=aG.z*uTime, c=cos(a), s=sin(a); vec2 q=p.xy-aG.xy; p.xy=aG.xy+vec2(q.x*c-q.y*s,q.x*s+q.y*c); n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c); } vO=vec3(aP.xy-aG.xy,aP.z); vP=p; vN=n; vM=aM; gl_Position=uVP*vec4(p,1.); }`;
const FI =
  GLSL +
  LIGHT +
  `uniform vec3 uPal[24], uTint; uniform vec2 uHands; in vec3 vP, vN, vO; flat in vec2 vM; out vec4 o;
void main(){ vec3 N=normalize(vN), b=vec3(.1), e=vec3(0.); if(dot(N,uEye-vP)<0.) N=-N; float gl=.4, ao=1., m=vM.x; vec3 a=abs(N); vec2 q=a.x>.6?vP.zy:a.y>.6?vP.xz:vP.xy; vec4 n1=texture(uNz,q*.07), n2=texture(uNz,q*.41+.3);
  if(m<.5){ b=mix(vec3(.030,.105,.085),vec3(.16,.13,.10),smoothstep(.66,.82,n2.g)*.6)*(.8+.4*n1.r); gl=1.; } // green enamel
  else if(m<1.5){ b=vec3(.20,.21,.23)*(.6+.7*n1.r); b=mix(b,vec3(.27,.13,.06),smoothstep(.55,.8,n1.g+.2*n2.b)*.6); float rv=length(fract(q*vec2(1.,1.)*.62)-.5); b=mix(b,b*1.5,smoothstep(.13,.10,rv)); gl=.6; }
  else if(m<2.5){ vec2 r=q*vec2(.46,.92); r.x+=.5*floor(mod(floor(r.y),2.)); vec2 f=fract(r); float mo=smoothstep(.0,.07,min(f.x,1.-f.x)*2.2)*smoothstep(.0,.10,min(f.y,1.-f.y)*1.2); float id=h1(floor(r.x)*1.7+floor(r.y)*31.3); b=mix(vec3(.12,.105,.095),mix(vec3(.30,.115,.070),vec3(.42,.20,.12),id)*(.65+.6*n2.r),mo); N=normalize(N+(n2.rgb-.5)*.35*mo); gl=.1; }
  else if(m<3.5){ vec2 r=q*.125, f=fract(r); float id=mod(floor(r.x)+floor(r.y),2.), j=smoothstep(.0,.012,min(min(f.x,1.-f.x),min(f.y,1.-f.y))); b=mix(vec3(.30,.255,.21),vec3(.13,.105,.095),id)*(.8+.35*n2.r)*mix(.4,1.,j); gl=1.; vec3 V=normalize(uEye-vP); float fr=pow(1.-max(0.,V.y),3.); e+=uTint*exp(-abs(vP.z-1.)*.09)*step(0.,vP.z)*(.10+.5*fr)*smoothstep(-20.,0.,vP.x)*smoothstep(uPg.x+20.,uPg.x,vP.x); ao=mix(.35,1.,smoothstep(0.,3.,abs(vP.z+.8)-1.6)); }
  else if(m<4.5){ float r=length(vO.xy); b=vec3(.62,.44,.20)*(.75+.35*n1.r); b*=.85+.15*sin(r*22.); gl=1.6; b=mix(b,vec3(.10,.07,.05),smoothstep(.6,.85,n2.g)*.6); }
  else if(m<5.5){ b=uPal[int(vM.y)]*(.6+.4*n1.r); gl=.8; }
  else if(m<6.5){ o=vec4(film(vec3(5.2,3.4,1.7)*(.92+.08*sin(uTime*13.+vM.y*7.))),1.); return; }
  else if(m<7.5){ float on=step(.45,fract(uTime*(.31+vM.y*.13)+vM.y)); o=vec4(film(mix(vec3(.07,.02,.02),vec3(1.7,.35,.12),on)),1.); return; }
  else if(m<8.5){ b=vec3(.020,.052,.120)*(.85+.3*n1.r); gl=1.1; }
  else if(m>11.5){ // the great clock, a window of milk glass that you read from the wrong side
    vec2 k=vec2(vO.z-vM.y,vO.y); float r=length(k)/13., an=atan(k.x,k.y), e1=fwidth(r)*1.2; if(r>1.) discard; float bar=0.; float h=fract(an/6.28318*12.+.5)-.5, mi=fract(an/6.28318*60.+.5)-.5; bar=max(bar,smoothstep(.13,.10,abs(h)*(.55+.45*r))*step(.70,r)*step(r,.86)); bar=max(bar,smoothstep(.24,.16,abs(mi))*step(.885,r)*step(r,.915)); bar=max(bar,smoothstep(.012+e1,.012,abs(r-.94))); bar=max(bar,smoothstep(.007+e1,.007,abs(r-.64))); vec2 w=k/13.; for(int i=0;i<2;i++){ float a1=i==0?uHands.x:uHands.y; vec2 d=vec2(sin(a1),cos(a1)); float al=dot(w,d), ac=abs(w.x*d.y-w.y*d.x), L=i==0?.50:.80, wd=i==0?.036:.024; bar=max(bar,smoothstep(wd+e1,wd,ac*(al<0.?1.:1.+al*.6))*step(-.16,al)*step(al,L)); } bar=max(bar,smoothstep(.06+e1,.06,r)); vec4 nn=texture(uNz,k*.03); vec3 g=mix(vec3(.95,.56,.27),vec3(1.75,1.28,.76),smoothstep(-15.,13.,k.y+k.x*.5))*(.72+.45*nn.r)*(1.-.28*r*r); g*=mix(1.,.72,smoothstep(.02,.0,abs(fract(k.x*.115+.5)-.5)*.6)*.6); o=vec4(film(mix(g,vec3(.020,.018,.022),bar)),1.); return; }
  else if(m>10.5){ // the tall windows across the hall, with whoever is passing them
    vec2 k=vec2((abs(N.x)>.5?vP.z+8.:vP.x-20.),vP.y+14.); float per=54., x=fract(k.x/per)-.5, ar=x/.38, top=104.-20.*ar*ar, in1=smoothstep(.385,.375,abs(x))*smoothstep(0.,1.5,top-k.y)*smoothstep(8.,9.,k.y); float mu=smoothstep(.010,.016,abs(fract(x/.19+.5)-.5)*.19)*smoothstep(.35,.7,abs(fract(k.y/17.)-.5)*17.); vec3 sky=mix(vec3(1.9,1.10,.52),vec3(1.55,1.40,1.18),clamp(k.y/100.,0.,1.))*(.78+.40*n1.r); float w=people(vec3(k.x*.62+uPg.x*.35,k.y*.62-3.,0.)); vec3 c=mix(vec3(.085,.046,.036)*(.7+.6*n1.r)+vec3(.20,.10,.045)*exp(-max(0.,abs(x)-.38)*18.)*step(k.y,112.),sky*w,in1*mu); o=vec4(film(c),1.); return; }
  else if(m<9.5){ b=N.y<0.?vec3(.85,.80,.70):vec3(.035,.11,.09); gl=1.; if(N.y<0.) e=vec3(.9,.55,.25); }
  else { b=vec3(.75,.72,.62)*(.8+.3*n1.r); gl=.7; }
  o=vec4(film(air(lit(b,N,vP,ao,gl,0.)+e,vP)),1.); }`;
// sunlight through the hole in the wall, seen in the dusty air behind: a stack of thin slices along the way the light falls
const VX =
  GLSL +
  `uniform vec4 uHole; out vec2 vQ; out float vT; void main(){ vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.; float t=(float(gl_InstanceID)+.5)/34.; vT=t; vQ=q; vec3 p=vec3(uHole.xy+q*uHole.z*1.15,0.); p.z=-t*15.5; p.xy-=uSlope*p.z; gl_Position=uVP*vec4(p,1.); }`;
const FX =
  GLSL +
  LIGHT +
  `in vec2 vQ; in float vT; uniform vec4 uHole; out vec4 o; void main(){ float r=length(vQ)*1.15; if(r>1.) discard; vec3 p=vec3(uHole.xy+vQ*uHole.z*1.15,0.); float g=windows(p)*people(p); vec2 q=p.xy*.09+vec2(uTime*.02,vT*3.); float d=texture(uNz,q).r; o=vec4(vec3(1.,.72,.42)*g*smoothstep(1.,.86,r)*uHole.w*.046*(.45+1.1*d)*(1.-vT*.45)*smoothstep(1.,24.,length(p-uEye)),0.); }`;
// motes in the air, seen only where the sun is on them
const VM =
  GLSL +
  LIGHT +
  `uniform float uPx; out float vA; void main(){ float i=float(gl_VertexID); vec3 s=vec3(h1(i),h1(i+.31),h1(i+.67)); vec3 p=vec3(mix(-8.,uPg.x+8.,fract(s.x+uTime*.004*(s.y-.4))),mix(0.,uPg.y*uCh,fract(s.y-uTime*.006*(.3+s.z)+.02*sin(uTime*.3+i))),mix(1.,22.,s.z)); gl_Position=uVP*vec4(p,1.); float d=gl_Position.w; vA=windows(p)*uSunny*smoothstep(5.,12.,d)*(.35+.65*h1(i+.9)); gl_PointSize=clamp(uPx*(.05+.10*h1(i+.2))/d,1.,7.); if(vA<.02) gl_Position=vec4(9.,9.,9.,1.); }`;
const FM =
  GLSL +
  `in float vA; out vec4 o; void main(){ float r=length(gl_PointCoord-.5); o=vec4(vec3(1.,.82,.58)*vA*smoothstep(.5,.1,r)*.42,0.); }`;

export function board(cv, { keep }) {
  const gl = cv.getContext('webgl2', {
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: keep,
  });
  if (!gl) throw new Error('No WebGL2.');
  const prog = (v, f) => {
      const p = gl.createProgram();
      p.sh = [
        [gl.VERTEX_SHADER, v],
        [gl.FRAGMENT_SHADER, f],
      ].map(([t, s]) => {
        const o = gl.createShader(t);
        gl.shaderSource(o, s);
        gl.compileShader(o);
        gl.attachShader(p, o);
        return o;
      });
      gl.linkProgram(p);
      return p;
    },
    P = {
      card: prog(VS, FS),
      deep: prog(VD, FD),
      rear: prog(VR, FR),
      iron: prog(VI, FI),
      beam: prog(VX, FX),
      mote: prog(VM, FM),
    },
    bg = gl.getExtension('KHR_parallel_shader_compile');
  const ready = async () => {
    if (bg)
      while (Object.values(P).some((p) => !gl.getProgramParameter(p, bg.COMPLETION_STATUS_KHR)))
        await new Promise((r) => setTimeout(r, 20));
    for (const [k, p] of Object.entries(P)) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error(
          k + ' ' + p.sh.map((s) => gl.getShaderInfoLog(s)).join(' ') + gl.getProgramInfoLog(p),
        );
      p.u = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const n = gl.getActiveUniform(p, i).name.replace('[0]', '');
        p.u[n] = gl.getUniformLocation(p, n);
      }
    }
  };
  // a card: one thin box, its lower edge on the hinge. The face first and the back last, so a box can leave either out
  const V = [],
    quad = (n, a, b, c, d) => {
      for (const p of [a, b, c, a, c, d]) V.push(...p, ...n);
    },
    X = 0.5,
    Z = 0.5;
  quad([0, 0, 1], [-X, 0, Z], [X, 0, Z], [X, 1, Z], [-X, 1, Z]);
  quad([0, 1, 0], [-X, 1, Z], [X, 1, Z], [X, 1, -Z], [-X, 1, -Z]);
  quad([0, -1, 0], [-X, 0, -Z], [X, 0, -Z], [X, 0, Z], [-X, 0, Z]);
  quad([1, 0, 0], [X, 0, Z], [X, 0, -Z], [X, 1, -Z], [X, 1, Z]);
  quad([-1, 0, 0], [-X, 0, -Z], [-X, 0, Z], [-X, 1, Z], [-X, 1, -Z]);
  quad([0, 0, -1], [X, 0, -Z], [-X, 0, -Z], [-X, 1, -Z], [X, 1, -Z]);
  // the back of one: cards round an axle, two side plates, a motor, a lamp
  const RV = [],
    rq = (n, k, a, ...ps) => {
      const [p, q, r, s] = ps;
      for (const v of [p, q, r, p, r, s]) RV.push(...v, ...n, k, a);
    };
  for (let i = 0; i < 10; i++)
    rq([0, 0, 1], 0, (i / 10) * 6.2832, [-0.44, 0.1, 0], [0.44, 0.1, 0], [0.44, 0.55, 0], [-0.44, 0.55, 0]);
  for (const s of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832,
        b = ((i + 1) / 8) * 6.2832;
      for (const v of [
        [s * 0.455, 0, 0],
        [s * 0.455, Math.cos(a) * 0.46, Math.sin(a) * 0.46],
        [s * 0.455, Math.cos(b) * 0.46, Math.sin(b) * 0.46],
      ])
        RV.push(...v, s, 0, 0, 1, 0);
    }
  {
    const bx = (x0, y0, z0, x1, y1, z1, k) => {
      rq([0, 0, -1], k, 0, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
      rq([0, 1, 0], k, 0, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
      rq([1, 0, 0], k, 0, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
      rq([-1, 0, 0], k, 0, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    };
    bx(-0.44, -0.56, -1.9, -0.02, -0.3, -1.42, 2);
    bx(-0.5, -0.62, -1.98, 0.5, -0.55, -1.72, 2);
    rq(
      [0, 0, -1],
      3,
      0,
      [0.38, -0.53, -1.99],
      [0.27, -0.53, -1.99],
      [0.27, -0.42, -1.99],
      [0.38, -0.42, -1.99],
    );
    rq(
      [0, 0, -1],
      3,
      0,
      [0.18, -0.53, -1.99],
      [0.11, -0.53, -1.99],
      [0.11, -0.46, -1.99],
      [0.18, -0.46, -1.99],
    );
  }
  const vao = gl.createVertexArray(),
    rear = gl.createVertexArray(),
    iron = gl.createVertexArray(),
    empty = gl.createVertexArray(),
    vb = gl.createBuffer(),
    rb = gl.createBuffer(),
    ib = gl.createBuffer(),
    mb = gl.createBuffer(),
    F = gl.FLOAT,
    at0 = (l, n, s, o) => {
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, n, F, false, s, o);
    },
    each = () => {
      gl.bindBuffer(gl.ARRAY_BUFFER, ib);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribIPointer(2, 2, gl.UNSIGNED_INT, 20, 0);
      gl.vertexAttribDivisor(2, 1);
      at0(3, 3, 20, 8);
      gl.vertexAttribDivisor(3, 1);
    };
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
  at0(0, 3, 24, 0);
  at0(1, 3, 24, 12);
  each();
  gl.bindVertexArray(rear);
  gl.bindBuffer(gl.ARRAY_BUFFER, rb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(RV), gl.STATIC_DRAW);
  at0(0, 3, 32, 0);
  at0(1, 3, 32, 12);
  at0(4, 2, 32, 24);
  each();
  gl.bindVertexArray(iron);
  gl.bindBuffer(gl.ARRAY_BUFFER, mb);
  at0(0, 3, 44, 0);
  at0(1, 3, 44, 12);
  at0(2, 2, 44, 24);
  at0(3, 3, 44, 32);
  gl.bindVertexArray(null);
  const pal = new Float32Array(72);
  PAL.forEach((h, i) =>
    [1, 3, 5].forEach((k, j) => {
      pal[i * 3 + j] = (parseInt(h.slice(k, k + 2), 16) / 255) ** 2.2;
    }),
  );
  const tex = (unit, target = gl.TEXTURE_2D) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(target, t);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  };
  let at,
    tx,
    lines = 1,
    po,
    layers = 0,
    pw,
    ph,
    sh,
    ht,
    fb,
    cols,
    rows,
    W,
    H,
    mx,
    my,
    ch,
    N,
    sw,
    shh,
    inst,
    sun,
    heap = 0,
    ani = gl.getExtension('EXT_texture_filter_anisotropic');
  {
    const n = 256,
      d = new Uint8Array(n * n * 4),
      R = (() => {
        let s = 7;
        return () => (s = (s * 16807) % 2147483647) / 2147483647;
      })();
    for (let c = 0; c < 4; c++) {
      const f = new Float32Array(n * n);
      let a = 0.5;
      for (const m of c === 1 ? [8, 64, 128, 256] : [8, 16, 32, 64]) {
        const v = Array.from({ length: m * m }, R),
          s = n / m;
        for (let y = 0; y < n; y++)
          for (let x = 0; x < n; x++) {
            const X = x / s,
              Y = y / s,
              i = X | 0,
              j = Y | 0;
            let u = X - i,
              w = Y - j;
            u = u * u * (3 - 2 * u);
            w = w * w * (3 - 2 * w);
            const g = (p, q) => v[(p % m) + (q % m) * m];
            f[x + y * n] +=
              a *
              ((g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - w) +
                (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * w);
          }
        a *= 0.55;
      }
      for (let i = 0; i < f.length; i++)
        d[i * 4 + c] = Math.max(0, Math.min(255, ((f[i] - 0.5) * 1.5 + 0.5) * 255));
    }
    tex(1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
    gl.generateMipmap(gl.TEXTURE_2D);
  }
  const ink = (
    canvas,
    d = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height)
      .data,
    o = new Uint8Array(canvas.width * canvas.height),
  ) => {
    for (let k = 0; k < o.length; k++) o[k] = d[k * 4 + 3];
    return o;
  };
  return {
    ready,
    gl,
    pal,
    // w and h are the page; mw and mh are the plain modules that carry on past its edges
    shape(w, h, mw, mh, c, n, iw, ih) {
      W = w;
      H = h;
      mx = mw;
      my = mh;
      cols = w + 2 * mw;
      rows = h + 2 * mh;
      ch = c;
      N = cols * rows;
      inst = new ArrayBuffer(N * 20);
      this.I = new Uint32Array(inst);
      this.F = new Float32Array(inst);
      this.D = new Float32Array(N * 2);
      gl.bindBuffer(gl.ARRAY_BUFFER, ib);
      gl.bufferData(gl.ARRAY_BUFFER, N * 20, gl.DYNAMIC_DRAW);
      sun = [-mw - 1, -mh * ch - 1, cols + 7, rows * ch + 6];
      if (po) gl.deleteTexture(po);
      layers = n;
      pw = iw;
      ph = ih;
      po = tex(2, gl.TEXTURE_2D_ARRAY);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(pw, ph))) + 1, gl.R8, pw, ph, n);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (ht) gl.deleteTexture(ht);
      ht = tex(5);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RG32F, cols, rows);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      sw = cols > 60 ? 2048 : 1024;
      shh = Math.min(2048, Math.round((sw * sun[3]) / sun[2]));
      if (sh) gl.deleteTexture(sh);
      sh = gl.createTexture();
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, sh);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, sw, shh);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      fb = fb || gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sh, 0);
      gl.drawBuffers([gl.NONE]);
    },
    // a sheet of print the size of the page: each card shows the piece of it that lies where the card is
    sheet(i, o) {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, po);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texSubImage3D(
        gl.TEXTURE_2D_ARRAY,
        0,
        0,
        0,
        i,
        pw,
        ph,
        1,
        gl.RED,
        gl.UNSIGNED_BYTE,
        o instanceof Uint8Array ? o : ink(o),
      );
    },
    bound() {
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, po);
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    },
    letters(canvas) {
      if (at) gl.deleteTexture(at);
      at = tex(0);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.R8,
        canvas.width,
        canvas.height,
        0,
        gl.RED,
        gl.UNSIGNED_BYTE,
        ink(canvas),
      );
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 3);
      if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    },
    print(canvas, n) {
      lines = n;
      if (tx) gl.deleteTexture(tx);
      tx = tex(4);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.R8,
        canvas.width,
        canvas.height,
        0,
        gl.RED,
        gl.UNSIGNED_BYTE,
        ink(canvas),
      );
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, 2);
      if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    },
    build(a) {
      heap = a.length / 11;
      gl.bindBuffer(gl.ARRAY_BUFFER, mb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW);
    },
    draw({
      time,
      eye,
      vp,
      sunny,
      men,
      blast,
      age,
      flash,
      side,
      tint,
      lamps,
      hole,
      behind,
      still,
      shade = true,
      px = 1,
    }) {
      gl.bindBuffer(gl.ARRAY_BUFFER, ib);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst);
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, ht);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RG, gl.FLOAT, this.D);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      const slope = [0.52, -0.92];
      const set = (p) => {
        gl.useProgram(p);
        const u = p.u;
        gl.uniform4f(u.uPg, W, H, mx, my);
        gl.uniform2f(u.uGrid, cols, rows);
        gl.uniform1f(u.uCh, ch);
        if (u.uTime) gl.uniform1f(u.uTime, time);
        if (u.uSun) gl.uniform4f(u.uSun, ...sun);
        if (u.uSlope) gl.uniform2f(u.uSlope, ...slope);
        if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, vp);
        if (u.uAge) gl.uniform1f(u.uAge, age);
        if (u.uBlast) gl.uniform4f(u.uBlast, ...blast, 0);
        if (u.uEye) gl.uniform3f(u.uEye, ...eye);
        if (u.uSunny) gl.uniform1f(u.uSunny, sunny);
        if (u.uFlash) gl.uniform1f(u.uFlash, flash);
        if (u.uFl) gl.uniform2f(u.uFl, blast[0], blast[1]);
        if (u.uMan) gl.uniform4fv(u.uMan, men);
        if (u.uPal) gl.uniform3fv(u.uPal, pal);
        if (u.uSide) gl.uniform3f(u.uSide, ...side);
        if (u.uTint) gl.uniform3f(u.uTint, ...tint);
        if (u.uHands) {
          const d = new Date(),
            m = still ? 9.5 : d.getMinutes() + d.getSeconds() / 60,
            h = still ? 10 : d.getHours() % 12;
          gl.uniform2f(u.uHands, ((h + m / 60) / 12) * 6.28318, (m / 60) * 6.28318);
        }
        if (u.uLamp) gl.uniform4fv(u.uLamp, lamps);
        if (u.uHole) gl.uniform4f(u.uHole, ...hole);
        if (u.uPx) gl.uniform1f(u.uPx, px);
        if (u.uAt) gl.uniform1i(u.uAt, 0);
        if (u.uNz) gl.uniform1i(u.uNz, 1);
        if (u.uTx) {
          gl.uniform1i(u.uTx, 4);
          gl.uniform1f(u.uLines, lines);
        }
        if (u.uPo) gl.uniform1i(u.uPo, 2);
        if (u.uSh) gl.uniform1i(u.uSh, 3);
        if (u.uHt) gl.uniform1i(u.uHt, 5);
      };
      const T = gl.TRIANGLES,
        part = (p, k, a = 0, n = 36, c = N) => {
          gl.uniform1i(p.u.uPart, k);
          gl.drawArraysInstanced(T, a, n, c);
        },
        loose = age < 4;
      if (shade) {
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.viewport(0, 0, sw, shh);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.bindVertexArray(vao);
        set(P.deep);
        gl.disable(gl.CULL_FACE);
        part(P.deep, 0, 0, 6);
        part(P.deep, 2, 0, 36);
        part(P.deep, 4, 0, 30);
        if (loose) part(P.deep, 3, 0, 36, Math.min(N, 520));
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0.03, 0.026, 0.034, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, sh);
      const see = behind || hole[2] > 0 || loose;
      if (!behind) {
        gl.bindVertexArray(vao);
        set(P.card);
        gl.enable(gl.CULL_FACE);
        part(P.card, 2);
        part(P.card, 0, 0, 6);
        part(P.card, 1, 0, 6);
        part(P.card, 4, 0, 30);
        if (loose) {
          gl.disable(gl.CULL_FACE);
          part(P.card, 3, 0, 36, Math.min(N, 520));
        }
      } else {
        gl.bindVertexArray(vao);
        set(P.card);
        gl.disable(gl.CULL_FACE);
        part(P.card, 4, 0, 30);
        part(P.card, 2);
      }
      gl.disable(gl.CULL_FACE);
      if (see) {
        gl.bindVertexArray(rear);
        set(P.rear);
        gl.drawArraysInstanced(T, 0, RV.length / 8, N);
      }
      gl.bindVertexArray(iron);
      set(P.iron);
      gl.drawArrays(T, 0, heap);
      gl.bindVertexArray(empty);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      if (hole[2] > 0.1) {
        set(P.beam);
        gl.drawArraysInstanced(T, 0, 3, 34);
      }
      if (!behind) {
        set(P.mote);
        gl.drawArrays(gl.POINTS, 0, 420);
      }
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    },
  };
}
