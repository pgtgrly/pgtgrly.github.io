/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything in the court that is not building: the bomb and its blocks, the fires, and the animals.
import * as T from './kit/three.min.js';
import { clamp, mix, smooth, rng, TAU } from './kit/shape.js';
import { V, at, ball, turn, pipe, sheet, join } from './kit/geo.js';
import { bomb } from './kit/studio.js';
import { robot, fetch, frozen } from './kit/mascot.js';
import { S, solid, plate, LIGHT } from './stone.js';
import { XM, XT, XH, Y0, POOL } from './court.js';
import { slab } from './plates.js';
import { whole } from './lots.js';
import { CELL } from './signs.js';
import { tiles } from './speller.js';
const u = (value) => ({ value }),
  P = (g, c, ro = 0.6, glow = 0) => {
    const n = g.attributes.position.count,
      k = new T.Color(c),
      C = new Float32Array(n * 3),
      M = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      C[i * 3] = k.r;
      C[i * 3 + 1] = k.g;
      C[i * 3 + 2] = k.b;
      M[i * 3] = ro;
      M[i * 3 + 1] = glow;
    }
    g.setAttribute('color', new T.BufferAttribute(C, 3));
    g.setAttribute('aM', new T.BufferAttribute(M, 3));
    return g;
  };
const egg = (x, y, z, s, c, ro = 0.6, rx = 0, ry = 0, rz = 0, f = 20) =>
  P(at(ball(1, f, Math.round(f * 0.7)), x, y, z, rx, ry, rz, s), c, ro);
const GRAIN =
  'vec3 rc,rn;float rp;rock(vP*1.7+3.,g,rc,rn,rp);g=normalize(g+rn*.35);c*=mix(.62,1.12,rp)*mix(.8,1.1,vn(vP*6.));';

export function beasts(C, { tall, soft }) {
  const { add, scene, chisel } = C,
    R = rng(77),
    out = {},
    k0 = tall ? 0.8 : 1,
    top = tall ? 0.645 : 0.65,
    group = (name, parts, z = 0) => {
      const g = new T.Group();
      g.name = name;
      g.position.z = z;
      for (const m of parts) {
        scene.remove(m);
        g.add(m);
      }
      scene.add(g);
      return g;
    };
  /* the bomb: polished black stone on a pillar, its spark a six-armed star of shell */
  const b = bomb({ fine: 0.8 }),
    mBomb = solid(),
    glowU = u(0),
    mStar = solid({
      uniforms: { uHot: glowU },
      frag: 'rough=.3;',
      vhead: 'uniform float uHot;',
      vert: 'vM.y=.16+uHot;',
    });
  const bombG = group('bomb', [
    add(
      'bBody',
      join([
        P(b.body, '#0b0c0f', 0.16),
        P(b.cap, '#26272c', 0.3),
        P(b.fuse, '#8a6a3c', 0.8),
        P(b.crack, '#f0e8d4', 0.5),
      ]),
      mBomb,
      { plain: 0.06 },
    ),
    add('bStar', P(b.star, '#ffe9bd', 0.3), mStar),
  ]);
  const br = 0.3 * k0;
  bombG.scale.setScalar(br);
  bombG.position.set(XM + 0.02, top + br * 0.97, 1.1);
  bombG.rotation.y = -0.28;
  out.bomb = bombG;
  out.star = glowU;
  /* the blocks, cut and painted in gold and white */
  const TILE = (c) =>
      `uniform vec2 uSize;void main(){vec2 p=(vUv-.5)*uSize,q=vUv;float E=-bx(p,uSize*.5-.004,.05),h=.030*sqrt(clamp(E/.05,0.,1.)),m=0.;vec2 o=sg(${c}.,(q-.5)/.80+.5);h+=.034*o.x;if(o.x>.05)m=1.;gl_FragColor=vec4(h-.018,m,0.,1.);}`,
    side = 0.44 * k0 * Math.min(1, 5 / Math.max(1, tiles.length)), // five stand side by side; more of them are cut smaller
    gold = [0.8, 0.42, 0.045],
    white = [0.8, 0.74, 0.6];
  out.blocks = tiles.map(({ letter: c, late }, i) => {
    const map = chisel.plate(
        256,
        256,
        TILE(CELL.letter[c] ?? CELL.flower),
        { uSize: { value: new T.Vector2(0.44, 0.44) } },
        0.9,
      ),
      m = plate(map, 0.44, 0.44, {
        steps: soft ? 8 : 12,
        wash: i % 2 ? white : gold,
        wash2: i % 2 ? white : gold,
        paint: 1.9,
        moss: 0,
        ink: [0.008, 0.03, 0.16],
      }),
      x = add('tile' + i, slab(0.44, 0.44, 0.4, 56, 56), m);
    x.scale.setScalar(side / 0.44);
    x.visible = !late;
    return x;
  });
  out.side = side;
  /* Botch and Fetch, carved in stone and painted: orange, cream and the old blue */
  const cut = (puppet, x, z, size, turn) => {
      const g = at(frozen(puppet), 0, 0, 0, 0, turn).scale(size, size, size).translate(x, 0, z),
        M = g.attributes.aM;
      for (let k = 0; k < M.count; k++) M.setXYZ(k, Math.max(0.5, M.getX(k)), M.getZ(k) * 0.35, 0); // rough, then how much it shines by itself
      return g;
    },
    two = add(
      'crew',
      join([
        cut(
          robot({ mug: false, skin: { shell: '#c9561d', light: '#e8b45a', dark: '#7a2f14' } }).pose('cheer', {
            snap: true,
          }),
          -0.13,
          0,
          0.27,
          0.1,
        ),
        cut(
          fetch({ skin: { body: '#1f5f8f', ear: '#1f5f8f', tail: '#1f5f8f' } }).pose('sit', { snap: true }),
          0.33,
          0.02,
          0.27,
          -0.5,
        ),
      ]),
      solid({
        frag: 'vec3 rc,rn;float rp;rock(vP*2.3,g,rc,rn,rp);if(rough>.4){g=normalize(g+rn*.42);c*=mix(.62,1.06,rp)*(.78+.4*fb(vP*14.));c=mix(c,vec3(.46,.41,.32),smoothstep(.57,.70,fb(vP*11.+2.))*.75);}',
      }),
      { plain: 0.014 },
    );
  two.scale.setScalar(k0);
  two.position.set(XM + 0.02, top, 1.1);
  two.rotation.y = -0.2;
  two.visible = false;
  out.crew = two;
  /* chips of stone thrown by the bang, and the tooth that comes off */
  const n = 46,
    chips = new T.InstancedMesh(
      P(at(new T.IcosahedronGeometry(1, 0), 0, 0, 0, 0, 0, 0, [1, 0.7, 0.85]), '#a08f70', 0.85),
      solid({ frag: GRAIN }),
      n,
    );
  chips.geometry.computeVertexNormals();
  chips.name = 'chips';
  chips.lit = chips.material;
  chips.casts = false;
  chips.frustumCulled = false;
  chips.visible = false;
  scene.add(chips);
  C.all.push(chips);
  out.chips = chips;
  out.fling = [...Array(n)].map((_, i) => {
    const a = R() * TAU,
      s = i ? 1.2 + R() * 3.4 : 2.2;
    return {
      v: V(Math.cos(a) * s * 0.8, 1.6 + R() * 3.4, 0.6 + Math.abs(Math.sin(a)) * s * 0.7),
      r: i ? 0.012 + R() ** 3 * 0.06 : 0.1,
      w: V(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(22),
    };
  });
  /* two clay bowls of copal, lit at dusk */
  const bowl = turn(
      [
        [0, 0],
        [0.17, 0],
        [0.19, 0.03],
        [0.12, 0.1],
        [0.1, 0.22],
        [0.16, 0.32],
        [0.29, 0.42],
        [0.33, 0.56],
        [0.31, 0.57],
        [0.26, 0.45],
        [0, 0.42],
      ],
      32,
    ),
    spots = [0, 1].map((i) => V(tall ? [XM - 1.62, XM + 1.78][i] : [-4.45, 4.75][i], 0.0, 2.55));
  out.bowls = spots;
  const clay = '#8f4a2c',
    bg = join(
      spots.flatMap((p) => [
        P(at(bowl.clone(), p.x, p.y + 0.03, p.z, 0, 0, 0, 1.25), clay, 0.8),
        ...[0, 1, 2, 3, 4, 5, 6].map((k) =>
          egg(
            p.x + Math.cos(k * 0.9) * 0.385,
            0.72,
            p.z + Math.sin(k * 0.9) * 0.385,
            [0.034, 0.034, 0.034],
            '#d8c9a2',
            0.7,
            0,
            0,
            0,
            10,
          ),
        ),
        ...[0, 1, 2, 3, 4].map((k) =>
          egg(
            p.x + (R() - 0.5) * 0.3,
            0.6 + R() * 0.03,
            p.z + (R() - 0.5) * 0.3,
            [0.08, 0.06, 0.07],
            '#1b130e',
            0.9,
            R(),
            R(),
            0,
            8,
          ),
        ),
      ]),
    );
  add(
    'bowls',
    bg,
    solid({ frag: GRAIN + 'if(vP.y>.62&&vP.y<.68)c=mix(c,vec3(.03,.16,.20),step(.0,sin(vP.x*46.))*.8);' }),
    { plain: 0.03 },
  );
  const FL = (w, h, frag, add1, un) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h, 1, 1).translate(0, h / 2, 0),
      new T.ShaderMaterial({
        uniforms: { ...S, ...un },
        transparent: true,
        depthWrite: false,
        blending: add1 ? T.CustomBlending : T.NormalBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneFactor,
        vertexShader:
          'varying vec2 vU;varying float vI;void main(){vU=uv;vI=modelMatrix[3].x;vec4 q=viewMatrix*vec4(modelMatrix[3].xyz,1.);q.x+=position.x;q.y+=position.y;gl_Position=projectionMatrix*q;}',
        fragmentShader: `${LIGHT}varying vec2 vU;varying float vI;uniform float uOn;${frag}`,
      }),
    );
    m.frustumCulled = false;
    m.renderOrder = 59;
    scene.add(m);
    return m;
  };
  const on = (out.fire = u(0));
  out.airy = spots.flatMap((p) => {
    const f = FL(
        0.62,
        1.05,
        'void main(){vec2 p=vec2((vU.x-.5)*2.,vU.y);float t=uT*1.7+vI*9.;p.x+=(vn(vec3(p.x*1.5,p.y*2.6-t,vI))-.5)*.95*p.y;float w=.52*pow(max(1.-p.y,0.),.75)*smoothstep(-.02,.16,p.y),d=abs(p.x)/max(w,.001),n=vn(vec3(p.x*3.,p.y*4.-t*1.6,vI+4.));float a=smoothstep(1.,.25,d+n*.55*p.y*1.6);vec3 c=mix(vec3(2.4,.42,.05),vec3(6.,2.9,.65),smoothstep(.35,.95,a))*a;c+=vec3(.05,.10,.5)*smoothstep(.12,.0,p.y)*a;gl_FragColor=vec4(c*uOn*1.5,1.);}',
        true,
        { uOn: on },
      ),
      s = FL(
        1.5,
        4.4,
        'void main(){vec2 p=vU;float t=uT*.16+vI;float dr=(fb(vec3(vI,p.y*2.2-t*2.,t))-.5)*.55*p.y;float x=(p.x-.5-dr)*2.,w=.06+.42*p.y;float n=fb(vec3(x*2.2/w*.5,p.y*5.-t*7.,t*2.));float a=smoothstep(1.,.1,abs(x)/w)*smoothstep(.0,.10,p.y)*smoothstep(1.,.35,p.y)*smoothstep(.32,.72,n);vec3 c=uSky*.55+uFireC*.07*(1.-p.y)*uOn+uSunC*.030;gl_FragColor=vec4(c,a*.26*uOn);}',
        false,
        { uOn: on },
      );
    f.position.set(p.x, 0.66, p.z);
    s.position.set(p.x, 0.95, p.z - 0.02);
    return [f, s];
  });
  /* the water: out of a spout under the lintel, down between the teeth */
  const lipY = tall ? 3.34 : 3.5;
  const ST = '#ab9b7c',
    DK = '#2a2318',
    FY = lipY - 0.15;
  add(
    'spout',
    join([
      egg(0, 0, 0.0, [0.36, 0.2, 0.3], ST, 0.85),
      egg(0, -0.035, 0.26, [0.285, 0.135, 0.25], ST, 0.85),
      egg(0, -0.15, 0.27, [0.235, 0.05, 0.25], ST, 0.85),
      egg(0, -0.1, 0.36, [0.205, 0.034, 0.17], DK, 0.7),
      ...[-1, 1].flatMap((s) => [
        egg(s * 0.205, 0.155, 0.1, [0.105, 0.11, 0.1], ST, 0.85),
        P(at(new T.TorusGeometry(0.066, 0.016, 8, 24), s * 0.222, 0.165, 0.188, -0.1, s * 0.25), ST, 0.85),
        egg(s * 0.222, 0.165, 0.185, [0.036, 0.04, 0.024], '#1d6b4a', 0.18),
        egg(s * 0.07, 0.045, 0.475, [0.016, 0.012, 0.016], DK, 0.8),
        P(at(new T.TorusGeometry(0.052, 0.012, 8, 20, 4.7), s * 0.27, -0.03, 0.2, 0, s * 1.0, 0.6), ST, 0.85),
        ...[0, 1, 2].map((k) =>
          egg(
            s * (0.31 + k * 0.052),
            -0.2 + 0.012 * k,
            0.16 - k * 0.05,
            [0.024, 0.03, 0.085],
            ST,
            0.85,
            0.2,
            s * (0.2 + k * 0.22),
          ),
        ),
        egg(s * 0.37, -0.1, 0.0, [0.075, 0.13, 0.11], ST, 0.85),
      ]),
    ]).translate(XM, FY, 0.52),
    solid({ frag: GRAIN + 'c*=mix(1.,.45,uWet);rough=mix(.85,.3,uWet);' }),
    { plain: 0.03 },
  );
  const wt = (out.pour = u(0)),
    wd = (out.drain = u(0)),
    fall = new T.Mesh(
      sheet(8, 40, (a, bb) => {
        const w = mix(0.15, 0.215, bb) * (1 - 0.15 * Math.sin(bb * 7));
        return [
          XM + (a - 0.5) * 2 * w,
          mix(FY - 0.115, POOL, bb),
          1.03 + 0.1 * Math.sqrt(bb) + Math.cos((a - 0.5) * Math.PI) * 0.07,
        ];
      }),
      new T.ShaderMaterial({
        uniforms: { ...S, uOn: wt, uOff: wd },
        transparent: true,
        side: T.DoubleSide,
        depthWrite: false,
        vertexShader:
          'varying vec3 vW,vN;varying vec2 vU;void main(){vW=position;vN=normal;vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
        fragmentShader: `${LIGHT}varying vec3 vW,vN;varying vec2 vU;uniform float uOn,uOff;void main(){float y=vU.y;if(y>uOn||y<uOff)discard;float a=vn(vec3(vU.x*7.,y*3.2-uT*3.1,uT*.4)),b=vn(vec3(vU.x*19.,y*5.-uT*4.3,3.)),x=abs(vU.x-.5)*2.;vec3 n=normalize(normalize(vN)*sign(vN.z)+vec3((a-.5)*1.3+(b-.5)*.9,0.,.2));vec3 V=normalize(uEye-vW);float F=.05+.95*pow(1.-max(dot(n,V),0.),3.);float s=gap(vW);vec3 h=normalize(uSun+V);vec3 c=env(reflect(-V,n))*F+uSunC*s*(pow(max(dot(n,h),0.),60.)*.8+.030*a)+uSky*.13*(a*b*3.);float st=smoothstep(.46,.74,vn(vec3(vU.x*13.+a*1.6,y*5.2-uT*3.4,1.7))*.62+vn(vec3(vU.x*31.+b*1.4,y*11.-uT*5.2,7.))*.42);c=mix(c,uSky*.85+uSunC*(.012+.050*s)+uFireC*.02,st*.75);float al=clamp(.24+F*.6+a*b*.6+st*.62+.35*smoothstep(.75,1.,y),0.,1.)*smoothstep(1.02,.80,x+(b-.5)*.22);gl_FragColor=vec4(c,al*.92);}`,
      }),
    );
  fall.frustumCulled = false;
  fall.renderOrder = 40;
  fall.visible = false;
  scene.add(fall);
  out.fall = fall;
  out.airy.push(fall);
  /* leafcutter ants: up one side, along under the name, down the other */
  const line = [];
  if (!tall) {
    const y1 = 3.71;
    for (const p of [
      [-5.05, -0.2],
      [-5.03, 1.2],
      [-5.07, 2.4],
      [-5.02, 3.5],
    ])
      line.push(V(p[0], p[1], 1.1));
    line.push(V(-4.75, y1, 1.16));
    for (let x = -4; x <= 4; x += 1) line.push(V(x, y1 + 0.02 * Math.sin(x * 3), 1.165));
    line.push(V(4.75, y1, 1.16));
    for (const y of [3.4, 2.4, 1.2, -0.2]) line.push(V(5.04 + 0.02 * Math.sin(y * 5), y, 1.1));
  } else {
    const y1 = 3.585;
    line.push(
      V(XM - 2.22, -0.2, 0.72),
      V(XM - 2.2, 1.4, 0.75),
      V(XM - 2.2, 3.2, 0.8),
      V(XM - 2.16, y1, 1.16),
    );
    for (let x = -1.8; x < 2; x += 0.6) line.push(V(XM + x, y1 + 0.015 * Math.sin(x * 5), 1.165));
    line.push(V(XM + 2.17, y1, 1.16), V(XM + 2.17, 5, 1.165), V(XM + 2.15, 6.6, 1.15));
  }
  const legs = [];
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++)
      legs.push(
        P(
          pipe(
            [
              V(0, 0.01, 0.004 - i * 0.004),
              V(s * 0.016, 0.02, 0.012 - i * 0.012),
              V(s * 0.03, 0, 0.02 - i * 0.02),
            ],
            0.0017,
            4,
            4,
          ),
          '#5a2412',
          0.5,
        ),
      );
  const antG = whole(
      join([
        egg(0, 0.012, 0.024, [0.0095, 0.0085, 0.01], '#7a3014', 0.4, 0, 0, 0, 10),
        egg(0, 0.012, 0.006, [0.006, 0.006, 0.011], '#6a2810', 0.4, 0, 0, 0, 10),
        egg(0, 0.013, -0.017, [0.01, 0.01, 0.014], '#7a3014', 0.35, 0, 0, 0, 10),
        ...legs,
        P(
          pipe([V(0.004, 0.016, 0.032), V(0.012, 0.024, 0.042), V(0.015, 0.018, 0.052)], 0.0012, 4, 4),
          '#5a2412',
          0.5,
        ),
        P(
          pipe([V(-0.004, 0.016, 0.032), V(-0.012, 0.024, 0.042), V(-0.015, 0.018, 0.052)], 0.0012, 4, 4),
          '#5a2412',
          0.5,
        ),
      ]),
      0.006,
      false,
    ),
    leafG = P(
      sheet(4, 4, (a, bb) => {
        const t = a * TAU * 0.82,
          r = bb * (0.034 + 0.007 * Math.sin(a * 17));
        return [0.004 * Math.sin(a * 5 + bb * 4), 0.046 + Math.sin(t) * r, 0.024 + Math.cos(t) * r];
      }),
      '#4e8a16',
      0.5,
    );
  const N = tall ? 34 : 84,
    curve = new T.CatmullRomCurve3(line, false, 'centripetal');
  curve.arcLengthDivisions = 400;
  const len = curve.getLength(),
    ants = new T.InstancedMesh(antG, solid(), N),
    bits = new T.InstancedMesh(
      leafG,
      solid({ side: T.DoubleSide, frag: 'c*=.7+.6*vn(vP*90.);float s2=gap(vW);c+=vec3(.05,.10,0.)*s2;' }),
      N,
    );
  for (const [q, m] of [
    ['ants', ants],
    ['bits', bits],
  ]) {
    m.name = q;
    m.lit = m.material;
    m.casts = false;
    m.frustumCulled = false;
    scene.add(m);
    C.all.push(m);
  }
  const M = new T.Matrix4(),
    X = V(),
    Y = V(),
    Z = V(),
    Q = V(),
    E = V();
  /* morpho butterflies: brown until they open */
  const wing = (s) =>
    join(
      [
        sheet(9, 7, (a, bb) => {
          const t = -0.35 + a * 1.75,
            r = bb * (0.155 - 0.035 * Math.cos(a * 5) - 0.018 * Math.sin(a * 11));
          return [s * Math.cos(t) * r, 0, 0.02 + Math.sin(t) * r * 0.95];
        }),
        sheet(9, 7, (a, bb) => {
          const t = 0.25 + a * 1.55,
            r = bb * (0.118 + 0.012 * Math.sin(a * 13));
          return [s * Math.cos(t) * r, -0.001, -0.005 - Math.sin(t) * r];
        }),
      ].map((g) => P(g, '#1c6cff', 0.35)),
    );
  const wings = () =>
    solid({
      side: T.DoubleSide,
      uniforms: { uFlap: u(0.4) },
      vhead: 'uniform float uFlap;',
      vert: 'float s=sign(p.x);float r=abs(p.x);p=vec3(s*r*cos(uFlap),r*sin(uFlap),p.z);n=normalize(vec3(-s*sin(uFlap),cos(uFlap),.02));',
      frag: 'float r=length(vP.xz-vec2(0.,.01)),e=smoothstep(.085,.135,r*(1.+.2*sin(vP.z*60.)));vec3 V1=normalize(uEye-vW);bool up=vG.y*(gl_FrontFacing?1.:1.)>-9.&&gl_FrontFacing;float ir=pow(abs(dot(g,V1)),.7);vec3 blue=mix(vec3(.02,.05,.75),vec3(.03,.50,1.25),ir);float vv=smoothstep(.10,.02,abs(fract(atan(vP.z-.01,abs(vP.x))*5.)-.5));blue*=.72+.3*vv;vec3 br=vec3(.16,.085,.035)*(.7+.6*vn(vP*70.));float eye=smoothstep(.016,.012,length(vec2(abs(vP.x)-.062,abs(vP.z)-.045)));br=mix(br,vec3(.55,.42,.12),eye);br=mix(br,vec3(.02),smoothstep(.009,.006,length(vec2(abs(vP.x)-.062,abs(vP.z)-.045))));c=up?mix(blue,vec3(.012,.010,.014),e):br;rough=up?.30:.75;',
    });
  const wg = join([wing(-1), wing(1)]),
    bodyG = join([
      egg(0, 0, 0.0, [0.0075, 0.0075, 0.04], '#17120e', 0.7, 0, 0, 0, 10),
      egg(0, 0.002, 0.042, [0.007, 0.007, 0.008], '#17120e', 0.6, 0, 0, 0, 10),
      P(
        pipe([V(0.002, 0.004, 0.048), V(0.012, 0.016, 0.075), V(0.02, 0.022, 0.092)], 0.0008, 4, 5),
        '#17120e',
      ),
      P(
        pipe([V(-0.002, 0.004, 0.048), V(-0.012, 0.016, 0.075), V(-0.02, 0.022, 0.092)], 0.0008, 4, 5),
        '#17120e',
      ),
    ]);
  const rest = tall
    ? [
        [XM - 1.2, 6.53, 1.06, 0],
        [XM + 1.0, 3.62, 1.19, 1],
        [XT + 0.55, 2.4, 0.83, 1],
        [XH - 1.5, 2.9, 0.83, 1],
        [XM + 0.3, 0.3, 1.7, 0],
        [XM + 1.9, 6.53, 1.06, 0],
      ]
    : [
        [-3.3, 6.18, 1.06, 0],
        [3.4, 3.7, 1.18, 1],
        [XT, Y0 + 0.9, 0.84, 1],
        [XH + 0.4, Y0 + 1.3, 0.84, 1],
        [XM + 1.2, 0.29, 1.6, 0],
        [4.72, 2.2, 1.14, 1],
        [6.95, 4.5, 2.3, 0],
        [0.2, 6.18, 1.06, 0],
      ];
  out.moths = [0, 1, 2].map((i) => {
    const m = solid({ side: T.DoubleSide });
    const mw = wings(),
      g = group('moth' + i, [add('mb' + i, bodyG, m, { casts: false }), add('mw' + i, wg, mw)]);
    g.scale.setScalar((tall ? 1.35 : 1.5) * (1 - i * 0.1));
    return {
      g,
      flap: mw.uniforms.uFlap,
      p: V(...rest[i * 2].slice(0, 3)),
      from: V(),
      to: V(...rest[i * 2].slice(0, 3)),
      wall: rest[i * 2][3],
      was: 0,
      t: 1,
      wait: 3 + i * 4,
      dur: 1,
      side: 1,
      k: i,
    };
  });
  /* a toucan on the lintel by day */
  const K = '#15161e',
    body = join([
      egg(0, 0.2, 0, [0.112, 0.165, 0.118], K, 0.55, 0.35),
      egg(0, 0.285, 0.062, [0.07, 0.085, 0.062], '#f0cc28', 0.6, 0.3),
      egg(0, 0.1, -0.1, [0.075, 0.1, 0.11], K, 0.55, -0.3),
      P(
        at(
          sheet(4, 6, (a, bb) => [
            (a - 0.5) * 0.1 * (1 - 0.3 * bb),
            -bb * 0.26,
            -0.02 * Math.cos((a - 0.5) * 3),
          ]),
          0,
          0.1,
          -0.15,
          0.38,
        ),
        '#0a0a0e',
        0.5,
      ),
      ...[-1, 1].flatMap((s) => [
        egg(s * 0.078, 0.2, -0.03, [0.046, 0.118, 0.092], '#191b25', 0.5, 0.5, s * -0.1),
        egg(s * 0.062, 0.13, -0.105, [0.03, 0.11, 0.05], '#11131b', 0.5, 0.75, s * -0.12),
      ]),
      egg(0, 0.075, -0.055, [0.05, 0.035, 0.06], '#b3201a', 0.7),
      egg(-0.038, 0.012, 0.02, [0.018, 0.012, 0.045], '#3c6f8c', 0.6),
      egg(0.038, 0.012, 0.02, [0.018, 0.012, 0.045], '#3c6f8c', 0.6),
    ]),
    beak = [0, 1].map((k) => {
      const g = sheet(12, 14, (a, bb) => {
        const t = a * TAU,
          r = (0.052 - 0.012 * bb) * Math.sqrt(1 - bb ** 3),
          y = Math.sin(t) * r * (k ? 0.55 : 1.08),
          z = bb * 0.235;
        return [
          Math.cos(t) * r * 0.62,
          (k ? Math.min(y, 0.006) - 0.012 : Math.max(y, -0.01)) - bb * bb * 0.055 + 0.01,
          z,
        ];
      });
      P(g, '#ffffff', 0.22);
      const c = g.attributes.color,
        p = g.attributes.position;
      for (let i = 0; i < c.count; i++) {
        const z = p.getZ(i) / 0.235,
          y = p.getY(i);
        const q = new T.Color(
          z > 0.86
            ? '#8c1410'
            : k
              ? z > 0.5
                ? '#2f7fc0'
                : '#58a83a'
              : y > 0.025 - z * 0.05
                ? '#f2c418'
                : z > 0.35
                  ? '#e8781a'
                  : '#86b82c',
        );
        c.setXYZ(i, q.r, q.g, q.b);
      }
      return g;
    });
  const head = group('head', [
    add(
      'thead',
      join([
        egg(0, 0, 0, [0.076, 0.08, 0.086], K, 0.5),
        egg(0, -0.055, 0.035, [0.066, 0.075, 0.06], '#f6d62a', 0.6),
        egg(-0.052, 0.014, 0.04, [0.03, 0.036, 0.036], '#8fcf3c', 0.5),
        egg(0.052, 0.014, 0.04, [0.03, 0.036, 0.036], '#8fcf3c', 0.5),
        egg(-0.073, 0.018, 0.05, [0.012, 0.014, 0.014], '#07070a', 0.08),
        egg(0.073, 0.018, 0.05, [0.012, 0.014, 0.014], '#07070a', 0.08),
        beak[0].translate(0, 0.004, 0.066),
        beak[1].translate(0, 0.004, 0.066),
      ]),
      solid(),
      { plain: 0.014 },
    ),
  ]);
  const bird = group('bird', [
    add(
      'tbody',
      body,
      solid({
        frag: 'float row=vP.y*46.+vP.z*18.,cell=fract(atan(vP.x,vP.z+.02)*7.+floor(row)*.5)-.5,fe=smoothstep(.0,.9,fract(row)+cell*cell*1.6);c*=.62+.65*fe;g=normalize(g+vec3(cell*.35,(fe-.5)*.35,0.));float e=pow(1.-abs(dot(g,normalize(uEye-vW))),3.);c+=vec3(.010,.022,.040)*e*3.;',
      }),
      { plain: 0.018 },
    ),
  ]);
  bird.add(head);
  head.position.set(0, 0.385, 0.045);
  bird.scale.setScalar(tall ? 1.35 : 1.6);
  bird.position.set(tall ? XM + 0.95 : 1.25, tall ? 6.47 : 6.155, 1.0);
  out.bird = { g: bird, head, yaw: 0, tilt: 0, hop: 0, next: 3 };
  /* a kinkajou after dark */
  const fur = '#a8682c',
    eyes = (out.eyes = u(0)),
    kink = join([
      egg(0, 0.13, -0.02, [0.085, 0.092, 0.155], fur, 0.9),
      egg(0, 0.12, 0.085, [0.075, 0.082, 0.085], fur, 0.9),
      egg(0, 0.2, 0.165, [0.068, 0.062, 0.066], '#b8773a', 0.9),
      egg(0, 0.185, 0.222, [0.032, 0.026, 0.034], '#8b5426', 0.9),
      egg(0, 0.193, 0.254, [0.012, 0.009, 0.008], '#1a0f0a', 0.3),
      egg(-0.052, 0.247, 0.15, [0.022, 0.026, 0.01], '#b8773a', 0.9),
      egg(0.052, 0.247, 0.15, [0.022, 0.026, 0.01], '#b8773a', 0.9),
      ...[
        [-0.055, 0.1],
        [0.055, 0.1],
        [-0.06, -0.1],
        [0.06, -0.1],
      ].map(([x, z]) => egg(x, 0.045, z, [0.028, 0.055, 0.034], fur, 0.9)),
      P(
        pipe(
          [
            V(0, 0.13, -0.15),
            V(0.03, 0.06, -0.26),
            V(0.1, -0.08, -0.26),
            V(0.13, -0.28, -0.16),
            V(0.09, -0.42, -0.05),
            V(0.02, -0.45, 0.02),
            V(-0.02, -0.4, 0.02),
          ],
          (t) => 0.036 * (1 - 0.45 * t),
          9,
          34,
        ),
        fur,
        0.9,
      ),
    ]),
    eyeM = solid({ uniforms: { uEyes: eyes }, vhead: 'uniform float uEyes;', vert: 'vM.y=uEyes;' }),
    kg = group('kink', [
      add(
        'kbody',
        kink,
        solid({
          frag: 'float f=vn(vP*vec3(120.,120.,34.));c*=.62+.7*f;g=normalize(g+(vec3(f)-.5)*.3);float e=pow(1.-abs(dot(g,normalize(uEye-vW))),2.);c*=1.+e*1.4;',
        }),
        { plain: 0.016 },
      ),
      add(
        'keyes',
        join([
          egg(-0.03, 0.212, 0.216, [0.0135, 0.0135, 0.009], '#ffb35c', 0.1),
          egg(0.03, 0.212, 0.216, [0.0135, 0.0135, 0.009], '#ffb35c', 0.1),
        ]),
        eyeM,
      ),
    ]);
  kg.scale.setScalar(tall ? 1.7 : 1.95);
  kg.position.set(tall ? XM - 0.9 : -1.1, tall ? 6.47 : 6.15, 1.0);
  kg.visible = false;
  out.kink = kg;

  let shy = 0;
  // one step of the world: t time, dt, what the hand points at (a place on the stone, or nothing)
  out.step = (t, dt, live, { night, rain, sun, hand, wild }) => {
    shy = Math.max(0, shy - dt * 0.15);
    if (wild > 0.5) shy = 1;
    for (let i = 0; i < N; i++) {
      const s = (i / N + ((t * 0.055) / len) * (1 - 0.7 * rain)) % 1,
        p = curve.getPointAt(s, Q),
        d = curve.getTangentAt(s, Z).normalize(),
        lane = ((i % 3) - 1) * 0.022 + 0.008 * Math.sin(t * 3 + i * 7);
      const front = s > 0.001;
      E.set(0, 0, 1);
      X.crossVectors(E, d).normalize();
      Y.crossVectors(d, X);
      p.addScaledVector(X, lane);
      p.z += 0.002 + 0.0015 * Math.abs(Math.sin(t * 14 + i));
      if (hand && hand.distanceToSquared(p) < 0.03) p.addScaledVector(X, 0.03 * Math.sin(t * 20 + i));
      const k = (tall ? 1.6 : 1.9) * (0.85 + 0.3 * (((i * 37) % 11) / 11));
      M.makeBasis(X.multiplyScalar(k), Y.multiplyScalar(k), d.multiplyScalar(k)).setPosition(p);
      ants.setMatrixAt(i, M);
      if (i % 5 === 4 || !front) M.makeScale(0, 0, 0);
      bits.setMatrixAt(i, M);
    }
    ants.instanceMatrix.needsUpdate = bits.instanceMatrix.needsUpdate = true;
    for (const m of out.moths) {
      const awake = night < 0.5 && rain < 0.5;
      m.wait -= dt;
      if (m.t >= 1 && ((live && m.wait < 0 && awake) || (wild > 0.5 && m.wait < 90))) {
        m.from.copy(m.p);
        m.was = m.wall;
        const pick = rest[Math.floor(R() * rest.length)];
        if (hand && R() < 0.65 && m.k < 2) {
          m.to.copy(hand).add(E.set((R() - 0.5) * 0.5, (R() - 0.5) * 0.3, 0.02));
          m.wall = 1;
        } else {
          m.to.set(pick[0], pick[1], pick[2]);
          m.wall = pick[3];
        }
        if (out.moths.some((o) => o !== m && o.to.distanceTo(m.to) < 0.3)) m.to.x += 0.45;
        m.t = 0;
        m.dur = 2.6 + m.from.distanceTo(m.to) * 0.55;
        m.wait = 100;
        m.side = R() < 0.5 ? -1 : 1;
      }
      if (m.t < 1) {
        m.t = Math.min(1, m.t + dt / m.dur);
        if (m.t >= 1) m.wait = 6 + R() * 9;
      }
      const a = m.t,
        e = smooth(0, 1, a),
        air = Math.sin(Math.PI * a),
        b2 = 0.22 * air;
      m.p.lerpVectors(m.from, m.to, e);
      m.p.x += Math.sin(t * 2.3 + m.k * 3) * 0.5 * air;
      m.p.y += air * 0.55 + Math.sin(t * 5.1 + m.k) * b2;
      m.p.z += air * (1.3 + 0.4 * Math.sin(t * 1.7 + m.k));
      m.flap.value =
        a < 1
          ? 0.35 + 1.0 * Math.sin(t * 17 + m.k * 2) * Math.min(1, air * 5) + 0.25
          : awake
            ? 0.72 + 0.62 * Math.sin(t * (1.1 + m.k * 0.2) + m.k * 2)
            : 1.4;
      const w = a < 1 ? mix(m.was, m.wall, e) : m.wall;
      m.g.position.copy(m.p);
      m.g.rotation.set(
        ((w * Math.PI) / 2) * 0.98 * (1 - air * 0.55),
        m.side * 0.6 * (a < 1 ? 1 + air : 1),
        0,
        'XYZ',
      );
      m.g.rotation.z = m.wall * m.side * 0.7;
    }
    {
      const b = out.bird;
      b.g.visible = night < 0.55;
      b.next -= dt;
      if (b.next < 0 && live) {
        b.next = 2 + R() * 5;
        b.want = hand && R() < 0.7 ? clamp((hand.x - b.g.position.x) * 0.5, -1.1, 1.1) : (R() - 0.5) * 2.4;
        b.lean = (R() - 0.5) * 0.7;
        if (R() < 0.3) b.hop = 1;
      }
      if (wild > 0.5) {
        b.want = -1.2;
        b.hop = Math.max(b.hop, 0.6);
      }
      const q = 1 - Math.exp(-dt * 9);
      b.yaw += ((b.want ?? -0.55) - b.yaw) * q;
      b.tilt += ((b.lean ?? 0.1) - b.tilt) * q;
      b.hop = Math.max(0, b.hop - dt * 2.4);
      b.g.rotation.y = -0.35 + b.yaw * 0.35;
      b.head.rotation.set(0.1 + 0.05 * Math.sin(t * 1.3), b.yaw * 0.75, b.tilt);
      b.g.position.y = (tall ? 6.47 : 6.155) + Math.sin(b.hop * Math.PI) * 0.1;
      b.g.scale.y = b.g.scale.x * (1 + 0.02 * Math.sin(t * 2.1)) * (1 - 0.1 * rain);
    }
    {
      kg.visible = night > 0.5;
      eyes.value = night * (0.9 + (Math.sin(t * 0.7) > 0.985 ? -0.9 : 0));
      const w = live ? Math.sin(t * 0.11) : 0.2;
      kg.position.x = (tall ? XM - 0.9 : -1.1) + w * (tall ? 0.4 : 0.9);
      kg.rotation.y =
        0.35 + (hand ? clamp((hand.x - kg.position.x) * 0.22, -0.7, 0.7) : 0.5 * Math.sin(t * 0.23));
      kg.position.y = (tall ? 6.47 : 6.15) + 0.008 * Math.abs(Math.sin(t * 2.2));
    }
  };
  return out;
}
