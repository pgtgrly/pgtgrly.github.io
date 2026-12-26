/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The building: walnut, brass, glass and a floor polished by a hundred years of slippers.
import * as T from './kit/three.min.js';
import { V, at, join, box, ball, can, turn, pipe } from './kit/geo.js';

import {
  hall,
  U,
  BAY,
  WIDE,
  ROWS,
  RH,
  Y0,
  Y1,
  TOP,
  YT,
  XE,
  TX,
  TZ,
  TR,
  TROWS,
  TTOP,
  NOISE,
} from './light.js';
import { WALLS } from './pics.js';
import { WOOD, BRASS, p, slab, solid, side, tall, ladder } from './timber.js';
import { furnish } from './furniture.js';

export const FIRST = -7,
  DOOR = 9; // bays of the north wall
/* an archway through the shelves, and the long aisle behind it. The aisle runs straight away from where you first stand, and it is worked out in the glass of the doorway: walls of books, a barrel vault, green lamps, a window at the far end */
function aisle(k, mat) {
  const G = new T.Group(),
    c = BAY / 2,
    H = Y0 + 9 * RH - 0.022,
    R = 0.88,
    S = 2.2,
    yaw = Math.atan2((k + 0.5) * BAY, 11.6),
    L = [];
  G.position.x = k * BAY;
  const arc = [];
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI * (i / 24);
    arc.push(V(c - Math.cos(a) * (R + 0.05), S + Math.sin(a) * (R + 0.05), 0.11));
  }
  L.push(
    p(
      pipe([V(c - R - 0.05, 0.3, 0.11), ...arc, V(c + R + 0.05, 0.3, 0.11)], 0.05, 8, 90),
      '#6b3519',
      0.3,
      0,
      1,
    ),
  );
  for (const s of [-1, 1])
    L.push(
      slab(0.2, 0.34, 0.2, c + s * (R + 0.06) - 0.1, 0, 0.02, '#5e2f18', 0.32, 1),
      slab(0.17, 0.1, 0.17, c + s * (R + 0.05) - 0.085, S - 0.05, 0.03, '#6b3519', 0.3, 0),
    );
  L.push(
    p(at(box(0.17, 0.26, 0.16, 0.02, 1), c, S + R + 0.06, 0.11), '#7a4120', 0.3, 0, 1),
    slab(BAY - 0.15, 0.06, 0.2, 0.075, H - 0.06, 0, '#5e2f18', 0.3),
  );
  G.add(new T.Mesh(join(L), mat));
  const f = (v) => v.toFixed(4),
    g = new T.PlaneGeometry(BAY - 0.15, H).translate(c, H / 2, 0.07);
  G.add(
    new T.Mesh(
      g,
      hall({
        key: 'aisle',
        uniforms: { uAx: { value: new T.Vector4((k + 0.5) * BAY, Math.cos(yaw), Math.sin(yaw), k * 7.3) } },
        fhead: `uniform vec4 uAx;
const vec3 GL=vec3(.02,.34,.12);
vec3 lit(vec3 P,vec3 n,vec3 d,float r){float j=floor((P.z-.4)/3.2+.5);vec3 s=vec3(0.);for(float i=-1.;i<1.5;i++){vec3 l=vec3(0.,2.5,2.0+(j+i-.5)*3.2+.0)-P;if(l.z+P.z<1.)continue;float q=dot(l,l);vec3 u=l/sqrt(q);float dn=smoothstep(-.1,.55,u.y);float nl=max(dot(n,u),0.);vec3 h=normalize(u-d+vec3(1e-3,2e-3,0.));s+=vec3(1.,.6,.27)*(nl*(.1+dn)+pow(max(dot(n,h),0.),60.)*r*3.)/(.35+q*.55);}return s*2.6*uDim+vec3(.02,.013,.01);}
vec3 bookish(float z,float y,float px){float sh=.31,row=floor(y/sh),fy=fract(y/sh)*sh,bw=.043,id=floor(z/bw+h1(row*3.7+uAx.w)*9.),fz=fract(z/bw+h1(row*3.7+uAx.w)*9.),h=h2(vec2(id,row+uAx.w)),k=h2(vec2(id+7.,row));vec3 c=k<.2?vec3(.13,.028,.014):k<.4?vec3(.045,.07,.042):k<.58?vec3(.04,.06,.1):k<.78?vec3(.21,.11,.04):k<.9?vec3(.32,.24,.13):vec3(.09,.03,.035);c*=.7+.7*h;float fa=smoothstep(.9,.25,px/bw);c*=mix(.8,smoothstep(0.,.22,min(fz,1.-fz)),fa);float g=smoothstep(.007+px,.003,abs(fy-.045))+smoothstep(.007+px,.003,abs(fy-.17));c=mix(c,vec3(.5,.3,.09),min(g,1.)*fa*.6);float top=.2+.06*h;c*=mix(.8,1.-smoothstep(top-.004,top+.004+px,fy)*.92,smoothstep(.2,.06,px));c=mix(c,vec3(.12,.05,.022),smoothstep(sh-.026-px,sh-.022,fy));return c;}
`,
        frag: `float x=W.x-uAx.x,y=W.y;vec3 D=-V;D.z=-D.z;float in1=y<${f(S)}?${f(R)}-abs(x):${f(R)}-length(vec2(x,y-${f(S)}));
if(in1<0.){vec2 b=vec2(min(${f(BAY / 2 - 0.075)}-abs(x),1.),${f(H)}-y);float g=vn(vec3(W.x*30.,W.y*1.6,1.))*.6+vn(vec3(W.x*70.,W.y*4.,1.))*.4,ed=min(min(b.x,b.y),-in1);c=vec3(.085,.03,.012)*(.6+.75*g);r=.38;float mo=smoothstep(.012,.0,abs(ed-.07));c*=1.+mo*.8;c*=mix(.55,1.,smoothstep(0.,.06,-in1));}
else{r=1.;rf=0.;float t0=.42/max(D.z,.02),tx=(${f(R)}*sign(D.x)-x)/(abs(D.x)<1e-4?1e-4:D.x),ty=D.y<0.?-y/D.y:1e3;vec3 col;vec3 q=vec3(x,y,0.);float yy=y-${f(S)},A2=dot(D.xy,D.xy),B2=x*D.x+yy*D.y,C2=x*x+yy*yy-${f(R * R)},ta=A2>1e-6?(-B2+sqrt(max(B2*B2-A2*C2,0.)))/A2:1e3;float tr=(y+D.y*tx<${f(S)})?tx:ta;tr=min(tr,ty);
if(tr<t0){vec3 P=q+D*tr;bool fl=ty<=tr+1e-4;float g=vn(vec3(P.x*8.,P.y*3.,P.z*30.));col=(fl?vec3(.16,.07,.03):vec3(.12,.045,.018))*(.6+.7*g)*(vec3(1.,.58,.25)*(.16+P.z*1.1)*uDim+.02);}
else{vec3 P=q+D*t0;P=vec3(P.x*uAx.y,P.y,P.x*uAx.z);vec3 d=vec3(D.x*uAx.y-D.z*uAx.z,D.y,D.x*uAx.z+D.z*uAx.y);const float HW=1.28,VY=2.75,LEN=31.;if(abs(d.x)<4e-4)d.x=d.x<0.?-4e-4:4e-4;float a=(HW*sign(d.x)-P.x)/d.x,fl=d.y<0.?-P.y/d.y:1e3,en=d.z>1e-4?(LEN-P.z)/d.z:1e3;float Y2=P.y-VY,a2=dot(d.xy,d.xy),b2=P.x*d.x+Y2*d.y,c2=P.x*P.x+Y2*Y2-HW*HW,va=a2>1e-8?(-b2+sqrt(max(b2*b2-a2*c2,0.)))/a2:1e3;float wl=(P.y+d.y*a<VY)?a:va,t=min(min(wl,fl),en);vec3 H=P+d*t;float px=t*.0013+length(cameraPosition-W)*.0013;
if(t==en){vec2 w=vec2(H.x,H.y-1.05);float ar=w.y<1.6?.72-abs(w.x):.72-length(vec2(w.x,w.y-1.6));float mu=min(abs(abs(w.x)-.24),abs(fract(w.y*1.6)-.5)/1.6);col=vec3(.03,.014,.007);if(ar>0.&&w.y>0.)col=mix(vec3(.3,.42,.72),vec3(.75,.88,1.2),smoothstep(0.,2.4,w.y))*(1.5+uFlash*8.)*smoothstep(.01,.035,mu)*smoothstep(0.,.05,ar);}
else if(t==fl){float ru=smoothstep(.56,.54,abs(H.x));float g=vn(vec3(H.x*24.,H.z*2.,2.));vec3 b=vec3(.15,.062,.026)*(.6+.7*g);vec2 kk=abs(fract(vec2(H.x*1.8+.5,H.z*.9))-.5);float dm=kk.x+kk.y;vec3 rg=mix(vec3(.2,.016,.012),vec3(.4,.2,.05),smoothstep(.05,.02,abs(dm-.42))+smoothstep(.03,.01,abs(abs(H.x)-.47)));b=mix(b,rg,ru);col=b*lit(H,vec3(0.,1.,0.),d,.22*(1.-ru))*1.35;}
else if(H.y>=VY-.001){vec3 n=-vec3(H.x,H.y-VY,0.)/HW;float rb=smoothstep(.86,.9,abs(fract(H.z/3.2+.1)-.5)*2.);col=mix(vec3(.13,.055,.024),vec3(.24,.1,.04),rb)*(.75+.5*vn(H*vec3(5.,5.,2.)))*(lit(H,n,d,0.)*.75+vec3(.035,.018,.008)*uDim);}
else{vec3 n=vec3(-sign(H.x),0.,0.);float up=abs(fract(H.z/1.6)-.5)*1.6;vec3 b=H.y<.34||H.y>VY-.12?vec3(.13,.052,.022):bookish(H.z,H.y-.34,px);float ps=smoothstep(.72,.74,up);b=mix(b,vec3(.15,.06,.025)*(.8+.4*step(.76,up)),ps);col=b*lit(H,n,d,.12)*1.25;}
col=mix(col,vec3(.05,.025,.011)*uDim,1.-exp(-t*.028));
for(float j=8.;j>-.5;j--){float z=2.+(j+.5)*3.2-1.6,tj=(z-P.z)/d.z;if(tj<=0.||tj>t)continue;vec2 k=(P+d*tj).xy-vec2(0.,2.5);float s=length(k-vec2(0.,-.03));col+=vec3(1.,.55,.22)*uDim*(.028/(s*s+.05)+.006/(s+.2))*exp(-tj*.02);float hw=mix(.3,.1,clamp(k.y/.2,0.,1.)),sm=px*.7+.002;float in2=smoothstep(sm,-sm,abs(k.x)-hw)*smoothstep(-sm,sm,k.y+.0)*smoothstep(sm,-sm,k.y-.2);vec3 gs=GL*(.35+1.1*exp(-k.y*9.))*uDim*(1.+.8*exp(-(k.x+.08)*(k.x+.08)*144.))+vec3(.5,.4,.12)*smoothstep(.03,.0,k.y)*uDim;col=mix(col,gs,in2);col=mix(col,vec3(.12,.07,.02),smoothstep(sm+.006,.006,abs(k.x))*step(.2,k.y)*.8);col=mix(col,vec3(3.4,2.2,1.)*uDim,smoothstep(.13+sm,.13-sm,length(k*vec2(1.,2.6)+vec2(0.,.05)))*step(k.y,0.));}
}
if(!(col.r+col.g+col.b<60.))col=vec3(.3,.25,.2);c=vec3(0.);e=col*(1.+uFlash*.5);}`,
      }),
    ),
  );
  return G;
}
export function build(scene, plan) {
  const name = plan.name,
    out = {},
    mat = solid(),
    E = new T.Euler(),
    q = new T.Quaternion(),
    m = new T.Matrix4(),
    one = V(1, 1, 1),
    first = FIRST,
    n = XE / BAY - first;
  let L2 = null;
  const row = (geom, list, material, wall) => {
      const I = new T.InstancedMesh(geom, material, list.length);
      list.forEach((k, i) => I.setMatrixAt(i, m.makeTranslation(k * BAY, 0, 0).premultiply(WALLS[wall].m)));
      I.frustumCulled = false;
      scene.add(I);
      return I;
    },
    put = (geom, k, wall = 'N', material = mat) => {
      const o = new T.Mesh(geom, material);
      o.matrixAutoUpdate = false;
      o.matrix.makeTranslation(k * BAY, 0, 0).premultiply(WALLS[wall].m);
      scene.add(o);
      return o;
    },
    range = (a, b, not = []) =>
      Array.from({ length: b - a }, (_, i) => a + i).filter((k) => !not.includes(k));
  const odd = name.narrow ? [0, 1] : [-3, 2];
  row(join(side()), range(first, 4, odd), mat, 'N');
  for (const k of odd) {
    put(join(name.narrow ? side(true, true, 0, Y0 + 9 * RH) : side(true, true, 9)), k);
    if (!name.narrow) scene.add(aisle(k, mat));
  }
  /* what is not in the first picture is put up after it */
  out.rest = [
    () => {
      L2 = join(tall());
      row(L2, [4, 5, 6, 7, 8], mat, 'N');
      row(L2, range(-10, 7, [-9, -8]), mat, 'S');
    },
    () => {
      row(join(tall({ from: ROWS })), [-9, -8], mat, 'S');
      arch(scene, mat);
    },
    () => {
      const e = solid({ mode: 1 });
      row(L2, range(0, 6), e, 'E');
      const s = [];
      for (const z of [0, WIDE - 0.3])
        s.push(p(at(box(0.36, YT + 0.5, 0.3), XE + 0.1, (YT + 0.5) / 2, z + 0.15), WOOD, 0.36, 0, 1));
      scene.add(new T.Mesh(join(s), e));
    },
    () => shaft(scene, out),
    () => {
      put(join(tall({ from: ROWS })), DOOR);
      const G = (out.doorG = new T.Group()),
        d = new T.Mesh(join(tall({ to: ROWS, crown: false })), mat);
      G.position.set(DOOR * BAY + 0.02, 0, 0.06);
      d.position.set(-0.02, 0, -0.06);
      G.add(d);
      scene.add(G);
    },
    () => ladders(scene, out, mat),
  ];
  // what the lamps do to the dust
  {
    const n = 4 - first;
    const h = 5.4,
      w = 2.6,
      I = new T.InstancedMesh(
        new T.PlaneGeometry(w, h),
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          uniforms: { ...U, uBeam: { value: name.narrow ? 0.05 : 0.12 } },
          vertexShader:
            'varying vec2 vT;varying vec3 vW;varying float vK;void main(){vT=uv;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vW=w.xyz;vK=instanceMatrix[3][2]>7.?1.:0.;gl_Position=projectionMatrix*viewMatrix*w;}',
          fragmentShader: `varying vec2 vT;varying vec3 vW;varying float vK;${NOISE}
uniform float uBeam;void main(){float y=(1.-vT.y)*${h.toFixed(1)},x=(vT.x-.5)*${w.toFixed(1)},hw=.13+.3*y,g=exp(-x*x/(hw*hw)*1.5)*exp(-y*.5)*smoothstep(0.,.12,y)*smoothstep(${h.toFixed(1)},${(h - 1.6).toFixed(1)},y)*smoothstep(1.3,1.,abs(x));g*=.65+.7*vn(vec3(vW.x*1.4+uT*.05,vW.y*1.1-uT*.07,uT*.05+vK*9.));gl_FragColor=vec4(vec3(1.,.58,.25)*g*uBeam*uDim,1.);}`,
        }),
        n,
      );
    for (let i = 0; i < n; i++)
      I.setMatrixAt(i, m.makeTranslation((first + i + 0.5) * BAY, Y1 - h / 2, 0.62));
    I.frustumCulled = false;
    I.renderOrder = 5;
    scene.add(I);
    out.beams = I;
  }
  // the floor
  {
    const G = new T.PlaneGeometry(XE - first * BAY, WIDE + 0.6)
      .rotateX(-Math.PI / 2)
      .translate((XE + first * BAY) / 2, 0, WIDE / 2);
    const f = new T.Mesh(
      G,
      hall({
        key: 'floor',
        frag: `vec2 q=W.xz*1.02;float s=.13;vec2 a=vec2(q.x+q.y,q.x-q.y)*.7071/s;float ix=floor(a.x),iy=floor(a.y),L=6.;float t=mod(ix-iy,L*2.);vec2 g;float id,al;if(t<L){float st=ix-t;g=vec2((a.x-st)/L,fract(a.y));id=h2(vec2(st,iy));al=a.x;}else{float st=iy-(L*2.-1.-t);g=vec2((a.y-st)/L,fract(a.x));id=h2(vec2(ix+91.,st));al=a.y;}
float gr=vn(vec3(al*.5+id*90.,(t<L?a.y:a.x)*9.,id*31.))*.6+vn(vec3(al*1.7+id*50.,(t<L?a.y:a.x)*24.,3.))*.4;c=mix(vec3(.17,.075,.032),vec3(.075,.03,.013),id)*(.55+.8*gr);float px=length(fwidth(a));float jo=min(min(g.x,1.-g.x)*L,min(g.y,1.-g.y));float e2=smoothstep(.0,.05+px*.5,jo);c*=mix(.35,1.,mix(e2,.92,smoothstep(.25,.9,px)));r=.2+.16*vn(W*vec3(1.3,1.,1.3))+.12*gr*(1.-smoothstep(.2,1.,px));N=normalize(N+vec3((id-.5)*.02,0.,(h1(id*9.)-.5)*.02));
float rug=smoothstep(1.62,1.6,abs(W.z-${(WIDE / 2).toFixed(2)}));if(rug>0.){float z=W.z-${(WIDE / 2).toFixed(2)},b=abs(z);vec2 k=vec2(W.x,z);float th=vn(vec3(k*160.,1.));vec2 u=abs(fract(k*vec2(.8333,.8333)+.5)-.5);float dm=u.x+u.y;vec3 cr=vec3(.17,.013,.011);cr=mix(cr,vec3(.026,.03,.075),smoothstep(.02,.0,abs(dm-.33)-.05));cr=mix(cr,vec3(.42,.2,.055),smoothstep(.012,.0,abs(dm-.42)-.008));cr=mix(cr,vec3(.42,.2,.055),smoothstep(.02,.01,length(u)-.05));cr=mix(cr,vec3(.026,.03,.075),step(1.3,b));cr=mix(cr,vec3(.42,.2,.055),smoothstep(.012,.0,abs(b-1.33)-.012)+smoothstep(.012,.0,abs(b-1.56)-.012));cr=mix(cr,vec3(.42,.2,.055),step(1.36,b)*step(b,1.53)*step(.5,fract(k.x*3.+step(1.445,b)*.5))*.5);c=cr*(.6+.7*th);r=.95;N=normalize(vec3((th-.5)*.5,1.,(vn(vec3(k*160.,7.))-.5)*.5));}`,
      }),
    );
    scene.add(f);
    out.floor = f;
    if (!name.narrow)
      f.material.fragmentShader = f.material.fragmentShader.replace(
        'N=normalize(N);vec3 d,s;',
        'float ax=abs(abs(W.x)-6.)-W.z*.12;e+=c*vec3(1.,.55,.23)*2.1*uDim*smoothstep(1.05,.55,ax)*exp(-W.z*.55)*step(0.,W.z);N=normalize(N);vec3 d,s;',
      );
  }
  // glass overhead, with the night and the rain on the far side of it
  {
    const R = WIDE / 2 + 0.02,
      G = new T.CylinderGeometry(R, R, XE - first * BAY, 60, 1, true, 0, Math.PI).rotateZ(Math.PI / 2);
    G.translate((XE + first * BAY) / 2, TOP, WIDE / 2);
    scene.add(
      new T.Mesh(
        G,
        new T.ShaderMaterial({
          side: T.DoubleSide,
          uniforms: U,
          vertexShader:
            'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
          fragmentShader: `varying vec3 vW;uniform float uT,uFlash,uDim;float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),f.x),f.y);}
void main(){float th=atan(vW.y-${TOP.toFixed(3)},vW.z-${(WIDE / 2).toFixed(2)});vec2 q=vec2(vW.x,th*${(WIDE / 2).toFixed(2)});float d=length(vW-cameraPosition);vec3 D=normalize(vW-cameraPosition);float cl=vn(q*.16+uT*.03)*.6+vn(q*.4-uT*.05)*.4;vec3 c=mix(vec3(.012,.02,.045),vec3(.05,.075,.13),cl*cl);c+=vec3(.5,.62,.9)*uFlash*(.15+cl);float mo=max(dot(D,normalize(vec3(.62,.6,-.32))),0.);c+=vec3(.55,.66,.9)*(pow(mo,60.)*.35+pow(mo,9.)*.05);
float w=0.;for(int i=0;i<2;i++){float s=7.+float(i)*9.;vec2 k=q*vec2(s,.9+float(i)*.5);float col=floor(k.x),v=h2(vec2(col,3.+float(i)));k.y+=uT*(.7+v*1.7)*(q.y>${(((WIDE / 2) * Math.PI) / 2).toFixed(2)}?1.:-1.)+v*40.;float r=h2(vec2(col,floor(k.y)));float wig=.5+.2*sin(k.y*7.+v*20.);w+=smoothstep(.2,.02,abs(fract(k.x)-wig))*step(.62,r)*smoothstep(1.,.2,fract(k.y));}c+=vec3(.16,.2,.28)*w*(.22+uFlash)*exp(-d*.045);
vec2 g=abs(fract(q/vec2(.8,.98))-.5)*vec2(.8,.98);float px=length(fwidth(q));float bar=smoothstep(.02+px,.018,min(.4-g.x,.49-g.y));c=mix(c,vec3(.006,.007,.009)+vec3(.09,.045,.018)*.3*uDim,bar*exp(-px*2.));c=mix(c,vec3(.012,.016,.03),1.-exp(-d*.014));gl_FragColor=vec4(c,1.);}`,
        }),
      ),
    );
    const rib = new T.TorusGeometry(R - 0.05, 0.075, 8, 48, Math.PI),
      I = new T.InstancedMesh(p(rib, '#3a1c0e', 0.4, 0, 3), mat, n + 1);
    for (let i = 0; i <= n; i++)
      I.setMatrixAt(
        i,
        m.compose(V((first + i) * BAY, TOP, WIDE / 2), q.setFromEuler(E.set(0, Math.PI / 2, 0)), one),
      );
    I.frustumCulled = false;
    scene.add(I);
  }
  // a half moon of glass over each end
  for (const [X, s] of [
    [XE + 0.05, 1],
    [first * BAY, -1],
  ]) {
    const end = new T.Mesh(
      new T.PlaneGeometry(WIDE + 1, TOP + WIDE / 2 + 2)
        .rotateY((-Math.PI / 2) * s)
        .translate(X, (TOP + WIDE / 2 + 2) / 2 - 1, WIDE / 2),
      hall({
        key: 'end' + s,
        mode: s > 0 ? 1 : 0,
        frag: `vec2 q=vec2(W.z-${(WIDE / 2).toFixed(2)},W.y-${(TOP + 0.1).toFixed(2)});float l=length(q),a=atan(q.y,q.x);c=vec3(.14,.065,.03);r=.6;float sp=abs(fract(a/6.2832*16.)-.5)*l*.52,gl=step(l,6.1)*step(.12,q.y)*smoothstep(.09,.13,sp)*smoothstep(.07,.11,abs(l-3.4))*smoothstep(.06,.1,abs(l-1.5));e=mix(vec3(.16,.22,.36),vec3(.5,.62,.85),smoothstep(5.,0.,length(q-vec2(-1.2,1.4))))*gl*(1.6+uFlash*9.);`,
      }),
    );
    scene.add(end);
  }
  furnish(scene, out, mat, m, name);
  return out;
}
function ladders(scene, out, mat) {
  const rail = (y) =>
      new T.Mesh(join([p(at(can(0.018, 0.018, 1, 10), 0, 0, 0, 0, 0, Math.PI / 2), BRASS, 0.2, 1, 3)]), mat),
    a = rail(),
    b = rail();
  a.scale.x = 40.8;
  a.position.set(3.6, 9.32, WIDE - 0.2);
  b.scale.x = 14.3;
  b.position.set(16.85, 9.32, 0.2);
  const g = ladder(9.55, 1.75, 9.32);
  out.ladS = new T.Mesh(g, mat);
  out.ladS.rotation.y = Math.PI;
  out.ladS.position.z = WIDE;
  out.ladN = new T.Mesh(g, mat);
  scene.add(a, b, out.ladS, out.ladN);
}
// the way through the south wall into the tower
function arch(scene, mat) {
  const x0 = 16.8,
    x1 = 21.6,
    H = Y0 + ROWS * RH - 0.022,
    c = TX,
    R = 2.08,
    S = 3.86,
    sh = new T.Shape();
  sh.moveTo(x0 - 1.2, 0);
  sh.lineTo(x1 + 1.2, 0);
  sh.lineTo(x1 + 1.2, H);
  sh.lineTo(x0 - 1.2, H);
  sh.closePath();
  const h = new T.Path();
  h.moveTo(c - R, 0);
  h.lineTo(c - R, S);
  h.absarc(c, S, R, Math.PI, 0, true);
  h.lineTo(c + R, 0);
  h.closePath();
  sh.holes.push(h);
  const g = new T.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false, curveSegments: 40 });
  g.translate(0, 0, WIDE + 0.32);
  const front = new T.Shape();
  front.moveTo(x0, 0);
  front.lineTo(x1, 0);
  front.lineTo(x1, H);
  front.lineTo(x0, H);
  front.closePath();
  front.holes.push(h);
  const f = new T.ExtrudeGeometry(front, { depth: 0.4, bevelEnabled: false, curveSegments: 40 });
  f.translate(0, 0, WIDE - 0.05);
  const L = [p(f, WOOD, 0.4, 0, 1)];
  const pts = [V(c - R - 0.06, 0.02, 0)];
  for (let i = 0; i <= 30; i++) {
    const a = (Math.PI * i) / 30;
    pts.push(V(c - Math.cos(a) * (R + 0.06), S + Math.sin(a) * (R + 0.06), 0));
  }
  pts.push(V(c + R + 0.06, 0.02, 0));
  for (const z of [WIDE - 0.07]) L.push(p(at(pipe(pts, 0.075, 8, 90), 0, 0, z), '#6b3519', 0.3, 0, 1));
  L.push(p(at(box(0.34, 0.5, 0.2, 0.03, 1), c, S + R + 0.12, WIDE - 0.1), '#7a4120', 0.3, 0, 1));
  for (const s of [-1, 1])
    L.push(
      p(at(box(0.34, 0.4, 0.22, 0.02, 1), c + s * (R + 0.08), 0.2, WIDE - 0.1), '#5e2f18', 0.32, 0, 1),
      p(at(box(0.3, 0.12, 0.2, 0.02, 1), c + s * (R + 0.06), S, WIDE - 0.1), '#6b3519', 0.3, 0, 0),
    );
  scene.add(new T.Mesh(join(L), mat));
  const b = [
    p(g, WOOD, 0.4, 0, 1),
    p(at(pipe(pts, 0.075, 8, 90), 0, 0, TZ - TR + 0.05), '#6b3519', 0.3, 0, 1),
  ];
  scene.add(new T.Mesh(join(b), solid({ mode: 2 })));
}
// the tower: four walls of shelves going up to a square of night
function shaft(scene, out) {
  const mat = solid({ mode: 2 }),
    m = new T.Matrix4(),
    G = (out.tower = new T.Group());
  scene.add(G);
  const seg = (from, to) => {
      const L = [];
      for (let k = 0; k < 3; k++)
        for (const g of tall({ from, to, plinth: from === 0, crown: false, post: false }))
          L.push(at(g, k * BAY));
      const y0 = from ? Y0 + from * RH : 0,
        H = Y0 + to * RH - y0;
      for (let k = 0; k < 4; k++)
        L.push(
          p(at(box(0.16, H, 0.34), k * BAY, y0 + H / 2, -0.1), WOOD, 0.36, 0, 1),
          p(at(box(0.07, H, 0.03), k * BAY, y0 + H / 2, 0.085), '#6b3519', 0.3, 0, 1),
        );
      return join(L);
    },
    A = seg(0, ROWS),
    B = seg(ROWS, TROWS);
  for (const k of ['T0', 'T1', 'T2', 'T3'])
    for (const g of k === 'T3' ? [B] : [A, B]) {
      const o = new T.Mesh(g, mat);
      o.matrixAutoUpdate = false;
      o.matrix.copy(WALLS[k].m);
      G.add(o);
    }
  {
    const s = [
        p(pipe([V(0, -0.16, 0.08), V(0, -0.2, 0.3), V(0, -0.06, 0.42)], 0.014, 6, 10), BRASS, 0.25, 1, 3),
        p(
          at(
            turn(
              [
                [0.05, -0.04],
                [0.06, -0.02],
                [0.03, 0.0],
              ],
              14,
            ),
            0,
            0,
            0.43,
          ),
          BRASS,
          0.25,
          1,
          3,
        ),
        p(at(ball(0.075, 16, 12), 0, 0.06, 0.43), '#ffc073', 0.5, 0, 2),
        p(at(can(0.05, 0.05, 0.03, 14), 0, -0.16, 0.09, Math.PI / 2), BRASS, 0.3, 1, 3),
      ],
      g = join(s),
      L = [];
    for (const k of ['T0', 'T1', 'T2', 'T3'])
      for (let j = 0; j < 7; j++)
        for (const x of [BAY, BAY * 2])
          if (!(k === 'T3' && j < 1) && !(k === 'T0' && (j === 1 || j === 2))) L.push([k, x, 2.9 + j * 3.6]);
    const I = new T.InstancedMesh(g, mat, L.length);
    L.forEach(([k, x, y], i) => I.setMatrixAt(i, m.makeTranslation(x, y, 0).premultiply(WALLS[k].m)));
    I.frustumCulled = false;
    G.add(I);
  }
  const f = new T.Mesh(
    new T.PlaneGeometry(TR * 2 + 0.4, TR * 2 + 0.4).rotateX(-Math.PI / 2).translate(TX, 0, TZ),
    out.floor.material.clone(),
  );
  f.material.uniforms = out.floor.material.uniforms;
  f.material.fragmentShader = f.material.fragmentShader.replace('#define MODE 0', '#define MODE 2');
  f.material.customProgramCacheKey = () => 'towerfloor';
  G.add(f);
  const top = new T.Mesh(
    new T.PlaneGeometry(TR * 2 + 0.6, TR * 2 + 0.6).rotateX(Math.PI / 2).translate(TX, TTOP + 0.1, TZ),
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: U,
      vertexShader:
        'varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 vW;uniform float uT,uFlash,uDim;float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),f.x),f.y);}
void main(){vec2 q=vW.xz-vec2(${TX.toFixed(2)},${TZ.toFixed(2)});float r=length(q),cl=vn(q*.5+uT*.05)*.6+vn(q*1.3-uT*.08)*.4;vec3 c=mix(vec3(.03,.06,.15),vec3(.16,.26,.46),cl*cl)*1.6;c+=vec3(.5,.62,.9)*uFlash*(.3+cl)*1.5;c+=vec3(.7,.85,1.15)*(exp(-dot(q-vec2(-1.1,1.),q-vec2(-1.1,1.))*1.6)*1.5+exp(-dot(q-vec2(-1.1,1.),q-vec2(-1.1,1.))*.25)*.25);vec2 a=abs(q);float bar=min(min(abs(fract(q.x/1.2+.5)-.5),abs(fract(q.y/1.2+.5)-.5))*1.2,abs(a.x-a.y)*.7);bar=min(bar,abs(max(a.x,a.y)-2.4));c=mix(c,vec3(.012,.01,.01),smoothstep(.075,.05,bar));gl_FragColor=vec4(c,1.);}`,
    }),
  );
  G.add(top);
}
