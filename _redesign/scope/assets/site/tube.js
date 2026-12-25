// The tube and the box it sits in. The beam is drawn as energy: every short piece of its path adds light in proportion to how long the beam
// spent there. That light sinks into a coat of phosphor, which glows, fades, and lights the glass, the bezel, the paint and the knobs.
import * as T from './kit/three.min.js';
import { TAU } from './kit/shape.js';
import { V, join, box, can, at, pipe, turn as lathe } from './kit/geo.js';
import { Look, stuff } from './kit/look.js';
import { line, wide } from './signal.js';

export const HUE = [0.055, 0.36, 1];
const turn = (p, n) => lathe(p.slice().reverse(), n); // profiles here are read from the top down
const RR =
  'float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}';
export class Tube {
  constructor(canvas, { still, soft, phone, N }) {
    const look = (this.look = new Look(canvas, { still })),
      scene = (this.scene = new T.Scene());
    this.cam = new T.PerspectiveCamera(24, 1, 2, 120);
    this.N = N;
    this.phone = phone;
    if (soft && !still) {
      look.scale = 0.6;
      look.samples = 2;
    } else look.samples = 4;
    look.sky({
      extra:
        'float w1=smoothstep(.16,.10,abs(d.x+.62))*smoothstep(.30,.22,abs(d.y-.45)),w2=smoothstep(.05,.03,abs(d.x-.75))*smoothstep(.5,.4,abs(d.y-.2));c=vec3(.006,.008,.012)+vec3(.22,.28,.38)*w1*step(0.,d.z)+vec3(.10,.12,.16)*w2*step(0.,d.z)+vec3(.035,.045,.062)*smoothstep(-.5,1.,d.z)+vec3(.02,.03,.045)*smoothstep(-.2,1.,d.y);',
    });
    scene.environment = look.envFor('lab');
    scene.environmentIntensity = 1;
    const u = (this.u = {
      uPh: { value: null },
      uTube: { value: new T.Vector3(7, 6, 1.3) },
      uLod: { value: 6 },
      uHue: { value: new T.Vector3(...HUE) },
      uGain: { value: 1 },
      uFlash: { value: 0 },
      uTime: { value: 0 },
      uLamp: { value: 0 },
    });
    // what the tube throws on everything near it: a dozen soft patches of its own picture, and a blurred mirror image in anything shiny
    this.lit = `uniform sampler2D uPh;uniform vec3 uTube,uHue;uniform float uLod,uGain,uFlash,uLamp;vec3 thrown(vec3 W,vec3 n,vec3 c,float rough,float shine){float s=0.;for(int j=0;j<3;j++)for(int i=0;i<4;i++){vec2 u=(vec2(float(i),float(j))+.5)/vec2(4.,3.);vec3 d=vec3((u*2.-1.)*uTube.xy,.55)-W;float r2=dot(d,d)+.35;vec3 l=d/sqrt(r2);vec2 e=textureLod(uPh,u,uLod-1.).rg;s+=(e.r+e.g)*(max(dot(n,l),0.)+.05)/r2;}
vec3 g=c*uHue*s*uTube.x*uTube.y*1.15*uGain;vec3 I=normalize(W-cameraPosition),R=reflect(I,n);float rl=length(R.xy)+1e-4,k=smoothstep(.75,-.35,R.z)*step(.001,rl);vec2 q=W.xy+R.xy/rl*clamp(1.4*(1.+R.z),.25,3.5);vec2 u=q/uTube.xy*.5+.5;vec2 o=max(abs(q)-uTube.xy,0.);vec2 e=textureLod(uPh,clamp(u,.02,.98),mix(2.5,uLod-1.,rough)).rg;float F=mix(.05,1.,pow(1.-max(dot(-I,n),0.),5.));g+=uHue*(e.r+e.g)*k*(F+.12)*shine*exp(-dot(o,o)*.9)*uGain;return g;}`;
    const m = (tile, o) =>
      stuff(tile, {
        ...o,
        head: this.lit + (o.head || ''),
        extra:
          (o.extra || '') + `glow+=thrown(W,n,c,${(o.sr ?? 0.7).toFixed(2)},${(o.shine ?? 0.3).toFixed(2)});`,
        uniforms: { ...u, ...o.uniforms },
        key: o.key,
      });
    const crackle = look.tile({
        size: 1024,
        bump: 1.0,
        dark: 0.9,
        height:
          'vec3 a=cells(p+.004*vec2(tn(p*40.,40.),tn(p.yx*40.+9.,40.)),64.);h=.5+.26*smoothstep(.0,.30,a.x)+.05*tf(p,30.);id=a;',
        colour: 'c=vec3(.040,.042,.046)*(.8+.5*id.z);rough=.50+.2*tf(p,50.);',
      }),
      smoothT = look.tile({
        size: 256,
        bump: 0.25,
        dark: 0.3,
        height: 'h=.5+.05*tf(p,30.);',
        colour: 'c=vec3(1.)*(.95+.1*tf(p.yx,20.));rough=.42+.12*tf(p,12.);',
      }),
      brushed = look.tile({
        size: 512,
        bump: 0.35,
        dark: 0.2,
        height: 'h=.5+.06*tn(vec2(p.x*400.,p.y*8.),400.);',
        colour: 'c=vec3(.75);rough=.34;',
      });
    this.mPanel = m(crackle, { map: 'flat', scale: 0.5, bump: 1, vary: 0.2, shine: 0.16, key: 'panel' });
    this.mBlack = m(smoothT, {
      scale: 0.6,
      local: false,
      vary: 0.05,
      tint: [0.022, 0.023, 0.026],
      shine: 0.5,
      sr: 0.45,
      rough: 0.8,
      coat: 0.3,
      key: 'black',
    });
    this.mSteel = m(brushed, {
      scale: 0.5,
      vary: 0.1,
      metal: 0.85,
      rough: 0.8,
      shine: 0.6,
      sr: 0.5,
      tint: [0.62, 0.64, 0.68],
      key: 'steel',
    });
    this.mRubber = m(smoothT, {
      scale: 0.6,
      vary: 0.05,
      tint: [0.012, 0.013, 0.015],
      shine: 0.22,
      sr: 0.5,
      rough: 1.1,
      key: 'rubber',
    });
    this.mWhite = m(smoothT, { scale: 0.6, vary: 0.05, tint: [0.82, 0.86, 0.9], shine: 0.1, key: 'white' });
    this.mPanel.onBeforeCompile = ((f) => (s) => {
      f(s);
      s.fragmentShader = s.fragmentShader
        .replace('W.xz*0.5000', 'W.xy*0.5000')
        .replace('W.xz*0.1850', 'W.xy*0.1850')
        .replaceAll('vec3(t.x,0.,-t.y)', 'vec3(t.x,t.y,0.)');
    })(this.mPanel.onBeforeCompile);
    const key = (this.key = new T.SpotLight('#a9bfe0', 620, 0, 0.5, 1, 2));
    key.position.set(-7, 15, 19);
    key.castShadow = true;
    key.shadow.mapSize.setScalar(phone ? 1024 : 2048);
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    key.shadow.radius = 5;
    key.shadow.camera.near = 6;
    key.shadow.camera.far = 50;
    key.target.position.set(1, 0, 0);
    scene.add(key, key.target);
    const warm = (this.warm = new T.SpotLight('#ff9a4a', 520, 0, 0.6, 1, 2));
    warm.position.set(25, -9, 9);
    warm.target.position.set(8, 0, 0);
    scene.add(warm, warm.target);
    // the coat of phosphor
    const RT = () =>
      new T.WebGLRenderTarget(16, 16, {
        type: T.HalfFloatType,
        format: T.RGFormat,
        depthBuffer: false,
        minFilter: T.LinearMipmapLinearFilter,
        magFilter: T.LinearFilter,
        generateMipmaps: true,
      });
    this.a = RT();
    this.b = RT();
    this.fade = look.mat(
      'uniform sampler2D t;uniform vec2 k;void main(){vec2 c=texture2D(t,vUv).rg*k;gl_FragColor=vec4(max(c-1e-5,0.),0.,1.);}',
      { t: { value: null }, k: { value: new T.Vector2() } },
    );
    this.data = new Float32Array(N * 3);
    const buf = (this.buf = new T.InstancedInterleavedBuffer(this.data, 3, 1));
    buf.setUsage(35040);
    const g = new T.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('a', new T.InterleavedBufferAttribute(buf, 3, 0));
    g.setAttribute('b', new T.InterleavedBufferAttribute(buf, 3, 3));
    g.instanceCount = N - 1;
    const beam = new T.Mesh(
      g,
      (this.mBeam = new T.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        transparent: true,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneFactor,
        blendEquation: T.AddEquation,
        uniforms: { uTube: u.uTube, s: { value: 0.025 }, e: { value: new T.Vector2(1, 1) } },
        vertexShader:
          'attribute vec3 a,b;uniform vec3 uTube;uniform float s;varying vec3 q;varying float z;void main(){vec2 d=b.xy-a.xy;float l=length(d);vec2 t=l>1e-5?d/l:vec2(1.,0.),n=vec2(-t.y,t.x);float w=s*3.2,x=mix(-w,l+w,position.x),y=position.y*w;q=vec3(x,y,l);z=b.z;vec2 p=a.xy+t*x+n*y;gl_Position=b.z>0.?vec4(p/uTube.xy,0.,1.):vec4(2.,2.,2.,1.);}',
        fragmentShader:
          'uniform float s;uniform vec2 e;varying vec3 q;varying float z;float er(float x){float t=abs(x);float r=1.+(.278393+(.230389+.078108*t*t)*t)*t;r*=r;return sign(x)*(1.-1./(r*r));}void main(){float k=.70711/s,l=max(q.z,s*.02),I=(er(q.x*k)-er((q.x-l)*k))/(2.*l)*exp(-q.y*q.y*k*k)*k*.5642;gl_FragColor=vec4(I*z*e,0.,1.);}',
      })),
    );
    beam.frustumCulled = false;
    this.beamS = new T.Scene();
    this.beamS.add(beam);
    // the screen: phosphor behind thick glass
    this.screen = new T.Mesh(
      new T.BufferGeometry(),
      new T.ShaderMaterial({
        uniforms: { ...u, uPxl: { value: 60 } },
        vertexShader:
          'varying vec3 W;varying vec3 N;void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;N=normal;gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader: `${RR}uniform sampler2D uPh;uniform vec3 uTube,uHue;uniform float uLod,uGain,uFlash,uTime,uLamp;varying vec3 W,N;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),f.x),f.y);}
void main(){vec3 I=normalize(W-cameraPosition),n=normalize(N);float ed=rr(W.xy,uTube.xy,uTube.z);vec2 p=W.xy;vec2 u=p/uTube.xy*.5+.5;
// thick glass moves the picture a little as you move your head
u+=I.xy*vec2(.10,.10)/uTube.xy*.5*-1.;vec2 f=textureLod(uPh,u,0.).rg;float gr=.86+.28*h2(floor(p*95.))*.5+.14*vn(p*34.);float s=(f.r+f.g)*gr;
// light trapped in the glass comes back as a halo, and the haze of the coat round every bright line
float h1=dot(textureLod(uPh,u,3.).rg,vec2(1.)),h3=dot(textureLod(uPh,u,5.).rg,vec2(1.)),h4=dot(textureLod(uPh,u,uLod-.5).rg,vec2(1.));float ha=0.;for(int i=0;i<8;i++){float a=float(i)*.7854+.3;ha+=dot(textureLod(uPh,u+vec2(cos(a),sin(a))*.36/uTube.xy*.5,3.).rg,vec2(1.));}
vec3 c=uHue*(s+h1*.075+ha*.0085+h3*.065+h4*.11)*uGain;c+=vec3(.55,.8,1.)*pow(max(s*uGain-.6,0.),1.35)*.34;
// lines cut in the glass: they catch the light of the picture and of a small lamp at the edge
vec2 g=abs(fract(p+.5)-.5),w=fwidth(p)*.75+.004;float gl=max(smoothstep(w.x+.006,.004,g.x),smoothstep(w.y+.006,.004,g.y));vec2 tk=abs(fract(p*5.+.5)-.5)/5.;float ax=max(step(abs(p.y),.09)*smoothstep(w.x+.004,.003,tk.x),step(abs(p.x),.09)*smoothstep(w.y+.004,.003,tk.y));gl=max(gl*.8,ax);gl*=smoothstep(-.12,-.3,ed);c+=gl*uHue*(.020+h3*.42+h4*.5)*vec3(1.4,1.05,.9)*uGain;c+=gl*vec3(.0035,.0045,.006);
// the grey coat itself, just visible, and dust and a wiped smear on the front
float st=vn(vec2(dot(p,vec2(.8,.6))*1.2,dot(p,vec2(-.6,.8))*.35)),du=smoothstep(.965,1.,h2(floor(p*38.)))*smoothstep(.5,.1,length(fract(p*38.)-.5));c+=vec3(.0042,.0052,.0062)*(1.+.3*gr)+du*(uHue*h4*.5+vec3(.006,.008,.011))+uHue*h4*.035*st;
// the dark room in the glass: a tall window with blinds a long way behind you, and a door left open
vec3 R=reflect(I,n);float F=.035+.8*pow(1.-max(dot(-I,n),0.),5.);vec2 r=R.xy/max(R.z,.05);vec2 q=r-vec2(-.19,.16);float win=smoothstep(.052,.046,abs(q.x))*smoothstep(.082,.076,abs(q.y))*(.35+.65*smoothstep(.2,.5,abs(fract(q.y*62.)-.5)))*smoothstep(.0015,.003,abs(q.x));float dr=smoothstep(.007,.004,abs(r.x-.215))*smoothstep(.12,.11,abs(r.y+.03));c+=F*(vec3(.40,.52,.72)*win+vec3(.62,.44,.26)*dr+vec3(.02,.028,.04)*smoothstep(-.4,1.2,r.y))*(1.+.2*st);
c*=smoothstep(.02,-.55,ed)*.75+.25;c+=uHue*h1*.12*smoothstep(-.25,0.,ed);c+=uFlash*vec3(.5,.75,1.);gl_FragColor=vec4(c,1.);}`,
      }),
    );
    scene.add(this.screen);
    this.box = new T.Group();
    scene.add(this.box);
  }
  // build the front of the box for this shape of window. knobs: [{ id, x, y, r, label, kind }]
  build({ TW, TH, r, VW, VH, cx, cy, knobs, cables }) {
    this.TW = TW;
    this.TH = TH;
    this.VH = VH;
    this.VW = VW;
    this.u.uTube.value.set(TW, TH, r);
    this.box.traverse((o) => {
      o.geometry?.dispose();
    });
    this.box.clear();
    this.knob = {};
    const outline = (a, b, rr, n = 14) => {
      const p = [];
      for (let q = 0; q < 4; q++) {
        const cx = (q === 0 || q === 3 ? 1 : -1) * (a - rr),
          cy = (q < 2 ? 1 : -1) * (b - rr);
        for (let i = 0; i <= n; i++) {
          const t = ((q + i / n) * Math.PI) / 2;
          p.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr]);
        }
      }
      return p;
    };
    // bulging glass
    {
      const NX = 48,
        NY = 40,
        P = [],
        N = [],
        I = [],
        z = (x, y) => 0.42 * (1 - (x / TW) ** 2 * 0.55 - (y / TH) ** 2 * 0.45) - 0.16;
      for (let j = 0; j <= NY; j++)
        for (let i = 0; i <= NX; i++) {
          const x = ((i / NX) * 2 - 1) * TW * 1.02,
            y = ((j / NY) * 2 - 1) * TH * 1.02;
          P.push(x, y, z(x, y));
          const e = 0.01,
            a = (z(x + e, y) - z(x - e, y)) / 2 / e,
            b = (z(x, y + e) - z(x, y - e)) / 2 / e,
            l = Math.hypot(a, b, 1);
          N.push(-a / l, -b / l, 1 / l);
        }
      for (let j = 0; j < NY; j++)
        for (let i = 0; i < NX; i++) {
          const a = i + j * (NX + 1);
          I.push(a, a + 1, a + NX + 2, a, a + NX + 2, a + NX + 1);
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
      g.setIndex(I);
      this.screen.geometry.dispose();
      this.screen.geometry = g;
    }
    const add = (g, m, cast = true) => {
      const o = new T.Mesh(g, m);
      o.castShadow = cast;
      o.receiveShadow = true;
      this.box.add(o);
      return o;
    };
    {
      const w = Math.max(VW, 10) * 1.2,
        h = VH * 1.1,
        s = new T.Shape(
          [
            [-w, -h],
            [w, -h],
            [w, h],
            [-w, h],
          ].map((p) => new T.Vector2(...p)),
        );
      s.holes.push(new T.Path(outline(TW + 0.1, TH + 0.1, r + 0.1).map((p) => new T.Vector2(...p))));
      add(new T.ShapeGeometry(s, 1), this.mPanel, false);
    }
    // the bezel: a moulded ring, rolled from the glass out to the paint
    {
      const prof = [
          [-0.16, -0.25],
          [-0.12, 0.02],
          [0.02, 0.2],
          [0.16, 0.31],
          [0.3, 0.335],
          [0.4, 0.29],
          [0.45, 0.18],
          [0.46, -0.02],
        ],
        P = [],
        I = [],
        n = 14,
        M = outline(1, 1, 0.5, n).length;
      for (const [o, z] of prof) for (const [x, y] of outline(TW + o, TH + o, r + o, n)) P.push(x, y, z);
      for (let a = 0; a < prof.length - 1; a++)
        for (let i = 0; i < M; i++) {
          const j = (i + 1) % M,
            q = a * M;
          I.push(q + i, q + M + i, q + j, q + j, q + M + i, q + M + j);
        }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setIndex(I);
      g.computeVertexNormals();
      const N = g.attributes.normal,
        C = g.attributes.position;
      let sum = 0;
      for (let i = 0; i < N.count; i++) sum += N.getZ(i);
      if (sum < 0) {
        g.setIndex(I.map((_, k) => I[k - (k % 3) + 2 - (k % 3)]));
        g.computeVertexNormals();
      }
      g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(C.count * 2), 2));
      add(g, this.mBlack);
    }
    // what is engraved on the paint
    {
      const c = document.createElement('canvas'),
        k = this.phone ? 70 : 90,
        W = VW * 1.1,
        H = VH * 1.06;
      c.width = W * k;
      c.height = H * k;
      const x = c.getContext('2d');
      x.setTransform(k, 0, 0, -k, c.width / 2 - cx * k, c.height / 2 + cy * k);
      x.strokeStyle = '#fff';
      x.lineCap = x.lineJoin = 'round';
      const draw = (s, cx, y, h, w = 0.028) => {
        x.lineWidth = w;
        for (const t of line(s, cx - wide(s, h) / 2, y, h)) {
          x.beginPath();
          t.p.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p));
          x.stroke();
        }
      };
      for (const q of knobs) {
        draw(q.label, q.x, q.y - q.r - (q.kind === 'knob' ? 0.5 : 0.62), 0.22);
        if (q.kind !== 'knob') continue;
        const n = q.steps || 10;
        for (let i = 0; i <= n; i++) {
          const a = ((225 - (270 * i) / n) * Math.PI) / 180,
            l = q.steps || i % 5 === 0 ? 0.2 : 0.12;
          x.lineWidth = 0.03;
          x.beginPath();
          x.moveTo(q.x + Math.cos(a) * (q.r + 0.16), q.y + Math.sin(a) * (q.r + 0.16));
          x.lineTo(q.x + Math.cos(a) * (q.r + 0.16 + l), q.y + Math.sin(a) * (q.r + 0.16 + l));
          x.stroke();
        }
      }
      const t = (this.print = new T.CanvasTexture(c));
      t.anisotropy = 8;
      const o = add(
        new T.PlaneGeometry(W, H),
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
          uniforms: { ...this.u, t: { value: t } },
          vertexShader:
            'varying vec2 vUv;varying vec3 W;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
          fragmentShader:
            this.lit +
            'uniform sampler2D t;varying vec2 vUv;varying vec3 W;void main(){float a=texture2D(t,vUv).a;if(a<.02)discard;vec3 c=vec3(.74,.78,.82);gl_FragColor=vec4(thrown(W,vec3(0.,0.,1.),c,1.,0.)*1.5+c*vec3(.030,.037,.048),a);}',
        }),
        false,
      );
      o.receiveShadow = false;
      o.position.set(cx, cy, 0.006);
    }
    // knobs: a fluted cap on a skirt, with a white line to read it by
    const flute = (r1, r0, h, n) => {
      const g = new T.CylinderGeometry(r1, r0, h, n * 4, 1),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getZ(i),
          a = Math.atan2(z, x),
          l = Math.hypot(x, z);
        if (l > r1 * 0.5) {
          const k = 1 - 0.05 * (0.5 + 0.5 * Math.cos(a * n));
          p.setX(i, x * k);
          p.setZ(i, z * k);
        }
      }
      const f = g.toNonIndexed();
      f.computeVertexNormals();
      return T.BufferGeometryUtils ? f : f;
    };
    for (const q of knobs) {
      const o = new T.Group();
      o.position.set(q.x, q.y, 0);
      this.box.add(o);
      const put = (g, m) => {
        const e = new T.Mesh(g, m);
        e.castShadow = e.receiveShadow = true;
        o.add(e);
        return e;
      };
      if (q.kind === 'knob') {
        const R = q.r,
          sk = turn(
            [
              [0, 0.3],
              [R * 0.82, 0.3],
              [R * 0.98, 0.14],
              [R, 0.02],
              [R, -0.02],
            ],
            48,
          );
        sk.rotateX(Math.PI / 2);
        put(sk, this.mBlack);
        const cap = flute(R * 0.66, R * 0.72, 0.75, 18);
        cap.rotateX(Math.PI / 2);
        cap.translate(0, 0, 0.62);
        put(cap, this.mBlack);
        const lid = turn(
          [
            [0, 0.07],
            [R * 0.5, 0.07],
            [R * 0.56, 0.04],
            [R * 0.58, 0],
          ],
          40,
        );
        lid.rotateX(Math.PI / 2);
        lid.translate(0, 0, 0.985);
        put(lid, this.mSteel);
        const ln = join([
          at(box(0.06, R * 0.28, 0.03), 0, R * 0.83, 0.24, -0.45),
          at(box(0.065, R * 0.44, 0.03), 0, R * 0.4, 1.045),
          at(box(0.06, 0.03, 0.42), 0, R * 0.672, 0.8),
        ]);
        put(ln, this.mWhite);
      }
      if (q.kind === 'switch') {
        const nut = turn(
          [
            [0.0, 0.13],
            [0.24, 0.13],
            [0.3, 0.1],
            [0.34, 0],
          ],
          6,
        );
        nut.rotateX(Math.PI / 2);
        put(nut, this.mSteel);
        const bat = turn(
          [
            [0, 1.0],
            [0.11, 0.97],
            [0.15, 0.88],
            [0.12, 0.5],
            [0.07, 0.0],
          ],
          24,
        );
        bat.rotateX(Math.PI / 2);
        const b = put(bat, this.mSteel);
        b.name = 'bat';
        b.position.z = 0.08;
        const holder = turn(
          [
            [0.17, 0.02],
            [0.21, 0.14],
            [0.27, 0.12],
            [0.3, 0],
          ],
          32,
        );
        holder.rotateX(Math.PI / 2);
        holder.translate(0.85, 0, 0);
        put(holder, this.mSteel);
        const jewel = new T.Mesh(
          new T.SphereGeometry(0.18, 24, 14, 0, TAU, 0, Math.PI / 2),
          new T.ShaderMaterial({
            uniforms: this.u,
            vertexShader:
              'varying vec3 n,W;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
            fragmentShader:
              'uniform vec3 uHue;uniform float uLamp;varying vec3 n,W;void main(){vec3 I=normalize(W-cameraPosition);float f=max(dot(-I,n),0.),k=.5+.5*sin(atan(n.y,n.x)*10.)*sin(f*9.);gl_FragColor=vec4(uHue*(.02+uLamp*(1.2+5.*pow(f,4.))*(.6+.7*k))+pow(max(dot(reflect(I,n),normalize(vec3(-.4,.7,.6))),0.),60.)*.3,1.);}',
          }),
        );
        jewel.rotation.x = Math.PI / 2;
        jewel.position.set(0.85, 0, 0.06);
        o.add(jewel);
      }
      if (q.kind === 'jack') {
        const g = turn(
          [
            [0.1, 0.12],
            [0.1, 0.62],
            [0.21, 0.62],
            [0.21, 0.5],
            [0.235, 0.5],
            [0.235, 0.12],
            [0.34, 0.12],
            [0.34, 0],
          ],
          28,
        );
        g.rotateX(Math.PI / 2);
        put(g, this.mSteel);
      }
      this.knob[q.id] = { ...q, o };
    }
    for (const [i, c] of (cables || []).entries()) {
      const pts = c.map((p) => V(...p)),
        p0 = pts[0];
      add(pipe(pts, 0.125, 12, 90), this.mRubber);
      const plug = at(can(0.255, 0.255, 0.62, 24), 0, 0, 0),
        boot = at(can(0.17, 0.22, 0.55, 24), 0, 0.5, 0);
      for (const [g, m] of [
        [plug, this.mSteel],
        [boot, this.mRubber],
      ]) {
        g.rotateX(Math.PI / 2);
        g.translate(p0.x, p0.y, p0.z - 0.75);
        add(g, m);
      }
    }
    // screws at the corners of the plate
    const S = [];
    for (const [x, y] of [
      [-VW / 2 + 0.42, VH / 2 - 0.42],
      [VW / 2 - 0.42, VH / 2 - 0.42],
      [-VW / 2 + 0.42, -VH / 2 + 0.42],
      [VW / 2 - 0.42, -VH / 2 + 0.42],
    ]) {
      const g = turn(
        [
          [0, 0.09],
          [0.13, 0.085],
          [0.2, 0.04],
          [0.21, 0],
        ],
        24,
      );
      g.rotateX(Math.PI / 2);
      g.translate(x + cx, y + cy, 0);
      S.push(g);
    }
    add(join(S), this.mSteel);
  }
  size(w, h, dpr) {
    const { look, cam } = this;
    look.size(w, h, dpr);
    cam.aspect = w / h;
    const k = look.H / this.VH;
    const W = Math.min(2048, Math.round(this.TW * 2 * k)),
      H = Math.min(2048, Math.round(this.TH * 2 * k));
    this.a.setSize(W, H);
    this.b.setSize(W, H);
    this.u.uLod.value = Math.log2(Math.max(W, H)) - 1.2;
    this.W = w;
    this.H = h;
  }
  aim(x, y, close = 1) {
    const d = (this.VH / 2 / Math.tan((12 * Math.PI) / 180)) * close;
    this.cam.position.set(x, y, d);
    this.cam.lookAt(this.lookX || 0, this.lookY || 0, 0);
    this.cam.updateProjectionMatrix();
    this.cam.updateMatrixWorld();
    this.d = d;
  }
  // one moment of the beam: fade what glows, then add this frame's light
  expose(loop, { sigma, fast, slow, tail, dt, power = 1 }) {
    const { look } = this,
      r = look.r,
      d = this.data;
    for (let i = 0, j = 0; i < loop.n; i++) {
      d[j++] = loop.fx[i];
      d[j++] = loop.fy[i];
      d[j++] = loop.z[i];
    }
    this.buf.needsUpdate = true;
    const k1 = Math.exp(-dt / fast),
      k2 = Math.exp(-dt / slow);
    this.fade.uniforms.t.value = this.a.texture;
    this.fade.uniforms.k.value.set(k1, k2);
    look.blit(this.fade, this.b);
    this.mBeam.uniforms.s.value = sigma;
    this.mBeam.uniforms.e.value.set((1 - k1) * power, (1 - k2) * tail * power);
    r.setRenderTarget(this.b);
    r.render(this.beamS, look.qc);
    [this.a, this.b] = [this.b, this.a];
    this.u.uPh.value = this.a.texture;
  }
  draw(t) {
    this.look.lens = {
      ...this.look.lens,
      focus: this.d - 0.1,
      blur: 1.6,
      exposure: 1.15,
      grain: 0.035,
      vignette: 0.55,
      ao: [0.9, 1, 90],
      sat: 1.04,
      glow: 0.8,
      low: [0.98, 1, 1.04],
    };
    this.look.time = t;
    this.u.uTime.value = t;
    this.scene.updateMatrixWorld();
    this.look.render(this.scene, this.cam);
  }
}
