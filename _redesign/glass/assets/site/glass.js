// The window, and everything you can do to it.
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { V, col, at, join, paint, ball, sheet } from './kit/geo.js';
import { Limbs, beast } from './kit/life.js';
import { Sparks } from './kit/nature.js';
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { plan, Cartoon, SHELF } from './cartoon.js';
import { Light, matter, NOISE, OUTSIDE, LIGHT, LIT } from './light.js';
import { hall } from './hall.js';
import { bells } from './bells.js';
import { fonts } from './font.js';

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  root = document.documentElement,
  canvas = $('.light'),
  Q = new URLSearchParams(location.search),
  PIN = Q.has('u'),
  still = Q.has('still') || (matchMedia('(prefers-reduced-motion: reduce)').matches && !PIN),
  deg = Math.PI / 180;
const w = {
    time: { value: 0 },
    t: 0,
    h: 9.7,
    az: 0,
    el: 0,
    near: null,
    fly: 1,
    rain: 0,
    snow: 0,
    cloud: 0,
    pack: 0,
    flash: 0,
    want: 'clear',
    tool: 'out',
    px: 0,
    py: 0,
    night: 0,
    hot: 0,
  },
  say = (t) => {
    $('[data-say]').textContent = t;
  };

/* the hours: [sunlight, overhead, skyline, disc, land, candles, stars] */
const DAY = [
  [
    0,
    [0.16, 0.24, 0.46],
    [0.012, 0.02, 0.07],
    [0.05, 0.075, 0.17],
    [0.55, 0.65, 0.9],
    [0.006, 0.009, 0.016],
    1,
    1,
  ],
  [
    4.8,
    [0.16, 0.24, 0.46],
    [0.02, 0.035, 0.1],
    [0.1, 0.12, 0.22],
    [0.5, 0.6, 0.8],
    [0.01, 0.012, 0.02],
    1,
    0.8,
  ],
  [6, [3.4, 1.7, 0.8], [0.2, 0.3, 0.62], [1.25, 0.7, 0.42], [5, 2.4, 1], [0.05, 0.05, 0.06], 0.5, 0],
  [8, [5.2, 4.1, 2.7], [0.3, 0.52, 0.98], [1.12, 1.02, 0.86], [6, 4.6, 3], [0.1, 0.15, 0.06], 0, 0],
  [12, [5.8, 5.3, 4.4], [0.34, 0.6, 1.1], [1.12, 1.12, 1.08], [5, 4.6, 4], [0.12, 0.2, 0.07], 0, 0],
  [16, [5.6, 4.6, 3.1], [0.32, 0.54, 1.0], [1.12, 1.04, 0.9], [6, 4.8, 3.2], [0.12, 0.17, 0.06], 0, 0],
  [18.4, [5.2, 2.5, 0.95], [0.22, 0.28, 0.62], [1.5, 0.74, 0.34], [7, 3, 1], [0.07, 0.06, 0.05], 0.45, 0],
  [
    19.8,
    [1.0, 0.42, 0.34],
    [0.07, 0.08, 0.28],
    [0.62, 0.26, 0.3],
    [1.6, 0.6, 0.5],
    [0.02, 0.02, 0.04],
    1,
    0.2,
  ],
  [
    21,
    [0.16, 0.24, 0.46],
    [0.012, 0.02, 0.07],
    [0.05, 0.075, 0.17],
    [0.55, 0.65, 0.9],
    [0.006, 0.009, 0.016],
    1,
    1,
  ],
  [
    24,
    [0.16, 0.24, 0.46],
    [0.012, 0.02, 0.07],
    [0.05, 0.075, 0.17],
    [0.55, 0.65, 0.9],
    [0.006, 0.009, 0.016],
    1,
    1,
  ],
];
const hour = (h) => {
  h = ((h % 24) + 24) % 24;
  let i = 0;
  while (h > DAY[i + 1][0]) i++;
  const a = DAY[i],
    b = DAY[i + 1],
    k = (h - a[0]) / (b[0] - a[0]);
  return a.map((v, j) => (Array.isArray(v) ? v.map((q, n) => mix(q, b[j][n], k)) : mix(v, b[j], k)));
};
// where the sun is at an hour; after dark the moon takes the same road
const path = (h) => {
  h = ((h % 24) + 24) % 24;
  const day = h > 5.2 && h < 20.2,
    u = day ? (h - 5.2) / 15 : ((h - 20.2 + 24) % 24) / 9;
  return [mix(-46, 46, u), 21 + (day ? 34 : 26) * Math.sin(u * Math.PI)];
};

async function begin() {
  if (!document.createElement('canvas').getContext('webgl2')) throw 'no WebGL here';
  await Promise.race([fonts, new Promise((r) => setTimeout(r, 900))]);
  const tall = innerWidth / innerHeight < 0.92,
    pl = plan(tall);
  pl.sill = tall ? 0.95 : 1.2;
  pl.sill0 = pl.sill;
  const sill = pl.sill,
    car = new Cartoon(pl, tall ? 1180 : 2400);
  car.find();
  const look = new Look(canvas, { still }),
    light = new Light(look, pl),
    U = light.u,
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(30, 1, 0.3, 60);
  w.look = look;
  w.scene = scene;
  w.cam = cam;
  Object.assign(look.lens, {
    focus: 15,
    blur: 0.22,
    exposure: 1.0,
    grain: 0.022,
    warm: 0,
    vignette: 0.85,
    ao: [0.5, 1.0, 26],
    fog: [0, 0, 0, 0],
    rays: 1,
    sat: 1.1,
    glow: 1.15,
    low: [0.97, 0.98, 1.06],
    high: [1.02, 1, 0.97],
  });
  look.U.uSunD.value.set(0, 0.015, -0.3);
  /* the panes as textures */
  const art = new T.CanvasTexture(car.a);
  art.colorSpace = T.NoColorSpace;
  art.generateMipmaps = true;
  art.minFilter = T.LinearMipmapLinearFilter;
  art.anisotropy = 8;
  const idD = new Uint8Array(car.w * car.h * 4),
    idT = new T.DataTexture(idD, car.w, car.h);
  idT.minFilter = idT.magFilter = T.NearestFilter;
  const ids = ([x0, y0, rw, rh] = [0, 0, car.w, car.h]) => {
    for (let y = y0; y < y0 + rh; y++)
      for (
        let x = x0, i = y * car.w + x0, j = ((car.h - 1 - y) * car.w + x0) * 4;
        x < x0 + rw;
        x++, i++, j += 4
      ) {
        const v = car.ids[i];
        idD[j] = v & 255;
        idD[j + 1] = v >> 8;
        idD[j + 3] = 255;
      }
    idT.needsUpdate = true;
    art.needsUpdate = true;
  };
  ids();
  const palD = new Float32Array(64 * 64 * 4),
    palT = new T.DataTexture(palD, 64, 64, T.RGBAFormat, T.FloatType);
  palT.minFilter = palT.magFilter = T.NearestFilter;
  let dirty = 9;
  const ink = (p) => {
    const i = p.id * 4;
    palD[i] = p.rgb[0];
    palD[i + 1] = p.rgb[1];
    palD[i + 2] = p.rgb[2];
    palD[i + 3] = p.in;
    palT.needsUpdate = true;
    dirty = 2;
  };
  palD[3] = 1;
  car.panes.forEach((p) => p && ink(p));
  const PANE = `uniform sampler2D uArt,uId,uPal;uniform vec2 uOwl;float idOf(vec2 u){vec4 i=texture2D(uId,u);return floor(i.r*255.+.5)+256.*floor(i.g*255.+.5);}vec4 palOf(float i){int k=int(i);return texelFetch(uPal,ivec2(k%64,k/64),0);}float idAt(ivec2 q){vec4 i=texelFetch(uId,q,0);return floor(i.r*255.+.5)+256.*floor(i.g*255.+.5);}vec4 palMix(vec2 u){ivec2 S=textureSize(uId,0);vec2 q=u*vec2(S)-.5,f=fract(q);ivec2 b=ivec2(floor(q)),m=S-1;f=smoothstep(.0,1.,f);return mix(mix(palOf(idAt(clamp(b,ivec2(0),m))),palOf(idAt(clamp(b+ivec2(1,0),ivec2(0),m))),f.x),mix(palOf(idAt(clamp(b+ivec2(0,1),ivec2(0),m))),palOf(idAt(clamp(b+ivec2(1,1),ivec2(0),m))),f.x),f.y);}`,
    PU = {
      uArt: { value: art },
      uId: { value: idT },
      uPal: { value: palT },
      uWR: U.uWR,
      uT: U.uT,
      uWx: U.uWx,
      uBird: { value: new T.Vector4(-20, 3, 0, 0) },
      uPack: { value: 0 },
      uOwl: { value: new T.Vector2() },
    };
  const BIRD =
    'uniform vec4 uBird;float birds(vec2 m){float k=1.;for(int i=0;i<7;i++){float f=float(i);vec2 c=uBird.xy+vec2(-abs(f-3.)*.62-.2*sin(f*7.),(f-3.)*.34+.12*sin(uT*1.3+f*3.)),q=(m-c)/(.30+.06*sin(f*5.));q.x*=uBird.z;float a=abs(q.x),y=.55*sin(uT*(9.+f*.4)+f*2.)*(a-.1)-.35*a*a;float d=max(abs(q.y-y)-(.13*(1.-a)+.015),a-1.);d=min(d,length(q*vec2(.55,1.6)-vec2(.05,0.))-.17);k*=smoothstep(-.02,.06,d);}return k;}';
  // what the window lets through, small and blurred ever further, for the light inside
  const sieve = look.mat(
    NOISE +
      PANE +
      BIRD +
      `uniform vec4 uWR,uWx;uniform float uPack;void main(){vec2 m=vec2((vUv.x-.5)*2.*uWR.x,vUv.y*uWR.y),px=vec2(.25)/vec2(uWR.x*2.*uWR.w,uWR.y*uWR.w);vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 u=vUv+(vec2(i&1,i>>1)*2.-1.)*px;vec4 a=textureLod(uArt,u,.5),p=palOf(idOf(u));vec3 c=mix(vec3(1.25),p.rgb*mix(vec3(1.),vec3(.12,.06,.03),a.g),p.a);c*=1.-smoothstep(.2,.7,a.r);float d=1.-a.b;c*=mix(1.,.30,smoothstep(.03,-.03,d-uPack*(.75+.5*n2(vec2(m.x*3.,floor(m.y))))));s+=c;}s*=.25;float r=n2(m*vec2(6.,4.))*.6+n2(m*17.)*.4;s*=.62+.76*smoothstep(.2,.8,r);if(uWx.x>0.)s*=mix(1.,.55+.9*n2(vec2(m.x*16.+n2(m*3.),m.y*2.2+uT*1.7)),uWx.x*.7);if(uBird.w>0.)s*=mix(1.,birds(m),.86);gl_FragColor=vec4(s,1.);}`,
    PU,
  );
  const view = 'varying vec3 vP,vN;varying vec2 vU;',
    body = (one) =>
      NOISE +
      PANE +
      BIRD +
      view +
      'uniform vec3 uCamP,uWinL;uniform float uPack,uHot,uGlow;uniform vec4 uField;uniform vec2 uRead;' +
      OUTSIDE +
      LIGHT +
      LIT +
      `
void main(){vec2 u=vU;vec4 a=texture2D(uArt,u);float id=idOf(u);${one ? 'if(abs(id-uMe)>.5)discard;' : ''}vec4 p=${one ? 'palOf(id)' : 'palMix(u)'};${one ? 'p.rgb=uMine;p.a=1.;' : ''}vec2 m=vec2((u.x-.5)*2.*uWR.x,u.y*uWR.y);vec3 v=normalize(uCamP-vP),d=-v,h=h23(vec2(id,3.1)),g=vec3(0.,0.,1.);
float an=h.x*6.28;mat2 R=mat2(cos(an),-sin(an),sin(an),cos(an));vec2 q=R*m+h.yz*30.;float ream=n2(q*vec2(3.,16.)+n2(q*2.)*2.),wave=f2(q*vec2(7.,3.));
vec2 e=vec2(.012,0.);vec2 rip=vec2(n2((q+e)*9.)-n2((q-e)*9.),n2((q+e.yx)*9.)-n2((q-e.yx)*9.))*rip_;vec2 tilt=(h.xy-.5)*.16;
float w=fwidth(a.r)+.08,le=smoothstep(.46-w,.46+w,a.r),near=textureLod(uArt,u,3.6).r;
vec3 back=${one ? 'pane(vP.xy+d.xy*(vP.z/max(-d.z,.05)),2.5)*uWinL*1.2+uFill*2.+uPoolC*.25' : 'mix(outside(normalize(d+vec3(rip*.6+tilt,0.)),.9),mix(uHor,uZen,.18)*(1.06+uFlash),.66)'};
float thick=.72+.42*ream+.34*wave;vec3 c=pow(max(p.rgb,vec3(.0015)),vec3(thick))*back*(.74+.5*smoothstep(.15,.85,wave)+.9*abs(rip.x+rip.y));
vec2 sq=q*vec2(26.,17.),si=floor(sq);vec3 sr=h23(si+id);float sd=length((fract(sq)-.2-.6*sr.xy)*vec2(1.6,.9));if(sr.z>.90)c*=1.-.55*smoothstep(.13,.10,sd)*smoothstep(.05,.09,sd)+.9*smoothstep(.06,.02,sd);
c*=mix(1.30,.46,smoothstep(.06,.62,near));float fa=1.;if(uRead.y>0.&&m.x>uField.x&&m.x<uField.z&&m.y>uField.y&&m.y<uField.w){vec2 eg=min(m-uField.xy,uField.zw-m);float so=smoothstep(.0,.05,min(eg.x,eg.y));fa=1.-uRead.y*so;c=mix(c,vec3(1.10,.90,.58)*max(dot(back,vec3(.33)),uRead.x)*(.90+.14*wave)*1.18,uRead.y*.86*so);}
float inkA=smoothstep(.12,.75,a.g)*fa;c*=mix(vec3(1.),vec3(.085,.035,.014),inkA*(.86+.14*n2(m*90.)));
${
  one
    ? ''
    : `vec3 raw=outside(d,0.)*1.08;if(uBird.w>0.)raw*=birds(m+d.xy*.4),c*=mix(1.,birds(m+d.xy*.4),.8);
float pk=smoothstep(.02,-.03,1.-a.b-uPack*(.75+.5*n2(vec2(m.x*3.,floor(m.y)))+.06*n2(m*40.)));c=mix(c,c*.32+p.rgb*back*.10,pk);raw=mix(raw,uHor*.62,pk);
if(uWx.x>0.){float st=n2(vec2(m.x*30.+n2(m*vec2(5.,2.))*2.,m.y*1.6+uT*1.1)),dr=smoothstep(.58,.80,st);c*=1.+uWx.x*(dr*.55-.22);vec2 k=vec2(m.x*9.,m.y*1.1+uT*7.);float fall=smoothstep(.06,0.,abs(fract(k.x+h11(floor(k.y))*.7)-.5))*step(.72,h21(floor(k)));raw+=uWx.x*fall*uHor*.35;}
if(uWx.y>0.)for(int i=0;i<4;i++){float f=float(i);vec2 k=m*(2.2+f*1.3)+vec2(sin(uT*.6+f+m.y)*.4,uT*(1.1+.3*f));vec2 z=floor(k);vec3 r=h23(z+f*17.);float s=smoothstep(.12+.05*r.z,.02,length(fract(k)-.2-.6*r.xy));raw=mix(raw,uHor*1.3+.1,s*uWx.y);c*=1.-s*uWx.y*.38;}
c=mix(raw,c,p.a);`
}
if(id==uHot&&id>0.)c=c*1.30+p.rgb*.05*uWinL;
// lead: a dull soft bar, bright only where it is rubbed, with a blob of solder at each joint
vec2 t=.7/vec2(textureSize(uArt,0));vec2 gr=vec2(textureLod(uArt,u+vec2(t.x*2.,0.),1.4).r-textureLod(uArt,u-vec2(t.x*2.,0.),1.4).r,textureLod(uArt,u+vec2(0.,t.y*2.),1.4).r-textureLod(uArt,u-vec2(0.,t.y*2.),1.4).r);vec3 ln=normalize(vec3(-gr*1.5+(vec2(n2(m*60.),n2(m*60.+9.))-.5)*.3,1.));
vec3 lc=lit(vP+vec3(0.,0.,.02),${one ? 'normalize(vN*sign(dot(vN,v))+vec3(ln.xy,0.))' : 'ln'},v,vec3(.11,.115,.13)*(.6+.8*n2(m*24.)),.42,1.6,1.);
vec3 sp=${one ? 'pow(max(dot(reflect(-v,normalize(vN)),normalize(vec3(.1,.5,-.8))),0.),30.)*uWinL*.5' : 'uCanC*.004*pow(max(ln.z,0.),4.)'};c=mix(c+sp,lc,le);gl_FragColor=vec4(c+uGlow*0.,1.);}`
        .replace('*rip_', '*(.35+.9*h.z)')
        .replace('void main(){', (one ? 'uniform float uMe;uniform vec3 uMine;' : '') + 'void main(){');
  const VS =
      'varying vec3 vP,vN;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
    WU = {
      ...U,
      ...PU,
      uHot: { value: -1 },
      uGlow: { value: 0 },
      uField: { value: new T.Vector4() },
      uRead: { value: new T.Vector2() },
    },
    winM = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: body(false), uniforms: WU }),
    glass = new T.Mesh(at(new T.PlaneGeometry(pl.W, pl.H), 0, sill + pl.H / 2, 0.02), winM);
  glass.frustumCulled = false;
  scene.add(glass);
  const H = hall(light, look, pl, sill);
  scene.add(...H.group);
  /* dust that is only there where light falls on it */
  const dust = (() => {
    const n = tall ? 700 : 1500,
      g = new T.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const r = rng(4),
      a = new Float32Array(n * 4).map(() => r());
    g.setAttribute('aS', new T.InstancedBufferAttribute(a, 4));
    g.instanceCount = n;
    const m = new T.Mesh(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: { ...U, uBox: { value: new T.Vector3(pl.W + 1, 7, 10) } },
        vertexShader:
          'precision highp float;attribute vec4 aS;uniform vec3 uS,uBox;uniform float uT;varying vec2 vQ;varying vec3 vC;' +
          LIGHT +
          'void main(){vQ=position.xy;vec3 p=aS.xyz*uBox+vec3(sin(uT*.13+aS.w*40.)*.6,-uT*.035*(.4+aS.w)+sin(uT*.21+aS.x*50.)*.3,cos(uT*.11+aS.y*40.)*.5+uT*.03);p=mod(p,uBox)+vec3(-uBox.x*.5,.05,.3);vec4 v=viewMatrix*vec4(p,1.);float s=mix(.004,.013,aS.w*aS.w);vC=beam(p,uS,.5)*uSC*shade(p)*(.35+.9*aS.z)*.55;v.xy+=position.xy*s;gl_Position=projectionMatrix*v;}',
        fragmentShader:
          'varying vec2 vQ;varying vec3 vC;void main(){float a=smoothstep(1.,.1,length(vQ));gl_FragColor=vec4(vC*a,1.);}',
      }),
    );
    m.frustumCulled = false;
    m.renderOrder = 5;
    return m;
  })();
  scene.add(dust);
  const sparks = new Sparks(w, 900, { gravity: -5, drag: 0.8, stretch: 0.02 });
  scene.add(sparks.mesh);
  const drops = new Sparks(w, 300, { gravity: -9, drag: 0.05, stretch: 0.012 });
  scene.add(drops.mesh);
  /* the cat, lit the same way as the stones */
  const cat = new Limbs(w, 60, {
    fur: 0.5,
    uniforms: { ...U, uCamW: look.U.uCam },
    key: 'c',
    head: 'uniform vec3 uS,uWinL;uniform mat4 uCamW;' + LIGHT + LIT,
    frag: 'vec3 cP=(uCamW*vec4(-vViewPosition,1.)).xyz,cN=normalize(mat3(uCamW)*normalize(vNormal));totalEmissiveRadiance+=lit(cP,cN,normalize(uCamW[3].xyz-cP),diffuseColor.rgb,.7,.25,1.)+(vLs>.3?vec3(.02):vec3(0.));',
  });
  scene.add(cat.mesh);
  const puss = {
      x: tall ? 1.0 : 2.0,
      z: tall ? 3.4 : 4.4,
      a: -2.2,
      go: 0,
      sit: 1,
      ph: 0,
      to: null,
      look: 0,
      purr: 0,
      wait: 6,
    },
    FUR = col([0.62, 0.3, 0.11]),
    FUR2 = col([0.8, 0.66, 0.48]);
  FUR.setRGB(0.62, 0.3, 0.11);
  FUR2.setRGB(0.8, 0.66, 0.48);
  /* a sparrow that comes in when you leave a hole */
  const bird = (() => {
    const b = paint(
        join([
          at(ball(1, 14, 10), 0, 0, 0, 0, 0, 0, [0.05, 0.05, 0.11]),
          at(ball(1, 12, 8), 0, 0.035, 0.1, 0, 0, 0, [0.036, 0.036, 0.04]),
          at(new T.ConeGeometry(0.012, 0.04, 6), 0, 0.03, 0.15, Math.PI / 2),
          at(
            sheet(1, 1, (u, v) => [(u - 0.5) * (0.05 + v * 0.05), 0.01, -0.08 - v * 0.11]),
            0,
            0,
            0,
          ),
        ]),
        col('#6a4a30'),
        0.8,
        7,
      ),
      wing = (s) =>
        paint(
          sheet(5, 2, (u, v) => [
            s * (0.03 + u * 0.19),
            0.02 - u * u * 0.03,
            0.05 - v * (0.11 - u * 0.05) - u * 0.05,
          ]),
          col('#54391f'),
          0.8,
          7,
        ),
      m = matter(light, H.tiles, { side: T.DoubleSide }),
      g = new T.Group(),
      B = new T.Mesh(b, m),
      L = new T.Mesh(wing(-1), m),
      R = new T.Mesh(wing(1), m);
    g.add(B, L, R);
    g.visible = false;
    g.scale.setScalar(1.5);
    scene.add(g);
    return { g, L, R, t: -1, from: null };
  })();
  /* loose pieces */
  const N = 150,
    chipG = (() => {
      const s = new T.Shape();
      [
        [-0.5, -0.42],
        [0.1, -0.55],
        [0.55, -0.1],
        [0.32, 0.5],
        [-0.38, 0.4],
      ].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
      s.closePath();
      const g = new T.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
      g.translate(0, 0, -0.025);
      return g;
    })(),
    chips = new T.InstancedMesh(
      chipG,
      new T.ShaderMaterial({
        uniforms: U,
        side: T.DoubleSide,
        vertexShader:
          'varying vec3 vP,vN,vC;void main(){vec4 w=instanceMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(instanceMatrix)*normal);vC=instanceColor;gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader:
          'varying vec3 vP,vN,vC;uniform vec3 uCamP,uWinL,uS;' +
          LIGHT +
          'void main(){vec3 d=normalize(vP-uCamP),n=normalize(vN);if(dot(n,d)>0.)n=-n;vec2 q=vP.xy+d.xy*(vP.z/max(-d.z,.05));vec3 b=pane(q,2.)*uWinL*1.3+uFill*3.+beam(vP,uS,1.)*uSC*.35;vec3 r=reflect(d,n);float s=r.z<-.05?pow(max(dot(r,normalize(vec3(.1,.55,-.8))),0.),40.):0.;gl_FragColor=vec4(vC*b*1.3+(s*3.+.03)*uWinL,1.);}',
      }),
      N,
    );
  chips.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3);
  chips.count = 0;
  chips.frustumCulled = false;
  scene.add(chips);
  const hide = [glass, dust, sparks.mesh, drops.mesh, chips, H.group[1]];

  /* light for the moment */
  const K = (w.K = { dust: 0.125, amb: 0.62, fill: 0.005, pool: 0.13, day: 1.02, dark: 1.75 });
  const cells = [0, 1, 2].flatMap((i) =>
      [0, 1].map((j) => [((i - 1) * pl.W) / 3, sill + pl.H * (j ? 0.68 : 0.24)]),
    ),
    sums = cells.map(() => [0, 0, 0]);
  cells.forEach(([x, y], i) => U.uAmbP.value[i].set(x, y, -0.4));
  const weigh = () => {
    sums.forEach((s) => s.fill(0));
    for (const p of car.panes)
      if (p && !p.gone) {
        const i = (p.x > pl.W / 6 ? 2 : p.x < -pl.W / 6 ? 0 : 1) * 2 + (p.y > pl.H * 0.46 ? 1 : 0);
        for (let k = 0; k < 3; k++) sums[i][k] += mix(1.25, p.rgb[k], p.in) * p.area;
      }
  };
  let all = [0, 0, 0];
  const set = () => {
    const d = hour(w.h),
      [az, el] = [w.az, w.el],
      S = U.uS.value
        .set(
          Math.sin(az * deg) * Math.cos(el * deg),
          Math.sin(el * deg),
          -Math.cos(az * deg) * Math.cos(el * deg),
        )
        .normalize(),
      dull = Math.max(w.cloud, w.rain, w.snow) * 0.0 + w.cloud,
      k = 1 - 0.86 * dull,
      sun = d[1],
      grey = (c) => {
        const l = (c[0] + c[1] + c[2]) / 3;
        return c.map((v, i) => mix(v, l * [0.92, 0.98, 1.08][i] * 0.62, dull * 0.85));
      };
    w.sun = S;
    w.night = d[7];
    U.uSC.value.set(...sun).multiplyScalar(k * 1.0);
    U.uZen.value.set(...grey(d[2]));
    U.uHor.value.set(...grey(d[3]));
    U.uDisc.value.set(...d[4]).multiplyScalar(1 - dull);
    U.uLand.value.set(...grey(d[5]));
    if (w.pack > 0.05) U.uLand.value.lerp(V(...grey(d[3])).multiplyScalar(0.75), clamp(w.pack * 1.5));
    U.uStar.value = d[7] * (1 - dull);
    U.uWx.value.set(w.rain, w.snow, w.cloud, 0);
    U.uT.value = w.t;
    U.uFlash.value = w.flash;
    const b = U.uHor.value,
      z = U.uZen.value;
    U.uWinL.value
      .set(b.x * 0.75 + z.x * 0.3, b.y * 0.75 + z.y * 0.3, b.z * 0.75 + z.z * 0.3)
      .addScalar(w.flash * 0.8);
    U.uS2.value.set(-Math.sign(az || 1) * 0.52, 0.56, -0.66).normalize();
    U.uSC2.value.set(3.6, 4.2, 5.6).multiplyScalar(w.flash);
    all = [0, 0, 0];
    sums.forEach((s, i) => {
      const a = U.uAmb.value[i];
      a.set(s[0] * U.uWinL.value.x, s[1] * U.uWinL.value.y, s[2] * U.uWinL.value.z).multiplyScalar(K.amb);
      all[0] += s[0];
      all[1] += s[1];
      all[2] += s[2];
    });
    const pz = ((sill + pl.H * 0.5) / Math.max(S.y, 0.2)) * -S.z;
    U.uPool.value.set(((-S.x * pz) / Math.max(-S.z, 0.1)) * 0.9, 0.05, clamp(pz, 1.5, 9));
    const g = K.pool * S.y;
    U.uPoolC.value
      .set(all[0] * U.uSC.value.x, all[1] * U.uSC.value.y, all[2] * U.uSC.value.z)
      .multiplyScalar(g);
    const f = K.fill;
    U.uFill.value
      .set(all[0] * U.uWinL.value.x + 0.3, all[1] * U.uWinL.value.y + 0.3, all[2] * U.uWinL.value.z + 0.4)
      .multiplyScalar(f);
    w.lamp = d[6];
    const F = H.flames,
      on = H.lit;
    U.uCanC.value
      .set(1.5, 0.72, 0.22)
      .multiplyScalar(1 + 0.06 * Math.sin(w.t * 9) + 0.05 * Math.sin(w.t * 23));
    const put = (i, f, k) => U.uCan.value[i].set(...(k > 0.02 ? f : [0, -60, 0]));
    put(0, F[0], on[0]);
    put(1, F[1], on[1]);
    if (F[2]) put(2, [F[Math.floor(F.length / 2)][0], 1.25, 2.1], on[3] || on[4] || 0);
    else put(2, [0, 0, 0], 0);
    put(
      3,
      [cam.position.x + 0.5, cam.position.y - 0.7, cam.position.z - 1.6],
      w.near && w.fly > 0.5 ? w.night : 0,
    );
    U.uDust.value = K.dust * (1 + w.flash) * (1 - 0.35 * w.rain) * mix(1, 0.16, w.read || 0);
    const dusk = w.night > 0.45;
    if (dusk !== w.dusk) {
      w.dusk = dusk;
      root.classList.toggle('dusk', dusk);
    }
    PU.uPack.value = w.pack;
    look.lens.exposure = mix(K.day, K.dark, w.night) * (w.near ? mix(1, 0.92, w.read) : 1);
    look.lens.lift = 0;
  };

  /* where you stand. The camera looks square at the window, so what is upright stays upright, and the words can lie on the glass */
  let vw = 1,
    vh = 1;
  const rect = { x: 0, y: 0, w: 1, h: 1 },
    eye = V(),
    bar = $('.bench'),
    home = () => {
      const a = vw / vh,
        foot = tall ? 1.75 : 2.55,
        top = sill + pl.H + (tall ? 0.12 : 0.06);
      let h = top + foot,
        W = h * a;
      const need = pl.W + (tall ? 0.42 : 1.2);
      if (W < need) {
        W = need;
        h = W / a;
      }
      const y1 = tall ? Math.max(top, top + (h - top - foot) * 0.4) : top + (h - top - foot) * 0.35;
      return { x: 0, y: y1 - h / 2, w: W, h, e: [0, tall ? 2.9 : 3.2, tall ? 12.5 : 15.5] };
    },
    close = (k) => {
      const s = pl.slabs.find((q) => q.k === k),
        a = vw / vh,
        cy = s.y + s.h / 2 + sill,
        h = Math.max(s.h * (tall ? 1.36 : 1.34), (s.w * 1.07) / a),
        c = s.x + s.w / 2;
      return {
        x: c,
        y: cy - (tall ? h * 0.02 : h * 0.035),
        w: h * a,
        h,
        e: [c * 0.8, cy + 0.5, tall ? 4.2 : 5.2],
      };
    };
  const place = () => {
    const k = smooth(0, 1, clamp(w.fly)),
      A = w.from || home(),
      B = w.near ? close(w.near) : home(),
      m = (a, b) => mix(a, b, k);
    Object.assign(rect, {
      x: m(A.x, B.x),
      y: m(A.y, B.y),
      w: Math.exp(m(Math.log(A.w), Math.log(B.w))),
      h: Math.exp(m(Math.log(A.h), Math.log(B.h))),
    });
    w.at = { ...rect, e: [0, 1, 2].map((i) => m(A.e[i], B.e[i])) };
    const sw = (w.near ? 0.25 : 1) * (tall ? 0.3 : 0.55);
    eye.set(w.at.e[0] + w.px * sw, w.at.e[1] - w.py * sw * 0.4, w.at.e[2]);
    cam.position.copy(eye);
    cam.rotation.set(0, 0, 0);
    cam.updateMatrixWorld(true);
    const n = cam.near / eye.z;
    cam.projectionMatrix.makePerspective(
      (rect.x - rect.w / 2 - eye.x) * n,
      (rect.x + rect.w / 2 - eye.x) * n,
      (rect.y + rect.h / 2 - eye.y) * n,
      (rect.y - rect.h / 2 - eye.y) * n,
      cam.near,
      cam.far,
    );
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    U.uCamP.value.copy(eye);
    look.lens.focus = eye.z;
    w.read = w.near ? k : w.from?.k ? 1 - k : 0;
    const s = pl.slabs.find((q) => q.k === (w.near || w.from?.k));
    if (s) {
      const f = s.field;
      WU.uField.value.set(f[0], f[1], f[0] + f[2], f[1] + f[3]);
    }
    WU.uRead.value.set(mix(0.8, 0.42, w.night), smooth(0.45, 1, w.read));
  };
  const px = (x, y) => [((x - rect.x) / rect.w) * vw + vw / 2, vh / 2 - ((y + sill - rect.y) / rect.h) * vh];
  /* the words lie in their slabs */
  const cards = $$('.slab').map((el) => ({
    el,
    k: el.dataset.k,
    s: pl.slabs.find((q) => q.k === el.dataset.k),
    h: el.querySelector('h2'),
    t: el.querySelector('.text'),
  }));
  const lay = () => {
    for (const c of cards) {
      const b = close(c.k),
        z = vh / b.h,
        [tx, ty, tw, th] = c.s.title,
        [fx, fy, fw, fh] = c.s.field,
        W = Math.round(tw * z),
        hh = Math.round(th * z),
        H2 = Math.round(fh * z);
      c.z = z;
      c.h.style.cssText = `width:${W}px;height:${hh}px`;
      const btn = c.h.firstElementChild;
      let a = 8,
        d = 200;
      for (let i = 0; i < 9; i++) {
        const m = (a + d) / 2;
        c.h.style.fontSize = m + 'px';
        btn.scrollWidth > W * 0.94 || m > hh * 0.8 ? (d = m) : (a = m);
      }
      c.h.style.fontSize = Math.min(a, hh * 0.74) + 'px';
      const y = c.t.style;
      y.cssText = `width:${Math.round(fw * z)}px;height:auto;left:${Math.round((fx - tx) * z)}px;top:${Math.round((ty + c.s.title[3] - fy - fh) * z)}px`;
      a = 0.5;
      d = 1.7;
      for (let i = 0; i < 8; i++) {
        const m = (a + d) / 2;
        y.setProperty('--u', m.toFixed(3));
        c.t.offsetHeight > H2 * 0.97 || c.t.scrollWidth > fw * z + 1 ? (d = m) : (a = m);
      }
      y.setProperty('--u', a.toFixed(3));
      y.height = H2 + 'px';
    }
  };
  const words = () => {
    const r = w.read;
    for (const c of cards) {
      const [tx, ty, , th] = c.s.title,
        [x, y] = px(tx, ty + th),
        s = vh / rect.h / c.z,
        me = c.k === w.near ? smooth(0.55, 1, w.fly) : c.k === w.from?.k ? smooth(0.4, 0, w.fly) : 0;
      c.el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s.toFixed(5)})`;
      c.t.style.opacity = me.toFixed(2);
      c.el.classList.toggle('on', c.k === w.near && w.fly > 0.5);
    }
    void r;
  };
  const go = (k) => {
    if (k === w.near) return;
    w.from = { ...(w.at || home()), k: w.near };
    w.near = k;
    w.fly = still ? 1 : 0;
    root.classList.toggle('near', !!k);
    if (k) say($(`[data-k=${k}] h2`).textContent.trim() + '. Press Escape to step back.');
    if (still) draw();
  };

  /* what you can do to a pane */
  const outs = [];
  const flying = new Set();
  const slotAt = (n) => {
    const per = tall ? 8 : 20,
      i = n % per,
      j = Math.floor(n / per) % 4;
    return V(
      mix(-1, 1, (i + 0.5) / per) * (tall ? 1.55 : 4.9) * (i % 2 ? 1 : 1),
      tall ? 0 : 0.17,
      1.42 + j * 0.16,
    );
  };
  const lift = (p, quiet) => {
    if (p.busy) return;
    const i = outs.indexOf(p);
    if (!quiet) bells.ping(p.y / pl.H, p.rgb[0] - p.rgb[2] * 0.5 + 0.3);
    if (i >= 0) {
      outs.splice(i, 1);
      p.go = -1;
    } else {
      outs.push(p);
      let n = 0;
      while (outs.some((q) => q !== p && q.slot === n)) n++;
      p.slot = n;
      p.go = 1;
      if (!p.mesh) {
        const [x0, y0, x1, y1] = p.box,
          m = 0.02,
          g = new T.PlaneGeometry(x1 - x0 + m * 2, y1 - y0 + m * 2),
          uv = g.attributes.uv;
        for (let k = 0; k < uv.count; k++)
          uv.setXY(
            k,
            (x0 - m + uv.getX(k) * (x1 - x0 + m * 2) + pl.half) / pl.W,
            (y0 - m + uv.getY(k) * (y1 - y0 + m * 2)) / pl.H,
          );
        p.mesh = new T.Mesh(
          g,
          new T.ShaderMaterial({
            side: T.DoubleSide,
            vertexShader: VS,
            fragmentShader: body(true),
            uniforms: { ...WU, uMe: { value: p.id }, uMine: { value: V(...p.rgb) } },
          }),
        );
        p.c = V((x0 + x1) / 2, (y0 + y1) / 2 + sill, 0.05);
        p.hh = (y1 - y0) / 2;
        p.k = 0;
      }
      p.mesh.material.uniforms.uMine.value.set(...p.rgb);
      scene.add(p.mesh);
      if (!hide.includes(p.mesh)) hide.push(p.mesh);
      p.in = 0;
      p.rgb0 = p.rgb;
      ink(p);
      weigh();
      sparks4(p, 5);
    }
    p.busy = true;
    flying.add(p);
    hintDone();
  };
  const swap = (p, name) => {
    const c = SHELF[name],
      r = rng(p.id + name.length * 7),
      l = 1 + (r() - 0.5) * 0.3;
    p.was = p.was || p.rgb;
    p.kind ??= p.c;
    p.c = name;
    p.old = [...p.rgb];
    p.new = c.map((v) => clamp(v * l * (1 + (r() - 0.5) * 0.12), 0.002, 1));
    p.mt = 0;
    flying.add(p);
    bells.ping(p.y / pl.H, c[0] - c[2] * 0.5 + 0.3);
    sparks4(p, 8);
    hintDone();
  };
  const sparks4 = (p, n) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU,
        v = 0.2 + Math.random() * 0.8,
        c = p.rgb;
      sparks.add(
        p.x + Math.cos(a) * 0.08,
        p.y + sill + Math.sin(a) * 0.08,
        0.12,
        Math.cos(a) * v,
        Math.sin(a) * v + 0.3,
        0.5 + Math.random(),
        0.5 + Math.random() * 0.5,
        0.01 + Math.random() * 0.008,
        c[0] * 3 + 0.3,
        c[1] * 3 + 0.3,
        c[2] * 3 + 0.3,
      );
    }
  };
  const mendAll = () => {
    [...outs].forEach((p, i) => {
      p.busy = false;
      p.wait = i * 0.03;
      lift(p, i > 6);
    });
    for (const p of car.panes)
      if (p?.was) {
        p.old = [...p.rgb];
        p.new = p.was;
        p.was = null;
        p.c = p.kind;
        p.mt = 0;
        flying.add(p);
      }
    say('Every pane is back where it was.');
  };
  const tick = (dt) => {
    for (const p of flying) {
      let busy = false;
      if (p.go) {
        busy = true;
        if (p.wait > 0) p.wait -= dt;
        else {
          p.k = clamp(p.k + (p.go * dt) / 1.15);
          const k = smooth(0, 1, p.k),
            to = slotAt(p.slot),
            lean = 0.3,
            m = p.mesh,
            arc = Math.sin(k * Math.PI);
          m.position.set(
            mix(p.c.x, to.x, k),
            mix(p.c.y, to.y + p.hh * Math.cos(lean) + 0.01, k * k) + arc * 0.1,
            mix(p.c.z, to.z - Math.sin(lean) * p.hh * 0.2, Math.min(1, k * 1.6)) + arc * 0.9,
          );
          m.rotation.set(
            -lean * k,
            arc * 0.9 * (p.id % 2 ? 1 : -1),
            arc * 0.5 * ((p.id % 3) - 1) + k * (((p.id * 7) % 11) / 11 - 0.5) * 0.12,
          );
          if ((p.k >= 1 && p.go > 0) || (p.k <= 0 && p.go < 0)) {
            if (p.go < 0) {
              p.in = 1;
              scene.remove(m);
              ink(p);
              weigh();
              sparks4(p, 4);
            }
            p.go = 0;
            p.busy = false;
          }
        }
      }
      if (p.new) {
        busy = true;
        p.mt = clamp(p.mt + dt / 0.5);
        p.rgb = p.old.map((v, i) => mix(v, p.new[i], p.mt));
        if (p.mesh) p.mesh.material.uniforms.uMine.value.set(...p.rgb);
        ink(p);
        weigh();
        if (p.mt >= 1) p.new = null;
      }
      if (!busy) flying.delete(p);
    }
  };

  /* the studio's bomb */
  const bombO = pl.scene,
    bombC = car.bombAt,
    B = { t: -1, list: [] },
    D = new T.Object3D();
  const redraw = (o) => {
    const had = car.panes.filter(
      (p) =>
        p &&
        !p.gone &&
        p.x >= Math.min(...o.pts.map((q) => q[0])) &&
        p.x <= Math.max(...o.pts.map((q) => q[0])) &&
        p.y >= Math.min(...o.pts.map((q) => q[1])) &&
        p.y <= Math.max(...o.pts.map((q) => q[1])),
    );
    had.forEach((p) => {
      p.gone = true;
      p.in = 1;
    });
    car.draw(o);
    if (car.panes.length > 3700) car.panes.length = car.first;
    const f = car.find(o);
    ids(f.rect);
    return f.made;
  };
  car.first = car.panes.length;
  const boom = () => {
    if (B.t >= 0) return;
    B.t = 0;
    bells.ping(0.9, 1);
    say('The studio’s bomb went off. The glass is choosing a new pattern.');
    hintDone();
  };
  const bombRun = (dt) => {
    if (B.t < 0) return;
    const t0 = B.t;
    B.t += dt;
    const t = B.t,
      star = [bombC.x + bombC.r * 0.47, bombC.y + bombC.r * 0.52 + sill];
    if (t < 0.55 && Math.random() < 0.9)
      for (let i = 0; i < 5; i++) {
        const a = Math.random() * TAU;
        sparks.add(
          star[0],
          star[1],
          0.14,
          Math.cos(a) * 1.5,
          Math.sin(a) * 1.5 + 0.5,
          0.8,
          0.5,
          0.014,
          6,
          3.4,
          1,
        );
      }
    if (t0 < 0.55 && t >= 0.55) {
      bells.crash();
      B.list = car.panes
        .filter((p) => p && !p.gone && p.g === 'studio')
        .slice(0, N)
        .map((p) => {
          const a = Math.atan2(p.y - bombC.y, p.x - bombC.x),
            v = 1.2 + Math.random() * 2.4;
          p.in = 0;
          ink(p);
          return {
            p: V(p.x, p.y + sill, 0.1),
            v: V(Math.cos(a) * v, Math.sin(a) * v + 1.4, 1.4 + Math.random() * 3.4),
            r: V(Math.random() * 6, Math.random() * 6, Math.random() * 6),
            s: Math.sqrt(p.area) * 1.15,
            c: p.rgb,
          };
        });
      weigh();
      w.jolt = 1;
      for (let i = 0; i < 90; i++) {
        const a = Math.random() * TAU,
          v = 1 + Math.random() * 4;
        sparks.add(
          bombC.x,
          bombC.y + sill,
          0.2,
          Math.cos(a) * v,
          Math.sin(a) * v,
          1 + Math.random() * 4,
          0.6 + Math.random() * 0.8,
          0.012,
          5,
          2.4 + Math.random() * 2,
          0.8,
        );
      }
      chips.count = B.list.length;
      B.list.forEach((q, i) => chips.setColorAt(i, new T.Color(...q.c)));
      chips.instanceColor.needsUpdate = true;
    }
    if (t0 < 1.9 && t >= 1.9) {
      car.face++;
      car.cat ^= 1;
      B.new = redraw(bombO).filter((p) => !p.gone);
      B.new.forEach((p) => {
        p.in = 0;
        ink(p);
      });
      weigh();
      B.new.sort(
        (a, b) => Math.hypot(a.x - bombC.x, a.y - bombC.y) - Math.hypot(b.x - bombC.x, b.y - bombC.y),
      );
      const n = Math.min(N, B.new.length);
      while (B.list.length < n)
        B.list.push({ ...B.list[B.list.length % 9], p: B.list[B.list.length % 9].p.clone(), r: V() });
      B.list.length = n;
      B.list.forEach((q, i) => {
        q.to = B.new[i];
        q.from = q.p.clone();
        q.at = 2.0 + (i / n) * 1.3;
        chips.setColorAt(i, new T.Color(...q.to.rgb));
      });
      chips.count = n;
      chips.instanceColor.needsUpdate = true;
    }
    if (B.list.length)
      B.list.forEach((q, i) => {
        if (t < 1.9) {
          q.v.y -= 7.5 * dt;
          q.p.addScaledVector(q.v, dt);
          if (q.p.y < 0.06) {
            q.p.y = 0.06;
            q.v.y *= -0.32;
            q.v.x *= 0.6;
            q.v.z *= 0.6;
            q.r.x = 1.5708;
          }
          if (q.p.z < 0.1) q.p.z = 0.1;
          q.r.x += q.v.y * dt * 1.5;
          q.r.y += dt * 4;
        } else if (q.to) {
          const k = clamp((t - q.at) / 0.75),
            e = smooth(0, 1, k);
          q.p.set(
            mix(q.from.x, q.to.x, e) + Math.sin(e * Math.PI) * 0.7,
            mix(q.from.y, q.to.y + sill, e) + Math.sin(e * Math.PI) * 0.9,
            mix(q.from.z, 0.06, e),
          );
          q.r.multiplyScalar(1 - k * 0.3);
          if (k >= 1 && !q.to.in) {
            q.to.in = 1;
            ink(q.to);
            bells.ping(q.to.y / pl.H, (i % 5) / 5, 0.35);
            sparks4(q.to, 2);
            if (i % 12 === 0) weigh();
          }
        }
        D.position.copy(q.p);
        D.rotation.set(q.r.x, q.r.y, q.r.z);
        D.scale.setScalar(q.to?.in ? 0 : q.s);
        D.updateMatrix();
        chips.setMatrixAt(i, D.matrix);
      });
    chips.instanceMatrix.needsUpdate = true;
    if (t > 4.3) {
      say(car.cat ? 'The bang turned CAT into CATER.' : 'The bang turned CATER back into CAT.');
      (B.new || []).forEach((p) => {
        if (!p.in) {
          p.in = 1;
          ink(p);
        }
      });
      weigh();
      chips.count = 0;
      B.list = [];
      B.t = -1;
    }
  };

  /* weather */
  const weather = (k, now) => {
    w.want = k;
    $$('[data-sky]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.sky === k));
    if (now) {
      w.rain = k === 'rain' ? 0.75 : k === 'storm' ? 1 : 0;
      w.snow = +(k === 'snow');
      w.cloud = { clear: 0, rain: 0.62, storm: 0.9, snow: 0.55 }[k];
      if (k === 'snow') w.pack = 0.42;
    }
    bells.rain(k === 'rain' ? 0.7 : k === 'storm' ? 1.3 : 0);
  };
  let nextFlash = 2,
    flashes = [];
  const PUD = H.mat.uniforms.uWet.value;
  const air = (dt) => {
    const e = (a, b, r) => a + (b - a) * (1 - Math.exp(-dt * r));
    w.rain = e(w.rain, w.want === 'rain' ? 0.75 : w.want === 'storm' ? 1 : 0, 0.8);
    w.snow = e(w.snow, +(w.want === 'snow'), 0.8);
    w.cloud = e(w.cloud, { clear: 0, rain: 0.62, storm: 0.9, snow: 0.55 }[w.want], 0.7);
    if (w.rain < 0.004) w.rain = 0;
    if (w.snow < 0.004) w.snow = 0;
    w.pack =
      w.want === 'snow'
        ? Math.min(0.5, w.pack + dt * 0.014)
        : Math.max(0, w.pack - dt * (w.rain > 0.1 ? 0.09 : 0.03));
    if (w.want === 'storm') {
      nextFlash -= dt;
      if (nextFlash < 0) {
        nextFlash = 4 + Math.random() * 6;
        flashes = [0, 0.12, 0.2 + Math.random() * 0.2].map((t) => w.t + t);
        bells.thunder(Math.random());
      }
    }
    let f = w.flash * Math.exp(-dt * 7);
    flashes = flashes.filter((t) => {
      if (t > w.t) return true;
      f = Math.max(f, 0.7 + Math.random() * 0.5);
      return false;
    });
    w.flash = f < 0.01 ? 0 : f;
    const hole = outs.find((p) => p.k > 0.5);
    if (w.rain > 0.2 && hole) {
      if (PUD.w < 0.02) PUD.set(hole.x, tall ? 2.0 : 2.55, 0, 0);
      PUD.w = Math.min(0.85, PUD.w + dt * 0.06);
      for (let i = 0; i < 2; i++)
        drops.add(
          hole.x + (Math.random() - 0.5) * 0.2,
          hole.y + sill,
          0.1,
          (Math.random() - 0.5) * 0.3,
          -0.4,
          1.5 + Math.random() * 0.7,
          1.1,
          0.006,
          0.8 * U.uHor.value.x,
          0.9 * U.uHor.value.y,
          U.uHor.value.z,
        );
    } else PUD.w = Math.max(0, PUD.w - dt * 0.012);
  };
  /* birds go by; one looks in if there is a way */
  let flock = 5;
  const wild = (dt) => {
    const b = PU.uBird.value;
    if (b.w) {
      b.x += b.z * dt * 2.6;
      b.y += Math.sin(w.t * 0.7) * dt * 0.2;
      if (Math.abs(b.x) > pl.half + 4) b.w = 0;
    } else if ((flock -= dt) < 0 && !w.rain && w.night < 0.5) {
      flock = 13 + Math.random() * 10;
      const s = Math.random() < 0.5 ? 1 : -1;
      b.set(-s * (pl.half + 2.5), pl.H * (0.45 + Math.random() * 0.3), s, 1);
    }
    const q = bird;
    if (q.t < 0) {
      q.wait = (q.wait ?? 3) - dt;
      const hole = outs.find((p) => p.k >= 1 && p.area > 0.02);
      if (hole && q.wait < 0 && w.night < 0.6 && !w.rain) {
        q.t = 0;
        const h = V(hole.x, hole.y + sill, 0),
          x = tall ? 1.3 : 3.6;
        q.c = new T.CatmullRomCurve3(
          [
            h.clone().add(V(-1, 1.4, -4)),
            h.clone().add(V(-0.1, 0.15, -0.8)),
            h.clone().add(V(0, 0, 0.3)),
            V(x * 0.6, 3.6, 3.5),
            V(x, 2.7, 6),
            V(0, 2.2, 7.2),
            V(-x, 3.0, 5.4),
            V(-x * 0.5, 4.0, 3),
            h.clone().add(V(0, 0, 0.3)),
            h.clone().add(V(0.1, 0.2, -0.8)),
            h.clone().add(V(1, 1.6, -4)),
          ],
          false,
          'centripetal',
        );
        q.g.visible = true;
      }
    } else {
      q.t += dt / 9;
      if (q.t >= 1) {
        q.t = -1;
        q.wait = 16;
        q.g.visible = false;
      } else {
        const p = q.c.getPointAt(q.t),
          d = q.c.getTangentAt(q.t);
        q.g.position.copy(p);
        q.g.lookAt(p.clone().add(d));
        const f = Math.sin(w.t * 26) * (Math.sin(q.t * 40) > -0.5 ? 0.9 : 0.15) + 0.15;
        q.L.rotation.z = -f;
        q.R.rotation.z = f;
      }
    }
  };
  /* the cat follows the warm patch across the floor */
  const warm = () => {
    const S = w.sun,
      hx = tall ? 0.1 : 0.8,
      hy = sill + pl.H * 0.34,
      t = hy / S.y;
    return [
      clamp(hx - S.x * t, tall ? -1 : -2.1, tall ? 1 : 2.1),
      clamp(-S.z * t, tall ? 2.6 : 3.2, tall ? 6 : 6.6),
    ];
  };
  const walk = (dt) => {
    const c = puss;
    c.wait -= dt;
    if (c.wait < 0 && !c.to) {
      const [x, z] = w.night > 0.5 ? [H.flames[1][0] * 0.55, 3.4] : warm();
      if (Math.hypot(x - c.x, z - c.z) > 0.7) c.to = [x, z];
      c.wait = 5;
    }
    if (c.to) {
      const dx = c.to[0] - c.x,
        dz = c.to[1] - c.z,
        d = Math.hypot(dx, dz),
        a = Math.atan2(dx, dz);
      c.a += Math.atan2(Math.sin(a - c.a), Math.cos(a - c.a)) * Math.min(1, dt * 4);
      if (d < 0.08) {
        c.to = null;
        c.wait = 7;
      } else {
        const v = c.fast ? 2.2 : 0.62;
        c.x += Math.sin(c.a) * v * dt;
        c.z += Math.cos(c.a) * v * dt;
        c.ph += dt * v * 1.5;
      }
      c.sit = Math.max(0, c.sit - dt * 3);
      c.go = Math.min(1, c.go + dt * 3);
    } else {
      c.go = Math.max(0, c.go - dt * 3);
      c.sit = Math.min(1, c.sit + dt * 1.2);
      c.fast = false;
      const a = 0.55;
      c.a += Math.atan2(Math.sin(a - c.a), Math.cos(a - c.a)) * Math.min(1, dt * 0.8);
    }
    c.purr = Math.max(0, c.purr - dt);
    c.look = Math.sin(w.t * 0.3) * 0.5 + (c.purr ? w.px * 0.6 : 0);
  };
  const pose = () => {
    const c = puss;
    cat.begin();
    beast(cat, 'cat', V(c.x, 0, c.z), Math.sin(c.a), Math.cos(c.a), {
      size: 1.35,
      ph: c.ph,
      go: c.go,
      coat: FUR,
      dark: FUR2,
      face: FUR,
      sit: c.sit,
      look: c.look,
      wag: c.sit ? 0.5 + 0.5 * Math.sin(w.t * 0.8) : 0.3,
      nod: c.purr ? -0.2 : 0,
    });
    cat.end();
  };

  const advance = (dt) => {
    w.t += dt;
    w.time.value = w.t;
    look.time = w.t;
    const [a, e] = path(w.h);
    w.fly = Math.min(1, w.fly + dt / 1.25);
    if (!w.held) {
      if (w.gone != null) {
        const d = ((w.gone - w.h + 36) % 24) - 12;
        w.h = (w.h + Math.sign(d) * Math.min(Math.abs(d), dt * 7) + 24) % 24;
        if (Math.abs(d) < 0.05 || still) {
          w.h = w.gone;
          w.gone = null;
        }
      } else if (!still && w.flow !== false)
        w.h = (w.h + dt * (w.near ? 0.012 : w.h > 20.4 || w.h < 4.6 ? 0.13 : 0.055)) % 24;
      const [A, E] = path(w.h);
      w.az += (A - w.az) * Math.min(1, dt * (Math.abs(A - w.az) > 30 ? 9 : 3));
      w.el += (E - w.el) * Math.min(1, dt * 3);
    }
    void a;
    void e;
    air(dt);
    wild(dt);
    tick(dt);
    bombRun(dt);
    walk(dt);
    H.lit.forEach((v, i) => {
      const on = H.own?.[i] ?? w.lamp > 0.32 + ((i * 37) % 11) * 0.035;
      H.lit[i] = clamp(v + (on ? dt * 1.6 : -dt * 3));
    });
    w.px += (w.tx - w.px || 0) * Math.min(1, dt * 3);
    w.py += (w.ty - w.py || 0) * Math.min(1, dt * 3);
  };
  w.tx = w.ty = 0;
  let shown = -1;
  const draw = () => {
    place();
    set();
    if (dirty > 0 || w.rain || w.snow || w.pack || PU.uBird.value.w || w.seen !== w.pack) {
      look.blit(sieve, light.win);
      w.seen = w.pack;
      dirty--;
    }
    H.flame(w.t, H.lit);
    pose();
    light.shadows(scene, hide);
    look.render(scene, cam);
    words();
    const h = Math.round(w.h * 4) / 4;
    if (h !== shown && !w.sliding) {
      shown = h;
      const s = $('#hour');
      s.value = h;
      s.setAttribute('aria-valuetext', clock(w.h));
    }
  };
  const clock = (h) => {
    const m = (Math.round(h * 4) * 15) % 1440,
      H1 = Math.floor(m / 60);
    return `${((H1 + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${H1 < 12 ? 'am' : 'pm'}`;
  };
  const size = () => {
    vw = innerWidth;
    vh = canvas.clientHeight || innerHeight;
    look.size(vw, vh, Math.min(devicePixelRatio || 1, tall ? 2 : 1.75));
    lay();
  };
  const jump = () => {
    [w.az, w.el] = path(w.h);
  };
  const hintDone = () => {
    root.classList.add('knows');
  };

  /* hands */
  const pick = (e) => {
      const x = (e.clientX / vw - 0.5) * rect.w + rect.x,
        y = (0.5 - e.clientY / vh) * rect.h + rect.y - sill;
      if (Math.abs(x) > pl.half || y < 0 || y > pl.H) return null;
      const i =
          Math.min(car.h - 1, Math.floor((pl.H - y) * car.k)) * car.w +
          Math.min(car.w - 1, Math.floor((x + pl.half) * car.k)),
        p = car.panes[car.ids[i]];
      return p && !p.gone ? p : null;
    },
    screen = (x, y, z) => {
      const v = V(x, y, z).project(cam);
      return [((v.x + 1) / 2) * vw, ((1 - v.y) / 2) * vh];
    };
  const tap = (e) => {
    {
      const p = pick(e);
      if (p?.g === 'studio') {
        if (w.near && w.near !== 'studio') return go(null);
        boom();
        if (still) {
          for (let i = 0; i < 90; i++) bombRun(0.05);
          draw();
        }
        return;
      }
      if (w.near) {
        if (!p || p.g !== 'slab') go(null);
        return;
      }
    }
    const c = screen(puss.x, 0.22, puss.z);
    if (Math.hypot(e.clientX - c[0], e.clientY - c[1]) < 34) {
      puss.purr = 5;
      bells.purr(1);
      setTimeout(() => bells.purr(0), 4500);
      if (Math.random() < 0.5) {
        puss.to = [-puss.x * 0.8, clamp(puss.z + 1.2, 3, 6)];
        puss.fast = true;
      }
      say('The cat noticed you.');
      return;
    }
    for (const [i, f] of H.flames.entries()) {
      const s = screen(f[0], f[1], f[2]);
      if (Math.hypot(e.clientX - s[0], e.clientY - s[1]) < 22) {
        H.own ||= [];
        H.own[i] = H.lit[i] < 0.5;
        bells.ping(0.2, 0.2, 0.3);
        return;
      }
    }
    const p = pick(e);
    if (p) use(p);
  };
  const use = (p) => {
    if (p.g === 'studio') {
      boom();
      if (still) {
        for (let i = 0; i < 90; i++) bombRun(0.05);
        draw();
      }
      return;
    }
    if (p.g === 'slab') {
      const s = pl.slabs.find((q) => p.x > q.x && p.x < q.x + q.w && p.y > q.y && p.y < q.y + q.h);
      if (s) go(s.k);
      return;
    }
    if (p.g === 'orb') {
      w.gone = p.x < 0 ? 12 : 23.9;
      bells.ping(p.x < 0 ? 0.8 : 0.2, 0.5);
      hintDone();
      return;
    }
    if (w.tool === 'out') lift(p);
    else {
      if (outs.includes(p)) lift(p);
      swap(p, w.tool);
    }
    if (still) {
      for (let i = 0; i < 30; i++) tick(0.05);
      draw();
    }
  };
  let grab = null;
  canvas.addEventListener('pointerdown', (e) => {
    grab = { x: e.clientX, y: e.clientY, far: 0, az: w.az, el: w.el };
    if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
  });
  const near = (az, el) => {
    let b = [1e9, w.h];
    for (let h = 5.4; h < 20.1; h += 0.05) {
      const [a, l] = path(h),
        d = Math.abs(a - az) + Math.abs(l - el) * 0.15;
      if (d < b[0]) b = [d, h];
    }
    return b[1];
  };
  addEventListener(
    'pointermove',
    (e) => {
      w.tx = (e.clientX / vw) * 2 - 1;
      w.ty = (e.clientY / vh) * 2 - 1;
      if (grab) {
        const dx = e.clientX - grab.x,
          dy = e.clientY - grab.y;
        grab.far = Math.max(grab.far, Math.hypot(dx, dy));
        if (grab.far > 7 && !w.near) {
          w.held = true;
          canvas.classList.add('held');
          w.az = clamp(grab.az - (dx / vw) * (tall ? 90 : 120), -62, 62);
          w.el = clamp(grab.el - (dy / vh) * 80, 14, 68);
          if (w.night < 0.5 || Math.abs(dx) > 60) w.h = near(w.az, w.el);
          hintDone();
          if (still) draw();
        }
      } else if (e.target === canvas && e.pointerType === 'mouse') {
        const p = w.near ? null : pick(e),
          id = p ? p.id : -1;
        if (id !== WU.uHot.value) {
          WU.uHot.value = id;
          canvas.style.cursor = p ? 'pointer' : 'grab';
        }
      }
    },
    { passive: true },
  );
  for (const k of ['pointerup', 'pointercancel'])
    addEventListener(k, (e) => {
      if (!grab) return;
      const t = grab.far < 8 && k === 'pointerup' && e.target === canvas;
      grab = null;
      w.held = false;
      canvas.classList.remove('held');
      if (t) tap(e);
    });
  canvas.addEventListener('pointerleave', () => {
    WU.uHot.value = -1;
  });
  // the same by keyboard: arrows go from pane to pane, Enter does what a tap does
  canvas.removeAttribute('aria-hidden');
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'application');
  canvas.setAttribute(
    'aria-label',
    'The window. The arrow keys go from pane to pane, and Enter does what a tap does.',
  );
  let on = null;
  const stand = (p) => {
    on = p;
    WU.uHot.value = p ? p.id : -1;
    if (p)
      say(
        p.g === 'studio'
          ? 'The studio’s bomb'
          : p.g === 'orb'
            ? p.x < 0
              ? 'The sun'
              : 'The moon'
            : `${p.c} glass${outs.includes(p) ? ', lifted out' : ''}`,
      );
    if (still) draw();
  };
  canvas.addEventListener('focus', () => {
    if (canvas.matches(':focus-visible'))
      stand(on && !on.gone ? on : car.panes.find((p) => p && !p.gone && p.g === 'letter'));
  });
  canvas.addEventListener('blur', () => {
    WU.uHot.value = -1;
  });
  canvas.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (d && !w.near) {
      e.preventDefault();
      if (!on || on.gone) return stand(car.panes.find((p) => p && !p.gone && p.g === 'letter'));
      let best = null,
        m = 1e9;
      for (const p of car.panes) {
        if (!p || p.gone || p === on || p.g === 'edge' || p.g === 'slab' || p.area < 0.004) continue;
        const x = p.x - on.x,
          y = p.y - on.y,
          a = x * d[0] + y * d[1],
          b = Math.abs(x * d[1]) + Math.abs(y * d[0]);
        if (a < 0.03 || b > a * 1.6) continue;
        const q = a + b * 1.7;
        if (q < m) {
          m = q;
          best = p;
        }
      }
      if (best) stand(best);
    } else if ((e.key === 'Enter' || e.key === ' ') && on && !on.gone && !w.near) {
      e.preventDefault();
      use(on);
      if (on && !on.gone && on.g !== 'studio') stand(on);
    }
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && w.near) {
      const k = w.near;
      go(null);
      $(`[data-k=${k}] h2 button`).focus({ preventScroll: true });
    }
  });
  cards.forEach((c) => {
    c.h.firstElementChild.onclick = () => go(w.near === c.k ? null : c.k);
  });
  document.addEventListener('focusin', (e) => {
    const s = e.target.closest?.('.slab .text');
    if (s) go(s.parentElement.dataset.k);
  });
  $('[data-back]').onclick = () => go(null);
  $('[data-fuse]').hidden = false;
  $('[data-fuse]').onclick = () => {
    boom();
    if (still) {
      for (let i = 0; i < 90; i++) bombRun(0.05);
      draw();
    }
  };
  const pickTool = (t) => {
    w.tool = t;
    $$('[data-glass]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.glass === t));
    say(t === 'out' ? 'Tap a pane to lift it out.' : `Tap a pane to change it to ${t} glass.`);
  };
  $$('[data-glass]').forEach((b) => {
    b.onclick = () => pickTool(b.dataset.glass);
  });
  $$('[data-sky]').forEach((b) => {
    b.onclick = () => {
      weather(b.dataset.sky, still);
      if (still) draw();
      else if (b.dataset.sky === 'storm') nextFlash = 0.6;
    };
  });
  $('[data-mend]').onclick = () => {
    mendAll();
    if (still) {
      for (let i = 0; i < 80; i++) tick(0.05);
      draw();
    }
  };
  $('[data-sound]').onclick = (e) => {
    const on = bells.toggle();
    e.currentTarget.textContent = on ? 'Sound off' : 'Sound on';
    e.currentTarget.setAttribute('aria-pressed', on);
    if (on) {
      [0, 1, 2, 3].forEach((i) => bells.ping(0.25 + i * 0.16, 0.3, 0.7, i * 0.14));
      weather(w.want);
    }
  };
  const hr = $('#hour');
  hr.oninput = () => {
    w.sliding = true;
    w.h = +hr.value % 24;
    hr.setAttribute('aria-valuetext', clock(w.h));
    clearTimeout(hr.t);
    hr.t = setTimeout(() => {
      w.sliding = false;
    }, 600);
    if (still) {
      jump();
      draw();
    }
  };
  addEventListener('resize', () => {
    if (!innerWidth || !innerHeight) return;
    size();
    draw();
  });
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));

  weigh();
  jump();
  if (PIN || still) root.classList.add('now');
  root.classList.add('lit');
  bar.hidden = false;
  size();
  set();
  weather('clear', true);
  w.car = car;
  w.pl = pl;
  w.lift = lift;
  w.swap = swap;
  w.boom = boom;
  w.go = go;
  w.weather = weather;
  w.outs = outs;
  w.light = light;
  w.B = B;
  w.puss = puss;
  w.run = (n) => {
    for (let i = 0; i < n; i++) advance(0.05);
    draw();
  };
  /* places for the camera tools: [hour, weather, slab, panes to take out, something that happens] */
  const some = (n) => {
    const r = rng(9),
      a = car.panes.filter((p) => p && !p.gone && p.g === 'sky' && p.area > 0.05),
      o = [];
    while (o.length < n && a.length) o.push(a.splice(Math.floor(r() * a.length), 1)[0]);
    return o;
  };
  const STOPS = [
    () => {
      w.h = 9.7;
    },
    () => {
      w.h = 17.6;
      some(tall ? 5 : 9).forEach((p) => {
        lift(p, true);
      });
    },
    () => {
      w.h = 11;
      go('work');
    },
    () => {
      w.h = 13.4;
      go('studio');
      boom();
      w.pre = 21;
    },
    () => {
      w.h = 20.9;
      weather('storm', true);
      w.flashAt = 1;
    },
    () => {
      w.h = 12;
      car.cat = 1;
      car.face = 1;
      redraw(pl.scene).forEach(ink);
      weigh();
      go('studio');
    },
    () => {
      w.h = 22.5;
    },
    () => {
      w.h = 9;
      weather('snow', true);
    },
    () => {
      w.h = 15;
      go('posts');
    },
    () => {
      w.h = 10;
      weather('rain', true);
      some(3).forEach((p) => lift(p, true));
      PUD.set(some(3)[0].x, 2.4, 0, 0.7);
    },
  ];
  w.to = (u) => {
    w.flow = false;
    w.near = null;
    w.from = null;
    root.classList.remove('near');
    weather('clear', true);
    w.pack = 0;
    w.flash = 0;
    H.own = null;
    w.pre = w.flashAt = 0;
    STOPS[Math.floor(u) % STOPS.length]();
    w.fly = w.near ? w.fly : 1;
    jump();
  };
  window.world = w;
  if (PIN) {
    window.photograph = (u, n = 30) => {
      w.to(u);
      n = w.pre || Math.max(n, 40);
      for (let i = 0; i < n; i++) advance(0.05);
      if (w.flashAt) w.flash = 0.9;
      H.lit.forEach((v, i) => {
        H.lit[i] = w.lamp > 0.32 + ((i * 37) % 11) * 0.035 ? 1 : 0;
      });
      draw();
      draw();
      return [look.tris, look.calls];
    };
    const r = photograph(+Q.get('u') || 0, +(Q.get('warm') || 30));
    console.log('parts', r.join());
    document.title += ' ready';
    return;
  }
  if (still) {
    for (let i = 0; i < 6; i++) advance(0.05);
    draw();
    draw();
    if (Q.has('still')) document.title += ' ready';
    return;
  }
  draw();
  let last = performance.now(),
    slow = 0;
  const loop = (t) => {
    requestAnimationFrame(loop);
    const raw = Math.max(0, t - last) / 1000;
    last = t;
    if (document.hidden) return;
    let dt = clamp(raw, 0.001, 0.12);
    while (dt > 0) {
      const d = Math.min(dt, 0.034);
      advance(d);
      dt -= d;
    }
    draw();
    if (raw < 1.5) {
      slow = raw > 1 / 34 ? slow + raw : Math.max(0, slow - raw * 0.5);
      if (slow > 1.4 && look.scale > 0.42) {
        look.scale = Math.max(0.42, look.scale * 0.8);
        if (look.scale < 0.7) look.samples = 2;
        slow = -1;
        size();
      }
    }
  };
  requestAnimationFrame(loop);
}
const fail = (e) => {
  console.info(
    'The window could not be lit, so the page is showing its plain panes.',
    String(e?.stack || e).slice(0, 1500),
  );
  if (PIN) document.title += ' ready';
  root.classList.remove('lit', 'near', 'now');
  $('.bench').hidden = true;
  $('[data-fuse]').hidden = true;
  $('.light').setAttribute('aria-hidden', 'true');
  $('.light').removeAttribute('tabindex');
  $$('.slab,.slab h2,.slab .text').forEach((t) => t.removeAttribute('style'));
};
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  begin().catch(fail);
};
go();
