// The hall and everything in it, as the card draws it: the room, the cloud of things on their threads, the shadow it throws, and all of it again in the polished floor.
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { THINGS, build, stock } from './things.js';
import { HALL, sunAt } from './picture.js';
import { LIGHT, SHEET, bounce, sunColour } from './light.js';
import { props, beams, pulley } from './props.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  THIN = { kite: 0.8, umbrella: 0.75, book: 0.1 };
const TURN = 'vec3 turn(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}';
const TILE = `h+=tf(p,6.)*.5+tf(p+.3,24.)*.25;id=vec3(tf(p+.7,3.),tn(p*220.,220.),tf(p+.1,60.));`;

export class Hall {
  constructor(canvas, { still = false, small = false } = {}) {
    const look = (this.look = new Look(canvas, { still })),
      r = (this.r = look.r);
    this.small = small;
    look.samples = 4;
    r.shadowMap.enabled = false;
    r.setClearColor(0, 1);
    Object.assign(look.lens, {
      focus: 9,
      blur: 0.1,
      exposure: 0.62,
      grain: 0.02,
      warm: 0,
      vignette: 0.55,
      ao: [0.55, 0.8, 30],
      rays: 0.5,
      sat: 1.12,
      glow: 1.1,
      lift: 0.004,
      low: [0.95, 0.97, 1.05],
      high: [1.02, 1.0, 0.97],
    });
    const cam = (this.cam = new T.PerspectiveCamera(50, 1, 0.1, 60));
    cam.matrixAutoUpdate = false;
    cam.updateProjectionMatrix = () => {};
    const tex = (d) => {
      const t = new T.DataTexture(d, ...SHEET, T.RGBAFormat, T.HalfFloatType);
      t.minFilter = t.magFilter = T.LinearFilter;
      t.needsUpdate = true;
      return t;
    };
    this.rads = [];
    this.radFor = (i) => (this.rads[i] ||= tex(bounce(i)));
    const S = (this.shadow = new T.WebGLRenderTarget(small ? 1536 : 2560, small ? 768 : 1280, {
      depthTexture: new T.DepthTexture(small ? 1536 : 2560, small ? 768 : 1280, T.UnsignedIntType),
    }));
    S.depthTexture.minFilter = S.depthTexture.magFilter = T.NearestFilter;
    const one = new T.DataTexture(new Uint8Array(4), 1, 1);
    one.needsUpdate = true;
    const U = (this.U = {
      uSunV: { value: V(-1, 0.2, 0) },
      uSunC: { value: V(6, 4, 2) },
      uRadA: { value: null },
      uRadB: { value: null },
      uRadT: { value: 0 },
      uShD: { value: S.depthTexture },
      uShM: { value: new T.Matrix4() },
      uShK: { value: V(1, 1, 1) },
      uBlast: { value: new T.Vector4(0, 0, 0, 0) },
      uEye: { value: V() },
      uTime: { value: 0 },
      uMir: { value: one },
      uScr: { value: new T.Vector2(1, 1) },
      uTc: { value: null },
      uTn: { value: null },
      uPA: { value: one },
      uPB: { value: one },
      uPAm: { value: new T.Matrix4() },
      uPBm: { value: new T.Matrix4() },
      uPk: { value: new T.Vector2() },
      uPx: { value: 1 },
      uLine: { value: 1 },
      uTP: { value: one },
      uTK: { value: 0 },
      uTE: { value: new T.Vector4() },
      uTF: { value: V() },
      uTA: { value: new T.Vector4() },
      uTB: { value: new T.Vector4() },
      uTS: { value: V(1, 1, 1) },
    });
    const t = look.tile({
      size: small ? 512 : 1024,
      bump: 0.22,
      dark: 0.2,
      height: TILE,
      colour: `c=vec3(.5)*(.72+.42*id.x+.2*(id.z-.5));c*=1.-.35*smoothstep(.78,.9,id.y);c=mix(c,c*1.18,smoothstep(.93,1.,id.y));rough=.25+.5*id.z;`,
    });
    U.uTc.value = t.c;
    U.uTn.value = t.n;
    const taps = small ? 9 : 14,
      sh = (vs, fs, o = {}) =>
        new T.ShaderMaterial({
          uniforms: U,
          vertexShader: vs,
          fragmentShader: fs,
          ...o,
          defines: { TAPS: taps, ...o.defines },
        });

    /* the room */
    const room = new T.BoxGeometry(HALL.x1 - HALL.x0, HALL.y, HALL.z1 - HALL.z0);
    room.translate((HALL.x0 + HALL.x1) / 2, HALL.y / 2, (HALL.z0 + HALL.z1) / 2);
    this.scene = new T.Scene();
    const rm = (this.room = new T.Mesh(
      room,
      sh(
        'varying vec3 vW,vG;void main(){vW=position;vG=-normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
        LIGHT +
          `varying vec3 vW,vG;uniform vec3 uEye;uniform sampler2D uMir,uTc,uTn,uPA,uPB;uniform mat4 uPAm,uPBm;uniform vec2 uPk,uScr;
vec2 ink(sampler2D t,mat4 m,vec3 W){vec4 q=m*vec4(W,1.);vec2 u=q.xy/max(q.w,.05)*.5+.5,a=texture2D(t,u).rg;return q.w<.2||u.x<0.||u.y<0.||u.x>1.||u.y>1.?vec2(0.):a;}
float line(float d,float w,float f){float h=max(w,f*.75);return (1.-smoothstep(h-f*.5,h+f*.75,abs(d)))*min(1.,w/h);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// oak blocks laid in a herringbone. gives: along the block, across it, a number for the block, and how close to a joint
vec4 floorAt(vec2 p,float f,out vec2 dir){p=mat2(.7071,.7071,-.7071,.7071)*p/.13;f/=.13;const float n=6.;vec2 i=floor(p),q=p-i;float d=mod(i.x-i.y,2.*n),a,c;vec2 id;if(d<n){a=d+q.x;c=q.y;id=vec2(i.x-d,i.y);dir=vec2(.7071,.7071);}else{float k=2.*n-1.-d;a=k+q.y;c=q.x;id=vec2(i.x,i.y-k)+.37;dir=vec2(-.7071,.7071);}float e=min(min(a,n-a),min(c,1.-c));return vec4(a*.13,c*.13,h2(id),(1.-smoothstep(.02,.02+f,e))*min(1.,.05/max(f,.05)));}
void main(){vec3 P=vW,G=normalize(vG),V=normalize(uEye-P),N=G;float n0=nz(gl_FragCoord.xy);vec3 c;float L=length(uEye-P);
vec2 uv=abs(G.y)>.5?P.xz:abs(G.x)>.5?P.zy:P.xy;vec4 a=texture2D(uTc,uv*.09),b=texture2D(uTc,uv*.31+.4);vec2 t=texture2D(uTn,uv*.31).xy*2.-1.,t2=texture2D(uTn,uv*.9+.2).xy*2.-1.;float g=a.r*a.r*2.,g2=b.r*b.r*2.;vec3 fw=fwidth(P)+1e-5;
vec2 pa=ink(uPA,uPAm,P)*uPk.x,pb=ink(uPB,uPBm,P)*uPk.y;float pk=max(pa.x,pb.x);
float win=0.,sd=9.;vec3 cw=vec3(0.);if(G.x>.5){sd=wsd(P.yz);float f=fwidth(sd)*.75+1e-4;win=smoothstep(f,-f,sd);
if(win>0.){// a deep opening, a steel frame, and the evening
 bool B=big(P.z);vec4 w=B?WG:WS;float zc=B?0.:sign(P.z)*10.7,sill=.5,z=P.z-zc;vec3 R=-V;float m=.6/max(-R.x,1e-3);vec3 n=vec3(0.);
 float s=sign(R.z),tz=(s*w.x-z)/(R.z+s*1e-5);if(tz>0.&&tz<m&&P.y+R.y*tz<w.y){m=tz;n=vec3(0.,0.,-s);}if(R.y<-1e-4){float ty=(sill-P.y)/R.y;if(ty<m){m=ty;n=vec3(0.,1.,0.);}}
 vec2 o=vec2(z,P.y-w.z),v=vec2(R.z,R.y);float A=dot(v,v)+1e-6,Q=dot(o,v),D=Q*Q-A*(dot(o,o)-w.w*w.w);if(D>0.){float ta=(-Q+sqrt(D))/A;if(ta>=0.&&ta<m&&P.y+R.y*ta>w.y){m=ta;vec2 e=normalize(o+v*ta);n=vec3(0.,-e.y,-e.x);}}
 vec3 H=P+R*m;if(n.y==0.&&n.z==0.){float f=fwidth(H.z)+fwidth(H.y)+.001,k=bars(H.yz,min(f*.6,.06));vec3 fr=vec3(.022,.026,.03)*(soft(P+vec3(.5,0.,0.),vec3(1.,0.,0.))*2.+.4);cw=mix(fr,out_(R,0.)*.97,k);}
 else{float dep=(P.x-H.x)/.6;cw=vec3(.66,.58,.48)*(soft(P+vec3(.6,0.,0.),n)*(1.-dep*.5)+vec3(1.1,1.05,1.05)*(.2+dep*.6)+uSunC*max(dot(n,uSunV),0.)*step(.12,dep));}}}
vec3 al=white(G);float gloss=0.,rough=.05;
if(G.y>.5){vec2 dr;vec4 h=floorAt(P.xz,max(fw.x,fw.z),dr);float w=clamp(L*.02,0.,1.);vec2 q=vec2(h.x*.35+h.z*7.,h.y*3.+h.z*13.);float gr=texture2D(uTc,q).r;gr*=gr*2.;al*=mix((.55+.8*h.z)*(.55+.55*gr),.95,w*.55);al=mix(al,al*vec3(1.12,.93,.8),fract(h.z*7.3));al*=1.-.8*h.w;al*=.8+.25*g;vec2 k=(vec2(h.z,fract(h.z*31.7))-.5)*.011;N=normalize(G+vec3(k.x+t.x*.006,0.,k.y+t.y*.006));gloss=(.75+.35*smoothstep(.2,.8,g2*.6+a.a*.5))*(1.-.7*h.w);rough=.012+.02*(1.-smoothstep(.2,.8,g2));}
else if(G.y<-.5){float x=mod(P.z,.34)-.17;al*=.75+.35*g2;al*=1.-.75*line(abs(x)-.17,.006,fw.z);}
else{float s=abs(G.x)>.5?P.z:P.x,fs=abs(G.x)>.5?fw.z:fw.x;al*=.9+.13*g;al=mix(al,al*vec3(.86,.8,.72),smoothstep(.5,.8,a.r)*.6+.22*smoothstep(4.,0.,P.y)*g2);N=normalize(G+(abs(G.x)>.5?vec3(0.,t2.y,t2.x):vec3(t2,0.))*.05+(abs(G.x)>.5?vec3(0.,t.y,t.x):vec3(t,0.))*.04);
 if(G.x>.5){float r=abs(sd-.24);al=mix(al,vec3(.7,.62,.52),smoothstep(.25,.24,r));al*=1.-.5*line(sd-.48,.012,fwidth(sd))-.3*line(sd-.06,.012,fwidth(sd))-.18*line(sd-.4,.03,fwidth(sd));}
 float d=smoothstep(1.1+fw.y,1.1-fw.y,P.y)*step(.48,sd);if(d>0.){vec3 pt=vec3(.10,.155,.13)*(.85+.3*g2);float x=mod(s,1.5)-.75,y=P.y;float bx=max(abs(x)-.6,abs(y-.6)-.3),l=line(bx,.012,max(fs,fw.y));pt*=1.-.55*l;pt*=1.+.6*line(bx+.03,.008,max(fs,fw.y))*step(0.,y-.6);pt*=1.-.8*line(y-.17,.006,fw.y);pt=mix(pt,pt*1.7,line(y-1.075,.018,fw.y));pt*=1.-.7*line(y-1.045,.008,fw.y);al=mix(al,pt,d);gloss=.55*d;rough=.12;N=normalize(mix(N,G,d*.7));}}
al=mix(al,vec3(.012,.013,.02),pk*(.98-.04*g2));
float S=sunWin(P);if(S>.002)S*=shade(P,G,1.,n0*6.28);vec3 E=around(P,G,0.);
vec3 D=abs(P-(LO+HI)*.5)-(HI-LO)*.5;float cr=1.;vec3 e=exp(D*2.2)*(1.-abs(G));cr-=.34*max(e.x,max(e.y,e.z));
c=al*(E*cr+uSunC*max(dot(N,uSunV),0.)*S+flash(P,G));
if(G.y>.5){vec3 R=reflect(-V,N);R.y=max(R.y,.004);float nv=max(V.y,0.);vec3 m=seen(P,R,rough);vec2 u=gl_FragCoord.xy*uScr+vec2(N.x,N.z)*.5*vec2(1.,-1.);vec4 o=textureLod(uMir,u,1.+rough*40.);m=mix(m,o.rgb/max(o.a,.02),clamp(o.a,0.,1.));float F=.055+.9*pow(1.-nv,4.2);F*=gloss*(1.-pk);c=mix(c,m,clamp(F,0.,1.));vec3 H=normalize(uSunV+V);c+=uSunC*S*pow(max(dot(N,H),0.),420.)*1.6*gloss;}
else if(gloss>0.){float nv=max(dot(N,V),0.);c=mix(c,seen(P,reflect(-V,N),rough),(.04+.7*pow(1.-nv,5.))*gloss);}
c=mix(c,cw,win);gl_FragColor=vec4(max(c,0.),1.);}`,
        { side: T.BackSide },
      ),
    ));
    rm.frustumCulled = false;
    rm.renderOrder = 2;
    this.scene.add(rm); // last: most of it is behind something

    /* the things */
    const items = (this.items = stock()),
      types = Object.keys(THINGS),
      N = items.length;
    this.n = N;
    this.P = new Float32Array(N * 3);
    this.Q = new Float32Array(N * 4).fill(0);
    this.K = new Float32Array(N).fill(1);
    this.T = new Float32Array(N * 8);
    this.R = new Float32Array(N);
    this.half = new Float32Array(N * 3);
    this.kinds = [];
    const vs = (
      m,
    ) => `${TURN}attribute vec3 color,aM;attribute vec4 iP,iQ,iC;attribute vec3 iD;varying vec3 vW,vN,vA,vD;varying vec4 vC;varying vec4 vL;
#ifdef PAINTED
attribute vec4 iT,iTq;uniform vec4 uTE;uniform vec3 uTF;varying vec4 vT;varying float vF;
#endif
void main(){
#ifdef PAINTED
vT=vec4(0.);vF=0.;if(iT.w!=0.){vec3 d=turn(iTq,position*iP.w)+iT.xyz-uTE.xyz;float a=sin(uTE.w),b=cos(uTE.w),e=d.x*a-d.z*b;vT=vec4(uTF.y*e+(d.x*b+d.z*a)*uTF.x,uTF.z*e-d.y*uTF.x,e,iT.w);vF=-dot(turn(iTq,normal),d);}
#endif
vL=vec4(normal,position.z);vD=iD;vec3 w=turn(iQ,position*iP.w)+iP.xyz;vN=turn(iQ,normal);${m === 'mirror' ? 'w.y=-w.y;vN.y=-vN.y;' : ''}vW=w;vC=iC;vA=vec3(color.r,aM.x,aM.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
    const fs = (m) =>
      LIGHT +
      `uniform vec3 uEye;uniform float uTime;varying vec3 vW,vN,vA,vD;varying vec4 vC;varying vec4 vL;
#ifdef PAINTED
uniform sampler2D uTP;uniform float uTK;uniform vec4 uTA,uTB;uniform vec3 uTS;varying vec4 vT;varying float vF;
#endif
void main(){vec3 P=vW,V=normalize(uEye-P),N=normalize(vN);float sg=1.;${m === 'mirror' ? 'if(P.y>0.)discard;P.y=-P.y;N.y=-N.y;V=normalize(vec3(uEye.x,-uEye.y,uEye.z)-P);' : ''}if(dot(N,V)<0.){N=-N;sg=-1.;}
#ifdef PLAIN
vec3 al=vD;
#else
if(vA.x>1.5){gl_FragColor=vec4(vec3(5.5,3.4,1.5)*(.5+.5*max(dot(N,V),0.)),1.);return;}
float fz=vL.z/length(vL.xyz)*sg+vL.w*.6;vec3 al=mix(vD,vC.rgb,smoothstep(-.7,.7,fz/max(fwidth(fz),1e-3)))*(.35+.65*min(vA.x,1.));
#ifdef PAINTED
if(vT.w!=0.&&vF*sg>0.&&uTS.x>1.){vec4 k=vT.w>0.?uTA:uTB;vec2 q=vT.xy/vT.z-k.xy;if(q.x>0.&&q.y>0.&&q.x<k.z&&q.y<k.w){q.y+=vT.w>0.?0.:uTS.z;vec4 p=texture2D(uTP,vec2(q.x/uTS.x,1.-q.y/uTS.y));al=mix(al,p.rgb*p.rgb/max(p.a*p.a,.01),p.a*uTK);}}
#endif
#endif
float nl=dot(N,uSunV),S=0.;if(nl>0.||vC.a>0.){S=sunWin(P);if(S>.002)S*=${m === 'mirror' ? '1.' : 'shade(P,N*sign(nl),1.,nz(gl_FragCoord.xy)*6.28)'};}
vec3 c=al*(soft(P,N)+uSunC*(max(nl,0.)+vC.a*max(-nl,0.)*.55)*S+flash(P,N));
${m === 'mirror' ? '' : `float nv=max(dot(N,V),0.),ro=clamp(vA.y,.12,.9),F=(.04+.96*pow(1.-nv,5.)*(1.-ro)*(1.-ro))*mix(.3,1.,smoothstep(.0,.05,max(al.r,max(al.g,al.b))));vec3 R=reflect(-V,N);c=mix(c,seen(P,R,ro*ro*.55)*mix(vec3(1.),al*1.6,vA.z),max(F,vA.z*.75));vec3 H=normalize(uSunV+V);float a2=ro*ro*ro*ro,d=max(dot(N,H),0.);d=d*d*(a2-1.)+1.;c+=uSunC*S*max(nl,0.)*F*a2/(PI*d*d)*3.14*.3;`}
gl_FragColor=vec4(max(c,0.),1.);}`;
    const mats = {
      main: sh(vs('main'), fs('main'), { side: T.DoubleSide, defines: { TAPS: small ? 6 : 9, PAINTED: 1 } }),
      mirror: sh(vs('mirror'), fs('mirror'), { side: T.DoubleSide, defines: { TAPS: 4 } }),
      sun: sh(
        `${TURN}attribute vec4 iP,iQ;void main(){gl_Position=projectionMatrix*viewMatrix*vec4(turn(iQ,position*iP.w)+iP.xyz,1.);}`,
        'void main(){gl_FragColor=vec4(1.);}',
        { side: T.DoubleSide },
      ),
    };
    this.fine = [];
    this.sunScene = new T.Scene();
    this.mirScene = new T.Scene();
    const col = new T.Color();
    types.forEach((type) => {
      const ids = [];
      items.forEach((o, i) => {
        if (o.type === type) ids.push(i);
      });
      if (!ids.length) return;
      const g0 = build(type, small ? 0.6 : 0.85),
        [g, lo] = [g0, build(type, 0.4)].map((q) => {
          const g = new T.InstancedBufferGeometry();
          g.index = q.index;
          for (const a of ['position', 'normal', 'color', 'aM']) g.setAttribute(a, q.attributes[a]);
          g.instanceCount = ids.length;
          return g;
        }),
        mk = (name, s) => {
          const a = new T.InstancedBufferAttribute(new Float32Array(ids.length * s), s);
          a.setUsage?.(35048);
          g.setAttribute(name, a);
          lo.setAttribute(name, a);
          return a;
        },
        iP = mk('iP', 4),
        iQ = mk('iQ', 4),
        iC = mk('iC', 4),
        iD = mk('iD', 3),
        iT = mk('iT', 4),
        iTq = mk('iTq', 4);
      ids.forEach((i, j) => {
        col.set(items[i].dip[0]);
        iC.array.set([col.r, col.g, col.b, THIN[type] || 0], j * 4);
        col.set(items[i].dip[1]);
        iD.array.set([col.r, col.g, col.b], j * 3);
        this.R[i] = g0.boundingSphere.radius;
        const b = g0.boundingBox.max;
        this.half.set([b.x, b.y, b.z], i * 3);
      });
      for (const [s, m, h] of [
        [this.scene, mats.main, g],
        [this.sunScene, mats.sun, lo],
        [this.mirScene, mats.mirror, lo],
      ]) {
        const q = new T.Mesh(h, m);
        q.frustumCulled = false;
        s.add(q);
        if (h === g) this.fine.push([q, lo]);
      }
      this.kinds.push({ ids, iP, iQ, iT, iTq });
    });

    /* what stands about, and the reels under the roof */
    const plain = (m) => {
        const q = sh(vs(m).replace('attribute vec3 iD;', '').replace('vD=iD;', 'vD=color;'), fs(m), {
          side: T.DoubleSide,
          defines: { TAPS: m === 'mirror' ? 4 : small ? 6 : 9, PLAIN: 1 },
        });
        return q;
      },
      pMain = plain('main'),
      pMir = plain('mirror'),
      one4 = (g, n, name, v) => {
        const a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
        for (let i = 0; i < n; i++) a.array.set(v, i * 4);
        g.setAttribute(name, a);
        return a;
      },
      inst = (g0, n) => {
        const g = new T.InstancedBufferGeometry();
        g.index = g0.index;
        for (const a of ['position', 'normal', 'color', 'aM']) g.setAttribute(a, g0.attributes[a]);
        g.instanceCount = n;
        one4(g, n, 'iC', [1, 1, 1, 0]);
        return g;
      };
    for (const [g, roof] of [
      [props(), 0],
      [beams(), 1],
    ]) {
      const pg = inst(g, 1);
      one4(pg, 1, 'iP', [0, 0, 0, 1]);
      one4(pg, 1, 'iQ', [0, 0, 0, 1]);
      for (const [s, m] of [
        [this.scene, pMain],
        [this.sunScene, mats.sun],
        [this.mirScene, pMir],
      ]) {
        if (roof && s !== this.scene) continue;
        const q = new T.Mesh(pg, m);
        q.frustumCulled = false;
        s.add(q);
        if (roof) this.roof = q;
      }
    }
    const rg = inst(pulley(), N);
    this.rP = one4(rg, N, 'iP', [0, 0, 0, 1]);
    this.rQ = one4(rg, N, 'iQ', [0, 0, 0, 1]);
    this.wind = Float32Array.from({ length: N }, (_, i) => i * 2.4);
    {
      const q = new T.Mesh(rg, pMain);
      q.frustumCulled = false;
      this.scene.add(q);
    }

    /* the threads */
    const tg = new T.InstancedBufferGeometry();
    tg.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    tg.setIndex([0, 1, 2, 0, 2, 3]);
    this.tA = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4);
    this.tB = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4);
    tg.setAttribute('iA', this.tA);
    tg.setAttribute('iB', this.tB);
    tg.instanceCount = N;
    const tm = new T.Mesh(
      tg,
      sh(
        `attribute vec4 iA,iB;varying float vA;varying vec3 vW;uniform vec2 uScr;uniform float uPx;void main(){vec3 w=mix(iA.xyz,iB.xyz,position.y);vW=w;vec4 a=projectionMatrix*viewMatrix*vec4(w,1.);float px=uPx*.0034/max(a.w,.1),k=max(px,1.1);vA=px/k*iB.w*smoothstep(.5,1.6,a.w);a.x+=position.x*k*uScr.x*a.w;gl_Position=a;}`,
        LIGHT +
          'varying float vA;varying vec3 vW;uniform float uLine;void main(){vec3 c=vec3(.3,.28,.25)*soft(vW,vec3(.6,0.,.8))+vec3(.3,.27,.22)*uSunC*sunWin(vW);gl_FragColor=vec4(c,vA*.8*uLine);}',
        { transparent: true, depthWrite: false },
      ),
    );
    tm.frustumCulled = false;
    tm.renderOrder = 5;
    this.scene.add(tm);

    /* dust: a few hundred specks that only show where the sun gets to them */
    const M = small ? 160 : 320,
      dg = new T.InstancedBufferGeometry();
    dg.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    dg.setIndex([0, 1, 2, 0, 2, 3]);
    dg.setAttribute(
      'iA',
      new T.InstancedBufferAttribute(
        Float32Array.from(
          { length: M * 4 },
          (_, i) => Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1,
        ),
        4,
      ),
    );
    dg.instanceCount = M;
    const dm = (this.dust = new T.Mesh(
      dg,
      sh(
        LIGHT +
          `attribute vec4 iA;varying vec3 vA;uniform vec2 uScr;uniform float uPx,uTime;uniform vec3 uEye;void main(){vec3 R=vec3(9.,5.,9.),d=vec3(sin(uTime*.11+iA.w*40.),-uTime*.05*(.4+iA.w),cos(uTime*.09+iA.w*70.))*.5,w=uEye+(fract(iA.xyz+(d-uEye)/R)-.5)*R;vec4 a=projectionMatrix*viewMatrix*vec4(w,1.);float s=w.y>.05&&w.y<HI.y&&w.x>LO.x&&w.x<HI.x&&abs(w.z)<HI.z?sunWin(w):0.;if(s>.01){vec3 k=(uShM*vec4(w,1.)).xyz*.5+.5;s*=step(k.z,texture2D(uShD,k.xy).x);}float px=max(uPx*.0045*(.5+iA.w)/max(a.w,.3),1.3);s*=smoothstep(.5,1.4,a.w)*smoothstep(5.,3.,a.w)*min(1.,3./px);vA=vec3(position.xy,s*(.35+.65*sin(uTime*(.7+iA.w)+iA.x*50.)*.5+.3));a.xy+=position.xy*px*uScr*2.*a.w;gl_Position=s>.01?a:vec4(2.,2.,2.,1.);}`,
        LIGHT +
          'varying vec3 vA;void main(){float r=dot(vA.xy,vA.xy);gl_FragColor=vec4(uSunC*.55*vA.z*smoothstep(1.,.1,r),1.);}',
        { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
      ),
    ));
    dm.frustumCulled = false;
    dm.renderOrder = 6;
    this.scene.add(dm);

    /* the beams themselves */
    look.mRays = look.mat(
      '\n#define TAPS 1\n' +
        LIGHT +
        `uniform sampler2D tD;uniform mat4 uInv,uCam;uniform vec3 uSunS;void main(){vec4 v=uInv*vec4(vec3(vUv,texture2D(tD,vUv).x)*2.-1.,1.);vec3 q=v.xyz/v.w,w=mat3(uCam)*q,o=uCam[3].xyz;float L=length(w);w/=max(L,1e-4);L=min(L,30.);float j=nz(gl_FragCoord.xy),s=0.;for(int i=0;i<22;i++){vec3 p=o+w*L*(float(i)+j)/22.;float a=sunWin(p);if(a>.01){vec3 k=(uShM*vec4(p,1.)).xyz*.5+.5;a*=step(k.z,shD(k.xy));}s+=a;}float m=dot(w,uSunV);gl_FragColor=vec4(uSunC*s/22.*L*.014*(.5+1.7*pow(max(m,0.),6.))*uSunS.z,1.);}`,
      { ...look.U, ...U },
    );
    this.lightCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.q = new T.Quaternion();
  }

  size(w, h, dpr) {
    this.w = w;
    this.h = h;
    this.look.size(w, h, dpr);
    this.mir?.dispose();
    this.mir = new T.WebGLRenderTarget(Math.max(1, this.look.W >> 1), Math.max(1, this.look.H >> 1), {
      type: T.HalfFloatType,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
      magFilter: T.LinearFilter,
    });
    this.U.uMir.value = this.mir.texture;
    this.U.uScr.value.set(1 / this.look.W, 1 / this.look.H);
  }
  // a level camera with a shifting lens, so that upright things stay upright
  eye(o, m = null) {
    const { w, h } = this,
      n = 0.1,
      f = 60,
      c = this.cam,
      s = o.s,
      F = o.F * s,
      x = w / 2 + (o.cx - o.fw / 2) * s,
      y = h / 2 + (o.cy - o.fh / 2) * s,
      P = c.projectionMatrix.set(
        (2 * F) / w,
        0,
        1 - (2 * x) / w,
        0,
        0,
        (2 * F) / h,
        (2 * y) / h - 1,
        0,
        0,
        0,
        -(f + n) / (f - n),
        (-2 * f * n) / (f - n),
        0,
        0,
        -1,
        0,
      );
    c.near = n;
    c.far = f;
    const M = c.matrix.makeRotationY(-o.yaw).setPosition(o.x, o.y, o.z);
    if (m) return m.copy(M).invert().premultiply(P);
    c.matrixWorld.copy(M);
    c.position.set(o.x, o.y, o.z);
    c.projectionMatrixInverse.copy(P).invert();
    c.matrixWorldInverse.copy(M).invert();
    c.matrixWorldAutoUpdate = false;
    this.U.uEye.value.copy(c.position);
    this.U.uPx.value = (F * this.look.W) / w;
    return null;
  }
  sun(i) {
    const U = this.U,
      a = Math.max(0, Math.min(4, Math.floor(i))),
      d = sunAt(i),
      c = sunColour(i),
      l = this.lightCam;
    U.uSunV.value.set(...d);
    U.uSunC.value.set(...c);
    U.uRadA.value = this.radFor(a);
    U.uRadT.value = i - a;
    U.uRadB.value = i - a > 0.001 ? this.radFor(a + 1) : U.uRadA.value;
    l.position.set(d[0] * 40, 6 + d[1] * 40, d[2] * 40);
    l.up.set(0, 1, 0);
    l.lookAt(0, 6, 0);
    l.updateMatrixWorld();
    const m = l.matrixWorldInverse.copy(l.matrixWorld).invert(),
      p = V(),
      lo = V(1e9, 1e9, 1e9),
      hi = V(-1e9, -1e9, -1e9);
    for (let k = 0; k < 8; k++) {
      p.set(k & 1 ? HALL.x1 : HALL.x0, k & 2 ? HALL.y : 0, k & 4 ? HALL.z1 : HALL.z0).applyMatrix4(m);
      lo.min(p);
      hi.max(p);
    }
    l.left = lo.x;
    l.right = hi.x;
    l.bottom = lo.y;
    l.top = hi.y;
    l.near = -hi.z - 0.1;
    l.far = -lo.z + 0.1;
    l.updateProjectionMatrix();
    U.uShM.value.multiplyMatrices(l.projectionMatrix, m);
    U.uShK.value.set(1 / (hi.x - lo.x), 1 / (hi.y - lo.y), l.far - l.near);
  }
  paint(slot, canvas, m, k) {
    const U = this.U,
      n = slot ? 'uPB' : 'uPA';
    if (canvas) {
      const t = new T.CanvasTexture(canvas);
      t.format = T.RGBAFormat;
      t.generateMipmaps = true;
      t.minFilter = T.LinearMipmapLinearFilter;
      t.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy());
      if (U[n].value.isCanvasTexture) U[n].value.dispose();
      U[n].value = t;
    }
    if (m) U[n + 'm'].value.copy(m);
    U.uPk.value[slot ? 'y' : 'x'] = k;
  }
  // for a slow machine: plainer shapes and fewer samples
  thrift() {
    for (const [q, lo] of this.fine) q.geometry = lo;
    this.fine = [];
    this.look.samples = 2;
  }
  // letters painted across the things themselves, from the place o where you will stand. a, b: the two boards; cv: both of them, one under the other. T holds how each thing hung when it was painted
  board(cv, o, a, b, w, h) {
    const U = this.U;
    if (U.uTP.value.isCanvasTexture) U.uTP.value.dispose();
    const t = (U.uTP.value = new T.CanvasTexture(cv));
    t.format = T.RGBAFormat;
    t.premultiplyAlpha = true;
    t.generateMipmaps = true;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    U.uTE.value.set(o.x, o.y, o.z, o.yaw);
    U.uTF.value.set(o.F, o.cx, o.cy);
    U.uTA.value.set(...a);
    U.uTB.value.set(...b);
    U.uTS.value.set(w, h, a[3]);
  }
  marked() {
    for (const k of this.kinds) {
      k.ids.forEach((i, j) => {
        for (let c = 0; c < 4; c++) {
          k.iT.array[j * 4 + c] = this.T[i * 8 + c];
          k.iTq.array[j * 4 + c] = this.T[i * 8 + 4 + c];
        }
      });
      k.iT.needsUpdate = k.iTq.needsUpdate = true;
    }
  }
  // where the things are: P and Q for each, and its thread. top: x, z of the knot; on: how much of the thread there is
  place(top, on) {
    const { P, Q, K, tA, tB } = this,
      roof = this.roof.visible ? HALL.top : HALL.y,
      reel = this.roof.visible ? 1 : 0;
    for (const k of this.kinds) {
      k.ids.forEach((i, j) => {
        const a = i * 3,
          b = i * 4,
          c = j * 4,
          p = k.iP.array,
          q = k.iQ.array;
        p[c] = P[a];
        p[c + 1] = P[a + 1];
        p[c + 2] = P[a + 2];
        p[c + 3] = K[i];
        q[c] = Q[b];
        q[c + 1] = Q[b + 1];
        q[c + 2] = Q[b + 2];
        q[c + 3] = Q[b + 3];
      });
      k.iP.needsUpdate = k.iQ.needsUpdate = true;
    }
    for (let i = 0; i < this.n; i++) {
      const a = i * 3,
        b = i * 4;
      tA.array[b] = P[a];
      tA.array[b + 1] = roof - (roof - P[a + 1]) * Math.min(1, on[i] * 1.2);
      tA.array[b + 2] = P[a + 2];
      tB.array[b] = top[i * 2];
      tB.array[b + 1] = roof;
      tB.array[b + 2] = top[i * 2 + 1];
      tB.array[b + 3] = K[i] > 0 ? Math.min(1, on[i]) : 0;
    }
    tA.needsUpdate = tB.needsUpdate = true;
    const { rP, rQ, wind } = this;
    for (let i = 0; i < this.n; i++) {
      const b = i * 4,
        a = wind[i] - P[i * 3 + 1] / 0.055,
        t = (i * 2.399) / 2;
      rP.array[b] = top[i * 2];
      rP.array[b + 1] = HALL.top;
      rP.array[b + 2] = top[i * 2 + 1];
      rP.array[b + 3] = K[i] * reel;
      const s = Math.sin(a / 2),
        c = Math.cos(a / 2),
        p = Math.sin(t),
        q = Math.cos(t);
      rQ.array[b] = p * s;
      rQ.array[b + 1] = p * c;
      rQ.array[b + 2] = q * s;
      rQ.array[b + 3] = q * c;
    }
    rP.needsUpdate = rQ.needsUpdate = true;
  }
  render() {
    const r = this.r,
      U = this.U,
      L = this.look;
    let tris = 0,
      calls = 0;
    const count = () => {
      tris += r.info.render.triangles;
      calls += r.info.render.calls;
      r.info.reset();
    };
    r.info.reset();
    r.setRenderTarget(this.shadow);
    r.clear();
    r.render(this.sunScene, this.lightCam);
    count();
    r.setRenderTarget(this.mir);
    r.setClearColor(0, 0);
    r.clear();
    r.render(this.mirScene, this.cam);
    r.setClearColor(0, 1);
    count();
    L.U.uSunD.value.set(0, 0, -1).transformDirection(this.cam.matrixWorld);
    L.render(this.scene, this.cam);
    this.tris = tris + L.tris;
    this.calls = calls + L.calls;
  }
}
