/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The hall and everything in it, as the card draws it: the room, the cloud of things on their threads, the shadow it throws, and all of it again in the polished floor.
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { HALL, sunAt } from './picture.js';
import { SHEET, bounce, sunColour } from './light.js';
import { materials, program } from './programs.js';
import { beams, dust, room } from './room.js';
import { about, loner, things, threads } from './cloud.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const TILE = `h+=tf(p,6.)*.5+tf(p+.3,24.)*.25;id=vec3(tf(p+.7,3.),tn(p*220.,220.),tf(p+.1,60.));`;

const SPARE = 40; // threads for what is not in the cloud

export class Hall {
  constructor(canvas, { still = false, small = false } = {}) {
    const look = (this.look = new Look(canvas, { still })),
      r = (this.r = look.r);
    this.small = small;
    const gl = r.getContext(),
      info = gl.getExtension('WEBGL_debug_renderer_info'),
      basic = (this.basic =
        /swiftshader|llvmpipe|software|basic render/i.test(
          gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER),
        ) && !new URLSearchParams(location.search).has('still'));
    look.samples = basic ? 0 : look.compact ? 2 : 4;
    look.pixels = basic ? 0.95e6 : look.compact ? 1.4e6 : 2.65e6;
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
    const edge = basic ? 1024 : look.compact ? 1536 : 2304;
    const S = (this.shadow = new T.WebGLRenderTarget(edge, edge / 2, {
      depthTexture: new T.DepthTexture(edge, edge / 2, T.UnsignedIntType),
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
      uCoat: { value: one },
      uSign: { value: V(0, 0, 1) },
      uTK: { value: 0 },
      uTE: { value: new T.Vector4() },
      uTF: { value: V() },
      // the boards that are painted across the things: where each is in the picture, and how far down the sheet of paint
      uTR: { value: [0, 1, 2, 3].map(() => new T.Vector4()) },
      uTO: { value: new T.Vector4() },
      uTS: { value: new T.Vector2(1, 1) },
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
    const sh = program(U, small);
    this.mats = materials(U, small);
    this.scene = new T.Scene();
    this.sunScene = new T.Scene();
    this.mirScene = new T.Scene();
    room(this, sh);
    things(this, this.mats, small || basic);
    about(this, this.mats);
    this.spare = [];
    threads(this, sh, SPARE);
    dust(this, sh, small);
    beams(look, U);
    this.lightCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.q = new T.Quaternion();
  }

  // something that is moved by hand, and a thread for it: { x, y, z, on }
  loner(shape, light) {
    return loner(this, this.mats, shape, light);
  }
  thread() {
    const s = { x: 0, y: 0, z: 0, on: 0 };
    this.spare.push(s);
    return s;
  }
  /* s: how many pixels one unit of the picture is */
  size(w, h, dpr, s) {
    this.s = s;
    this.w = w;
    this.h = h;
    this.look.size(w, h, dpr);
    const mw = Math.max(1, this.look.W >> 1),
      mh = Math.max(1, this.look.H >> 1);
    if (this.mir) this.mir.setSize(mw, mh);
    else
      this.mir = new T.WebGLRenderTarget(mw, mh, {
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
      s = this.s,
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
  colour(key, canvas) {
    const u = this.U[key],
      old = u.value,
      { width, height } = canvas;
    if (
      old.isCanvasTexture &&
      old.image === canvas &&
      old.userData.w === width &&
      old.userData.h === height
    ) {
      old.needsUpdate = true;
      return old;
    }
    if (old.isCanvasTexture) old.dispose();
    const tex = (u.value = new T.CanvasTexture(canvas));
    tex.userData.w = width;
    tex.userData.h = height;
    return tex;
  }
  enamel(canvas, centre) {
    this.colour('uCoat', canvas);
    this.U.uSign.value.set(...centre);
  }
  paint(slot, canvas, m, k) {
    const U = this.U,
      n = slot ? 'uPB' : 'uPA';
    if (canvas) {
      const t = this.colour(n, canvas);
      t.format = T.RGBAFormat;
      t.generateMipmaps = true;
      t.minFilter = T.LinearMipmapLinearFilter;
      t.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy());
    }
    if (m) U[n + 'm'].value.copy(m);
    U.uPk.value[slot ? 'y' : 'x'] = k;
  }
  // for a slow machine: plainer shapes and fewer samples
  thrift() {
    for (const [q, lo] of this.fine) q.geometry = lo;
    this.fine = [];
    this.look.samples = Math.min(2, this.look.samples);
  }
  // something painted across the things themselves, from the place o where you will stand. rects: the boards, in the picture's own units; paint: all of them, one under the other. T holds how each thing hung when it was painted, and on which board
  board(paint, o, rects, w, h) {
    const U = this.U;
    const t = this.colour('uTP', paint);
    t.format = T.RGBAFormat;
    t.premultiplyAlpha = true;
    t.generateMipmaps = true;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    U.uTE.value.set(o.x, o.y, o.z, o.yaw);
    U.uTF.value.set(o.F, o.cx, o.cy);
    let down = 0;
    rects.forEach((r, i) => {
      U.uTR.value[i].set(...r);
      U.uTO.value.setComponent(i, down);
      down += r[3];
    });
    U.uTS.value.set(w, h);
  }
  repainted() {
    this.U.uTP.value.needsUpdate = true;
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
    this.spare.forEach((s, k) => {
      const b = (this.n + k) * 4;
      tA.array.set([s.x, s.y, s.z, 0], b);
      tB.array.set([s.x, roof, s.z, s.on], b);
    });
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
