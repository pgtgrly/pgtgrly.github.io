// The hall's own light. Lamps stand at even steps, so the shader only ever has to ask for the nearest ones, however long the hall is.
import * as T from './kit/three.min.js';

export const BAY = 2.4, WIDE = 15, ROWS = 19, RH = .3, Y0 = .62, Y1 = Y0 + ROWS * RH, UP0 = Y1 + .62, UPROWS = 10, UP1 = UP0 + UPROWS * RH, TOP = UP1 + .5; // metres
export const U = { uT: { value: 0 }, uLan: { value: new T.Vector4(6, 7.6, 1, 1) }, uFlash: { value: 0 }, uDim: { value: 1 }, uCat: { value: 0 }, uBlast: { value: new T.Vector4(0, 0, 0, 99) }, uDoor: { value: 0 }, uUp: { value: .45 }, uOff: { value: new T.Vector4(-999, -999, -999, -999) } };
const f = v => v.toFixed(4);
export const LIGHT = `
uniform float uT,uFlash,uDim,uDoor,uUp;uniform vec4 uLan,uOff;
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=dot(i,vec3(1.,57.,113.));vec4 a=fract(sin(vec4(n,n+1.,n+57.,n+58.))*43758.5453),b=fract(sin(vec4(n+113.,n+114.,n+170.,n+171.))*43758.5453);vec4 m=mix(a,b,f.z);vec2 k=mix(m.xz,m.yw,f.x);return mix(k.x,k.y,f.y);}
float isOn(float k){return any(lessThan(abs(uOff-k),vec4(.5)))?0.:1.;}
// one small light: colour, and a highlight that depends on how rough the thing is
void add(vec3 L,vec3 C,float fall,vec3 N,vec3 V,float r,inout vec3 d,inout vec3 s){float q=dot(L,L);vec3 l=L/sqrt(q);float nl=max(dot(N,l),0.),a=1./(1.+q*fall);vec3 H=normalize(l+V);float n=max(dot(N,H),0.),r2=r*r*r*r,k=n*n*(r2-1.)+1.;d+=C*a*nl;s+=C*a*nl*min(r2/(k*k),16.)*.085;}
const vec3 WARM=vec3(1.,.56,.235),PEARL=vec3(1.,.68,.37);
/* W a place, N which way it faces, lip how far down into a shelf it is: x depth behind the edge, y distance to the board above */
void lamps(vec3 W,vec3 N,vec3 V,float r,vec2 lip,out vec3 d,out vec3 s){d=vec3(0.);s=vec3(0.);bool far=W.z>${f(WIDE / 2)};float up=step(${f(Y1 + .35)},W.y),ly=mix(${f(Y1 + .03)},${f(UP1 + .12)},up),lz=.92,b=floor(W.x/${f(BAY)});
for(float i=-1.;i<1.5;i++){vec3 P=vec3((b+i+.5)*${f(BAY)},ly,far?${f(WIDE)}-lz:lz);float o=isOn(b+i+(far?1000.:0.)+up*5000.),fl=.94+.06*sin(uT*(3.+h1(b+i)*4.)+b+i);vec3 L=P-W;float el=L.y/max(abs(L.z),.05),sh=lip.x<=0.?1.:smoothstep(0.,.035,lip.y-lip.x*max(el,0.));float cone=(1.-up*uUp)*pow(clamp(dot(normalize(L),normalize(vec3(0.,.86,far?-.5:.5))),0.,1.),1.6);add(L,WARM*3.6*o*fl*cone*sh,.42,N,V,r,d,s);}
float g=floor(W.x/9.6);for(float i=0.;i<1.5;i++){float k=g+(fract(W.x/9.6)>.5?i:i-1.)+.5;vec3 L=vec3(k*9.6,8.7,${f(WIDE / 2)})-W;float el=L.y/max(abs(L.z),.05),sh=lip.x<=0.?1.:smoothstep(-.01,.05,lip.y-lip.x*max(el,0.));add(L,PEARL*4.4*sh,.055,N,V,r,d,s);}
float t=floor(W.x/4.8);for(float i=0.;i<1.5;i++){float k=t+(fract(W.x/4.8)>.5?i:i-1.)+.5;vec3 L=vec3(k*4.8,1.27,${f(WIDE / 2)})-W;add(L,vec3(1.,.62,.27)*1.5,1.1,N,V,r,d,s);}
add(uLan.xyz-W,vec3(1.,.5,.16)*5.*uLan.w,.5,N,V,r,d,s);d*=uDim;s*=uDim;
float sky=smoothstep(1.,${f(TOP)},W.y);d+=vec3(.05,.085,.17)*(max(N.y*.6+.4,0.))*(.12+sky*.9)*(1.+uFlash*22.);s+=vec3(.05,.085,.17)*pow(max(dot(reflect(-V,N),vec3(0.,1.,0.)),0.),4.)*sky*(1.+uFlash*14.);d+=vec3(.052,.026,.012)*uDim;}
`;
// what a shiny floor would see: the lit wall, the lamps, the glass overhead
export const MIRROR = `vec3 seen(vec3 W,vec3 R,float r){float tz=R.z<0.?-W.z/R.z:(${f(WIDE)}-W.z)/R.z;tz=clamp(tz,0.,90.);vec3 P=W+R*tz;if(P.y>${f(TOP)}||R.y>.96)return vec3(.006,.011,.024)*(1.+uFlash*18.);float bx=fract(P.x/${f(BAY)})-.5,wash=exp(-bx*bx*(5.+6.*r))*exp(-max(${f(Y1)}-P.y,0.)*.42)*step(P.y,${f(Y1 + .2)});vec3 c=vec3(.16,.066,.024)*(wash*1.6+.16)*uDim;float bl=exp(-(bx*bx*${f(BAY * BAY)}+pow(P.y-${f(Y1 - .06)},2.))*mix(42.,6.,r));c+=WARM*2.6*bl*uDim;float gx=(fract(P.x/9.6)-.5)*9.6;vec3 Q=W+R*(${f(WIDE / 2)}-W.z)/(abs(R.z)<1e-3?1e-3:R.z);float tx=(fract(Q.x/9.6)-.5)*9.6;if((${f(WIDE / 2)}-W.z)*R.z>0.)c+=PEARL*3.*exp(-(tx*tx+pow(Q.y-8.7,2.))*mix(9.,2.,r))*uDim;return c*exp(-tz*.018);}`;
export const FOG = `vec3 air(vec3 c,vec3 W,vec3 E){float d=length(W-E);vec3 a=mix(vec3(.026,.0135,.0085),vec3(.012,.016,.03),smoothstep(4.,13.,W.y))*(.35+.65*uDim)*(1.+uFlash*3.);return mix(c,a,1.-exp(-d*.021));}`;

/* every solid thing in the hall. vert may move p and n; frag sets c (linear), r (rough), m (metal), e (glow) and may set lip */
export function hall({ vhead = '', vert = '', fhead = '', frag = '', uniforms = {}, side = T.FrontSide, transparent = false, key = '', colours = false, blend }) {
  const m = new T.ShaderMaterial({ side, transparent, vertexColors: colours, depthWrite: !transparent, uniforms: { ...U, ...uniforms }, vertexShader: `varying vec3 vW,vN,vP;varying vec2 vT;
#ifdef USE_COLOR
varying vec3 vC;
#endif
${LIGHT.split('\n').slice(1, 4).join('\n')}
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
vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*n;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: `varying vec3 vW,vN,vP;varying vec2 vT;
#ifdef USE_COLOR
varying vec3 vC;
#endif
${LIGHT}${MIRROR}${FOG}${fhead}
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 W=vW,V=normalize(cameraPosition-W),c=vec3(.5),e=vec3(0.);float r=.7,m=0.,A=1.,o=1.,rf=1.;vec2 lip=vec2(0.);
#ifdef USE_COLOR
c=vC;
#endif
{${frag}}
N=normalize(N);vec3 d,s;lamps(W,N,V,r,lip,d,s);float fr=pow(clamp(1.-dot(N,V),0.,1.),5.);vec3 F=mix(vec3(.04),c,m)+(1.-r)*(1.-m)*fr*.5;vec3 col=c*(1.-m)*d*o+s*mix(vec3(1.),c*9.,m)*(1.-r*.35)*o;col+=seen(W,reflect(-V,N),r)*F*(1.-r)*(1.-r)*2.2*o*rf;col+=e;col=air(col,W,cameraPosition);gl_FragColor=vec4(col,A);}` });
  if (blend) m.blending = blend; m.customProgramCacheKey = () => key + vert.length + frag.length; return m;
}
