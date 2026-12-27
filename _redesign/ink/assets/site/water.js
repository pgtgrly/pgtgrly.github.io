/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The water. A sheet of paper lies under it. Scrolling floods the sheet: what was written there lets go of the paper, is carried off by the current, and what comes next settles out of the cloud and sticks.
//
// Two kinds of motion share the work. Ink dropped from the hand goes into a fluid simulation (velocity, pressure, dye). The writing itself is carried by a map: for every point of the water, where on the sheet did this ink come from? That keeps every hair of the brush sharp however far it is pulled, and lets the scroll wind it forwards and back.
//
// Ink is stored as what it takes out of the light, so colours pass through one another the way pigments do.
import { prepared } from './linking.js';
import { glass, NOISE } from './glass.js';
import { painter, PAPER } from './paint.js';

const COMMON =
  NOISE +
  `uniform float asp,uTau,uT; uniform vec2 px; uniform sampler2D uFlow;
uniform vec3 uBlast; uniform float uFlip;
float front(vec2 u);
float wob(vec2 u){ return (vn(u*vec2(asp,1.)*3.+4.)-.5)*.6+(vn(u*vec2(asp,1.)*9.)-.5)*.22; }
float loose(vec2 u){ return clamp((uTau-mix(.02,.40,front(u)))/.46,0.,1.); }   // how far the old ink has come away here
float settle(vec2 u){ return clamp((mix(.56,.985,front(u))-uTau)/.46,0.,1.); } // how far the new ink still has to go
float deep(vec2 u){ return min(smoothstep(0.,.16,loose(u)),smoothstep(0.,.16,settle(u))); }
float front(vec2 u){ return clamp((uBlast.z>0.?length((u-uBlast.xy)*vec2(asp,1.))/max(1.,asp)*.95:1.-u.y)+wob(u)*.35,0.,1.); }  // the water comes in from the top, or bursts out from a point
float lum(vec3 a){ return dot(a,vec3(.36,.38,.26)); }
`;
const FLOW =
  NOISE +
  `vec2 q22(vec2 p,float n,float s){ return h22(mod(p,n)+n*s); }
float tv(vec2 p,float n,float s){ p*=n; vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(q22(i,n,s).x,q22(i+vec2(1,0),n,s).x,f.x),mix(q22(i+vec2(0,1),n,s).x,q22(i+vec2(1),n,s).x,f.x),f.y); }
float plume(vec2 p,float n,float s){ vec2 c=floor(p*n); float a=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 i=c+vec2(x,y),r=q22(i,n,s),k=q22(i,n,s+3.); vec2 d=(p*n-i-r); float sg=.20+.20*k.x,an=(k.y-.5)*1.5; d=mat2(cos(an),-sin(an),sin(an),cos(an))*d; a+=d.x*exp(-dot(d,d)/(2.*sg*sg))*(.6+.8*k.x); } return a/n; }
float psi(vec2 p){ return plume(p,3.,2.)*1.5+plume(p,6.,5.)*1.1+(tv(p,3.,1.)-.5)*.20+(tv(p,7.,3.)-.5)*.06; }
float psj(vec2 p){ return plume(p,9.,7.)*1.2+plume(p,17.,9.)*.9+(tv(p,13.,6.)-.5)*.05; }
void main(){ float e=1./512.; vec2 a=vec2(psi(uv+vec2(0,e))-psi(uv-vec2(0,e)),psi(uv-vec2(e,0))-psi(uv+vec2(e,0)))/(2.*e),b=vec2(psj(uv+vec2(0,e))-psj(uv-vec2(0,e)),psj(uv-vec2(e,0))-psj(uv+vec2(e,0)))/(2.*e); o=vec4(a,b); }`;
const S = {
  // where the ink here came from: walk back up the current
  map:
    COMMON.replace('uniform sampler2D uFlow;', 'uniform sampler2D uFlow; uniform vec4 uSeed;') +
    `vec2 walk(vec2 p,float d,vec2 off,float dir){ vec2 x=p; float h=d/18.; float k=.42; for(int i=0;i<18;i++){ vec4 f=texture(uFlow,x*.62+off),g=texture(uFlow,x*1.25+off.yx*1.7); vec2 v=f.xy*k+g.zw*.16+vec2(0.,-.16); if(uBlast.z>0.){ vec2 q=x-uBlast.xy*vec2(asp,1.); v+=q/(length(q)+.05)*.95*exp(-length(q)*1.2); } x-=v*h*dir; } return x-p; }
void main(){ vec2 p=uv*vec2(asp,1.); float a=loose(uv),b=settle(uv); vec2 m=a>0.?walk(p,pow(a,1.25),uSeed.xy,1.):vec2(0.),n=b>0.?walk(p,pow(b,1.25),uSeed.zw,-1.):vec2(0.); o=vec4(m/vec2(asp,1.),n/vec2(asp,1.)); }`,
  vel:
    COMMON +
    `uniform sampler2D uV,uD; uniform float dt,uPour,uFall; uniform vec4 uDrop[8],uPoke[8]; uniform vec2 uPush[8];
void main(){ vec2 k=vec2(1./asp,1.); vec2 v=texture(uV,uv-dt*texture(uV,uv).xy*k).xy; float w=deep(uv); v*=exp(-dt*mix(.95,.35,w));
  float L=texture(uV,uv-vec2(px.x,0.)).y,R=texture(uV,uv+vec2(px.x,0.)).y,B=texture(uV,uv-vec2(0.,px.y)).x,T=texture(uV,uv+vec2(0.,px.y)).x,c=R-L-T+B; vec2 e2=px*2.; float cl=texture(uV,uv-vec2(e2.x,0.)).y,cr=texture(uV,uv+vec2(e2.x,0.)).y; vec2 n=vec2(abs(T)-abs(B),abs(cr)-abs(cl)); n/=length(n)+.0004; v+=vec2(n.x,-n.y)*c*dt*3.6;
  float d=lum(textureLod(uD,uv,1.5).rgb),dm=lum(textureLod(uD,uv,5.).rgb); v.y-=dt*(d/(1.+.55*d)*.34-dm*.13)*uFall;
  vec4 f=texture(uFlow,uv*k.yx*.55+vec2(.013,-.02)*uT); v+=f.xy*dt*(.11+.26*w)*(.5+min(1.,d)); v.y-=uPour*dt*(.8+1.2*vn(vec2(uv.x*asp*7.,uT*.4)))*w;
  for(int i=0;i<8;i++){ vec4 q=uDrop[i]; if(q.w<=0.) continue; vec2 r=(uv-q.xy)*vec2(asp,1.); float g=exp(-dot(r,r)/(q.z*q.z)); v+=r/(q.z+.001)*g*q.w*.35; v.y-=g*q.w*.5; }
  for(int i=0;i<8;i++){ vec4 q=uPoke[i]; if(q.z<=0.) continue; vec2 r=(uv-q.xy)*vec2(asp,1.); v+=uPush[i]*exp(-dot(r,r)/(q.z*q.z)); }
  vec2 b=vec2(smoothstep(0.,px.x*3.,uv.x),1.)*smoothstep(vec2(0.),px*3.,1.-uv); o=vec4(clamp(v,-3.,3.)*(.3+.7*b.x*b.y),0.,1.); }`,
  div:
    COMMON +
    `uniform sampler2D uV; void main(){ o=vec4(.5*(texture(uV,uv+vec2(px.x,0.)).x-texture(uV,uv-vec2(px.x,0.)).x+texture(uV,uv+vec2(0.,px.y)).y-texture(uV,uv-vec2(0.,px.y)).y),0,0,1); }`,
  prs:
    COMMON +
    `uniform sampler2D uP,uDv; void main(){ if(uv.y<px.y||(uFlip>0.&&uv.y>1.-px.y)){ o=vec4(0,0,0,1); return; } o=vec4((texture(uP,uv-vec2(px.x,0.)).r+texture(uP,uv+vec2(px.x,0.)).r+texture(uP,uv-vec2(0.,px.y)).r+texture(uP,uv+vec2(0.,px.y)).r-texture(uDv,uv).r)*.25,0,0,1); }`,
  sub:
    COMMON +
    `uniform sampler2D uP,uV; void main(){ vec2 g=.5*vec2(texture(uP,uv+vec2(px.x,0.)).r-texture(uP,uv-vec2(px.x,0.)).r,texture(uP,uv+vec2(0.,px.y)).r-texture(uP,uv-vec2(0.,px.y)).r); o=vec4(texture(uV,uv).xy-g,0,1); }`,
  dye:
    COMMON +
    `uniform sampler2D uV,uD,uA,uM,uB,uPd; uniform float dt,uLast,uFade,uSink,uClear; uniform vec4 uDrop[8],uCol[8];
vec4 cub(vec2 u){ vec2 s=1./px,p=u*s-.5,f=fract(p); p=floor(p); vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,t0=(p-.5)*px,t3=(p+2.5)*px,t=(p+.5+w2/w)*px;
  vec4 r=textureLod(uD,vec2(t.x,t0.y),0.)*w.x*w0.y+textureLod(uD,vec2(t0.x,t.y),0.)*w0.x*w.y+textureLod(uD,t,0.)*w.x*w.y+textureLod(uD,vec2(t3.x,t.y),0.)*w3.x*w.y+textureLod(uD,vec2(t.x,t3.y),0.)*w.x*w3.y;
  vec4 a=textureLod(uD,(p+.5)*px,0.),b=textureLod(uD,(p+vec2(1.5,.5))*px,0.),c=textureLod(uD,(p+vec2(.5,1.5))*px,0.),d=textureLod(uD,(p+1.5)*px,0.); return clamp(r,min(min(a,b),min(c,d)),max(max(a,b),max(c,d))); }
void main(){ vec2 m=dt*texture(uV,uv).xy*vec2(1./asp,1.),mid=uv-.5*m; vec2 c=uv-dt*texture(uV,mid).xy*vec2(1./asp,1.); vec4 d=(c.x<0.||c.y<0.||c.x>1.||c.y>1.)?vec4(0):cub(c); float w=deep(uv); d*=exp(-dt*(mix(uSink+uClear,uFade,w)+2.5*smoothstep(.07,0.,uFlip>0.?1.-uv.y:uv.y)));
  float l=loose(uv),was=clamp(l-(uTau-uLast)/.46,0.,1.),gain=smoothstep(.12,.75,l)-smoothstep(.12,.75,was); if(gain>0.&&uTau<.8){ vec2 at=uv+texture(uM,uv).xy; vec3 q=textureLod(uA,at,1.5).rgb; d.rgb+=q/(1.+.5*lum(q))*gain*.50; d.rgb+=textureLod(uPd,uv,0.).rgb*gain*1.1; }
  float b=settle(uv),wb=clamp(b+(uTau-uLast)/.46,0.,1.),back=smoothstep(.12,.75,b)-smoothstep(.12,.75,wb); if(back>0.&&uTau>.2) { vec3 q=textureLod(uB,uv+texture(uM,uv).zw,1.5).rgb; d.rgb+=q/(1.+.5*lum(q))*back*.50; }
  for(int i=0;i<8;i++){ vec4 k=uDrop[i]; if(k.w<=0.) continue; vec2 q=(uv-k.xy)*vec2(asp,1.); float r=length(q)*(1.+.25*(vn(q*46.+k.xy*40.)-.5)); d.rgb=max(d.rgb,uCol[i].rgb*uCol[i].a*smoothstep(k.z,k.z*.55,r)); }
  o=vec4(clamp(d.rgb,0.,7.),1.); }`,
  // the paper drinks: pigment creeps along the fibres while it is wet, gathers at the edge as it dries
  soak:
    COMMON +
    `uniform sampler2D uPd,uD,uPaper; uniform float dt,uSink,uK,uLast,uKeep; void main(){ vec4 c=texture(uPd,uv); vec2 q=gl_FragCoord.xy*uK/520.; vec4 pap=texture(uPaper,q); float perm=.12+pap.g*1.5+.5*smoothstep(.35,.7,pap.r); vec4 s=vec4(0); vec2 grad=vec2(0.); for(int i=0;i<4;i++){ vec2 e=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1); vec4 n=texture(uPd,uv+e*px*1.4); float k=min(c.a+.02,n.a)*perm; s+=(n-c)*vec4(vec3(k),.5*perm*min(1.,n.a+c.a)); grad+=e*n.a; }
  c+=s*min(.24,dt*9.); float dry=length(grad)*c.a; c.rgb*=1.+min(.05,dry*dt*1.6); c.a*=exp(-dt*.42); float w=deep(uv); vec3 d=texture(uD,uv).rgb; c.rgb+=d*(1.-exp(-dt*uSink))*(1.-w)*(.55+.9*pap.g+.4*pap.r); c.a=max(c.a,min(.8,lum(d))*(1.-w)*.8);
  float l=loose(uv),was=clamp(l-(uTau-uLast)/.46,0.,1.); if(uTau>uLast) c.rgb*=1.-clamp((smoothstep(.12,.75,l)-smoothstep(.12,.75,was))*1.3,0.,1.); if(uTau>0.&&uTau<.98) c*=exp(-dt*5.*w); c.rgb*=exp(-dt*uKeep); o=clamp(c,0.,7.); }`,
  // everything that is ink, in one place. a: how much of it is afloat
  mixd:
    COMMON +
    `uniform sampler2D uA,uB,uLA,uLB,uM,uD,uPd,uPaper,uReserve; uniform float uK,uHasA,uHasB,uLiveA,uLiveB;
#ifdef LOW
#define NS 2
#else
#define NS 6
#endif
vec3 silk(sampler2D t,vec2 u,vec2 m,float a){ vec3 s=vec3(0.); float w=.55*smoothstep(0.,.7,a),l=1.1*a; for(int i=0;i<NS;i++){ float j=(float(i)+h2(gl_FragCoord.xy+float(i)*7.)*.9)/float(NS); s+=textureLod(t,u+m*(1.-w*j*j),l).rgb*(1.25-.5*j); } return s/float(NS); }
vec3 bled(sampler2D t,vec2 u,float fib){ vec3 a=textureLod(t,u,0.).rgb;
#ifdef LOW
  return a;
#endif
  vec3 h=textureLod(t,u,3.2).rgb*vec3(.055,.045,.034)+textureLod(t,u,4.6).rgb*vec3(.030,.022,.015); return a+h*(.25+1.7*fib); }
void main(){ vec4 m=texture(uM,uv); float a=loose(uv),b=settle(uv); if(a<=0.) m.xy=vec2(0.); if(b<=0.) m.zw=vec2(0.); vec4 pap=texture(uPaper,gl_FragCoord.xy/uK/520.); float wet=1.-texture(uReserve,vec2(uv.x,1.-uv.y)).a; vec3 r=texture(uPd,uv).rgb*wet; float fl=0.;
  if(uHasA>.5&&a<1.){ float q=(1.-smoothstep(.45,1.,a))/(1.+a*5.); vec3 k=a<=0.?bled(uA,uv,pap.g):mix(bled(uA,uv+m.xy,pap.g),silk(uA,uv,m.xy,a),smoothstep(0.,.12,a)); if(uLiveA>.5) k=k*(1.-min(1.,textureLod(uLA,uv+m.xy,1.2*a).a))+(a<=0.?bled(uLA,uv,pap.g):mix(textureLod(uLA,uv+m.xy,0.).rgb,silk(uLA,uv,m.xy,a),smoothstep(0.,.12,a))); k*=q; r+=k; fl+=lum(k)*smoothstep(0.,.22,a); }
  if(uHasB>.5&&b<1.){ float q=(1.-smoothstep(.45,1.,b))/(1.+b*5.); vec3 k=b<=0.?bled(uB,uv,pap.g):mix(bled(uB,uv+m.zw,pap.g),silk(uB,uv,m.zw,b),smoothstep(0.,.12,b)); if(uLiveB>.5) k=k*(1.-min(1.,textureLod(uLB,uv+m.zw,1.2*b).a))+(b<=0.?bled(uLB,uv,pap.g):mix(textureLod(uLB,uv+m.zw,0.).rgb,silk(uLB,uv,m.zw,b),smoothstep(0.,.12,b))); k*=q; r+=k; fl+=lum(k)*smoothstep(0.,.22,b); }
  vec3 d=textureLod(uD,uv,0.).rgb*wet; r+=d; fl+=lum(d); o=vec4(r,fl); }`,
  show:
    COMMON +
    `uniform sampler2D uI,uPaper,uV,uD,uReserve; uniform float uK,uGain; uniform vec4 uRing[6]; uniform vec2 uRes; uniform vec3 uTint;
float caus(vec2 p){
#ifdef LOW
  return .3;
#endif
  float t=uT*.35; vec2 q=p*5.; q+=vec2(vn(p*4.+t),vn(p*4.-t+7.))*1.4; float a=abs(vn(q+t*.8)-.5),b=abs(vn(q*1.7-t+3.)-.5); return pow(1.-min(1.,a*4.2),4.)*.7+pow(1.-min(1.,b*4.2),4.)*.5; }
void main(){ vec2 k=vec2(asp,1.); float w=deep(uv); vec2 v=texture(uV,uv).xy; float hgt=0.; vec2 rf=v*.004*(.4+w);
  for(int i=0;i<6;i++){ vec4 r=uRing[i]; if(r.w<=0.) continue; vec2 d=(uv-r.xy)*k; float l=length(d),x=l-r.z*.34; float s=sin(x*95.)*exp(-x*x*420.)*r.w; rf+=d/(l+.01)*s*.0045; hgt+=s; }
  float e=.0035; vec2 slope=vec2(deep(uv+vec2(e,0.))-w,deep(uv+vec2(0.,e))-w); float wet=1.-texture(uReserve,vec2(uv.x,1.-uv.y)).a; rf=(rf+slope*.018)*wet; vec2 u=uv+rf; vec4 I=textureLod(uI,u,0.); vec3 a=I.rgb; float la=lum(a),fl=clamp(I.a/(la+.02),0.,1.);
  vec2 p=1.6/uRes; vec2 g1=vec2(lum(textureLod(uI,u+vec2(p.x,0.),.6).rgb)-lum(textureLod(uI,u-vec2(p.x,0.),.6).rgb),lum(textureLod(uI,u+vec2(0.,p.y),.6).rgb)-lum(textureLod(uI,u-vec2(0.,p.y),.6).rgb));
  vec2 pb=9./uRes*uK; vec2 g2=vec2(lum(textureLod(uI,u+vec2(pb.x,0.),3.).rgb)-lum(textureLod(uI,u-vec2(pb.x,0.),3.).rgb),lum(textureLod(uI,u+vec2(0.,pb.y),3.).rgb)-lum(textureLod(uI,u-vec2(0.,pb.y),3.).rgb));
  // seen from the side a sheet of ink is thicker: billows get dark rims and clear hearts
  float rim=length(g1)/(la+.22),fold=length(g2)/(la+.35); vec3 af=a*(.66+min(1.5,rim*3.2+fold*.9)); a=mix(a,af,fl);
  vec3 nn=normalize(vec3(-g2*2.2,1.)); float li=dot(nn,normalize(vec3(-.45,.62,.64))); a*=mix(1.,1.18-.55*clamp(li,0.,1.),fl);
  vec2 qp=(gl_FragCoord.xy+rf*uRes*(1.+w*2.))/uK/520.; vec4 pap=texture(uPaper,qp); float re=1.2/1024.; float rl=texture(uPaper,qp+vec2(re,-re)).r-texture(uPaper,qp-vec2(re,-re)).r;
  a+=min(a,vec3(.55))*((pap.r-.5)*.9+(pap.g-.25)*.12)*(1.-fl*.85);
  vec3 paper=vec3(.915,.895,.845)*uTint; paper*=1.+(pap.r-.5)*.07*(1.-.5*w)+(pap.g-.3)*.075+rl*.16*(1.-.75*w)-pap.a*.22+(pap.b-.5)*.05; vec2 c=(uv-.5)*min(k,vec2(1.7,1.)); float vig=dot(c,c);
  vec3 water=mix(vec3(.86,.905,.90),vec3(.955,.955,.93),clamp(.75-vig*.9+.25*uv.y,0.,1.)); paper=mix(paper,paper*water*1.03,w); paper*=1.+(caus(uv*k+rf*4.)-.30)*(.035+.13*w);
  float sh=0.;
#ifdef LOW
  { vec4 q=textureLod(uI,uv+vec2(-.010/asp,.017)*(.6+w),3.); sh=min(lum(q.rgb),q.a)*5.; }
#else
  for(int i=0;i<5;i++){ float an=float(i)*2.4+h2(gl_FragCoord.xy)*6.28; vec4 q=textureLod(uI,uv+(vec2(-.010,.017)+vec2(cos(an),sin(an))*.007*sqrt(float(i)))*vec2(1./asp,1.)*(.6+w),3.); sh+=min(lum(q.rgb),q.a); }
#endif
  sh/=5.; paper*=exp(-sh*.40*wet);
  vec3 col=paper*exp(-a); col+=vec3(1.,.98,.94)*pow(clamp(li,0.,1.),24.)*fl*smoothstep(.15,1.2,la)*.045; float glint=dot(slope,vec2(-.4,.9)); col+=glint*vec3(.55,.6,.62)*.55; col*=1.-smoothstep(.0,.35,length(slope))*.10; col+=hgt*.035;
  col*=1.-vig*.16; col*=uGain; col=pow(max(col,0.),vec3(1./2.2)); col=mix(col,col*col*(3.-2.*col),.18); o=vec4(col+(h2(gl_FragCoord.xy+fract(uT))-.5)*.012,1.); }`,
};

export class Water {
  constructor(canvas, { quick = false } = {}) {
    const gl = (this.gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: 'high-performance',
    }));
    if (!gl) throw new Error('no WebGL 2');
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))
      throw new Error('no float targets');
    gl.getExtension('OES_texture_float_linear');
    const G = (this.G = glass(gl));
    this.quick = !!quick;
    this.paint = painter(G);
    // Send both qualities together. Only the final two washes differ.
    const full = {},
      low = {};
    for (const [k, source] of Object.entries(S)) {
      full[k] = G.program(k, source);
      low[k] = source.includes('#ifdef LOW') ? G.program(k, '#define LOW\n' + source) : full[k];
    }
    this.sets = [full, low];
    this.P = this.sets[+this.quick];
    this.wp = G.program(
      'words',
      `uniform sampler2D uW,uPaper; uniform float uIn; void main(){ vec4 c=texture(uW,vec2(uv.x,1.-uv.y)); vec3 k=c.a>.002?c.rgb/c.a:vec3(1.); vec3 a=-log(max(vec3(.012),pow(k,vec3(2.2)))); float here=uIn>=1.?1.:smoothstep(0.,.35,uIn*1.35-(texture(uPaper,uv*vec2(2.1,1.3)).b*.55+uv.x*.45)); o=vec4(a*c.a*here,c.a*here); }`,
    );
    this.paintPaper = G.program('paper', PAPER);
    this.paintFlow = G.program('flow', FLOW);
    this.tau = 0;
    this.last = 0;
    this.time = 0;
    this.drops = [];
    this.pokes = [];
    this.rings = [];
    this.seed = [0.13, 0.37, 0.61, 0.82];
    this.tint = [1, 1, 1];
    this.blast = [0, 0, 0];
    this.canvas = canvas;
  }
  async prepare() {
    const { G, gl, quick } = this;
    await prepared(gl);
    this.paper = G.target(quick ? 512 : 1024, quick ? 512 : 1024, 'byte4', { mips: true, wrap: gl.REPEAT });
    G.pass(this.paintPaper, {}, this.paper);
    G.mip(this.paper);
    this.flow = G.target(256, 256, 'half4', { mips: true, wrap: gl.REPEAT });
    G.pass(this.paintFlow, {}, this.flow);
    G.mip(this.flow);
    this.protect([]);
  }
  // Reserve the paper under the words. Drips and ripples are free to move
  // around them. The small mask only changes when a different page is read.
  protect(lines) {
    const mask = document.createElement('canvas');
    mask.width = Math.max(1, Math.ceil((this.w || 1) / 4));
    mask.height = Math.max(1, Math.ceil((this.h || 1) / 4));
    const g = mask.getContext('2d');
    g.fillStyle = g.shadowColor = '#fff';
    g.shadowBlur = 5;
    for (const b of lines) g.fillRect(b.left / 4 - 1, b.top / 4 - 1, b.width / 4 + 2, b.height / 4 + 2);
    this.reserve = this.picture(mask, this.reserve);
  }
  setQuick(v) {
    if (this.quick !== !!v) {
      this.quick = !!v;
      this.key = '';
      this.P = this.sets[+this.quick];
    }
  }
  size(w, h, k) {
    const G = this.G,
      c = this.canvas;
    this.w = w;
    this.h = h;
    this.k = k;
    const W = Math.round(w * k),
      H = Math.round(h * k),
      key = [W, H].join(),
      asp = (this.asp = w / h);
    if (key === this.key) return;
    this.key = key;
    c.width = W;
    c.height = H;
    const fit = (n) => {
        const s = Math.min(1, n / Math.min(W, H));
        return [Math.max(8, Math.round(W * s)), Math.max(8, Math.round(H * s))];
      },
      q = this.quick,
      n = q ? 112 : 176,
      v = asp > 1 ? [Math.round(n * asp), n] : [n, Math.round(n / asp)],
      d = fit(q ? 360 : 900),
      p = fit(q ? 480 : 1100),
      m = fit(q ? 200 : 420);
    for (const t of [this.V, this.D, this.Pr, this.Pd]) t?.free();
    for (const t of [this.Dv, this.M, this.I, this.A, this.B, this.LA, this.LB]) G.free(t);
    this.V = G.pair(...v, 'half2');
    this.Pr = G.pair(...v, 'half1');
    this.Dv = G.target(...v, 'half1');
    this.D = G.pair(...d, 'half4', { mips: true });
    this.Pd = G.pair(...p, 'half4');
    this.M = G.target(...m, 'half4');
    for (const t of ['I', 'A', 'B', 'LA', 'LB']) this[t] = G.target(W, H, 'half4', { mips: true });
    this.hasA = this.hasB = this.liveA = this.liveB = 0;
    this.fresh = 1;
  }
  // paint a scene into the page that is leaving (A) or arriving (B): washes and drawings, then the words, which are ink on bare paper or bare paper in a wash
  layer(which, sheets, T, words, soak = 1) {
    const G = this.G,
      gl = this.gl,
      t = this[which];
    G.clear(t);
    for (const s of sheets) {
      G.onto(t);
      this.paint.draw(s, [this.w, this.h], this.k, s.T ?? T, this.paper);
    }
    if (words) {
      gl.enable(gl.BLEND);
      for (const [cv, bare] of words) {
        const t2 = this.lettered(cv, which);
        if (bare) {
          gl.blendEquation(gl.FUNC_ADD);
          gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
        } else gl.blendEquation(gl.MAX);
        G.pass(this.wp, { uW: t2, uPaper: this.paper, uIn: soak }, t);
      }
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
    }
    G.mip(t);
    this[{ A: 'hasA', B: 'hasB', LA: 'liveA', LB: 'liveB' }[which]] = 1;
  }
  // set text as a texture. What is on a living layer is painted again for every moment, so its picture is kept
  lettered(canvas, which) {
    if (which.length < 2) return (this.wt = this.picture(canvas, this.wt));
    const had = (this.kept ||= {});
    if (had.canvas !== canvas) Object.assign(had, { canvas, picture: this.picture(canvas, had.picture) });
    return had.picture;
  }
  // writing that lets go of the paper all at once: from now on it is ink in the water
  loosen(sheets, words) {
    const { G, gl } = this,
      t = this.D.a;
    G.onto(t);
    for (const s of sheets) this.paint.draw(s, [this.w, this.h], t.w / this.w, 1e6, this.paper);
    if (this.wp && words.length) {
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MAX);
      for (const [cv] of words)
        G.pass(this.wp, { uW: this.lettered(cv, 'dye'), uPaper: this.paper, uIn: 1 }, t);
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
    }
    G.mip(t);
  }
  trade() {
    [this.A, this.B, this.LA, this.LB, this.hasA, this.hasB, this.liveA, this.liveB] = [
      this.B,
      this.A,
      this.LB,
      this.LA,
      this.hasB,
      this.hasA,
      this.liveB,
      this.liveA,
    ];
  }
  picture(cv, old) {
    const gl = this.gl,
      t = old || gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    for (const [a, b] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, a, b);
    return t;
  }
  // x, y in px from the top left; r in px
  drop(x, y, r, c, k = 1, force = 1) {
    this.drops.push({ x: x / this.w, y: 1 - y / this.h, r: r / this.h, c, k, f: force });
  }
  poke(x, y, dx, dy, r) {
    this.pokes.push({ x: x / this.w, y: 1 - y / this.h, r: r / this.h, dx: dx / this.h, dy: -dy / this.h });
  }
  ring(x, y, s = 1) {
    this.rings.unshift({ x: x / this.w, y: 1 - y / this.h, t: 0, s });
    this.rings.length = Math.min(6, this.rings.length);
  }
  mark(sheet, bare) {
    const t = bare ? this.A : this.Pd.a;
    this.G.onto(t);
    this.paint.draw(sheet, [this.w, this.h], t.w / this.w, 1e6, this.paper);
    if (bare) this.G.mip(t);
  }
  step(dt) {
    const G = this.G,
      P = this.P,
      asp = this.asp,
      d = this.drops.splice(0, 8),
      pk = this.pokes.splice(0, 8),
      pad = (a, n) => {
        while (a.length < n) a.push(0);
        return new Float32Array(a);
      };
    this.time += dt;
    const base = {
        asp,
        uTau: this.tau,
        uT: this.time,
        uFlow: this.flow,
        uBlast: this.blast,
        uFlip: (this.fall ?? 1) < 0 ? 1 : 0,
      },
      vp = [1 / this.V.a.w, 1 / this.V.a.h],
      drops = pad(
        d.flatMap((q) => [q.x, q.y, q.r, q.f]),
        32,
      ),
      cols = pad(
        d.flatMap((q) => [...q.c, q.k]),
        32,
      ),
      floating = this.tau > 0.001 && this.tau < 0.999;
    const moving = Math.abs(this.tau - this.last) / Math.max(dt, 0.001);
    this.pour =
      (this.pour || 0) +
      (Math.min(1.4, moving) * Math.sign(this.tau - this.last || 1) - (this.pour || 0)) * Math.min(1, dt * 5);
    G.pass(
      P.vel,
      {
        ...base,
        px: vp,
        uV: this.V.a,
        uD: this.D.a,
        dt,
        uPour: this.pour,
        uFall: this.fall ?? 1,
        uDrop: drops,
        uPoke: pad(
          pk.flatMap((q) => [q.x, q.y, q.r, 1]),
          32,
        ),
        uPush: pad(
          pk.flatMap((q) => [q.dx, q.dy]),
          16,
        ),
      },
      this.V.b,
    );
    this.V.swap();
    G.pass(P.div, { ...base, px: vp, uV: this.V.a }, this.Dv);
    for (let i = 0; i < (this.quick ? 12 : 22); i++) {
      G.pass(P.prs, { ...base, px: vp, uP: this.Pr.a, uDv: this.Dv }, this.Pr.b);
      this.Pr.swap();
    }
    G.pass(P.sub, { ...base, px: vp, uP: this.Pr.a, uV: this.V.a }, this.V.b);
    this.V.swap();
    if (floating) G.pass(P.map, { ...base, uSeed: this.seed }, this.M);
    const dp = [1 / this.D.a.w, 1 / this.D.a.h],
      sink = this.sink ?? 0.16;
    G.pass(
      P.dye,
      {
        ...base,
        px: dp,
        uV: this.V.a,
        uD: this.D.a,
        uA: this.A,
        uB: this.B,
        uM: this.M,
        uPd: this.Pd.a,
        dt,
        uLast: this.last,
        uFade: this.fade ?? 0.32,
        uSink: sink,
        uClear: (this.rinse ?? 0) * (this.lag ?? 1),
        uDrop: drops,
        uCol: cols,
      },
      this.D.b,
    );
    this.D.swap();
    G.mip(this.D.a);
    G.pass(
      P.soak,
      {
        ...base,
        px: [1 / this.Pd.a.w, 1 / this.Pd.a.h],
        uPd: this.Pd.a,
        uD: this.D.a,
        uPaper: this.paper,
        dt,
        uSink: sink,
        uK: this.w / this.Pd.a.w,
        uLast: this.last,
        uKeep: (this.keep ?? 0.02) * (this.lag ?? 1),
      },
      this.Pd.b,
    );
    this.Pd.swap();
    this.last = this.tau;
    for (const r of this.rings) r.t += dt;
  }
  show() {
    const G = this.G,
      P = this.P,
      base = {
        asp: this.asp,
        uTau: this.tau,
        uT: this.time,
        uFlow: this.flow,
        uBlast: this.blast,
        uReserve: this.reserve,
      };
    G.pass(
      P.mixd,
      {
        ...base,
        uA: this.A,
        uB: this.B,
        uLA: this.LA,
        uLB: this.LB,
        uLiveA: this.liveA,
        uLiveB: this.liveB,
        uM: this.M,
        uD: this.D.a,
        uPd: this.Pd.a,
        uPaper: this.paper,
        uK: this.k,
        uHasA: this.hasA,
        uHasB: this.hasB,
      },
      this.I,
    );
    G.mip(this.I);
    const r = new Float32Array(24);
    this.rings.forEach((q, i) => {
      r.set([q.x, q.y, q.t, q.s * Math.max(0, 1 - q.t / 2.2)], i * 4);
    });
    G.pass(
      P.show,
      {
        ...base,
        uI: this.I,
        uPaper: this.paper,
        uV: this.V.a,
        uD: this.D.a,
        uK: this.k,
        uGain: this.gain ?? 1,
        uRing: r,
        uRes: [this.I.w, this.I.h],
        uTint: this.tint,
      },
      null,
    );
  }
}
