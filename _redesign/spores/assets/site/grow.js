/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What each sea does when water touches it: vines, lanterns, puffballs, moths, glass. And the drops, the dust, and the rays that leap.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { V, Many, ball, join, mesh, paint, painted, pipe, sheet, turn } from './kit/geo.js';
import { Sprout, living } from './vines.js';
import { SEAS, GAP } from './sea.js';

export const seaAt = (x) => clamp(Math.floor(x / GAP + 0.5), 0, 4);
const QUAD = () => {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute(
    'position',
    new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
  );
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
};

// puffs of spores: thrown up, they slow down, spread and drift off. All worked out on the graphics card from where and when they started
export class Dust {
  constructor(w, n = 3000) {
    this.w = w;
    this.n = n;
    this.i = 0;
    this.lo = n;
    this.hi = 0;
    const g = QUAD();
    this.at = ['aP', 'aV', 'aC'].map((k) => {
      const t = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
      t.setUsage(T.DynamicDrawUsage);
      g.setAttribute(k, t);
      return t;
    });
    this.at[0].array.fill(-99);
    g.instanceCount = n;
    this.now = { value: 0 };
    this.air = { value: 1 };
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uNow: this.now, uSunD: w.look.U.uSunD },
      vertexShader:
        'attribute vec4 aP,aV,aC;uniform float uNow;uniform vec3 uSunD;varying vec2 vU;varying vec4 vK;void main(){vU=position.xy;float t=uNow-aP.w,life=abs(aC.w),q=t/life;if(t<0.||q>1.){gl_Position=vec4(9.);return;}float k=2.1,e=(1.-exp(-k*t))/k;vec3 p=aP.xyz+aV.xyz*e+vec3(-1.2*t*.6,-1.7*t*t*(aC.w<0.?1.6:.55),0.);vec4 v=viewMatrix*vec4(p,1.);float s=aV.w*(aC.w<0.?1.:.35+2.6*q);v.xy+=position.xy*s;gl_Position=projectionMatrix*v;float b=pow(max(dot(normalize(v.xyz),(viewMatrix*vec4(uSunD,0.)).xyz),0.),4.);vK=vec4(aC.rgb*(.7+1.6*b),(aC.w<0.?1.:.42*(1.-q))*smoothstep(1.,.8,q)*smoothstep(.5,2.,-v.z));}',
      fragmentShader:
        'varying vec2 vU;varying vec4 vK;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}void main(){float d=length(vU);if(d>1.)discard;float a=vK.a*(1.-d*d);if(vK.a<.9)a*=.55+.9*h(gl_FragCoord.xy);gl_FragColor=vec4(vK.rgb,a);}',
    });
    const o = (this.mesh = new T.Mesh(g, m));
    o.frustumCulled = false;
    o.renderOrder = 5;
    w.scene.add(o);
  }
  add(x, y, z, vx, vy, vz, size, life, c, grain = false) {
    const i = this.i;
    this.i = (i + 1) % this.n;
    const [P, B, C] = this.at.map((a) => a.array),
      k = i * 4;
    P[k] = x;
    P[k + 1] = y;
    P[k + 2] = z;
    P[k + 3] = this.now.value + Math.random() * 0.03;
    B[k] = vx;
    B[k + 1] = vy;
    B[k + 2] = vz;
    B[k + 3] = size;
    C[k] = c.r;
    C[k + 1] = c.g;
    C[k + 2] = c.b;
    C[k + 3] = grain ? -life : life;
    this.lo = Math.min(this.lo, i);
    this.hi = Math.max(this.hi, i + 1);
  }
  puff(x, y, z, n, power, c, size = 1) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU,
        r = Math.sqrt(Math.random()),
        up = 0.5 + Math.random(),
        g = i % 3 === 0;
      this.add(
        x + Math.cos(a) * r * size * 0.5,
        y,
        z + Math.sin(a) * r * size * 0.5,
        Math.cos(a) * r * power * 0.8,
        up * power * (1.5 - r),
        Math.sin(a) * r * power * 0.8,
        g ? 0.05 * size + Math.random() * 0.05 * size : size * (0.35 + 0.5 * Math.random()),
        g ? 1.2 + Math.random() : 1.6 + Math.random() * 1.6,
        c,
        g,
      );
    }
  }
  update(dt) {
    this.now.value += dt;
    if (this.hi > this.lo) {
      for (const t of this.at) {
        t.clearUpdateRanges();
        t.addUpdateRange(this.lo * 4, (this.hi - this.lo) * 4);
        t.needsUpdate = true;
      }
      this.lo = this.n;
      this.hi = 0;
    }
  }
}

// paper-thin round things lit from inside: lanterns and puffballs
function glow(w, { edge, heart, rib = 0, fuzz = 0, power = 1, key }) {
  return new T.ShaderMaterial({
    uniforms: {
      uE: { value: new T.Color(edge) },
      uH: { value: new T.Color(heart) },
      uSunD: w.look.U.uSunD,
      uP: { value: power },
      uT: w.time,
    },
    vertexShader:
      'varying vec3 vN,vV,vO;varying float vK;void main(){vec4 p=vec4(position,1.);vec3 n=normal;vK=.5;\n#ifdef USE_INSTANCING\nvK=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.23)))*437.5);p=instanceMatrix*p;n=mat3(instanceMatrix)*n;\n#endif\nvO=position;p=modelMatrix*p;vN=normalize(mat3(modelMatrix)*n);vV=normalize(cameraPosition-p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 vN,vV,vO;varying float vK;uniform vec3 uE,uH,uSunD;uniform float uP,uT;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}void main(){vec3 n=normalize(vN);float f=max(dot(n,vV),0.),a=atan(vO.x,vO.z);${fuzz ? 'if(f<.34*h(floor(vec2(a*40.,vO.y*40.))))discard;' : ''}vec3 c=mix(uE,uH,pow(f,${fuzz ? '.9' : '1.1'}));${rib ? `float r=abs(fract(a/6.28318*${rib}.)-.5);c*=mix(.62,1.,smoothstep(.0,.05,r))*mix(.86,1.,smoothstep(.0,.06,abs(fract(vO.y*5.5)-.5)));` : ''}c*=.9+.1*sin(uT*2.+vK*40.);c+=uE*pow(max(dot(-vV,uSunD),0.),3.)*(1.-f)*1.2;${fuzz ? 'c*=.72+.4*max(dot(n,uSunD),0.)+.25*n.y;' : ''}gl_FragColor=vec4(c*uP,1.);}`,
  });
}
export const pod = () =>
  turn(
    [
      [0, -0.86],
      [0.16, -0.84],
      [0.42, -0.74],
      [0.76, -0.46],
      [0.96, -0.14],
      [1, 0.06],
      [0.95, 0.28],
      [0.78, 0.54],
      [0.5, 0.74],
      [0.24, 0.82],
      [0.2, 0.92],
      [0.12, 0.95],
      [0, 0.96],
    ],
    48,
  );

// what runs off the letters: curtains that pour from their edges and lean with the wind, and single grains going down with them
export class Runs {
  constructor(w, sea, sky, edge, { few = false } = {}) {
    const r = rng(77),
      under = edge.filter((e) => e[3] > 0.55),
      any = edge.filter((e) => e[3] > -0.2),
      U = (this.u = { ...sea.u, uRise: { value: 0 }, uRun: { value: 1 } }),
      quad = (n, pick, jit) => {
        const g = QUAD();
        g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(n * 4), 4));
        g.setAttribute('aS', new T.InstancedBufferAttribute(new Float32Array(n * 2), 2));
        g.instanceCount = n;
        const a = g.attributes.aP.array,
          b = g.attributes.aS.array;
        for (let i = 0; i < n; i++) {
          const e = jit ? pick[Math.floor(r() * pick.length)] : pick[Math.floor((i / n) * pick.length)];
          a.set(
            [e[0] + (r() - 0.5) * jit, e[1] + (r() - 0.5) * jit * 0.4, e[2] + (r() - 0.2) * jit, r()],
            i * 4,
          );
          b.set([r(), e[3]], i * 2);
        }
        return g;
      };
    const head = `attribute vec4 aP;attribute vec2 aS;uniform float uClock,uRise,uRun,uAir;uniform vec3 uSunD,uSunC,uHorC,uL1,uL2;varying vec2 vU,vS;varying vec4 vC;uniform sampler2D tNear;uniform vec3 uWin;float G(vec2 p){return textureLod(tNear,(p-uWin.xy)/uWin.z+.5,0.).x;}vec3 L(vec3 d){return mix(uL1,uL2,.85)*(uSunC*(.42+1.1*pow(max(dot(d,(viewMatrix*vec4(uSunD,0.)).xyz),0.),3.))+uHorC*.55);}`,
      body = (vert, frag) =>
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          uniforms: U,
          vertexShader: head + vert,
          fragmentShader:
            'varying vec2 vU,vS;varying vec4 vC;uniform sampler2D tF;uniform float uClock,uRun;' + frag,
        });
    const veil = body(
      `void main(){vU=position.xy;float t=position.y*-.5+.5;vec3 p=aP.xyz;p.y+=uRise;float g=G(p.xz),len=min(mix(4.5,8.5,aS.x),max(p.y-g,0.)+.5);p.y-=t*len;p.x+=position.x*.42-uAir*(t*t*len*.38);vS=vec2(aP.x*.085+position.x*.036+aP.z*.05,t*len);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;vC=vec4(L(normalize(v.xyz)),smoothstep(.2,1.,aS.y)*(.4+.6*uRun)*step(g,p.y+.7));}`,
      `void main(){float w=texture2D(tF,vec2(vS.x*.21+uClock*.004,.3+uClock*.006)).r,n=texture2D(tF,vec2(vS.x*2.6,vS.y*.028-uClock*.21)).r,m=texture2D(tF,vec2(vS.x*7.,vS.y*.05-uClock*.34+.3)).b,t=vU.y*-.5+.5,a=smoothstep(.62-.40*uRun,1.02-.40*uRun,w*.75+n*.38)*smoothstep(.16,.72,n*.5+m*.5)*(1.-pow(abs(vU.x),4.))*smoothstep(0.,.05,t)*pow(1.-t,.8);gl_FragColor=vec4(vC.rgb*(.75+.5*m),a*vC.a*.85);}`,
    );
    const bead = body(
      `void main(){vU=position.xy;float rate=.34+.3*aS.x,q=fract(uClock*rate+aP.w),t=q/rate;vec3 p=aP.xyz;p.y+=uRise-.3*t-1.9*t*t;p.x-=uAir*(.5*t+1.3*t*t)*(.6+.8*aS.x);p.z+=(aS.x-.5)*t*1.2;float g=G(p.xz);vec4 v=viewMatrix*vec4(p,1.);float s=mix(.026,.062,aS.x*aS.x);v.xy+=vec2(position.x*s,position.y*s*(1.+t*1.2));gl_Position=projectionMatrix*v;vS=vec2(0.);vC=vec4(L(normalize(v.xyz)),step(aP.w*.97,uRun)*step(g,p.y)*smoothstep(0.,.05,q)*(1.-q)*.8);}`,
      'void main(){float d=dot(vU,vU);gl_FragColor=vec4(vC.rgb,vC.a*smoothstep(1.,.3,d));}',
    );
    this.group = new T.Group();
    for (const [n, m, p, k] of [
      [few ? Math.ceil(under.length / 2) : under.length, veil, under, 0],
      [few ? 300 : w.phone ? 900 : 2200, bead, any, 0.8],
    ]) {
      const o = new T.Mesh(quad(n, p, k), m);
      o.frustumCulled = false;
      o.renderOrder = 5;
      this.group.add(o);
    }
  }
}
export class Answers {
  constructor(w, sea, ship) {
    this.w = w;
    this.sea = sea;
    this.ship = ship;
    this.dust = new Dust(w, w.phone ? 1500 : 3200);
    this.col = SEAS.map((s) => new T.Color(s[1]).lerp(new T.Color(s[2]), 0.4));
    this.things = [];
    this.drops = [];
    this.count = 0;
    const r = rng(31);
    // one burst of vine, used again and again
    const s = new Sprout(71);
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU + r() * 0.5,
        l = k ? 0.55 + r() * 0.55 : 1.25,
        pts = [V(Math.cos(a) * 0.12, -0.4, Math.sin(a) * 0.12)];
      for (let i = 1; i <= 6; i++) {
        const q = i / 6,
          sw = a + q * (1.6 + r()) * (k % 2 ? 1 : -1),
          R = (k ? 0.75 : 0.18) * q * l;
        pts.push(V(Math.cos(sw) * R, q * l * 2.1 - (k ? q * q * 0.7 : 0), Math.sin(sw) * R));
      }
      const o = s.stem(pts, (t) => mix(0.075, 0.012, t), k * 0.02, 0.55 + r() * 0.15, {
        step: 0.16,
        sides: 5,
      });
      for (const [p, , t] of o)
        if (p.y > 0.05)
          for (let c = 0; c < 2; c++)
            s.leaf(
              p,
              V(r() - 0.5, r() * 0.5 - 0.2, r() - 0.5),
              V(r() - 0.5, 0.8, r() * 0.8),
              0.22 + r() * 0.26,
              t + 0.03 + r() * 0.06,
            );
      s.flower(o.at(-1)[0], V(r() - 0.5, 0.7, 0.6), 0.2 + r() * 0.1, 0.72 + r() * 0.1);
    }
    const N = (this.nv = w.phone ? 14 : 30),
      g = s.geometry(true);
    this.vP = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4);
    this.vQ = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4);
    g.setAttribute('iP', this.vP);
    g.setAttribute('iQ', this.vQ);
    g.instanceCount = N;
    const rot = 'float cs=cos(iQ.x),sn=sin(iQ.x);',
      lv = living(w, {
        head: 'attribute vec4 iP,iQ;uniform float uNow;',
        uniforms: { uNow: this.dust.now },
        life: '(iP.w>0.?clamp((uNow-iQ.y)/1.7,0.,1.1)*(1.-smoothstep(iQ.z-1.5,iQ.z,uNow-iQ.y)):-1.)',
        sway: 0.4,
        key: 'burst',
        turn: rot + 'objectNormal.xz=mat2(cs,sn,-sn,cs)*objectNormal.xz;',
        put: 'transformed.xz=mat2(cs,sn,-sn,cs)*transformed.xz;transformed=transformed*iP.w+iP.xyz;',
      });
    lv.d.onBeforeCompile = ((f) => (q) => {
      f(q);
      q.vertexShader = q.vertexShader.replace('void main() {', 'void main() {\n' + rot);
    })(lv.d.onBeforeCompile);
    const o = (this.vines = mesh(g, lv.m));
    o.customDepthMaterial = lv.d;
    o.frustumCulled = false;
    w.scene.add(o);
    this.vi = 0;
    this.vineEnd = -9;
    // vines that climb the ship
    const c = new Sprout(5),
      on = (x, y, z) => V(x, y, z);
    for (let k = 0; k < 9; k++) {
      const x0 = -7 + k * 1.65,
        sd = k % 3 === 1 || (w.narrow && x0 > -5.5 && x0 < 3.6) ? -1 : 1,
        hz = (x) =>
          2.35 * Math.pow(clamp(1 - Math.pow(Math.abs(x < 0 ? x * 0.86 : x) / 8.4, 2.5)), 0.62) + 0.14,
        pts = [
          on(x0 - 0.6, -1, sd * hz(x0) * 0.8),
          on(x0, 0.4, sd * (hz(x0) + 0.02)),
          on(x0 + 0.7, 1.4, sd * (hz(x0 + 0.7) + 0.06)),
          on(x0 + 0.5, 2.2, sd * hz(x0 + 0.5)),
          on(x0 + 1.1, 2.7 + r(), sd * (hz(x0 + 1.1) - 0.3)),
        ];
      const st = c.stem(pts, (t) => mix(0.13, 0.04, t), k * 0.02, 0.5, { step: 0.3, sides: 6 });
      for (const [p, , t] of st)
        for (let j = 0; j < 3; j++)
          c.leaf(
            p,
            V(r() - 0.5, r() * 0.6 - 0.35, sd * 0.4),
            V(r() - 0.5, 0.4, sd),
            0.34 + r() * 0.4,
            t + 0.03 + r() * 0.08,
          );
    }
    {
      const helix = (R, y0, y1, turns, ph, th, x) => {
        const pts = [];
        for (let i = 0; i <= 14; i++) {
          const q = i / 14,
            a = ph + q * turns * TAU;
          pts.push(V(x + Math.cos(a) * R, mix(y0, y1, q), Math.sin(a) * R));
        }
        const st = c.stem(pts, (t) => mix(th, 0.03, t), 0.3, 0.95, { step: 0.3, sides: 6 });
        for (const [p, , t] of st) {
          for (let j = 0; j < 2; j++)
            c.leaf(
              p,
              V(p.x - x + r() * 0.3 - 0.15, r() * 0.4 - 0.2, p.z + 0.2),
              V(r() - 0.5, 0.3, 1),
              0.34 + r() * 0.38,
              t + 0.02 + r() * 0.05,
            );
          if (r() < 0.1) c.flower(p, V(p.x - x, 0.2, Math.abs(p.z) + 0.2), 0.24, t + 0.06);
        }
      };
      helix(0.36, 1.4, 3.2, 0.9, 0, 0.12, 1.5);
      helix(0.4, 1.4, 3.2, -0.7, 2, 0.09, 1.5);
      helix(0.34, 12.6, 16.7, 1.6, 0, 0.1, 1.5);
      helix(0.36, 12.8, 16.2, -1.2, 2, 0.08, 1.5);
    }
    this.uClimb = { value: 0 };
    this.climb = 0;
    const cl = living(w, {
        life: 'uClimb',
        head: 'uniform float uClimb;',
        uniforms: { uClimb: this.uClimb },
        sway: 0.04,
        key: 'climb',
      }),
      co = (this.climber = mesh(c.geometry(), cl.m));
    co.customDepthMaterial = cl.d;
    co.frustumCulled = false;
    ship.group.add(co);
    // lanterns, puffballs and their stalks, glass
    const P = pod(),
      n = w.phone ? 40 : 90;
    this.paper = glow(w, { edge: '#ea6204', heart: '#ffdc94', rib: 14, power: 1.12 });
    this.lights = new Many(P, this.paper, n, { shadow: false, receive: false });
    this.fluff = glow(w, { edge: '#ff8fa0', heart: '#ffe9dc', fuzz: 1, power: 1.05 });
    this.puffs = new Many(ball(1, 40, 26), this.fluff, n, { receive: false });
    const stalk = turn(
      [
        [0.1, 0],
        [0.05, 0.3],
        [0.035, 0.7],
        [0.05, 1],
      ],
      8,
    );
    this.stalks = new Many(paint(stalk, '#ffc9c0', 0.8), painted({ key: 'stalk' }), n);
    const sp = turn(
      [
        [0, 0],
        [1, 0],
        [0.92, 0.5],
        [0.72, 0.82],
        [0, 1],
      ].map((p) => [p[0] * 0.1, p[1]]),
      6,
    ).toNonIndexed();
    sp.computeVertexNormals();
    this.glassM = new T.MeshPhysicalMaterial({
      color: '#cfeff2',
      roughness: 0.06,
      metalness: 0.1,
      clearcoat: 1,
      envMapIntensity: 1.9,
      emissive: '#7fd6e0',
      emissiveIntensity: 0.16,
      flatShading: true,
    });
    this.glass = new Many(sp, this.glassM, w.phone ? 160 : 420);
    for (const m of [this.lights, this.puffs, this.stalks, this.glass]) w.scene.add(m.mesh);
    this.water = new Many(
      turn(
        [
          [0, -0.5],
          [0.32, -0.36],
          [0.42, -0.12],
          [0.34, 0.16],
          [0.14, 0.5],
          [0, 0.95],
        ],
        14,
      ),
      new T.MeshPhysicalMaterial({
        color: '#dff4ff',
        roughness: 0.03,
        metalness: 0.2,
        envMapIntensity: 2.4,
        emissive: '#9fd8ff',
        emissiveIntensity: 0.35,
      }),
      60,
      { receive: false },
    );
    w.scene.add(this.water.mesh);
    this.moths();
    this.leapers();
  }
  moths() {
    // spores that would rather be moths, and follow whatever you're holding
    const w = this.w,
      n = (this.mn = w.phone ? 170 : 420),
      g = new T.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new T.BufferAttribute(
        new Float32Array([
          0, 0, -0.3, 1, 0, -0.75, 0.85, 0, 0.1, 0.55, 0, 0.75, 0, 0, 0.35, 0, 0, -0.3, -1, 0, -0.75, -0.85,
          0, 0.1, -0.55, 0, 0.75, 0, 0, 0.35,
        ]),
        3,
      ),
    );
    g.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 5, 7, 6, 5, 8, 7, 5, 9, 8]);
    this.mA = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.mB = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    g.setAttribute('iP', this.mA);
    g.setAttribute('iV', this.mB);
    g.instanceCount = 0;
    this.mg = g;
    this.uMoth = { value: 1 };
    const m = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { uT: w.time, uGlow: this.uMoth },
      vertexShader:
        'attribute vec4 iP,iV;uniform float uT;varying vec2 vU;varying float vF;void main(){vec3 f=normalize(iV.xyz+vec3(0.,.001,0.)),r=normalize(cross(vec3(0.,1.,0.),f)+1e-4),u=cross(f,r);float a=sin(uT*mix(17.,26.,iV.w)+iV.w*50.)*.95+.35;vec3 p=position;float s=sign(p.x);p=vec3(s*abs(p.x)*cos(a),abs(p.x)*sin(a),p.z);vU=position.xz;vF=a;vec3 q=iP.xyz+(r*p.x+u*p.y+f*p.z)*iP.w;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',
      fragmentShader:
        'varying vec2 vU;varying float vF;uniform float uGlow;void main(){float d=length(vU-vec2(sign(vU.x)*.58,-.18)),e=length(vU*vec2(.8,1.));vec3 c=mix(vec3(.22,.26,1.1),vec3(.75,.85,1.8),smoothstep(.9,.2,e));c=mix(c,vec3(2.2,1.7,1.1),smoothstep(.16,.12,d));c*=.7+.5*vF;gl_FragColor=vec4(c*uGlow,1.);}',
    });
    const o = new T.Mesh(g, m);
    o.frustumCulled = false;
    w.scene.add(o);
    this.mothList = [];
    this.lure = V();
    this.lured = 0;
  }
  leapers() {
    // rays: they live in the spores and jump clear of them
    const w = this.w,
      g = sheet(40, 14, (a, b) => {
        const x = a * 2 - 1,
          W = Math.abs(x),
          lead = 0.62 - 0.1 * W - 0.72 * W * W + 0.1 * Math.exp(-(((W - 0.13) / 0.05) ** 2)),
          back = -0.5 + 0.3 * Math.pow(W, 0.55);
        return [
          x * 1.55,
          0.17 * Math.exp(-((W / 0.17) ** 2)) * Math.sin(Math.PI * clamp(b * 0.94 + 0.04)) + 0.02,
          mix(back, Math.max(back, lead), b),
        ];
      }),
      t = pipe([V(0, 0, -0.4), V(0, 0.02, -1.2), V(0, 0, -2.3)], (q) => mix(0.045, 0.006, q), 5, 8),
      P = join([paint(g, '#ffffff', 0.4), paint(t, '#cccccc', 0.6)]);
    this.rayM = painted({
      key: 'ray',
      side: T.DoubleSide,
      vhead: 'uniform float uTime;',
      uniforms: { uTime: w.time },
      vert: 'float wx=abs(position.x);float fl=sin(uTime*3.+vK*30.-wx*1.5);transformed.y+=wx*wx*.40*fl+.10*wx;transformed.x*=1.-.07*wx*abs(fl);',
      frag: '{vec2 q=vec2(abs(vO.x),vO.z);float sp=smoothstep(.13,.08,length(fract(q*3.3+vec2(.2,.1))-.5))*smoothstep(.15,.4,q.x)*smoothstep(1.4,1.,q.x),tip=smoothstep(.5,1.5,q.x);vec3 top=mix(vec3(.015,.045,.055),vec3(.03,.16,.15),tip)+sp*vec3(.45,.75,.55),low=mix(vec3(.55,.60,.48),vec3(.05,.22,.20),tip);diffuseColor.rgb=gl_FrontFacing?low:top;}pr=.38;pm=0.;glowC=vec3(.02,.12,.09)*smoothstep(.3,1.5,abs(vO.x));',
    });
    this.rays = new Many(P, this.rayM, 5);
    w.scene.add(this.rays.mesh);
    this.leap = Array.from({ length: w.phone ? 3 : 5 }, (_, i) => ({ t: -1 - i * 2.1, i }));
  }
  /* a drop of water at x, z; from is where it falls from */
  drop(x, z, high = 24, wait = 0) {
    const cap = this.w.few ? 48 : 96;
    if (this.drops.length >= cap) this.drops.shift();
    this.drops.push({ x, z, y: high, v: 6, wait });
  }
  erupt(x, z, big = 1, kind = seaAt(x)) {
    const { w, sea, ship, dust } = this,
      y = sea.at(x, z),
      now = dust.now.value;
    sea.splash(x, z, 1.3 * big, 0.55 * big);
    dust.puff(x, y, z, Math.round(34 * big), 4.2 * Math.sqrt(big), this.col[kind], 0.9 * big);
    this.count++;
    const near = Math.hypot(x - ship.x, (z - ship.z) * 1.4) < 13;
    if (kind === 0) {
      const i = this.vi++ % this.nv,
        k = i * 4;
      this.vP.array.set([x, y - 0.2, z, (2.4 + w.rand() * 1.6) * big], k);
      this.vQ.array.set([w.rand() * TAU, now, 16 + w.rand() * 8, 0], k);
      this.vP.needsUpdate = this.vQ.needsUpdate = true;
      this.vines.geometry.instanceCount = Math.min(this.nv, this.vi);
      this.vineEnd = now + 25;
      if (near) this.climb = Math.max(this.climb, 1.15);
    }
    if (kind === 1)
      for (let i = 0; i < 4 * big; i++)
        this.things.push({
          k: 'light',
          x: x + (w.rand() - 0.5) * 3 * big,
          z: z + (w.rand() - 0.5) * 3 * big,
          y,
          t: -i * 0.16,
          s: 0.5 + w.rand() * 0.75,
          ph: w.rand() * 9,
          end: 17,
        });
    if (kind === 2)
      for (let i = 0; i < 3 * big; i++)
        this.things.push({
          k: 'puff',
          x: x + (w.rand() - 0.5) * 4.4 * big,
          z: z + (w.rand() - 0.5) * 4.4 * big,
          y,
          t: -i * 0.12,
          s: 1.1 + w.rand() * 1.5,
          h: 0.8 + w.rand() * 2.4,
          ph: w.rand() * 9,
          end: 13,
          under: near,
        });
    if (kind === 2 && near) ship.up = Math.max(ship.up || 0, 7);
    if (kind === 3) {
      for (let i = 0; i < 26 * big; i++)
        if (this.mothList.length < this.mn)
          this.mothList.push({
            p: V(x + (w.rand() - 0.5), y + w.rand(), z + (w.rand() - 0.5)),
            v: V((w.rand() - 0.5) * 6, 5 + w.rand() * 6, (w.rand() - 0.5) * 6),
            s: 0.1 + w.rand() * 0.13,
            r: w.rand(),
          });
        else {
          const m = this.mothList[Math.floor(w.rand() * this.mn)];
          m.p.set(x, y, z);
          m.v.set((w.rand() - 0.5) * 6, 7, (w.rand() - 0.5) * 6);
        }
    }
    if (kind === 4)
      for (let i = 0, n = Math.round(9 * big); i < n; i++) {
        const a = (i / n) * TAU + w.rand(),
          l = i ? 0.5 + w.rand() * 0.6 : 0.1;
        this.things.push({
          k: 'glass',
          x: x + Math.cos(a) * 0.4 * l,
          z: z + Math.sin(a) * 0.4 * l,
          y: y - 0.3,
          t: -i * 0.02,
          d: V(Math.cos(a) * l, 1, Math.sin(a) * l).normalize(),
          s: (2.4 + w.rand() * 3.4) * big * (i ? 0.75 : 1.3),
          end: 24,
        });
      }
    const keep = this.w.few ? 245 : 700;
    if (this.things.length > keep) this.things.splice(0, this.things.length - keep);
  }
  update(dt, u) {
    const { w, sea, ship, dust } = this,
      t = w.t,
      A = sea.air;
    dust.update(dt);
    this.vines.visible = dust.now.value < this.vineEnd;
    if (!this.vines.visible) this.vi = 0;
    this.water.clear();
    for (const d of this.drops) {
      if ((d.wait -= dt) > 0) continue;
      d.v += 26 * dt;
      d.y -= d.v * dt;
      const y = sea.at(d.x, d.z);
      if (d.y <= y) {
        d.done = 1;
        this.erupt(d.x, d.z, d.big || 1);
      } else this.water.put(d.x, d.y, d.z, 0, 0, 0, 0.3, 0.3 + d.v * 0.012, 0.3);
    }
    if (this.drops.length) this.drops = this.drops.filter((d) => !d.done);
    this.water.done();
    this.climb = Math.max(
      0,
      this.climb -
        dt * (u < 0.6 || (Math.abs(u - 2) < 0.7 && w.cannon?.kind === 0 && w.cannon.t > 0) ? 0.05 : 0.45),
    );
    this.uClimb.value += (Math.min(1.15, this.climb * 1.4) - this.uClimb.value) * Math.min(1, dt * 1.1);
    this.climber.visible = this.uClimb.value > 0.01;
    const L = this.lights.clear(),
      P = this.puffs.clear(),
      S = this.stalks.clear(),
      G = this.glass.clear(),
      back = (x) => (x < 0 ? 0 : x > 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2);
    if (this.things.length) this.things = this.things.filter((o) => (o.t += dt) < o.end);
    for (const o of this.things) {
      if (o.t < 0) continue;
      const out = smooth(o.end, o.end - 1.2, o.t);
      if (o.k === 'light') {
        o.y += dt * (o.t < 0.9 ? 0.5 : 1.1 + o.s * 0.8) * (0.4 + 0.6 * A);
        o.x -= dt * 0.5 * A;
        const s = o.s * back(o.t / 1.1) * out;
        L.put(
          o.x + 0.3 * Math.sin(t * 0.8 + o.ph),
          o.y,
          o.z,
          0.08 * Math.sin(t + o.ph),
          o.ph,
          0.08 * Math.cos(t * 0.9 + o.ph),
          s,
        );
      } else if (o.k === 'puff') {
        const g = back(o.t / 0.8),
          y = sea.at(o.x, o.z),
          s = o.s * g * out * (1 + 0.04 * Math.sin(t * 2 + o.ph)),
          h = o.h * Math.min(1, o.t * 2) * out;
        o.x -= dt * 0.35 * A;
        P.put(o.x + 0.1 * Math.sin(t + o.ph), y + h + s * 0.8, o.z, 0, o.ph, 0, s, s * 0.94, s);
        S.put(o.x, y - 0.3, o.z, 0, 0, 0, 1.6, h + 0.6, 1.6);
      } else {
        const g = 1 - Math.exp(-o.t * 7),
          s = o.s * g * out;
        G.aim(o.x, o.y, o.z, 0, 0, 1, 1);
        const q = Q.setFromUnitVectors(UP, o.d);
        M.compose(W.set(o.x, o.y, o.z), q, W2.set(o.s * 0.8, s, o.s * 0.8));
        G.set(G.mesh.count - 1, M);
      }
    }
    for (const m of [L, P, S, G]) m.done();
    ship.up = Math.max(0, (ship.up || 0) - dt);
    ship.lift += ((ship.up > 0 ? 2.6 : 0) - ship.lift) * Math.min(1, dt * (ship.up > 0 ? 1.4 : 0.9));
    if (ship.up > 0)
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU,
          s = 1.35 * clamp(ship.lift / 1.6),
          c = Math.cos(ship.yaw),
          q = -Math.sin(ship.yaw),
          X = Math.cos(a) * 6.2,
          Z = Math.sin(a) * 2.1;
        this.puffs.put(
          ship.x + c * X - q * Z,
          ship.y - 1.35 + 0.1 * Math.sin(t * 2 + i),
          ship.z + q * X + c * Z,
          0,
          a,
          0,
          s,
        );
      }
    this.puffs.done();
    // moths
    const a = this.mA.array,
      b = this.mB.array,
      n = this.mothList.length;
    if (n) {
      const c = this.lure;
      for (let i = 0; i < n; i++) {
        const m = this.mothList[i],
          p = m.p,
          v = m.v,
          k = i * 4,
          R = 0.6 + m.r * 2.6 * (this.spread || 1),
          h = i * 2.4 + t * (1.4 + m.r);
        const tx = c.x + Math.cos(h) * R,
          ty = c.y + Math.sin(h * 1.31 + m.r * 9) * R * 0.6,
          tz = c.z + Math.sin(h) * R * 0.8;
        v.x += ((tx - p.x) * 3.2 - v.x * 1.7) * dt;
        v.y += ((ty - p.y) * 3.2 - v.y * 1.7) * dt;
        v.z += ((tz - p.z) * 3.2 - v.z * 1.7) * dt;
        const l = v.length();
        if (l > 26) v.multiplyScalar(26 / l);
        p.addScaledVector(v, dt);
        if (this.back != null && p.z > this.back) {
          p.z = this.back;
          v.z = -Math.abs(v.z) * 0.5;
        }
        a[k] = p.x;
        a[k + 1] = p.y;
        a[k + 2] = p.z;
        a[k + 3] = m.s;
        b[k] = v.x;
        b[k + 1] = v.y * 0.5;
        b[k + 2] = v.z;
        b[k + 3] = m.r;
      }
      this.mA.needsUpdate = this.mB.needsUpdate = true;
    }
    this.mg.instanceCount = u > 2.4 && u < 3.7 ? n : 0;
    // rays
    this.rays.clear();
    for (const o of this.leap) {
      o.t += dt * A * 0.42;
      if (o.t < 0) continue;
      if (!o.on) {
        o.on = 1;
        const name = u < 0.55,
          far = 24 + w.rand() * 46;
        o.x = name ? (w.narrow ? 34 + w.rand() * 14 : 26 + w.rand() * 14) : ship.x + (w.rand() - 0.2) * 60;
        o.z = name ? (w.narrow ? ship.z - 10 + w.rand() * 50 : 30 + w.rand() * 18) : ship.z - far;
        o.d = name ? -1 : w.rand() < 0.7 ? 1 : -1;
        o.h = name ? 3 + w.rand() * 2 : 5 + w.rand() * 6;
        o.l = 15 + w.rand() * 10;
        o.s = 2.2 + w.rand() * 1.8;
        this.spray(o.x, o.z, o.s);
      }
      const q = o.t;
      if (q >= 1) {
        this.spray(o.x + o.d * o.l, o.z, o.s);
        o.on = 0;
        o.t = -1.2 - w.rand() * 4;
        continue;
      }
      const y0 = sea.at(o.x, o.z) - 1,
        y = y0 + 4 * o.h * q * (1 - q),
        vy = 4 * o.h * (1 - 2 * q);
      this.rays.aim(o.x + o.d * o.l * q, y, o.z, o.d * o.l, vy, 0, o.s, 0, 1, 0.35);
    }
    this.rays.done();
    // two plumes at the bow, and a little smoke of spores off the crests
    const go = ship.go * A;
    if (go > 0.05 && ship.lift < 1) {
      const c = Math.cos(ship.yaw),
        s = -Math.sin(ship.yaw),
        col = this.col[seaAt(ship.x)];
      this.owed = (this.owed || 0) + dt * go * (w.phone ? 34 : 76);
      while (this.owed > 1) {
        this.owed--;
        const sd = Math.random() < 0.5 ? 1 : -1,
          X = 6.2 + Math.random() * 1.6,
          Z = sd * (1.1 + (7.8 - X) * 0.7),
          g = Math.random() < 0.55;
        dust.add(
          ship.x + c * X - s * Z,
          sea.at(ship.x + c * X, ship.z + s * X) + 0.1,
          ship.z + s * X + c * Z,
          -s * sd * 2.2 - 1.5,
          (1.6 + Math.random() * 2.6) * go,
          c * sd * (1.6 + Math.random() * 2),
          g ? 0.035 + Math.random() * 0.04 : 0.22 + Math.random() * 0.3,
          g ? 0.9 : 1.3 + Math.random() * 0.7,
          col,
          g,
        );
      }
    }
  }
  spray(x, z, s) {
    const y = this.sea.at(x, z);
    this.dust.puff(x, y, z, 22, 4 + s, this.col[seaAt(x)], s * 0.7);
  }
}
const M = new T.Matrix4(),
  Q = new T.Quaternion(),
  UP = V(0, 1, 0),
  W = V(),
  W2 = V();
