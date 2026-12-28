/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The painter. A scene is lit and looked at once, the way a painter looks at a table, and then laid down again from nothing: big thin strokes first,
// small loaded ones last, each one following the form it describes. Paint has a colour and a height, so light can rake across it afterwards.
import * as T from './kit/three.min.js';
import { clamp, mix, noise, rng, smooth } from './kit/shape.js';
import { GLSL } from './kit/look.js';

const SEG = 9,
  V2 = T.Vector2,
  V4 = T.Vector4;
const STROKE_V = `precision highp float;in vec2 position;in vec4 a0,a1,a2,a3;uniform vec4 uView;out vec2 vS;out vec4 vC,vL;
vec2 P(int i){return i<=0?a0.xy:i==1?a0.zw:i==2?a1.xy:a1.zw;}
void main(){float t=position.x*3.;int i=int(min(2.,floor(t)));t-=float(i);vec2 b=P(i),c=P(i+1),a=i==0?2.*b-c:P(i-1),d=i==2?2.*c-b:P(i+2);float t2=t*t,t3=t2*t;
vec2 p=.5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t2+(3.*b-a-3.*c+d)*t3),g=(c-a)+2.*(2.*a-5.*b+4.*c-d)*t+3.*(3.*b-a-3.*c+d)*t2;g=normalize(g+1e-7);
float s=position.x,w=a2.w*(.72+.28*sin(min(s*2.2,1.)*3.14159*.5+.25)*1.)*(1.-.35*smoothstep(.7,1.,s));p+=vec2(-g.y,g.x)*position.y*w;if(s<=0.)p-=g*w*.45;if(s>=1.)p+=g*w*.3;
vS=vec2(s,position.y);vC=vec4(a2.rgb,a2.w);vL=a3;gl_Position=vec4((p-uView.xy)/(uView.zw-uView.xy)*2.-1.,0.,1.);}`;
const STROKE_F = `precision highp float;in vec2 vS;in vec4 vC,vL;layout(location=0) out vec4 oC;layout(location=1) out vec4 oH;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1)),f.x),f.y);}
void main(){float s=vS.x,v=vS.y,L=vL.z,z=vL.y;float b=n2(vec2(v*3.6+z*71.,s*L*.30+z*13.))*.62+n2(vec2(v*10.+z*137.,s*L*.5))*.38;
float e=abs(v)+(b-.5)*.42,a=1.-smoothstep(.74,.98,e);a*=smoothstep(-.02,.05+.10*b,s);float q=clamp((s-.60)/.42,0.,1.);a*=smoothstep(q-.22,q+.10,b*1.12+.06);a*=vL.w;if(a<.01)discard;
float r=smoothstep(.5,.80,abs(v))*(1.-smoothstep(.80,1.,abs(v)));float h=vL.x*(.30+.85*b*b+.42*r+.55*exp(-pow((s-.93)*11.,2.)));
oC=vec4(clamp(vC.rgb*(1.+(b-.5)*.20),0.,1.),a);oH=vec4(h*min(1.,vC.a*95.+.25),vL.x,0.,a);}`;
const TONE = `uniform sampler2D t;uniform float k;uniform vec4 uG;void main(){vec3 c=texture2D(t,vUv).rgb*k;c=1.-exp(-c*uG.x);c=pow(c,vec3(.4545));c=mix(c,c*c*(3.-2.*c),uG.z);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uG.y);c=mix(c,c*vec3(1.03,.97,.86)+vec3(.018,.010,.004),1.-smoothstep(.0,.55,l));gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
// what dries on top: canvas threads where the paint is thin, a net of cracks, each island lifting a little at its edges, and dirt in every hollow
const FINISH = `${GLSL.TILE}
uniform sampler2D tA,tB;uniform vec4 uView;uniform vec2 uPx;uniform float uAge;
float fbn(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*tn(p,4096.);p=p*2.03+17.;a*=.5;}return s;}
float weave(vec2 p){p*=300.;p+=.5*vec2(tn(p*.05,4096.),tn(p*.05+40.,4096.));vec2 f=fract(p)-.5,c=floor(p);float k=mod(c.x+c.y,2.);vec2 a=cos(f*3.14159);return mix(a.x*(.6+.4*a.y),a.y*(.6+.4*a.x),k)*(.8+.4*h21(c));}
vec3 crack(vec2 p,float lum){vec2 w=vec2(fbn(p*7.),fbn(p*7.+31.))-.5;float where=smoothstep(.38,.60,fbn(p*2.6+5.));vec3 a=cells((p*vec2(33.,28.)+w*3.4)/512.,512.);vec3 b=cells((p*vec2(104.,92.)+w*4.)/1024.,1024.);
float f=fwidth(p.y),wa=.004+.020*tn(p*30.,4096.),wb=.006+.02*tn(p*80.,4096.),ca=(1.-smoothstep(wa,wa+f*30.*.9+.006,a.x))*(wa+.004)/(wa+f*14.),cb=(1.-smoothstep(wb,wb+f*96.*.9+.01,b.x))*(wb+.01)/(wb+f*40.)*smoothstep(.25,.7,lum+where*.4-.15);
return vec3(max(ca*(.26+.58*where),cb*.62*where),smoothstep(.22,.0,a.x)*.55+smoothstep(.2,.0,b.x)*.18*where,a.z);}
float hgt(vec2 u){float h=texture2D(tB,u).x;vec2 p=mix(uView.xy,uView.zw,u);return h+weave(p)*.095*(1.-smoothstep(.10,.75,h));}
void main(){vec2 p=mix(uView.xy,uView.zw,vUv);vec4 A=texture2D(tA,vUv);float h=hgt(vUv),lum=dot(A.rgb,vec3(.3,.59,.11));vec3 k=crack(p,lum)*uAge;float e=(uView.w-uView.y)/900.;
vec2 g=vec2(hgt(vUv+vec2(uPx.x,0.))-hgt(vUv-vec2(uPx.x,0.)),hgt(vUv+vec2(0.,uPx.y))-hgt(vUv-vec2(0.,uPx.y)))*.5;g*=.0030/(uPx.y*(uView.w-uView.y));vec3 c1=crack(p+vec2(e,0.),lum),c2=crack(p+vec2(0.,e),lum);g+=vec2(c1.y-k.y,c2.y-k.y)*uAge*.38*(.0011/e);
float n=0.;for(int i=0;i<8;i++){float a=float(i)*.785;n+=texture2D(tB,vUv+vec2(cos(a),sin(a))*uPx*7.).x;}float low=clamp((n/8.-h)*1.6+.35,0.,1.);
OUT}`;

export class Easel {
  constructor(w) {
    this.w = w;
    this.look = w.look;
    this.r = w.look.r;
    const P = [],
      I = [];
    for (let i = 0; i <= SEG; i++) P.push(i / SEG, -1, i / SEG, 1);
    for (let i = 0; i < SEG; i++) {
      const a = i * 2;
      I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    this.rib = [new Float32Array(P), I];
    this.view = { value: new V4(0, 0, 1, 1) };
    this.brush = new T.RawShaderMaterial({
      glslVersion: '300 es',
      vertexShader: STROKE_V,
      fragmentShader: STROKE_F,
      uniforms: { uView: this.view },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendEquation: T.AddEquation,
      blendSrc: T.SrcAlphaFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      blendSrcAlpha: T.OneFactor,
      blendDstAlpha: T.OneMinusSrcAlphaFactor,
    });
    this.flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.form = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { uN: { value: new V2(1, 60) } },
      vertexShader:
        'varying vec3 n;varying float z;void main(){vec3 transformed=position,objectNormal=normal;\n#ifdef USE_INSTANCING\ntransformed=(instanceMatrix*vec4(position,1.)).xyz;objectNormal=mat3(instanceMatrix)*normal;\n#endif\nn=normalMatrix*objectNormal;vec4 p=modelViewMatrix*vec4(transformed,1.);z=-p.z;gl_Position=projectionMatrix*p;}',
      fragmentShader:
        'varying vec3 n;varying float z;uniform vec2 uN;void main(){vec3 q=normalize(n);if(!gl_FrontFacing)q=-q;gl_FragColor=vec4(q*.5+.5,clamp((z-uN.x)/(uN.y-uN.x),0.,1.));}',
    });
    const L = this.look;
    this.mAdd = L.mat(
      'uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(t,vUv).rgb,vec3(30.))*k,1.);}',
      { t: { value: null }, k: { value: 1 } },
    );
    Object.assign(this.mAdd, {
      transparent: true,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      blendEquation: T.AddEquation,
    });
    this.mTone = L.mat(TONE, { t: { value: null }, k: { value: 1 }, uG: { value: new V4(1.35, 1.1, 0, 0) } });
    const fu = {
      tA: { value: null },
      tB: { value: null },
      uView: this.view,
      uPx: { value: new V2() },
      uAge: { value: 1 },
    };
    this.mCol = L.mat(
      FINISH.replace(
        'OUT',
        'float gr=.62+.75*fbn(p*2.1+9.)+.35*low+.25*k.x-.12;gr*=.86+.28*tn(vec2(p.x*46.,p.y*2.2),4096.);gl_FragColor=vec4(A.rgb,clamp(gr*.62,0.,1.));',
      ),
      fu,
    );
    this.mNor = L.mat(FINISH.replace('OUT', 'gl_FragColor=vec4(clamp(-g*.5+.5,0.,1.),k.x,low);'), fu);
    this.fu = fu;
  }

  rt(w, h, o = {}) {
    const t = new T.WebGLRenderTarget(w, h, { type: T.UnsignedByteType, depthBuffer: false, ...o });
    for (const x of t.textures || [t.texture]) x.anisotropy = o.generateMipmaps ? 8 : 1;
    return t;
  }
  // look at a scene in soft light: the lamp is moved a little for every pass, and some passes only gather the shade that falls between things
  *look_at(
    scene,
    cam,
    {
      W,
      H,
      sun,
      from,
      soft = 0.16,
      key = 14,
      dome = 8,
      power = 4,
      fill = 0.42,
      fillC = '#8fa0b4',
      lit = null,
      grade = [1.15, 1.14],
      read = true,
    },
  ) {
    const r = this.r,
      tmp = this.rt(W, H, { type: T.HalfFloatType, depthBuffer: true }),
      acc = this.rt(W, H, { type: T.HalfFloatType }),
      out = this.rt(W, H),
      nor = this.rt(W, H, { depthBuffer: true }),
      R = rng(5),
      d = new T.Vector3(),
      keep = sun.color.clone(),
      n = key + dome,
      reach = sun.userData.reach || 40;
    r.setRenderTarget(acc);
    r.setClearColor(0, 1);
    r.clear();
    scene.updateMatrixWorld();
    for (let i = 0; i < n; i++) {
      const k = i < key;
      if (k) {
        const a = (i + 0.5) / key,
          q = i * 2.39996,
          s = Math.sqrt(a) * soft;
        d.set(
          from[0] + Math.cos(q) * s,
          from[1] + Math.sin(q) * s,
          from[2] + Math.sin(q * 1.7) * s * 0.5,
        ).normalize();
        sun.color.copy(keep);
        sun.intensity = power;
      } else {
        const j = i - key,
          y = (j + 0.5) / dome,
          q = j * 2.39996,
          s = Math.sqrt(1 - y * y);
        d.set(Math.cos(q) * s, y * 0.9 + 0.1, Math.sin(q) * s * 0.7 + 0.3).normalize();
        sun.color.set(fillC);
        sun.intensity = fill;
      }
      sun.position.copy(sun.target.position).addScaledVector(d, reach);
      lit?.(k, i);
      cam.setViewOffset(W, H, R() - 0.5, R() - 0.5, W, H);
      cam.updateMatrixWorld();
      r.setRenderTarget(tmp);
      r.setClearColor(0, 1);
      r.clear();
      r.render(scene, cam);
      this.mAdd.uniforms.t.value = tmp.texture;
      this.mAdd.uniforms.k.value = 1 / (k ? key : dome);
      this.look.blit(this.mAdd, acc);
      yield;
    }
    sun.color.copy(keep);
    cam.clearViewOffset();
    this.mTone.uniforms.t.value = acc.texture;
    this.mTone.uniforms.uG.value.set(grade[0], grade[1], grade[2] ?? 0.45, 0);
    this.look.blit(this.mTone, out);
    this.form.uniforms.uN.value.set(cam.near, cam.userData.far || cam.far);
    scene.overrideMaterial = this.form;
    r.setRenderTarget(nor);
    r.setClearColor(0x8080ff, 1);
    r.clear();
    r.render(scene, cam);
    scene.overrideMaterial = null;
    r.setClearColor(0, 1);
    yield;
    r.setRenderTarget(null);
    tmp.dispose();
    acc.dispose();
    const ref = { W, H, tex: out, form: nor };
    // An infrared sketch samples these two textures directly. Only the
    // brush needs the pixels on the CPU. Queue both copies before waiting.
    if (read) {
      ref.col = new Uint8Array(W * H * 4);
      ref.nn = new Uint8Array(W * H * 4);
      const copy = async (target, pixels) => {
        if (r.readRenderTargetPixelsAsync) {
          try {
            await r.readRenderTargetPixelsAsync(target, 0, 0, W, H, pixels);
            return;
          } catch {
            if (r.getContext().isContextLost()) return;
          }
        }
        r.readRenderTargetPixels(target, 0, 0, W, H, pixels);
      };
      yield Promise.all([copy(out, ref.col), copy(nor, ref.nn)]);
    }
    return ref;
  }

  // decide every stroke. view: which part of the painting this reference shows, in painting heights
  *decide(ref, view, layers, seed = 1, { where = null, each = null } = {}) {
    const { W, H, col, nn } = ref,
      R = rng(seed * 7919),
      S = H / (view[3] - view[1]),
      // The full-size image already has exactly the required precision.
      // Accumulate smaller images in linear floats for the direction field.
      lv = [{ w: W, h: H, a: col, rgba: true }];
    const down = (q) => {
      const w = q.w >> 1,
        h = q.h >> 1,
        a = new Float32Array(w * h * 3),
        b = q.a,
        step = q.rgba ? 4 : 3,
        scale = q.rgba ? 0.25 / 255 : 0.25,
        s = q.w * step;
      for (let y = 0, o = 0; y < h; y++)
        for (let x = 0; x < w; x++, o += 3) {
          const i = (y * 2 * q.w + x * 2) * step;
          for (let c = 0; c < 3; c++)
            a[o + c] = (b[i + c] + b[i + step + c] + b[i + s + c] + b[i + s + step + c]) * scale;
        }
      return { w, h, a };
    };
    while (lv.length < 7) lv.push(down(lv.at(-1)));
    yield;
    const q = lv[1],
      E = { w: q.w, h: q.h, a: new Float32Array(q.a.length) },
      F = { w: q.w, h: q.h, a: new Float32Array(q.a.length) },
      lum = (i) => q.a[i] * 0.35 + q.a[i + 1] * 0.5 + q.a[i + 2] * 0.15;
    for (let y = 1; y < q.h - 1; y++)
      for (let x = 1; x < q.w - 1; x++) {
        const o = (y * q.w + x) * 3,
          gx = lum(o + 3) - lum(o - 3),
          gy = lum(o + q.w * 3) - lum(o - q.w * 3),
          n = (y * 2 * W + x * 2) * 4,
          nx = nn[n] / 127.5 - 1,
          ny = nn[n + 1] / 127.5 - 1;
        E.a[o] = gy * gy - gx * gx;
        E.a[o + 1] = -2 * gx * gy;
        E.a[o + 2] = gx * gx + gy * gy;
        F.a[o] = ny * ny - nx * nx;
        F.a[o + 1] = -2 * nx * ny;
      }
    const ev = [E],
      fv = [F];
    while (ev.length < 6) {
      ev.push(down(ev.at(-1)));
      fv.push(down(fv.at(-1)));
    }
    yield;
    const tap = (q, x, y, o) => {
      const s = q.w / W;
      x = clamp(x * s - 0.5, 0, q.w - 1.01);
      y = clamp(y * s - 0.5, 0, q.h - 1.01);
      const i = x | 0,
        j = y | 0,
        u = x - i,
        v = y - j,
        step = q.rgba ? 4 : 3,
        scale = q.rgba ? 1 / 255 : 1,
        k = (j * q.w + i) * step,
        w = q.w * step,
        a = q.a;
      for (let c = 0; c < 3; c++)
        o[c] =
          ((a[k + c] * (1 - u) + a[k + step + c] * u) * (1 - v) +
            (a[k + w + c] * (1 - u) + a[k + w + step + c] * u) * v) *
          scale;
      return o;
    };
    const e = [0, 0, 0],
      f = [0, 0, 0],
      c0 = [0, 0, 0],
      c1 = [0, 0, 0],
      c2 = [0, 0, 0],
      all = [];
    const way = (l, x, y) => {
      tap(ev[Math.min(5, l)], x, y, e);
      tap(fv[Math.min(5, l)], x, y, f);
      const k = Math.min(1, e[2] * 260) / (e[2] + 1e-6),
        t = 0.55 + 0.7 * noise((x / H) * 2.3 + seed, (y / H) * 2.3, seed),
        a = e[0] * k + f[0] * 0.8 + Math.cos(t * 2) * 0.07,
        b = e[1] * k + f[1] * 0.8 + Math.sin(t * 2) * 0.07;
      return Math.atan2(b, a) / 2;
    };
    let done = 0;
    for (const [li, L] of layers.entries()) {
      const r = L.r * S,
        l = clamp(Math.round(Math.log2(Math.max(1, r * 0.8))), 0, 6),
        g = r * L.step,
        list = [],
        nx = Math.ceil(W / g),
        ny = Math.ceil(H / g);
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const x = (i + R()) * g,
            y = (j + R()) * g;
          if (++done % 1600 === 0) yield;
          if (x >= W || y >= H) continue;
          if (where && !where(view[0] + x / S, view[1] + y / S)) continue;
          tap(lv[l], x, y, c0);
          if (L.thr) {
            tap(lv[Math.min(6, l + 2)], x, y, c1);
            const d = Math.abs(c0[0] - c1[0]) + Math.abs(c0[1] - c1[1]) + Math.abs(c0[2] - c1[2]);
            if (d < L.thr * (0.6 + 0.8 * R())) continue;
          }
          // feel along the form both ways until the colour changes
          const pts = [[x, y]],
            st = r * 1.25;
          for (const dir of [1, -1]) {
            let px = x,
              py = y,
              a0 = null;
            for (let n = 0; n < L.len / 2; n++) {
              let a = way(l, px, py),
                dx = Math.cos(a),
                dy = Math.sin(a);
              if (a0 ? dx * a0[0] + dy * a0[1] < 0 : dir < 0) {
                dx = -dx;
                dy = -dy;
              }
              if (a0) {
                dx = dx * 0.7 + a0[0] * 0.3;
                dy = dy * 0.7 + a0[1] * 0.3;
              }
              a0 = [dx, dy];
              px += dx * st;
              py += dy * st;
              if (px < -r || py < -r || px > W + r || py > H + r) break;
              tap(lv[l], px, py, c2);
              if (
                Math.abs(c2[0] - c0[0]) + Math.abs(c2[1] - c0[1]) + Math.abs(c2[2] - c0[2]) >
                (L.keep || 0.22)
              )
                break;
              dir > 0 ? pts.push([px, py]) : pts.unshift([px, py]);
            }
          }
          if (pts.length < 2) {
            const a = way(l, x, y);
            pts.push([x + Math.cos(a) * st, y + Math.sin(a) * st]);
          }
          if (R() < 0.5) pts.reverse();
          const m = pts.length - 1,
            at = (t) => {
              const k = t * m,
                i = Math.min(m - 1, k | 0),
                u = k - i;
              return [
                view[0] + mix(pts[i][0], pts[i + 1][0], u) / S,
                view[1] + mix(pts[i][1], pts[i + 1][1], u) / S,
              ];
            },
            lu = c0[0] * 0.35 + c0[1] * 0.5 + c0[2] * 0.15,
            v = 1 + (R() - 0.5) * 0.07,
            h = (R() - 0.5) * 0.03,
            wd = L.r * (0.75 + 0.5 * R()) * (1 - 0.25 * smooth(0.5, 0, m / L.len));
          list.push([
            lu + (R() - 0.5) * 0.12,
            [
              ...at(0),
              ...at(1 / 3),
              ...at(2 / 3),
              ...at(1),
              clamp(c0[0] * v + h),
              clamp(c0[1] * v),
              clamp(c0[2] * v - h),
              wd,
              (0.07 + 1.05 * smooth(0.3, 0.86, lu)) * L.load,
              R(),
              m * 1.25,
              (L.a || 0.95) * mix(0.8, 1, smooth(0.1, 0.5, lu)),
            ],
          ]);
        }
      // One grain offset per stroke keeps the order stable between engines.
      list.sort((a, b) => a[0] - b[0]);
      const plate = new Float32Array(list.length * 16);
      list.forEach((s, i) => plate.set(s[1], i * 16));
      list.length = 0;
      if (seed === 1 || !each) all.push(plate);
      if (each) yield* each(plate, li);
      yield;
    }
    return all;
  }

  // a sheet to paint on: what is wet, and what it looks like once it is dry
  sheet(view, W, H, ground = [0.34, 0.235, 0.15]) {
    const wet = this.rt(W, H, { count: 2 });
    wet.textures[1].type = T.HalfFloatType;
    const clear = (this.mGround ||= new T.RawShaderMaterial({
      glslVersion: '300 es',
      vertexShader: 'in vec3 position;void main(){gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'precision highp float;uniform vec3 c;layout(location=0) out vec4 a;layout(location=1) out vec4 b;void main(){a=vec4(c,1.);b=vec4(.03,0.,0.,1.);}',
      uniforms: { c: { value: new T.Vector3() } },
      depthTest: false,
      depthWrite: false,
    }));
    clear.uniforms.c.value.set(...ground);
    this.look.blit(clear, wet);
    this.r.setRenderTarget(null);
    const mip = { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter },
      A = this.rt(W, H, mip),
      N = this.rt(W, H, mip);
    return { wet, A, N, W, H, view: new V4(...view), col: A.texture, nor: N.texture, n: 0 };
  }
  // All sheets share one brush. Fill its instance buffer in place and
  // upload only the visible strokes, also when printing a close view.
  brushHead() {
    const limit = 5000,
      g = new T.InstancedBufferGeometry(),
      scene = new T.Scene();
    g.setAttribute('position', new T.BufferAttribute(this.rib[0], 2));
    g.setIndex(this.rib[1]);
    // The strip is a two-coordinate parameterisation, not a set of world positions.
    g.boundingSphere = new T.Sphere();
    const data = new Float32Array(limit * 16),
      b = new T.InstancedInterleavedBuffer(data, 16);
    b.setUsage(T.DynamicDrawUsage);
    for (let i = 0; i < 4; i++) g.setAttribute('a' + i, new T.InterleavedBufferAttribute(b, 4, i * 4));
    const m = new T.Mesh(g, this.brush);
    m.frustumCulled = false;
    scene.add(m);
    return { data, b, g, limit, scene };
  }
  *put(c, strokes) {
    if (Array.isArray(strokes)) {
      for (const layer of strokes) yield* this.put(c, layer);
      return;
    }
    const { data, b, g, limit, scene } = (this.head ??= this.brushHead()),
      v = c.view,
      m = 0.02;
    const print = (n) => {
      c.n += n;
      g.instanceCount = n;
      b.clearUpdateRanges();
      b.addUpdateRange(0, n * 16);
      b.needsUpdate = true;
      this.view.value.copy(v);
      this.r.setRenderTarget(c.wet);
      this.r.render(scene, this.flat);
      this.r.setRenderTarget(null);
    };
    let n = 0;
    for (let i = 0; i < strokes.length; i += 16) {
      const x = (strokes[i] + strokes[i + 6]) / 2,
        y = (strokes[i + 1] + strokes[i + 7]) / 2,
        l =
          Math.abs(strokes[i] - strokes[i + 6]) +
          Math.abs(strokes[i + 1] - strokes[i + 7]) +
          strokes[i + 11] +
          m;
      if (x + l <= v.x || x - l >= v.z || y + l <= v.y || y - l >= v.w) continue;
      for (let j = 0; j < 16; j++) data[n * 16 + j] = strokes[i + j];
      if (++n === limit) {
        print(n);
        n = 0;
        yield;
      }
    }
    if (n) {
      print(n);
      yield;
    }
  }
  finish() {
    this.head?.g.dispose();
    this.head = null;
    for (const mat of [this.mAdd, this.mTone, this.form, this.brush, this.mGround]) mat?.dispose();
  }
  // age 0: painted this morning. 1: cracked all over
  dry(c, age = 1, done = true) {
    const u = this.fu;
    this.view.value.copy(c.view);
    u.tA.value = c.wet.textures[0];
    u.tB.value = c.wet.textures[1];
    u.uPx.value.set(1 / c.W, 1 / c.H);
    u.uAge.value = age;
    this.look.blit(this.mCol, c.A);
    this.look.blit(this.mNor, c.N);
    this.r.setRenderTarget(null);
    if (done) c.wet.dispose();
    return c;
  }
  // the first idea, before any colour: charcoal lines looking for the edges, and a little shade rubbed in
  sketch(ref, more = null) {
    const { W, H } = ref,
      t = this.rt(W * 2, H * 2, {
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
        magFilter: T.LinearFilter,
      }),
      blank =
        more ||
        (() => {
          const d = new T.DataTexture(new Uint8Array(4), 1, 1);
          d.needsUpdate = true;
          return d;
        })();
    const mat = this.look.mat(
      `${GLSL.NOISE}uniform sampler2D tF,tC,tM;uniform vec2 uP;float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float edge(vec2 u,float w){vec2 e=uP*w;vec4 a=texture2D(tF,u+vec2(e.x,0.)),b=texture2D(tF,u-vec2(e.x,0.)),c=texture2D(tF,u+vec2(0.,e.y)),d=texture2D(tF,u-vec2(0.,e.y));float k=length(a.xyz-b.xyz)+length(c.xyz-d.xyz)+18.*(abs(a.w-b.w)+abs(c.w-d.w));vec3 q=texture2D(tC,u+e).rgb-texture2D(tC,u-e).rgb;return smoothstep(.22,.75,k+length(q)*.5);}
void main(){vec2 p=vUv/uP,w=vec2(n(p*.021),n(p*.021+40.))-.5,w2=vec2(n(p*.012+9.),n(p*.012+70.))-.5;float a=edge(vUv+w*uP*4.,1.3)*(.55+.75*n(p*.03+5.)),b=edge(vUv+w2*uP*22.+uP*vec2(3.,-2.),1.1)*.55*n(p*.02+3.);float l=dot(texture2D(tC,vUv+w*uP*6.).rgb,vec3(.33));vec2 h=vec2(p.x+p.y,p.x-p.y)*.7071;float ha=smoothstep(.50,.10,l)*smoothstep(.42,.62,n(vec2(h.x*.055+n(p*.01)*6.,h.y*.42)))*.62;float tooth=n(p*1.1)*.6+n(p*2.6)*.4;float c=max(max(a,b),ha);c=max(c,texture2D(tM,vUv).r*.8);c*=smoothstep(.10,.62,tooth+c*.55);gl_FragColor=vec4(clamp(c,0.,1.),0.,0.,1.);}`,
      {
        tF: { value: ref.form.texture },
        tC: { value: ref.tex.texture },
        tM: { value: blank },
        uP: { value: new V2(1 / W, 1 / H) },
      },
    );
    this.look.blit(mat, t);
    this.r.setRenderTarget(null);
    mat.dispose();
    blank.dispose();
    ref.tex.dispose();
    ref.form.dispose();
    return t.texture;
  }
}
// how a finished picture is built up. r is the brush's half width in painting heights
export const HAND = [
  { r: 0.05, step: 1.0, len: 5, load: 0.35, keep: 0.5 },
  { r: 0.027, step: 0.95, len: 7, load: 0.6, keep: 0.3 },
  { r: 0.0145, step: 1.0, len: 8, load: 0.8, keep: 0.2 },
  { r: 0.008, step: 1.05, len: 9, load: 0.9, thr: 0.05, keep: 0.16 },
  { r: 0.0044, step: 1.1, len: 10, load: 1, thr: 0.07, keep: 0.16 },
  { r: 0.0025, step: 1.25, len: 11, load: 1.1, thr: 0.1, keep: 0.18 },
];

export const FINE = [
  { r: 0.0024, step: 1.15, len: 11, load: 0.9, thr: 0.05, keep: 0.16 },
  { r: 0.00135, step: 1.2, len: 12, load: 1, thr: 0.055, keep: 0.15 },
]; // for a close look
