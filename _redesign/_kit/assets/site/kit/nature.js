/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Ground, grass, trees, water, clouds and weather: things more than one world needs.
import * as T from './three.min.js';
import { clamp, mix, smooth, noise, fbm, rng, TAU } from './shape.js';
import { GLSL } from './look.js';
import { V, geo, pipe, join, Many, sheet } from './geo.js';

// Ground from a height function, with its points packed close together near the middle and far apart at the edge.
export function ground(height, { size = 200, n = 180, mid = [0, 0], pack = 2.2 } = {}) {
  const P = [],
    N = [],
    U = [],
    I = [],
    s = (t) => {
      const k = t * 2 - 1;
      return (Math.sign(k) * Math.pow(Math.abs(k), pack) * size) / 2;
    };
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const x = mid[0] + s(i / n),
        z = mid[1] + s(j / n),
        e = 0.02 + Math.max(Math.abs(s(i / n)), Math.abs(s(j / n))) * 0.012,
        y = height(x, z),
        a = height(x + e, z) - height(x - e, z),
        b = height(x, z + e) - height(x, z - e),
        l = Math.hypot(a, 2 * e, b);
      P.push(x, y, z);
      N.push(-a / l, (2 * e) / l, -b / l);
      U.push(x, z);
    }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i,
        b = a + n + 1;
      I.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return geo(P, N, I, U);
}

// Thin things that light comes through: leaves, petals, paper, cloth. sway bends the top (uv.y) in the wind.
export function thinStuff(
  wind,
  {
    color = '#ffffff',
    rough = 0.6,
    sway = 0,
    back = 1,
    vary = 0.2,
    side = T.DoubleSide,
    cut = '',
    head = '',
    vert = '',
    vhead = '',
    uniforms = {},
    key = '',
    colours = false,
    coat = 0,
  } = {},
) {
  const m = new T.MeshPhysicalMaterial({
    color,
    roughness: rough,
    side,
    vertexColors: colours,
    clearcoat: coat,
    clearcoatRoughness: 0.3,
  });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = wind;
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec2 vL;varying vec3 vP;varying float vK;uniform float uWind;' + vhead,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvL=uv;vP=position;vK=0.;{vec4 o=vec4(0.);\n#ifdef USE_INSTANCING\no=instanceMatrix[3];vK=fract(sin(dot(o.xyz,vec3(12.98,78.23,37.72)))*43758.5);\n#endif\n${sway ? `float k=uv.y*uv.y,a=sin(uWind*1.1+o.x*.31+o.z*.17+position.x*.2)+.5*sin(uWind*2.7+o.x*.9+position.z*.3);transformed.x+=k*a*${sway.toFixed(3)};transformed.z+=k*sin(uWind*.8+o.z*.33)*${(sway * 0.6).toFixed(3)};` : ''}${vert}}`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec2 vL;varying vec3 vP;varying float vK;uniform float uWind;${GLSL.NOISE}float ln2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}${head}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>\nfloat thin=1.;diffuseColor.rgb*=1.+${vary.toFixed(3)}*(vK*2.-1.);${cut}`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
{vec3 L=directionalLights[0].direction;float th=saturate(-dot(normal,L)),sh=1.;vec3 c=pow(max(diffuseColor.rgb,vec3(.001)),vec3(.8))*vec3(1.12,1.1,.75);
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
sh=receiveShadow?getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]):1.;
#endif
reflectedLight.directDiffuse+=c*directionalLights[0].color*(th*.16+.07*pow(saturate(dot(-geometryViewDir,L)*.5+.5),3.))*sh*thin*${back.toFixed(2)};}
#endif`,
      );
  };
  m.customProgramCacheKey = () =>
    ['thin', sway, back, vary, cut, head.length, vert, vhead.length, colours, key].join();
  return m;
}
export const blade = (w = 0.06, bend = 0.35, n = 4) => {
  const P = [],
    N = [],
    U = [],
    I = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      k = w * (1 - t * t * 0.96);
    for (const s of [-1, 1]) {
      P.push(s * k, t, bend * t * t);
      N.push(s * 0.35, 0.35, 1);
      U.push(s * 0.5 + 0.5, t);
    }
  }
  for (let i = 0; i < n; i++) {
    const a = i * 2;
    I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  return geo(P, N, I, U);
};
// grass where "where(x, z)" says so (0 to 1); y comes from the ground
export function grass(
  w,
  height,
  {
    n = 9000,
    where = () => 1,
    spread = 30,
    mid = [0, 0],
    tall = [0.5, 1.2],
    color = '#6f9436',
    width = 0.05,
    sway = 0.22,
    bend = 0.45,
    seed = 3,
    vary = 0.4,
    mat = null,
  } = {},
) {
  const r = rng(seed),
    m = new Many(
      blade(width, bend),
      mat ||
        thinStuff(w.wind, {
          color,
          sway,
          vary,
          rough: 0.55,
          cut: 'diffuseColor.rgb*=.35+.75*vL.y;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,1.15,.6),h21(vec2(vK,3.))*.6);',
        }),
      n,
      { shadow: false },
    );
  for (let i = 0, k = 0; i < n && k < n * 6; k++) {
    const a = r() * TAU,
      d = Math.pow(r(), 0.62) * spread,
      x = mid[0] + Math.cos(a) * d,
      z = mid[1] + Math.sin(a) * d;
    if (r() > where(x, z)) continue;
    const h = mix(tall[0], tall[1], r());
    m.put(x, height(x, z) - 0.02, z, (r() - 0.5) * 0.4, r() * TAU, 0, mix(0.8, 1.3, r()) * h, h, h);
    i++;
  }
  return m.done().mesh;
}

// A tree that grows by dividing. Gives the wood as one mesh, and a list of places and directions for leaves.
export function tree({
  seed = 1,
  height = 8,
  girth = 0.32,
  levels = 5,
  split = [2, 3],
  spread = 0.55,
  lean = 0,
  up = 0.12,
  twist = 0.5,
  taper = 0.72,
  bare = 0.28,
  sides = 9,
} = {}) {
  const r = rng(seed * 7919),
    parts = [],
    tips = [];
  const grow = (p, d, len, rad, lv) => {
    const pts = [p.clone()],
      n = lv === 0 ? 7 : 4,
      q = d.clone(),
      c = p.clone();
    for (let i = 1; i <= n; i++) {
      q.x += (r() - 0.5) * twist * 0.5;
      q.z += (r() - 0.5) * twist * 0.5;
      q.y += up * (lv ? 1 : 0.2) + (r() - 0.5) * twist * 0.2;
      q.normalize();
      c.addScaledVector(q, len / n);
      pts.push(c.clone());
    }
    const end = lv >= levels ? 0.25 : taper;
    parts.push(
      pipe(
        pts,
        (t) => rad * mix(1, end, t) * (lv === 0 ? 1 + 1.1 * Math.pow(1 - t, 9) : 1),
        Math.max(4, sides - lv * 2),
        n * (lv < 2 ? 3 : 1),
      ),
    );
    if (lv >= levels - 1)
      for (let i = 1; i < pts.length; i++)
        tips.push([
          pts[i],
          pts[i]
            .clone()
            .sub(pts[i - 1])
            .normalize(),
          lv,
        ]);
    if (lv >= levels) return;
    const k = split[0] + Math.floor(r() * (split[1] - split[0] + 1)),
      a0 = r() * TAU;
    for (let i = 0; i < k; i++) {
      const a = a0 + (i / k) * TAU + (r() - 0.5) * 0.9,
        s = spread * mix(0.7, 1.25, r()),
        u = new T.Vector3(Math.cos(a), 0, Math.sin(a)),
        e = q.clone().multiplyScalar(Math.cos(s)).addScaledVector(u, Math.sin(s)).normalize();
      grow(c, e, len * mix(0.62, 0.86, r()), rad * end * mix(0.62, 0.82, r()), lv + 1);
    }
    if (lv && lv < levels - 1) {
      const j = pts[Math.floor(n * 0.5)],
        a = r() * TAU,
        e = d
          .clone()
          .multiplyScalar(0.6)
          .add(new T.Vector3(Math.cos(a), 0.3, Math.sin(a)))
          .normalize();
      grow(j, e, len * 0.55, rad * 0.5, lv + 2 > levels ? levels : lv + 2);
    }
  };
  grow(V(0, 0, 0), V(lean, 1, lean * 0.4).normalize(), height * bare, girth, 0);
  return { wood: join(parts), tips };
}
export const leaf = (w = 0.5, l = 1, fold = 0.16, n = 5) =>
  sheet(4, n, (a, b) => {
    const k = Math.sin(Math.PI * Math.pow(b, 0.75)) * w,
      x = (a - 0.5) * 2;
    return [x * k, b * l, Math.abs(x) * fold * k - b * b * 0.18 * l];
  });
export function leaves(
  tips,
  g,
  mat,
  { each = 3, size = [0.3, 0.6], loose = 0.25, seed = 5, max = 60000, droop = 0.3 } = {},
) {
  const r = rng(seed),
    n = Math.min(max, tips.length * each),
    m = new Many(g, mat, n);
  for (let i = 0; i < n; i++) {
    const [p, d] = tips[Math.floor(r() * tips.length)],
      s = mix(size[0], size[1], r()),
      a = r() * TAU;
    m.aim(
      p.x + (r() - 0.5) * loose,
      p.y + (r() - 0.5) * loose,
      p.z + (r() - 0.5) * loose,
      Math.cos(a),
      r() * 1.1 - 0.2 - droop,
      Math.sin(a),
      s,
      d.x + r() - 0.5,
      d.y + 0.8,
      d.z + r() - 0.5,
    );
  }
  return m.done().mesh;
}

/* Water that mirrors what stands over it. Touching it makes rings that spread and pass through each other. */
export class Water {
  constructor(
    w,
    {
      size = [200, 200],
      y = 0,
      deep = [0.01, 0.05, 0.06],
      shallow = [0.05, 0.2, 0.2],
      wave = 0.35,
      scale = 0.35,
      speed = 1,
      clear = 0.25,
      mirror = true,
      res = 0.5,
      touch = 0,
      foam = 0,
      seg = 1,
      swell = 0,
      floor = null,
      sun = 1,
      shape = null,
      tone = 1,
      extra = '',
      head = '',
      uniforms = {},
    } = {},
  ) {
    this.w = w;
    this.y = y;
    this.on = mirror;
    this.res = res;
    const u = (this.u = {
      uMir: { value: null },
      uMat: { value: new T.Matrix4() },
      uDeep: { value: new T.Vector3(...deep) },
      uShal: { value: new T.Vector3(...shallow) },
      uWave: { value: wave },
      uTime: w.time,
      uSunD: { value: w.dir },
      uSunC: { value: w.sun.color },
      uSunI: { value: 0 },
      uHas: { value: 0 },
      uTouch: { value: null },
      uTR: { value: new T.Vector4(0, 0, touch || 1, 0) },
      uEnvT: { value: new T.Vector3() },
      uEnvB: { value: new T.Vector3() },
      uClear: { value: clear },
      uFoam: { value: foam },
      uTone: { value: tone },
      ...uniforms,
    });
    const swellG = swell
      ? `float sw(vec2 p){return ${swell.toFixed(3)}*(.5*sin(p.x*.21+uTime*.9)+.35*sin(p.y*.17+p.x*.09+uTime*.7)+.25*sin(p.y*.43-uTime*1.3+p.x*.3));}`
      : 'float sw(vec2 p){return 0.;}';
    this.mat = new T.ShaderMaterial({
      uniforms: u,
      transparent: false,
      side: T.DoubleSide,
      vertexShader: `varying vec3 vW;varying vec4 vS;uniform mat4 uMat;uniform float uTime;${swellG}void main(){vec4 p=modelMatrix*vec4(position,1.);p.y+=sw(p.xz);vW=p.xyz;vS=uMat*vec4(p.x,${y.toFixed(4)},p.z,1.);gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `${GLSL.NOISE}varying vec3 vW;varying vec4 vS;uniform sampler2D uMir,uTouch;uniform vec3 uDeep,uShal,uSunD,uSunC,uEnvT,uEnvB;uniform float uWave,uTime,uSunI,uHas,uClear,uFoam,uTone;uniform vec4 uTR;${swellG}
float wv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
float hw(vec2 p){float t=uTime*${speed.toFixed(3)},s=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);vec2 d=vec2(t*.6,t*.35);for(int i=0;i<5;i++){s+=a*(1.-abs(wv(p+d)*2.-1.));p=m*p;d=d.yx*vec2(-1.25,1.2);a*=.46;}return s;}
${head}
void main(){vec2 q=vW.xz*${scale.toFixed(4)};float far=length(cameraPosition-vW),e=.03+far*.0016,h=hw(q),amp=uWave/(1.+far*.012);vec3 n=normalize(vec3((h-hw(q+vec2(e,0.)))/e*amp*.35,1.,(h-hw(q+vec2(0.,e)))/e*amp*.35));${swell ? 'float s0=sw(vW.xz);n=normalize(n+vec3(s0-sw(vW.xz+vec2(.2,0.)),0.,s0-sw(vW.xz+vec2(0.,.2)))*5.);' : ''}
vec2 tu=(vW.xz-uTR.xy)/uTR.z+.5;float tr=0.;if(uTR.w>0.&&tu.x>0.&&tu.x<1.&&tu.y>0.&&tu.y<1.){float px=1./256.;tr=texture2D(uTouch,tu).x;n=normalize(n+vec3(tr-texture2D(uTouch,tu+vec2(px,0.)).x,0.,tr-texture2D(uTouch,tu+vec2(0.,px)).x)*3.2);}
vec3 v=normalize(cameraPosition-vW);float f=.02+.98*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 mir=mix(uEnvB,uEnvT,pow(clamp(r.y,0.,1.),.5));if(uHas>0.){vec2 s=vS.xy/vS.w+n.xz*vec2(.16,.22)*clamp(6./far+.25,0.,1.);mir=texture2D(uMir,clamp(s,.002,.998)).rgb;}
float sp=pow(max(dot(r,uSunD),0.),900.)*14.+pow(max(dot(r,uSunD),0.),90.)*.35;vec3 body=mix(uDeep,uShal,clamp(pow(max(dot(n,v),0.),2.)*.6+h*.35-.1,0.,1.));body+=uShal*pow(max(dot(-v,uSunD),0.),3.)*h*.4*uSunI*.2;vec3 c=mix(body,mir,f);c+=uSunC*sp*uSunI*${sun.toFixed(3)};
if(uFoam>0.){float m=smoothstep(.72,.95,hw(q*.7+3.)*.75+.3*wv(q*7.))*uFoam;c=mix(c,vec3(.75,.8,.82)*(uEnvT+uSunC*uSunI*.12),m);}${extra}gl_FragColor=vec4(c*uTone,1.);}`,
    });
    const g = shape || new T.PlaneGeometry(size[0], size[1], seg, seg).rotateX(-Math.PI / 2);
    this.mesh = new T.Mesh(g, this.mat);
    this.mesh.position.y = y;
    this.mesh.frustumCulled = false;
    this.cam = new T.PerspectiveCamera();
    this.show = null;
    if (touch) this.rings(touch);
    w.pre.push((dt) => {
      let o = this.mesh;
      while (o) {
        if (!o.visible) return;
        o = o.parent;
      }
      this.reflect(dt);
    });
  }
  rings(size) {
    const mk = () =>
      new T.WebGLRenderTarget(256, 256, {
        type: T.HalfFloatType,
        depthBuffer: false,
        minFilter: T.LinearFilter,
        magFilter: T.LinearFilter,
      });
    this.a = mk();
    this.b = mk();
    this.drops = [];
    this.u.uTR.value.set(0, 0, size, 1);
    this.mRing = this.w.look.mat(
      'uniform sampler2D t;uniform vec4 d;void main(){float p=1./256.;vec4 a=texture2D(t,vUv);float s=texture2D(t,vUv+vec2(p,0.)).x+texture2D(t,vUv-vec2(p,0.)).x+texture2D(t,vUv+vec2(0.,p)).x+texture2D(t,vUv-vec2(0.,p)).x;float n=(s*.5-a.y)*.988;n+=d.w*exp(-dot(vUv-d.xy,vUv-d.xy)/(d.z*d.z));vec2 e=min(vUv,1.-vUv);n*=smoothstep(0.,.04,min(e.x,e.y));gl_FragColor=vec4(n,a.x,0.,1.);}',
      { t: { value: null }, d: { value: new T.Vector4() } },
    );
  }
  drop(x, z, power = 0.5, r = 0.012) {
    this.drops?.push([x, z, r, power]);
  }
  centre(x, z) {
    this.u.uTR.value.x = x;
    this.u.uTR.value.y = z;
  }
  reflect(dt) {
    const { w, u } = this,
      r = w.look.r,
      L = w.light,
      s = w.sun;
    u.uSunI.value = s.visible ? s.intensity : 0;
    u.uEnvT.value.set(...L.zen).multiplyScalar(L.env);
    u.uEnvB.value.set(...L.hor).multiplyScalar(L.env);
    if (this.a) {
      this.clock = Math.min(0.1, (this.clock || 0) + dt);
      while (this.clock > 1 / 60) {
        this.clock -= 1 / 60;
        const d = this.drops.shift(),
          m = this.mRing.uniforms,
          c = u.uTR.value;
        m.t.value = this.a.texture;
        d
          ? m.d.value.set((d[0] - c.x) / c.z + 0.5, (d[1] - c.y) / c.z + 0.5, d[2], d[3])
          : m.d.value.set(0, 0, 1, 0);
        w.look.blit(this.mRing, this.b);
        [this.a, this.b] = [this.b, this.a];
      }
      u.uTouch.value = this.a.texture;
    }
    if (!this.on) return;
    const W = Math.max(2, Math.round(w.look.W * this.res)),
      H = Math.max(2, Math.round(w.look.H * this.res));
    if (!this.t || this.t.width !== W || this.t.height !== H) {
      this.t?.dispose();
      this.t = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType });
    }
    const c = w.cam,
      m = this.cam,
      y = this.y;
    m.copy(c, false);
    m.matrixAutoUpdate = false;
    const F = new T.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1),
      X = new T.Matrix4().makeScale(1, -1, 1);
    m.matrixWorld.copy(F).multiply(c.matrixWorld).multiply(X);
    m.matrixWorldInverse.copy(m.matrixWorld).invert();
    m.projectionMatrix.copy(c.projectionMatrix);
    m.position.setFromMatrixPosition(m.matrixWorld);
    const pl = new T.Plane(new T.Vector3(0, 1, 0), -y + 0.02).applyMatrix4(m.matrixWorldInverse),
      P = m.projectionMatrix,
      e = P.elements,
      k = new T.Vector4(
        (Math.sign(pl.normal.x) + e[8]) / e[0],
        (Math.sign(pl.normal.y) + e[9]) / e[5],
        -1,
        (1 + e[10]) / e[14],
      ),
      d = 2 / (pl.normal.x * k.x + pl.normal.y * k.y + pl.normal.z * k.z + pl.constant * k.w);
    e[2] = pl.normal.x * d;
    e[6] = pl.normal.y * d;
    e[10] = pl.normal.z * d + 1;
    e[14] = pl.constant * d;
    m.projectionMatrixInverse.copy(P).invert();
    u.uMat.value
      .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(P)
      .multiply(m.matrixWorldInverse);
    const hid = [];
    this.mesh.visible = false;
    w.scene.traverse((o) => {
      if (o.userData.noMirror && o.visible) {
        hid.push(o);
        o.visible = false;
      }
    });
    const sh = r.shadowMap.autoUpdate;
    r.shadowMap.autoUpdate = false;
    r.setRenderTarget(this.t);
    r.clear();
    r.render(w.scene, m);
    r.shadowMap.autoUpdate = sh;
    r.shadowMap.needsUpdate = true;
    for (const o of hid) o.visible = true;
    this.mesh.visible = true;
    r.setRenderTarget(null);
    u.uMir.value = this.t.texture;
    u.uHas.value = 1;
  }
}

/* Specks in the air, worked out on the card from a number and the time: dust, snow, rain, embers, sparks. They wrap round inside a box that can follow the camera. */
export function motes(
  w,
  {
    n = 600,
    box = [20, 12, 20],
    size = [0.02, 0.06],
    fall = [0, 0.1, 0],
    drift = 0.5,
    color = [1, 0.9, 0.7],
    alpha = 0.6,
    glow = true,
    streak = 0,
    follow = true,
    mid = [0, 0, 0],
    twinkle = 0,
    soft = 0.5,
    near = 0.5,
    shape = '',
  } = {},
) {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute(
    'position',
    new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
  );
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const r = rng(n + 11),
    a = new Float32Array(n * 4);
  for (let i = 0; i < n * 4; i++) a[i] = r();
  g.setAttribute('aS', new T.InstancedBufferAttribute(a, 4));
  g.instanceCount = n;
  const u = {
      uT: w.time,
      uC: { value: new T.Vector3(...color) },
      uA: { value: alpha },
      uMid: { value: new T.Vector3(...mid) },
      uBox: { value: new T.Vector3(...box) },
      uFall: { value: new T.Vector3(...fall) },
    },
    m = new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      blending: glow ? T.AdditiveBlending : T.NormalBlending,
      vertexShader: `attribute vec4 aS;uniform float uT;uniform vec3 uMid,uBox,uFall;varying vec2 vU;varying float vA;void main(){vU=position.xy;vec3 p=aS.xyz*uBox+uFall*uT*(.6+.8*aS.w)+${drift.toFixed(3)}*vec3(sin(uT*.7+aS.w*40.),sin(uT*.5+aS.x*50.)*.6,cos(uT*.6+aS.y*40.));p=mod(p-uMid,uBox)-uBox*.5+uMid;vec4 v=viewMatrix*vec4(p,1.);float s=mix(${size[0].toFixed(4)},${size[1].toFixed(4)},aS.w*aS.w);vA=smoothstep(${near.toFixed(3)},${(near * 3).toFixed(3)},-v.z)*(1.-${twinkle.toFixed(3)}*(.5+.5*sin(uT*3.+aS.x*90.)));vec3 e=abs(p-uMid)/uBox*2.;vA*=smoothstep(1.,.75,max(e.x,max(e.y,e.z)));${streak ? `vec3 d=normalize((viewMatrix*vec4(uFall,0.)).xyz+1e-5);vec2 dx=normalize(d.xy+1e-5);v.xy+=dx*position.y*${streak.toFixed(3)}*length(d.xy)+vec2(dx.y,-dx.x)*position.x*s;` : 'v.xy+=position.xy*s;'}gl_Position=projectionMatrix*v;}`,
      fragmentShader: `uniform vec3 uC;uniform float uA;varying vec2 vU;varying float vA;void main(){float d=length(vU),a=smoothstep(1.,${(1 - soft).toFixed(3)},d);${shape}${glow ? 'gl_FragColor=vec4(uC*a*vA*uA,1.);' : 'gl_FragColor=vec4(uC,a*vA*uA);'}}`,
    });
  const o = new T.Mesh(g, m);
  o.frustumCulled = false;
  o.renderOrder = 5;
  o.userData.u = u;
  o.userData.noMirror = true;
  if (follow) o.onBeforeRender = (_, __, c) => u.uMid.value.setFromMatrixPosition(c.matrixWorld);
  return o;
}
// specks that you throw yourself: bursts, splashes, trails. Each lives for its own time and falls or floats
export class Sparks {
  constructor(
    w,
    n = 2000,
    { glow = true, gravity = -9, drag = 0.6, soft = 0.6, stretch = 0, shape = '' } = {},
  ) {
    this.n = n;
    this.i = 0;
    const g = new T.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.A = ['aP', 'aV', 'aC'].map((k) => {
      const b = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
      b.setUsage(T.DynamicDrawUsage);
      g.setAttribute(k, b);
      return b;
    });
    g.instanceCount = n;
    this.w = w;
    this.u = { uT: w.time };
    const m = new T.ShaderMaterial({
      uniforms: this.u,
      transparent: true,
      depthWrite: false,
      blending: glow ? T.AdditiveBlending : T.NormalBlending,
      vertexShader: `attribute vec4 aP,aV,aC;uniform float uT;varying vec2 vU;varying vec4 vC;void main(){vU=position.xy;float t=uT-aP.w,L=max(aV.w,.001),k=t/L;if(t<0.||k>1.){gl_Position=vec4(2.,2.,2.,1.);return;}float D=${drag.toFixed(3)},q=D>0.?(1.-exp(-D*t))/D:t;vec3 p=aP.xyz+aV.xyz*q+vec3(0.,${(gravity * 0.5).toFixed(3)}*t*t/(1.+D*t),0.);vec4 v=viewMatrix*vec4(p,1.);float s=aC.w*(1.-k*k);vC=vec4(aC.rgb,1.-k);${stretch ? `vec3 d=(viewMatrix*vec4(aV.xyz*exp(-D*t)+vec3(0.,${gravity.toFixed(3)}*t,0.),0.)).xyz;float l=length(d.xy);vec2 x=l>1e-4?d.xy/l:vec2(0.,1.);v.xy+=x*position.y*(s+l*${stretch.toFixed(4)})+vec2(x.y,-x.x)*position.x*s;` : 'v.xy+=position.xy*s;'}gl_Position=projectionMatrix*v;}`,
      fragmentShader: `varying vec2 vU;varying vec4 vC;void main(){float d=length(vU),a=smoothstep(1.,${(1 - soft).toFixed(3)},d);${shape}${glow ? 'gl_FragColor=vec4(vC.rgb*a*vC.a,1.);' : 'gl_FragColor=vec4(vC.rgb,a*min(1.,vC.a*2.));'}}`,
    });
    this.mesh = new T.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 6;
  }
  add(x, y, z, vx, vy, vz, life, size, r, g, b, delay = 0) {
    const i = this.i++ % this.n,
      [P, V, C] = this.A;
    P.setXYZW(i, x, y, z, this.w.t + delay);
    V.setXYZW(i, vx, vy, vz, life);
    C.setXYZW(i, r, g, b, size);
    P.needsUpdate = V.needsUpdate = C.needsUpdate = true;
  }
}
// a soft cone or sheet of light in dusty air
export function beam(
  w,
  { from = 0.2, to = 2, length = 10, color = [1, 0.85, 0.6], power = 0.25, seg = 24 } = {},
) {
  const g = new T.CylinderGeometry(from, to, length, seg, 1, true);
  g.translate(0, -length / 2, 0);
  const u = { uC: { value: new T.Vector3(...color) }, uP: { value: power }, uT: w.time },
    m = new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      vertexShader:
        'varying vec3 vN,vV;varying vec2 vU;void main(){vU=uv;vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
      fragmentShader:
        'uniform vec3 uC;uniform float uP;varying vec3 vN,vV;varying vec2 vU;void main(){float f=pow(abs(dot(normalize(vN),normalize(vV))),2.2);gl_FragColor=vec4(uC*uP*f*vU.y*vU.y,1.);}',
    }),
    o = new T.Mesh(g, m);
  o.userData.u = u;
  o.userData.noMirror = true;
  o.renderOrder = 4;
  return o;
}
