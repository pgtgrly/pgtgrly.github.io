/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The library's own light. Lamps stand at even steps, so the shader only ever has to ask for the nearest ones, however long the wall is.
import * as T from './kit/three.min.js';

export const BAY = 2.4,
  WIDE = 15,
  ROWS = 19,
  RH = 0.3,
  Y0 = 0.62,
  Y1 = Y0 + ROWS * RH,
  UP0 = Y1 + 0.62,
  UPROWS = 10,
  UP1 = UP0 + UPROWS * RH,
  TOP = UP1 + 0.5; // metres
export const TALL = 31,
  YT = Y0 + TALL * RH,
  XE = 24,
  TX = 19.2,
  TZ = 19.2,
  TR = 3.6,
  TROWS = 78,
  TTOP = Y0 + TROWS * RH,
  SPLIT = 9.6; // tall walls, the end of the hall, the tower beside it, and where the north wall turns tall
export const U = {
  uT: { value: 0 },
  uLan: { value: new T.Vector4(6, 7.6, 1, 1) },
  uFlash: { value: 0 },
  uDim: { value: 1 },
  uBlast: { value: new T.Vector4(0, 0, 0, 99) },
  uClr: { value: [0, 0, 0, 0, 0] },
  uDoor: { value: 0 },
  uUp: { value: 0.45 },
  uZc: { value: [0, 1, 2, 3, 4].map(() => new T.Vector4(0, -99, 0, 0)) },
  uZh: { value: [0, 1, 2, 3, 4].map(() => new T.Vector4(1, 1, 1, 1)) },
};
const f = (v) => v.toFixed(4);
// MODE 0: the hall and everything in it. 1: the end wall. 2: the tower. 3: a book on the wing, which has to work out where it is
export const LIGHT = `
uniform float uT,uFlash,uDim,uDoor,uUp;uniform vec4 uLan,uZc[5],uZh[5];
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=dot(i,vec3(1.,57.,113.));vec4 a=fract(sin(vec4(n,n+1.,n+57.,n+58.))*43758.5453),b=fract(sin(vec4(n+113.,n+114.,n+170.,n+171.))*43758.5453);vec4 m=mix(a,b,f.z);vec2 k=mix(m.xz,m.yw,f.x);return mix(k.x,k.y,f.y);}
// one small light: colour, and a highlight that depends on how rough the thing is
void add(vec3 L,vec3 C,float fall,vec3 N,vec3 V,float r,inout vec3 d,inout vec3 s){float q=dot(L,L);vec3 l=L/sqrt(q);float nl=max(dot(N,l),0.),a=1./(1.+q*fall);vec3 H=normalize(l+V);float n=max(dot(N,H),0.),r2=r*r*r*r,k=n*n*(r2-1.)+1.;d+=C*a*nl;s+=C*a*nl*min(r2/(k*k),16.)*.085;}
const vec3 WARM=vec3(1.,.56,.235),PEARL=vec3(1.,.68,.37),FLOOD=vec3(1.,.63,.32);
float under(vec3 L,vec2 lip,float k){float el=L.y/max(abs(L.z),.05);return lip.x<=0.?1.:smoothstep(0.,.035,lip.y-lip.x*max(el,0.)*k);}
// Q a place as one wall sees it: along, up, out. tall is a wall with no gallery, washed from the cornice and from the floor
void wall(vec3 Q,vec3 n,vec3 v,float r,vec2 lip,float tall,inout vec3 d,inout vec3 s){float b=floor(Q.x/${f(BAY)}),up=tall>.5?1.:step(${f(Y1 + 0.35)},Q.y),ly=tall>.5?${f(YT + 0.06)}:mix(${f(Y1 + 0.03)},${f(UP1 + 0.12)},up);
for(float i=-1.;i<1.5;i++){vec3 L=vec3((b+i+.5)*${f(BAY)},ly,.92)-Q;float fl=.94+.06*sin(uT*(3.+h1(b+i)*4.)+b+i),cone=(tall>.5?.62:1.-up*uUp)*pow(clamp(dot(normalize(L),normalize(vec3(0.,.86,.5))),0.,1.),1.6);add(L,WARM*3.6*fl*cone*under(L,lip,1.),.42,n,v,r,d,s);}
if(tall>.5){vec3 L=vec3(0.,${f(YT + 0.5)},4.4)-vec3(0.,Q.y,Q.z);add(L,FLOOD*1.35*under(L,lip,.8),.026,n,v,r,d,s);L=vec3(0.,.1,2.3)-vec3(0.,Q.y,Q.z);add(L,FLOOD*.7,.12,n,v,r,d,s);}}
void middle(vec3 W,vec3 N,vec3 V,float r,vec2 lip,inout vec3 d,inout vec3 s){float g=floor(W.x/9.6);for(float i=0.;i<1.5;i++){float k=g+(fract(W.x/9.6)>.5?i:i-1.)+.5;if(k*9.6>${f(XE)})continue;vec3 L=vec3(k*9.6,8.7,${f(WIDE / 2)})-W;add(L,PEARL*4.4*under(L,lip,.8),.055,N,V,r,d,s);}
float t=floor(W.x/4.8);for(float i=0.;i<1.5;i++){float k=t+(fract(W.x/4.8)>.5?i:i-1.)+.5;vec3 L=vec3(k*4.8,1.27,${f(WIDE / 2)})-W;add(L,vec3(1.,.62,.27)*1.5,1.1,N,V,r,d,s);}}
// the tower folds onto one of its walls: brass lamps up the posts, four to a floor
void tower(vec3 W,vec3 N,vec3 V,float r,vec2 lip,inout vec3 d,inout vec3 s){vec2 c=W.xz-vec2(${f(TX)},${f(TZ)});bool e=abs(c.x)>abs(c.y);float a=e?c.x:c.y,k=a<0.?-1.:1.;vec3 Q=vec3(e?c.y:c.x,W.y,${f(TR)}-abs(a)),n=vec3(e?N.z:N.x,N.y,-k*(e?N.x:N.z)),v=vec3(e?V.z:V.x,V.y,-k*(e?V.x:V.z));float j=floor((Q.y-2.9)/3.6);
for(float i=0.;i<1.5;i++)for(float x=-1.;x<1.5;x+=2.){vec3 L=vec3(x*1.2,2.9+(j+i)*3.6,.44)-Q;float fl=.93+.07*sin(uT*(3.+h1(j+i+x*7.)*4.)+j*2.+x);add(L,WARM*2.3*fl*under(L,lip,.6),.34,n,v,r,d,s);}
d+=vec3(.12,.062,.03)*uDim*exp(-W.y*.03);float up=W.y/${f(TTOP)};d+=vec3(.05,.085,.17)*(.25+1.6*up*up*up)*(1.+uFlash*16.)*max(N.y*.5+.6,0.);}
/* W a place, N which way it faces, lip how far down into a shelf it is: x depth behind the edge, y distance to the board above */
float zk=1.;void lamps(vec3 W,vec3 N,vec3 V,float r,vec2 lip,out vec3 d,out vec3 s){d=vec3(0.);s=vec3(0.);
#if MODE==2
tower(W,N,V,r,lip,d,s);
#elif MODE==1
wall(vec3(W.z,W.y,${f(XE)}-W.x),vec3(N.z,N.y,-N.x),vec3(V.z,V.y,-V.x),r,lip,1.,d,s);middle(W,N,V,r,lip,d,s);
#else
#if MODE==3
if(W.z>${f(WIDE + 0.3)})tower(W,N,V,r,lip,d,s);else if(${f(XE)}-W.x<min(min(W.z,${f(WIDE)}-W.z),1.5)){wall(vec3(W.z,W.y,${f(XE)}-W.x),vec3(N.z,N.y,-N.x),vec3(V.z,V.y,-V.x),r,lip,1.,d,s);middle(W,N,V,r,lip,d,s);}else{
#else
{
#endif
bool far=W.z>${f(WIDE / 2)};wall(far?vec3(-W.x,W.y,${f(WIDE)}-W.z):W,far?vec3(-N.x,N.y,-N.z):N,far?vec3(-V.x,V.y,-V.z):V,r,lip,far||W.x>${f(SPLIT)}?1.:0.,d,s);middle(W,N,V,r,lip,d,s);}
#endif
add(uLan.xyz-W,vec3(1.,.5,.16)*5.*uLan.w,.5,N,V,r,d,s);d*=uDim;s*=uDim;
#if MODE!=2
float sky=smoothstep(1.,${f(TOP)},W.y);d+=vec3(.05,.085,.17)*(max(N.y*.6+.4,0.))*(.12+sky*.9)*(1.+uFlash*22.);s+=vec3(.05,.085,.17)*pow(max(dot(reflect(-V,N),vec3(0.,1.,0.)),0.),4.)*sky*(1.+uFlash*14.);
#endif
d+=vec3(.052,.026,.012)*uDim;for(int i=0;i<5;i++){vec3 q=abs(W-uZc[i].xyz)-uZh[i].xyz;float z=1.-uZc[i].w*smoothstep(uZh[i].w,0.,length(max(q,0.)));d*=z;s*=z;zk*=z;s=mix(min(s,vec3(.02)),s,smoothstep(.12,.6,z));}}
`;
// the numbers and noise a vertex shader may want too
export const NOISE = LIGHT.split('\n').slice(1, 4).join('\n');
// what a shiny floor would see: the lit wall, the lamps, the glass overhead
export const MIRROR = `vec3 seen(vec3 W,vec3 R,float r){float tz=R.z<0.?-W.z/R.z:(${f(WIDE)}-W.z)/R.z;tz=clamp(tz,0.,90.);vec3 P=W+R*tz;if(P.y>${f(TOP)}||R.y>.96)return vec3(.006,.011,.024)*(1.+uFlash*18.);float bx=fract(P.x/${f(BAY)})-.5,wash=exp(-bx*bx*(5.+6.*r))*exp(-max(${f(Y1)}-P.y,0.)*.42)*step(P.y,${f(Y1 + 0.2)});vec3 c=vec3(.16,.066,.024)*(wash*1.6+.16)*uDim;float bl=exp(-(bx*bx*${f(BAY * BAY)}+pow(abs(P.y-${f(Y1 - 0.06)}),2.))*mix(42.,6.,r));c+=WARM*2.6*bl*uDim;float gx=(fract(P.x/9.6)-.5)*9.6;vec3 Q=W+R*(${f(WIDE / 2)}-W.z)/(abs(R.z)<1e-3?1e-3:R.z);float tx=(fract(Q.x/9.6)-.5)*9.6;if((${f(WIDE / 2)}-W.z)*R.z>0.)c+=PEARL*3.*exp(-(tx*tx+pow(abs(Q.y-8.7),2.))*mix(9.,2.,r))*uDim;return c*exp(-tz*.018);}`;
export const FOG = `vec3 air(vec3 c,vec3 W,vec3 E){float d=length(W-E);vec3 a=mix(vec3(.026,.0135,.0085),vec3(.012,.016,.03),smoothstep(4.,13.,W.y))*(.35+.65*uDim)*(1.+uFlash*3.);return mix(c,a,1.-exp(-d*.021));}`;

/* every solid thing in the hall. vert may move p and n; frag sets c (linear), r (rough), m (metal), e (glow) and may set lip */
export function hall({
  vhead = '',
  vert = '',
  fhead = '',
  frag = '',
  uniforms = {},
  side = T.FrontSide,
  transparent = false,
  key = '',
  colours = false,
  blend,
  mode = 0,
  after = '',
}) {
  const m = new T.ShaderMaterial({
    side,
    transparent,
    vertexColors: colours,
    depthWrite: !transparent,
    uniforms: { ...U, ...uniforms },
    vertexShader: `varying vec3 vW,vN,vP;varying vec2 vT;
#ifdef USE_COLOR
varying vec3 vC;
#endif
${NOISE}
${vhead}
void main(){vec3 p=position,n=normal;vT=uv;vP=position;
#ifdef USE_COLOR
vC=color;
#endif
mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=modelMatrix*instanceMatrix;
#endif
{${vert}}
vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*n;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `#define MODE ${mode}
varying vec3 vW,vN,vP;varying vec2 vT;
#ifdef USE_COLOR
varying vec3 vC;
#endif
${LIGHT}${MIRROR}${FOG}${fhead}
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 W=vW,V=normalize(cameraPosition-W),c=vec3(.5),e=vec3(0.);float r=.7,m=0.,A=1.,o=1.,rf=1.,sp=1.;vec2 lip=vec2(0.);
#ifdef USE_COLOR
c=vC;
#endif
{${frag}}
N=normalize(N);vec3 d,s;lamps(W,N,V,r,lip,d,s);${after}float fr=pow(clamp(1.-dot(N,V),0.,1.),5.);vec3 F=mix(vec3(.04),c,m)+(1.-r)*(1.-m)*fr*.5;vec3 col=c*(1.-m)*d*o+s*mix(vec3(sp),c*9.,m)*pow(max(1.-r,0.),1.2)*1.6*o;col+=seen(W,reflect(-V,N),r)*F*(1.-r)*(1.-r)*2.2*o*rf*zk*zk;col+=e;col=air(col,W,cameraPosition);gl_FragColor=vec4(col,A);}`,
  });
  if (blend) m.blending = blend;
  m.customProgramCacheKey = () => key + mode + vert.length + frag.length;
  return m;
}
