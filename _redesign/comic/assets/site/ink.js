// The press. Scenes are modelled in the round, but nothing is shaded: each panel is drawn as an inker would, with swelling contour lines, solid blacks that
// feather out into strokes, and three flat colours laid down as dots, each plate a little out of place, on cheap paper.
import * as T from './kit/three.min.js';

const V2 = (x, y) => new T.Vector2(x, y),
  N = `float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),f.x),f.y);}`;
/* tints as printers give them: ink(100, 25, 0) is all cyan and a quarter magenta */
export const tint = (c, m, y) => [c / 100, m / 100, y / 100];
let ids = 1;
export const newId = () => (ids = (ids % 97) + 1);
// dark: how far it falls into black by itself. line: how heavy its outline is. axis: which way the hatching runs round it
export function P(g, c, { dark = 0, line = 1, axis = [0, 1, 0], id = newId(), flat = 0, freq = 1 } = {}) {
  const p = g.attributes.position,
    n = p.count,
    C = new Float32Array(n * 3),
    I = new Float32Array(n * 4),
    H = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    C.set(c, i * 3);
    I.set([dark, line, id > 97 ? (id % 97) + 1 : id, flat], i * 4);
    H[i] = (p.getX(i) * axis[0] + p.getY(i) * axis[1] + p.getZ(i) * axis[2]) * freq;
  }
  g.setAttribute('aC', new T.BufferAttribute(C, 3));
  g.setAttribute('aI', new T.BufferAttribute(I, 4));
  g.setAttribute('aH', new T.BufferAttribute(H, 1));
  return g;
}
export function merge(L) {
  const n = L.reduce((a, g) => a + g.attributes.position.count, 0),
    o = new T.BufferGeometry(),
    A = { position: 3, normal: 3, aC: 3, aI: 4, aH: 1 },
    ix = [];
  for (const [k, s] of Object.entries(A)) {
    const b = new Float32Array(n * s);
    let q = 0;
    for (const g of L) {
      b.set(g.attributes[k].array, q);
      q += g.attributes[k].array.length;
    }
    o.setAttribute(k, new T.BufferAttribute(b, s));
  }
  let q = 0;
  for (const g of L) {
    const c = g.attributes.position.count;
    if (g.index) for (const i of g.index.array) ix.push(i + q);
    else for (let i = 0; i < c; i++) ix.push(i + q);
    q += c;
  }
  o.setIndex(ix);
  return o;
}

const S = {
  uSun: { value: new T.Vector3(0.5, 0.8, 0.6) },
  uLM: { value: new T.Matrix4() },
  tS: { value: null },
  uShade: { value: 1 },
  uT: { value: 0 },
  uHz: { value: 26 },
};
/* one material for everything. frag may change c (cyan, magenta, yellow), K (black drawn on), t (light), dark and hatch h; vert may move p */
export function pen({
  frag = '',
  head = '',
  vert = '',
  vhead = '',
  uniforms = {},
  side = T.DoubleSide,
  out = 0,
} = {}) {
  const m = new T.ShaderMaterial({
    side,
    glslVersion: '300 es',
    uniforms: { ...S, uOut: { value: out }, ...uniforms },
    vertexShader: `in vec3 aC;in vec4 aI;in float aH;out vec3 vC,vN,vW,vP,vE;out vec4 vI;out float vH;uniform float uT;${vhead}void main(){vec3 p=position,n=normal;mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=modelMatrix*instanceMatrix;
#endif
vC=aC;vI=aI;vH=aH;vP=position;{${vert}}vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*n;vec4 e=viewMatrix*w;vE=e.xyz;gl_Position=projectionMatrix*e;}`,
    fragmentShader: `precision highp float;precision highp sampler2D;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;layout(location=2) out vec4 oC;in vec3 vC,vN,vW,vP,vE;in vec4 vI;in float vH;uniform vec3 uSun;uniform mat4 uLM;uniform sampler2D tS;uniform float uShade,uOut,uT,uHz;${N}${head}
float lit(vec3 w,float nl){vec4 q=uLM*vec4(w,1.);vec3 s=q.xyz/q.w*.5+.5;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.)return 1.;float b=.0016+.004*(1.-nl),r=0.;for(int i=0;i<4;i++)r+=step(s.z-b,texture(tS,s.xy+(vec2(i&1,i>>1)-.5)/900.).x);return r*.25;}
void main(){vec3 Nn=normalize(vN),V=normalize(cameraPosition-vW),L=normalize(uSun),c=vC;if(dot(Nn,V)<0.)Nn=-Nn;float K=0.,dark=vI.x,h=vH,nl=dot(Nn,L),flt=vI.w,weight=vI.y,id=vI.z;float sh=mix(1.,lit(vW+Nn*.012,max(nl,0.)),uShade),t=.5+.5*nl;t=mix(min(t,.30+.12*nl),t,sh);
{${frag}}
vec3 H=normalize(L+V);float sp=pow(max(dot(Nn,H),0.),26.)*sh+.55*pow(1.-max(dot(Nn,V),0.),3.)*step(0.,dot(Nn,vec3(-L.x,.2,.2)));t=mix(t,sp,dark);t=mix(t,1.,flt);
float hz=h*uHz,f=length(vec2(dFdx(hz),dFdy(hz)))+1e-6,k=exp2(floor(log2(.17/f)+.5));float tri=abs(fract(hz*k)-.5)*2.;tri=1.-tri;
vec3 ve=normalize(mat3(viewMatrix)*Nn);oA=vec4(clamp(c,0.,1.),clamp(K,0.,1.));oB=vec4(ve.xy,-vE.z,id+uOut*100.);oC=vec4(clamp(t,0.,1.),1.-tri,weight*.33,1.);}`,
  });
  m.defaultAttributeValues = { aC: [0, 0, 0], aI: [0, 1, 1, 0], aH: [0] };
  return m;
}

const QV = 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  INKS = `const vec3 IC=vec3(.03,.60,.79),IM=vec3(.90,.13,.42),IY=vec3(1.,.83,.10),IK=vec3(.085,.075,.085);`;
export class Press {
  constructor(canvas) {
    const r = (this.r = new T.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
      stencil: false,
    }));
    r.autoClear = false;
    r.outputColorSpace = T.LinearSRGBColorSpace;
    r.toneMapping = T.NoToneMapping;
    r.setClearColor(0, 0);
    r.info.autoReset = false;
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.qs = new T.Scene();
    this.qs.add(this.quad);
    this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.tris = this.calls = 0;
    this.boil = 0;
    this.lc = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 30);
    this.sm = new T.WebGLRenderTarget(1024, 1024, {
      depthTexture: new T.DepthTexture(1024, 1024, T.UnsignedIntType),
      magFilter: T.NearestFilter,
      minFilter: T.NearestFilter,
    });
    S.tS.value = this.sm.depthTexture;
    this.dm = new T.ShaderMaterial({
      side: T.DoubleSide,
      vertexShader:
        'void main(){mat4 M=modelMatrix;\n#ifdef USE_INSTANCING\nM=modelMatrix*instanceMatrix;\n#endif\ngl_Position=projectionMatrix*viewMatrix*M*vec4(position,1.);}',
      fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
    });
    const U = (this.U = {
      tA: { value: null },
      tB: { value: null },
      tC: { value: null },
      uRes: { value: V2(1, 1) },
      uFull: { value: V2(1, 1) },
      uOrg: { value: V2(0, 0) },
      uS: { value: 1 },
      uSeed: { value: 0 },
      uPitch: { value: 4.4 },
      uLine: { value: 2.2 },
      uP: { value: Array.from({ length: 32 }, () => V2(0, 0)) },
      uN: { value: [4, 0, 0, 0, 0, 0] },
      uSt: { value: [1, 1, 1, 1, 1, 1] },
      uB: { value: V2(0.26, 0.5) },
      uNight: { value: 0 },
      uInk: { value: new T.Vector4(1, 1, 1, 1) },
      uBorder: { value: 1.7 },
    });
    this.mInk = new T.ShaderMaterial({
      glslVersion: '300 es',
      depthTest: false,
      depthWrite: false,
      uniforms: U,
      vertexShader: QV,
      fragmentShader: `precision highp float;precision highp sampler2D;out vec4 o;uniform sampler2D tA,tB,tC;uniform vec2 uRes,uFull,uOrg,uB,uP[32];uniform int uN[6];uniform float uSt[6];uniform vec4 uInk;uniform float uS,uSeed,uPitch,uLine,uNight,uBorder;${N}${INKS}
float poly(vec2 p,int a,int n){float d=1e9,s=1.;vec2 q=uP[a+n-1];for(int i=0;i<n;i++){vec2 v=uP[a+i],e=q-v,w=p-v,b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(p.y>=v.y,p.y<q.y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s=-s;q=v;}return s*sqrt(d);}
float dots(vec2 p,float a,float cov){if(cov<.02)return 0.;if(cov>.97)return 1.;float s=sin(a),c=cos(a);vec2 q=mat2(c,-s,s,c)*p/uPitch;float e=.62/(uPitch*uS)*1.6;if(cov<.62){float r=sqrt(cov/3.1416);return smoothstep(r+e,r-e,length(fract(q)-.5));}float r=sqrt((1.-cov)/3.1416);return 1.-smoothstep(r+e,r-e,length(fract(q+.5)-.5));}
void main(){vec2 fp=gl_FragCoord.xy,p=vec2(fp.x,uRes.y-fp.y)/uS,pg=p+uOrg;vec2 wb=(vec2(vn(p*.031+uSeed),vn(p*.031+uSeed+40.))-.5)*2.1+(vec2(vn(p*.13+uSeed*3.),vn(p*.13+uSeed*3.+9.))-.5)*.8;
float d=1e9;vec2 pb=p+(vec2(vn(pg*.02),vn(pg*.02+7.))-.5)*2.6+(vn(pg*.16)-.5)*.7;int a=0;float stage=1.;for(int i=0;i<6;i++){int n=uN[i];if(n<3)break;float q=poly(pb,a,n);if(q<d){d=q;stage=uSt[i];}a+=n;}bool in0=d<0.;
vec2 uv=(fp+wb*uS)/uFull;vec4 B=texture(tB,uv),C=texture(tC,uv);bool brk=B.w>99.5;if(!in0&&!brk){B=vec4(0.,0.,1e3,0.);C=vec4(1.,1.,.33,1.);}
float dkside=smoothstep(.75,.2,C.r),R=uLine*uS*(.55+.85*vn(p*.045+3.))*(.8+.75*dkside)*max(C.b*3.,.25),hit=0.,cr=0.;vec3 n0=vec3(B.xy,sqrt(max(0.,1.-dot(B.xy,B.xy))));float slope=sqrt(1.-n0.z*n0.z)/max(n0.z,.12);
for(int i=0;i<20;i++){float r=sqrt((float(i)+.5)/20.)*R,g=float(i)*2.39996;vec2 of=vec2(cos(g),sin(g))*r;vec4 b=texture(tB,uv+of/uFull);if(!in0&&b.w<99.5)b=vec4(0.,0.,1e3,0.);float dz=abs(b.z-B.z),mn=min(b.z,B.z),al=mn*(.012+slope*r/uRes.y*1.9);float e=max(step(al,dz),step(.5,abs(b.w-B.w)));hit+=e;if(e<.5&&r<R*.75){vec3 n=vec3(b.xy,sqrt(max(0.,1.-dot(b.xy,b.xy))));cr+=step(dot(n,n0),.74);}}
float ln=max(smoothstep(.13,.30,hit/20.),smoothstep(.10,.26,cr/20.)*.96);vec4 A=texture(tA,uv);bool there=in0||brk;if(!there)A=vec4(0.);
float t=C.r+(vn(p*.42)-.5)*.07+(vn(p*.05+uSeed)-.5)*.05,half_=smoothstep(uB.y,uB.x,t),aa=.22;float K=there?smoothstep(half_*1.12+aa*.5,half_*1.12-aa*.5,C.g+.04)*smoothstep(.02,.1,half_):0.;
float ink=smoothstep(.22,.62,stage+(vn(p*.02)-.5)*.12-(p.x/uRes.x*uS)*.14),pen=smoothstep(.0,.3,stage+(vn(p*.017+5.)-.5)*.2-(p.y/uRes.y*uS)*.1)*(1.-ink);
float k=max(max(ln,K),A.a)*(.955+.045*vn(p*1.7));vec3 T=vec3(1.);
vec3 on=vec3(smoothstep(.78,.86,stage),smoothstep(.68,.76,stage),smoothstep(.58,.66,stage)),sl=1.-vec3(smoothstep(.78,1.,stage),smoothstep(.68,.92,stage),smoothstep(.58,.82,stage));
vec2 oc=vec2(-1.5,.8)+vec2(-22.,9.)*sl.x*sl.x,om=vec2(1.1,1.2)+vec2(17.,13.)*sl.y*sl.y,oy=vec2(.5,-1.1)+vec2(6.,-20.)*sl.z*sl.z;
#define PL(of) ((fp+wb*uS*.6+vec2(of.x,-of.y)*uS)/uFull)
vec4 b1=texture(tB,PL(oc)),b2=texture(tB,PL(om)),b3=texture(tB,PL(oy));vec2 s1=texture(tC,PL(oc)).rg;float sc=step(s1.x,.55);float c=texture(tA,PL(oc)).r+sc*.25,m=texture(tA,PL(om)).g+step(texture(tC,PL(om)).r,.42)*.25,y=texture(tA,PL(oy)).b;if(uNight>0.){c=min(1.,c+.5*uNight);m=min(1.,m*.8+.25*uNight);y*=1.-.5*uNight;}
if(!in0){c*=step(99.5,b1.w);m*=step(99.5,b2.w);y*=step(99.5,b3.w);}
float gr=.80+.2*vn(pg*.9)+.10*(vn(pg*.21)-.5);T*=mix(vec3(1.),IC,dots(pg+oc,.262,c)*on.x*gr*uInk.x);T*=mix(vec3(1.),IM,dots(pg+om,1.309,m)*on.y*gr*uInk.y);T*=mix(vec3(1.),IY,dots(pg+oy,0.,y)*on.z*min(1.,gr+.06)*uInk.z);
T*=mix(vec3(1.),IK,k*ink*uInk.w);if(pen>.01){float pl=0.;for(int j=0;j<2;j++){vec2 q=uv+(vec2(vn(p*.02+float(j)*9.),vn(p*.02+float(j)*17.+4.))-.5)*7.*uS/uFull;vec4 c0=texture(tB,q);float s=0.;for(int i=0;i<5;i++){vec4 b=texture(tB,q+vec2(cos(float(i)*1.256),sin(float(i)*1.256))*1.1*uS/uFull);s+=max(step(c0.z*.02+c0.z*.02,abs(b.z-c0.z)),step(.5,abs(b.w-c0.w)));}pl=max(pl,step(1.5,s)*(.5+.5*vn(p*.6)));}T*=mix(vec3(1.),vec3(.42,.66,.86),pl*pen*(there?1.:0.));}
float al=there?1.:max(ln,0.);float bw=uBorder*(.75+.5*vn(pg*.03+2.));if(uBorder>0.){float bl=smoothstep(bw+.7,bw-.4,abs(d))*(brk?0.:1.);T*=mix(vec3(1.),IK,bl*max(ink,pen*.35));al=max(al,bl);}
o=vec4(T,al);}`,
    });
    // the paper itself, baked once
    this.paper = new T.WebGLRenderTarget(512, 512, {
      wrapS: T.RepeatWrapping,
      wrapT: T.RepeatWrapping,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
    this.blit(
      new T.ShaderMaterial({
        depthTest: false,
        vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: `varying vec2 u;${N}float pn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(mod(i,n)),h2(mod(i+vec2(1,0),n)),f.x),mix(h2(mod(i+vec2(0,1),n)),h2(mod(i+vec2(1),n)),f.x),f.y);}void main(){float a=pn(u*8.,8.)*.5+pn(u*24.,24.)*.3+pn(u*90.,90.)*.2,f=pn(vec2(u.x*256.,u.y*40.),256.)*.5+pn(vec2(u.x*50.,u.y*220.),200.)*.5,g=h2(floor(u*512.));vec3 c=mix(vec3(.905,.858,.755),vec3(.945,.905,.815),a);c*=.965+.06*f;c-=.035*step(.985,g);float sp=smoothstep(.93,.97,pn(u*vec2(130.,60.),130.)*pn(u*vec2(40.,170.)+3.,170.)*1.22);c=mix(c,vec3(.62,.52,.40),sp*.5);gl_FragColor=vec4(c,1.);}`,
      }),
      this.paper,
    );
    const W = (this.W = {
      tT: { value: null },
      tP: { value: this.paper.texture },
      uRect: { value: new T.Vector4() },
      uView: { value: V2(1, 1) },
      uOrg: { value: V2() },
      uS: { value: 1 },
      uMode: { value: 0 },
      uTail: { value: new T.Vector4() },
      uSize: { value: V2(1, 1) },
      uCol: { value: new T.Vector3() },
      uPitch: this.U.uPitch,
      uSeed: { value: 0 },
      uShow: { value: 1 },
    });
    const vs =
        'uniform vec4 uRect;uniform vec2 uView;varying vec2 u,q;void main(){u=vec2(uv.x,uv.y);q=uRect.xy+vec2(uv.x,1.-uv.y)*uRect.zw;gl_Position=vec4(q.x/uView.x*2.-1.,1.-q.y/uView.y*2.,0.,1.);}',
      PA =
        'uniform sampler2D tP;uniform vec2 uOrg;varying vec2 u,q;vec3 paper(vec2 g){return texture2D(tP,g/430.).rgb;}';
    this.mLay = new T.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: W,
      vertexShader: vs,
      fragmentShader: `uniform sampler2D tT;${PA}void main(){vec4 t=texture2D(tT,u);gl_FragColor=vec4(paper(q+uOrg)*t.rgb,t.a);}`,
    });
    // balloons and captions: a shape, a tail, a pen line round it
    this.mSay = new T.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: W,
      vertexShader: vs,
      fragmentShader: `uniform vec2 uSize;uniform vec4 uTail,uRect;uniform vec3 uCol;uniform float uMode,uS,uPitch,uSeed,uShow;${PA}${N}${INKS}
float seg(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 e=b-a,w=p-a;float h=clamp(dot(w,e)/dot(e,e),0.,1.);return length(w-e*h)-mix(r0,r1,h);}
float dots(vec2 p,float a,float cov){if(cov<.02)return 0.;if(cov>.97)return 1.;float s=sin(a),c=cos(a);vec2 g=mat2(c,-s,s,c)*p/uPitch;float r=sqrt(cov/3.1416),e=1./(uPitch*uS);return smoothstep(r+e,r-e,length(fract(g)-.5));}
void main(){vec2 c=q-uRect.xy-uRect.zw*.5,g=q+uOrg;c+=(vec2(vn(g*.022+uSeed),vn(g*.022+9.+uSeed))-.5)*4.4+(vec2(vn(g*.1),vn(g*.1+5.))-.5)*1.1;float d;vec2 h=uSize*.5;if(uMode<.5){vec2 a=abs(c)/h;float ex=2.4+.55*min(3.,h.x/h.y);float k=max(pow(pow(a.x,ex)+pow(a.y,ex),1./ex),1e-3);d=(k-1.)/max(length(vec2(pow(a.x/k,ex-1.)/h.x,pow(a.y/k,ex-1.)/h.y)),1e-4);}else if(uMode<1.5){vec2 a=abs(c)-h;d=max(a.x,a.y);}else{float an=atan(c.y/h.y,c.x/h.x),sp=abs(fract(an*2.8648+h1(floor(an*2.8648)+7.)*.0)-.5)*2.;float k=length(c/h);d=(k-mix(.8,1.13,sp))*min(h.x,h.y);}
if(uTail.z>.5){vec2 m=uTail.xy*.42+vec2(-uTail.y,uTail.x)*.07;float a=seg(c,vec2(0.),m,uTail.w,uTail.w*.55),b=seg(c,m,uTail.xy,uTail.w*.55,.6);d=min(d,min(a,b));}
float w=1.55*(.7+.75*vn(g*.028+3.)),l=smoothstep(w+.6,w-.5,abs(d)),in_=smoothstep(.6,-.6,d);vec3 T=mix(vec3(1.),IC,dots(g,.262,uCol.x)*.85)*mix(vec3(1.),IM,dots(g,1.309,uCol.y)*.85)*mix(vec3(1.),IY,dots(g,0.,uCol.z)*.92);T=mix(T,IK,l);float sh=uMode>.5&&uMode<1.5?0.:0.;gl_FragColor=vec4(paper(g)*T,max(in_,l)*uShow);}`,
    });
  }
  blit(m, to) {
    this.quad.material = m;
    this.r.setRenderTarget(to);
    this.r.render(this.qs, this.qc);
  }
  size(w, h, s) {
    this.w = w;
    this.h = h;
    this.s = s;
    this.r.setPixelRatio(1);
    this.r.setSize(Math.round(w * s), Math.round(h * s), false);
  }
  /* draw one panel. v: { scene, cam, w, h (page pixels), m (how far things may stick out), polys, x, y (place on the page), stage, sun, span, at } */
  draw(v) {
    const r = this.r,
      s = v.s || this.s,
      W = Math.max(8, Math.round((v.w + v.m * 2) * s)),
      H = Math.max(8, Math.round((v.h + v.m * 2) * s));
    if (!v.tex || v.tex.width !== W || v.tex.height !== H) {
      v.tex?.dispose();
      v.tex = new T.WebGLRenderTarget(W, H, { depthBuffer: false });
    }
    let G = this.g;
    if (!G || G.width < W || G.height < H) {
      G?.dispose();
      G = this.g = new T.WebGLRenderTarget(Math.max(W, G?.width || 0), Math.max(H, G?.height || 0), {
        count: 3,
        type: T.UnsignedByteType,
        minFilter: T.NearestFilter,
        magFilter: T.NearestFilter,
        depthBuffer: true,
      });
      G.textures[1].type = T.HalfFloatType;
      G.textures[0].minFilter = G.textures[0].magFilter = T.LinearFilter;
    }
    G.viewport.set(0, 0, W, H);
    const c = v.cam;
    c.aspect = v.w / v.h;
    c.setViewOffset(v.w, v.h, -v.m, -v.m, v.w + v.m * 2, v.h + v.m * 2);
    c.updateProjectionMatrix();
    c.updateMatrixWorld(true);
    const sun = v.sun || [0.5, 0.8, 0.6],
      sp = v.span || 3.2,
      at = v.at || [0, 1, 0],
      L = this.lc;
    S.uSun.value.set(...sun).normalize();
    L.left = L.bottom = -sp;
    L.right = L.top = sp;
    L.position
      .copy(S.uSun.value)
      .multiplyScalar(12)
      .add(S.uAt.value.set(...at));
    L.lookAt(S.uAt.value);
    L.near = 1;
    L.far = 26;
    L.updateProjectionMatrix();
    L.updateMatrixWorld(true);
    S.uLM.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse.copy(L.matrixWorld).invert());
    S.uShade.value = v.shade ?? 1;
    r.info.reset();
    v.scene.overrideMaterial = this.dm;
    const hid = [];
    v.scene.traverseVisible((o) => {
      if (o.userData.noCast) {
        hid.push(o);
      }
    });
    hid.forEach((o) => {
      o.visible = false;
    });
    r.setRenderTarget(this.sm);
    r.clear();
    r.render(v.scene, L);
    v.scene.overrideMaterial = null;
    hid.forEach((o) => {
      o.visible = true;
    });
    r.setRenderTarget(G);
    r.setClearColor(0, 0);
    r.clear();
    r.render(v.scene, c);
    this.tris += r.info.render.triangles;
    this.calls += r.info.render.calls;
    const U = this.U;
    U.tA.value = G.textures[0];
    U.tB.value = G.textures[1];
    U.tC.value = G.textures[2];
    U.uRes.value.set(W, H);
    U.uFull.value.set(G.width, G.height);
    U.uOrg.value.set(v.x - v.m, v.y - v.m);
    U.uS.value = s;
    U.uSeed.value = v.seed || 0;
    U.uLine.value = v.line || 2.2;
    U.uNight.value = v.night || 0;
    U.uBorder.value = v.border ?? 1.7;
    U.uB.value.set(...(v.blacks || [0.27, 0.47]));
    let k = 0;
    const n = U.uN.value;
    n.fill(0);
    v.polys.forEach((p, i) => {
      n[i] = p.length;
      U.uSt.value[i] = v.stages ? v.stages[i] : (v.stage ?? 1);
      for (const q of p) U.uP.value[k++].set(q[0] + v.m, q[1] + v.m);
    });
    this.blit(this.mInk, v.tex);
    r.setRenderTarget(null);
  }
  // put the panels and balloons together. ox, oy: where the canvas is on the page
  begin(ox, oy) {
    const r = this.r;
    r.setRenderTarget(null);
    r.clear();
    this.W.uView.value.set(this.w, this.h);
    this.W.uOrg.value.set(ox, oy);
    this.W.uS.value = this.s;
    this.ox = ox;
    this.oy = oy;
  }
  lay(v) {
    const W = this.W;
    W.tT.value = v.tex.texture;
    W.uRect.value.set(v.x - v.m - this.ox, v.y - v.m - this.oy, v.w + v.m * 2, v.h + v.m * 2);
    this.quad.material = this.mLay;
    this.r.render(this.qs, this.qc);
  }
  say(b) {
    const W = this.W,
      m = b.m;
    W.uRect.value.set(b.x - m - this.ox, b.y - m - this.oy, b.w + m * 2, b.h + m * 2);
    W.uSize.value.set(b.w, b.h);
    W.uMode.value = b.mode;
    W.uTail.value.set(...(b.tail || [0, 0, 0, 0]));
    W.uCol.value.set(...(b.col || [0, 0, 0]));
    W.uSeed.value = b.seed || 0;
    W.uShow.value = b.show ?? 1;
    this.quad.material = this.mSay;
    this.r.render(this.qs, this.qc);
  }
}
S.uAt = { value: new T.Vector3() };
export const shared = S;
