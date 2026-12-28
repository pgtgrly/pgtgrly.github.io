/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The workbench: the board, everything on it, the light and a close-up lens whose sharp plane lies along the board.
import { botch, fetch } from './crew.js';
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { V, drawn, box } from './kit/geo.js';
import { rng, TAU } from './kit/shape.js';
import { U, LAMPS, NETS, ROOM, skin, board, glass, copperMesh, printMesh, oled, silicon } from './shade.js';
import { MAKE, chip, package_, lid, screen, studio, tileBody, plate, socket, blob, fibre } from './parts.js';
import { copper, print } from './board.js';
import { before, tiles } from './speller.js';

const C = new T.Color(),
  M4 = new T.Matrix4(),
  Q = new T.Quaternion(),
  E = new T.Euler(0, 0, 0, 'YXZ'),
  P3 = V(),
  S3 = V(1, 1, 1);
// a lens tilted the way product photographers do it: sharp all along the board, soft above it
class Macro extends Look {
  passes() {
    super.passes();
    Object.assign(this.U, {
      uPl: { value: new T.Vector4(0, 1, 0, 10) },
      uTn: { value: new T.Vector3(1, 1, 0.8) },
    });
    for (const m of [this.mDown, this.mFinal])
      m.fragmentShader = m.fragmentShader
        .replace(
          'float coc(float z)',
          'uniform vec4 uPl;uniform vec3 uTn;float cocp(float z,vec2 u){vec3 r=vec3((u*2.-1.)*uTn.xy,-1.);float p=uPl.w/min(dot(uPl.xyz,r),-1e-4),f=mix(uLens.x,clamp(p,1.,2000.),uTn.z),c=(z-f)/z;c=sign(c)*max(abs(c)-.008,0.);return clamp(c*uLens.y,-1.,1.)*uLens.z;}float coc(float z)',
        )
        .replaceAll('coc(dist(vUv))', 'cocp(dist(vUv),vUv)')
        .replaceAll('coc(dist(u))', 'cocp(dist(u),u)');
  }
}

export const SPEC = {};
const GEO = {};
for (const [k, f] of Object.entries(MAKE)) {
  const m = f(0);
  GEO[k] = m;
  SPEC[k] = { pins: m.pins, w: m.w, d: m.d, h: m.h, tag: m.tag, lamp: m.lamp };
}
for (const k of [1, 2]) {
  GEO['axial' + k] = MAKE.axial(k);
  SPEC['axial' + k] = SPEC.axial;
}

export class Bench {
  constructor(canvas, B, { still, small }) {
    const L = (this.look = new Macro(canvas, { still })),
      l = L.lens;
    this.B = B;
    this.small = small;
    this.still = still;
    const sc = (this.scene = new T.Scene());
    this.cam = new T.PerspectiveCamera(24, 1, 20, 1400);
    l.exposure = 0.92;
    l.blur = small ? 5 : 7;
    l.grain = 0.035;
    l.vignette = 1.05;
    l.ao = [2.2, 1.25, 900];
    l.sat = 1.08;
    l.glow = 1.25;
    l.lift = 0;
    l.low = [0.96, 1, 1.03];
    l.high = [1.02, 1, 0.96];
    L.samples = small ? 2 : 4;
    L.sky({ head: ROOM.replace('vec3 room', 'vec3 room'), extra: 'c=room(d,.12);' });
    sc.environment = L.envFor('room');
    sc.environmentIntensity = 0.8;
    L.r.setClearColor(0x030504, 1);
    const key = (this.key = new T.DirectionalLight(0xfff0dc, 1.7));
    key.castShadow = true;
    key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.12;
    key.shadow.radius = 3;
    sc.add(key, key.target);
    this.cu = copperMesh();
    this.sk = printMesh();
    this.sCu = new T.Scene();
    this.sCu.add(this.cu);
    this.sSk = new T.Scene();
    this.sSk.add(this.sk);
    const nd = (this.net = new T.DataTexture(new Float32Array(NETS * 8), NETS, 2, T.RGBAFormat, T.FloatType));
    nd.needsUpdate = true;
    U.tNet.value = nd;
    const [x0, z0, x1, z1] = B.edge,
      slab = new T.Mesh(
        box(x1 - x0, 1.6, z1 - z0).translate((x0 + x1) / 2, -0.8, (z0 + z1) / 2),
        (this.mBoard = board()),
      );
    slab.receiveShadow = true;
    sc.add(slab);
    this.slab = slab;
    const table = new T.Mesh(
      new T.PlaneGeometry(1800, 1800).rotateX(-Math.PI / 2).translate(60, -14, 150),
      new T.MeshStandardMaterial({ color: '#0b0d10', roughness: 0.7 }),
    );
    sc.add(table);
    this.skin = skin({ coat: 0 });
    this.lens = skin({ coat: 1, key: 'lens', frag: 'if(vOn<.5)diffuseColor.rgb*=.55+.9*vOn;' });
    this.lacquer = skin({ coat: 1, key: 'lacquer' });
    this.gl = glass();
    this.big();
    this.lp = Array.from({ length: LAMPS }, () => ({}));
    this.sparks();
    this.eyeQ = new T.Quaternion();
  }
  one(g, mat = this.skin, o = {}) {
    const m = new T.Mesh(g, mat);
    m.castShadow = o.cast !== false;
    m.receiveShadow = true;
    this.scene.add(m);
    return m;
  }
  big() {
    const B = this.B,
      b = B.big,
      wide = B.layout === 'wide',
      put = (k, g, y = 0) => {
        const m = this.one(g);
        m.position.set(b[k][0], y, b[k][1]);
        return m;
      },
      pads = (B.pads = []),
      pinsOf = (k, s) => {
        for (const p of s.pins) pads.push([b[k][0] + p[0], b[k][1] + p[1], p[2], p[3]]);
        return s.pins.map((p) => [b[k][0] + p[0], b[k][1] + p[1], p[4]]);
      };
    const c = chip(b.chip[2] - 5, b.chip[3] - 5, 4.2, wide ? 26 : 21, wide ? 15 : 22, 2.05);
    this.chip = put('chip', c.g);
    const cp = pinsOf('chip', c),
      s = screen(b.screen[2], b.screen[3]);
    put('screen', s.g);
    pinsOf('screen', s);
    const m = package_(b.memory[2] - 4, b.memory[3] - 6);
    put('memory', m.g);
    const mp = pinsOf('memory', m);
    // the wires that fan out from the big chips, each to its own hole
    B.vias = [];

    for (const [ps, ,] of [
      [cp, b.chip[0], b.chip[1], 1],
      [mp, b.memory[0], b.memory[1], 1],
    ]) {
      const side = {};
      for (const p of ps) (side[p[2]] ||= []).push(p);
      for (const [d, list] of Object.entries(side))
        list.forEach((p, i) => {
          const mid = (list.length - 1) / 2,
            o = i - mid,
            t = Math.sign(o) || 1,
            k = 1.6 + ((mid - Math.abs(o)) % 4) * 1.55,
            dg = Math.min(2.6, Math.abs(o) * 0.16),
            dv = [
              [1, 0],
              [0, 1],
              [-1, 0],
              [0, -1],
            ][+d],
            a = [p[0], p[1]],
            q = [a[0] + dv[0] * 1.3, a[1] + dv[1] * 1.3],
            e = [q[0] + dv[0] * dg + Math.abs(dv[1]) * dg * t, q[1] + dv[1] * dg + Math.abs(dv[0]) * dg * t],
            f = [e[0] + dv[0] * k, e[1] + dv[1] * k],
            pts = [a, q, e, f],
            at_ = [0];
          for (let j = 1; j < 4; j++)
            at_.push(at_[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]));
          B.fans.push({ pts, at: at_, k: i % 8 });
          B.vias.push([f[0], f[1], 0.5]);
        });
    }
    this.oled = new T.Mesh(
      new T.PlaneGeometry(b.screen[2] - 8, b.screen[3] - 11).rotateX(-Math.PI / 2),
      oled(),
    );
    this.oled.material.uniforms.uSize.value.set(b.screen[2] - 8, b.screen[3] - 11);
    this.oled.position.set(b.screen[0], 5.43, b.screen[1] - 1);
    this.scene.add(this.oled);
    this.die = new T.Mesh(new T.PlaneGeometry(m.W * 2 - 3, m.D * 2 - 3).rotateX(-Math.PI / 2), silicon());
    this.die.material.uniforms.uSize.value.set(m.W * 2 - 3, m.D * 2 - 3);
    this.die.position.set(b.memory[0], 3.1, b.memory[1]);
    this.scene.add(this.die);
    this.lid = put('memory', lid(b.memory[2] - 4, b.memory[3] - 6), 4.6);
    this.lidW = b.memory[2];
    this.lidD = b.memory[3];
    // the studio's board, and the next game's beside it
    const st = (this.st = studio(b.studio[2])),
      [sx, sz] = b.studio;
    this.stBase = this.one(st.base, this.lacquer);
    this.stBase.position.set(sx, 0, sz);
    this.can = this.one(st.can, this.lacquer);
    this.can.position.set(sx + st.at.can[0], st.at.can[1], sz + st.at.can[2]);
    this.crack = this.one(
      st.crack,
      (this.crackM = skin({
        key: 'crack',
        frag: 'gl*=uHeat;',
        uniforms: { uHeat: (this.heat = { value: 1 }) },
      })),
    );
    this.crackM.onBeforeCompile = ((f) => (s) => {
      f(s);
      s.fragmentShader = s.fragmentShader.replace('varying vec3 vM,', 'uniform float uHeat;varying vec3 vM,');
    })(this.crackM.onBeforeCompile);
    this.crack.position.copy(this.can.position);
    this.cap = this.one(st.cap, this.lacquer);
    this.cap.position.set(sx, 0, sz);
    this.star = this.one(st.star, this.crackM);
    this.star.position.set(sx + st.at.star[0], st.at.star[1], sz + st.at.star[2]);
    const [px, pz, pw, pd] = b.plate;
    this.plate = this.one(plate(pw, pd), this.lacquer);
    this.plate.position.set(px, 0, pz);
    this.socks = b.tiles.map(([x, z, s]) => {
      const m = this.one(socket(s));
      m.position.set(x, 3.1, z);
      return m;
    });
    const face = (this.face = drawn(Math.max(1, tiles.length) * 160, 160, () => {}, {}));
    this.tiles = b.tiles.map(([x, z, s], i) => {
      const g = new T.Group(),
        body = new T.Mesh(tileBody(s, tiles[i].late ? '#f7fbff' : '#ffb30f'), this.lacquer);
      body.castShadow = body.receiveShadow = true;
      const p = new T.PlaneGeometry(s * 0.86, s * 0.86).rotateX(-Math.PI / 2),
        uv = p.attributes.uv;
      for (let k = 0; k < 4; k++) uv.setX(k, (uv.getX(k) + i) / tiles.length);
      const f = new T.Mesh(
        p,
        new T.MeshPhysicalMaterial({
          map: face,
          emissiveMap: face,
          emissive: 0xffffff,
          emissiveIntensity: 0.3,
          roughness: 0.3,
          clearcoat: 1,
          clearcoatRoughness: 0.08,
        }),
      );
      f.position.y = 4.63;
      f.receiveShadow = true;
      g.add(body, f);
      const home = [x, z, 3.6];
      const { late } = tiles[i],
        out = late ? b.loose[i - before.length] : null;
      this.scene.add(g);
      return { g, s, home, out, f, late, in: !late, t: 1, x: 0, z: 0, y: 0, r: 0 };
    });
    // Fetch, then Botch: where each lies, and how high it has hopped off the plate
    this.crew = [fetch, botch].map((make, i) => {
      const [x, z, size] = b.crew[i];
      return {
        m: this.one(make(), this.lacquer),
        at: [x, 3.2, z],
        size,
        y: 0,
        v: 0,
        w: 0,
        a: 0,
        t: 3 + i * 1.7,
      };
    });
    const r = rng(3);
    for (let i = 0; i < (wide ? 34 : 22); i++) {
      const E = B.edge,
        f = this.one(fibre(i), this.skin, { cast: false });
      f.position.set(E[0] + r() * (E[2] - E[0]), 0, E[1] + r() * (E[3] - E[1]));
    }
  }
  // one drawing order for every kind of part, however many there are
  parts() {
    const B = this.B,
      by = {};
    for (const p of B.parts) (by[p.kind] ||= []).push(p);
    this.kinds = {};
    for (const [k, list] of Object.entries(by)) {
      const o = GEO[k],
        n = list.length,
        lamp = /led/.test(k),
        mk = (g, mat, shadow) => {
          const m = new T.InstancedMesh(g, mat, n);
          m.castShadow = shadow;
          m.receiveShadow = shadow;
          m.frustumCulled = false;
          if (mat !== this.gl) {
            g.setAttribute('aOn', new T.InstancedBufferAttribute(new Float32Array(n).fill(1), 1));
          }
          if (lamp) m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
          this.scene.add(m);
          return m;
        };
      const e = (this.kinds[k] = {
        list,
        m: mk(o.g, lamp ? this.lens : this.skin, true),
        gl: o.glass ? mk(o.glass, this.gl, false) : null,
      });
      list.forEach((p, i) => {
        p.i = i;
        p.e = e;
        if (lamp) e.m.setColorAt(i, C.set(p.hue || '#fff0d8'));
        this.put(p);
      });
      if (e.gl) e.gl.renderOrder = 5;
    }
    const seg = B.parts.find((p) => p.kind === 'seg');
    this.volt = drawn(384, 200, () => {}, {});
    this.voltM = new T.Mesh(
      new T.PlaneGeometry(14.6, 7.6).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({
        map: this.volt,
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    );
    this.voltM.material.color.setScalar(3.2);
    this.seg = seg;
    this.scene.add(this.voltM);
    this.put(seg);
    this.blobs = new T.InstancedMesh(blob(), this.skin, 12);
    this.blobs.geometry.setAttribute('aOn', new T.InstancedBufferAttribute(new Float32Array(12).fill(1), 1));
    this.blobs.count = 0;
    this.blobs.frustumCulled = false;
    this.scene.add(this.blobs);
  }
  put(p) {
    M4.compose(
      P3.set(p.X, p.y, p.Z),
      Q.setFromEuler(E.set(p.tx, (p.r * Math.PI) / 2, p.tz)),
      S3.set(1, 1, 1),
    );
    p.e.m.setMatrixAt(p.i, M4);
    p.e.m.instanceMatrix.needsUpdate = true;
    if (p.e.gl) {
      p.e.gl.setMatrixAt(p.i, M4);
      p.e.gl.instanceMatrix.needsUpdate = true;
    }
    if (p === this.seg && this.voltM) {
      this.voltM.position.set(p.X, p.y + 5.62, p.Z);
    }
  }
  on(p, v) {
    const a = p.e.m.geometry.attributes.aOn;
    if (Math.abs(a.array[p.i] - v) > 0.004) {
      a.array[p.i] = v;
      a.needsUpdate = true;
    }
  }
  tint(p, c) {
    p.e.m.setColorAt(p.i, C.set(c));
    p.e.m.instanceColor.needsUpdate = true;
    p.hue = c;
  }
  rewire(probe) {
    this.cu.fill(copper(this.B, probe));
  }
  reprint() {
    this.sk.fill(print(this.B));
  }
  blobsAt(list) {
    list.slice(0, 12).forEach((q, i) => {
      this.blobs.setMatrixAt(i, M4.compose(P3.set(q[0], 0.02, q[1]), Q.identity(), S3.setScalar(q[2])));
    });
    this.blobs.count = Math.min(12, list.length);
    this.blobs.instanceMatrix.needsUpdate = true;
    S3.set(1, 1, 1);
  }
  /* letters on the tiles: navy bars on a lit face, sixteen of them, like a real letter display */
  letters(t) {
    this.word = t;
    const L = {
        tl: [0, 0, 0.5, 0],
        tr: [0.5, 0, 1, 0],
        ul: [0, 0, 0, 0.5],
        ur: [1, 0, 1, 0.5],
        ml: [0, 0.5, 0.5, 0.5],
        mr: [0.5, 0.5, 1, 0.5],
        ll: [0, 0.5, 0, 1],
        lr: [1, 0.5, 1, 1],
        bl: [0, 1, 0.5, 1],
        br: [0.5, 1, 1, 1],
        uv: [0.5, 0, 0.5, 0.5],
        lv: [0.5, 0.5, 0.5, 1],
        d1: [0, 0, 0.5, 0.5],
        d2: [1, 0, 0.5, 0.5],
        d3: [0.5, 0.5, 0, 1],
        d4: [0.5, 0.5, 1, 1],
      },
      G = {
        A: 'tl tr ul ur ml mr ll lr',
        B: 'tl tr ur lr br bl uv lv mr',
        C: 'tl tr ul ll bl br',
        D: 'tl tr ur lr br bl uv lv',
        E: 'tl tr ul ml ll bl br mr',
        F: 'tl tr ul ml ll',
        G: 'tl tr ul ll bl br lr mr',
        H: 'ul ll ml mr ur lr',
        I: 'uv lv tl tr bl br',
        J: 'ur lr bl br ll',
        K: 'ul ll ml d2 d4',
        L: 'ul ll bl br',
        M: 'ul ll d1 d2 ur lr',
        N: 'ul ll d1 d4 ur lr',
        O: 'tl tr ul ur ll lr bl br',
        P: 'tl tr ul ur ml mr ll',
        Q: 'tl tr ul ur ll lr bl br d4',
        R: 'tl tr ul ur ml mr ll d4',
        S: 'tl tr ul ml mr lr bl br',
        T: 'tl tr uv lv',
        U: 'ul ll ur lr bl br',
        V: 'ul ll d3 d2',
        W: 'ul ll d3 d4 ur lr',
        X: 'd1 d2 d3 d4',
        Y: 'd1 d2 lv',
        Z: 'tl tr d2 d3 bl br',
      };
    this.face.repaint((x) => {
      for (const { i, late } of tiles) {
        x.save();
        x.translate(i * 160, 0);
        const g = x.createLinearGradient(0, 0, 0, 160);
        if (!late) {
          g.addColorStop(0, '#ffd25a');
          g.addColorStop(1, '#ffb01a');
        } else {
          g.addColorStop(0, '#ffffff');
          g.addColorStop(1, '#e6f2fc');
        }
        x.fillStyle = g;
        x.fillRect(0, 0, 160, 160);
        const on = new Set((G[t[i]] || '').split(' '));
        x.lineCap = 'round';
        for (const pass of [0, 1])
          for (const [k, [a, b, c, d]] of Object.entries(L)) {
            if (!!pass !== on.has(k)) continue;
            const X = (v) => 47 + v * 66,
              Y = (v) => 30 + v * 100,
              l = Math.hypot(X(c) - X(a), Y(d) - Y(b)),
              e = 7.5 / l,
              m = (p, q, f) => p + (q - p) * f;
            x.lineWidth = pass ? 17 : 13;
            x.strokeStyle = pass ? '#0f1b4a' : late ? '#cfe0ee77' : '#f0a51466';
            x.beginPath();
            x.moveTo(m(X(a), X(c), e), m(Y(b), Y(d), e));
            x.lineTo(m(X(a), X(c), 1 - e), m(Y(b), Y(d), 1 - e));
            x.stroke();
          }
        x.restore();
      }
    });
  }
  digits(t) {
    if (t === this.shown) return;
    this.shown = t;
    const D = {
      0: 'abcdef',
      1: 'bc',
      2: 'abged',
      3: 'abgcd',
      4: 'fgbc',
      5: 'afgcd',
      6: 'afgedc',
      7: 'abc',
      8: 'abcdefg',
      9: 'abcdfg',
      ' ': '',
      '-': 'g',
    };
    this.volt.repaint((x) => {
      x.clearRect(0, 0, 384, 200);
      x.fillStyle = '#000';
      x.fillRect(0, 0, 384, 200);
      x.setTransform(1, 0, -0.12, 1, 18, 0);
      let i = 0;
      for (const c of t.replace('.', '')) {
        const X = 26 + i * 116,
          Y = 24,
          w = 72,
          h = 152,
          g = 5,
          k = 17,
          bar = (on, pts) => {
            x.fillStyle = on ? '#ff3a22' : '#170403';
            x.beginPath();
            pts.forEach((p, j) => x[j ? 'lineTo' : 'moveTo'](X + p[0], Y + p[1]));
            x.fill();
          },
          H = (y, on) =>
            bar(on, [
              [g, y],
              [g + k / 2, y - k / 2],
              [w - g - k / 2, y - k / 2],
              [w - g, y],
              [w - g - k / 2, y + k / 2],
              [g + k / 2, y + k / 2],
            ]),
          Vv = (a, y0, y1, on) =>
            bar(on, [
              [a, y0 + g],
              [a + k / 2, y0 + g + k / 2],
              [a + k / 2, y1 - g - k / 2],
              [a, y1 - g],
              [a - k / 2, y1 - g - k / 2],
              [a - k / 2, y0 + g + k / 2],
            ]),
          s = D[c] || '';
        H(0, s.includes('a'));
        H(h / 2, s.includes('g'));
        H(h, s.includes('d'));
        Vv(0, 0, h / 2, s.includes('f'));
        Vv(w, 0, h / 2, s.includes('b'));
        Vv(0, h / 2, h, s.includes('e'));
        Vv(w, h / 2, h, s.includes('c'));
        if (t.indexOf('.') === i + 1) {
          x.fillStyle = '#ff3a22';
          x.beginPath();
          x.arc(X + w + 21, Y + h, 10, 0, TAU);
          x.fill();
        }
        i++;
      }
      x.setTransform(1, 0, 0, 1, 0, 0);
    });
  }
  /* sparks: short streaks that bounce */
  sparks() {
    const n = (this.sn = 220),
      g = new T.BufferGeometry();
    this.sp = new Float32Array(n * 6);
    this.sc = new Float32Array(n * 6);
    this.sv = Array.from({ length: n }, () => ({ t: 0, p: V(), v: V(), c: [1, 0.7, 0.3] }));
    g.setAttribute('position', new T.BufferAttribute(this.sp, 3));
    g.setAttribute('color', new T.BufferAttribute(this.sc, 3));
    const m = new T.LineSegments(
      g,
      new T.ShaderMaterial({
        vertexColors: true,
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        vertexShader:
          'varying vec3 vC;void main(){vC=color;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}',
      }),
    );
    m.frustumCulled = false;
    m.visible = false;
    this.spk = m;
    this.scene.add(m);
    this.sk_ = 0;
  }
  spark(x, y, z, n = 8, v = 60, c = [6, 3.6, 1.4]) {
    for (let i = 0; i < n; i++) {
      const s = this.sv[this.sk_++ % this.sn],
        a = Math.random() * TAU,
        e = Math.random();
      s.t = 0.35 + Math.random() * 0.8;
      s.p.set(x, y, z);
      s.v.set(Math.cos(a) * v * (0.3 + e), v * (0.4 + Math.random() * 0.9), Math.sin(a) * v * (0.3 + e));
      s.c = c;
    }
  }
  fly(dt) {
    let any = false;
    for (let i = 0; i < this.sn; i++) {
      const s = this.sv[i],
        o = i * 6;
      if (s.t <= 0) {
        for (let k = 0; k < 6; k++) this.sc[o + k] = 0;
        continue;
      }
      any = true;
      s.t -= dt;
      s.v.y -= 260 * dt;
      s.p.addScaledVector(s.v, dt);
      if (s.p.y < 0.2 && s.v.y < 0) {
        s.p.y = 0.2;
        s.v.y *= -0.45;
        s.v.x *= 0.7;
        s.v.z *= 0.7;
      }
      const k = Math.min(1, s.t * 2.4);
      this.sp.set([s.p.x, s.p.y, s.p.z, s.p.x - s.v.x * 0.02, s.p.y - s.v.y * 0.02, s.p.z - s.v.z * 0.02], o);
      this.sc.set([s.c[0] * k, s.c[1] * k * k, s.c[2] * k * k, 0, 0, 0], o);
    }
    this.spk.visible = any;
    if (any) {
      this.spk.geometry.attributes.position.needsUpdate = true;
      this.spk.geometry.attributes.color.needsUpdate = true;
    }
    return any;
  }
  /* the lamps nearest the view light the board for real */
  lamps(list, x, z) {
    list.sort((a, b) => b.k - a.k);
    for (let i = 0; i < LAMPS; i++) {
      const l = list[i],
        p = U.uLp.value[i],
        c = U.uLc.value[i];
      if (!l) {
        c.w = 0;
        continue;
      }
      p.set(l.x, l.y, l.z, l.r || 3);
      C.set(l.c);
      c.set(C.r, C.g, C.b, l.i);
    }
  }
  size(w, h, dpr) {
    this.look.size(w, h, dpr);
    const { W, H } = this.look;
    if (this.tc?.width === W && this.tc?.height === H && this.w === w && this.h === h) return;
    this.tc?.dispose();
    this.ts?.dispose();
    this.tc = new T.WebGLRenderTarget(W, H, {
      type: T.HalfFloatType,
      minFilter: T.NearestFilter,
      magFilter: T.NearestFilter,
    });
    this.ts = new T.WebGLRenderTarget(W, H, { type: T.UnsignedByteType, depthBuffer: false });
    U.tCu.value = this.tc.texture;
    U.tSk.value = this.ts.texture;
    U.uPx.value.set(1 / W, 1 / H);
    this.cam.aspect = w / h;
    this.w = w;
    this.h = h;
  }
  // look at (x, z) from a height that shows w by h millimetres
  aim(o) {
    const c = this.cam,
      t = Math.tan((c.fov * Math.PI) / 360),
      a = (o.tilt * Math.PI) / 180,
      y = (o.yaw * Math.PI) / 180,
      d = Math.max(o.w / 2 / (t * c.aspect), (o.h * Math.cos(a)) / 2 / t) * (o.zoom || 1);
    this.d = d;
    const X = o.x,
      Z = o.z;
    c.position.set(X + Math.sin(y) * Math.sin(a) * d, Math.cos(a) * d, Z + Math.cos(y) * Math.sin(a) * d);
    c.up.set(0, 1, 0);
    c.lookAt(X, 0, Z);
    c.near = Math.max(8, d * 0.3);
    c.far = d * 4 + 300;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.look.lens.focus = d;
    const n = (this._n ||= V());
    n.set(0, 1, 0).applyQuaternion((this._q ||= new T.Quaternion()));
    const vm = c.matrixWorldInverse;
    n.set(0, 1, 0).transformDirection(vm);
    const p = V(X, 0, Z).applyMatrix4(vm);
    this.look.U.uPl.value.set(n.x, n.y, n.z, n.dot(p));
    this.look.U.uTn.value.set(t * c.aspect, t, 0.93);
    const k = this.key,
      r = Math.max(o.w, o.h * 0.75) * 0.72 + 12;
    k.target.position.set(X, 0, Z);
    k.position.set(X - 70, 165, Z - 105);
    const s = k.shadow.camera;
    if (Math.abs((this.sr || 0) - r) > 2) {
      this.sr = r;
      s.left = s.bottom = -r;
      s.right = s.top = r;
      s.near = 20;
      s.far = 420;
      s.updateProjectionMatrix();
    }
    this.pv = (this.pv || new T.Matrix4()).multiplyMatrices(c.projectionMatrix, vm);
  }
  // where a point of the board is on the page, and the matrix that lays a page element on it. "k" page pixels make a millimetre.
  lay(x, y, z, k = 10) {
    const e = this.pv.elements,
      W = this.w,
      H = this.h,
      row = (a, b, c, d) => {
        const X = e[0] * a + e[4] * b + e[8] * c + e[12] * d,
          Y = e[1] * a + e[5] * b + e[9] * c + e[13] * d,
          w = e[3] * a + e[7] * b + e[11] * c + e[15] * d;
        return [(X + w) * 0.5 * W, (w - Y) * 0.5 * H, w];
      },
      u = row(1 / k, 0, 0, 0),
      v = row(0, 0, 1 / k, 0),
      o = row(x, y, z, 1),
      q = 1 / o[2],
      f = (n) => (n * q).toFixed(9);
    return o[2] < 5
      ? null
      : `matrix3d(${f(u[0])},${f(u[1])},0,${f(u[2])},${f(v[0])},${f(v[1])},0,${f(v[2])},0,0,1,0,${f(o[0])},${f(o[1])},0,1)`;
  }
  ground(px, py, y = 0) {
    const c = this.cam,
      d = (this._d ||= V())
        .set((px / this.w) * 2 - 1, 1 - (py / this.h) * 2, 0.5)
        .unproject(c)
        .sub(c.position),
      t = (y - c.position.y) / d.y;
    return [c.position.x + d.x * t, c.position.z + d.z * t];
  }
  render() {
    const r = this.look.r,
      sh = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    r.setRenderTarget(this.tc);
    r.setClearColor(0x000000, 0);
    r.clear();
    this.clear99 ||= this.look.mat('void main(){gl_FragColor=vec4(99.,0.,0.,0.);}', {});
    this.look.blit(this.clear99, this.tc);
    r.clear(false, true, false);
    r.render(this.sCu, this.cam);
    r.setRenderTarget(this.ts);
    r.clear();
    r.render(this.sSk, this.cam);
    r.setClearColor(0x030504, 1);
    r.shadowMap.autoUpdate = sh;
    this.look.render(this.scene, this.cam);
  }
  get tris() {
    return this.look.tris;
  }
  get calls() {
    return this.look.calls;
  }
}
