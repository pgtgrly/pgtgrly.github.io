// The real things: a desk by a window, seen from above, and what is lying on it. One unit is one centimetre. x runs right, y up the desk, z towards you.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, rng } from './kit/shape.js';
import {
  V,
  at,
  ball,
  box,
  can,
  join,
  paint,
  painted,
  pipe,
  sheet,
  turn,
  rock,
  Many,
  mesh,
} from './kit/geo.js';
import { stuff } from './kit/look.js';
import { INK_HEAD, inkU } from './pen.js';

const PI = Math.PI;
export function makeDesk(look, scene, { tall, soft }) {
  const D = { tick: [] };

  /* daylight: a window up to the left. Its frame and the plant on the sill are in the light itself, so their shadows fall across everything */
  look.sky({
    extra:
      'c=mix(vec3(.20,.205,.22),vec3(.46,.47,.5),clamp(d.z*.6+.5,0.,1.));{vec3 w=normalize(vec3(-.62,.66,.42));vec3 r=normalize(cross(vec3(0,0,1),w)),q=cross(w,r);vec2 e=vec2(dot(d,r),dot(d,q))/max(dot(d,w),.001);float k=dot(d,w)>0.?smoothstep(.62,.5,abs(e.x))*smoothstep(.75,.6,abs(e.y)):0.;k*=smoothstep(.02,.05,abs(e.x))*smoothstep(.02,.05,abs(e.y-.1));c+=vec3(3.6,3.9,4.4)*k;c+=vec3(.42,.36,.30)*smoothstep(.2,1.,dot(d,normalize(vec3(.8,-.5,.3))));}',
  });
  look.skyU.uDisc.value.set(0, 0, 0);
  look.skyU.uGlow.value.set(0, 0, 0);
  look.skyU.uCloud.value.w = 0;
  scene.environment = look.envFor('room');
  scene.environmentIntensity = 0.5;
  const leaf = document.createElement('canvas');
  leaf.width = leaf.height = 512;
  {
    const x = leaf.getContext('2d'),
      r = rng(12);
    x.fillStyle = '#fff';
    x.fillRect(0, 0, 512, 512);
    x.strokeStyle = x.fillStyle = '#000';
    const frond = (px, py, a, L, k) => {
      x.lineWidth = 3;
      for (let i = 0; i < 26; i++) {
        const t = i / 26,
          b = a + t * t * k,
          X = px + Math.cos(a + t * k * 0.4) * L * t,
          Y = py + Math.sin(a + t * k * 0.4) * L * t;
        for (const s of [-1, 1]) {
          const l = L * 0.36 * Math.sin(Math.min(1, t * 1.25 + 0.12) * 3.05) * (0.85 + r() * 0.3),
            d = b + s * (1.05 - t * 0.5);
          x.beginPath();
          x.moveTo(X, Y);
          x.quadraticCurveTo(
            X + Math.cos(d + 0.22 * s) * l * 0.5,
            Y + Math.sin(d + 0.22 * s) * l * 0.5,
            X + Math.cos(d) * l,
            Y + Math.sin(d) * l,
          );
          x.quadraticCurveTo(
            X + Math.cos(d - 0.2 * s) * l * 0.55,
            Y + Math.sin(d - 0.2 * s) * l * 0.55,
            X,
            Y,
          );
          x.fill();
        }
      }
    };
    frond(520, 470, -2.55, 380, -0.5);
    frond(530, 250, 2.75, 330, 0.5);
    frond(400, 530, -1.9, 330, 0.35);
    frond(-10, 40, 0.5, 260, 0.4);
  }
  const leafT = new T.CanvasTexture(leaf);
  leafT.wrapS = leafT.wrapT = T.RepeatWrapping;
  leafT.generateMipmaps = true;
  leafT.minFilter = T.LinearMipmapLinearFilter;
  const sun = (D.sun = new T.SpotLight('#ffeccb', 1, 0, 0.24, 0.25, 0)),
    DIR = V(-0.6, 0.52, 0.61).normalize(),
    FAR = 92;
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(soft ? 1024 : 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 2.2;
  sun.shadow.camera.near = 50;
  sun.shadow.camera.far = 140;
  sun.intensity = 5.9;
  scene.add(sun, sun.target);
  const cookie = new T.WebGLRenderTarget(384, 384, { depthBuffer: false });
  sun.map = cookie.texture;
  const cu = {
    uI: { value: new T.Matrix4() },
    uL: { value: V() },
    tLeaf: { value: leafT },
    uT: { value: 0 },
    uOff: { value: new T.Vector2() },
  };
  const cm = look.mat(
    `uniform mat4 uI;uniform vec3 uL;uniform sampler2D tLeaf;uniform float uT;uniform vec2 uOff;void main(){vec4 q=uI*vec4(vUv*2.-1.,.5,1.);vec3 d=q.xyz/q.w-uL;vec2 p=(uL-d*(uL.z/d.z)).xy+uOff;
vec2 u=mat2(.94,.34,-.34,.94)*p;u.x+=u.y*.12;vec2 c=vec2(mod(u.x+11.5,34.)-17.,mod(u.y+8.,30.)-15.);float k=1.;k*=1.-.86*smoothstep(1.25,.45,abs(c.x+4.6))-.0;k*=1.-.82*smoothstep(1.1,.35,abs(c.y-5.6));k*=mix(.16,1.,smoothstep(16.6,14.6,abs(c.x))*smoothstep(14.8,12.8,abs(c.y)));
vec2 s=vec2(sin(uT*.7+p.y*.06),cos(uT*.53+p.x*.05))*.35+vec2(sin(uT*1.9),0.)*.06;float l=textureLod(tLeaf,(p+s+vec2(7.,3.))/26.,1.7).r,l2=textureLod(tLeaf,mat2(.8,.6,-.6,.8)*(p-s*1.6)/34.+.37,3.0).r;k*=mix(.30,1.,l)*mix(.60,1.,l2);gl_FragColor=vec4(vec3(1.,.985,.95)*(.12+.88*k),1.);}`,
    cu,
  );
  D.light = (x, y, t, spread) => {
    const g = Math.max(4, spread / 8);
    x = Math.round(x / 0.1) * 0.1;
    y = Math.round(y / 0.1) * 0.1;
    sun.target.position.set(x, y, 0);
    sun.position.copy(DIR).multiplyScalar(FAR).add(sun.target.position);
    sun.angle = Math.atan(spread / FAR);
    sun.updateMatrixWorld();
    sun.target.updateMatrixWorld();
    sun.shadow.updateMatrices(sun);
    cu.uI.value.copy(sun.shadow.camera.matrixWorld).multiply(sun.shadow.camera.projectionMatrixInverse);
    cu.uL.value.copy(sun.position);
    cu.uT.value = t;
    look.blit(cm, cookie);
  };
  D.shade = cu.uOff.value;
  scene.add(new T.HemisphereLight('#c3d8ff', '#c9b49a', 0.34));

  /* surfaces */
  const paperT = (D.paperT = look.tile({
    size: soft ? 512 : 1024,
    bump: 0.5,
    dark: 0.5,
    height:
      'h=.5+.022*(tf(p,24.)-.5)+.03*(tf(p.yx,140.)-.5);vec2 q=p*40.;for(int i=0;i<3;i++){float fi=float(i);vec2 c=floor(q+fi*.37),f=fract(q+fi*.37)-.5;vec3 r=h23(mod(c,40.)+fi*9.);float a=r.x*6.283;f+=(r.yz-.5)*.5;float d=abs(dot(f,vec2(-sin(a),cos(a))))+max(abs(dot(f,vec2(cos(a),sin(a))))-.33,0.)*3.;h+=.012*smoothstep(.05,.0,d);}',
    colour: 'float s=tf(p+.3,60.);c=vec3(.95+.05*(s-.5));c-=.10*step(.9975,h21(floor(p*220.)));rough=.94;',
  }));
  const oak = look.tile({
    size: soft ? 1024 : 2048,
    bump: 0.5,
    dark: 0.3,
    head: 'float t2(vec2 p,vec2 N){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(mod(i,N)+N.x),h21(mod(i+vec2(1,0),N)+N.x),f.x),mix(h21(mod(i+vec2(0,1),N)+N.x),h21(mod(i+vec2(1),N)+N.x),f.x),f.y);}',
    height:
      'float b=floor(p.y*2.),y=fract(p.y*2.);float w=tf(vec2(p.x,p.y),3.);float r=sin((p.y*2.+w*.22)*37.7+b*7.+sin(p.x*6.283+b*2.)*1.8);float g=t2(p*vec2(7.,420.),vec2(7.,420.))*.6+t2(p*vec2(13.,900.),vec2(13.,900.))*.4;float pore=smoothstep(.66,.9,t2(p*vec2(34.,640.),vec2(34.,640.)))*smoothstep(.35,.75,t2(p*vec2(9.,70.),vec2(9.,70.)));h=.5+.002*r+.004*(g-.5)-.004*pore;h*=mix(.7,1.,smoothstep(.0,.004,min(y,1.-y)));id=vec3(r*.5+.5,pore,g);',
    colour:
      'float b0=floor(p.y*2.),b=fract(p.y*2.),v=tf(p,2.);c=mix(vec3(.36,.19,.082),vec3(.62,.39,.20),clamp(.18+.26*id.x+.40*id.z+.55*(v-.5),0.,1.));c*=.93+.12*b0;c*=1.-.30*id.y;c*=mix(.34,1.,smoothstep(.0,.005,min(b,1.-b)));rough=.42+.16*id.z+.15*id.y;',
  });
  const plain = (D.plain = look.tile({
    size: 256,
    bump: 0.16,
    dark: 0.3,
    height: 'h=.5+.05*(tf(p,40.)-.5);',
    colour: 'c=vec3(.96);rough=.5+.12*tf(p,20.);',
  }));
  // anything that can be drawn on. dark: 1 draws light lines. raw: keeps its own colour when the style changes
  D.drawn = ({
    tile = paperT,
    scale = 0.16,
    colour = [0.93, 0.92, 0.88],
    dark = 0,
    raw = 0,
    cell = 0.11,
    extra = '',
    head = '',
    uniforms = {},
    rough = 1,
    key = '',
    coat = 0,
    vary = 0.04,
    bump = 0.34,
    after = '',
    side,
    cellU = 0,
  } = {}) =>
    stuff(tile, {
      map: 'tri',
      scale,
      tint: colour,
      rough,
      vary,
      bump,
      coat,
      side,
      head: INK_HEAD + head,
      uniforms: { ...inkU(), ...uniforms },
      key: 'ink' + key,
      extra: `{${extra}inked(c,rough,glow,W,${cellU ? 'uKind.w,uKind.y,uKind.z' : `${cell.toFixed(3)},${dark.toFixed(1)},${raw.toFixed(1)}`});${after}}`,
    });
  const M = (D.M = painted({ coat: 0.5, key: 'gloss', vary: 0.06 })),
    dull = (D.dull = painted({ key: 'dull', vary: 0.1 }));
  M.envMapIntensity = 1;
  D.add = (g, m = M, o) => {
    const q = g.isMesh ? g : mesh(g, m, o);
    scene.add(q);
    return q;
  };

  const desk = D.add(
    new T.PlaneGeometry(520, 150),
    D.drawn({
      tile: oak,
      scale: 0.04,
      colour: [1, 1, 1],
      vary: 0.16,
      bump: 0.8,
      raw: 1,
      cell: 0.13,
      key: 'oak',
    }),
  );
  desk.castShadow = false;
  desk.position.set(150, 0, 0);

  /* things */
  D.pencil = (len = 15, paintC = '#e9a91c') => {
    const s = [],
      R = 0.36,
      hex = new T.CylinderGeometry(R, R, len - 1.7, 6, 1);
    s.push(paint(at(hex, 0, 1.7 + (len - 1.7) / 2 - 0.02), paintC, 0.28));
    const g = new T.CylinderGeometry(R, 0.085, 1.55, 30, 10);
    {
      const p = g.attributes.position,
        c = new Float32Array(p.count * 3),
        m = new Float32Array(p.count * 3),
        A = new T.Color(paintC),
        B = new T.Color('#e8c597');
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i) / 1.55 + 0.5,
          a = Math.atan2(p.getZ(i), p.getX(i)),
          q = Math.abs((((a / TAU) * 6 + 6.5) % 1) - 0.5) * 2,
          k = y > 0.8 + 0.16 * q * q ? A : B,
          hx = mix(1, Math.cos(PI / 6) / Math.cos(((a + TAU) % (PI / 3)) - PI / 6), clamp(y * 3 - 2));
        p.setX(i, p.getX(i) * hx);
        p.setZ(i, p.getZ(i) * hx);
        c.set([k.r, k.g, k.b], i * 3);
        m.set([k === A ? 0.28 : 0.8, 0, 0], i * 3);
      }
      g.setAttribute('color', new T.BufferAttribute(c, 3));
      g.setAttribute('aM', new T.BufferAttribute(m, 3));
    }
    s.push(at(g, 0, 0.14 + 1.55 / 2));
    s.push(paint(at(can(0.09, 0.012, 0.17, 14), 0, 0.075), '#1d1d22', 0.38));
    s.push(paint(at(can(0.375, 0.375, 1.05, 24), 0, len + 0.5), '#cfae62', 0.28, 1));
    for (const y of [0.18, 0.32, 0.7, 0.84])
      s.push(paint(at(new T.TorusGeometry(0.375, 0.035, 6, 24), 0, len + y, 0, PI / 2), '#b9984e', 0.3, 1));
    s.push(paint(at(can(0.35, 0.36, 0.75, 24), 0, len + 1.36), '#e58d8a', 0.85));
    s.push(paint(at(ball(0.35, 24, 10), 0, len + 1.72, 0, 0, 0, 0, [1, 0.35, 1]), '#e58d8a', 0.85));
    return join(s);
  };
  const shave = (hue, seed) => {
    const r = rng(seed),
      A = new T.Color('#ecd0a4'),
      B = new T.Color(hue),
      C = new T.Color('#d9b57f'),
      turns = 1.5 + r() * 0.8,
      lean = 0.55 + r() * 0.4,
      g = sheet(90, 5, (u, v) => {
        const a = u * turns * TAU * 0.62,
          R = 0.1 + v * (0.46 + u * 0.22 + 0.045 * Math.abs(Math.sin(a * 3.2))),
          z = 0.05 + (1 - v) * (0.42 + 0.1 * u) + u * 0.34 + 0.03 * Math.sin(a * 6) * v;
        return [Math.cos(a) * R + u * lean, Math.sin(a) * R, z];
      }),
      n = g.attributes.position.count,
      c = new Float32Array(n * 3),
      m = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = Math.floor(i / 91) / 5,
        u = i % 91,
        k = v > 0.95 ? B : u % 6 < 1 ? C : A;
      c.set([k.r, k.g, k.b], i * 3);
      m.set([v > 0.95 ? 0.3 : 0.8, 0, 0], i * 3);
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    g.setAttribute('aM', new T.BufferAttribute(m, 3));
    return g;
  };
  const thin = painted({ side: T.DoubleSide, key: 'thin' });
  D.thin = thin;
  D.shavings = (list, hue = '#e9a91c') =>
    D.add(
      join(
        list.map(([x, y, z, a, s = 1], i) =>
          at(shave(hue, i * 7 + 3), x, y, z, ((i % 3) - 1) * 0.3, (i % 2) * 0.35, a, s),
        ),
      ),
      thin,
    );
  D.crumbs = (list, c = '#4a4a50') => {
    const m = new Many(rock(3, 1, 0.4, 0.7), dull, list.length);
    list.forEach(([x, y, z, s], i) => m.put(x, y, z, i, i * 2.1, i * 0.7, s, s, s));
    m.mesh.material =
      c === '#4a4a50'
        ? (D.lead ||= new T.MeshStandardMaterial({ color: '#3a3a40', roughness: 0.45 }))
        : new T.MeshStandardMaterial({ color: c, roughness: 0.9 });
    scene.add(m.done().mesh);
    return m;
  };
  D.pushpin = (x, y, z, hue = '#d8322a') =>
    at(
      join([
        paint(
          at(
            turn(
              [
                [0, 0.05],
                [0.1, 0.06],
                [0.42, 0.08],
                [0.42, 0.18],
                [0.28, 0.25],
                [0.17, 0.4],
                [0.2, 0.74],
                [0.36, 0.88],
                [0.34, 0.95],
                [0, 0.95],
              ],
              28,
            ),
            0,
            0,
            0,
            PI / 2,
          ),
          hue,
          0.22,
        ),
        paint(at(can(0.03, 0.015, 0.5, 8), 0, 0, -0.1, PI / 2), '#cfd2d6', 0.2, 1),
      ]),
      x,
      y,
      z,
      -0.32,
      0.28,
    );
  // a stack of paper with a drawn-on top. The top is at z
  const edge = new T.MeshStandardMaterial({ color: '#e9e5da', roughness: 0.95 });
  edge.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vQ;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vQ;')
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.rgb*=.78+.22*step(.35,fract(vQ.z*26.));',
      );
  };
  D.block = (x0, y0, x1, y1, z, mat, th = z - 0.02) => {
    const g = new T.Group(),
      w = x1 - x0,
      h = y1 - y0,
      top = mesh(new T.PlaneGeometry(w, h), mat, { cast: false }),
      b = mesh(new T.BoxGeometry(w, h, th), edge);
    top.position.z = z + 0.004;
    b.position.z = z - th / 2;
    g.add(top, b);
    g.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0);
    scene.add(g);
    return g;
  };
  // a loose sheet: lies flat where it is written on and lifts at one corner
  D.sheet = (cx, cy, w, h, z, mat, { turn: a = 0, lift = 0.5, corner = [1, -1], r = 0 } = {}) => {
    const g = sheet(26, 20, (u, v) => {
        const x = (u - 0.5) * w,
          y = (v - 0.5) * h,
          d = Math.max(0, (x * corner[0]) / w + (y * corner[1]) / h - 0.62) / 0.38;
        return [x, y, d * d * lift * 1.6];
      }),
      m = mesh(g, mat);
    m.position.set(cx, cy, z);
    m.rotation.z = a;
    scene.add(m);
    return m;
  };
  // wire along the left edge of a notebook
  D.binding = (x, y0, y1, z) => {
    const pts = [],
      n = Math.floor((y1 - y0) / 0.84),
      ring = join([
        paint(
          pipe(
            Array.from({ length: 13 }, (_, i) => {
              const a = -0.35 + (i / 12) * (PI + 0.75);
              return [Math.cos(a) * 0.62 - 0.1, 0, Math.sin(a) * 0.62 - 0.1];
            }),
            0.052,
            8,
            30,
          ),
          '#dfe3e8',
          0.18,
          1,
        ),
      ]),
      m = new Many(ring, M, n * 2),
      holes = new Many(paint(new T.PlaneGeometry(0.3, 0.36), '#14100c', 1), dull, n, { shadow: false });
    for (let i = 0; i < n; i++) {
      const y = y0 + 0.6 + i * 0.84;
      m.put(x, y - 0.09, z + 0.02, 0, 0, 0.05);
      m.put(x, y + 0.09, z + 0.02, 0, 0, 0.05);
      holes.put(x + 0.46, y, z + 0.008);
    }
    scene.add(m.done().mesh, holes.done().mesh);
  };
  D.eraser = () => {
    const g = new T.Group(),
      V0 = mesh(
        at(box(4.4, 2.1, 1.15, 0.2, 3), 0, 0, 0.575),
        D.drawn({
          tile: plain,
          scale: 0.3,
          colour: [0.94, 0.92, 0.9],
          rough: 1.4,
          raw: 1,
          key: 'rubber',
          extra: 'c*=1.-.25*smoothstep(.55,.95,vn(W.xy*2.+7.))*step(.3,G.z);',
        }),
      ),
      s = mesh(
        join([
          paint(at(box(2.5, 2.16, 1.21, 0.06), 1.0, 0, 0.6), '#1f56b0', 0.42),
          paint(at(box(0.42, 2.17, 1.215, 0.06), 0.0, 0, 0.6), '#f3f3ee', 0.42),
          paint(at(box(0.2, 2.175, 1.22, 0.06), -0.23, 0, 0.6), '#d6322c', 0.42),
        ]),
        M,
      );
    g.add(V0, s);
    scene.add(g);
    return g;
  };
  // every kind of paper is one material: a colour, a ruling (1 squares, 2 lines, 3 dots, 4 flecks), and whether you'd draw on it with a light pencil
  D.paper = (colour, { pat = 0, dark = 0, raw = 0, ox = 0, oy = 0, cell = 0.1, rough = 1 } = {}) => {
    const m = D.drawn({
      colour,
      rough,
      key: 'sheet',
      head: 'uniform vec4 uKind;uniform vec4 uAlso;',
      uniforms: {
        uKind: { value: new T.Vector4(pat, dark, raw, cell) },
        uAlso: { value: new T.Vector4(ox, oy, 0, 0) },
      },
      extra:
        'float pt=uKind.x;vec2 pq=W.xy-uAlso.xy;if(pt>.5&&pt<1.5){vec2 fw=max(fwidth(pq*2.),vec2(.03)),g=abs(fract(pq*2.+.5)-.5)/fw;c*=mix(vec3(1.),vec3(.55,.72,.88),max(1.-min(g.x*.8,1.),1.-min(g.y*.8,1.))*.7);}else if(pt>1.5&&pt<2.5){float fw=max(fwidth(pq.y*1.41),.03),g=abs(fract(pq.y*1.41+.5)-.5)/fw;c*=mix(vec3(1.),vec3(.58,.72,.86),(1.-min(g*.7,1.))*.8);c*=mix(vec3(1.),vec3(.95,.5,.5),1.-smoothstep(.015,.04,abs(pq.x-.55)));}else if(pt>2.5&&pt<3.5){vec2 g=fract(pq*2.)-.5;c*=1.-.35*(1.-smoothstep(.05,.10,length(g)));}else if(pt>3.5){c*=.86+.28*wn(vec3(pq*vec2(3.,11.),1.));c*=1.-.35*step(.82,wn(vec3(pq*17.,4.)));}',
      cellU: 1,
    });
    m.shadowSide = T.DoubleSide;
    return m;
  };
  return D;
}
