// Light and paint. Light is traced properly in two dimensions: every flame, every drop of lava lights the grains round it, water and
// ice stain what passes through them, and solid things throw soft shadows (radiance cascades, five of them, each looking four times
// further than the last with a quarter of the probes). Then every pixel is painted from the grains round it.
import { HEAD } from './rules.js';
export const DYE = [
  [0.055, 0.02, 0.012],
  [0.012, 0.075, 0.085],
  [0.07, 0.05, 0.01],
  [0.01, 0.035, 0.09],
  [0.075, 0.012, 0.035],
  [0.02, 0.06, 0.02],
  [0.03, 0.015, 0.075],
];
const vec = (a) => 'vec3(' + a.map((v) => v.toFixed(4)).join(',') + ')';

export const LAMP =
  HEAD +
  `
uniform usampler2D uS, uH; uniform vec2 uO, uWH; uniform vec4 uLamp[12]; uniform vec3 uLampC[12]; uniform int uNl; uniform vec4 uAir[8]; uniform vec4 uTile[6]; uniform int uNt;
layout(location=0) out vec4 oE; layout(location=1) out vec4 oX;
const vec3 DYE[7]=vec3[7](${DYE.map(vec).join(',')});
void main(){ ivec2 b=ivec2(gl_FragCoord.xy)*3+ivec2(uO); vec3 E=vec3(0), X=vec3(0); float steam=0., firm=0.;
  for(int j=0;j<3;j++) for(int i=0;i<3;i++){ ivec2 p=b+ivec2(i,j); if(p.x<0||p.y<0||p.x>=int(uWH.x)||p.y>=int(uWH.y)){ X+=.4; firm+=1.; continue; }
    uvec4 s=texelFetch(uS,p,0); uint id=s.r; vec3 x=vec3(0), e=vec3(0);
    if(id<=SMOKE){ uint ch=texelFetch(uH,p,0).b&15u; vec4 a=uAir[ch]; x=vec3(a.w); e=a.rgb*a.w; if(id==FIRE){ float l=min(1.,float(s.b)/40.); x+=.10; e+=.10*vec3(17.,6.2,1.5)*(.35+l); } else if(id==STEAM){ x+=.05; steam+=1.; } else if(id==SMOKE){ x+=.10; steam+=.35; } }
    else if(id==WATER){ x=DYE[min(int(s.a>>1u),6)]; } else if(id==LAVA){ x=vec3(.45); e=.45*vec3(4.3,1.18,.16)*(.55+.9*fract(float(s.g)*.0039*7.)); }
    else if(id==OIL){ x=vec3(.05,.08,.16); if(s.b>0u) e=vec3(1.2,.42,.09); } else if(id==ACID){ x=vec3(.08,.01,.10); e=.03*vec3(.7,2.2,.2); } else if(id==MELT){ x=vec3(.05,.14,.16); }
    else if(id==ICE){ x=vec3(.026,.012,.008); } else if(id==GLASS){ x=vec3(.012,.010,.010); } else if(id==WAX){ x=vec3(.05,.13,.15); } else if(id==SNOW||id==DRIFT){ x=vec3(.07,.055,.045); }
    else if(id==PLANT||id==PETAL){ x=vec3(.14,.09,.15); } else if(id==PACK){ x=vec3(.050,.060,.075); } else x=id==ROCK?vec3(.26):id==BONE?vec3(.14):vec3(.22);
    if(id==WOOD||id==PLANT||id==PETAL){ if(s.b>0u) e=vec3(1.5,.46,.08); }
    if(id>=ASH) firm+=1.; E+=e; X+=x; }
  vec2 c=vec2(b)+1.5; for(int i=0;i<uNl;i++){ vec4 l=uLamp[i]; float d=length((c-l.xy)*vec2(1.,l.w)); if(d<l.z) E+=9.*uLampC[i]*smoothstep(1.,.6,d/l.z)*(firm>4.?0.:1.); }
  for(int i=0;i<uNt;i++){ vec4 k=uTile[i]; if(k.z>0.&&c.x>k.x&&c.y>k.y&&c.x<k.x+k.z&&c.y<k.y+k.w){ X=vec3(1.6); firm=9.; } }
  oE=vec4(E/9.,steam/9.); oX=vec4(X/9.,firm/9.); }`;

export const RAYS =
  HEAD +
  `
uniform sampler2D uE, uX, uUp; uniform vec2 uL; uniform int uI, uTop; out vec4 o;
void main(){ ivec2 px=ivec2(gl_FragCoord.xy); int sq=2<<uI; ivec2 ts=ivec2(uL)>>uI, tile=px/ts, pr=px-tile*ts; int k=tile.x+tile.y*sq; float D=float(sq*sq), a=(float(k)+.5)/D*6.2831853, q=float(1<<(2*uI));
  vec2 dir=vec2(cos(a),sin(a)), at=(vec2(pr)+.5)*float(1<<uI); float t0=1.6*(q-1.)/3., len=1.6*q; int n=uI==0?3:uI==1?5:uI==2?7:8; float ds=len/float(n), lod=max(0.,log2(ds)-.2); vec3 T=vec3(1), R=vec3(0);
  for(int i=0;i<n;i++){ vec2 s=(at+dir*(t0+ds*(float(i)+.5)))/uL; if(s.x<0.||s.y<0.||s.x>1.||s.y>1.){ T=vec3(0); break; } vec3 x=textureLod(uX,s,lod).rgb, e=textureLod(uE,s,lod).rgb, w=exp(-x*ds*3.); R+=T*e*(1.-w)/max(x,1e-4); T*=w; }
  if(uI<uTop){ int s2=sq*2; vec2 t2=vec2(ts>>1), c=clamp((vec2(pr)+.5)*.5,vec2(.5),t2-.5); vec3 U=vec3(0); for(int j=0;j<4;j++){ int k2=k*4+j; U+=texture(uUp,(vec2(k2%s2,k2/s2)*t2+c)/(2.*uL)).rgb; } R+=T*U*.25; }
  o=vec4(R,1.); }`;

export const PAINT =
  HEAD +
  `
uniform usampler2D uS, uH; uniform sampler2D uE, uX, uC, uN, uGl; uniform vec2 uO, uL, uView, uRes, uWH; uniform float uPx, uTime; uniform vec4 uCave[8]; uniform vec3 uPal[32]; uniform vec4 uTile[6], uTileC[6], uFizz, uDisc, uStar, uLow[8]; uniform int uNt; out vec4 o;
const vec3 DYE[7]=vec3[7](${DYE.map(vec).join(',')}); const vec3 INK[7]=vec3[7](vec3(.10,.42,.55),vec3(1.,.13,.10),vec3(.10,.30,1.),vec3(1.,.62,.05),vec3(.12,.85,.45),vec3(.95,.15,.75),vec3(.55,.75,.05));
vec4 N(vec2 p){ return texture(uN,p); } float h1(vec2 p){ return rnd(ivec2(p),77).x; } vec3 h3(vec2 p){ return rnd(ivec2(p)+9000,91); }
vec3 L4[4]; vec3 lit(vec2 n,float z){ vec3 s=vec3(0); const vec2 D[4]=vec2[4](vec2(.707,.707),vec2(-.707,.707),vec2(-.707,-.707),vec2(.707,-.707)); for(int k=0;k<4;k++) s+=L4[k]*max(0.,z+dot(n,D[k])); return s*.5; }
void light(vec2 p){ vec2 q=clamp((p-uO)/3.,vec2(.5),uL-.5); for(int k=0;k<4;k++) L4[k]=texture(uC,(vec2(k&1,k>>1)*uL+q)/(2.*uL)).rgb; }
float caust(vec2 p){ vec2 w=vec2(uTime*.018,uTime*.011); float a=N(p*.0052+w).r-N(p*.0066-w.yx+.37).g; return pow(max(0.,1.-abs(a)*3.4),3.)*.62; }
float sdE(vec2 p,vec2 c,vec2 r){ p-=c; float k=length(p/r); return k*(k-1.)/max(length(p/(r*r)),1e-4); }
vec3 back(vec2 p,int ch,vec3 A){ vec4 v=uCave[ch]; float par=(uView.y+uRes.y*uPx*.5-(v.y+v.w)*.5)*.16; vec2 b=p+vec2(0,par), g=b/1.25, gi=floor(g), sz=max(v.zw-v.xy,vec2(1)); vec3 h=h3(gi); vec2 u=(b-v.xy)/sz; float s=1./sz.y;
  float an=(N(b*.0011+float(ch)*.31).b-.5)*5.; vec2 d=vec2(cos(an),sin(an)); float st=N(vec2(dot(b,d)*.0016,dot(b,vec2(-d.y,d.x))*.017)+float(ch)*.17).g, bl=N(b*.0028+.5).r; // strokes of paint
  float y=u.y+(st-.5)*.5+(bl-.5)*.35+(h.x-.5)*.16; vec3 T=uPal[ch*4], M=uPal[ch*4+1], B=uPal[ch*4+2], K=uPal[ch*4+3], c=mix(mix(T,M,smoothstep(.0,.5,y)),B,smoothstep(.45,1.05,y)); float glow=1.;
  if(uDisc.w>0.&&ch==1){ float r=length(p-uDisc.xy)/uDisc.z, w=(h.y-.5)*.02; r+=w; if(r<1.11) c=r<1.?mix(vec3(1.,.355,.12),vec3(.93,.22,.05),smoothstep(-.5,1.,(p.y-uDisc.y)/uDisc.z)+(st-.5)*.7):vec3(.93,.90,.80)*(.85+.3*st); if(r<1.11) return c*(.42+.22*st+min(A,vec3(1.6))*.38)*(1.+.25*(h.z-.5)); }
  float am=ch==4?.36:1.; for(int k=0;k<3;k++){ float f=float(k), hy=(ch==4?.62:.50)+.15*f-am*(N(vec2(b.x*(.00075+.0005*f)+f*.37+float(ch)*.21,.3)).r-.5)*.85-(N(vec2(b.x*.006,.7+f*.1)).g-.5)*.10; float e=u.y-hy+(h.x-.5)*.012; if(e>0.){ c=mix(c,mix(T,B,.25+.3*f)*(.78-.24*f)*(.75+.5*st),.62); glow=1.-.16*(f+1.); c+=K*.25*smoothstep(.03,0.,e)*h.y; } }
  c*=.80+.55*h.y; if(h.z>.972) c=mix(c,K,.42); else if(h.z<.04) c=mix(c,T.bgr,.35); return c*(uCave[ch].x>=0.?1.:1.)*(uLow[ch].rgb+A*glow); }
vec3 hue(float t){ return clamp(abs(fract(t+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.); }
vec3 sand(uint a,float k){ float t=float(a)/255.*8.; const vec3 S[8]=vec3[8](vec3(.93,.66,.27),vec3(.90,.42,.20),vec3(.87,.27,.30),vec3(.72,.26,.52),vec3(.30,.36,.72),vec3(.16,.60,.66),vec3(.42,.72,.42),vec3(.96,.86,.62)); int i=int(t)&7; vec3 c=mix(S[i],S[(i+1)&7],fract(t)); return c*(.62+.62*k)+(k>.93?.25:0.); }
vec3 grain(uint id,uint a,float k,vec3 A,out vec3 em){ em=vec3(0); vec3 c; if(id==SAND) c=sand(a,k); else if(id==SNOW){ c=vec3(.88,.94,1.)*(.85+.2*k); em=c*(A*.4+.015); } else if(id==GOLD){ c=mix(vec3(1.,.66,.12),vec3(1.,.90,.50),k); em=c*(.16+A*.3); if(fract(k*9.+uTime*.6)>.96) em+=vec3(1.4,1.1,.5)*(A+.2); } else if(id==POWDER) c=k>.93?vec3(.8,.35,.15):mix(vec3(.07,.07,.09),vec3(.30,.29,.36),k*k); else if(id==ASH) c=vec3(.34,.32,.34)*(.5+.7*k); else if(id==SEED) c=vec3(.75,.55,.30)*(.6+.6*k); else if(id==RUBBLE){ c=vec3(.13,.10,.10)*(.6+.8*k); em=vec3(1.7,.30,.03)*smoothstep(.55,1.,k)*(.5+min(1.,A.r)); } else c=vec3(.10,.10,.12)*(.6+1.3*k); return c; }
void main(){ vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), p=uView+px*uPx; vec2 lp=(p-uO)/3./uL; float heat=textureLod(uE,lp+vec2(0.,8./uL.y),2.5).r; light(p);
  ivec2 ip=ivec2(floor(p)); vec2 f=p-vec2(ip); int ch=int(texelFetch(uH,clamp(ip,ivec2(0),ivec2(uWH)-1),0).b&15u);
  float wl=0.,ws=0.,wt=0.,ml=0.,ms=0.,gd=-9.,fire=0.,emb=0.; uvec4 gs=uvec4(0),lq=uvec4(0),so=uvec4(0);
  for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ ivec2 q=clamp(ip+ivec2(i,j),ivec2(0),ivec2(uWH)-1); uvec4 s=texelFetch(uS,q,0); vec2 c=vec2(i,j)+.5-f; float w=exp(-dot(c,c)*1.7); wt+=w;
    if(s.r>=ROCK){ ws+=w; if(w>ms){ ms=w; so=s; } } else if(s.r>=ASH){ vec2 jt=(vec2(float(s.g&15u),float(s.g>>4u))/15.-.5)*.55; float g=.66-length(c+jt); if(g>gd){ gd=g; gs=s; } } else if(s.r>=OIL){ wl+=w; if(w>ml){ ml=w; lq=s; } } else if(s.r==FIRE){ float g=smoothstep(.85,.1,length(c)); fire+=g*(.3+min(1.,float(s.b)/45.)); } }
  vec3 A=(L4[0]+L4[1]+L4[2]+L4[3])*.25; vec4 X0=textureLod(uX,lp,0.); vec2 t1=1./uL; 
  vec2 g1=vec2(textureLod(uX,lp+vec2(t1.x,0),0.).a-textureLod(uX,lp-vec2(t1.x,0),0.).a,textureLod(uX,lp+vec2(0,t1.y),0.).a-textureLod(uX,lp-vec2(0,t1.y),0.).a), g2=vec2(textureLod(uX,lp+vec2(t1.x*3.,0),1.6).a-textureLod(uX,lp-vec2(t1.x*3.,0),1.6).a,textureLod(uX,lp+vec2(0,t1.y*3.),1.6).a-textureLod(uX,lp-vec2(0,t1.y*3.),1.6).a);
  vec2 nn=-(g1*.55+g2*.75); float edge=min(1.,length(nn)); vec3 hh=h3(floor(p)); vec2 gn=(hh.xy-.5)*.5;
  float cs=smoothstep(.40,.60,ws/wt), cl=smoothstep(.36,.64,(wl+ws)/wt)*step(.001,wl), cg=smoothstep(-uPx*.5,uPx*.7,gd);
  vec2 wob=(N(p*.006+vec2(0.,uTime*.10)).rg-.5)*min(heat*7.,6.); vec3 col=back(p+wob,ch,A*1.15+.02);
  col+=A*.055; // haze
  if(uStar.w>0.){ }
  if(cl>0.){ vec3 lc; if(lq.r==WATER){ int dy=min(int(lq.a>>1u),6); vec2 rf=(N(p*.0085+vec2(uTime*.02,uTime*.03)).rg-.5)*13.; vec3 bk=back(p+rf+vec2(0,5.),ch,A*1.2+.03), ti=INK[dy]; float ca=caust(p); uvec4 above=texelFetch(uS,max(ip-ivec2(0,2),ivec2(0)),0); float top=above.r<=SMOKE?1.:0.; float lv=uLow[ch].w; if(lv>0.&&dy==0){ float dp=p.y-lv; vec2 m=vec2(p.x+(N(vec2(p.x*.004,p.y*.045)+uTime*.03).r-.5)*(7.+dp*.35),lv-dp*1.5); vec3 A2=vec3(0); vec2 mq=clamp((m-uO)/3.,vec2(.5),uL-.5); for(int k=0;k<4;k++) A2+=texture(uC,(vec2(k&1,k>>1)*uL+mq)/(2.*uL)).rgb*.25; bk=mix(bk*.6,back(m,ch,A2*1.15+.02)+A2*.06,.75*exp(-dp*.004)); { uvec4 hs=texelFetch(uS,clamp(ivec2(m),ivec2(0),ivec2(uWH)-1),0); if(hs.r>=ASH&&hs.r!=ROCK&&hs.r!=SPOUT){ vec3 he; vec3 hc=hs.r==PLANT||hs.r==PETAL?vec3(.25,.42,.14):grain(hs.r==PACK?hs.b:hs.r,hs.a,.5,A2,he); bk=mix(bk,hc*(A2*1.5+.10)+he*.6,.86*exp(-dp*.003)); } } ti=mix(ti,vec3(.75,.85,.95),.6); } lc=bk*mix(vec3(1),ti,.72)*1.1+ti*(A*(dy>0?.75+2.2*ca:.34+1.5*ca)+(dy>0?.05:.012)); lc+=top*(A*.9+.05)*vec3(.8,.95,1.)+.02*ca*ti; }
    else if(lq.r==LAVA){ vec2 fl=vec2(uTime*.006,sin(uTime*.05)*.01); float t=N(p*.0045+fl).r*.55+N(p*.013-fl*1.7).g*.35+N(p*.05+fl).b*.2+fract(float(lq.g)*.037)*.12; uvec4 above=texelFetch(uS,max(ip-ivec2(0,3),ivec2(0)),0); float top=above.r<=SMOKE?1.:0.; t=smoothstep(.36,.80,t+top*.16); lc=mix(vec3(.16,.012,.004),vec3(1.9,.27,.022),t)+vec3(2.2,1.05,.20)*pow(t,5.); lc*=.72+.5*hh.x; }
    else if(lq.r==OIL){ float i=N(p*.01+uTime*.01).r; lc=mix(vec3(.10,.055,.02),vec3(.35,.20,.05),i)*(A*2.+.05)+hue(i*3.)*.05*edge; if(lq.b>0u) lc+=vec3(2.,.7,.12); }
    else if(lq.r==ACID){ lc=vec3(.35,.95,.10)*(.25+A)+vec3(.2,.5,.04)*caust(p*1.7); } else lc=vec3(1.,.36,.22)*(A*1.5+.05); col=mix(col,lc,cl); }
  if(cs>0.){ vec3 c; float k=float(so.g)/255., sp=hh.x; uint id=so.r; float gl=0.; vec3 em=vec3(0); float z=.42; 
    if(id==ROCK||id==SPOUT||id==DRAIN){ float b=N(p*vec2(.0018,.0062)+N(p*.002).r*.12).r, m=N(p*.011).g; c=mix(vec3(.17,.115,.125),vec3(.44,.31,.25),b*b)*(.55+.55*m)*(.72+.56*sp); if(sp>.985) c*=2.2; float bd=N(vec2(p.x*.0009,p.y*.0075+N(p*.0016).r*.35)).g; em=mix(vec3(.010,.0085,.0125),vec3(.031,.019,.016),smoothstep(.42,.72,bd))*(.55+.8*b)*(.55+.9*sp); if(sp>.992) em+=vec3(.05,.035,.025); z=.30; }
    else if(id==WOOD){ float w=N(vec2(p.x*.030+N(p*.004).r*.5,p.y*.0022)).r, r=N(vec2(p.x*.11,p.y*.006)).g; c=mix(vec3(.46,.19,.07),vec3(1.05,.66,.30),smoothstep(.25,.8,w*.7+r*.35))*(.8+.35*sp); if(so.b>0u){ float cr=N(p*.03+uTime*.03).r; c*=.16; em=vec3(3.,.62,.07)*smoothstep(.45,.8,cr+.2*sp)*(.5+.5*sin(uTime*5.+k*20.)*.5+.3); } }
    else if(id==ICE){ vec2 rf=nn*9.+(N(p*.012).rg-.5)*12.; vec3 bk=back(p+rf,ch,A*1.4+.05); float cr=N(p*.016).r-N(p*.021+.4).g; cr=pow(max(0.,1.-abs(cr)*7.),4.); c=mix(vec3(.42,.80,.95),vec3(.92,.99,1.),.35*sp+.5*cr); em=bk*vec3(.45,.75,.9)*.55+A*c*.55+vec3(.02,.06,.085); gl=1.1; c*=.75; }
    else if(id==GLASS){ em=back(p+nn*16.,ch,A*1.2+.04)*.9+vec3(.012,.02,.022); c=vec3(.75,.92,.95)*.55; gl=2.2; }
    else if(id==WAX){ float w=N(p*.007).r; c=mix(vec3(.86,.16,.11),vec3(1.,.42,.25),w)*(.92+.16*sp); em=c*A*.75+vec3(.05,.008,.006); gl=.35; }
    else if(id==PLANT){ if(so.b>0u) em=vec3(2.,.7,.1); c=mix(vec3(.09,.30,.10),vec3(.60,.86,.24),fract(k*3.7)*.75+.25*sp); em+=c*A*.4+c*.02; }
    else if(id==PETAL){ if(so.b>0u) em=vec3(2.,.7,.1); int f3=int(so.g)%5; c=f3==0?vec3(1.,.40,.55):f3==1?vec3(1.,.95,.86):f3==2?vec3(.60,.42,1.):f3==3?vec3(1.,.74,.12):vec3(1.,.30,.16); c*=.8+.4*sp; em+=c*(A*.5+.03); }
    else if(id==STONE){ float b=N(vec2(p.x*.0016,p.y*.017)+N(p*.003).r*.25).r; c=mix(vec3(.82,.40,.16),vec3(1.,.84,.50),smoothstep(.25,.75,b))*(.68+.55*sp); if(sp>.96) c*=1.5; em=c*.03; }
    else if(id==IRON){ c=vec3(.050,.052,.060)*(.8+.5*sp); gl=1.3; em=vec3(.004,.004,.006); } else if(id==CHARGE){ c=so.a>0u?mix(vec3(.030,.028,.036),vec3(.10,.095,.12),sp*sp):mix(vec3(.17,.17,.25),vec3(.50,.50,.66),sp*sp); if(sp>(so.a>0u?.975:.94)) c=vec3(1.3,1.15,1.); if(k>.94) c=vec3(.75,.30,.12); em=c*.022; }
    else if(id==PACK){ c=grain(so.b,so.a,k,A,em)*(.70+.35*sp); em=em*.7+c*(A*.32+.030); gl=.35; z=.36; }
    else if(id==DRIFT){ c=vec3(.90,.95,1.)*(.86+.2*sp); em=c*A*.35; } else c=vec3(.96,.93,.83)*(.86+.2*sp)*(.9+.15*N(p*.01).r); if(id==BONE) em=c*vec3(1.,.93,.80)*(A*.45+.24);
    vec3 dif=lit(nn+gn*(gl>1.?.15:.8),z)*(id==ROCK?1.25:2.0), sh=lit(nn*2.6,-.35)*gl; vec3 r=c*(dif+(id==ROCK?.0:.135))+em+sh*edge; if(id!=ROCK) r*=.86+.24*smoothstep(.0,.5,edge); col=mix(col,r,cs); }
  if(cg>0.){ float k=float(gs.g)/255.; vec3 c; uint id=gs.r; vec3 em=vec3(0); vec2 jn=vec2(fract(k*17.3),fract(k*41.7))-.5;
    c=grain(id,gs.a,k,A,em);
    vec3 r=c*(lit(nn*.8+jn*.9,.52)*2.1+.15)+em; r*=.72+.5*smoothstep(.0,.45,gd); col=mix(col,r,cg); }
  for(int i=0;i<uNt;i++){ vec4 k=uTile[i]; if(k.z<=0.) continue; vec2 c=p-k.xy-k.zw*.5, h=k.zw*.5-3.5, q=abs(c)-h; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-3.2; if(d<.6){ vec2 g=(c/k.zw+.5); float m=texture(uGl,vec2((clamp(g.x,0.,1.)+uTileC[i].x)/5.,g.y)).r, w=uTileC[i].y; vec3 face=mix(vec3(1.,.70,.10),vec3(.97,.96,.92),w); face*=.93+.14*hh.x; face*=1.06-.18*g.y; float bev=smoothstep(-3.4,-.4,d); vec2 bn=normalize(c+1e-4)*bev; vec3 r=face*(lit(bn*1.3+gn*.4,.46)*1.5+.44); r=mix(r,vec3(.035,.06,.16)*(lit(gn,.5)*2.+.6),smoothstep(.42,.58,m)); r*=1.-.45*smoothstep(-1.2,.2,d)*step(.0,c.y); col=mix(col,r,smoothstep(.5,-.3,d)); } }
  if(uFizz.z>0.){ vec2 q=(p-uFizz.xy)/uFizz.z; float wv=uFizz.w; q.x+=q.y*sin(wv)*.10; if(abs(q.x)<1.3&&abs(q.y)<1.4){ float e=1.2*uPx/uFizz.z; vec3 g=vec3(0); float a=0.;
#define PUT(D,C) { float m=smoothstep(e,-e,D); g=mix(g,C,m); a=max(a,m); }
      vec3 bl=vec3(.10,.36,.86)*(.85+.3*hh.x), wh=vec3(.94,.97,1.)*(.92+.12*hh.y), og=vec3(1.,.56,.08); PUT(sdE(q,vec2(-.34,1.02),vec2(.26,.10)),og) PUT(sdE(q,vec2(.34,1.02),vec2(.26,.10)),og) float fl=sin(wv*2.)*.12; PUT(sdE(q,vec2(-.80-fl*.3,.22+fl),vec2(.17,.46)),bl*.8) PUT(sdE(q,vec2(.80+fl*.3,.22-fl),vec2(.17,.46)),bl*.8) PUT(sdE(q,vec2(0.,.10),vec2(.78,.94)),bl) PUT(sdE(q,vec2(0.,.42),vec2(.56,.60)),wh) PUT(sdE(q,vec2(-.24,-.32),vec2(.32,.34)),wh) PUT(sdE(q,vec2(.24,-.32),vec2(.32,.34)),wh) PUT(sdE(q,vec2(-.20,-.30),vec2(.095,.13)),vec3(.03,.05,.12)) PUT(sdE(q,vec2(.20,-.30),vec2(.095,.13)),vec3(.03,.05,.12)) PUT(sdE(q,vec2(-.17,-.35),vec2(.03,.04)),vec3(1.4)) PUT(sdE(q,vec2(.23,-.35),vec2(.03,.04)),vec3(1.4)) PUT(sdE(q,vec2(0.,-.08),vec2(.20,.11)),og)
      vec2 fn=q*.8; col=mix(col,g*(lit(fn+gn*.4,.42)*1.6+.14),a); } }
  float st=textureLod(uE,lp,.7).a; st=st*(.75+.7*N(p*.02+vec2(0.,uTime*.05)).r); col=mix(col,A*1.25+.03,clamp(st*.85,0.,.72));
  col+=vec3(4.6,1.35,.20)*fire*.55+vec3(1.2,1.,.5)*pow(min(fire,1.6),3.)*.7;
  if(uStar.w>0.){ vec2 q=p-uStar.xy; float l=length(q), a=atan(q.y,q.x)+uTime*1.3, arm=abs(sin(a*3.)); float r=uStar.z; float d=abs(sin(a*3.+1.5708))*0.; float m=0.; for(int i=0;i<3;i++){ float t=uTime*1.3+float(i)*1.0472; vec2 u=vec2(cos(t),sin(t)); float al=abs(dot(q,u)), ac=abs(dot(q,vec2(-u.y,u.x))); m=max(m,smoothstep(r*.20,r*.12,ac)*smoothstep(r,r*.9,al)); } col=mix(col,vec3(3.4,3.1,2.5),m*uStar.w)+vec3(1.4,.75,.25)*uStar.w*exp(-l/r*1.7); }
  o=vec4(max(col,0.),1.); }`;

export const DOWN = `#version 300 es
precision highp float; uniform sampler2D uT; uniform vec2 uR; uniform float uK; out vec4 o; void main(){ vec2 u=gl_FragCoord.xy/uR, t=1./vec2(textureSize(uT,0)); vec3 c=texture(uT,u+t*vec2(-.9,-.9)).rgb+texture(uT,u+t*vec2(.9,-.9)).rgb+texture(uT,u+t*vec2(-.9,.9)).rgb+texture(uT,u+t*.9).rgb; c*=.25; if(uK>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uK,uK*3.,l); c=min(c,vec3(9.)); } o=vec4(c,1.); }`;
export const POST = `#version 300 es
precision highp float; uniform sampler2D uT, uB0, uB1, uB2, uB3; uniform vec2 uR; uniform float uFlash, uFade; out vec4 o;
void main(){ vec2 u=gl_FragCoord.xy/uR; vec3 c=texture(uT,u).rgb; c+=texture(uB0,u).rgb*.10+texture(uB1,u).rgb*.12+texture(uB2,u).rgb*.13+texture(uB3,u).rgb*.12; c+=uFlash*vec3(1.6,1.0,.55); c*=1.18; vec2 q=u-.5; c*=1.-dot(q,q)*.42;
  c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=clamp(c,0.,1.); float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,1.10); o=vec4(pow(max(c,0.),vec3(1./2.2)),1.); }`;
export const DOTS = `#version 300 es
precision highp float; uniform vec4 uFrom; uniform vec2 uView, uRes; uniform float uPx, uAge, uSeed; uniform int uKind; out vec4 vC;
float h(float n){ return fract(sin(n*127.1+uSeed*31.7)*43758.5453); }
void main(){ float i=float(gl_VertexID), a=h(i)*6.2832, s=pow(h(i+.31),.6), k=h(i+.77), life=.5+h(i+.13)*1.9; vec2 v=vec2(cos(a),sin(a))*uFrom.z*s*(.25+k*1.35); v.y-=uFrom.z*.25; float d=1.7, e=(1.-exp(-uAge*d))/d; vec2 p=uFrom.xy+v*e+vec2(0.,uFrom.w)*(uAge-e)/d; float f=clamp(1.-uAge/life,0.,1.);
  vec2 c=(p-uView)/uPx/uRes*2.-1.; gl_Position=vec4(c.x,-c.y,0.,f>0.?1.:0.); gl_PointSize=max(1.,(k>.9?3.2:1.7)/uPx*(.4+.6*f)); vec3 hot=mix(vec3(3.6,.7,.08),vec3(4.,2.7,1.1),k); vC=vec4(uKind==0?hot*f*f:(k>.5?vec3(1.,.72,.16):vec3(.95,.97,1.))*(.6+f)*1.3,1.); if(f<=0.) gl_Position=vec4(9.); }`;
export const DOT = `#version 300 es
precision highp float; in vec4 vC; out vec4 o; void main(){ vec2 q=gl_PointCoord-.5; if(dot(q,q)>.25) discard; o=vC; }`;
