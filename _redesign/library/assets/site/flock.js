/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The books that belong to a picture. They stand in it, and when you walk on they pull out, open, fly across the building on their own covers and shelve themselves into the next one. Whatever stood there flies back to fill the holes.
import * as T from './kit/three.min.js';
import { clamp, rng } from './kit/shape.js';
import { hall } from './light.js';
import { WALLS } from './pics.js';
import { BOOK, pick, words } from './stack.js';

const v4 = (...a) => new T.Vector4(...a),
  blank = new T.DataTexture(new Uint8Array(4), 1, 1);
blank.needsUpdate = true;
export class Flock {
  constructor(scene, stack) {
    this.stack = stack;
    this.scene = scene;
    this.set = new Map();
    const u = (this.u = {
      uP: { value: 0 },
      uBoom: { value: 0 },
      uBC: { value: new T.Vector3() },
      uMore: { value: 0 },
      uGate: { value: new T.Vector3() },
      uGS: { value: new T.Vector3(3, 2, 2) },
      uGV: { value: new T.Vector3(6, 0, 0) },
      uWA: { value: v4(0, 0, 0, 0) },
      uWB: { value: v4(0, 0, 0, 0) },
      tA: { value: blank },
      tB: { value: blank },
      uBA: { value: v4(0, 0, 1, 1) },
      uBB: { value: v4(0, 0, 1, 1) },
      uLit: { value: 0.03 },
      uPen: { value: v4(99, 0, 0, 0) },
    });
    const FRAG = this.frag(),
      mat = hall({
        key: 'flock',
        mode: 3,
        uniforms: { ...pick, ...words, ...u },
        vhead: `attribute vec4 aA,aB,sA,sB,kA,kB,aH,aT,aI;attribute float aP,aS;uniform float uP,uBoom,uMore;uniform vec4 uPen;uniform vec3 uGate,uGS,uGV,uBC;uniform vec4 uPick,uWA,uWB,uBlast;varying vec4 vB,vK,vH;varying vec3 vL,vNl;varying float vOut,vPart,vAir,vMix,vInk,vGlow;
vec3 herm(vec3 a,vec3 va,vec3 b,vec3 vb,float t){float t2=t*t,t3=t2*t;return (2.*t3-3.*t2+1.)*a+(t3-2.*t2+t)*va+(3.*t2-2.*t3)*b+(t3-t2)*vb;}
vec3 a1,b1,nA,nB,g0,gv;vec3 way(float x){return x<.5?herm(a1,nA*7.,g0,gv,x*2.):herm(g0,gv,b1,-nB*7.,x*2.-1.);}`,
        vert: `float sd=aT.y,late=floor(aT.z*.5),dark=mod(aT.z,2.),t=clamp(uP*1.95-aT.x*.95,0.,1.);nA=vec3(sin(aA.w),0.,cos(aA.w));nB=vec3(sin(aB.w),0.,cos(aB.w));vec3 R=vec3(h1(sd*91.3),h1(sd*47.7+3.),h1(sd*13.1+7.))-.5;
float dir=dark>.5?-1.:1.;g0=uGate+R*2.*uGS+vec3(0.,dark*-1.1,0.);gv=uGV*dir*(.8+.5*R.y);a1=aA.xyz+nA*(.4+.25*R.x);b1=aB.xyz+nB*(.4+.25*R.z);
float q=clamp((t-.1)/.8,0.,1.);q=mix(q,q*q*(3.-2.*q),.5);vec3 w0=t<.1?mix(aA.xyz,a1,smoothstep(0.,.1,t)):t>.9?mix(b1,aB.xyz,smoothstep(.9,1.,t)):way(q);float wa=smoothstep(.07,.2,t)*(1.-smoothstep(.77,.91,t)),mx=smoothstep(.36,.62,t);
vec3 d=normalize(way(min(q+.02,1.))-way(max(q-.02,0.))+vec3(1e-4,2e-4,0.));w0+=vec3(sin(uT*1.3+sd*40.),cos(uT*1.7+sd*70.),sin(uT*1.1+sd*20.))*.16*wa;
vec3 s=mix(sA.xyz,sB.xyz,mx);s*=mix(late==1.||late==3.?uMore:1.,late>1.5?uMore:1.,mx);if(aI.z>.5)s*=aI.z<1.5?smoothstep(.1,.35,t):1.-smoothstep(.65,.9,t);
// at rest: a finger on a spine, or a wave going through the picture
float rest=1.-smoothstep(0.,.02,min(t,1.-t)),id=t<.5?aI.x:aI.y,ph=t<.5?aT.w:aI.w;vec4 wv=t<.5?uWA:uWB;float pk=abs(id-uPick.x)<.5?uPick.y:abs(id-uPick.z)<.5?uPick.w:0.,k=(1.-dark)*rest,wx=abs(fract(ph-uT*wv.y+.5)-.5)*wv.z,pu=k*wv.x*max(0.,1.-wx)*max(0.,1.-wx),o=max(pk*.075*rest,pu);{vec2 h=uPen.y<.5?aH.xy:aH.zw;float dx=h.x-uPen.x;o+=k*step(h.y,uPen.z)*step(uPen.w,h.x)*exp(-dx*dx*30.)*.13;}vGlow=wv.w*pu;
vec3 nn=t<.5?nA:nB;float yw=t<.5?aA.w:aB.w;w0+=nn*o;
float turn=0.;if(uBoom>0.&&dark<.5){vec3 h0=w0-uBC;float b=max(uBoom-length(h0)*.035,0.),ou=1.-exp(-b*1.5),bk=smoothstep(2.1+sd*1.1,3.3+sd*1.1,b);vec3 dv=normalize(normalize(h0+R*.6)*(.7+R.x)+nn*(1.1+1.3*h1(sd*7.7))+R*.7);vec3 D=dv*(4.+7.5*h1(sd*3.3))*ou;D.y+=1.8*ou-.75*b*b*.5;D+=vec3(sin(uT*1.7+sd*50.),0.,cos(uT*1.3+sd*30.))*.35*ou;vec3 to=w0+D;to.y=max(to.y,.25+.4*sd);w0=mix(to,w0+nn*.35*(1.-smoothstep(.9,1.,bk)),bk);float wb=smoothstep(0.,.12,b)*(1.-smoothstep(.8,.97,bk));wa=max(wa,wb);turn=wb*(b*3.2+sd*9.);d=normalize(dv+vec3(sin(turn+sd*6.),cos(turn*.8+sd*3.),sin(turn*1.3))*1.1);}
vec3 up=vec3(0.,1.-1.75*step(.62,h1(sd*23.7)),0.)+vec3(R.x,0.,R.z)*2.6+vec3(sin(turn),0.,cos(turn))*min(turn,1.);up=normalize(up-d*dot(up,d)+1e-4);vec3 Zr=vec3(sin(yw),0.,cos(yw)),Z=normalize(mix(Zr,-up,wa)+1e-5),Y=mix(vec3(0.,1.,0.),d,wa);Y=normalize(Y-Z*dot(Y,Z)+1e-5);vec3 X=cross(Y,Z);
float fl=wa*(1.3+.52*sin(uT*(8.+5.*h1(sd*5.1))+sd*60.)),th=-aS*fl,c1=cos(th),s1=sin(th);vL=vec3(p.x*s.x,p.y*s.y,p.z*s.z);vNl=n;vec3 l=vec3(vL.x*c1+vL.z*s1,vL.y-s.y*.5,-vL.x*s1+vL.z*c1),n2=vec3(n.x*c1+n.z*s1,n.y,-n.x*s1+n.z*c1);
w0.y+=s.y*.5;vec3 cd=w0-cameraPosition;float cl=length(cd)+1e-3;w0=cameraPosition+cd/cl*max(cl,2.3*smoothstep(.2,.8,wa));
p=w0+X*l.x+Y*l.y+Z*l.z;n=X*n2.x+Y*n2.y+Z*n2.z;vB=vec4(s.x,s.y,0.,mx<.5?sA.w:sB.w);vK=mix(kA,kB,mx);vK.w=mx<.5?kA.w:kB.w;vH=aH;vPart=aP;vAir=wa;vMix=mx;vInk=1.-dark;vOut=o+wa+.4*smoothstep(0.,.1,t)*smoothstep(1.,.9,t);`,
        ...FRAG,
      });
    this.FRAG = FRAG;
    {
      const P = [],
        N = [],
        I = [],
        K = [],
        S = [],
        q = (a, n, part, s) => {
          const k = P.length / 3;
          for (const [i, v] of a.entries()) {
            P.push(...v);
            N.push(...(Array.isArray(n[0]) ? n[i] : n));
            K.push(part);
            S.push(s);
          }
          const e1 = a[1].map((v, i) => v - a[0][i]),
            e2 = a[2].map((v, i) => v - a[0][i]),
            c = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]],
            m = Array.isArray(n[0]) ? n[0] : n,
            f = c[0] * m[0] + c[1] * m[1] + c[2] * m[2] > 0;
          I.push(...(f ? [k, k + 1, k + 2, k, k + 2, k + 3] : [k, k + 2, k + 1, k, k + 3, k + 2]));
        };
      for (const s of [-1, 1]) {
        const at = (a) => [(s * a) / 2, -0.07 * a * a],
          nr = (a) => {
            const l = Math.hypot(a * 0.62, 1);
            return [(s * a * 0.62) / l, 0, 1 / l];
          };
        for (let i = 0; i < 2; i++) {
          const a = i / 2,
            b = (i + 1) / 2,
            A = at(a),
            B = at(b);
          q(
            [
              [A[0], 0, A[1]],
              [B[0], 0, B[1]],
              [B[0], 1, B[1]],
              [A[0], 1, A[1]],
            ],
            [nr(a), nr(b), nr(b), nr(a)],
            0,
            s,
          );
        }
        const x = s * 0.5;
        q(
          [
            [x, 0, -0.07],
            [x, 0, -1],
            [x, 1, -1],
            [x, 1, -0.07],
          ],
          [s, 0, 0],
          1,
          s,
        );
        q(
          [
            [0, 1, 0],
            [x, 1, -0.07],
            [x, 1, -1],
            [0, 1, -1],
          ],
          [0, 1, 0],
          2,
          s,
        );
        q(
          [
            [0, 0, 0],
            [x, 0, -0.07],
            [x, 0, -1],
            [0, 0, -1],
          ],
          [0, -1, 0],
          2,
          s,
        );
        q(
          [
            [0, 0, -1],
            [x, 0, -1],
            [x, 1, -1],
            [0, 1, -1],
          ],
          [0, 0, -1],
          2,
          s,
        );
        q(
          [
            [0, 0, 0],
            [0, 0, -1],
            [0, 1, -1],
            [0, 1, 0],
          ],
          [-s, 0, 0],
          3,
          s,
        );
      }
      this.base = [
        new T.Float32BufferAttribute(P, 3),
        new T.Float32BufferAttribute(N, 3),
        new T.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2),
        new T.Float32BufferAttribute(K, 1),
        new T.Float32BufferAttribute(S, 1),
      ];
      this.idx = I;
    }
    this.mesh = new T.Mesh(new T.BufferGeometry(), mat);
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
    this.kept = new Map();
  }
  frag() {
    return {
      fhead:
        BOOK.head +
        `varying vec4 vH;varying float vPart,vAir,vMix,vInk,vGlow;uniform sampler2D tA,tB;uniform vec4 uBA,uBB;uniform float uLit;uniform vec4 uPen;vec4 dab(sampler2D t,vec4 b,vec2 p){vec2 q=(p-b.xy)*b.zw;return texture2D(t,q)*step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);}`,
      frag:
        BOOK.frag(
          `if(vInk>.5){bool sp=vPart<.5;vec2 at=sp?vL.xy:vec2(0.,h*.5);vec4 k=mix(dab(tA,uBA,vH.xy+at),dab(tB,uBB,vH.zw+at),vMix);{vec2 h=uPen.y<.5?vH.xy:vH.zw;k.a*=1.-smoothstep(.08,.2,k.b-k.r)*step(h.y,uPen.z)*smoothstep(uPen.x-.03,uPen.x+.03,h.x+at.x);}nm=smoothstep(.12,.88,k.a);cut=sp?nm*(1.-nm)*4.*(1.-vAir):0.;float hs=fract(sd*5.3);if(sp)c*=mix(1.,.6,mix(dab(tA,uBA,vH.xy+at+vec2(0.,.07)).a,dab(tB,uBB,vH.zw+at+vec2(0.,.07)).a,vMix));c=mix(c,k.rgb/max(k.a,.02)*(.84+.24*hs),nm);if(nm>.5)st=3.;glow=vGlow+(vK.w>=0.?uLit:0.)*nm;}`,
          `else if(vPart>1.5){float ln=vPart<2.5?vn(vec3(vL.x*900.,vL.z*9.+vL.y*9.,sd)):vn(vL*vec3(1.,40.,40.)),tx=vPart>2.5?smoothstep(.35,.5,abs(fract(vL.y*95.)-.5)*2.)*step(abs(vL.z+.09),.06)*step(.02,vL.y)*step(vL.y,h-.03)*smoothstep(.3,.5,vn(vec3(vL.z*420.,floor(vL.y*95.)*7.,sd))):0.;c=mix(vec3(.6,.47,.29),vec3(.8,.67,.45),ln)*(1.-.45*tx);r=.9;lip=vec2(0.);}`,
        ) + 'float dp=smoothstep(-.03,-.2,vL.z)*(1.-vAir);o=1.-dp*.85;rf*=1.-vAir;if(W.z>15.3)rf=0.;',
      after: `if(vAir>.001){vec3 al=vec3(1.,.64,.35)*(1.15*max(dot(N,normalize(vec3(.35,.8,-.25))),0.)+.75*max(dot(N,normalize(vec3(-.5,-.55,.4))),0.)+.22)+vec3(.12,.2,.4)*pow(1.-max(dot(N,V),0.),2.);d=mix(d,al*uDim,vAir);s*=1.-vAir*.7;}`,
    };
  }
  /* a picture that is simply standing there: the same books, none of the sums for flying, and light from one wall only */
  still(pic) {
    let o = this.set.get(name(pic));
    if (!o || o.userData.of !== pic.slots) {
      const F = 5,
        n = pic.slots.length,
        d = Array.from({ length: F }, () => new Float32Array(n * 4));
      this.read(pic, pic.slots).forEach((x, i) => {
        d[0].set([...x.p, x.yaw], i * 4);
        d[1].set([x.w, 0.262 + (x.id % 9) * 0.001, x.d, pic.word ?? x.t], i * 4);
        d[2].set(x.c, i * 4);
        d[3].set([x.X, x.Y, x.ph, 0], i * 4);
        d[4].set([(x.id * 0.618) % 1, x.late, x.id, 0], i * 4);
      });
      const g = new T.InstancedBufferGeometry(),
        near = this.stack.lod[0];
      g.setAttribute('position', new T.Float32BufferAttribute(near[0], 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(near[1], 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((near[0].length / 3) * 2), 2));
      g.setIndex(near[2]);
      ['aA', 'sA', 'kA', 'aH', 'aI'].forEach((k, i) =>
        g.setAttribute(k, new T.InstancedBufferAttribute(d[i], 4)),
      );
      g.instanceCount = n;
      if (o) o.geometry.dispose();
      else {
        const m = { value: none },
          mode = pic.id === 2 ? 1 : pic.id === 3 ? 2 : 0;
        o = new T.Mesh(
          g,
          hall({
            key: 'stood',
            mode,
            uniforms: {
              ...pick,
              ...words,
              ...this.u,
              tA: { value: pic.map },
              tB: { value: pic.map },
              uBA: { value: pic.box },
              uBB: { value: pic.box },
              uWA: m,
            },
            vhead:
              'attribute vec4 aA,sA,kA,aH,aI;uniform float uMore;uniform vec4 uPick,uWA,uPen;varying vec4 vB,vK,vH;varying vec3 vL,vNl;varying float vOut,vPart,vAir,vMix,vInk,vGlow;',
            vert: `float pk=abs(aI.z-uPick.x)<.5?uPick.y:abs(aI.z-uPick.z)<.5?uPick.w:0.,wx=max(0.,1.-abs(fract(aH.z-uT*uWA.y+.5)-.5)*uWA.z),pu=uWA.x*wx*wx,dx=aH.x-uPen.x,o=max(pk*.075,pu)+step(aH.y,uPen.z)*step(uPen.w,aH.x)*exp(-dx*dx*30.)*.13;vGlow=uWA.w*pu;vec3 s=sA.xyz*mix(1.,uMore,aI.y);vL=p*s;vNl=n;vPart=n.z>.5?0.:1.;float c1=cos(aA.w),s1=sin(aA.w);vec3 l=vL+vec3(0.,0.,o);p=aA.xyz+vec3(l.x*c1+l.z*s1,l.y,-l.x*s1+l.z*c1);n=vec3(n.x*c1+n.z*s1,n.y,-n.x*s1+n.z*c1);vB=vec4(s.x,s.y,0.,sA.w);vK=kA;vH=vec4(aH.xy,aH.xy);vAir=vMix=0.;vInk=1.;vOut=o;`,
            ...this.FRAG,
          }),
        );
        o.frustumCulled = false;
        o.userData.wave = m;
        this.scene.add(o);
        this.set.set(name(pic), o);
      }
      o.geometry = g;
      o.userData.of = pic.slots;
    }
    if (pic.id === 2) {
      const { tA, tB, uBA, uBB } = o.material.uniforms;
      tA.value = tB.value = pic.map;
      uBA.value = uBB.value = pic.box;
    }
    o.userData.wave.value = pic.wave || none;
    return o;
  }
  // A still picture only needs the standing spines. In particular a
  // reduced-motion reader doesn't need four packed arrays of flights.
  park(pic) {
    if (this.on?.a !== pic || this.on?.g) {
      if (this.on?.g && !this.kept.has(this.key)) this.on.g.dispose();
      this.key = null;
      this.on = { a: pic };
    }
    this.u.uP.value = 0;
    this.show(true);
  }
  // standing or flying: only one of the two is ever drawn
  show(standing) {
    const L = this.on,
      m = this.u.uP.value,
      who = standing ? (m > 0.5 && L.b ? L.b : L.a) : null;
    for (const o of this.set.values()) o.visible = false;
    if (who) this.still(who).visible = true;
    this.mesh.visible = !who;
    this.stack.u.uAct.value.set(who ? who.id : L.a.id, who ? -9 : L.b ? L.b.id : -9);
  }
  read(pic, list) {
    return list.map(([y, i]) => {
      const f = WALLS[y.wall],
        X = y.k * 2.4 + y.A[i * 4],
        Y = y.A[i * 4 + 1],
        z = y.A[i * 4 + 2],
        c = Math.cos(f.yaw),
        s = Math.sin(f.yaw);
      return {
        X,
        Y,
        p: [f.o[0] + X * c + z * s, Y, f.o[1] - X * s + z * c],
        yaw: f.yaw,
        w: y.B[i * 4],
        h: y.B[i * 4 + 1],
        d: y.B[i * 4 + 2],
        t: y.B[i * 4 + 3],
        c: y.C.subarray(i * 4, i * 4 + 4),
        id: y.N[i * 2 + 1],
        late: pic.late?.(X, Y) ? 1 : 0,
        ph: phase(pic, X, Y),
      };
    });
  }
  // one crossing: the books of picture a go to picture b, and what stood in b goes to a. "how" says by which way through the building
  leg(a, b, how, keep = true) {
    const L = this.make(a, b, how, keep),
      key = L.key;
    if (this.on !== L || L.a !== a || L.b !== b) {
      L.a = a;
      L.b = b;
      if (this.on?.g && !this.kept.has(this.key)) this.on.g.dispose();
      this.on = L;
      this.key = keep ? key : null;
      this.mesh.geometry = L.g;
      const u = this.u;
      u.tA.value = a.map;
      u.uBA.value = a.box;
      u.uWA.value = a.wave || none;
      u.tB.value = b ? b.map : a.map;
      u.uBB.value = b ? b.box : a.box;
      u.uWB.value = b?.wave || none;
      if (how) {
        u.uGate.value.set(...how.g);
        u.uGS.value.set(...how.s);
        u.uGV.value.set(...how.v);
      }
    }
    return L;
  }
  make(a, b, how, keep = true) {
    const key = between(a, b);
    let L = keep && this.kept.get(key);
    if (!L) {
      const A = this.read(a, a.slots),
        B = b ? this.read(b, b.slots) : [],
        R = rng(a.id * 31 + (b?.id || 0) * 7 + 3),
        order = (l, k) =>
          l
            .map((o) => [o, k(o) + R() * 0.16])
            .sort((p, q) => p[1] - q[1])
            .map((p) => p[0]),
        span = (l) => {
          let lo = 1e9,
            hi = -1e9;
          for (const o of l) {
            lo = Math.min(lo, o.X);
            hi = Math.max(hi, o.X);
          }
          return [lo, 1 / Math.max(0.01, hi - lo)];
        };
      const sa = span(A),
        sb = span(B),
        fa = how?.a || 1,
        fb = how?.b || 1,
        SA = order(A, (o) => fa * (o.X - sa[0]) * sa[1] + (how?.ya || 0) * o.Y * 0.1),
        SB = order(B, (o) => fb * (o.X - sb[0]) * sb[1] + (how?.yb || 0) * o.Y * 0.1);
      const recs = [],
        lost = (o, s) => {
          const g = how.g,
            v = how.v;
          return {
            ...o,
            p: [
              g[0] - s * v[0] * 1.6 + (R() - 0.5) * 8,
              g[1] + 2 + R() * 3,
              g[2] - s * v[2] * 1.6 + (R() - 0.5) * 5,
            ],
            far: 1,
          };
        },
        n = Math.max(SA.length, SB.length),
        same = a.slots === b?.slots; // the same books, in another order
      if (!SB.length) for (const o of SA) recs.push([o, o, R(), 0]);
      else
        for (const dark of same ? [0] : [0, 1])
          for (let j = 0; j < n; j++) {
            const x = SA[Math.floor(j * (SA.length > SB.length ? 1 : SA.length / SB.length))],
              y = SB[Math.floor(j * (SB.length > SA.length ? 1 : SB.length / SA.length))],
              dup =
                SA.length < SB.length
                  ? Math.floor((j * SA.length) / SB.length) ===
                      Math.floor(((j - 1) * SA.length) / SB.length) && j
                    ? 1
                    : 0
                  : Math.floor((j * SB.length) / SA.length) ===
                        Math.floor(((j - 1) * SB.length) / SA.length) && j
                    ? 2
                    : 0,
              dl = clamp((j / n) * 0.82 + R() * 0.18);
            if (!dark) recs.push([dup === 1 ? lost(x, 1) : x, dup === 2 ? lost(y, -1) : y, dl, 0, dup]);
            else
              recs.push([
                dup === 2 ? lost(y, -1) : y,
                dup === 1 ? lost(x, 1) : x,
                dl,
                1,
                dup === 1 ? 2 : dup === 2 ? 1 : 0,
              ]);
          }
      const N = recs.length,
        F = 9,
        d = Array.from({ length: F }, () => new Float32Array(N * 4)),
        set = (k, i, ...v) => d[k].set(v, i * 4);
      recs.forEach(([x, y, dl, dark, dup], i) => {
        const hx = dark ? x.h : 0.262 + (x.id % 9) * 0.001,
          hy = dark ? y.h : 0.262 + (y.id % 9) * 0.001;
        set(0, i, ...x.p, x.yaw);
        set(1, i, ...y.p, y.yaw);
        set(2, i, x.w, hx, x.d, x.t);
        set(3, i, y.w, hy, y.d, y.t);
        set(4, i, ...x.c);
        set(5, i, ...y.c);
        set(6, i, x.X, x.Y, y.X, y.Y);
        set(7, i, dl, R(), dark + (dark ? 0 : 2 * x.late + 4 * y.late), x.ph);
        set(8, i, x.id, y.id, dup || 0, y.ph);
      });
      const g = new T.InstancedBufferGeometry();
      g.setIndex(this.idx);
      ['position', 'normal', 'uv', 'aP', 'aS'].forEach((k, i) => g.setAttribute(k, this.base[i]));
      ['aA', 'aB', 'sA', 'sB', 'kA', 'kB', 'aH', 'aT', 'aI'].forEach((k, i) =>
        g.setAttribute(k, new T.InstancedBufferAttribute(d[i], 4)),
      );
      g.instanceCount = N;
      L = { g, a, b, how, n: N, key };
      if (keep) this.kept.set(key, L);
    }
    return L;
  }
  forget() {
    for (const L of this.kept.values()) if (L !== this.on) L.g.dispose();
    this.on?.g?.dispose();
    this.kept.clear();
    this.on = null;
    for (const o of this.set.values()) o.userData.of = null;
  }
}
const none = v4(0, 0, 1, 0),
  name = (pic) => pic.key ?? pic.id; // the end wall has more than one picture
export const between = (a, b) => `${name(a)}>${b ? name(b) : '-'}`;
// where along its picture a book stands, for the waves: round the glass, out from the fuse, up the tower, along the ink, through the letters
const phase = (p, X, Y) =>
  p.id === 1
    ? (Math.atan2(Y - 5.4, X + 5.4) / 6.2832 + 1) % 1
    : p.id === 2
      ? clamp(Math.hypot(X - p.at[0], Y - p.at[1]) / 7)
      : p.id === 3
        ? Y * 0.16
        : p.id === 4
          ? clamp((X - p.from) / 11)
          : clamp((X - p.x) / p.w);
