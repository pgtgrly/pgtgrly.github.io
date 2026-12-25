// Driving. Real distances in metres; the road in land.js, the trucks in rig.js, what is painted on them in boards.js.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth as ease, rng, TAU } from './kit/shape.js';
import { Look } from './kit/look.js';
import { V } from './kit/geo.js';
import { motes, Sparks } from './kit/nature.js';
import { Limbs, person, beast } from './kit/life.js';
import { font, body, loaded } from './faces.js';
import * as A from './paint.js';
import './boards.js';
import { truck, bomber, oncoming, enamel, solidM, wind, bump, lampM, amberM, headM, bulbs } from './rig.js';
import { ground, crops, props, roadX, roadY, rise, phase, share, hour, LEG, LOOP } from './land.js';
import { cab, bloom } from './cab.js';
import { horn } from './horn.js';
import words from './words.js';

const root = document.documentElement,
  canvas = document.querySelector('.road'),
  Q = new URLSearchParams(location.search),
  PIN = Q.has('u'),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || Q.has('still'),
  $ = (s) => document.querySelector(s),
  KINDS = ['name', 'work', 'posts', 'studio', 'links'],
  HOME = [0.42, 1.45, 2.5, 4.5, 5.5],
  CALL = {
    name: words.name,
    work: 'The day job',
    posts: 'Writing',
    studio: words.studio.name,
    links: 'Elsewhere',
  },
  deg = Math.PI / 180;

async function begin() {
  if (!document.createElement('canvas').getContext('webgl2')) throw 'no WebGL 2';
  await loaded;
  const look = new Look(canvas, { still }),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(48, 1.6, 0.2, 2600),
    gl = look.r,
    card = gl.getContext().getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getContext().getParameter(card ? card.UNMASKED_RENDERER_WEBGL : 7937),
    );
  scene.add(cam);
  const w = {
      t: 0,
      S: 0,
      x: 0,
      vx: 0,
      v: 15,
      tx: 0,
      wheel: 0,
      i: 0,
      mode: 'follow',
      dust: 0,
      look,
      scene,
      cam,
      time: { value: 0 },
      wind: { value: 0 },
      honks: 0,
      odd: null,
      input: 0,
      held: null,
      roll: 0,
      out: 0,
      say: '',
    },
    U = {
      uS: { value: 0 },
      uWet: { value: 0 },
      uFast: { value: 1 },
      uT: w.time,
      uAway: { value: innerWidth < 800 ? 90 : 130 },
    },
    r = rng(9);
  let vw = 0,
    vh = 0,
    tall = false,
    dashH = 0.17,
    hub = [0, -1, 0.3];
  const measure = () => {
    vw = canvas.clientWidth || innerWidth;
    vh = canvas.clientHeight || innerHeight;
    tall = vw / vh < 0.85;
    dashH = clamp(($('.dash').offsetHeight || 130) / vh, 0.1, 0.4);
    const q = $('[data-horn]').getBoundingClientRect();
    hub = [
      ((q.left + q.width / 2) / vw) * 2 - 1,
      1 - ((q.top + q.height / 2) / vh) * 2,
      ((tall ? 118 : 150) / vh) * 2,
    ];
  };
  // the painted boards on the page stay up until there is a road to look at
  const open = () => {
    root.classList.add('driving');
    $('.dash').hidden = false;
    if (PIN || still) root.classList.add('now');
    scrollTo(0, 0);
    measure();
  };
  tall = innerWidth / innerHeight < 0.85;
  const low = tall || (soft && !PIN && !still),
    FOV = tall ? 62 : 48,
    WD = tall ? 2.5 : 3.1,
    HT = tall ? 3.3 : 1.95,
    PX = Math.min(2048, Math.round(WD * (tall ? 560 : 640)));
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, tall ? 2 : 1.6);
    look.size(vw, vh, dpr);
    cam.aspect = vw / vh;
    cam.fov = FOV;
    cam.updateProjectionMatrix();
  };
  if (soft && !PIN && !still) look.scale = 0.5;
  /* light and sky, with hills on the horizon and a rainbow when the rain has just gone */
  const sky = look.sky({
    head: 'uniform vec4 uRidge;uniform float uBow;float rg(float a,float k){return sn(vec2(a*3.+k,k))*.6+sn(vec2(a*8.+k*3.,k))*.28+sn(vec2(a*23.,k*7.))*.12;}',
    extra:
      'float az=atan(d.x,-d.z);for(int i=0;i<3;i++){float fi=float(i),h=uRidge.x*(1.25-fi*.36)*(.35+rg(az+fi*2.,fi+2.)*1.15);float m=smoothstep(h+.0015,h-.0015,y);vec3 rc=mix(uRidge.yzw,uHor,.62-fi*.26)*(.95+(sn(vec2((az+fi*2.)*11.+y*34.,fi+4.+y*9.))-.5)*.34+(sn(vec2((az-fi)*27.-y*60.,y*30.))-.5)*.14);c=mix(c,rc,m*step(-.05,y));}float bw=acos(clamp(dot(d,normalize(vec3(-uSun.x*.55,-.22,uSun.z*-1.))),-1.,1.))/.7330;float bq=(bw-.95)/.055;if(bq>0.&&bq<1.)c+=uBow*sin(bq*3.1416)*clamp(vec3(1.5-abs(bq*4.-3.6),1.4-abs(bq*4.-2.1),1.5-abs(bq*4.-.7)),0.,1.)*.55*smoothstep(0.,.06,y);',
    uniforms: { uRidge: { value: new T.Vector4() }, uBow: { value: 0 } },
  });
  scene.add(sky);
  const K = look.skyU;
  const sun = new T.DirectionalLight('#fff', 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048);
  sun.shadow.radius = 2;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 90 });
  scene.add(sun, sun.target);
  w.sun = sun;
  w.dir = K.uSun.value;
  const beamL = new T.SpotLight('#ffe6b8', 0, 90, 0.62, 0.7, 1.1);
  scene.add(beamL, beamL.target);
  const lampIn = new T.PointLight('#ffb870', 0, 6, 2);
  cam.add(lampIn);
  let L = hour(0.42),
    envAt = null;
  const light = () => {
      const p = phase(w.S + 30);
      L = hour(p, L);
      K.uSun.value.set(...L.d).normalize();
      K.uZen.value.set(...L.zen);
      K.uHor.value.set(...L.hor);
      K.uLow.value.set(...L.low);
      K.uGlow.value.set(...L.glow);
      K.uDisc.value.set(...L.sun).multiplyScalar(L.pow * 3);
      K.uCloud.value.set(L.cloud, 1, 0.006, 1);
      K.uCloudC.value.set(...L.cC);
      K.uCloudD.value.set(...L.cD);
      K.uStars.value = L.stars;
      K.uMoon.value.setScalar(L.moon * 0.8);
      K.uMoonD.value.set(0.42, 0.42, -0.8);
      K.uTime.value = w.t;
      K.uRidge.value.set(...L.ridge);
      K.uBow.value = share(3, p) * smoothBow(p);
      const key = Math.round(p * 8);
      if (key !== envAt) {
        envAt = key;
        scene.environment = look.envFor(key);
      }
      scene.environmentIntensity = L.env;
      sun.color.setRGB(...L.sun);
      sun.intensity = L.pow;
      beamL.intensity = L.head * 5.5;
      lampM.emissiveIntensity = 0.3 + L.head * 0.8 + w.brake * 2;
      headM.emissiveIntensity = 0.2 + L.head * 2.4;
      bulbs.forEach((b, i) => {
        b.emissiveIntensity =
          (0.25 + L.head * 1.1) * (Math.floor(w.t * 3) % 4 === i || L.head < 0.5 ? 1.7 : 0.55);
      });
      if (w.lampGlow) w.lampGlow.emissiveIntensity = L.head * 3;
      U.uWet.value = L.wet;
      const f = look.lens;
      f.fog = L.fog;
      f.exposure = L.expo;
      f.warm = L.warm;
      f.fogBase = cam.position.y - 3;
      f.fogFall = 0.02;
      f.fogSky = 140;
      f.fogSun = 0.3;
      look.U.uSunD.value.copy(K.uSun.value);
      look.U.uSunC.value.set(...L.sun).multiplyScalar(0.7);
      f.rays = share(4, p) * 0.28;
    },
    smoothBow = (p) => ease(3.0, 3.35, p) * (1 - ease(3.6, 4, p));
  Object.assign(look.lens, {
    focus: 5,
    blur: 0.035,
    vignette: 0.55,
    grain: 0.018,
    sat: 1.12,
    glow: 1,
    ao: [0.7, 1.1, 40],
  });
  w.brake = 0;
  // the windscreen: rain on it, wipers over it, and the world streaming past the edges when you go fast
  {
    const m = look.mFinal,
      [a, b] = m.fragmentShader.split('void main(){');
    Object.assign(
      m.uniforms,
      (w.glass = {
        uRain: { value: 0 },
        uWipe: { value: 0 },
        uFlow: { value: 0 },
        uVan: { value: new T.Vector2(0.5, 0.5) },
        uLead: { value: new T.Vector4(0, 2, 4, 14) },
        uTan: { value: new T.Vector2(1, 0.5) },
        uSlow: { value: 0 },
        uYaw: { value: new T.Vector2(1, 0) },
      }),
    );
    m.fragmentShader =
      a +
      `uniform float uRain,uWipe,uFlow;uniform vec2 uVan,uTan;uniform vec4 uLead;uniform float uSlow;uniform vec2 uYaw;float moves(vec2 u,out float d){d=dist(u);float x0=(u.x*2.-1.)*d*uTan.x,x=x0*uYaw.x-d*uYaw.y,f=d*uYaw.x+x0*uYaw.y,y=(u.y*2.-1.)*d*uTan.y;return d<1.6?0.:abs(x-uLead.x)<uLead.y&&f>uLead.z&&f<uLead.w&&y>-2.1?uSlow:1.;}float seg(vec2 p,float a){vec2 d=vec2(sin(a),cos(a));float k=clamp(dot(p,d),.12,.80);return length(p-d*k);}
float wetness(vec2 p,out float bl){float w=1.;bl=0.;for(int i=0;i<2;i++){vec2 q=p-vec2(i==0?-.52*min(uAspect,1.6)*.62:.10*min(uAspect,1.6),-.46);float r=length(q),a=atan(q.x,q.y),ph=fract(uWipe),sw=-1.15+2.3*(.5-.5*cos(ph*6.2832));if(r>.1&&r<.82&&abs(a)<1.17){float x=acos(clamp(1.-(a+1.15)/1.15,-1.,1.))/6.2832,s1=fract(ph-x),s2=fract(ph-(1.-x));w=min(w,smoothstep(.0,.75,min(s1,s2)));}bl=max(bl,smoothstep(.006,.003,seg(q,sw))*step(r,.82));}return w;}
vec2 drops(vec2 u,float wet,out float hi){vec2 o=vec2(0.);hi=0.;vec2 p=u*vec2(uAspect,1.);for(int k=0;k<3;k++){float N=k==0?11.:k==1?22.:44.;vec2 q=p*N+float(k)*7.3;vec2 c=floor(q);vec3 r=h23(c);float life=fract(uTime*(.10+.12*r.z)+r.x*7.),R=(k==2?.30:.36)*(.4+.6*r.y)*smoothstep(0.,.12,life)*(1.-smoothstep(.75,1.,life))*mix(.25,1.,wet)*uRain*step(.35,r.z+uRain*.35);vec2 f=fract(q)-.5-(r.xy-.5)*.3;f.y*=.86;float d=length(f);if(d<R){vec2 n=f/R;o=-n*(.35+.65*dot(n,n))*(k==0?.10:k==1?.06:.03)/vec2(uAspect,1.);hi=pow(max(0.,dot(normalize(vec3(n,.7)),normalize(vec3(-.5,.75,.6)))),14.)*.55;}}return o;}
void main(){vec2 U=vUv;float bl=0.,hi=0.;if(uRain>.01&&dist(vUv)>1.5){float wt=wetness((vUv-.5)*vec2(uAspect,1.),bl);U=clamp(vUv+drops(vUv,wt,hi),.002,.998);if(dist(U)<1.5)U=vUv;bl*=min(1.,uRain*2.);}` +
      b
        .replaceAll('vUv', 'U')
        .replace(
          'vec3 c=mix(s,b.rgb,b.a)',
          'if(uFlow>.02){float d,e2,mv=moves(U,d);if(mv>.05&&d<160.){vec2 to=U-uVan;float n=1.,jt=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))))-.5,m=min(uFlow*mv/d,.16);for(int i=-5;i<6;i++){vec2 uu=clamp(uVan+to*(1.+(float(i)+jt)/5.*m),.001,.999);if(abs(moves(uu,e2)-mv)<.1){s+=texture2D(tC,uu).rgb;n+=1.;}}s/=n;b.a*=.0;}}vec3 c=mix(s,b.rgb,b.a)',
        )
        .replace('c=aces(c*1.35);', 'c=c*(1.-bl*.94)+hi*uHighC();c=aces(c*1.35);')
        .replaceAll('uHighC()', 'vec3(.7,.78,.85)');
    m.needsUpdate = true;
  }

  /* the world */
  const signs = (i) => {
    const b = A.board(58, 84, 256, '#f6f3ea', 1),
      c = A.ctx();
    c.clearRect(0, 0, 58, 84);
    const q = ['Tea', 'Blog', 'Studio', 'Tea', 'Games', 'Talks', 'Home'][i];
    c.fillStyle = '#16181d';
    c.textAlign = 'center';
    c.font = font(15, 700, body);
    c.fillText(q, 29, 38);
    c.font = font(22, 700, body);
    c.fillText(String((i % 5) + 1), 29, 64);
    const t = new T.CanvasTexture(b.paint);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return new T.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6 });
  };
  signs.shops = () =>
    ['TEA', 'HOT TEA', 'TEA'].map((q, i) => {
      const b = A.board(230, 52, 1024, [A.RED, A.COB, A.GRN][i], 20 + i);
      A.surround('petals', 0, 0, 230, 52, 6, A.NAVY, A.YEL, A.RED);
      A.garden(8, 8, 214, 36, [[64, 0, 102, 52]], { size: 15, n: 12 });
      A.sign(q, 66, 8, 98, 35, { thick: 1.1 });
      return enamel(b, { emissive: '#ffffff', emissiveMap: null, emissiveIntensity: 0 });
    });
  const land = ground(U),
    crop = crops(U, low ? 2600 : 5600);
  scene.add(land, crop);
  const side = props(scene, U, w, low, signs),
    inside = cab(cam),
    dustM = motes(w, {
      n: 260,
      box: [26, 7, 46],
      size: [0.02, 0.09],
      fall: [0.4, 0.1, 0.6],
      color: [0.9, 0.7, 0.45],
      alpha: 0.16,
      glow: false,
      near: 1.4,
      soft: 0.9,
    }),
    rain = motes(w, {
      n: low ? 700 : 1500,
      box: [26, 14, 26],
      size: [0.004, 0.007],
      fall: [0, -13, 9],
      color: [0.75, 0.82, 0.88],
      alpha: 0.34,
      glow: false,
      streak: 0.32,
      near: 0.9,
    });
  scene.add(dustM, rain);
  const sparks = new Sparks(w, 700, { gravity: -6, drag: 1.4 }),
    puffs = new Sparks(w, 260, { glow: false, gravity: 0.9, drag: 1.1, soft: 0.95 }),
    heads = new T.InstancedMesh(bloom(true), solidM, 340),
    pool = [];
  heads.count = 0;
  heads.frustumCulled = false;
  heads.castShadow = true;
  for (let i = 0; i < 340; i++)
    heads.setColorAt(i, new T.Color(['#ff7a08', '#ffb20a', '#ff960c', '#ffc61c', '#f6500a'][i % 5]));
  scene.add(sparks.mesh, puffs.mesh, heads);
  const folk = new Limbs(w, low ? 260 : 520);
  scene.add(folk.mesh);
  const put = (o, s, l, yaw = 0, lift = 0) => {
    const e = 1.5;
    o.position.set(roadX(s) + l, roadY(s) + lift, -s);
    const hd = Math.atan2(-(roadX(s + e) - roadX(s - e)), 2 * e),
      pt = Math.atan2(roadY(s + e) - roadY(s - e), 2 * e);
    o.rotation.set(pt, hd + yaw, 0, 'YXZ');
  };
  /* the five trucks, painted when they are first wanted */
  const made = {},
    trucks = (i) => {
      if (made[i]) return made[i];
      const k = KINDS[i],
        g = k === 'studio' ? bomber(WD, HT * (tall ? 1.02 : 1.12), PX) : truck(k, WD, HT, PX, i % 3);
      if (k === 'posts') {
        const lid = A.board(WD * 100, HT * 100, PX, '#5a1a86', 5);
        void lid;
      }
      g.visible = false;
      g.userData.body = g;
      scene.add(g);
      return (made[i] = g);
    };
  const gap = (i) => {
    return tall ? 4.95 : i === 0 ? 4.25 : i === 3 ? 4.75 : 3.36;
  };
  const eye = (i) => (tall ? 2.95 : i === 0 ? 2.5 : i === 3 ? 2.78 : 2.5);
  let cur = trucks(0),
    Ls = 0;
  const other = [];
  const come = (v) =>
    (other[v] ||= (() => {
      const g = oncoming(v, 2.6, 2.4);
      scene.add(g);
      return g;
    })());
  const jam = [0, 1, 2, 3].map((v) => ({ v, s: 200 + v * 150 }));
  const start = (i) => {
    w.odd = null;
    w.over = w.up = 0;
    w.i = i;
    for (const k in made) made[k].visible = +k === i;
    cur = trucks(i);
    cur.visible = true;
    w.S = HOME[i] * LEG;
    Ls = w.S + gap(i);
    w.x = w.tx = 0;
    w.mode = 'follow';
    side.reset();
    jam.forEach((o, n) => {
      o.s = w.S + 60 + n * 120;
    });
    told();
  };
  const told = () => {
    document.querySelectorAll('[data-go]').forEach((b) => {
      b.getAttribute('data-go') === KINDS[w.i]
        ? b.setAttribute('aria-current', 'true')
        : b.removeAttribute('aria-current');
    });
  };
  /* going somewhere: pull out, go past, and in the dust there is another truck in front */
  const go = (i) => {
      if ((i === w.i && w.mode === 'follow') || w.mode === 'pass') {
        w.next = i;
        return;
      }
      w.next = i;
      if (still) {
        start(i);
        draw(1);
        return;
      }
      if (w.i === i) return;
      w.mode = 'pass';
      w.pt = 0;
      setTimeout(() => trucks(i), 30);
    },
    pass = () => go((w.i + 1) % 5);
  function advance(dt) {
    w.t += dt;
    w.time.value = w.t;
    w.wind.value = w.t;
    wind.value = w.t;
    const lead = 15,
      near = Ls - w.S,
      G = gap(w.i);
    // hands on the wheel
    const lim = 4.9;
    if (w.held != null) w.tx = clamp(w.held, -1.1, lim);
    else if (w.input) w.tx = clamp(w.tx + w.input * dt * 4.6, -1.1, lim);
    else if (w.mode === 'follow')
      w.tx = w.x > 2.5 && near < G + 6 && near > -11 ? 4.2 : mix(w.tx, 0, 1 - Math.exp(-dt * 1.6));
    if (w.mode === 'pass') {
      w.pt += dt;
      w.tx = 4.25;
    }
    if (w.mode === 'in') w.tx = 0;
    const want = (w.tx - w.x) * 3.2,
      a = clamp((want - w.vx) * 5, -9, 9);
    w.vx += a * dt;
    w.x += w.vx * dt;
    w.wheel += (clamp(w.vx * 0.34 + a * 0.05, -1.6, 1.6) - w.wheel) * Math.min(1, dt * 7);
    const clear = w.x > 2.55,
      ahead = near > -8;
    let tv;
    const er = near - G,
      close = Math.sign(er) * Math.min(Math.abs(er) * 1.15, Math.sqrt(13 * Math.abs(er)), 17);
    if (w.mode !== 'pass' && !(clear && near < G + 5)) tv = lead + close;
    else tv = w.x > 1.9 ? lead + 7.5 : lead + Math.min(close, 0);
    w.v += clamp((tv - w.v) * 5, -22, 15) * dt;
    w.brake += ((w.mode === 'follow' && w.v < lead - 1 ? 1 : 0) - w.brake) * Math.min(1, dt * 6);
    w.S += w.v * dt;
    Ls += lead * dt;
    if (w.x < 2.4 && ahead && near > -2 && Ls - w.S < G * 0.84) {
      w.S = Ls - G * 0.84;
      w.v = Math.min(w.v, lead);
    }
    // the last of it slides by: dust, and then the next one
    const gone = Ls - w.S < -5.6;
    if (gone && w.dustAt == null) {
      w.dustAt = w.t;
      if (w.mode !== 'pass') w.next = (w.i + 1) % 5;
    }
    if (w.dustAt != null) {
      const k = w.t - w.dustAt;
      w.dust = k < 0.42 ? ease(0, 0.42, k) : 1 - ease(0.55, 1.7, k);
      if (k > 0.42 && !w.moved) {
        w.moved = true;
        const x = w.x;
        start(w.next);
        w.x = x;
        w.S -= 0;
        Ls = w.S + G + 34;
        w.v = 24;
        w.mode = 'in';
      }
      if (k > 1.75) {
        w.dustAt = null;
        w.moved = false;
        w.dust = 0;
      }
    }
    if (w.mode === 'in' && w.x < 0.5) w.mode = 'follow';
    if (w.S > LOOP) {
      w.S -= LOOP;
      Ls -= LOOP;
      jam.forEach((o) => {
        o.s -= LOOP;
      });
      side.reset();
    }
    for (const o of jam) {
      o.s -= 17 * dt;
      if (o.s < w.S - 30) o.s = w.S + 380 + r() * 260;
    }
    w.bounce =
      (Math.sin(w.t * 9.1) * 0.4 + Math.sin(w.t * 13.7 + 1) * 0.35 + Math.sin(w.t * 5.3) * 0.5) *
      0.007 *
      clamp(w.v / 15);
    bump.value = w.bounce * 20 + (w.jolt || 0);
    w.jolt = (w.jolt || 0) * Math.exp(-dt * 5);
    if (w.hoot > 0) w.hoot -= dt;
    odd(dt);
    for (const f of pool) {
      f.t -= dt;
      f.v.y -= 5.2 * dt;
      f.v.x *= 1 - 0.5 * dt;
      f.p.addScaledVector(f.v, dt);
      f.a += f.w * dt;
      const y = roadY(-f.p.z) + 0.07;
      if (f.p.z > cam.position.z - 1.7) f.t = 0;
      if (f.p.y < y) {
        f.p.y = y;
        f.v.set(0, 0, -0.6);
        f.w = 0;
      }
    }
    if (L.wet > 0.5 || r() < dt * 14)
      if (!still && r() < 0.5)
        for (const s of [-1, 1])
          puffs.add(
            cur.position.x + s * 1.1,
            cur.position.y + 0.2,
            cur.position.z - 1.3,
            (r() - 0.5) * 1.4 + s * 0.5,
            0.5 + r() * 0.7,
            -lead * 0.55 + r() * 2,
            0.7 + r() * 0.6,
            0.35 + r() * 0.5,
            ...(L.wet > 0.5 ? [0.5, 0.55, 0.58] : L.fog.slice(0, 3)).map((v) => v * 0.9),
          );
  }
  /* strange consequences */
  const T0 = new T.Matrix4();
  void T0;
  function odd(dt) {
    const o = w.odd;
    if (!o) return;
    o.t += dt;
    if (o.t > o.len) {
      w.odd = null;
    }
  }
  const honk = () => {
    w.honks++;
    w.hoot = 0.8;
    w.jolt = 1.4;
    horn.play(w.honks);
    const k = KINDS[w.i],
      p = cur.position;
    if (w.mode !== 'follow') return;
    if (k === 'studio' && !w.odd) {
      w.odd = { k: ((w.bangs = (w.bangs || 0) + 1), w.bangs % 3), t: 0, len: 7 };
      w.cater = !w.cater;
      w.ct = w.t + 0.35;
      say(
        [
          'The truck floats away on a string, thinks about it, and comes back.',
          'The world turns over once.',
          'It goes off. It was full of marigolds.',
        ][w.odd.k] + (w.cater ? ' The bang turned CAT into CATER.' : ' The bang turned CATER back into CAT.'),
      );
      if (w.odd.k === 2) {
        const c = V(p.x, p.y + 3.4, p.z - 0.5);
        pool.length = 0;
        for (let i = 0; i < 340; i++) {
          const a = r() * TAU,
            b = r() * 1.7 - 0.7,
            q = Math.sqrt(Math.max(0.05, 1 - b * b)),
            v = 1.5 + r() * 6.5;
          pool.push({
            p: V(c.x + Math.cos(a) * q * 0.6, c.y + b * 0.6, c.z + Math.sin(a) * q * 0.6),
            v: V(Math.cos(a) * q * v, b * v + 2.6, Math.sin(a) * q * v * 0.8 - 14.6),
            a: r() * 6,
            w: r() * 9 - 4.5,
            s: 0.05 + r() * 0.055,
            t: 5 + r() * 2.5,
          });
        }
      }
    }
    if (k === 'name') w.wave = w.t;
    if (k === 'posts') w.blink = w.t;
  };
  const say = (s) => {
    $('[data-say]').textContent = s;
  };
  const lidB = {};
  const lids = () =>
    (lidB.m ||= (() => {
      const g = trucks(2),
        f = g.userData.field,
        W = WD * 100,
        y1 = 17,
        h1 = f[1] - y1 - 3,
        b = A.board(W - 40, h1, Math.round(PX * 0.8), '#6d2499', 3),
        c = A.ctx(),
        art = HT * 100 * 0.27,
        s = tall ? art * 0.5 : art * 0.62,
        cy = h1 * 0.55;
      A.rays((W - 40) / 2, h1, W, 20, '#5a1a86', '#6d2499');
      for (const q of [-1, 1])
        A.at(
          (W - 40) / 2 + q * s * 1.12,
          cy,
          s * q,
          0,
          () => {
            A.fill('M-.92 .1C-.6 -.42 .28 -.52 1.02 .06C.44 .46 -.5 .5 -.92 .1Z', '#c98a5c');
            A.line('M-.92 .1C-.5 .5 .44 .46 1.02 .06', A.K, 0.14);
            for (let i = 0; i < 7; i++)
              A.dab(
                mix(-0.6, 0.85, i / 6),
                0.33 - Math.abs(i / 6 - 0.5) * 0.3,
                mix(-0.75, 1.1, i / 6),
                0.66 - Math.abs(i / 6 - 0.5) * 0.4,
                0.03,
                0.02,
                A.K,
              );
            A.dab(-1, -0.52, 1.3, -0.46, 0.13, -0.4, A.K);
          },
          s,
        );
      void c;
      const m = new T.Mesh(new T.PlaneGeometry((W - 40) / 100, h1 / 100), enamel(b));
      m.position.set(0, 1.5 + HT - (y1 + h1 / 2) / 100, 0.006);
      g.add(m);
      return m;
    })());

  /* the words, laid on the boards */
  const loads = Object.fromEntries(
      [...document.querySelectorAll('.load')].map((e) => [
        e.dataset.kind,
        { el: e, t: e.querySelector('.text') },
      ]),
    ),
    q3 = V(),
    pt = (g, x, y) => {
      q3.set(x, y, 0.02).applyMatrix4(g.matrixWorld).project(cam);
      return [(q3.x * 0.5 + 0.5) * vw, (0.5 - q3.y * 0.5) * vh, q3.z];
    };
  const corners = (g, f) => {
    const x0 = f[0] / 100 - WD / 2,
      bh = g.userData.bh,
      y0 = 1.5 + bh - f[1] / 100,
      x1 = x0 + f[2] / 100,
      y1 = y0 - f[3] / 100;
    return [pt(g, x0, y0), pt(g, x1, y0), pt(g, x1, y1), pt(g, x0, y1)];
  };
  const plan = {};
  function words() {
    const k = KINDS[w.i],
      f = cur.userData.field,
      P = corners(cur, f),
      behind = P.some((p) => p[2] > 1 || p[2] < -1),
      wide = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]),
      rest = (plan[k + vw + vh] ||= (() => {
        const pxm = vh / (2 * gap(w.i) * Math.tan((FOV * deg) / 2));
        return [(f[2] / 100) * pxm, (f[3] / 100) * pxm];
      })());
    for (const n in loads) {
      const o = loads[n],
        on =
          n === k &&
          !behind &&
          w.dust < 0.9 &&
          wide > rest[0] * 0.16 &&
          !(
            k === 'studio' &&
            w.odd &&
            (w.odd.k === 1 ? w.over > 0.04 && w.over < TAU - 0.04 : w.odd.k === 0 && w.up > 0.03)
          );
      if (o.on !== on) {
        o.on = on;
        o.el.classList.toggle('on', on);
      }
    }
    const o = loads[k];
    if (!o.on) return;
    const [W, H] = rest;
    if (o.w !== W || o.h !== H) {
      o.w = W;
      o.h = H;
      o.t.style.width = W + 'px';
      o.t.style.height = H + 'px';
      let a = 0.4,
        b = 1.5;
      const y = o.t.style;
      y.height = 'auto';
      for (let i = 0; i < 8; i++) {
        const m = (a + b) / 2;
        y.setProperty('--u', m.toFixed(3));
        o.t.offsetHeight > H * 0.93 || o.t.scrollWidth > W + 1 ? (b = m) : (a = m);
      }
      y.setProperty('--u', a.toFixed(3));
      y.height = H + 'px';
    }
    // a flat sheet on a leaning board: solve for the eight numbers of the projection
    const [a, b, c, d] = P,
      dx1 = b[0] - c[0],
      dx2 = d[0] - c[0],
      sx = a[0] - b[0] + c[0] - d[0],
      dy1 = b[1] - c[1],
      dy2 = d[1] - c[1],
      sy = a[1] - b[1] + c[1] - d[1],
      D = dx1 * dy2 - dx2 * dy1,
      g = (sx * dy2 - dx2 * sy) / D,
      h = (dx1 * sy - sx * dy1) / D;
    o.t.style.transform = `matrix3d(${[(b[0] - a[0] + g * b[0]) / W, (b[1] - a[1] + g * b[1]) / W, 0, g / W, (d[0] - a[0] + h * d[0]) / H, (d[1] - a[1] + h * d[1]) / H, 0, h / H, 0, 0, 1, 0, a[0], a[1], 0, 1].map((v) => v.toFixed(7)).join()})`;
    o.t.style.opacity = (1 - w.dust).toFixed(2);
  }
  /* one picture */
  const SK = new T.Color('#7a4a30'),
    C = (c) => new T.Color(c),
    cols = ['#d4121c', '#ffb81c', '#0d9a4c', '#1a56d6', '#f4f0e6', '#e0218a'].map(C),
    COW = C('#e9e2d4'),
    COWD = C('#b9a890'),
    CAMEL = C('#b98a55'),
    GOAT = C('#3a2a22'),
    HUMP = {
      body: [0, 0.3, 1.2, 0.27],
      h: 1.5,
      leg: [0.085, 0.045],
      neck: [0.9, 0.75, 0.12],
      head: [0.42, 0.1, 0.07],
      tail: [0.5, -1, 0.03],
      ears: 0.08,
      hump: 0.34,
      stride: 0.4,
      lift: 0.1,
    };
  const pv = V();
  function living() {
    folk.begin();
    const ph = phase(w.S),
      S0 = Math.floor((w.S - 10) / 37);
    for (let k = 0; k < 6; k++) {
      const j = S0 + k,
        q = rng(j * 71 + 5),
        s = j * 37 + q() * 20,
        p = phase(s),
        L_ = q() < 0.6,
        l = L_ ? -5.6 - q() * 4 : 14 + q() * 4,
        seen = clamp(1 - Math.abs(s - w.S - 12) / 30),
        hk = w.hoot > 0 ? 1 : 0;
      pv.set(roadX(s) + l, roadY(s) + rise(s, l), -s);
      if (s < w.S - 6) continue;
      if (share(0, p) > 0.5 && q() < 0.55) {
        const n = 1 + Math.floor(q() * 2);
        for (let i = 0; i < n; i++) {
          const X = V(pv.x - 3 - i * 2.6, 0, pv.z - i * 1.4);
          X.y = roadY(s) + rise(s, l - 3 - i * 2.6);
          beast(folk, HUMP, X, 1, 0.5 - i * 0.3, {
            coat: CAMEL,
            ph: w.t * 0.5 + i * 0.3,
            go: 0.5,
            nod: hk * -0.2,
            size: 1,
          });
        }
      } else if (share(1, p) + share(5, p) + share(2, p) > 0.5 && q() < 0.5)
        beast(folk, 'cow', pv, q() - 0.5, 0.8, {
          coat: COW,
          dark: COWD,
          face: COW,
          nod: 0.5 * (1 + Math.sin(w.t * 0.6 + j)) * (1 - hk),
          look: seen * 0.9,
          wag: 1,
          size: 1.5,
        });
      else if (share(4, p) > 0.5 && q() < 0.7)
        for (let i = 0; i < 3; i++)
          beast(folk, 'goat', V(pv.x + (L_ ? -i * 1.1 : i * 1.1), pv.y, pv.z + i * 1.7 - 1), 0.4, 1, {
            coat: i % 2 ? GOAT : COW,
            ph: w.t * 0.9 + i * 0.4,
            go: hk ? 1 : 0.35,
            bound: hk,
            size: 1.25,
          });
      else if (q() < 0.8) {
        const h = pv.y,
          wave = Math.sin(w.t * 9 + j) * 0.18,
          z = q() < 0.5;
        person(folk, pv, 0.4 * (L_ ? 1 : -1), 1, {
          size: z ? 0.72 : 1,
          skin: SK,
          top: cols[j % 6 < 0 ? 0 : j % 6],
          legs: cols[(j + 3) % 6 < 0 ? 0 : (j + 3) % 6],
          dress: z ? 'trousers' : q() < 0.5 ? 'sari' : 'dhoti',
          turban: !z && q() < 0.4 ? cols[Math.abs(j + 1) % 6] : null,
          look: 0,
          arms:
            z || q() < 0.4
              ? [
                  V(pv.x - 0.34, h + (z ? 0.62 : 0.95), pv.z + 0.1),
                  V(pv.x + 0.34 + wave, h + (z ? 1.36 : 1.9), pv.z + 0.15),
                ]
              : null,
        });
      }
    }
    {
      const s = Math.round((w.S + 18) / 430) * 430 + 11,
        p = phase(s);
      if (Math.abs(s - w.S - 40) < 70 && share(0, p) < 0.4 && share(3, p) < 0.4) {
        pv.set(roadX(s) + 2.12, roadY(s), -s);
        beast(folk, 'cow', pv, 0.12, 1, {
          coat: COW,
          dark: COWD,
          face: COW,
          look: w.hoot > 0 ? 1 : 0.1,
          nod: 0.1,
          wag: 1,
          size: 1.35,
        });
      }
    }
    waver();
    folk.end();
    void ph;
  }
  // the driver you pass leans an arm out
  const DS = new T.Color('#6b3d25'),
    DC = new T.Color('#f4f0e6'),
    wa = V(),
    wb = V(),
    wc = V(),
    wd = V();
  function waver() {
    const near = Ls - w.S;
    if (near > 5 || near < -14) return;
    const m = cur.matrixWorld,
      h = Math.sin(w.t * 8),
      X = WD / 2;
    wa.set(X * 0.8, 2.35, -7.25).applyMatrix4(m);
    wb.set(X + 0.28, 2.22, -7.2).applyMatrix4(m);
    wc.set(X + 0.5, 2.62, -7.2 + h * 0.16).applyMatrix4(m);
    wd.set(X + 0.54, 2.8, -7.2 + h * 0.24).applyMatrix4(m);
    folk.add(wa, wb, 0.085, 0.06, DC);
    folk.add(wb, wc, 0.05, 0.038, DS);
    folk.add(wc, wd, 0.05, 0.035, DS);
    wa.set(X * 0.72, 2.62, -7.3).applyMatrix4(m);
    wb.copy(wa);
    wb.y += 0.1;
    folk.add(wa, wb, 0.13, 0.13, DS);
    wa.y += 0.16;
    wb.y += 0.16;
    folk.add(wa, wb, 0.16, 0.13, cols[w.i % 6]);
  }
  const fm = new T.Matrix4(),
    fq = new T.Quaternion(),
    fe = new T.Euler(),
    fs = V(),
    q9 = V();
  function draw() {
    heads.count = 0;
    for (const f of pool)
      if (f.t > 0)
        heads.setMatrixAt(
          heads.count++,
          fm.compose(
            f.p,
            fq.setFromEuler(fe.set(f.a, f.a * 1.7, 0)),
            fs.setScalar(f.s * Math.min(1, f.t * 2)),
          ),
        );
    if (heads.count) heads.instanceMatrix.needsUpdate = true;
    const D = gap(w.i),
      near = Ls - w.S,
      S = w.S;
    U.uS.value = S;
    U.uFast.value = clamp((w.v - 2) / 10) * (still ? 0.75 : 1);
    const swing = clamp(1 - Math.abs(near + 1.4) / 4.2) * ease(1.8, 3.4, w.x) * (w.mode === 'in' ? 0 : 1);
    w.turn = swing;
    // the truck in front leans, bobs and (one of them) misbehaves
    const O = w.odd,
      bob =
        Math.sin(w.t * 7.3 + 2) * 0.008 +
        Math.sin(w.t * 11.9) * 0.006 +
        (w.jolt || 0) * 0.012 * Math.sin(w.t * 40);
    put(cur, Ls, 0, 0, still ? 0 : bob);
    cur.rotation.z = still ? 0 : Math.sin(w.t * 2.3) * 0.0045 + (w.jolt || 0) * 0.006 * Math.sin(w.t * 33);
    cur.scale.setScalar(1);
    w.over = 0;
    for (const q of cur.userData.wheels) q.rotation.x = ((-w.t * 15) / 0.53) % TAU;
    if (cur.userData.bomb) {
      const u = cur.userData,
        bb = u.bomb,
        P = u.parts,
        R0 = (u.R ||= bb.scale.x),
        k = O ? O.t / O.len : 0;
      bb.scale.setScalar(R0 * (1 + 0.012 * Math.sin(w.t * 6)));
      P.mouth.material.emissiveIntensity = O ? 3 * ease(0, 0.1, k) * (1 - ease(0.8, 1, k)) : L.head * 0.3;
      bb.visible = true;
      if (O?.k === 0) {
        const up = ease(0.04, 0.5, k) * (1 - ease(0.62, 0.98, k));
        w.up = up;
        cur.position.y += up * 3.2;
        cur.position.z -= up * 2.2;
        cur.rotation.z += Math.sin(w.t * 1.3) * 0.12 * up;
        cur.rotation.x -= up * 0.16;
        bb.scale.setScalar(R0 * (1 + up * 0.45));
      }
      if (O?.k === 1) w.over = ease(0.06, 0.72, k) * TAU;
      if (O?.k === 2) {
        const s = k < 0.05 ? 1 + k * 5 : k < 0.1 ? 0 : ease(0.3, 0.75, k);
        bb.scale.setScalar(Math.max(0.001, R0 * s));
      }
      cur.updateMatrixWorld(true);
      q9.copy(u.end).applyMatrix4(bb.matrixWorld);
      if (!still && bb.scale.x > 0.2)
        for (let i = 0; i < (O ? 7 : 3); i++) {
          const a = r() * TAU,
            v = 0.6 + r() * (O ? 6 : 2.4);
          sparks.add(
            q9.x,
            q9.y,
            q9.z,
            Math.cos(a) * v,
            Math.sin(a) * v + 0.8,
            -15 * 0.92 + r() * 3,
            0.15 + r() * 0.45,
            0.012 + r() * 0.03,
            3.2,
            1.3,
            0.2,
          );
        }
      P.star.rotation.z = 0;
    }
    // the bang throws the letters up, and they come down as another word
    if (cur.userData.letters) {
      const u = cur.userData,
        k = clamp((w.t - (w.ct ?? -9)) / 1.9),
        moving = k > 0 && k < 1,
        on = w.cater ? ease(0.3, 0.6, k) : 1 - ease(0.3, 0.6, k);
      for (const q of u.letters) {
        const { i, S: z } = q.userData,
          x5 = (i - 2) * z * 1.07,
          x3 = (i - 1) * z * 1.07,
          h = moving ? Math.sin(clamp(k * 1.25 - i * 0.05) * Math.PI) : 0;
        q.position.set(
          i < 3 ? mix(x3, x5, on) : x5,
          u.top + z * 0.5 + 0.02 + Math.abs(bob) * 2 + h * (1.5 + ((i * 37) % 5) * 0.16) * z * 2.2,
          -0.24,
        );
        q.rotation.set(
          moving ? h * (i - 2) * 0.5 : 0,
          Math.sin(w.t * 2 + i) * 0.02,
          moving
            ? ease(0, 1, clamp(k * 1.25 - i * 0.05)) * TAU * (i % 2 ? 1 : -1)
            : Math.sin(w.t * 3.1 + i * 1.7) * 0.012,
        );
        q.scale.setScalar(i < 3 ? 1 : Math.max(0.001, on));
        q.visible = i < 3 || on > 0.02;
      }
      const f = u.fizz,
        j = moving ? Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k) : 0;
      f.position.y = u.top + j * 0.5;
      f.rotation.set(
        0,
        moving ? ease(0.05, 0.7, k) * TAU : Math.sin(w.t * 1.7) * 0.1,
        Math.sin(w.t * 5.1) * 0.03,
      );
    }
    if (w.i === 2) {
      const b = w.t - (w.blink ?? -9),
        auto = w.t % 5.3;
      lids().visible = b < 0.22 || (b > 0.4 && b < 0.6) || (auto < 0.13 && !still);
    }
    amberM.emissiveIntensity =
      ((w.mode === 'follow' && w.i === 0 && w.t > 6) || w.t - (w.wave ?? -9) < 4) && w.t % 0.8 < 0.4 ? 5 : 0;
    // you
    put(cam, S, w.x, 0, 0);
    cam.position.y += eye(w.i) + (still ? 0 : w.bounce);
    cam.rotation.y += -w.vx * 0.022 + swing * (tall ? 0.62 : 0.5);
    cam.rotation.x += (still ? 0 : Math.sin(w.t * 8.3) * 0.0012) - swing * 0.04;
    cam.rotation.z = -w.vx * 0.006 + w.wheel * -0.01;
    if (tall && w.i >= 0) cam.rotation.x *= 0.4;
    if (w.over) {
      cam.rotation.z += w.over;
    }
    cam.updateMatrixWorld();
    cur.updateMatrixWorld(true);
    for (const o of jam) {
      const g = come(o.v);
      put(g, o.s, 8.4, Math.PI * 0, Math.sin(w.t * 8 + o.v * 3) * 0.01);
      g.visible = o.s > S - 12 && o.s < S + 420;
    }
    light();
    sun.target.position.set(cam.position.x, cam.position.y - 1.5, cam.position.z - 7);
    sun.position.copy(sun.target.position).addScaledVector(K.uSun.value, 45);
    if (K.uSun.value.y < 0.12) sun.position.y = Math.max(sun.position.y, sun.target.position.y + 6);
    sun.target.updateMatrixWorld();
    beamL.position.set(cam.position.x, cam.position.y + (tall ? 3.6 : 1.9), cam.position.z - 1.35);
    lampIn.position.set(0, 0.1, -0.35);
    lampIn.intensity = L.head * 0.05;
    beamL.target.position.set(roadX(S + 14) + w.x * 0.8, cam.position.y - 2.2, cam.position.z - 14);
    beamL.target.updateMatrixWorld();
    side.run(S);
    living();
    inside.place({
      aspect: cam.aspect,
      fov: FOV,
      tall,
      dashH,
      hub,
      wheelTurn: w.wheel,
      bounce: still ? 0 : w.bounce,
      t: w.t,
      dt: 0.016,
      fast: clamp((w.v - 15) / 10),
    });
    rain.visible = L.wet > 0.55;
    dustM.visible = L.wet < 0.4;
    w.glass.uRain.value = clamp((L.wet - 0.4) * 2);
    w.glass.uWipe.value = still ? 0.78 : w.t / 1.5;
    w.glass.uFlow.value = clamp(w.v / 15, 0, 1.6) * 0.34;
    {
      const g = w.glass;
      g.uTan.value.set(Math.tan((FOV * deg) / 2) * cam.aspect, Math.tan((FOV * deg) / 2));
      q9.set(0, 1.4, 0).applyMatrix4(cur.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
      const ya = cam.rotation.y - cur.rotation.y,
        cy = Math.cos(ya),
        sy = Math.sin(ya),
        fz = -q9.z * cy + q9.x * sy;
      g.uYaw.value.set(cy, sy);
      g.uLead.value.set(q9.x * cy + q9.z * sy, WD / 2 + 0.75, Math.max(0.4, fz - 0.7), fz + 9);
      g.uSlow.value = fz > 1.6 ? 0 : 0.12;
      q9.set(
        cam.position.x + Math.sin(-cur.rotation.y) * 400,
        cam.position.y + Math.sin(cur.rotation.x) * 400,
        cam.position.z - 400,
      ).project(cam);
      g.uVan.value.set(q9.x * 0.5 + 0.5, q9.y * 0.5 + 0.5);
    }
    const l = look.lens;
    l.focus = mix(clamp(near, D * 0.8, 9), 3, swing);
    l.haze = 0;
    look.U.uFlash.value = 0;
    scene.updateMatrixWorld();
    look.time = w.t;
    if (w.dust > 0.001) {
      l.fog = [...L.fog.slice(0, 3).map((v) => v * 1.05), 0.5 * w.dust ** 3 + L.fog[3]];
    }
    look.render(scene, cam);
    words();
  }
  Object.assign(w, { go, honk, pass, start, draw, advance, made, trucks, inside });
  open();
  size();
  start(0);
  w.run = (n) => {
    for (let i = 0; i < n; i++) advance(0.05);
    draw();
  };
  /* hands, feet, horn */
  let grab = null;
  const steer = (e) => {
    const k = vh / (2 * gap(w.i) * Math.tan((FOV * deg) / 2));
    w.held = grab.x0 + ((e.clientX - grab.x) / k) * (tall ? 1.9 : 1.15);
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (still) return;
    grab = { x: e.clientX, y: e.clientY, x0: w.x, far: 0 };
    w.held = w.x;
    canvas.classList.add('held');
    if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
  });
  addEventListener(
    'pointermove',
    (e) => {
      if (!grab) return;
      grab.ly = e.clientY;
      grab.far = Math.max(grab.far, Math.hypot(e.clientX - grab.x, e.clientY - grab.y));
      steer(e);
    },
    { passive: true },
  );
  for (const k of ['pointerup', 'pointercancel'])
    addEventListener(k, (e) => {
      if (!grab) return;
      const tap = grab.far < 8 && k === 'pointerup',
        dx = e.clientX - grab.x,
        dy = grab.y - (k === 'pointercancel' ? (grab.ly ?? e.clientY) : e.clientY),
        up =
          e.pointerType === 'touch' &&
          Math.abs(dy) > (k === 'pointerup' ? 60 : 5) &&
          Math.abs(dy) > Math.abs(dx) * 1.6;
      grab = null;
      if (up) dy > 0 ? pass() : go((w.i + 4) % 5);
      w.held = null;
      canvas.classList.remove('held');
      if (tap) {
        const q = pt(cur, 0, 3);
        void q;
        if (!horn.on) w.jolt = 1;
        else honk();
      }
    });
  let roll = 0;
  addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || still) return;
      roll += e.deltaY;
      if (roll > 120) {
        roll = 0;
        pass();
      } else if (roll < -160) {
        roll = 0;
        go((w.i + 4) % 5);
      }
    },
    { passive: true },
  );
  setInterval(() => {
    roll *= 0.5;
  }, 300);
  const keys = {};
  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      keys[k] = 1;
      e.preventDefault();
    } else if (k === 'ArrowUp') {
      e.preventDefault();
      if (!e.repeat) pass();
    } else if (k === 'ArrowDown') {
      e.preventDefault();
      if (!e.repeat) go((w.i + 4) % 5);
    } else return;
    w.input = (keys.ArrowRight || 0) - (keys.ArrowLeft || 0);
  });
  addEventListener('keyup', (e) => {
    keys[e.key] = 0;
    w.input = (keys.ArrowRight || 0) - (keys.ArrowLeft || 0);
  });
  document.querySelectorAll('[data-go]').forEach((b) => {
    b.onclick = () => {
      go(KINDS.indexOf(b.dataset.go));
      say('Catching up with: ' + CALL[b.dataset.go]);
    };
  });
  $('[data-pass]').onclick = pass;
  $('[data-horn]').onclick = () => {
    horn.wake();
    honk();
    if (still) draw();
  };
  // tabbing to a link brings its truck
  document.addEventListener('focusin', (e) => {
    const l = e.target.closest?.('.load');
    if (l && l.dataset.kind !== KINDS[w.i] && e.target.matches('a')) {
      const i = KINDS.indexOf(l.dataset.kind);
      w.dustAt = null;
      w.moved = false;
      w.dust = 0;
      start(i);
      draw();
    }
  });
  addEventListener('resize', () => {
    if (!innerWidth || !innerHeight) return;
    measure();
    size();
    draw();
  });
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('driving'));
  if (PIN) {
    window.world = w;
    w.to = (u) => {
      start(Math.min(4, Math.floor(u)));
    };
    window.photograph = (u, n = 20) => {
      const i = Math.min(4, Math.floor(u));
      start(i);
      w.S -= n * 0.05 * 15;
      Ls = w.S + gap(i);
      w.run(n);
      return [look.tris, look.calls];
    };
    window.photograph(+(Q.get('u') || 0), +(Q.get('warm') || 10));
    document.title += ' ready';
    return;
  }
  if (still) {
    w.run(6);
    document.title += Q.has('still') ? ' ready' : '';
    return;
  }
  w.run(2);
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
  // paint the others while nobody is waiting
  let n = 1;
  const idle = () => {
    if (n < 5) {
      trucks(n++);
      setTimeout(idle, 500);
    }
  };
  setTimeout(idle, 2500);
}
const fail = (e) => {
  console.info(
    'The road would not open, so the page is showing its boards alone.',
    String(e?.stack || e).slice(0, 1500),
  );
  if (PIN) document.title += ' ready';
  root.classList.remove('driving');
  $('.dash').hidden = true;
  document.querySelectorAll('.text').forEach((t) => t.removeAttribute('style'));
};
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  begin().catch(fail);
};
go();
