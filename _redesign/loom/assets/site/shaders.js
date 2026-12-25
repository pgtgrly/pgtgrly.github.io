// How a crossing of two threads looks. One pass spins and lays the threads into a picture as wide as the screen, once for each row;
// the other hangs that picture, lights it, and draws the loom below it.
export const VERT =
  '#version 300 es\nin vec2 p;uniform vec4 uBox;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(mix(uBox.xy,uBox.zw,uv)*2.-1.,0.,1.);}';
const BASE = `#version 300 es
precision highp float;precision highp int;in vec2 uv;
uniform sampler2D tP;uniform vec4 uPal[48];uniform ivec2 uN;uniform float uPitch,uBurn,uT;uniform vec4 uHole[6];
#define PI 3.14159265
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.27+vn(p*4.1+3.7)*.15+vn(p*8.3)*.08;}
vec4 P(ivec2 c){return texelFetch(tP,clamp(c,ivec2(0),uN-1),0)*255.;}
vec4 pal(float i){return uPal[int(i+.5)];}
struct Y{vec3 c;vec3 n;float ao,kind,dir;};
// x is measured in threads
Y weave(vec2 x){
  Y o;x+=vec2(vn(vec2(x.x*.11,x.y*.045)),vn(vec2(x.x*.04+9.,x.y*.13)))*.7-.35;ivec2 c=ivec2(floor(x));vec2 f=fract(x)-.5;vec4 p=P(c);vec2 k=vec2(c);
  int sx=f.x>0.?1:-1,sy=f.y>0.?1:-1;vec4 py=P(c+ivec2(0,sy)),px=P(c+ivec2(sx,0));float u0=p.z>127.?1.:-1.,uy=py.z>127.?1.:-1.,ux=px.z>127.?1.:-1.;
  vec4 A=pal(p.x),B=pal(p.y);bool cut=false,burnt=false;float ch=0.;
  for(int i=0;i<6;i++){vec4 h=uHole[i];if(h.z==0.)continue;float r=.55+.9*h1(k.y*3.7+float(i)*9.);vec2 d=vec2((x.x-h.x)/(abs(h.z)*r),(x.y-h.y)/h.w);if(dot(d,d)<1.){if(h.z>0.){cut=true;}else{B=pal(4.);u0=mod(k.x+k.y,2.)<1.?1.:-1.;ux=uy=-u0;A=mix(A,pal(4.),.0);}}}
  if(p.w>0.&&uBurn>0.){float b=uBurn-(p.w-1.)/240.;if(b>0.){float r=h2(k);if(b>.004+r*.012){ch=.55+.45*r;if(abs(p.y-FUSE)<.5)burnt=true;}}}
  float sl=.86+.28*vn(vec2(k.x*5.1,x.y*.10)),sf=.86+.28*vn(vec2(x.x*.10,k.y*5.1));if(A.a<.3)sl=.72+.5*vn(vec2(k.x*5.1,x.y*.07));if(B.a<.3)sf=.72+.5*vn(vec2(x.x*.07,k.y*5.1));
  float ky=.5-.5*cos(PI*abs(f.y)),kx=.5-.5*cos(PI*abs(f.x)),zw=mix(u0,uy,ky),zf=-mix(u0,ux,kx),rw=(.47+(u0+uy>1.?.09:0.))*sl,rf=(.47+(u0+ux<-1.?.10:0.))*sf,dw=f.x/rw,df=f.y/rf,hw=abs(dw)<1.?zw*.36+sqrt(1.-dw*dw)*rw:-9.,hf=abs(df)<1.?zf*.36+sqrt(1.-df*df)*rf:-9.;
  if(cut)hf=-9.;if(burnt){hf=-9.;if(h2(k+3.)<.75)hw=-9.;}
  if(hw<-8.&&hf<-8.){o.c=vec3(.012,.009,.008);o.n=vec3(0,0,1);o.ao=.12;o.kind=0.;o.dir=1.;return o;}
  bool W=hw>hf;vec4 M=W?A:B;float d=W?dw:df,al=W?x.y:x.x,id=W?k.x:k.y+4e3,s=W?(uy-u0)*float(sy)*sin(PI*abs(f.y)):-(ux-u0)*float(sx)*sin(PI*abs(f.x)),q=sqrt(max(0.,1.-d*d));
  float tw=M.a>.8?3.1:M.a>.3?1.3:2.1,ph=al*tw+asin(clamp(d,-1.,1.))*(M.a>.8?.42:.62)+h1(id)*9.,st=sin(ph*6.283),fine=vn(vec2(al*3.,d*7.+id*13.));
  vec3 n=normalize(vec3(d*.95+.0*st,-s*.62,q+.22));if(M.a<.3)n.x+=(fine-.5)*.45;n.x+=st*(M.a>.8?.20:M.a>.3?.08:.16);n.y+=st*(M.a>.8?.24:.05);n=normalize(n);
  vec3 col=M.rgb*(.80+.32*h1(id*1.7+.3))*(.86+.28*vn(vec2(al*.05,id*3.)));col*=1.+(M.a>.8?.30:.14)*st;if(M.a<.3)col*=.82+.36*fine;if(M.a>.8)col*=.55+.75*step(.18,h2(vec2(floor(ph),id)));
  float z=W?hw:hf;o.ao=mix(.30,1.,smoothstep(-.25,.72,z))*(1.-.45*d*d*d*d);col=mix(col,vec3(.010,.007,.005),ch*.93);
  // loose fibres
  if(M.a<.3){vec2 g=x*.16;vec2 gi=floor(g);for(int i=0;i<2;i++){vec2 e=gi+vec2(i&1,0.)*sign(fract(g.x)-.5);vec3 r=vec3(h2(e),h2(e+5.),h2(e+11.));if(r.z<.5)continue;vec2 v=g-e-.2-.6*r.xy;float R=.25+.5*r.x,a=abs(length(v-vec2(cos(r.y*6.3),sin(r.y*6.3))*R)-R);float m=smoothstep(.022,.006,a)*smoothstep(.42,.25,length(v));col=mix(col,M.rgb*.6+.34,m*.5);o.ao=mix(o.ao,1.,m*.6);}}
  o.c=col;o.n=W?n:vec3(n.y,n.x,n.z);o.kind=mix(M.a,0.,ch);o.dir=W?1.:0.;return o;}
`;
// threads -> two pictures: colour and shade; which way the surface faces, how it shines, which way the thread runs
export const spin = (fuse) =>
  BASE.replace('FUSE', fuse.toFixed(1)) +
  `uniform vec4 uArea;uniform vec4 uLab[14];uniform vec4 uTint[14];uniform float uFine;layout(location=0)out vec4 a;layout(location=1)out vec4 b;
float sd(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
Y label(vec2 p,int i,vec2 s,inout float hit){vec4 L=uLab[i],T=uTint[i];Y o;vec2 q=(p-L.xy),m=q-L.zw*.5;float e=sd(m,L.zw*.5,T.a>1.5?9.:3.);hit=1.;
if(T.a>1.5){float n=fb(p*.05)+.5*vn(p*.9);o.c=T.rgb*(.82+.3*n)*(1.-.25*smoothstep(.62,.7,vn(p*vec2(.7,.09)+3.)));o.n=normalize(vec3((vn(p*.8)-.5)*.35,(vn(p*.8+9.)-.5)*.35,1.));o.ao=1.;o.kind=0.;o.dir=1.;float h=length(q-vec2(L.z*.5,20.));if(h<6.){o.c=vec3(.01);o.ao=.1;}else if(h<11.){o.c=vec3(.62,.38,.13);o.kind=1.;o.n=normalize(vec3((q-vec2(L.z*.5,20.))/11.,.7));}if(e>-1.5)o.c*=1.25;return o;}
vec2 t=q*vec2(.62,1.05);vec2 f=fract(t)-.5;float w=mod(floor(t.x)*3.+floor(t.y),7.)<1.?1.:0.,d=w>.5?f.x*2.:f.y*2.;o.c=T.rgb*(.90+.12*h1(floor(t.y)*1.3))*(.93+.1*h2(floor(t)));o.n=normalize(vec3(w>.5?d*.5:0.,w>.5?0.:d*.42,1.));o.ao=1.-.18*d*d-.12*w;o.kind=T.a>.8?.5:.25;o.dir=w>.5?1.:0.;
float r=-e;if(r<11.){o.n.xy+=normalize(m/L.zw)*.0;float k=smoothstep(11.,9.6,r);o.ao*=1.-.35*k*smoothstep(8.4,9.8,r);}if(r<4.){vec2 g=abs(m)-L.zw*.5;vec2 dir=g.x>g.y?vec2(sign(m.x),0):vec2(0,sign(m.y));o.n=normalize(o.n+vec3(dir*(1.-r/4.)*.9,0.));}
if(abs(r-7.)<1.5){float al=abs(m.x)/L.z>abs(m.y)/L.w?p.y:p.x;float g=fract(al/9.);if(g<.62){float c=(r-7.)/1.5;o.c=T.a>.5?vec3(.78,.5,.16):vec3(.42,.03,.05);if(T.r+T.g>1.7&&T.a<.5)o.c=vec3(.42,.03,.05);o.n=normalize(vec3(c*.7,c*.7,.6));o.ao=1.;o.kind=.5;}else o.ao*=.72;}return o;}
void main(){vec2 p=mix(uArea.xy,uArea.zw,uv);vec4 A=vec4(0.),B=vec4(0.);vec2 px=vec2(dFdx(p.x),dFdy(p.y));for(int i=0;i<4;i++){vec2 s=p+(vec2(float(i&1),float(i>>1))-.5+vec2(float(i>>1)-.5,.5-float(i&1))*.5)*.5*px;Y y;float hit=0.,sh=1.;for(int k=0;k<14;k++){if(uLab[k].z<=0.)continue;vec4 L=uLab[k];float e=sd(s-L.xy-L.zw*.5,L.zw*.5,uTint[k].a>1.5?9.:3.);if(e<0.){y=label(s,k,px,hit);}else if(e<26.){float f=sd(s-vec2(4.,6.)-L.xy-L.zw*.5,L.zw*.5,3.);sh=min(sh,mix(.42,1.,smoothstep(-3.,13.,f)));if(e<1.4)sh*=.55;}}
if(hit<.5){y=weave(s/uPitch);y.ao*=sh;}A+=vec4(sqrt(y.c),y.ao);B+=vec4(y.n.xy*.5+.5,y.kind,y.dir);}a=A*.25;b=B*.25;}`;

export const hang = (fuse) =>
  BASE.replace('FUSE', fuse.toFixed(1)) +
  `out vec4 o;uniform sampler2D tA,tB,tW;uniform vec2 uR;uniform float uDpr,uRing,uY,uFell,uEnd,uCut,uBeam,uSide,uReed,uShed,uScale,uBand,uLoom,uFlash,uBase,uWind;uniform vec4 uShut;uniform vec3 uShutC,uBg;uniform vec4 uGlass;uniform vec4 uPull;uniform vec4 uPull2;uniform vec2 uTip;uniform vec4 uEmber;
const vec3 L=vec3(-.633,-.510,.582);
vec3 env(vec3 r){float a=max(dot(r,L),0.),b=max(dot(r,vec3(.72,-.25,.65)),0.);return vec3(2.6,2.05,1.45)*(pow(a,9.)+.35*pow(a,40.))*1.5+vec3(.55,.7,.95)*pow(b,7.)*.8+mix(vec3(.05,.025,.012),vec3(.34,.27,.20),clamp(.5-r.y*.6,0.,1.));}
// late sun through a barred window
float sun(vec2 p){vec2 q=(p-uR*vec2(.40,.30))/max(uR.y,uR.x*.55);q.x+=q.y*.42+.012*sin(uT*.07);float w=smoothstep(.86,.46,abs(q.x))*smoothstep(.72,.30,abs(q.y-.02));vec2 b=abs(fract(vec2(q.x*2.1+.27,q.y*1.55+.36))-.5);float m=smoothstep(.030,.085,b.x)*smoothstep(.022,.080,b.y);return mix(.30,1.,w*mix(.52,1.,m))*(.93+.07*fb(p*.006+uT*.02));}
vec3 light(vec3 c,vec3 n,float kind,float dir,float ao,vec2 tilt,vec2 p,float sh){sh*=sun(p);vec3 N=normalize(vec3(n.xy+tilt,max(n.z,.2)));vec3 V=normalize(vec3((uR*vec2(.5,.42)-p)/uR.y*.42,1.));float dl=dot(N,L),k=max((dl+.18)/1.18,0.)*sh;vec3 T=mix(vec3(1,0,0),vec3(0,1,0),step(.5,dir)),M=normalize(vec3(tilt*1.5,1.));vec3 To=normalize(T-M*dot(M,T));T=normalize(T-N*dot(N,T));vec3 H=normalize(L+V);float th=dot(T,H),s=sqrt(max(0.,1.-th*th)),lit=smoothstep(-.1,.35,dl)*sh,to=dot(To,H);
vec3 key=vec3(2.35,1.90,1.36),sky=vec3(.17,.19,.25);vec3 r=c*(key*k*mix(.35,1.,ao)+sky*ao*(1.15-.35*N.y));float silk=smoothstep(.2,.45,kind)*(1.-smoothstep(.6,.9,kind)),gold=smoothstep(.6,.95,kind),wide=exp(-to*to*26.);
r=mix(r,r*.62+lit*ao*(c*(.25+wide*4.6)*vec3(1.15,1.,.82)+mix(c,vec3(1.),.14)*pow(s,60.)*wide*.55),silk);r+=lit*ao*(1.-silk)*(1.-gold)*c*pow(s,6.)*.10;r+=(1.-silk)*(1.-gold)*pow(1.-max(dot(N,V),0.),2.)*c*.35;
if(gold>0.){vec3 R=reflect(-V,N);vec3 g=c*(env(R)*mix(.16,1.,sh)*(.55+1.45*wide)+pow(s,34.)*vec3(2.2,1.7,1.2)*lit*(.35+wide*1.2))+vec3(1.,.80,.50)*pow(s,120.)*lit*(.05+.26*wide)*mix(.22,1.,ao);r=mix(r,g,gold);}return r;}
vec3 wood(vec2 p,vec3 a,vec3 b){float g=fb(vec2(p.x*.012,p.y*.16)),r=vn(vec2(p.x*.05,p.y*1.7));vec3 c=mix(a,b,smoothstep(.2,.8,g))*(.80+.36*r);return c*(1.-.35*smoothstep(.72,.8,vn(vec2(p.x*.02,p.y*.9+4.))));}
vec3 bar(vec2 p,float y,float h,vec3 a,vec3 b){float t=(p.y-y)/h*2.-1.;vec3 n=normalize(vec3(0.,sign(t)*pow(abs(t),5.)*1.3,1.));float k=max(dot(n,L),0.);vec3 c=wood(p,a,b);float w=sun(vec2(p.x,mod(p.y,900.)));return c*(vec3(2.3,1.85,1.35)*k*w+vec3(.16,.17,.21))+vec3(1.,.8,.6)*pow(max(dot(reflect(vec3(0,0,-1),n),L),0.),14.)*.35*w;}
// folds: small ones from the air and your hand, and deep ones once the cloth is off the loom
vec3 fold(vec2 c){vec4 w=texture(tW,vec2(c.x/uR.x,(c.y-uY)/uR.y));float t=uT*.5;float wp=1.7*sin(c.y*.0031+c.x*.0012)+.9*sin(c.x*.0043-t*.3);vec2 g=vec2(cos(c.x*.0074+c.y*.0026+wp+t*.5)*.15+cos(c.x*.017-c.y*.007+wp*1.6-t*.4)*.06,cos(c.y*.0082-c.x*.0018+wp+t*.35)*.12+cos(c.y*.019+c.x*.004-wp*1.3)*.045)*(1.+uWind);float h=sin(c.x*.0058+c.y*.0021+t*.7);
float D=uCut*smoothstep(uEnd-uR.y*.62,uEnd+20.,c.y),q=c.x/uR.x*mix(26.,54.,smoothstep(500.,1500.,uR.x))+sin(c.y*.004+t*.6)*.8+.5*sin(t+c.x*.004);g+=vec2(cos(q)*.95+cos(q*2.1+1.)*.25,.05*sin(q))*D;h+=sin(q)*D*2.2;return vec3(g+w.yz,h+w.x);}
void pucker(vec2 c,vec4 u,inout vec2 d,inout vec2 g,inout float line){if(u.z<=0.)return;vec2 q=c-u.xy;float a=u.z,y=q.y+1.5*sin(q.x*.05),e=exp(-abs(q.x)/(190.+90.*a)),w=exp(-y*y/(70.+190.*a)),R=length(q);d.x+=q.x*e*w*.30*a;g+=vec2(cos(q.x*.21+sin(q.y*.13)*1.3)*.62*w*e*a,-sign(y)*exp(-abs(y)/16.)*e*a*.42);line=max(line,smoothstep(1.6,.5,abs(y))*e*a);vec2 v=q/max(R,1.);g+=v*exp(-R*R/(500.*a+60.))*a*.55;
float x2=q.x+1.5*sin(q.y*.05),e2=exp(-abs(q.y)/(120.+60.*a)),w2=exp(-x2*x2/(90.+200.*a));d.y+=q.y*e2*w2*.16*a;g+=vec2(0.,cos(q.y*.23)*.3*w2*e2*a);}
vec4 cloth(vec2 c,vec2 p,out float cover){vec3 f=fold(c);vec2 d=vec2(0.),g=vec2(0.);float ln=0.;pucker(c,uPull,d,g,ln);pucker(c,uPull2,d,g,ln);float D=uCut*smoothstep(uEnd-uR.y*.62,uEnd+20.,c.y);vec2 q=c+d+f.xy*vec2(5.+9.*D,4.);cover=1.;float l=uSide+(vn(vec2(c.y*.09,2.))-.5)*1.6+f.z*D*4.,r=uR.x-uSide+(vn(vec2(c.y*.09,7.))-.5)*1.6-f.z*D*4.;if(c.x<l||c.x>r)cover=0.;vec2 t=vec2(q.x/uR.x,q.y*uDpr/uRing);vec4 a=texture(tA,t),b=texture(tB,t);vec3 n=vec3(b.xy*2.-1.,0.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));float sh=clamp(1.-.30*D*(1.-smoothstep(-1.6,1.2,f.z)),0.,1.);float ed=min(c.x-l,r-c.x);a.a*=mix(.55,1.,smoothstep(0.,7.,ed));vec3 k=light(a.rgb*a.rgb,n,b.z,b.w,a.a,-(f.xy+g),p,sh);k+=ln*vec3(.7,.55,.35)*.35;return vec4(k,1.);}
vec3 floorC(vec2 p){float v=smoothstep(1.2,.1,length((p-uR*vec2(.42,.35))/uR));return mix(vec3(.010,.008,.008),vec3(.050,.034,.024),v)*(.8+.4*fb(p*.01));}
void main(){vec2 p=vec2(gl_FragCoord.x,uR.y*uDpr-gl_FragCoord.y)/uDpr,c=p+vec2(0.,uY);vec3 k=uBand>.5?uBg:floorC(p);float cover=0.,F=uFell;
  float hem=uEnd+uCut*fold(vec2(c.x,uEnd)).z*5.;bool under=c.y>F;
  if(uBand>.5){}else{float e=min(c.x-uSide,uR.x-uSide-c.x);if(c.y<min(F,hem)&&e<0.)k*=mix(.35,1.,smoothstep(0.,16.,-e));}
  if(c.y<min(F,hem)){k=mix(k,cloth(c,p,cover).rgb,1.);if(cover<.5){k=uBand>.5?uBg:floorC(p)*mix(.4,1.,smoothstep(0.,18.,max(uSide-c.x,c.x-uR.x+uSide)));}}
  float x=c.x/uPitch;bool in1=c.x>uSide&&c.x<uR.x-uSide;
  // the warp that is still to be woven
  if(under&&uCut<.5&&in1){float yy=c.y-F,j=clamp(c.y/uPitch,0.,float(uN.y-1));vec3 sum=vec3(0.);x+=(vn(vec2(x*.11,F/uPitch*.045))*.7-.35)*smoothstep(10.,0.,yy);
    for(int e=0;e<3;e++){float X=x+(float(e)-1.)/(3.*uPitch*uDpr),i=floor(X),s=mod(i,2.)<1.?1.:-1.,open=uShed*smoothstep(0.,70.,yy),f=fract(X)-.5,r=.33+.05*s*open,d=f/r;if(abs(d)<1.){vec4 M=pal(texelFetch(tP,ivec2(clamp(i,0.,float(uN.x-1)),int(j)),0).x*255.);vec3 n=normalize(vec3(d,s*open*.3,sqrt(1.-d*d)+.2));sum+=light(M.rgb*(.75+.6*h1(i*1.7+.3)),n,M.a,1.,1.,vec2(0.,-.42),p,.75+.25*s*open)*mix(.95,.62,smoothstep(0.,260.,yy));}else sum+=vec3(.004,.003,.003);}
    k=sum/3.*mix(.55,1.,smoothstep(0.,9.,yy));}
  if(uCut>.5&&c.y>hem-3.&&in1&&c.y<hem+130.){ // the fringe, knotted by hand
    float w=uPitch*7.,l=54.+26.*h1(floor(c.x/w)*3.1),y=c.y-hem,sw=(sin(uT*1.1+c.x*.02)*4.+fold(vec2(c.x,uEnd)).x*16.)*smoothstep(6.,90.,y),q=(c.x-sw)/w,i=floor(q),f=fract(q)-.5;l=54.+26.*h1(i*3.1);l*=mix(.7,1.,smoothstep(500.,900.,uR.x));vec4 M=pal(texelFetch(tP,ivec2(clamp(int((i+.5)*7.),0,uN.x-1),uN.y-2),0).x*255.);float kn=length(vec2(f*w,(y-15.)*.9))/5.6;float wd=y<15.?mix(.46,.13,smoothstep(0.,14.,y)):mix(.12,.40,smoothstep(16.,l,y)),z=f/wd;float st=fract((f/wd+1.)*3.5*(1.+.3*wd))-.5;
    if(kn<1.){vec2 v=vec2(f*w,(y-15.)*.9)/5.6;k=light(M.rgb*(.7+.4*sin(v.x*7.+v.y*4.)),vec3(v,sqrt(1.-kn*kn)),M.a,0.,1.,vec2(0.),p,1.);}else if(abs(z)<1.&&y<l+h1(floor(z*3.5)+i)*9.){float a=smoothstep(.5,.30,abs(st));k=mix(k*.45,light(M.rgb*(.75+.4*h1(floor((z+1.)*3.5)+i*9.)),normalize(vec3(st*1.6+z*.5,0.,.8)),M.a,1.,.85,vec2(0.),p,1.),a);}else if(uBand<.5)k*=.6+.4*smoothstep(0.,60.,y);}
  // a thread pulled out into a loop
  {vec4 u=uPull;if(u.z>.02){vec2 a=u.xy-vec2(9.+5.*u.z,0.),b=u.xy+vec2(9.+5.*u.z,0.),m=uTip;float D=9e9,S=9e9;vec2 l=a,s0=a+vec2(5.,8.)*u.z;for(int j=1;j<=14;j++){float t=float(j)/14.;vec2 q=mix(mix(a,m*2.-(a+b)*.5,t),mix(m*2.-(a+b)*.5,b,t),t),v=c-l,e=q-l;D=min(D,length(v-e*clamp(dot(v,e)/dot(e,e),0.,1.)));vec2 z=vec2(6.,10.)*sin(t*PI)*u.z*1.6;v=c-l-z;S=min(S,length(v-e*clamp(dot(v,e)/dot(e,e),0.,1.)));l=q;}k*=mix(.55,1.,smoothstep(.5,5.,S));if(D<1.7){vec4 M=pal(P(ivec2(u.xy/uPitch)).y);float z=D/1.7;k=mix(k,light(M.rgb*1.15,vec3(z*.7,z*.3,sqrt(1.-z*z)),M.a,0.,1.,vec2(0.),p,1.),smoothstep(1.7,1.,D));}}}
  // embers on the fuse
  if(uEmber.z>0.){float d=length(c-uEmber.xy);k+=(vec3(14.,5.,1.)*exp(-d*d/16.)+vec3(3.2,.9,.14)*exp(-d/22.))*uEmber.z*(.8+.3*sin(uT*41.));}
  if(uFlash>0.){float d=length(c-uEmber.xy);k+=vec3(5.,2.4,.9)*uFlash*exp(-d/170.);}
  // the loom
  if(uLoom>0.&&uBand<.5){float S=uScale,ry=uReed,h=44.*S;
    vec2 q=vec2(p.x-uShut.x,c.y-uShut.y);vec2 z=q/vec2(104.*S,15.*S);float ww=pow(max(0.,1.-pow(abs(z.x),2.7)),.85);
    // the weft, from the edge of the cloth to the shuttle
    float X=uShut.z>0.?uSide:uR.x-uSide,t=clamp((p.x-X)/(uShut.x-X+1e-3),0.,1.);if(uShut.w>0.&&(p.x-X)*(uShut.x-p.x)>0.){float yy=mix(F+2.,uShut.y,pow(t,1.5))-sin(t*PI)*3.,d=abs(c.y-yy);k*=mix(.5,1.,smoothstep(1.,5.,abs(c.y-yy-5.)));if(d<1.5)k=mix(k,light(uShutC,vec3(0.,(c.y-yy)/1.6,.7),.5,0.,1.,vec2(0.),p,1.),smoothstep(1.5,.8,d));}
    vec2 zs=(q-vec2(9.,13.)*S)/vec2(106.*S,16.*S);float wsh=pow(max(0.,1.-pow(abs(zs.x),2.7)),.85);k*=mix(1.,.38,smoothstep(1.25,.7,abs(zs.y)/max(wsh,.02))*step(abs(zs.x),1.));
    if(abs(z.x)<1.&&abs(z.y)<ww){float e=z.y/ww;vec3 n=normalize(vec3(sign(z.x)*pow(abs(z.x),6.)*1.1,e*.95,sqrt(1.-e*e)+.12));vec3 a=wood(q*vec2(1.6,1.3)+40.,vec3(.20,.075,.026),vec3(.52,.25,.10));float kd=0.;if(abs(z.x)>.88){a=vec3(.75,.74,.72);kd=1.;}vec2 v=abs(vec2(z.x-.02,z.y))-vec2(.54,.50);float cav=length(max(v,0.)*vec2(7.,1.))+min(max(v.x*7.,v.y),0.);k=light(a,n,kd,0.,1.,vec2(0.),p,1.)+(kd<.5?vec3(.9,.8,.65)*pow(max(dot(reflect(vec3(0,0,-1),n),L),0.),30.)*.8:vec3(0.));if(cav<.05){k*=.28;float r=mix(.36,.16,smoothstep(-.5,.5,z.x)),y=z.y/r;if(abs(y)<1.&&abs(z.x)<.5){float sp=sin((q.x*1.5+y*3.)/S);k=light(uShutC*(.75+.25*sp),normalize(vec3(sp*.4,y,sqrt(1.-y*y)+.1)),.5,0.,.95,vec2(0.),p,1.);}else if(abs(z.y)<.07)k=vec3(.55,.5,.42)*(1.-abs(z.y)*9.);}}
    // the reed: a comb of steel in a wooden frame
    float y=c.y-ry;if(y>-14.*S&&y<h+30.*S){if(y>0.&&y<h){float dt=fract(p.x/(uPitch*2.))-.5,aa=1.4/(uPitch*2.)/uDpr,m=smoothstep(.13+aa,.13-aa,abs(dt));k=mix(k*.66,vec3(.62,.6,.57)*(.5+.9*smoothstep(.12,-.12,dt))*(.6+.5*smoothstep(h,0.,y))*(.85+.3*vn(vec2(p.x*.01,3.))),m);}else k=bar(vec2(p.x,y+300.),y<0.?300.-14.*S:300.+h,y<0.?14.*S:30.*S,vec3(.24,.10,.04),vec3(.58,.31,.14));}else if(y>=h+30.*S&&y<h+44.*S)k*=mix(.4,1.,(y-h-30.*S)/14./S);else if(y<-14.*S&&y>-22.*S)k*=mix(1.,.6,(y+22.*S)/8./S);
    if(p.y>uBase)k=bar(vec2(p.x+90.,p.y+900.),uBase+900.,uR.y-uBase+40.,vec3(.115,.045,.02),vec3(.32,.145,.062));else if(p.y>uBase-16.)k*=mix(1.,.45,(p.y-uBase+16.)/16.);
  }
  if(uBeam>0.&&c.y<uBeam+16.){if(c.y<uBeam)k=bar(vec2(p.x+400.,c.y),-10.,uBeam+10.,vec3(.115,.045,.02),vec3(.36,.165,.07));else k*=mix(.35,1.,(c.y-uBeam)/16.);}
  // a pick glass, for counting threads
  if(uGlass.z>0.){float s=uGlass.z;vec2 q=p-uGlass.xy,a=abs(q);float m=max(a.x,a.y);vec2 sq=abs(q-vec2(10.,18.));float sh=smoothstep(s+26.,s*.9,max(sq.x,sq.y));if(m>s)k*=1.-.62*sh*sh;
    if(m<s){float in0=s-15.;if(m<in0){vec3 sum=vec3(0.);for(int i=0;i<4;i++){vec2 v=q+(vec2(float(i&1),float(i>>1))-.5)*.5/uDpr;float bulge=1.+.10*dot(v,v)/(in0*in0);vec2 z=(uGlass.xy+vec2(0.,uY)+v*bulge/uGlass.w);Y w=weave(z/uPitch);vec3 f=fold(z);sum+=light(w.c,w.n,w.kind,w.dir,w.ao,-f.xy,p,1.);}k=sum*.25;k*=1.-.35*smoothstep(in0-26.,in0,m);k+=vec3(.9,.95,1.)*.05*smoothstep(.0,1.,(-q.x-q.y)/s)+vec3(.8,.9,1.)*.10*smoothstep(3.,0.,abs(q.x+q.y+s*.75)-9.);}
      else{vec2 d=a.x>a.y?vec2(sign(q.x),0.):vec2(0.,sign(q.y));float r=(m-in0)/15.,b=r<.12?-1.:r>.86?1.:0.;vec3 n=normalize(vec3(d*b*.8+vec2(vn(q*vec2(.4,3.))-.5,vn(q*vec2(3.,.4))-.5)*.12,1.));vec3 br=vec3(.78,.50,.17);k=br*(env(reflect(vec3(0,0,-1),n))*.9+max(dot(n,L),0.)*.55);float al=a.x>a.y?q.y:q.x,tk=abs(fract(al/(uGlass.w*uPitch)+.5)-.5)*uGlass.w*uPitch;float big=mod(floor(al/(uGlass.w*uPitch)+.5),5.);if(r>.14&&r<(big<.5?.74:.46)&&tk<.9)k*=.18;}}}
  bool bare=uBand>.5&&distance(k,uBg)<1e-5;if(!bare)k*=mix(1.,smoothstep(1.25,.25,length((p/uR-vec2(.46,.44))*vec2(1.,.92))),uBand>.5?.35:.72);k*=1.10;k=clamp((k*(2.51*k+.03))/(k*(2.43*k+.59)+.14),0.,1.);k=pow(k,vec3(1./2.2));if(!bare)k+=(h2(gl_FragCoord.xy+fract(uT)*91.)-.5)*.022;o=vec4(k,1.);}`;
// loose things in the air: lint, sparks, snipped threads
export const BITS_V = `#version 300 es
in vec2 p;in vec4 a;in vec4 b;uniform vec2 uR;out vec2 q;out vec3 c;out float k;void main(){q=p;c=b.rgb;k=b.a;float s=sin(a.z),d=cos(a.z);vec2 w=vec2(abs(a.w),max(1.1,b.a>1.5?1.2:.9));vec2 v=p*w;v=vec2(v.x*d-v.y*s,v.x*s+v.y*d)+a.xy;gl_Position=vec4(v.x/uR.x*2.-1.,1.-v.y/uR.y*2.,0.,1.);}`;
export const BITS_F = `#version 300 es
precision highp float;in vec2 q;in vec3 c;in float k;out vec4 o;void main(){float e=smoothstep(1.,.2,abs(q.y))*smoothstep(1.,.7,abs(q.x));o=vec4(c,1.)*e*min(k,1.);if(k>1.5)o.a=0.;}`;
