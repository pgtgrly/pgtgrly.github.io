/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wash house, built: glazed walls, deep windows, a copper trough with a dripping tap, a plunge pool, and two louvred shutters at the end.
import * as T from '../kit/three.min.js';
import { V, paint, at, join, box, can, ball, pipe, geo, sheet } from '../kit/geo.js';
import { TAU, noise, smooth } from '../kit/shape.js';
import { NOISE } from './noise.js';
import { DAY, HOUSE as R } from './morning.js';

export const TUB = { x: 0, z: -1150, hx: 1700, hz: 600, r: 380, rim: 900, water: 836 },
  POOL = { x0: 7300, x1: 10100, z0: -1750, z1: 1750, water: -90 };
export const waterAt = (x, z) =>
  Math.abs(x - TUB.x) < TUB.hx && Math.abs(z - TUB.z) < TUB.hz
    ? TUB.water
    : x > POOL.x0 && x < POOL.x1 && z > POOL.z0 && z < POOL.z1
      ? POOL.water
      : 0;

// the films tint the sun that comes through them. uLight is a picture of them as the sun sees them
export const CAST = `uniform sampler2D uLight;uniform mat4 uLV;uniform vec3 uFocus;uniform float uNear;
vec3 through(vec3 P,float lod){if(dot(P-uFocus,SUN)>uNear)return vec3(1.);vec2 q=(uLV*vec4(P,1.)).xy*.5+.5;vec2 e=smoothstep(vec2(0.),vec2(.06),q)*smoothstep(vec2(1.),vec2(.94),q);if(e.x*e.y<=0.)return vec3(1.);vec4 c=textureLod(uLight,q,lod)*e.x*e.y;return vec3(1.-c.a)+c.rgb;}
float tubShade(vec3 P){if(P.z<-1750.||P.y>900.)return 1.;vec3 a=(vec3(-1700.,0.,-1750.)-P)/SUN,b=(vec3(1700.,900.,-550.)-P)/SUN,l=min(a,b),h=max(a,b);float n=max(l.x,max(l.y,l.z)),m=min(h.x,min(h.y,h.z));if(P.y>-1.&&abs(P.x)<1700.&&P.z<-550.)return 1.;return 1.-smoothstep(0.,60.,m-max(n,0.))*step(0.,m);}`;

const HEAD = `varying vec3 vC,vN,vW,vM,vO;varying vec2 vUv;`;
export function stone(u, layers = 3) {
  return new T.ShaderMaterial({
    defines: { LAYERS: layers },
    uniforms: u,
    vertexColors: true,
    side: T.DoubleSide,
    vertexShader: `attribute vec3 aM;${HEAD}void main(){vC=color;vM=aM;vUv=uv;vO=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `${HEAD}uniform float uClip,uMirOn,uMirY,uFill;uniform sampler2D uMirror;uniform mat4 uMVP;${NOISE}${DAY}${CAST}
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
vec2 cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=vec2(h1(i+g),h1(i+g+31.7));float d=length(g+o*.8+.1-f);if(d<a){b=a;a=d;}else b=min(b,d);}return vec2(a,b-a);}
void main(){vec3 P=vW;if(P.y<uClip)discard;vec3 N=normalize(vN),V=normalize(cameraPosition-P);int k=int(vM.z+.5);if(dot(N,V)<0.&&k!=12)N=-N;vec3 c=vC,F0=vec3(.04);float ro=vM.x,me=vM.y,ao=1.,wet=0.;
if(k==11){vec2 q=vec2(P.z,P.y);float a=fb(q*.00022+3.),b=fb(q*.0011+a),h1a=2600.+3400.*a+900.*(b-.5),h2a=1500.+2300.*fb(vec2(P.z*.0003+8.,2.))+500.*(b-.5);vec3 o=mix(vec3(.92,.86,.76),vec3(.34,.48,.67),smoothstep(800.,8500.,P.y));o=mix(o,vec3(.80,.80,.79),.55*smoothstep(.48,.72,fb(q*vec2(.00016,.0005)+20.)));o=mix(o,vec3(.42,.54,.57),smoothstep(260.,-260.,P.y-h1a)*.85);o=mix(o,vec3(.25,.37,.34),smoothstep(200.,-200.,P.y-h2a)*.85);gl_FragColor=vec4(mix(o,vec3(.80,.82,.80),exp(-max(P.y,0.)/900.)*.8),1.);return;}
if(k>11&&k<15){vec3 c=vC;float n=fb(P.zx*.0011),d2=P.x-10600.;if(k==13){float g=fb(P.xz*vec2(.02,.05));c=mix(c,vec3(.10,.17,.05),g)*(.7+.6*n);vec2 st=vec2(P.x/620.,(P.z-300.+140.*sin(P.x*.0009))/560.);vec2 e=abs(fract(vec2(st.x,st.y+.5))-.5);c=mix(c,vec3(.36,.37,.36)*(.7+.5*fb(P.xz*.01)),smoothstep(.47,.44,max(e.x,e.y))*step(abs(st.y),.5));}float sd=dot(N,SUN),li=k==12?max(sd,0.)+max(-sd,0.)*.55:max(sd,0.);float sh=k==13?smoothstep(.38,.62,fb(P.xz*vec2(.0011,.0034)+2.)):1.;vec3 E=vec3(.26,.36,.46)*(.6+.4*N.y)*(k==12?.35+.65*vM.x:1.)+vec3(3.4,2.8,1.9)*li*vM.x*sh;vec3 o=c*E;float m=1.-exp(-max(d2,0.)*(.000019+.000045*exp(-max(P.y,0.)/650.)));o=mix(o,mix(vec3(.72,.77,.80),vec3(.86,.82,.74),.35+.3*n),m*.92);gl_FragColor=vec4(o,1.);return;}
if(k==6){vec3 d=-V;vec2 g=P.xy,bend=vec2(0.);float lit=0.,cl=0.;for(int i=0;i<3;i++){float s=i==0?13.:i==1?31.:74.;vec2 a=g/s+float(i)*7.3;a.x+=.5*mod(floor(a.y),2.);vec2 id=floor(a),f=fract(a)-.5;float r=h1(id+float(i)),R=(.12+.26*h1(id+4.1))*step((i==2?.80:.52)+(P.z<0.?.30:0.),r);vec2 c=f-(vec2(h1(id+3.),h1(id+5.))-.5)*.42;c.y*=.86;float m=smoothstep(R,R*.72,length(c))*step(.01,R);bend=mix(bend,c/max(R,.05),m);lit=max(lit,m);}float lane=floor(g.x/47.),lx=(fract(g.x/47.)-.5)*47.+sin(g.y*.021+lane)*5.;float run=step(.72,h1(vec2(lane,2.)))*smoothstep(6.5,3.5,abs(lx))*smoothstep(0.,60.,g.y-1000.-1900.*h1(vec2(lane,9.)));cl=max(lit,run);bool no=P.z<0.;vec3 bd=normalize(d+vec3(bend*vec2(.9,1.3)*lit,0.)),clear=no?north(bd):outside(bd,g),fogged=no?mix(clear,vec3(.20,.25,.30),.20*smoothstep(2100.,1000.,g.y)):mix(clear,vec3(1.5,1.62,1.62)*(.55+.45*smoothstep(1050.,3300.,g.y)),.42);vec3 o=mix(fogged,clear*(1.-.45*lit*smoothstep(-.2,1.,bend.y)),cl);gl_FragColor=vec4(o,1.);return;}
if(k==9){vec2 b=bay(P.x);if(arch(vec2(b.x,P.y),1.)>.5)discard;k=1;}if(k==15){if(archN(P.xy,1.)>.5)discard;k=1;}if(k==10){vec2 q=vec2(P.z-300.,P.y);if((q.y>2750.?length(vec2(q.x,q.y-2750.)):abs(q.x))<950.)discard;k=1;}
vec3 A=abs(N);vec2 q=A.y>.6?P.xz:A.x>.6?P.zy:P.xy;
if(k==1){if(P.y>2204.&&vM.x<.5){k=2;}else{float row=floor(q.y/76.);vec2 g=vec2(q.x/152.+.5*mod(row,2.),q.y/76.),id=floor(g),f=fract(g)-.5;vec2 fw=vec2(fwidth(q.x)/152.,fwidth(q.y)/76.);float far=smoothstep(.10,.55,max(fw.x,fw.y));vec2 gj=smoothstep(vec2(.488,.476)-fw*.8,vec2(.488,.476)+fw*.8,abs(f));float gr=mix(max(gj.x,gj.y),.06,far),r=h1(id),r2=h1(id+17.3);vec3 T1=A.x>.6?vec3(0.,0.,1.):vec3(1.,0.,0.),T2=A.y>.6?vec3(0.,0.,1.):vec3(0.,1.,0.);
vec2 ed=smoothstep(vec2(.40,.31),vec2(.485,.47),abs(f))*(1.-far);vec2 wob=(vec2(fb(q*.011+r*9.),fb(q.yx*.011+r2*9.))-.47)*.075*(1.-.6*far);N=normalize(N+T1*(sign(f.x)*ed.x*.55+wob.x+(r-.5)*.030)+T2*(sign(f.y)*ed.y*.60+wob.y+(r2-.5)*.026));
float band=step(abs(P.y-2090.),76.)*step(0.,P.y);c=mix(vec3(.036,.078,.066),vec3(.058,.118,.098),r);c=mix(c,vec3(.050,.100,.112),step(.86,r2));c=mix(c,vec3(.30,.33,.33)*(.85+.3*r),band);c*=.75+.5*fb(q*.02+r*7.);c=mix(c,vec3(.10,.11,.11),gr*.85);c+=vec3(.05,.065,.07)*max(ed.y*step(0.,f.y),ed.x*.6)*(1.-gr);ro=mix(.05,.85,gr);F0=vec3(.075)*(1.-gr*.8);}}
if(k==2){float s=fb(q*.0021),t=fb(q*.011+s*3.);c=mix(vec3(.20,.225,.235),vec3(.125,.145,.155),smoothstep(.35,.7,s))*(.8+.35*t);ro=.95;F0=vec3(.02);}
if(k==3){if(P.x>7300.&&P.x<10100.&&abs(P.z)<1750.)discard;vec2 g=P.xz/600.,id=floor(g),f=abs(fract(g)-.5);float j=smoothstep(.488,.496,max(f.x,f.y)),r=h1(id+3.),n=fb(P.xz*.006+r*8.);c=mix(vec3(.19,.205,.21),vec3(.040,.048,.052),mod(id.x+id.y,2.))*(.7+.35*r+.5*n);c*=1.-.7*j;wet=smoothstep(.40,.56,fb(P.xz*.0016+4.)+.10*n-.1*j);ro=mix(.42,.03,wet);c*=mix(1.,.55,wet);F0=vec3(.035);vec2 w=(vec2(vn(P.xz*.02+r*9.),vn(P.zx*.02+5.))-.5)*mix(.09,.012,wet)+(vec2(r,h1(id+9.))-.5)*.010*(1.-wet);N=normalize(N+vec3(w.x,0.,w.y));}
if(k==4){vec2 h=cell(vec2(atan(P.z+1150.,P.x*.4)*14.,P.y*.022));N=normalize(N+(vec3(vn(P.xy*.03+7.),vn(P.yz*.03),vn(P.zx*.03+3.))-.5)*.09*smoothstep(.0,.35,h.y));float g=smoothstep(.52,.74,fb(vec2(P.x*.004+P.z*.003,P.y*.010)));c=mix(vec3(.93,.44,.25),vec3(.16,.30,.22),g*.55*smoothstep(880.,500.,P.y));ro=mix(.24,.7,g);me=1.-g*.6;}
if(k==20){vec3 w=vec3(vn(vO.xy*8.+3.),vn(vO.yz*8.),vn(vO.zx*8.+7.))-.5;N=normalize(N+w*.22);float g=smoothstep(.55,.74,fb(vO.xy*1.7+vO.z*1.3));c=mix(c,vec3(.16,.30,.22),g*.45);ro=mix(ro,.7,g*.6);me*=1.-g*.6;}
if(k==21){float h=fb(vO.xy*2.6+vO.z*2.1+c.r*7.),ch=smoothstep(.700,.710,h),rim=smoothstep(.680,.700,h)*(1.-ch);c=mix(c*(.94+.12*vn(vO.xy*2.)),vec3(.035,.032,.034),ch);c=mix(c,vec3(.30,.13,.05),rim*.55);ro=mix(ro,.8,ch);F0=vec3(.05)*(1.-.7*ch);}
if(k==22){F0=vec3(.055,.06,.07);}
if(k==5){float n=fb(q*.008),m=fb(q*.05);c=mix(vec3(.11,.12,.125),vec3(.185,.195,.195),n)*(.8+.4*m);{float pw=fb(q*.0042+8.);wet=smoothstep(.40,.58,pw);N=normalize(N+vec3(vn(q*.05)-.5,0.,vn(q.yx*.05)-.5)*.35*smoothstep(.05,.0,abs(pw-.455))*step(.5,A.y));}ro=mix(.5,.08,wet);c*=mix(1.,.6,wet);N=normalize(N+(vec3(m,n,fb(q.yx*.05))-.47)*.05);}
if(k==7){float n=fb(vec2(P.y*.003,P.z*.06));c*=.75+.5*n;ro=.42;N=normalize(N+vec3(0.,n-.5,0.)*.08);}
if(k==23){gl_FragColor=vec4(c*vM.x,1.);return;}
if(k==8||k==24){vec3 p=k==24?vO*7.4:P/46.,vd=-V,q3=vec3(0.),sum=vec3(0.);float T=1.;vec3 sky=skyOn(P,N)*2.1+vec3(.07,.095,.115);float sl=sunAt(P)*tubShade(P)*(.18+.95*max(dot(N,SUN),0.));sky+=SUNC*.17*sl*through(P,1.5);sky*=.45+.55*smoothstep(836.,980.,P.y);for(int L=0;L<LAYERS;L++){vec3 pp=p*(1.+.35*float(L))+vd*float(L)*.75+float(L)*5.3,i=floor(pp),fr=fract(pp);float b1=9.,b2=9.;vec3 r1=vec3(0.),r2=vec3(0.);for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 g=vec3(float(x),float(y),float(z)),r=g+h3(i+g)*.86-fr;float d=dot(r,r);if(d<b1){b2=b1;r2=r1;b1=d;r1=r;}else if(d<b2){b2=d;r2=r;}}vec3 fn=normalize(r2-r1);float ed=dot(.5*(r1+r2),fn),aw=fwidth(ed);aw=min(aw,.25);float line=1.-smoothstep(.018,.040+aw,ed),wall=1.-smoothstep(.03,.30,ed);if(dot(fn,V)<0.)fn=-fn;vec3 n2=normalize(fn+N*.5-r1*.35);float fr2=.05+.95*pow(1.-clamp(dot(n2,V),0.,1.),4.);vec3 re=room(P,reflect(vd,n2),.05);vec3 tint=1.+.16*cos(6.28*(h3(i+r1+fr).x+ed*2.5+vec3(0.,.33,.67)));sum+=T*(sky*(line*.62+wall*.26+.07)+re*fr2*.55*tint);T*=.52-.25*line;}
gl_FragColor=vec4(sum+T*sky*vec3(.30,.34,.36),1.);return;}
vec3 rel=P-vec3(-4400.,0.,-2600.);float co=min(min(rel.z,rel.x),min(3300.-P.z+2e3*step(3290.,P.z),10600.-P.x));if(P.y<4700.)ao*=(1.-.5*exp(-max(co,0.)/260.)*step(.5,A.y))*(1.-.45*exp(-max(P.y,0.)/220.)*step(A.y,.5));if(P.y<20.&&A.y>.5){vec2 d=max(abs(P.xz-vec2(0.,-1150.))-vec2(1700.,600.),0.);ao*=1.-.75*exp(-length(d)/240.);}
vec3 E=skyOn(P,N)*ao*1.6+vec3(.085,.112,.135)*ao;if(k>=20){float w=clamp(dot(N,normalize(vec3(-.3,.5,.8)))*.6+.4,0.,1.);E+=vec3(.80,.74,.66)*w*w*uFill;}float sn=max(dot(N,SUN),0.);if(sn>0.){float s=sunAt(P)*tubShade(P);if(s>.002)E+=SUNC*sn*s*through(P,k==1?.3:.9);}
vec3 o=c*(1.-me)*E;float nv=clamp(dot(N,V),0.,1.);vec3 f=mix(F0,c,me);f+=(1.-f)*pow(1.-nv,5.)*(1.-ro*.85);vec3 rd=reflect(-V,N),S;
if(k==3&&uMirOn>.5&&uMirY>-20.&&uMirY<20.&&wet>.02){vec4 m=uMVP*vec4(P,1.);vec2 uv=m.xy/m.w*.5+.5+N.xz*.35;S=room(P,rd,.004+ro*ro*.7);vec4 mi=textureLod(uMirror,uv,1.+ro*6.)*wet;S=S*(1.-mi.a)+mi.rgb;}else S=room(P,rd,(k==1?.014:.004)+ro*ro*.7);
if(me>.5)S+=SUNC*.10*pow(max(dot(rd,SUN),0.),24.)*sunAt(P);o+=S*f*mix(1.,ao,.6);gl_FragColor=vec4(o,1.);}`,
  });
}

export const RIPS = 12;
// soapy water. It mirrors the room, and a thin skin of colour lies on it
export function water(u) {
  return new T.ShaderMaterial({
    uniforms: { ...u, uTint: { value: new T.Vector3() }, uSkin: { value: 1 } },
    vertexShader:
      'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 vW;uniform float uClip,uMirOn,uMirY,uSkin;uniform vec3 uTint;uniform sampler2D uMirror,uLut;uniform mat4 uMVP;uniform vec4 uRip[${RIPS}];${NOISE}${DAY}${CAST}
void main(){vec3 P=vW;if(P.y<uClip+1.)discard;if(P.y>0.){vec2 cq=max(abs(P.xz-vec2(0.,-1150.))-vec2(1320.,220.),0.);if(length(cq)>372.)discard;}vec3 V=normalize(cameraPosition-P);vec2 g=vec2(0.);for(int i=0;i<${RIPS};i++){vec4 r=uRip[i];if(r.w<=0.)continue;vec2 d=P.xz-r.xy;float l=length(d)+.01,x=l-r.z*380.;g+=d/l*sin(x*.085)*r.w*exp(-r.z*1.2)*exp(-x*x/9000.)/(1.+l*.0022);}
vec2 w=P.xz*.0045;g+=(vec2(vn(w+vec2(uTime*.12,0.)),vn(w.yx+vec2(3.,uTime*.10)))-.5)*.030+(vec2(vn(w*5.+uTime*.2),vn(w.yx*5.-uTime*.17))-.5)*.010;vec3 N=normalize(vec3(-g.x,1.,-g.y));float nv=clamp(dot(N,V),0.,1.),f=.022+.978*pow(1.-nv,5.);vec3 rd=reflect(-V,N),S;
if(uMirOn>.5&&abs(uMirY-P.y)<4.){vec4 m=uMVP*vec4(P,1.);m=textureLod(uMirror,m.xy/m.w*.5+.5+N.xz*vec2(.5,.9),.6);S=room(P,rd,.01);S=S*(1.-m.a)+m.rgb;}else S=room(P,rd,.01);
float sw=fb(P.xz*.0022+fb(P.xz*.0031+uTime*.02)*1.7),nm=140.+520.*sw;vec4 I=texture2D(uLut,vec2(2.66*nm*sqrt(1.-(1.-nv*nv)/1.77)/4200.,.5));vec3 hue=I.rgb/max(I.a,.05);float sk=uSkin*smoothstep(.30,.62,sw);S*=mix(vec3(1.),hue*1.5,sk*.85);f=mix(f,min(1.,f*2.6+.05),sk);
vec3 E=skyOn(P,vec3(0.,1.,0.))+vec3(.03);float s=sunAt(P);E+=SUNC*SUN.y*s*through(P,2.);vec3 o=uTint*E*(1.-f)+S*f;gl_FragColor=vec4(o,1.);}`,
  });
}

/* ---- the pieces ---- */
const wall = (w, h, x, y, z, ry, kind, ro = 0.2) =>
  paint(at(new T.PlaneGeometry(w, h), x, y, z, 0, ry), '#ffffff', ro, 0, kind);
const arcade = (cx, o, z0, z1, kind) => reveal(cx, o, z0, z1, kind);
function reveal(cx, o = R, z0 = R.light, z1 = R.glass, kind = 1) {
  const P = [],
    N = [],
    I = [],
    pts = [
      [-o.half, o.sill, 1, 0],
      [-o.half, o.spring, 1, 0],
    ];
  for (let i = 1; i < 28; i++) {
    const a = Math.PI * (1 - i / 28);
    pts.push([Math.cos(a) * o.half, o.spring + Math.sin(a) * o.half, -Math.cos(a), -Math.sin(a)]);
  }
  pts.push([o.half, o.spring, -1, 0], [o.half, o.sill, -1, 0]);
  pts.forEach(([x, y, nx, ny], i) => {
    for (const z of [z0, z1]) {
      P.push(cx + x, y, z);
      N.push(nx, ny, 0);
    }
    if (i) {
      const a = i * 2;
      I.push(a - 2, a - 1, a, a - 1, a + 1, a);
    }
  });
  return paint(geo(P, N, I), '#ffffff', 0.6, 0, kind);
}
function frame(cx) {
  const o = [],
    c = '#0c1512',
    z = R.glass - 22,
    bar = (w, h, x, y) => o.push(paint(at(box(w, h, 44, 6, 1), cx + x, y, z), c, 0.4));
  for (const s of [-1, 1]) {
    bar(30, R.spring - R.sill + 420, s * 213, (R.spring + R.sill) / 2 + 210);
    bar(46, R.spring - R.sill, s * (R.half - 22), (R.spring + R.sill) / 2);
  }
  for (let i = 0; i <= 4; i++) bar(R.half * 2, i % 4 ? 26 : 50, 0, R.sill + i * 462.5);
  o.push(
    paint(at(new T.TorusGeometry(R.half - 22, 24, 6, 40, Math.PI), cx, R.spring, z), c, 0.4),
    paint(at(new T.TorusGeometry(300, 13, 6, 30, Math.PI), cx, R.spring, z), c, 0.4),
  );
  return o;
}
// a bowl whose plan is a rectangle with round corners. prof: [how far out from the plan, how high]
function bowl(cx, cz, hx, hz, r, prof, colour, ro, me, kind) {
  const ol = [],
    n = 12;
  for (const [sx, sz, a0] of [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ])
    for (let i = 0; i <= n; i++) {
      const a = ((a0 + i / n) * Math.PI) / 2;
      ol.push([sx * (hx - r) + Math.cos(a) * r, sz * (hz - r) + Math.sin(a) * r, Math.cos(a), Math.sin(a)]);
    }
  ol.push(ol[0]);
  const P = [],
    N = [],
    I = [],
    m = prof.length;
  ol.forEach(([x, z, nx, nz], i) =>
    prof.forEach(([o, y], j) => {
      const a = prof[Math.max(0, j - 1)],
        b = prof[Math.min(m - 1, j + 1)],
        tx = b[0] - a[0],
        ty = b[1] - a[1],
        l = Math.hypot(tx, ty) || 1;
      P.push(cx + x + nx * o, y, cz + z + nz * o);
      N.push((nx * ty) / l, -tx / l, (nz * ty) / l);
      if (i && j) {
        const q = i * m + j;
        I.push(q - m - 1, q - m, q - 1, q - m, q, q - 1);
      }
    }),
  );
  return paint(geo(P, N, I), colour, ro, me, kind);
}
const arcs = (cx, cy, r, a, b, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = a + ((b - a) * i) / n;
    return [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
  });
export function tap(x, z) {
  const cu = '#d98a55',
    g = [],
    p = (a, r, s = 16, n) => g.push(paint(pipe(a, r, s, n), cu, 0.2, 1)),
    y = 1190;
  for (const s of [-1, 1]) {
    p(
      [
        [x + s * 120, 0, z],
        [x + s * 120, y, z],
      ],
      19,
    );
    g.push(
      paint(at(can(34, 40, 16, 28), x + s * 120, 8, z), cu, 0.25, 1),
      paint(at(ball(31, 18, 12), x + s * 120, y, z), cu, 0.2, 1),
    );
    p(
      [
        [x + s * 120, y, z],
        [x + s * 120, y + 78, z + 10],
      ],
      14,
    );
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4 + 0.5 + s * 0.3,
        c = [x + s * 120 + Math.cos(a) * 64, y + 84, z + 10 + Math.sin(a) * 64];
      p([[x + s * 120, y + 84, z + 10], c], 8, 10);
      g.push(paint(at(ball(14, 12, 9), ...c), '#eef2f2', 0.12));
    }
  }
  p(
    [
      [x - 120, y, z],
      [x + 120, y, z],
    ],
    21,
  );
  g.push(paint(at(ball(38, 22, 16), x, y, z), cu, 0.18, 1));
  p(
    [
      [x, y, z],
      [x, y + 330, z + 2],
      [x, y + 470, z + 110],
      [x, y + 440, z + 270],
      [x, y + 330, z + 330],
      [x, y + 260, z + 334],
    ],
    20,
    18,
    46,
  );
  p(
    [
      [x, y + 285, z + 333],
      [x, y + 250, z + 334],
    ],
    27,
    18,
    4,
  );
  return { mesh: g, lip: [x, y + 246, z + 334] };
}
function foam(fine) {
  const heap = [
      [-1450, -1500, 300, 210],
      [-1100, -1620, 330, 260],
      [-620, -1650, 300, 170],
      [-1500, -1000, 260, 120],
      [120, -1680, 260, 130],
      [560, -1640, 300, 190],
      [1000, -1600, 330, 270],
      [1420, -1450, 320, 230],
      [1500, -950, 270, 150],
      [1180, -760, 210, 90],
      [-1250, -760, 230, 90],
      [820, -1330, 170, 90],
      [900, -650, 190, 74],
      [700, -800, 170, 150],
      [1610, -820, 150, 150],
      [1420, -610, 140, 66],
    ],
    top = (x, z) => {
      let h = -30;
      for (const [a, b, r, k] of heap) {
        const d = Math.hypot(x - a, (z - b) * 1.15) / r,
          e = k * Math.exp(-d * d * 1.6);
        h = Math.max(h, h * 0.55 + e, e - 24);
      }
      return h;
    },
    g = sheet(fine, Math.round(fine * 0.36), (a, b) => {
      let x = TUB.x + (a * 2 - 1) * (TUB.hx - 26),
        z = TUB.z + (b * 2 - 1) * (TUB.hz - 26);
      const cx = TUB.x + Math.sign(x - TUB.x) * (TUB.hx - TUB.r),
        cz = TUB.z + Math.sign(z - TUB.z) * (TUB.hz - TUB.r);
      if (Math.abs(x - TUB.x) > TUB.hx - TUB.r && Math.abs(z - TUB.z) > TUB.hz - TUB.r) {
        const d = Math.hypot(x - cx, z - cz),
          m = TUB.r - 26;
        if (d > m) {
          x = cx + ((x - cx) * m) / d;
          z = cz + ((z - cz) * m) / d;
        }
      }
      const h = top(x, z),
        k = Math.max(0, Math.min(1, (h + 20) / 40));
      return [
        x,
        TUB.water +
          Math.min(h, 400) +
          k *
            (noise(x * 0.011, z * 0.011, 3) * 34 +
              Math.abs(noise(x * 0.034, z * 0.034, 9)) * 40 +
              Math.abs(noise(x * 0.08, z * 0.08, 5)) * 16),
        z,
      ];
    });
  g.computeVertexNormals();
  return paint(g, '#ffffff', 0.3, 0, 8);
}
// what people left here. Cotton, zinc, painted wood: nothing warm, so the copper stays the only fire in the room
function towel(x, y, z, side, w = 430, h = 860) {
  const g = sheet(40, 34, (s, t) => {
      const k = 0.22 + 0.78 * Math.min(1, t * 2.6) ** 0.7,
        f =
          Math.sin(s * 17 + Math.sin(t * 3) * 0.8) * 20 * Math.min(1, t * 1.6 + 0.25) +
          Math.sin(s * 41) * 5 * t;
      return [
        x + (s - 0.5) * w * k * side,
        y - t * h - Math.sin(s * Math.PI) * -26 * t - Math.abs(s - 0.5) * 60 * (1 - t),
        z + side * (34 + f),
      ];
    }),
    a = paint(g, '#e9eef0', 0.92),
    c = a.attributes.color,
    u = a.attributes.uv;
  for (let i = 0; i < u.count; i++) {
    const v = u.getY(i);
    if ((v > 0.82 && v < 0.9) || (v > 0.925 && v < 0.95)) c.setXYZ(i, 0.1, 0.2, 0.3);
  }
  g.computeVertexNormals();
  return [
    a,
    paint(
      pipe(
        [
          [x, y + 26, z],
          [x, y + 20, z + side * 46],
          [x, y + 40, z + side * 66],
        ],
        8,
        8,
      ),
      '#aeb9bd',
      0.3,
      1,
    ),
    paint(at(ball(13, 12, 9), x, y + 44, z + side * 68), '#aeb9bd', 0.3, 1),
  ];
}
const rail = (x0, x1, y, z, side) => [
  paint(at(box(x1 - x0, 96, 24, 6, 1), (x0 + x1) / 2, y + 26, z + side * 10), '#a9b8bb', 0.55),
];
function stool(x, z, turn = 0) {
  const c = '#9db0b4',
    o = [
      paint(
        at(
          turnOf([
            [0, 452],
            [150, 452],
            [172, 446],
            [176, 430],
            [168, 414],
            [0, 410],
          ]),
          x,
          0,
          z,
        ),
        c,
        0.5,
      ),
    ];
  for (let i = 0; i < 4; i++) {
    const a = turn + (i * TAU) / 4,
      p = (r, y) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
    o.push(
      paint(pipe([p(108, 414), p(186, 0)], 17, 9, 2), c, 0.5),
      paint(
        pipe([p(158, 150), [x + Math.cos(a + TAU / 4) * 158, 150, z + Math.sin(a + TAU / 4) * 158]], 9, 8, 2),
        c,
        0.5,
      ),
    );
  }
  return o;
}
const turnOf = (p) =>
  new T.LatheGeometry(
    p
      .slice()
      .reverse()
      .map((q) => new T.Vector2(Math.max(q[0], 0.01), q[1])),
    36,
  );
function pail(x, z, y = 0) {
  return [
    paint(
      at(
        turnOf([
          [0, 8],
          [104, 8],
          [108, 0],
          [112, 10],
          [142, 262],
          [150, 268],
          [146, 274],
          [138, 268],
          [104, 20],
          [0, 18],
        ]),
        x,
        y,
        z,
      ),
      '#aab6ba',
      0.42,
      0.35,
    ),
    paint(
      pipe(
        [
          [x - 146, y + 252, z],
          [x - 120, y + 160, z + 128],
          [x, y + 118, z + 172],
          [x + 120, y + 160, z + 128],
          [x + 146, y + 252, z],
        ],
        5,
        7,
      ),
      '#aab6ba',
      0.42,
      0.35,
    ),
  ];
}
const folded = (x, y, z, ry) =>
  [0, 1, 2].map((i) =>
    paint(
      at(box(250 - i * 12, 34, 180 - i * 8, 15, 3), x + i * 4, y + 17 + i * 33, z, 0, ry + i * 0.06),
      ['#e9eef0', '#8fa9b8', '#e9eef0'][i],
      0.95,
    ),
  );
// the garden behind the shutters: a path, a fence, roses, one near tree, and more of them further into the mist
function garden(k) {
  const o = [],
    X = R.x1;
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647,
    P = [],
    N = [],
    C = [],
    M = [],
    I = [];
  const leaf = (x, y, z, r, nx, ny, nz, c, lit) => {
    const a = V(nx + (rnd() - 0.5) * 1.3, ny + (rnd() - 0.5) * 1.3, nz + (rnd() - 0.5) * 1.3).normalize(),
      u = V(rnd() - 0.5, rnd() - 0.7, rnd() - 0.5)
        .cross(a)
        .normalize(),
      w = u.clone().cross(a),
      b = P.length / 3,
      q = [
        [0, -1, 0],
        [0.42, -0.1, 0.12],
        [0, 1, -0.1],
        [-0.42, -0.1, 0.12],
      ];
    for (const [i, j, l] of q) {
      P.push(
        x + (w.x * i + u.x * j + a.x * l) * r,
        y + (w.y * i + u.y * j + a.y * l) * r,
        z + (w.z * i + u.z * j + a.z * l) * r,
      );
      N.push(a.x, a.y, a.z);
      C.push(c.r, c.g, c.b);
      M.push(lit, 0, 12);
    }
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  };
  const cloud = (cx, cy, cz, rx, ry, rz, n, r, cols, flowers = 0) => {
      for (let i = 0; i < n * k; i++) {
        const a = V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize(),
          d = 0.55 + 0.45 * Math.sqrt(rnd()) + 0.22 * noise(a.x * 3 + cx, a.y * 3, a.z * 3 + 7),
          c = new T.Color(cols[Math.floor(rnd() * cols.length)]).multiplyScalar(0.75 + rnd() * 0.5),
          fl = rnd() < flowers;
        leaf(
          cx + a.x * rx * d,
          Math.max(10, cy + a.y * ry * d),
          cz + a.z * rz * d,
          fl ? r * 0.8 : r * (0.7 + rnd() * 0.7),
          a.x,
          a.y + 0.25,
          a.z,
          fl ? new T.Color(rnd() < 0.6 ? '#e6a9b8' : '#f1e9e4') : c,
          clamp01((d - 0.5) * 2.2),
        );
        if (fl)
          for (let j = 0; j < 3; j++)
            leaf(
              P[P.length - 3],
              P[P.length - 2],
              P[P.length - 1],
              r * 0.7,
              a.x,
              a.y,
              a.z,
              new T.Color('#eab7c2'),
              1,
            );
      }
    },
    clamp01 = (v) => Math.max(0.12, Math.min(1, v));
  const A = ['#3f6b34', '#54803b', '#6e9444', '#37603a'],
    B = ['#4d7440', '#6d9150', '#86a45c'];
  for (const [z, w] of [
    [-1150, 520],
    [1780, 560],
  ])
    cloud(X + 620, 1500, z, 300, 1750, w, 1100, 58, A, 0.05);
  for (const [x, z, r] of [
    [3300, -1500, 760],
    [3500, 2300, 880],
    [3000, -3000, 900],
    [3700, 3900, 900],
    [3900, -300, 420],
    [3900, 1100, 460],
  ])
    cloud(X + x, r * 0.55, z, r * 0.8, r * 0.8, r, 620, 66, A, 0.07);
  cloud(X + 6700, 3900, 2100, 1700, 1500, 2100, 2600, 120, B);
  cloud(X + 6400, 3000, 900, 700, 600, 800, 500, 110, B);
  cloud(X + 9800, 3300, -2600, 1900, 1900, 2400, 1500, 170, B);
  cloud(X + 12200, 4300, 5200, 2400, 2500, 3000, 1300, 210, B);
  cloud(X + 13000, 3600, -7000, 2400, 2300, 3000, 1100, 210, B);
  const g = geo(P, N, I);
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 3));
  g.setAttribute('aM', new T.BufferAttribute(new Float32Array(M), 3));
  o.push(g);
  const bark = '#4a4640';
  o.push(
    paint(
      pipe(
        [
          [X + 6900, -40, 2000],
          [X + 6850, 1300, 2050],
          [X + 6750, 2500, 1950],
          [X + 6700, 3900, 2100],
        ],
        (t) => 170 - 110 * t,
        10,
      ),
      bark,
      1,
      0,
      14,
    ),
    paint(
      pipe(
        [
          [X + 6830, 1700, 2030],
          [X + 6600, 2500, 1500],
          [X + 6400, 3100, 900],
        ],
        (t) => 80 - 50 * t,
        8,
      ),
      bark,
      1,
      0,
      14,
    ),
    paint(
      pipe(
        [
          [X + 9900, -40, -2600],
          [X + 9800, 3300, -2600],
        ],
        150,
        8,
      ),
      bark,
      1,
      0,
      14,
    ),
  );
  for (let z = -6200; z < 6600; z += 165) {
    if (Math.abs(z - 380) < 420) continue;
    const h = 980 + noise(z * 0.01, 3, 1) * 40;
    o.push(
      paint(at(box(26, h, 96, 4, 1), X + 4600, h / 2, z, 0, 0, noise(z, 1, 1) * 0.02), '#dfe5e4', 1, 0, 14),
      paint(
        at(new T.ConeGeometry(68, 70, 4, 1), X + 4600, h + 34, z, 0, Math.PI / 4, 0, [0.27, 1, 1]),
        '#dfe5e4',
        1,
        0,
        14,
      ),
    );
  }
  for (const y of [300, 760])
    for (const [a, b] of [
      [-6200, -60],
      [820, 6600],
    ])
      o.push(paint(at(box(30, 80, b - a, 4, 1), X + 4630, y, (a + b) / 2), '#d3dbda', 1, 0, 14));
  o.push(
    paint(at(new T.PlaneGeometry(26000, 40000), X + 13010, -40, 300, -Math.PI / 2), '#5f7f45', 1, 0, 13),
    paint(at(new T.PlaneGeometry(60000, 20000), X + 21000, 8000, 300, 0, -Math.PI / 2), '#fff', 1, 0, 11),
  );
  return join(o);
}
export function shutter(side) {
  const o = [],
    c = '#17352b',
    W = 940,
    H = R.door.spring - 20,
    b = (w, h, d, x, y, z, rz = 0) =>
      o.push(paint(at(box(d, h, w, 5, 1), 0, y, side * x, 0, 0, rz), c, 0.45, 0, 7));
  for (const x of [50, W / 2, W - 50]) b(90, H, 46, x, H / 2 + 10);
  for (const y of [90, H / 2, H - 60]) b(W, 130, 46, W / 2, y + 10);
  const n = 25;
  for (let i = 0; i < n; i++) {
    const y = 190 + (i * (H - 330)) / n;
    if (Math.abs(y - H / 2) < 110) continue;
    for (const x of [W * 0.27, W * 0.74])
      (o.push(paint(at(box(12, 104, W * 0.43, 3, 1), 0, 0, 0, 0, 0, 0.62), c, 0.45, 0, 7), null),
        at(o[o.length - 2], 0, y, side * x));
  }
  o.push(paint(at(ball(26, 16, 12), -52, 1150, side * (W - 60)), '#d9a441', 0.2, 1));
  return join(o.filter(Boolean));
}

export function house(u, { cells = 240, layers = 3, leaves = 1 } = {}) {
  const m = stone(u, layers),
    far = [],
    near = [],
    W = R.x1 - R.x0,
    cx = (R.x0 + R.x1) / 2,
    D = R.light - R.dark,
    cz = (R.light + R.dark) / 2;
  far.push(
    wall(W, R.top, cx, R.top / 2, R.dark, 0, 15),
    wall(W, R.top, cx, R.top / 2, R.light, Math.PI, 9),
    wall(D, R.top, R.x0, R.top / 2, cz, Math.PI / 2, 1),
    wall(D, R.top, R.x1, R.top / 2, cz, -Math.PI / 2, 10),
    paint(at(new T.PlaneGeometry(W, D), cx, 0, cz, -Math.PI / 2), '#fff', 0.3, 0, 3),
    paint(at(new T.PlaneGeometry(W, D), cx, R.top, cz, Math.PI / 2), '#fff', 0.9, 0, 2),
  );
  for (let i = 0; i < R.bays; i++) {
    const x = R.first + i * R.step;
    far.push(
      paint(at(new T.PlaneGeometry(R.half * 2, 2700), x, 2300, R.glass, 0, Math.PI), '#fff', 1, 0, 6),
      frame(x),
    );
    const w = [
      reveal(x),
      paint(at(box(R.half * 2 + 160, 60, 900, 14, 2), x, R.sill - 28, 3560), '#fff', 0.5, 0, 5),
    ];
    far.push(w);
  }
  {
    const n = R.north,
      H = n.spring - n.sill;
    for (const x of n.at) {
      const c = '#1a2426',
        z = n.glass + 18,
        b = (w, h, X, y) => far.push(paint(at(box(w, h, 30, 4, 1), x + X, y, z), c, 0.4));
      far.push(
        paint(at(new T.PlaneGeometry(n.half * 2, 1600), x, 1780, n.glass), '#fff', 1, 0, 6),
        arcade(x, n, R.dark, n.glass, 2),
      );
      for (const s of [-1, 0, 1])
        b(s ? 34 : 24, s ? H : H + n.half, s * (n.half - 16), n.sill + (s ? H : H + n.half) / 2);
      for (let i = 0; i <= 3; i++) b(n.half * 2, i % 3 ? 20 : 34, 0, n.sill + (i * H) / 3);
      far.push(
        paint(at(new T.TorusGeometry(n.half - 16, 18, 6, 36, Math.PI), x, n.spring, z), c, 0.4),
        paint(
          at(new T.TorusGeometry(n.half + 24, 32, 8, 48, Math.PI), x, n.spring, R.dark + 6),
          '#b9c6c8',
          0.3,
        ),
        ...[-1, 1].map((k) =>
          paint(at(box(62, H, 50, 14, 2), x + k * (n.half + 24), n.sill + H / 2, R.dark + 6), '#b9c6c8', 0.3),
        ),
        paint(at(box(n.half * 2 + 150, 44, 330, 10, 1), x, n.sill - 20, R.dark - 90), '#fff', 0.5, 0, 5),
      );
    }
  }
  far.push(
    paint(at(box(W, 46, 70, 12, 1), cx, 2226, R.dark + 30), '#fff', 0.5, 0, 5),
    paint(at(box(D, 46, 70, 12, 1), R.x0 + 30, 2226, cz, 0, Math.PI / 2), '#fff', 0.5, 0, 5),
  );
  for (let i = 0; i < 6; i++)
    far.push(paint(at(box(150, 210, D, 10, 1), -3600 + i * 2400, R.top - 100, cz), '#141a17', 0.7));
  // pipes along the dark wall, and the pool in the floor
  for (const [y, r] of [
    [2300, 24],
    [2362, 15],
  ])
    far.push(
      paint(
        pipe(
          [
            [R.x0, y, R.dark + 70],
            [6900, y, R.dark + 70],
          ],
          r,
          12,
          2,
        ),
        '#93a3a6',
        0.45,
      ),
    );
  for (let x = R.x0 + 400; x < 6900; x += 1200)
    far.push(paint(at(box(40, 130, 90, 8, 1), x, 2330, R.dark + 45), '#93a3a6', 0.45));
  const px = (POOL.x0 + POOL.x1) / 2,
    pw = POOL.x1 - POOL.x0,
    pd = POOL.z1 - POOL.z0;
  for (const [w, x, z, r] of [
    [pw, px, POOL.z0, 0],
    [pw, px, POOL.z1, Math.PI],
    [pd, POOL.x0, 0, Math.PI / 2],
    [pd, POOL.x1, 0, -Math.PI / 2],
  ])
    far.push(wall(w, 700, x, -350, z, r, 1, 0.6));
  for (const [w, d, x, z] of [
    [pw + 520, 260, px, POOL.z0 - 130],
    [pw + 520, 260, px, POOL.z1 + 130],
    [260, pd, POOL.x0 - 130, 0],
    [260, pd, POOL.x1 + 130, 0],
  ])
    far.push(paint(at(box(w, 70, d, 22, 2), x, 6, z), '#fff', 0.4, 0, 5));
  const t = tap(500, -1802),
    tub = bowl(
      TUB.x,
      TUB.z,
      TUB.hx,
      TUB.hz,
      TUB.r,
      [
        [-160, 500],
        [-70, 540],
        [-34, 640],
        [-22, 860],
        [-20, 884],
        ...arcs(4, 886, 24, Math.PI, -0.9, 10),
        [14, 846],
        [10, 700],
        [-60, 330],
        [-150, 200],
        [-190, 160],
        [-190, 90],
      ],
      '#c9764a',
      0.25,
      1,
      4,
    );
  near.push(tub, t.mesh, foam(cells));
  far.push(
    paint(at(box(TUB.hx * 2 - 260, 150, TUB.hz * 2 - 240, 20, 2), TUB.x, 75, TUB.z), '#fff', 0.5, 0, 5),
  );
  far.push(
    rail(4980, 5620, 1700, R.dark, 1),
    towel(5120, 1712, R.dark + 22, 1),
    stool(5060, -2210, 0.4),
    folded(5060, 452, -2210, 0.3),
    rail(8020, 9100, 1700, R.light, -1),
    towel(8190, 1712, R.light - 22, -1),
    towel(8800, 1712, R.light - 22, -1, 380, 700),
    stool(8330, 2880, 0.2),
    pail(8960, 2900),
    pail(2950, -2250),
    paint(at(box(120, 34, 74, 16, 3), -2790, R.sill + 20, 3420, 0, 0.5), '#bcd0c6', 0.3),
  );
  near.push(paint(at(box(110, 32, 70, 15, 3), 200, 921, -556, 0, 0.25), '#c6d8d0', 0.3));
  // the short wall by the first turn: a round mirror over a stone shelf, with towels either side
  {
    const X = R.x0 + 4,
      q = Math.PI / 2,
      side = (g, z) => at(g, X, 0, z, 0, q);
    far.push(
      paint(at(new T.CircleGeometry(600, 72), X + 34, 1720, -120, 0, q), '#e6eef0', 0.02, 1),
      paint(at(new T.TorusGeometry(618, 30, 10, 80), X + 26, 1720, -120, 0, q), '#aebcc0', 0.35),
      paint(at(box(260, 60, 1700, 14, 2), X + 130, 960, -120), '#fff', 0.5, 0, 5),
      ...[-620, 380].map((z) => paint(at(box(200, 180, 70, 10, 2), X + 100, 850, z), '#a9b8bb', 0.5)),
      ...[rail(-560, 560, 1700, 0, 1), towel(-270, 1712, 18, 1, 400, 900), towel(250, 1712, 18, 1, 440, 820)]
        .flat()
        .map((g) => side(g, 1290)),
      ...[rail(-330, 330, 1700, 0, 1), towel(0, 1712, 18, 1, 460, 960)].flat().map((g) => side(g, -1560)),
      folded(X + 150, 990, 380, q + 0.08),
      paint(at(box(74, 34, 120, 16, 3), X + 150, 1007, -480, 0, 0.3), '#bcd0c6', 0.3),
      pail(X + 420, 760),
      stool(X + 460, -900, 0.3),
    );
  }
  const F = new T.Mesh(join(far), m),
    G = new T.Mesh(garden(leaves), m),
    B = new T.Mesh(join(near), m),
    wm = water(u),
    wp = water(u),
    tw = new T.Mesh(
      at(new T.PlaneGeometry(TUB.hx * 2 - 50, TUB.hz * 2 - 50), TUB.x, TUB.water, TUB.z, -Math.PI / 2),
      wm,
    ),
    pool = new T.Mesh(at(new T.PlaneGeometry(pw, pd), px, POOL.water, 0, -Math.PI / 2), wp);
  wm.uniforms.uTint.value.set(0.03, 0.038, 0.036);
  wp.uniforms.uTint.value.set(0.012, 0.034, 0.03);
  wp.uniforms.uSkin.value = 0.35;
  const doors = [1, -1].map((s) => {
    const o = new T.Mesh(shutter(s), m);
    o.position.set(R.x1 - 30, 0, R.door.z - s * R.door.half);
    return o;
  });
  const ivy = '#17352b',
    bz = (g, x) => paint(at(g, x, R.door.spring, R.door.z, 0, -Math.PI / 2), ivy, 0.45, 0, 7),
    fan = new T.Mesh(
      join([
        bz(new T.TorusGeometry(R.door.half - 14, 34, 8, 60, Math.PI), R.x1 + 6),
        bz(new T.TorusGeometry(330, 20, 8, 40, Math.PI), R.x1 + 6),
        paint(at(box(60, 84, R.door.half * 2, 8, 1), R.x1 + 6, R.door.spring, R.door.z), ivy, 0.45, 0, 7),
        ...[-2, -1, 0, 1, 2].map((i) =>
          at(
            paint(at(box(34, 640, 34, 5, 1), 0, 640, 0, i * 0.52), ivy, 0.45, 0, 7),
            R.x1 + 6,
            R.door.spring,
            R.door.z,
          ),
        ),
        ...[-1, 1].map((k) =>
          paint(
            at(
              box(120, R.door.spring, 70, 8, 1),
              R.x1 + 10,
              R.door.spring / 2,
              R.door.z + k * (R.door.half + 20),
            ),
            ivy,
            0.45,
            0,
            7,
          ),
        ),
      ]),
      m,
    );
  for (const o of [F, G, B, tw, pool, fan, ...doors]) o.frustumCulled = false;
  return {
    m,
    F,
    G,
    B,
    tw,
    pool,
    doors,
    fan,
    lip: t.lip,
    open(k) {
      doors.forEach((d, i) => {
        d.rotation.y = (i ? -1 : 1) * smooth(0, 1, k) * 1.75;
      });
    },
  };
}
