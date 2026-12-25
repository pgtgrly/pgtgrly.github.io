// The Maya calendar as a working stone machine, set to today. Scrolling turns it on through the days until, fifty-two years on, both wheels stand as they stood.
import * as T from './kit/three.min.js';
import { Look } from './kit/look.js';
import { clamp, mix, smooth } from './kit/shape.js';
import { read, dayOf, dateOf } from './count.js';
import { court, POOL, XM, XT, XH, Y0, ZW } from './court.js';
import { S } from './stone.js';
import { canopy, shaft, dust, pool, sky, rain, flies, view } from './air.js';
import { beasts } from './beasts.js';
import { tiles } from './words.js';
import { noises } from './sound.js';

const root = document.documentElement,
  q = new URLSearchParams(location.search),
  slow = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = q.has('still'),
  pin = q.has('u') ? +q.get('u') : null,
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const able = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2'),
      ok = gl && gl.getExtension('EXT_color_buffer_float');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!ok;
  } catch {
    return false;
  }
};
const plain = (e) => {
  if (e) console.error(e);
  root.classList.remove('js', 'lit');
  if (pin != null) document.title += ' ready';
};
const sized = () =>
  new Promise((go) => {
    const f = () => {
      if (innerWidth && innerHeight) {
        removeEventListener('resize', f);
        go();
      }
    };
    addEventListener('resize', f);
    f();
  });
const breath = () =>
  new Promise((go) => {
    requestAnimationFrame(() => setTimeout(go));
    setTimeout(go, 250);
  });
if (able()) {
  await sized();
  await breath();
  try {
    await start();
  } catch (e) {
    plain(e);
  }
} else plain();

async function start() {
  const canvas = document.querySelector('.stage'),
    $ = (s) => document.querySelector(s),
    acts = [...document.querySelectorAll('.act')],
    leaves = acts.map((a) => a.querySelector('.leaf')),
    LAST = acts.length - 1;
  const look = new Look(canvas, { still: still || pin != null }),
    r = look.r,
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(36, 1, 0.1, 60),
    sunCam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 60),
    eye2 = new T.PerspectiveCamera(36, 1, 0.1, 60);
  const gl = r.getContext(),
    card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '',
    ),
    phone = Math.min(innerWidth, innerHeight) < 560;
  look.samples = soft && !still && pin == null ? 0 : 4;
  look.lens.fogSky = 9;
  let quality = pin != null || still ? 1 : soft ? 0.4 : 1;
  Object.assign(look.lens, {
    exposure: 1.0,
    blur: 0.3,
    grain: 0.016,
    warm: 0.1,
    vignette: 0.8,
    glow: 1.1,
    sat: 1.1,
    ao: [0.5, 0.9, 24],
    low: [0.96, 1, 1.03],
    high: [1.03, 1, 0.95],
  });
  // limestone, worn: shell grit, small holes, hairline cracks
  const rockT = look.tile({
    size: soft ? 768 : 1024,
    bump: 0.8,
    dark: 0.9,
    height:
      'vec3 a=cells(p,6.),b=cells(p+.3,23.),d=cells(p+.11,61.);h=tf(p,8.)*.034+tf(p+.5,32.)*.013;float where=smoothstep(.45,.70,tf(p+.6,5.)),pits=smoothstep(.10+.30*b.z*b.z,.0,b.y)*step(.80,b.z)*where,fine=smoothstep(.30,.05,d.y)*step(.55,d.z)*(.25+.75*where);h-=pits*.011+fine*.0035;h-=smoothstep(.022,.0,a.x+tf(p,40.)*.03-.012)*.006*step(.62,a.z);id=vec3(a.z,pits,fine);',
    colour:
      'float n=tf(p,6.),f=tf(p+.7,40.);c=mix(vec3(.40,.355,.275),vec3(.60,.55,.45),n);c*=.80+.42*f;c=mix(c,vec3(.36,.30,.21),smoothstep(.5,.8,tf(p+.2,14.))*.35);c*=1.-.35*id.y-.12*id.z;rough=.85;',
  });
  S.uRock.value = rockT.c;
  S.uRockN.value = rockT.n;
  S.uLeafT.value = canopy();
  const cloth = document.createElement('canvas');
  cloth.width = 384;
  cloth.height = 208;
  const cx = cloth.getContext('2d');
  cx.fillStyle = '#000';
  cx.fillRect(0, 0, 384, 208);
  const wipe = new T.CanvasTexture(cloth);
  wipe.generateMipmaps = false;
  wipe.minFilter = T.LinearFilter;
  S.uWipeT.value = wipe;
  const SH = phone ? 1536 : 2048,
    sunT = new T.WebGLRenderTarget(SH, SH, { minFilter: T.NearestFilter, magFilter: T.NearestFilter });
  sunT.depthTexture = new T.DepthTexture(SH, SH, T.UnsignedIntType);
  sunT.depthTexture.compareFunction = 515;
  sunT.depthTexture.minFilter = sunT.depthTexture.magFilter = T.LinearFilter;
  S.uShT.value = sunT.depthTexture;
  S.uShPx.value = 1 / SH;
  let C = null,
    A = null,
    tall = null,
    W = 0,
    H = 0,
    tops = [],
    mirror = null;
  const beam = shaft(soft ? 14 : 26),
    motes = dust(phone ? 260 : 620),
    water = pool(),
    dome = sky(),
    wetair = rain(phone ? 500 : 1100),
    fly = flies(phone ? 46 : 90),
    airy = [beam, motes, wetair, fly];
  scene.add(dome, water, ...airy);
  function build() {
    tall = innerWidth / innerHeight < 0.9;
    if (C) {
      scene.remove(C.scene);
      for (const f of A.airy) scene.remove(f);
      for (const m of C.all) {
        m.geometry.dispose();
        m.lit.dispose();
        m.lit.dark.dispose();
      }
    }
    C = court(r, { tall, fine: phone ? 0.72 : 1, soft });
    A = beasts(C, { tall, soft });
    scene.add(C.scene, ...A.airy);
    dirty = true;
    lay();
    shownDay = null;
  }

  /* the hours. sun: where it stands. gap: where the hole in the leaves lets it land, how wide, how soft, how much of the sky is open */
  const HOUR = [
    {
      sun: [-0.8, 0.46, 0.34],
      c: [21, 15.4, 9.0],
      sky: [0.17, 0.27, 0.34],
      low: [0.022, 0.034, 0.02],
      gap: [-0.75, 3.7, 1.0],
      size: 11.4,
      soft: 1.8,
      open: 0,
      wet: 0.46,
      rain: 0,
      dust: 1.15,
      exp: 1.1,
      stars: 0,
      dusk: 0,
      fire: 0,
      fly: 0,
      blur: 0.3,
      fog: [0.1, 0.13, 0.12, 0.006],
    },
    {
      sun: [0.36, 0.86, 0.36],
      c: [12.5, 11, 8.6],
      sky: [0.42, 0.54, 0.58],
      low: [0.05, 0.068, 0.034],
      gap: [-0.5, 2.0, 0.7],
      size: 11,
      soft: 1.8,
      open: 0,
      wet: 0.3,
      rain: 0,
      dust: 0.4,
      exp: 1.0,
      stars: 0,
      dusk: 0,
      fire: 0,
      fly: 0,
      blur: 0.3,
      fog: [0.12, 0.15, 0.13, 0.006],
    },
    {
      sun: [0.45, 0.7, 0.55],
      c: [1.5, 1.6, 1.6],
      sky: [0.62, 0.7, 0.74],
      low: [0.055, 0.072, 0.05],
      gap: [6, 2.4, 1.8],
      size: 30,
      soft: 5,
      open: 0.8,
      wet: 0.9,
      rain: 1,
      dust: 0.4,
      exp: 1.18,
      stars: 0,
      dusk: 0,
      fire: 0,
      fly: 0,
      blur: 0.3,
      fog: [0.22, 0.28, 0.28, 0.012],
    },
    {
      sun: [-0.72, 0.42, 0.55],
      c: [11, 7.4, 3.9],
      sky: [0.3, 0.36, 0.42],
      low: [0.04, 0.046, 0.026],
      gap: [XM, 1.0, 1.0],
      size: 10,
      soft: 2.2,
      open: 0,
      wet: 0.72,
      rain: 0.1,
      dust: 0.6,
      exp: 1.12,
      stars: 0,
      dusk: 0.1,
      fire: 0,
      fly: 0,
      blur: 0.3,
      fog: [0.12, 0.13, 0.13, 0.01],
    },
    {
      sun: [0.86, 0.26, 0.44],
      c: [9.5, 4.3, 1.5],
      sky: [0.2, 0.2, 0.31],
      low: [0.03, 0.03, 0.028],
      gap: [1.6, 2.6, 0.8],
      size: 13,
      soft: 2.4,
      open: 0,
      wet: 0.45,
      rain: 0,
      dust: 0.62,
      exp: 1.22,
      stars: 0.12,
      dusk: 1,
      fire: 0.55,
      fly: 1,
      blur: 0.3,
      fog: [0.12, 0.08, 0.09, 0.008],
    },
    {
      sun: [-0.58, 0.62, 0.53],
      c: [1.5, 1.9, 2.7],
      sky: [0.01, 0.017, 0.042],
      low: [0.004, 0.006, 0.008],
      gap: [-0.4, 4.2, 1.0],
      size: 14,
      soft: 2.0,
      open: 0.04,
      wet: 0.5,
      rain: 0,
      dust: 0.5,
      exp: 1.9,
      stars: 1,
      dusk: 0,
      fire: 1,
      fly: 0.35,
      fog: [0.004, 0.007, 0.016, 0.01],
      blur: 0.05,
    },
  ];
  const NOW = {};
  let u = 0,
    time = 0,
    live = !still && !slow;
  const mixed = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : mix(a, b, k)),
    X = V(),
    Y = V(),
    Z = V(),
    wasSun = V();
  function hour() {
    const i = Math.min(LAST, Math.floor(u)),
      j = Math.min(LAST, i + 1),
      f = smooth(0.08, 0.92, u - i);
    for (const k in HOUR[0]) NOW[k] = mixed(HOUR[i][k], HOUR[j][k], f);
    const creep = live ? Math.sin(time * 0.05) : 0;
    Z.set(...NOW.sun);
    Z.applyAxisAngle(X.set(0, 1, 0), creep * 0.1).normalize();
    S.uSun.value.copy(Z);
    X.set(0, 1, 0).cross(Z).normalize();
    Y.crossVectors(Z, X);
    S.uGapU.value.copy(X);
    S.uGapV.value.copy(Y);
    S.uGapO.value.set(...NOW.gap);
    S.uGap.value.set(NOW.size, NOW.soft, NOW.open, 0);
    S.uSunC.value.set(...NOW.c);
    S.uSky.value.set(...NOW.sky);
    S.uLow.value.set(...NOW.low);
    S.uWet.value = NOW.wet;
    S.uRain.value = NOW.rain;
    S.uT.value = time;
    view.uDust.value = NOW.dust;
    view.uStars.value = NOW.stars;
    view.uDusk.value = NOW.dusk;
    A.fire.value = NOW.fire;
    fly.material.uniforms.uFly.value = NOW.fly;
    fly.visible = NOW.fly > 0.01;
    wetair.visible = NOW.rain > 0.01;
    look.lens.exposure = NOW.exp;
    look.lens.blur = NOW.blur;
    look.lens.fog = NOW.fog;
    const flick = live
      ? 0.86 + 0.1 * Math.sin(time * 9.1) * Math.sin(time * 5.3) + 0.06 * Math.sin(time * 13.7)
      : 0.9;
    A.bowls.forEach((p, i) =>
      S.uFire.value[i].set(p.x, 1.1, p.z + 0.12, NOW.fire * 3.2 * (i ? 1.7 - flick : flick)),
    );
    S.uFire.value[2].set(XM, 1.35, 1.7, spark);
    if (wasSun.distanceToSquared(Z) > 2e-5) {
      dirty = true;
    }
  }
  let dirty = true;
  function shade() {
    dirty = false;
    wasSun.copy(S.uSun.value);
    const c = V(0, 3, 1.6);
    sunCam.position.copy(c).addScaledVector(S.uSun.value, 24);
    sunCam.up.set(0, 1, 0);
    sunCam.lookAt(c);
    const R = tall ? 6.6 : 8.6;
    sunCam.left = -R;
    sunCam.right = R;
    sunCam.top = 6.2;
    sunCam.bottom = -6.2;
    sunCam.updateProjectionMatrix();
    sunCam.updateMatrixWorld();
    S.uShM.value.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse);
    const was = C.all.map((m) => m.visible),
      hid = [dome, water, ...airy, ...A.airy].filter((m) => m.visible);
    for (const m of hid) m.visible = false;
    for (const m of C.all) {
      m.material = m.lit.dark;
      if (!m.casts) m.visible = false;
    }
    r.setRenderTarget(sunT);
    r.clear();
    r.render(scene, sunCam);
    r.setRenderTarget(null);
    C.all.forEach((m, i) => {
      m.material = m.lit;
      m.visible = was[i];
    });
    for (const m of hid) m.visible = true;
  }

  /* the machine. n is the day it shows; the rings step from day to day when it goes slowly and run when it goes fast */
  const now = new Date(),
    born = $('[data-born]'),
    said = $('[data-said]'),
    TODAY = dayOf(now.getFullYear(), now.getMonth() + 1, now.getDate()),
    ROUND = 18980,
    OFF = [0, 20, 365, 2600, 0, ROUND],
    T2 = Math.PI * 2;
  let n = TODAY,
    want = TODAY,
    held = null,
    shownDay = null,
    speed = 0,
    flow = 0,
    rate = 2.6,
    wild = 0,
    spark = 0;
  function machine(dt) {
    const i = Math.min(LAST, Math.floor(u)),
      j = Math.min(LAST, i + 1),
      f = smooth(0.15, 0.95, u - i);
    want = held != null ? held : TODAY + mix(OFF[i], OFF[j], f);
    if (held != null) want = held;
    else want += flow;
    if (wild) want = n;
    const was = n,
      gap = want - n;
    n = wild ? n + wild * dt : !live || Math.abs(gap) < 0.004 ? want : n + gap * (1 - Math.exp(-dt * rate));
    speed = dt > 0 ? (n - was) / dt : 0;
    const slowly = 1 - smooth(4, 22, Math.abs(speed)),
      k = Math.floor(n + 1e-6),
      s = mix(n, k + smooth(0.12, 0.88, n - k), slowly),
      dn = Math.abs(n - was);
    const a = [
      (-(((s + 3) % 13) + 0.5) / 13) * T2,
      (-(((s + 19) % 20) + 0.5) / 20) * T2,
      (-((s + 348) % 260) / 260) * T2,
    ];
    C.days.forEach((ring, q) => {
      for (const m of ring) {
        m.rotation.z = a[q];
        m.updateMatrixWorld();
      }
    });
    C.ang.value.set(...a);
    C.year.rotation.z = (((s + 348) % 365) / 365) * T2;
    C.year.updateMatrixWorld();
    const spin = (per, cap) => {
      const v = (dn / per) * T2 * 0.5;
      return v < cap * 0.25 ? 0 : Math.min(v, cap);
    };
    C.days.forEach((ring, q) => {
      ring[0].lit.uniforms.uSpin.value = spin([13, 20, 260][q], [0.3, 0.2, 0.1][q]);
    });
    C.year.lit.uniforms.uSpin.value = spin(365, 0.16);
    view.uTurn.value = mix(view.uTurn.value, clamp(Math.abs(speed) / 12), 1 - Math.exp(-dt * 3));
    if (shownDay == null || Math.abs(s - shownDay) > 0.002) {
      if (shownDay == null || Math.abs(s - shownDay) > 0.05 || Math.floor(s) !== Math.floor(shownDay))
        dirty = true;
      shownDay = s;
      const day = Math.floor(s + 1e-6),
        fr = s - day,
        d = read(day),
        e = read(day + 1),
        roll = (a, b) => (a === b ? a : a + fr);
      C.uDay.value.set(
        roll(d.number - 1, e.number - 1),
        roll(d.sign, e.sign),
        roll(d.day, e.day),
        roll(d.month, e.month),
      );
      C.uCount.value = d.long.map((v, q) => roll(v, e.long[q]));
      C.again();
      tell(day);
    }
  }
  /* what a hand can do: turn a wheel, wipe the stone, let the water in, ask for a birthday, point at a post */
  const noise = noises($('[data-sound]')),
    ray = new T.Raycaster(),
    P2 = new T.Vector2(),
    flat = new T.Plane(),
    hitP = V();
  let touch3 = null,
    stale = 0,
    grip = null,
    spinOff = 0,
    heldY = 0;
  const point = (x, y, z) => {
    P2.set((x / W) * 2 - 1, 1 - (y / H) * 2);
    ray.setFromCamera(P2, cam);
    flat.setComponents(0, 0, 1, -z);
    return ray.ray.intersectPlane(flat, hitP);
  };
  const wheelAt = (x, y) => {
    const p = point(x, y, ZW + 0.1);
    if (!p) return null;
    for (const [w, cxx, r, per] of [
      [0, XT, 1.86, -260],
      [1, XH, 2.62, 365],
    ]) {
      const d = Math.hypot(p.x - cxx, p.y - Y0);
      if (d < r && d > 0.12) return { w, a: Math.atan2(p.y - Y0, p.x - cxx), per, x: cxx };
    }
    return null;
  };
  const hold = (d, r = 2.6) => {
      held = d;
      rate = r;
      heldY = scrollY;
      if (!live) tick(0.001);
    },
    letGo = () => {
      held = null;
      rate = 2.6;
      if (!live) tick(0.001);
    };
  function wipeAt(x, y) {
    const p = point(x, y, 1.05);
    if (!p) return;
    const px = ((p.x + 6) / 12) * 384,
      py = 208 - (p.y / 6.5) * 208,
      r = tall ? 15 : 13,
      g = cx.createRadialGradient(px, py, 1, px, py, r);
    g.addColorStop(0, 'rgba(255,255,255,.5)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = g;
    cx.beginPath();
    cx.arc(px, py, r, 0, 7);
    cx.fill();
    wipe.needsUpdate = true;
  }
  let grow = 0;

  canvas.addEventListener('pointerdown', (e) => {
    const g = wheelAt(e.clientX, e.clientY);
    if (e.pointerType === 'touch') wipeAt(e.clientX, e.clientY);
    if (!g || wild) return;
    grip = {
      ...g,
      id: e.pointerId,
      day: held ?? n,
      v: 0,
      t: performance.now(),
      x0: e.clientX,
      y0: e.clientY,
      sure: e.pointerType !== 'touch',
    };
    if (grip.sure) {
      canvas.setPointerCapture(e.pointerId);
      root.classList.add('grab');
    }
  });
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!W) return;
      const p = point(e.clientX, e.clientY, 1.05);
      touch3 = p ? p.clone() : null;
      if (grip && e.pointerId === grip.id) {
        if (!grip.sure) {
          if (Math.hypot(e.clientX - grip.x0, e.clientY - grip.y0) < 9) return;
          grip.sure = true;
        }
        const q2 = point(e.clientX, e.clientY, ZW + 0.1);
        let da = Math.atan2(q2.y - Y0, q2.x - grip.x) - grip.a;
        da -= Math.round(da / T2) * T2;
        grip.a += da;
        const days = (da / T2) * grip.per,
          t = performance.now();
        grip.day += days;
        grip.v = mix(grip.v, days / Math.max(0.008, (t - grip.t) / 1000), 0.35);
        grip.t = t;
        hold(grip.day, 16);
        return;
      }
      if (e.buttons || e.pointerType !== 'touch') wipeAt(e.clientX, e.clientY);
      if (e.pointerType !== 'touch') canvas.style.cursor = wheelAt(e.clientX, e.clientY) ? 'grab' : '';
    },
    { passive: true },
  );
  const drop = (e) => {
    if (!grip || e.pointerId !== grip.id) return;
    if (grip.sure) {
      spinOff = performance.now() - grip.t < 90 ? clamp(grip.v, -900, 900) : 0;
      if (Math.abs(spinOff) < 3 || !live) {
        spinOff = 0;
        hold(Math.round(held ?? n), 7);
      }
    }
    grip = null;
    root.classList.remove('grab');
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  canvas.addEventListener('pointerleave', () => {
    touch3 = null;
  });
  const longDate = (g) => `${g.d} ${MON[g.m - 1]} ${g.y}`;
  born?.addEventListener('change', () => {
    const [y, m, d] = born.value.split('-').map(Number);
    if (!y || y < 100) return;
    const day = dayOf(y, m, d);
    let back = day + ROUND;
    while (back <= TODAY) back += ROUND;
    hold(day, 1.15);
    said.textContent = `That day was ${read(day).name}. The wheels stand like that again on ${longDate(dateOf(back))}.`;
  });
  for (const li of document.querySelectorAll('[data-on]')) {
    const [y, m, d] = li.dataset.on.split('-').map(Number),
      day = dayOf(y, m, d),
      a = li.querySelector('a'),
      go = () => hold(day, 1.8);
    li.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'touch') go();
    });
    li.addEventListener('pointerleave', letGo);
    a.addEventListener('focus', go);
    a.addEventListener('blur', letGo);
  }
  let pours = false;
  const tap = $('[data-water]');
  tap?.addEventListener('click', () => {
    pours = !pours;
    tap.setAttribute('aria-pressed', pours);
    tap.textContent = pours ? 'Shut the water off' : 'Let the water in';
    if (pours) {
      A.pour.value = 0;
      A.drain.value = 0;
      held = null;
      rate = 5;
    }
    if (!live) {
      A.pour.value = pours ? 1 : 0;
      tick(0.001);
    }
  });
  /* the bang: a tooth goes, the days run wild, and the blocks land, all of them */
  const fuse = $('[data-bang]');
  let act = null,
    broken = false;
  const rimMesh = () => C.days[2][0];
  let whole = null;
  function chipTooth(gone) {
    const g = rimMesh().geometry,
      p = g.attributes.position;
    whole ||= p.array.slice();
    if (gone) {
      const a0 = Math.atan2(0, 1) - C.ang.value.z,
        k = Math.round((a0 / T2) * 52 - 0.1),
        mid = ((k + 0.1) / 52) * T2;
      for (let i = 0; i < p.count; i++) {
        const x = whole[i * 3],
          y = whole[i * 3 + 1],
          r = Math.hypot(x, y);
        let d = Math.atan2(y, x) - mid;
        d -= Math.round(d / T2) * T2;
        if (Math.abs(d) < T2 / 104 && r > 1.77) {
          const q = (1.77 + 0.012 * Math.sin(d * 190)) / r;
          p.setX(i, x * q);
          p.setY(i, y * q);
        }
      }
    } else p.array.set(whole);
    p.needsUpdate = true;
    broken = gone;
    dirty = true;
  }
  const TURN = [0.05, -0.04, 0.03, -0.06, 0.04], // no two stand quite alike
    FIRST = tiles.filter((t) => !t.late).length;
  const rowX = (i, k) => XM + 0.02 + (i - (k - 1) / 2) * A.side * 1.12;
  function lay() {
    whole = null;
    broken = false;
    act = null;
    row(FIRST);
    A.bomb.visible = true;
    A.star.value = 0;
    crewTo(true);
    A.chips.visible = false;
    if (fuse) fuse.textContent = 'Light the bomb';
  }
  // Botch and Fetch stand on the last letters until the bang, then land where the bomb stood
  function crewTo(waiting) {
    const c = A.crew,
      k = (c.userData.k ??= c.scale.x);
    c.scale.setScalar(waiting ? k * 0.76 : k);
    if (waiting) c.position.set(rowX(FIRST - 1, FIRST), 0.235 + A.side, 1.48);
    else c.position.set(XM + 0.02, tall ? 0.645 : 0.65, 1.1);
    c.rotation.y = -0.2;
    c.visible = true;
  }
  function row(k) {
    A.blocks.forEach((b, i) => {
      b.visible = i < k;
      const y = 0.235 + A.side / 2;
      b.position.set(rowX(i, k), y, 1.5 + 0.012 * (i % 2));
      b.rotation.set(0, TURN[i % 5], 0);
    });
  }
  function after() {
    row(A.blocks.length);
    A.bomb.visible = false;
    crewTo(false);
    A.chips.visible = false;
    if (!broken) chipTooth(true);
    if (fuse) fuse.textContent = 'Light it again';
    act = null;
    wild = 0;
    spark = 0;
    shake = 0;
  }
  fuse?.addEventListener('click', () => {
    if (act) return;
    if (!live) {
      const on = !A.bomb.visible;
      if (on) {
        chipTooth(false);
        lay();
      } else after();
      dirty = true;
      tick(0.001);
      return;
    }
    if (broken) {
      chipTooth(false);
      lay();
    }
    act = { t: 0, did: 0 };
    held = null;
    noise.fuse();
  });
  const BOOM = 1.25,
    E3 = V(),
    M4 = new T.Matrix4(),
    Q4 = new T.Quaternion(),
    sway = V();
  function acts4(dt) {
    if (grow > 0 || live) {
      grow += dt;
      if (grow > 1.6 && live) {
        grow = 0.001;
        cx.fillStyle = 'rgba(0,0,0,.035)';
        cx.fillRect(0, 0, 384, 208);
        wipe.needsUpdate = true;
      }
    }
    if (spinOff) {
      held += spinOff * dt;
      spinOff *= Math.exp(-dt * 1.7);
      if (Math.abs(spinOff) < 5) {
        spinOff = 0;
        hold(Math.round(held), 3);
      }
    }
    if (held != null && !grip && Math.abs(scrollY - heldY) > innerHeight * 0.22 && pin == null) letGo();
    if (pours) {
      A.pour.value = Math.min(1.01, A.pour.value + dt * (0.7 + 2.4 * A.pour.value));
      if (A.pour.value > 0.6 && held == null && live) flow += dt * 1.6;
    } else {
      if (A.pour.value > 0) {
        A.drain.value += dt * (0.5 + 2.4 * A.drain.value);
        if (A.drain.value > 1) {
          A.pour.value = 0;
          A.drain.value = 0;
        }
      }
      if (flow) {
        flow *= Math.exp(-dt * 1.2);
        if (flow < 0.01) flow = 0;
      }
    }
    A.fall.visible = A.pour.value > 0.005;
    view.uPour.value = A.pour.value > 0.97 ? 1 - smooth(0.8, 1, A.drain.value) : 0;
    view.uFallX.value = XM;
    shake *= Math.exp(-dt * 3.2);
    if (!act) {
      A.star.value = live ? 0.1 + 0.1 * Math.sin(time * 2.2) : 0.1;
      spark = 0;
      return;
    }
    const t = (act.t += dt);
    dirty = true;
    if (t < BOOM) {
      A.star.value = 1.5 + 2.2 * t + 0.8 * Math.sin(time * 38);
      spark = 0.25 + 0.5 * t;
      return;
    }
    if (!act.did) {
      act.did = 1;
      noise.bang();
      shake = 0.055;
      A.bomb.visible = false;
      A.crew.visible = false;
      A.chips.visible = true;
      chipTooth(true);
    }
    const s = t - BOOM;
    spark = 7 * Math.exp(-s * 3.4);
    wild = s < 3.0 ? 2600 * Math.min(1, s * 1.6) * (1 - smooth(1.7, 3.0, s)) + 20 : 0;
    rate = 2.2;
    if (s > 3) flow = 0;
    A.fling.forEach((c, i) => {
      E3.copy(c.v).multiplyScalar(s);
      E3.y += -4.9 * s * s;
      let y = 1.0 + E3.y;
      const fl = i ? 0.02 : POOL - 0.05;
      if (y < fl) y = fl - (s > 2.4 ? (s - 2.4) * 0.4 : 0);
      sway.set(c.w.x, c.w.y, c.w.z);
      Q4.setFromAxisAngle(sway.clone().normalize(), sway.length() * Math.min(s, 1.2));
      M4.compose(E3.set(XM + E3.x, y, 1.0 + Math.min(E3.z, 3)), Q4, sway.set(c.r, c.r * 0.8, c.r));
      A.chips.setMatrixAt(i, M4);
    });
    A.chips.instanceMatrix.needsUpdate = true;
    if (s > 0.95 && act.did === 1) {
      act.did = 2;
      noise.splash();
    }
    A.blocks.forEach((b, i) => {
      if (s < 2.6) {
        if (i < FIRST) {
          const k = [1.05, 1.25, 0.95][i % 3],
            air = Math.max(0, 3.4 * k * s - 4.9 * s * s);
          b.position.y =
            0.235 +
            A.side / 2 +
            air +
            (s > 0.72 && s < 1.0 ? 0.05 * Math.sin(((s - 0.72) / 0.28) * Math.PI) : 0);
          b.rotation.x = -s * 5 * (air > 0 ? 1 : 0);
          b.rotation.z = (i - (FIRST - 1) / 2) * 0.3 * Math.min(1, s * 2);
          if (s > 1.5) {
            b.position.y -= 3 * (s - 1.5) ** 2;
            b.position.z = 1.5 + 0.9 * (s - 1.5);
            b.rotation.x = -(s - 1.5) * 2;
          }
        }
        return;
      }
      const q = t - 4.5 - (i * 1.12) / Math.max(1, A.blocks.length - 1),
        y0 = 0.235 + A.side / 2;
      b.visible = q > -0.42;
      b.position.set(
        rowX(i, A.blocks.length),
        q < 0 ? y0 + 4.9 * q * q * 2.4 + -q * 1.0 : y0 + 0.07 * Math.abs(Math.sin(q * 13)) * Math.exp(-q * 9),
        1.5 + 0.012 * (i % 2),
      );
      b.rotation.set(
        q < 0 ? q * 0.9 : 0,
        TURN[i % 5],
        q < 0 ? q * (i % 2 ? -0.8 : 0.8) : 0.05 * Math.sin(q * 22) * Math.exp(-q * 7),
      );
      if (q > 0 && act.did < i + 3) {
        act.did = i + 3;
        shake = 0.01;
        noise.thud(i);
      }
    });
    const f = t - 6.0;
    if (f > 0) {
      if (!A.crew.visible) {
        crewTo(false);
        noise.cheer();
      }
      const y = A.bowls ? (tall ? 0.645 : 0.65) : 0.65;
      A.crew.position.y =
        y +
        (f < 0.5
          ? 1.1 * (1 - f / 0.5) ** 2 * 1.4
          : 0.16 * Math.abs(Math.sin((f - 0.5) * 6.5)) * Math.exp(-(f - 0.5) * 1.6));
      A.crew.rotation.y = -0.2 + 0.5 * Math.sin(f * 7) * Math.exp(-f * 1.3);
    }
    if (t > 9) {
      const keep = A.crew.rotation.y;
      after();
      A.crew.rotation.y = keep;
    }
  }
  function settle() {
    const i = Math.min(LAST, Math.floor(u)),
      j = Math.min(LAST, i + 1);
    n = want = held != null ? held : TODAY + mix(OFF[i], OFF[j], smooth(0.15, 0.95, u - i));
    speed = 0;
  }
  const MON = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
    cap = $('[data-day]');
  let told = null;
  function tell(day) {
    if (!cap || day === told) return;
    told = day;
    const d = read(day),
      g = dateOf(day);
    cap.children[0].textContent = d.name;
    cap.children[1].textContent = `${g.d} ${innerWidth < innerHeight * 0.9 ? MON[g.m - 1].slice(0, 3) : MON[g.m - 1]} ${g.y}`;
    cap.children[2].textContent = d.count;
  }

  /* where the camera stands: eye, what it looks at, how wide, and how far the picture slides to leave the words their place */
  const VIEW = [
    {
      d: [[-1.15, 2.45, 12.0], [0.0, 3.06, 0.6], 37.5, 0, 0],
      p: [[XM - 0.3, 2.7, 12.4], [XM, 3.15, 0.6], 47, 0, 0.03],
    },
    {
      d: [[1.55, 1.35, 5.4], [-0.35, 1.98, 0.6], 36, 0.3, 0],
      p: [[0.5, 1.5, 7.2], [XM, 1.95, 0.6], 42, 0, 0.15],
    },
    {
      d: [[5.0, 1.55, 8.3], [6.75, 2.25, 1.9], 35, -0.4, 0],
      p: [[3.3, 1.7, 7.6], [4.5, 2.15, 2], 36, 0, 0.19],
    },
    {
      d: [[-1.5, 1.65, 6.5], [XM, 1.12, 0.9], 34, 0.4, 0],
      p: [[-1.4, 1.6, 7.4], [XM, 0.92, 0.9], 42, 0, 0.26],
    },
    {
      d: [[3.9, 2.0, 6.0], [1.15, 2.35, 0.6], 40, -0.34, 0],
      p: [[1.5, 2.0, 7.2], [0.2, 2.2, 0.6], 42, 0, 0.2],
    },
    {
      d: [[-1.0, 1.5, 12.4], [0.1, 3.95, 0.6], 41, 0, 0],
      p: [[XM - 0.3, 1.5, 12.6], [XM, 4.2, 0.6], 44, 0, 0.07],
    },
  ];
  const P0 = V(),
    P1 = V(),
    L0 = V(),
    L1 = V();
  let lean = [0, 0],
    shake = 0,
    peek = null;
  const hand = { x: 0.5, y: 0.5, on: false };
  function aim() {
    const i = Math.min(LAST, Math.floor(u)),
      j = Math.min(LAST, i + 1),
      e = smooth(0.04, 0.96, u - i),
      k = tall ? 'p' : 'd',
      a = VIEW[i][k],
      b = VIEW[j][k],
      m = (x, y) => mix(x, y, e);
    P0.set(...a[0]).lerp(P1.set(...b[0]), e);
    L0.set(...a[1]).lerp(L1.set(...b[1]), e);
    if (!tall) L0.y += clamp((((H < 480 ? 62 : 90) - 0.1025 * H) * 8.15) / H, 0, 0.6) * clamp(1 - u, 0, 1);
    const wide = W / H;
    let fov = m(a[2], b[2]);
    if (!tall && wide < 1.6)
      fov = (2 * Math.atan((Math.tan((fov * Math.PI) / 360) * 1.6) / wide) * 180) / Math.PI;
    if (tall && wide < 0.46)
      fov = (2 * Math.atan((Math.tan((fov * Math.PI) / 360) * 0.46) / wide) * 180) / Math.PI;
    P0.x += lean[0] * 0.35 + (live ? Math.sin(time * 0.13) * 0.05 : 0);
    P0.y += lean[1] * 0.16;
    const jolt = live ? shake + Math.min(0.006, Math.abs(speed) * 0.00001) : 0;
    P0.x += Math.sin(time * 61) * jolt;
    P0.y += Math.sin(time * 53 + 1) * jolt;
    cam.fov = fov;
    cam.aspect = wide;
    cam.position.copy(P0);
    cam.lookAt(L0);
    if (peek) {
      cam.position.set(...peek[0]);
      cam.lookAt(...peek[1]);
      cam.fov = peek[2];
      cam.setViewOffset(W, H, 0, 0, W, H);
      cam.updateMatrixWorld();
      look.lens.focus = cam.position.distanceTo(V(...peek[1]));
      return;
    }
    cam.setViewOffset(W, H, -m(a[3], b[3]) * W * 0.5, m(a[4], b[4]) * H, W, H);
    cam.updateMatrixWorld();
    look.lens.focus = P0.distanceTo(L0);
  }
  const M2 = new T.Matrix4();
  function reflect() {
    if (!mirror) return;
    const f = M2.makeScale(1, -1, 1).setPosition(0, 2 * POOL, 0);
    eye2.projectionMatrix.copy(cam.projectionMatrix);
    eye2.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    eye2.matrixAutoUpdate = false;
    eye2.matrixWorldAutoUpdate = false;
    eye2.matrixWorld.multiplyMatrices(f, cam.matrixWorld);
    eye2.matrixWorldInverse.copy(cam.matrixWorldInverse).multiply(f);
    S.uEye.value.set(cam.position.x, 2 * POOL - cam.position.y, cam.position.z);
    S.uClip.value = POOL;
    const hid = [water, C.things.floor, ...airy, ...A.airy].filter((m) => m.visible);
    for (const m of hid) m.visible = false;
    dome.visible = false;
    r.setRenderTarget(mirror);
    r.setClearColor(new T.Color(NOW.low[0] * 2, NOW.low[1] * 2, NOW.low[2] * 2), 1);
    r.clear();
    gl.cullFace(gl.FRONT);
    r.render(scene, eye2);
    gl.cullFace(gl.BACK);
    r.setClearColor(0, 1);
    r.setRenderTarget(null);
    for (const m of hid) m.visible = true;
    dome.visible = true;
    S.uClip.value = -99;
    view.uRefl.value = mirror.texture;
    view.uRes.value.set(look.W, look.H);
  }

  const where = () => {
    if (pin != null) return pinned;
    const y = scrollY;
    let i = 0;
    while (i < LAST && y >= tops[i + 1] - 1) i++;
    if (i >= LAST) return LAST;
    return i + smooth(0.3, 1, (y - tops[i]) / (tops[i + 1] - tops[i]));
  };
  let pinned = pin || 0;
  function fit() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    if (innerWidth / innerHeight < 0.9 !== tall) build();
    look.scale = quality;
    look.size(W, H, Math.min(devicePixelRatio, phone ? 1.75 : 1.6, Math.sqrt(2.6e6 / (W * H))));
    beam.fit(look.W, look.H);
    mirror?.dispose();
    mirror = new T.WebGLRenderTarget(Math.ceil(look.W * 0.45), Math.ceil(look.H * 0.45), {
      type: T.HalfFloatType,
    });
    motes.material.uniforms.uPx.value = fly.material.uniforms.uPx.value = look.H;
    tops = acts.map((a) => a.offsetTop);
    tops[LAST] = Math.min(tops[LAST], root.scrollHeight - innerHeight);
  }
  function words(at) {
    const i = Math.round(at),
      d = Math.abs(at - i);
    leaves.forEach((l, k) => {
      const o = k === i ? 1 - smooth(0.2, 0.34, d) : 0;
      l.classList.toggle('on', o > 0.02);
      l.style.opacity = o.toFixed(3);
    });
  }
  function draw() {
    aim();
    if (dirty) shade();
    reflect();
    S.uEye.value.copy(cam.position);
    view.uInv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse);
    beam.bake(r, cam);
    look.time = time;
    look.U.uSunD.value.copy(S.uSun.value);
    look.render(scene, cam);
  }
  function tick(dt, shown = true) {
    time += dt;
    const go = where();
    if (pin != null || !live) u = go;
    else {
      if (Math.abs(go - u) > 1.6) u = go - Math.sign(go - u) * 1.1;
      const m = clamp(Math.abs(go - u) * 1.1, 0.4, 1.1) * dt;
      u += clamp((go - u) * (1 - Math.exp(-dt * 6)), -m, m);
      if (Math.abs(go - u) < 0.0008) u = go;
    }
    lean[0] += ((hand.on ? hand.x - 0.5 : 0) - lean[0]) * (1 - Math.exp(-dt * 2));
    lean[1] += ((hand.on ? 0.5 - hand.y : 0) - lean[1]) * (1 - Math.exp(-dt * 2));
    hour();
    acts4(dt);
    machine(dt);
    A.step(time, dt, live, {
      night: NOW.stars || 0,
      rain: NOW.rain || 0,
      sun: S.uSun.value,
      hand: touch3,
      wild: wild ? 1 : 0,
    });
    noise.step(speed, n, { rain: NOW.rain || 0, night: NOW.stars || 0, pour: view.uPour.value });
    if (live && time > stale) {
      stale = time + 0.12;
      dirty = true;
    }
    words(go);
    if (shown) draw();
  }
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      hand.x = e.clientX / W;
      hand.y = e.clientY / H;
      hand.on = true;
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => {
    hand.on = false;
  });
  let last = 0,
    lag = 0,
    good = 0;
  function frame(t) {
    if (!live) return;
    const raw = Math.max(0, t - last) / 1000;
    last = t;
    if (document.hidden) {
      requestAnimationFrame(frame);
      return;
    }
    tick(clamp(raw, 0.001, soft ? 0.25 : 0.1));
    if (raw < 1.5) {
      if (raw > 0.03) {
        lag++;
        good = 0;
      } else {
        good++;
        lag = Math.max(0, lag - 0.5);
      }
      if (lag > 14 && quality > (soft ? 0.28 : 0.5)) {
        quality = Math.max(soft ? 0.28 : 0.5, quality * 0.84);
        lag = 0;
        fit();
      } else if (good > 600 && quality < 1 && !soft) {
        quality = Math.min(1, quality * 1.12);
        good = 0;
        fit();
      }
    }
    requestAnimationFrame(frame);
  }
  build();
  fit();
  hour();
  aim();
  if (gl.getExtension('KHR_parallel_shader_compile'))
    await Promise.race([r.compileAsync(scene, cam), new Promise((go) => setTimeout(go, 15000))]);
  fit();
  u = where();
  if (live && pin == null && u < 0.5) n = TODAY - 17;
  addEventListener('resize', () => {
    fit();
    if (!live) tick(0.001);
  });
  addEventListener(
    'scroll',
    () => {
      if (!live && pin == null) requestAnimationFrame(() => tick(0.001));
    },
    { passive: true },
  );
  root.classList.add('lit');
  if (slow) root.classList.add('slow');
  if (pin == null) {
    tick(0.016);
    if (live) {
      last = performance.now();
      requestAnimationFrame(frame);
    }
    return;
  }
  const run = (k) => {
    for (let i = 0; i < k; i++) tick(0.05, i === k - 1);
    return [look.tris, look.calls];
  };
  window.world = {
    run,
    tick,
    S,
    look,
    VIEW,
    HOUR,
    view,
    cam,
    get A() {
      return A;
    },
    after,
    wipeAt,
    peek(v) {
      peek = v;
    },
    fuse: () => fuse.click(),
    rich(v) {
      live = v;
    },
    get C() {
      return C;
    },
    hold(d) {
      held = d;
    },
    day: () => n,
    TODAY,
    go(v) {
      pinned = v;
    },
  };
  window.photograph = (at, k = 20) => {
    pinned = u = at;
    settle();
    const i = Math.min(LAST, Math.round(at));
    scrollTo({ top: tops[i] + (i ? 2 : 0), behavior: 'instant' });
    return run(k);
  };
  document.fonts?.ready.then(() => {
    fit();
    photograph(pinned, +(q.get('warm') || 60));
    setTimeout(() => {
      document.title += ' ready';
    }, 60);
  });
}
