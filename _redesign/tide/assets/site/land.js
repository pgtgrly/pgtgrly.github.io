/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What stands on the land. Everything is planted once; the age of its spot decides whether it is there.
import * as T from './kit/three.min.js';
import { V, at, geo, join, paint, painted, box, ball, turn, pipe, sheet, mesh, drawn } from './kit/geo.js';
import { stuff } from './kit/look.js';
import { mix, smooth, noise, fbm, rng } from './kit/shape.js';
import { distance } from './kit/strokes.js';
import { solid } from './kit/letters.js';
import { bomb, BRAND } from './kit/studio.js';
import { robot, fetch, frozen } from './kit/mascot.js';
import { WHEN } from './time.js';
import { plots } from './plots.js';
import { font, loaded } from './faces.js';
import words, { tiles } from './speller.js';
await loaded;
// foam: torn lace, thick where there is a lot of it and threads where there is little
const LACE =
  'float lace(vec2 p,float t,float k){if(k<.004)return 0.;p+=(vec2(wn(vec3(p*.55,t*.3)),wn(vec3(p*.55+17.,t*.3)))-.5)*2.6;float big=wn(vec3(p*.33,t*.2)),a=0.,b=.533;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<4;i++){a+=b*(1.-abs(wn(vec3(p,t*.5+float(i)))*2.-1.));p=r*p*2.07+3.1;b*=.5;}float lo=mix(.9,.38,clamp(k*(.45+1.1*big),0.,1.));return smoothstep(lo,lo+.2,a)*smoothstep(0.,.2,k);}\n';

export const H = 12.5,
  SPOT = { bomb: [53, 6], blocks: [53, 19] }; // one square, which belongs to the studio
const wet = (x, z) => {
  const a = x + Math.sin(z * 0.11) * 3,
    b = z + Math.cos(x * 0.09) * 3;
  return Math.abs(b - 21.5 - 9 * Math.sin(a * 0.045 + 1.2) - 5 * Math.sin(a * 0.11));
}; // about how far the river is
const nearSpot = (x, z) =>
  Math.hypot(x - SPOT.bomb[0], z - SPOT.bomb[1]) < 10.5 ||
  (Math.abs(x - SPOT.blocks[0]) < 15 && Math.abs(z - SPOT.blocks[1] - 1) < 7);
// shadows have to grow and shrink with the thing that casts them
const depth = (uni, vhead, vert, side) => {
  const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, ...(side ? { side } : {}) });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\n' + vhead)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vert);
  };
  m.customProgramCacheKey = () => 'tide' + vert;
  return m;
};
const planted = (env) => ({
  vhead: WHEN + 'varying float vIA;varying float vHi;',
  vert: `vec3 ip=instanceMatrix[3].xyz;float jj=hs(ip.xz*3.7);vec4 wn4=when(ip.xz);vIA=wn4.r;float ia=wn4.r+(jj-.5)*.34;float s=${env};vHi=position.y;transformed.xz*=mix(.35,1.,smoothstep(0.,.7,s));transformed.y*=s;if(s<.012)transformed*=0.;transformed.y+=wn4.b*1.6/length(instanceMatrix[1].xyz);`,
});
export function build(w, time) {
  const { look } = w,
    uni = time.uni,
    D = w.spare ? Math.min(w.detail, 0.34) : w.detail,
    S = w.scene,
    out = {};
  const soil = look.tile({
    size: w.spare ? 320 : w.phone ? 512 : 1024,
    bump: 1.1,
    height: `h=.012*tf(p,6.)+.004*tn(p*90.,90.);grains(p,46.,.5,.36,.25,h,id);vec3 c=cells(p,9.);id.x=smoothstep(.0,.05,c.x);id.y=tf(p,4.);`,
    colour: `c=vec3(.62+.5*id.y)*(.86+.2*id.z);rough=.92;`,
  });
  const fine = look.tile({
    size: w.spare ? 256 : 512,
    bump: 0.5,
    height: `h=.004*tf(p,12.)+.002*tn(p*110.,110.);id=vec3(tf(p,5.),0.,0.);`,
    colour: `c=vec3(.84+.24*id.x);rough=.7;`,
  });

  /* the ground: near it is even, far away it runs out to hills */
  const far = (t) => Math.sign(t) * (Math.abs(t) * 78 + 760 * Math.abs(t) ** 7),
    G = w.spare ? 92 : w.phone ? 112 : 150,
    land = sheet(G, G, (i, j) => {
      const x = far(i * 2 - 1),
        z = far(j * 2 - 1) - 14,
        r = Math.hypot(x, z + 14),
        up = smooth(95, 330, r);
      return [
        x,
        up *
          (10 + 58 * Math.max(0, fbm(x * 0.006 + 3, z * 0.006, 1.7) + 0.1) * smooth(110, 420, r) * 1.6) *
          (z > 60 ? 0.3 : 1) -
          up * 9,
        z,
      ];
    });
  {
    const n = land.attributes.normal;
    if (n.getY(0) < 0) {
      const I = land.index.array;
      for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]];
    }
    land.computeVertexNormals();
  }
  const ground = mesh(
    land,
    stuff(soil, {
      map: 'flat',
      scale: 0.085,
      vary: 0.22,
      key: 'land',
      uniforms: { ...uni, uBomb: { value: V(SPOT.bomb[0], 0, SPOT.bomb[1]) } },
      vhead: WHEN,
      vert: 'transformed.y+=when(position.xz).b*1.6;',
      head:
        WHEN +
        LACE +
        `uniform vec3 uBomb;
// sunlight gathered by waves into a moving net on the sea floor
float net(vec2 uv,float t){vec2 p=mod(uv*6.2832,6.2832)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float k=t*(1.-3.5/float(n+1));i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)/.005),p.y/(cos(i.y+k)/.005)));}c=1.17-pow(c/4.,1.4);return min(pow(abs(c),8.),1.6);}
vec3 streets(vec2 p,out float road){vec2 q=p/5.2,g=abs(fract(q)-.5),i=floor(q);float m=max(g.x,g.y);road=smoothstep(.405,.425,m);vec3 l=vec3(0.);float lane=g.x>g.y?1.:0.;float al=lane>.5?p.y:p.x,ln=lane>.5?floor(q.x+.5):floor(q.y+.5),sd=lane>.5?fract(q.x)-.5:fract(q.y)-.5;float dir=sd>0.?1.:-1.;float v=fract(al*.11*dir-uT*(.16+.1*hs(vec2(ln,4.)))+hs(vec2(ln,dir)));float car=smoothstep(.05,.0,abs(v-.5))+smoothstep(.03,.0,abs(v-.12));float w=smoothstep(.02,.0,abs(abs(sd)-.462)-.006);l+=(dir>0.?vec3(1.,.86,.6):vec3(1.,.12,.05))*car*w*4.;float lamp=smoothstep(.16,.0,length(vec2(fract(al/2.6)-.5,(m-.42)*4.)));l+=vec3(1.,.55,.2)*lamp*road*.9;return l;}`,
      extra: `{vec4 t4=when(W.xz+(wn(W*.9)-.5)*1.6);float a=t4.r,I=eIce(a),M=eMead(a),C=eCity(a),N=eNight(a),L=eGlass(a),Z=eSea(a),sum=I+M+C+L+Z+1e-3;float road;vec3 lit=streets(W.xz,road);float b1=wn(W*.16),b2=wn(W*.55+7.);
float crack=smoothstep(.05,.0,abs(wn(W*.22+3.)-.5))+.7*smoothstep(.06,.0,abs(wn(W*.61)-.5));vec3 ice=mix(vec3(.24,.50,.68),vec3(.55,.76,.88),smoothstep(.35,.7,b1))*(1.-.42*min(crack,1.)*vec3(1.,.62,.32));
float bk=bank(W.xz),canal=smoothstep(2.7,2.1,bk);vec3 mead=mix(vec3(.085,.19,.035),vec3(.27,.36,.075),b1)*(.7+.55*b2);mead=mix(mead,vec3(.46,.42,.13),smoothstep(.6,.8,b2)*.4);mead=mix(mead,wn(vec3(W.xz*.05,20.))>.5?vec3(.62,.58,.40):vec3(.55,.16,.14),smoothstep(.50,.66,wn(vec3(W.xz*.10,8.)))*smoothstep(.45,.75,wn(W*3.1))*.75);mead=mix(mead,vec3(.62,.51,.33),smoothstep(3.9,2.9,bk+b2*.8));mead=mix(mead,mix(vec3(.10,.34,.36),vec3(.012,.12,.17),smoothstep(2.6,.6,bk)),canal);
vec3 city=mix(vec3(.50,.37,.28),vec3(.22,.17,.16),road);city=mix(city,mix(vec3(.66,.6,.5),vec3(.02,.2,.22),canal),smoothstep(3.1,2.8,bk));road*=1.-smoothstep(3.1,2.8,bk);ice=mix(ice,vec3(.30,.55,.74),canal*.8);
vec3 gls=mix(vec3(.36,.2,.52),vec3(.72,.46,.66),smoothstep(.3,.75,b1+.25*sin(W.z*1.1+b2*9.+W.x*.35)*.5));
vec3 sea=mix(vec3(.004,.03,.05),vec3(.01,.09,.11),b1);
vec3 base=(ice*I+mead*M+city*C+gls*L+sea*Z)/sum;c=c*base;rough=mix(rough,.16,I*(1.-min(crack,1.)));rough=mix(rough,.12,clamp(canal*(C+M),0.,1.));rough=mix(rough,.09,Z);
if(Z>.01){vec2 q=W.xz;vec3 wv=vec3(0.);for(int i=0;i<4;i++){float f=.35*pow(1.9,float(i)),an=float(i)*1.7+.6;vec2 dd=vec2(cos(an),sin(an));float ph=dot(q,dd)*f+uT*(.7+.35*float(i))+wn(W*.2)*4.;wv.xz+=dd*cos(ph)*.055/(1.+float(i)*.35);}n=normalize(mix(n,vec3(-wv.x,1.,-wv.z),Z));}
if(I>.01)n=normalize(mix(n,vec3(0.,1.,0.),.55*I));if(canal*(M+C)>.01){float rp=sin(W.x*2.1+uT*1.6+b2*9.)*.05+sin(W.x*4.7-W.z*1.9+uT*2.3)*.03;n=normalize(mix(n,vec3(rp,1.,rp*.6),canal*(M+C)));}
c*=mix(vec3(1.),day(a)*mix(vec3(1.),vec3(.55,.75,1.4),N),1.);glow+=lit*N*(1.-canal);if(Z>.01){vec2 nw=W.xz+vec2(wn(W*.11),wn(W*.11+9.))*9.;float nt=net(nw*.043,uT*.5+3.)*.75+net(nw.yx*.071+.3,uT*.42+8.)*.35;glow+=Z*(vec3(.004,.045,.065)*(.5+b1)+vec3(.10,.62,.66)*nt*(.35+.75*b1)*.62);}
float bd=length(W.xz-uBomb.xz),late=smoothstep(1.7,2.2,a);vec3 disc=bd<8.1?vec3(1.,.13,.012):vec3(.88,.84,.74);float pl=smoothstep(9.5,9.35,bd)*late*(1.-Z);c=mix(c,disc*mix(1.,.42,N)*(.85+.3*b2),pl);glow*=1.-pl;glow+=vec3(1.,.35,.08)*exp(-bd*.13)*.32*N;
float fo=lace(W.xz*.62,uT,t4.g)*(.6+.4*t4.g);c=mix(c,vec3(1.),clamp(fo,0.,1.)*.5);glow+=mix(vec3(1.,.93,.78),vec3(.65,.9,1.),step(2.5,a))*fo*mix(.42,1.5,1.-day(a));}`,
    }),
    { cast: false },
  );
  S.add(ground);
  out.ground = ground;

  /* the name, which is in every age */
  const text = solid(words.name.toUpperCase().split(/\s+/), {
      height: H,
      weight: 0.145,
      depth: 0.46,
      bevel: 0.014,
      gap: 0.33,
      lead: 1.42,
      steps: 1,
    }),
    body = join(text.letters.map((l) => l.g));
  body.rotateX(-Math.PI / 2);
  body.translate(0, H * 0.23, 0);
  out.box = text.box;
  out.high = H * 0.46;
  const name = mesh(
    body,
    stuff(fine, {
      scale: 0.16,
      vary: 0.12,
      key: 'name',
      uniforms: uni,
      vhead: WHEN,
      vert: 'transformed.y+=when(position.xz).b*1.2;',
      head: WHEN + LACE,
      extra: `{vec4 t4=when(W.xz+(wn(W*1.3)-.5)*.9);float a=t4.r,I=eIce(a),M=eMead(a),C=eCity(a),N=eNight(a),L=eGlass(a),Z=eSea(a),sum=I+M+C+L+Z+1e-3,up=smoothstep(.4,.75,G.y),h=W.y/${(H * 0.46).toFixed(2)};float b1=wn(W*.7),b2=wn(W*2.3);vec2 sd=vec2(abs(G.x)>abs(G.z)?W.z:W.x,W.y);
vec3 ice=mix(mix(vec3(.3,.58,.82),vec3(.8,.92,1.),h*.7+b1*.35),vec3(.96,.985,1.),up);
vec3 mead=mix(mix(vec3(.50,.36,.22),vec3(.96,.92,.82),smoothstep(.0,.5,h+(b1-.5)*.4)),vec3(1.,.965,.88),up);mead=mix(mead,vec3(.16,.27,.06),(1.-up)*smoothstep(.16,.02,h+(b2-.5)*.2));mead*=1.-.16*(1.-up)*smoothstep(.4,.6,sin(sd.y*7.+b1*3.));
vec2 wi=vec2(sd.x*1.15,sd.y*1.75),wf=fract(wi),wc=floor(wi);float pane=step(.16,wf.x)*step(wf.x,.84)*step(.22,wf.y)*step(wf.y,.86);vec3 city=mix(vec3(.86,.7,.52),mix(vec3(.1,.24,.27),vec3(.7,.42,.25),step(.8,hs(wc))),pane*(1.-up));vec2 tg=W.xz*.72,tf_=abs(fract(tg)-.5);float bed=step(max(tf_.x,tf_.y),.33)*step(.86,hs(floor(tg)));city=mix(city,mix(vec3(1.,.93,.80),vec3(.16,.42,.22),bed),up);
vec3 gls=mix(vec3(.42,.86,.78),vec3(.98,.95,1.),up*.75+.2*b1);vec3 sea=mix(vec3(.02,.05,.06),vec3(.9,.95,.95),up);
c=c*(ice*I+mead*M+city*C+gls*L+sea*Z)/sum;c*=mix(day(a),1.,0.);rough=mix(rough,.12,clamp(L+I*.4,0.,1.));
vec3 V_=normalize(cameraPosition-W);float fr=pow(1.-max(dot(V_,n),0.),3.);
glow+=N*mix(vec3(1.,.62,.27)*pane*step(.36,hs(wc+3.))*(.5+1.2*hs(wc+9.))*(.2+.8*(1.-up)),vec3(1.,.8,.52)*(.52+.62*smoothstep(.36,.3,max(tf_.x,tf_.y))),up)*mix(.95,1.,up);
glow+=L*(.5+.5*cos(6.283*(fr*1.6+W.y*.12+vec3(0.,.33,.67))))*(fr*.8+.03)*vec3(.7,1.,.95);glow+=Z*(up*vec3(.5,.95,1.)*(.5+.2*sin(uT*.8+W.x*.15))+(1.-up)*vec3(.05,.8,.9)*exp(-W.y*1.4)*.8);
float fo=lace(W.xz*.62,uT,t4.g)*(.6+.4*t4.g);glow+=vec3(1.,.95,.85)*fo*mix(.3,1.2,1.-day(a));o=mix(o,1.,.3);}`,
    }),
  );
  name.frustumCulled = false;
  S.add(name);
  out.name = name;
  const ink = distance(text.text.strokes),
    clear = (x, z) => ink(x, -z) - 0.145 * H;

  /* a city, planted on its streets */
  const R = rng(11),
    towers = [[], [], []],
    span = 78;
  for (let x = -span; x <= span; x += 5.2)
    for (let z = -92; z <= 62; z += 5.2) {
      const cx = Math.floor(x / 5.2) * 5.2 + 2.6,
        cz = Math.floor(z / 5.2) * 5.2 + 2.6,
        big = R() < 0.2,
        tall = 1.4 + 22 * Math.max(0, fbm(cx * 0.03, cz * 0.03, 4) + 0.04);
      for (const [dx, dz] of big
        ? [[0, 0]]
        : [
            [-1.05, -1.05],
            [1.05, -1.05],
            [-1.05, 1.05],
            [1.05, 1.05],
          ]) {
        if (!big && R() > 0.8 * (0.55 + 0.45 * D)) continue;
        const X = cx + dx,
          Z = cz + dz,
          d = clear(X, Z);
        if (d < 1.15 || nearSpot(X, Z) || wet(X, Z) < 5.4) continue;
        const low = X > 28 && X < 74 && Z > 14 && Z < 60,
          lim = smooth(1, 11, d),
          h = (big ? 1.7 : 0.55 + R()) * Math.min(mix(1.6, tall + 1, lim), low ? 1.5 : Z > 20 ? 4.2 : 99),
          r = big ? 1.75 : 0.72 + R() * 0.24;
        towers[Math.floor(R() * 3)].push([X, -0.1, Z, (Math.floor(R() * 4) * Math.PI) / 2, 0, 0, r, h]);
      }
    }
  const ringed = (rows, n) => T.toCreasedNormals(turn(rows, n), 0.6),
    twisted = (steps) => {
      const g = new T.BoxGeometry(1.7, 1, 1.7, 1, steps, 1).translate(0, 0.5, 0),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i),
          a = y * 1.1,
          x = p.getX(i) * (1 - y * 0.22),
          z = p.getZ(i) * (1 - y * 0.22);
        p.setX(i, x * Math.cos(a) - z * Math.sin(a));
        p.setZ(i, x * Math.sin(a) + z * Math.cos(a));
      }
      return T.toCreasedNormals(g, 0.9);
    },
    // each of the three as it looks close by, from far off, and as a shadow
    stepped = [
      ringed(
        [
          [1, 0],
          [1, 0.5],
          [0.86, 0.52],
          [0.86, 0.74],
          [0.62, 0.77],
          [0.6, 0.9],
          [0.2, 0.93],
          [0.05, 1.12],
          [0.001, 1.13],
        ],
        8,
      ),
      ringed(
        [
          [1, 0],
          [1, 0.5],
          [0.86, 0.52],
          [0.86, 0.74],
          [0.62, 0.77],
          [0.6, 0.9],
          [0.2, 0.93],
          [0.001, 1.13],
        ],
        8,
      ),
      ringed(
        [
          [1, 0],
          [1, 0.5],
          [0.86, 0.74],
          [0.6, 0.9],
          [0.001, 1.1],
        ],
        8,
      ),
    ],
    turned = [twisted(14), twisted(8), twisted(5)],
    capped = [
      ringed(
        [
          [0.5, 0],
          [0.4, 0.3],
          [0.36, 0.62],
          [0.6, 0.74],
          [1.12, 0.82],
          [1.16, 0.87],
          [0.9, 0.96],
          [0.4, 1],
          [0.001, 1.01],
        ],
        12,
      ),
      ringed(
        [
          [0.5, 0],
          [0.36, 0.62],
          [0.6, 0.74],
          [1.12, 0.82],
          [1.16, 0.87],
          [0.9, 0.96],
          [0.001, 1.01],
        ],
        11,
      ),
      ringed(
        [
          [0.5, 0],
          [0.36, 0.62],
          [1.16, 0.85],
          [0.001, 1],
        ],
        9,
      ),
    ];
  const city = planted('smoothstep(1.3,2.05,ia)*smoothstep(3.95,3.45,ia)'),
    tower = stuff(fine, {
      scale: 0.3,
      vary: 0.1,
      key: 'tower',
      uniforms: uni,
      vhead: city.vhead,
      vert: city.vert,
      head: WHEN + 'varying float vIA;varying float vHi;',
      extra: `{float a=vIA,N=eNight(a),up=smoothstep(.6,.8,G.y);vec3 pal=vK<.34?vec3(.92,.8,.62):vK<.56?vec3(.82,.33,.17):vK<.74?vec3(.1,.38,.4):vK<.88?vec3(.94,.62,.42):vec3(.95,.92,.86);vec2 q=vec2(vT.x*12.,W.y*2.1),f=fract(q),i=floor(q);float pane=step(.14,f.x)*step(f.x,.8)*step(.2,f.y)*step(f.y,.84)*(1.-up);c*=mix(pal,vec3(.06,.12,.14),pane*.75);c*=.72+.4*smoothstep(0.,3.,W.y);c*=day(a);glow+=N*pane*step(.42,hs(i+vK*91.))*mix(vec3(1.,.55,.2),vec3(.55,.85,1.),step(.82,hs(i.yx+vK*37.)))*(.6+1.6*hs(i+5.));glow+=N*up*step(.9,vHi)*(vK<.3?vec3(2.4,.25,.1)*(.5+.5*sin(uT*2.+vK*60.)):vec3(.2,.5,.6)*.5);}`,
    });
  const cityD = depth(uni, city.vhead, city.vert);
  [stepped, turned, capped].forEach((shapes, i) => plots(w, shapes, towers[i], tower, cityD));

  /* the meadow */
  const tufts = [],
    // five blades to a tuft, each a strip that ends in a point. rows: how high up it has corners
    blades = (rows, wide) =>
      join(
        [0, 1, 2, 3, 4].map((i) => {
          const a = i * 2.4,
            s = 0.5 + (0.5 * ((i * 7) % 5)) / 5,
            P = [],
            I = [];
          rows.forEach((v, k) => {
            const out = 0.12 + 0.05 * i + v * v * 0.5 * s,
              half = v < 1 ? 0.075 * wide * (1 - v * 0.85) : 0;
            for (const e of v < 1 ? [-1, 1] : [0])
              P.push(
                Math.cos(a) * out - e * half * Math.sin(a),
                v * s,
                Math.sin(a) * out + e * half * Math.cos(a),
              );
            if (!k) return;
            const q = 2 * k;
            I.push(q - 2, q - 1, q);
            if (v < 1) I.push(q - 1, q + 1, q);
          });
          return geo(P, null, I);
        }),
      );
  for (let i = 0; i < 24000 * D; i++) {
    const x = (R() - 0.5) * 156,
      z = -92 + R() * 154;
    if (clear(x, z) < 0.35 || (Math.hypot(x - SPOT.blocks[0], z - SPOT.blocks[1]) < 9 && R() < 0.7)) continue;
    const s = (0.7 + R() * 0.9) * (1 + 0.5 * noise(x * 0.15, z * 0.15, 2));
    tufts.push([x, 0, z, R() * 6, 0, 0, s * 1.15, s]);
  }
  const mead = planted('smoothstep(.36,.95,ia)*smoothstep(1.85,1.3,ia)*(1.+uOdd.z*3.)*step(3.3,bank(ip.xz))'),
    sway =
      'transformed.xz+=vec2(sin(uT*1.6+ip.x*.22+ip.z*.1),cos(uT*1.3+ip.z*.2))*.16*position.y*position.y;',
    grass = stuff(fine, {
      scale: 0.2,
      vary: 0.15,
      key: 'grass',
      side: T.DoubleSide,
      uniforms: uni,
      vhead: mead.vhead,
      vert: mead.vert + sway,
      head: WHEN + 'varying float vIA;varying float vHi;',
      extra: `{vec3 g1=mix(vec3(.05,.13,.025),vec3(.30,.46,.10),vHi);vec3 g2=mix(vec3(.09,.16,.03),vec3(.62,.64,.20),vHi);vec3 g=mix(g1,g2,smoothstep(.35,.7,wn(vec3(W.xz*.09,3.))+(vK-.5)*.25));float fl=smoothstep(.47,.60,wn(vec3(W.xz*.10,8.)))*step(.3,vK)*smoothstep(.34,.55,vHi);vec3 pt=wn(vec3(W.xz*.05,20.))>.5?mix(vec3(1.,.96,.9),vec3(.98,.72,.12),step(.7,vK)):mix(vec3(.93,.10,.06),vec3(.93,.42,.72),step(.72,vK));c*=mix(g*(.62+.6*vHi),pt,fl);n=normalize(mix(n,vec3(0.,1.,0.),.6));c*=day(vIA);}`,
    });
  plots(w, [blades([0, 0.5, 1], 1.1), blades([0, 1], 1.3)], tufts, grass);
  // a trunk and three balls of leaves, round enough for where they are seen from
  const treeG = ([sides, steps], ...balls) =>
      join([
        paintUV(
          pipe(
            [
              [0, 0, 0],
              [0.06, 0.4, 0.03],
              [0.02, 0.8, 0],
            ],
            (t) => 0.07 - 0.03 * t,
            sides,
            steps,
          ),
          0,
        ),
        paintUV(at(ball(1, ...balls[0]), 0.02, 0.86, 0, 0, 0, 0, [0.52, 0.4, 0.52]), 1),
        paintUV(at(ball(1, ...balls[1]), 0.3, 0.7, 0.16, 0, 0, 0.1, [0.34, 0.27, 0.34]), 1),
        paintUV(at(ball(1, ...balls[1]), -0.26, 0.74, -0.2, 0, 0, -0.1, [0.32, 0.24, 0.32]), 1),
      ]),
    trees = [];
  for (let i = 0; i < 1500 * D; i++) {
    const x = (R() - 0.5) * 158,
      z = -92 + R() * 152;
    if (clear(x, z) < 2.6 || nearSpot(x, z) || fbm(x * 0.045, z * 0.045, 9) < 0.03 + R() * 0.16) continue;
    const s = 2.4 + R() * 3.2;
    trees.push([x, 0, z, R() * 6, 0, 0, s, s]);
  }
  const treeP = planted(
      'smoothstep(.5,1.02,ia)*smoothstep(2.0,1.45,ia)*(1.+uOdd.z*1.4)*step(4.2,bank(ip.xz))',
    ),
    treeM = stuff(fine, {
      scale: 0.25,
      vary: 0.2,
      key: 'tree',
      uniforms: uni,
      vhead: treeP.vhead,
      vert: treeP.vert,
      head: WHEN + 'varying float vIA;varying float vHi;',
      extra: `{c*=vT.x>.5?(vK>.90?vec3(.95,.55,.62):vK>.82?vec3(.86,.52,.10):mix(vec3(.075,.19,.045),vec3(.27,.38,.07),fract(vK*7.)))*(.62+.62*wn(W*1.7))*(.7+.45*smoothstep(-.4,.9,n.y)):vec3(.16,.09,.05);c*=day(vIA);}`,
    });
  plots(
    w,
    [treeG([6, 5], [14, 9], [12, 7]), treeG([4, 2], [12, 7], [9, 6]), treeG([3, 1], [9, 5], [7, 4])],
    trees,
    treeM,
    depth(uni, treeP.vhead, treeP.vert),
  );

  /* glass, and ice */
  const spike = () =>
      T.toCreasedNormals(
        turn(
          [
            [0.5, 0],
            [0.62, 0.55],
            [0.44, 0.82],
            [0.001, 1],
          ],
          5,
        ),
        0.2,
      ),
    cr = [];
  for (let i = 0; i < 2300 * D; i++) {
    const x = (R() - 0.5) * 156,
      z = -92 + R() * 154,
      k = fbm(x * 0.06, z * 0.06, 21);
    if (clear(x, z) < 1.4 || nearSpot(x, z) || k < 0.06) continue;
    const h = (1 + R() * 3.4) * (1 + 6 * Math.max(0, k - 0.1)) * mix(0.55, 1, smooth(1, 10, clear(x, z)));
    cr.push([x, -0.3, z, R() * 6, (R() - 0.5) * 0.8, (R() - 0.5) * 0.8, 0.28 + h * 0.1, h]);
  }
  const glassP = planted(
      'max(smoothstep(3.4,3.95,ia)*smoothstep(4.75,4.3,ia),.3*smoothstep(.5,.1,ia)*step(.5,jj))',
    ),
    glass = stuff(fine, {
      scale: 0.3,
      vary: 0.1,
      key: 'glass',
      coat: 0.6,
      uniforms: uni,
      vhead: glassP.vhead,
      vert: glassP.vert,
      head: WHEN + 'varying float vIA;varying float vHi;',
      extra: `{float I=eIce(vIA);vec3 V_=normalize(cameraPosition-W);float fr=1.-max(dot(V_,n),0.);vec3 ir=.5+.5*cos(6.283*(fr*1.2+vK*.7+vHi*.3+vec3(0.,.33,.67)));c*=mix(mix(vec3(.3,.8,.72),vec3(.75,.4,.9),vK),vec3(.75,.9,1.),I);rough=.1;glow+=(ir*.28*fr+mix(vec3(.35,1.,.75),vec3(1.,.45,.8),vK)*(1.-vHi)*(1.-vHi)*.35)*(1.-I);}`,
    });
  plots(w, [spike(), spike(), spike()], cr, glass, depth(uni, glassP.vhead, glassP.vert));

  /* lights that fly over the city, and over the last sea */
  const NF = Math.round(1500 * D),
    seeds = new Float32Array(NF * 4);
  for (let i = 0; i < NF * 4; i++) seeds[i] = R();
  const fg = new T.BufferGeometry();
  fg.setAttribute('position', new T.BufferAttribute(new Float32Array(NF * 3), 3));
  fg.setAttribute('s', new T.BufferAttribute(seeds, 4));
  out.fly = new T.Points(
    fg,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { ...uni, uSize: (out.size = { value: 900 }) },
      vertexShader:
        WHEN +
        `attribute vec4 s;uniform float uSize;varying vec4 vC;void main(){float dir=s.w>.5?1.:-1.,l=fract(s.x+uT*(.012+.02*s.y)*dir)*160.-80.,ln=(floor(s.z*30.)-15.)*5.2+(dir>0.?.35:-.35);vec3 p=fract(s.w*7.)>.5?vec3(l,3.5+s.y*8.5,ln-14.):vec3(ln,3.5+s.y*8.5,l-14.);float a=when(p.xz).r,N=eNight(a),Z=eSea(a);p.y=mix(p.y,.5+1.6*s.y+.4*sin(uT+s.x*40.),Z);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(uSize*(.13+.1*s.z)/-v.z,0.,26.)*step(.05,N+Z);vC=vec4(s.z<.4?vec3(1.,.7,.35):s.z<.7?vec3(.5,.9,1.):vec3(1.,.3,.25),N*1.+Z*.8);}`,
      fragmentShader:
        'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(vC.rgb*vC.a*(pow(1.-d,3.)*3.+smoothstep(.3,.0,d)*5.),1.);}',
    }),
  );
  out.fly.frustumCulled = false;
  S.add(out.fly);

  /* the only animals that don't care what year it is */
  const mg = sheet(28, 12, (i, j) => {
      const x = i * 2 - 1,
        ax = Math.abs(x),
        z = j * 2 - 1,
        chord = (1 - ax ** 1.5) * 0.62 + 0.03,
        thick = (1 - z * z) * (1 - ax) ** 1.4 * 0.13;
      return [x, thick + 0.02, z * chord + ax * ax * 0.35 - 0.05];
    }),
    under = sheet(28, 12, (i, j) => {
      const x = 1 - i * 2,
        ax = Math.abs(x),
        z = j * 2 - 1,
        chord = (1 - ax ** 1.5) * 0.62 + 0.03;
      return [x, -(1 - z * z) * (1 - ax) ** 1.4 * 0.05, z * chord + ax * ax * 0.35 - 0.05];
    }),
    tail = pipe(
      [
        [0, 0.02, 0.5],
        [0, 0.03, 0.9],
        [0, 0.0, 1.5],
      ],
      (t) => 0.025 * (1 - t * 0.9),
      5,
      10,
    );
  const mm = painted({
      key: 'manta',
      uniforms: uni,
      side: T.DoubleSide,
      vhead: WHEN,
      vert: 'float mp=modelMatrix[3].x*.05;float ax=abs(position.x);transformed.y+=(sin(uT*1.5-ax*2.2+mp)*.34)*ax*ax;',
    }),
    manta = join([
      paint(mg, '#22304a', 0.5),
      paint(under, '#e8e2d6', 0.6),
      paint(tail, '#22304a', 0.5),
      ...[-1, 1].map((s) => paint(at(ball(0.03, 8, 6), s * 0.16, 0.06, -0.52), '#ffd27a', 0.3, 0, 2)),
    ]);
  out.mantas = [0, 1, 2].map((i) => {
    const m = mesh(manta, mm, { receive: false });
    m.scale.setScalar([9, 5.5, 4][i]);
    m.frustumCulled = false;
    S.add(m);
    return m;
  });

  /* a time bomb */
  out.claim = uni.uClaim = { value: 0 };
  const upTo = (e) => ({
      vhead: WHEN + '\nuniform float uClaim;',
      vert: `vec3 ip=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;float ia=when(ip.xz).r;float s=mix(${e},1.,uClaim);transformed*=max(s,.0001);`,
      uniforms: uni,
    }),
    dress = (m, e) => {
      const q = upTo(e);
      m.customDepthMaterial = depth(uni, q.vhead, q.vert);
      m.frustumCulled = false;
      return m;
    };
  {
    const e = 'smoothstep(1.7,2.15,ia)',
      b = bomb(),
      g = new T.Group(),
      m = painted({ ...upTo(e), key: 'bomb' + e });
    for (const [k, c, r, mt, gl] of [
      ['body', '#0d0e11', 0.22, 0.2, 0],
      ['cap', '#22242a', 0.35, 0.4, 0],
      ['fuse', '#8d6c42', 0.9, 0, 0],
      ['crack', BRAND.ivory, 0.6, 0, 0.7],
      ['star', '#ffd9a0', 0.4, 0, 5],
    ])
      g.add(dress(mesh(paint(b[k], c, r, mt, gl), m), e));
    g.scale.setScalar(5.6);
    g.position.set(SPOT.bomb[0], 5.4, SPOT.bomb[1]);
    g.rotation.y = -0.35;
    S.add(g);
    out.bomb = g;
  }

  /* the short word, and what comes later: its last letters are not here yet, so you need a wave from the future */
  const apart = Math.min(5, 25 / Math.max(1, tiles.length)), // five blocks at full size, or more of them smaller
    face = (ch, gold) =>
      drawn(256, 256, (x, w_) => {
        x.fillStyle = gold ? '#ffb928' : '#fbf7ec';
        x.fillRect(0, 0, w_, w_);
        x.strokeStyle = gold ? '#d98a0a' : '#9cc4ea';
        x.lineWidth = 12;
        x.strokeRect(14, 14, w_ - 28, w_ - 28);
        x.fillStyle = '#14265f';
        x.font = font(178, 800);
        x.textAlign = 'center';
        x.fillText(ch, w_ / 2, 192);
      });
  out.apart = apart;
  out.blocks = tiles.map(({ letter, i }) => {
    const e = 'smoothstep(1.7,2.1,ia)',
      q = upTo(e),
      g = box(4.4, 4.4, 4.4, 0.4, 3),
      A = g.attributes;
    for (let k = 0; k < A.uv.count; k++) {
      const n = [A.normal.getX(k), A.normal.getY(k), A.normal.getZ(k)],
        m = n.map(Math.abs),
        a = m.indexOf(Math.max(...m)),
        s = Math.sign(n[a]) || 1,
        X = A.position.getX(k),
        Y = A.position.getY(k),
        Z = A.position.getZ(k),
        [u, v] = a === 0 ? [-Z * s, Y] : a === 1 ? [X, -Z * s] : [X * s, Y];
      A.uv.setXY(k, u / 4.4 + 0.5, v / 4.4 + 0.5);
    }
    const f = face(letter, i % 2),
      m = new T.MeshPhysicalMaterial({
        map: f,
        emissiveMap: f,
        emissive: new T.Color(0.42, 0.38, 0.34),
        roughness: 0.4,
        clearcoat: 0.4,
        clearcoatRoughness: 0.3,
      });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uni);
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\n' + q.vhead)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + q.vert);
    };
    m.customProgramCacheKey = () => 'block' + e;
    const o = dress(mesh(g, m), e);
    o.position.set(SPOT.blocks[0] + (i - (tiles.length - 1) / 2) * apart, (2.2 * apart) / 5, SPOT.blocks[1]);
    o.userData.anchor = o.position.x;
    o.scale.setScalar(apart / 5);
    o.rotation.y = [0.1, -0.07, 0.05, -0.1, 0.08][i % 5];
    S.add(o);
    return o;
  });
  /* the studio's two, up on the blocks for the view, or on the square when there are none */
  const e = 'smoothstep(1.7,2.1,ia)';
  // Small ferries with striped bows take the pair out to see the lights.
  const ferry = join([
    paint(box(4.38, 0.48, 3.2), '#24355b', 0.24, 0.21),
    paint(at(box(4.48, 0.095, 3.29), 0, 0.115, 0), '#fcc358', 0.13, 0.28, 1.85),
    paint(at(box(4.15, 0.15, 2.95), 0, 0.305, 0), '#ab6036', 0.4, 0.1),
    ...[-1, 1].map((s) => paint(at(box(0.14, 0.33, 0.14), s * 2.01, 0.455, 1.39), '#fcf9c7', 0.12, 0.1, 2.3)),
  ]);
  const enamel = painted({ ...upTo(e), key: 'ferry' });
  out.crew = [];
  [
    [robot({ mug: false }).pose('wave', { snap: true }), 1, 2.2, 0.3],
    [fetch().look(0.5, 0.2).pose('sit', { snap: true }), 0, 2.6, 0.7],
  ].forEach(([who, block, size, turn]) => {
    const on = out.blocks[block],
      m = dress(
        mesh(frozen(who), painted({ ...upTo(e), key: 'crew', frag: 'glowC+=diffuseColor.rgb*.50;' })),
        e,
      );
    m.scale.setScalar((size * apart) / 5);
    m.position.set(
      on ? on.position.x : SPOT.blocks[0] - 2 + block * 4,
      on ? (4.4 * apart) / 5 : 0,
      SPOT.blocks[1],
    );
    m.rotation.y = turn;
    const raft = dress(mesh(ferry, enamel), e);
    raft.position.set(SPOT.blocks[0] + (block ? 5.3 : -5.3), 1.7, SPOT.blocks[1]);
    raft.rotation.y = turn * 0.68;
    out.crew.push({ m, high: m.position.clone(), size: m.scale.x, block, raft });
    S.add(m, raft);
  });
  return out;
}
const paintUV = (g, v) => {
  const n = g.attributes.position.count,
    a = new Float32Array(n * 2).fill(v);
  g.setAttribute('uv', new T.BufferAttribute(a, 2));
  return g;
};
