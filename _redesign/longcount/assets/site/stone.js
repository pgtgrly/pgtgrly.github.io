/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Light and stone. Every surface in the court is lit here: one sun through a gap in the leaves, the sky above the walls, the light that comes back off the sunny stone, and small fires at night.
import * as T from './kit/three.min.js';
import { RELIEF, RING } from './carve.js';
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  u = (value) => ({ value });
export const S = {
  uSun: u(v(-0.8, 0.4, 0.3)),
  uSunC: u(v(9, 7.6, 5.4)),
  uSky: u(v(0.55, 0.72, 0.85)),
  uLow: u(v(0.05, 0.07, 0.035)),
  uEye: u(v()),
  uT: u(0),
  uShM: u(new T.Matrix4()),
  uShT: u(null),
  uShPx: u(1 / 2048),
  uLeafT: u(null),
  uGapO: u(v()),
  uGapU: u(v(1, 0, 0)),
  uGapV: u(v(0, 1, 0)),
  uGap: u(new T.Vector4(6, 1.5, 0, 0)),
  uFire: u([new T.Vector4(0, -9, 0, 0), new T.Vector4(0, -9, 0, 0), new T.Vector4(0, -9, 0, 0)]),
  uFireC: u(v(5, 2, 0.55)),
  uWet: u(0.3),
  uRain: u(0),
  uWipeT: u(null),
  uRock: u(null),
  uRockN: u(null),
  uClip: u(-99),
  uBack: u(1),
  uLit: u(1),
};
export const LIGHT = `precision highp float;precision highp sampler2DShadow;uniform vec3 uSun,uSunC,uSky,uLow,uEye,uGapO,uGapU,uGapV,uFireC;uniform vec4 uGap,uFire[3];uniform float uT,uShPx,uWet,uRain,uClip,uBack,uLit;uniform mat4 uShM;uniform sampler2DShadow uShT;uniform sampler2D uLeafT,uWipeT,uRock,uRockN;
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.55+vn(p*2.13+7.)*.28+vn(p*4.7+3.)*.17;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
/*q2*/float q2(float v){vec2 m=mod(floor(gl_FragCoord.xy),2.)-.5;return v-dFdx(v)*m.x-dFdy(v)*m.y;}/*q2*/
// the hole in the leaves, looked at from the sun
float gap(vec3 w){vec3 d=w-uGapO;vec2 p=vec2(dot(d,uGapU),dot(d,uGapV));p+=.035*vec2(sin(uT*.7+p.y*.8),cos(uT*.53+p.x*.7));p=p/uGap.x+.5;return mix(textureLod(uLeafT,p,uGap.y).r,1.,uGap.z);}
float lets(vec3 w,vec3 g){w+=g*.018;vec4 q=uShM*vec4(w,1.);vec3 p=q.xyz*.5+.5;if(p.x<=.001||p.y<=.001||p.x>=.999||p.y>=.999||p.z>=1.)return 1.;p.z-=.0011;float s=0.,a=ign(gl_FragCoord.xy)*6.283;vec2 r=vec2(cos(a),sin(a))*uShPx*1.5;s+=texture(uShT,vec3(p.xy+r,p.z));s+=texture(uShT,vec3(p.xy-r,p.z));r=vec2(-r.y,r.x)*.6;s+=texture(uShT,vec3(p.xy+r,p.z));s+=texture(uShT,vec3(p.xy-r,p.z));return s*.25;}
vec3 env(vec3 r){float y=r.y;vec3 c=mix(uLow*1.5,uSky,smoothstep(.12,.62,y));c=mix(c,uLow*.5,smoothstep(.0,-.25,y));float s=max(dot(r,uSun),0.);return c+uSunC*(.05*pow(s,8.)+.30*pow(s,60.))*uLit;}
// what falls on a point: a colour, a facing, how rough, how shut in, and how much sun gets to it
vec3 lit(vec3 alb,vec3 n,vec3 w,float rough,float ao,float sun,float f0){vec3 V=normalize(uEye-w);float nl=dot(n,uSun);vec3 c=vec3(0.);float a=max(rough*rough,.004);
if(sun>.001&&nl>0.){vec3 h=normalize(uSun+V);float nh=max(dot(n,h),0.),nv=max(dot(n,V),.05),d=nh*nh*(a*a-1.)+1.,D=a*a/(3.1416*d*d),k=(rough+1.)*(rough+1.)*.125,G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)),F=f0+(1.-f0)*pow(1.-max(dot(h,V),0.),5.);c+=uSunC*sun*nl*(alb*.3183+min(D*G*F*.25,12.));}
float up=n.y*.5+.5;vec3 sky=mix(uLow*1.6,uSky,smoothstep(.12,.95,up+.18*n.z));vec3 amb=sky*ao;
{vec3 d=uGapO-w;float q=dot(d,d);d/=sqrt(q+.01);amb+=uSunC*uLit*.020*uBack*(.35+.65*max(dot(n,d),0.))*ao/(1.+q*.16);}
vec3 tint=pow(max(alb,.002),vec3(mix(.55,0.,ao)));c+=alb*amb*mix(vec3(1.),tint,.6);
for(int i=0;i<3;i++){if(uFire[i].w<=0.)continue;vec3 d=uFire[i].xyz-w;float q=dot(d,d);d/=sqrt(q);float k=max(dot(n,d)*.85+.15,0.)*uFire[i].w/(q+.12);vec3 h=normalize(d+V);float s=pow(max(dot(n,h),0.),mix(90.,8.,rough))*(1.-rough)*.5;c+=uFireC*k*(alb*.3183+s*f0*8.)*mix(ao,1.,.3);}
float F=f0+(1.-f0)*pow(1.-max(dot(n,V),0.),5.);c+=env(reflect(-V,n))*F*ao*ao*pow(1.-rough,1.6)*1.5;return c;}
// limestone: colour, how rough, and a small dent in the facing. p in metres on the stone itself, so it turns with the stone
void rock(vec3 p,vec3 g,out vec3 c,out vec3 dn,out float pit){vec3 w=pow(abs(g),vec3(5.));w/=w.x+w.y+w.z;c=vec3(0.);dn=vec3(0.);pit=0.;
#define TP(uv,k,N) if(k>.03){vec4 a=texture2D(uRock,uv),b=texture2D(uRockN,uv);c+=a.rgb*a.rgb*k;vec2 t=b.xy*2.-1.;dn+=N*k;pit+=b.z*k;}
TP(p.zy*.62,w.x,vec3(0.,t.y,t.x))TP(p.xz*.62+.31,w.y,vec3(t.x,0.,t.y))TP(p.xy*.62+.67,w.z,vec3(t.x,t.y,0.))
#undef TP
}
// time on stone: black streaks where rain runs, lichen in round patches, moss where it is damp and flat. g is the facing, low how sunk the spot is, clean how much of it a hand has wiped
void age(inout vec3 c,inout float rough,vec3 w,vec3 g,float low,float clean,float wild){float a=fb(w*vec3(.9,.5,.9)+3.),b=fb(w*vec3(3.1,.35,3.1)+11.);c*=mix(vec3(.74,.76,.76),vec3(1.10,1.04,.92),smoothstep(.3,.7,a));c*=mix(vec3(1.),vec3(.30,.29,.27),smoothstep(.56,.78,b)*.62*wild*(1.-clean*.6));
vec3 q=w*3.4;float L=1e3,id=0.;vec3 i0=floor(q);for(int k=0;k<8;k++){vec3 o=i0+vec3(k&1,(k>>1)&1,k>>2);float r=h1(o+2.7);if(r>.34)continue;vec3 e=o+vec3(h1(o),h1(o+5.),h1(o+9.))*.7-q;float d=length(e)-(.16+.95*r)*(.8+.35*vn(w*24.+o));if(d<L){L=d;id=h1(o+17.);}}
float li=smoothstep(.05,-.03,L)*(1.-clean)*wild,rg=smoothstep(.10,.0,abs(L+.06));vec3 lc=id<.40?vec3(.52,.30,.055):id<.80?vec3(.52,.55,.45):vec3(.20,.24,.15);c=mix(c,lc*(.75+.5*vn(w*60.))*(1.+.25*rg),li*.72*smoothstep(.25,.6,a+.12));
float mo=smoothstep(.42,.86,g.y*.62+low*.36+fb(w*2.3)*.62-.05)*wild*(1.-clean);vec3 mc=mix(vec3(.035,.060,.012),vec3(.13,.17,.030),vn(w*55.)*.7+.3*vn(w*17.));c=mix(c,mc,mo*.92);rough=mix(rough,.95,mo);}
vec3 thin(vec3 c,vec3 w){return c;}
`;
const VSO = `varying vec3 vW,vG,vP,vN;varying vec2 vQ;varying float vS;`;
// a carved plate: a flat face pushed out by its own depth map, with straight sides
export const PLATE_V = (dark) =>
  `${VSO}attribute float aSide;uniform sampler2D tH;uniform vec2 uSz;void main(){vec3 p=position;vQ=p.xy;vS=aSide;if(aSide<.5)p.z+=textureLod(tH,vQ/uSz+.5,0.).r;vP=p;vN=normal;vG=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const PLATE_F = `${LIGHT}${VSO}uniform sampler2D tH;uniform vec2 uSz;uniform mat4 modelMatrix;uniform vec3 uAng,uWash,uWash2,uInk;uniform float uOwn,uPaint,uSpin,uTx,uMoss,uWipe,uLime;
vec2 place(vec2 q){
#ifdef RINGS
float r=length(q),i=r<${RING[1].toFixed(3)}?0.:r<${RING[2].toFixed(3)}?0.:r<${RING[3].toFixed(3)}?1.:2.;if(i!=uOwn){float a=(i<.5?uAng.x:i<1.5?uAng.y:uAng.z)-(uOwn<.5?uAng.x:uOwn<1.5?uAng.y:uAng.z),c=cos(a),s=sin(a);q=vec2(c*q.x+s*q.y,-s*q.x+c*q.y);}
#endif
return q;}
vec2 HM(vec2 q,float l){q=place(q);
#ifdef WHEEL
if(uSpin>.002){vec2 s=vec2(0.);for(int i=0;i<7;i++){float a=(float(i)-3.)/3.*uSpin,c=cos(a),d=sin(a);s+=textureLod(tH,vec2(c*q.x-d*q.y,d*q.x+c*q.y)/uSz+.5,l+min(uSpin*24.,2.5)).rg;}return s/7.;}
#endif
return textureLod(tH,q/uSz+.5,l).rg;}
float H(vec2 q){return HM(q,0.).r;}
void main(){if(vW.y<uClip)discard;mat3 F=mat3(modelMatrix);vec3 g=normalize(vG),n=g;float h=0.,m=0.,ao=1.,own=1.,low=.3;vec2 q=vQ;vec3 c,dn;float pit;
if(vS<.5){float px=max(length(fwidth(vQ))*uTx,1.),l=max(0.,log2(px)-.4);vec2 a=HM(q,l);h=a.x;m=a.y;float e=max(1.,px*.8)/uTx;vec2 d=vec2(HM(q+vec2(e,0.),l).x-HM(q-vec2(e,0.),l).x,HM(q+vec2(0.,e),l).x-HM(q-vec2(0.,e),l).x)/(2.*e);n=normalize(vec3(-d*1.05,1.));
float b1=HM(q,log2(.045*uTx)).x,b2=HM(q,log2(.17*uTx)).x;ao=clamp(1.-max(b1-h,0.)*13.-max(b2-h,0.)*7.,.12,1.);low=clamp(max(b1-h,0.)*18.+max(b2-h,0.)*9.,0.,1.);g=F*vec3(0.,0.,1.);
rock(vP,vec3(0.,0.,1.),c,dn,pit);n=normalize(n+vec3(dn.xy,0.)*.42);n=F*n;}else{rock(vP,vN,c,dn,pit);n=normalize(g+F*dn*.5);low=.25;}
float clean=uWipe*texture2D(uWipeT,vec2((vW.x+6.)/12.,vW.y/6.5)).r;float rough=.86;c*=vec3(1.10,1.0,.86)*1.06;
age(c,rough,vW*vec3(1.,1.,1.)+vec3(0.,0.,uOwn*3.),n,low,clean,uMoss);
// paint that has mostly gone: it holds on in the corners, and more of it shows once the stone is wiped or wet
float worn=fb(vP*5.5+2.),hold=smoothstep(.70,.30,worn-low*.34-uPaint*.30-clean*.50);
// fresh lime on everything that stands proud, so that it can be read from the far side of the court
if(vS<.5)c=mix(c,vec3(.86,.75,.56)*(.72+.5*pit),uLime*smoothstep(.085,.135,h)*(1.1-.5*worn));
if(vS<.5){vec3 wash=m<.01?mix(uWash,uWash2,smoothstep(.45,.62,fb(vP*1.3+9.))):vec3(0.);float k=m<.01?smoothstep(.075,.02,h)*mix(hold*.86,.95,uLime):0.;vec3 col=wash;
if(m>.08&&m<.75){col=vec3(.36,.045,.022);k=hold*(.18+.62*low)*uPaint;}else if(m>=.75&&m<1.5){col=uInk;k=hold*(.30+.62*low)*uPaint;}if(uPaint>1.5&&m>.75&&m<1.5)k=.62+.36*hold;if(m<1.5){k=mix(k,m<.01?.97:max(k,.55*low+.3),clean*.92*step(.01,k+step(m,.01)));col=mix(col,col*vec3(1.35,.80,.80)+vec3(0.,0.,.02)*step(col.r,col.b),clean);}c=mix(c,col*(.7+.6*pit),clamp(k,0.,.97));
if(m>1.5&&m<2.4){float t=fb(vP*9.);c=mix(vec3(.018,.13,.065),vec3(.10,.34,.20),t)*(.8+.4*vn(vP*40.));rough=.16;own=2.;}else if(m>=2.4){c=mix(vec3(.55,.44,.36),vec3(.62,.60,.62),fb(vP*14.));rough=.22;own=2.;}}
c*=mix(1.,pit,.55);ao*=mix(1.,pit,.5);
float run=smoothstep(.40,.72,fb(vW*vec3(2.6,.30,2.6)+vec3(0.,uT*.02*uRain,0.))),wet=clamp(uWet*(.55+.6*run+.5*low)+uRain*.45+clean*.34,0.,1.);c*=mix(1.,.46,wet*(own>1.5?.2:1.)*(1.-clean*.6));rough=mix(rough,mix(.34,.13,low),wet);vec3 ns=normalize(mix(n,g,wet*.30));
float s=dot(g,uSun)>-.15?gap(vW):0.;if(s>.003)s*=lets(vW,g);
if(vS<.5&&s>.003){vec3 L=uSun*F;if(L.z<=.02)s=0.;else{L.z=max(L.z,.10);vec2 d=L.xy/L.z;float top=${RELIEF}+.012-h,j=ign(gl_FragCoord.xy),r=1.;for(int i=0;i<STEPS;i++){float f=(float(i)+.35+.65*j)/float(STEPS);f*=mix(f,1.,.45);float k=top*f,x=HM(q+d*k,1.).x-h-k;r=min(r,1.-x/(k*.16+.0035));if(r<=0.)break;}s*=clamp(r,0.,1.);}}s=clamp(q2(s),0.,1.);
vec3 o=lit(c,ns,vW,rough,ao,s,own>1.5?.055:mix(.035,.045,wet));gl_FragColor=vec4(o,1.);}`;
export function plate(
  map,
  w,
  h,
  {
    rings = false,
    wheel = false,
    own = 0,
    wash = [0.3, 0.05, 0.03],
    wash2 = [0.05, 0.2, 0.24],
    paint = 0.7,
    moss = 1,
    wipe = 0,
    lime = 0,
    ang = null,
    steps = 20,
    ink = [0.035, 0.24, 0.3],
  } = {},
) {
  const defines = { STEPS: steps, ...(rings ? { RINGS: 1 } : {}), ...(wheel ? { WHEEL: 1 } : {}) },
    uniforms = {
      ...S,
      tH: { value: map.t },
      uSz: u(new T.Vector2(w, h)),
      uAng: ang || u(v()),
      uOwn: u(own),
      uWash: u(v(...wash)),
      uWash2: u(v(...wash2)),
      uInk: u(v(...ink)),
      uPaint: u(paint),
      uSpin: u(0),
      uTx: u(map.t.image.width / w),
      uMoss: u(moss),
      uWipe: u(wipe),
      uLime: u(lime),
    };
  const m = new T.ShaderMaterial({
    defines,
    uniforms,
    vertexShader: PLATE_V(),
    fragmentShader: PLATE_F,
    side: T.FrontSide,
  });
  m.dark = new T.ShaderMaterial({
    uniforms,
    vertexShader: PLATE_V(),
    fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
    side: T.DoubleSide,
  });
  return m;
}
/* rough stone: blocks, floor, steps. Carries its own facing; dents and pits come from the rock tile. flat: 1 for a floor that holds puddles */
export function block({ flat = 0, moss = 1, tone = [1, 1, 1], wipe = 0, inst = false } = {}) {
  const uniforms = { ...S, uTone: u(v(...tone)), uMoss: u(moss), uWipe: u(wipe) },
    VS = `varying vec3 vW,vG,vP;varying float vK;void main(){vP=position;vec4 q=vec4(position,1.);vec3 n=normal;vK=0.;
#ifdef USE_INSTANCING
q=instanceMatrix*q;n=mat3(instanceMatrix)*n;vK=fract(sin(dot(instanceMatrix[3].xyz,vec3(12.98,78.23,37.72)))*43758.5);vP+=vK*17.;
#endif
vec4 w=modelMatrix*q;vW=w.xyz;vG=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const m = new T.ShaderMaterial({
    defines: { FLAT: flat },
    uniforms,
    vertexShader: VS,
    fragmentShader: `${LIGHT}varying vec3 vW,vG,vP;varying float vK;uniform vec3 uTone;uniform float uMoss,uWipe;void main(){if(vW.y<uClip)discard;vec3 g=normalize(vG),c,dn;float pit;rock(vW+vK*7.,g,c,dn,pit);float e=.05;vec3 p=vW*1.9+vK*31.;float a0=fb(p);vec3 k=vec3(fb(p+vec3(e,0.,0.)),fb(p+vec3(0.,e,0.)),fb(p+vec3(0.,0.,e)))-a0;vec3 n=normalize(g+dn*.8-(k-g*dot(k,g))*2.6);float rough=.88;c*=uTone*vec3(1.04,1.0,.90)*(.78+.34*vK);float clean=uWipe*texture2D(uWipeT,vec2((vW.x+6.)/12.,vW.y/6.5)).r;age(c,rough,vW,normalize(n+g*.4),.2,clean,uMoss);c*=mix(1.,pit,.6);
float run=smoothstep(.42,.72,fb(vW*vec3(1.7,.25,1.7)+4.)),wet=clamp(uWet*(.5+.7*run)+uRain*.5,0.,1.);vec3 ns=n;
#if FLAT==1
float pool=smoothstep(.47,.40,fb(vec3(vW.xz*.62,3.))-.16*uRain-.06*uWet);wet=max(wet,pool);rough=mix(rough,.30,wet);c*=mix(1.,.5,wet);vec2 rp=vec2(0.);if(uRain>.01)for(int i=0;i<2;i++){vec2 q=vW.xz*(3.1+float(i)*1.3)+float(i)*7.,ic=floor(q);float r=h1(vec3(ic,float(i))),t=fract(uT*(.8+r*.5)+r*7.);vec2 d=fract(q)-.5-(vec2(h1(vec3(ic,3.)),h1(vec3(ic,5.)))-.5)*.5;float l=length(d);rp+=d/max(l,.02)*sin((l-t*.45)*60.)*smoothstep(.09,.0,abs(l-t*.45))*(1.-t);}ns=normalize(mix(n,vec3(rp.x*.22*uRain,1.,rp.y*.22*uRain),max(pool,wet*.55)));rough=mix(rough,.035,pool);
#else
c*=mix(1.,.5,wet);rough=mix(rough,.24,wet);ns=normalize(mix(n,g,wet*.4));
#endif
float s=gap(vW);if(s>.003)s*=lets(vW,g);s=clamp(q2(s),0.,1.);gl_FragColor=vec4(lit(c,ns,vW,rough,mix(.62,1.,pit),s,.04),1.);}`,
  });
  m.dark = new T.ShaderMaterial({
    uniforms,
    vertexShader: VS,
    fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
    side: T.DoubleSide,
  });
  return m;
}
/* painted things: animals, the bomb, jade. Colour, and in aM: how rough, light of its own, 0 */
export function solid({ vert = '', vhead = '', uniforms = {}, side = T.FrontSide, frag = '' } = {}) {
  const un = { ...S, ...uniforms },
    VS = `varying vec3 vW,vG,vC,vM,vP;attribute vec3 aM;${vhead}void main(){vC=color;vM=aM;vec3 p=position,n=normal;vP=p;${vert}
#ifdef USE_INSTANCING
p=(instanceMatrix*vec4(p,1.)).xyz;n=mat3(instanceMatrix)*n;
#endif
vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vG=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const m = new T.ShaderMaterial({
    uniforms: un,
    vertexColors: true,
    side,
    vertexShader: VS,
    fragmentShader: `${LIGHT}varying vec3 vW,vG,vC,vM,vP;void main(){if(vW.y<uClip)discard;vec3 g=normalize(vG)*(gl_FrontFacing?1.:-1.),c=vC;float rough=vM.x,glow=vM.y;${frag}float s=gap(vW);if(s>.003)s*=lets(vW,g);gl_FragColor=vec4(lit(c,g,vW,rough,.9,s,rough<.4?.05:.03)+vC*glow,1.);}`,
  });
  m.dark = new T.ShaderMaterial({
    uniforms: un,
    vertexShader: VS,
    vertexColors: true,
    fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
    side: T.DoubleSide,
  });
  return m;
}
/* leaves: light comes through them */
export function leafy({ sway = 1, tone = [1, 1, 1] } = {}) {
  const uniforms = { ...S, uTone: u(v(...tone)), uSway: u(sway) },
    VS = `varying vec3 vW,vG;varying vec2 vU;varying float vK;uniform float uSway,uT;void main(){vU=uv;vec3 p=position;vK=0.;vec4 q=vec4(p,1.);vec3 n=normal;
#ifdef USE_INSTANCING
vK=fract(sin(dot(instanceMatrix[3].xyz,vec3(12.98,78.23,37.72)))*43758.5);float a=uv.y*uv.y;p.y+=a*uSway*.045*sin(uT*(1.1+vK)+vK*20.);p.x+=a*uSway*.03*sin(uT*(.8+vK*.6)+vK*40.);q=instanceMatrix*vec4(p,1.);n=mat3(instanceMatrix)*n;
#endif
vec4 w=modelMatrix*q;vW=w.xyz;vG=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const m = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader: VS,
    fragmentShader: `${LIGHT}varying vec3 vW,vG;varying vec2 vU;varying float vK;uniform vec3 uTone;void main(){if(vW.y<uClip)discard;vec3 g=normalize(vG);if(!gl_FrontFacing)g=-g;float x=abs(vU.x-.5)*2.,rib=smoothstep(.05,.0,x),vein=smoothstep(.12,.0,abs(fract((vU.y*9.-x*2.2))-.5)-.38);vec3 c=mix(vec3(.018,.055,.012),vec3(.075,.15,.022),vK*.7+.3*vn(vW*9.))*uTone;c=mix(c,c*1.9+vec3(.02,.02,0.),max(rib,vein*.35));c=mix(c,vec3(.22,.13,.03),smoothstep(.80,1.,vK)*smoothstep(.55,1.,vU.y+.3*vn(vW*14.))*.7);g=normalize(g+vec3(vein*.10));float s=gap(vW);if(s>.003)s*=lets(vW,uSun);float b=max(-dot(g,uSun),0.);vec3 o=lit(c,g,vW,mix(.50,.36,uWet),.75,s*(1.-.6*uGap.z),.04);o+=uSunC*s*b*c*vec3(.62,.72,.10)*1.1+c*uSky*.10;gl_FragColor=vec4(o,1.);}`,
  });
  m.dark = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader: VS,
    fragmentShader: 'void main(){gl_FragColor=vec4(1.);}',
  });
  return m;
}
