// The book: a desk, a lamp, seven leaves of card, and your hand on the corner of one of them.
import * as T from './kit/three.min.js';
import { TAU, clamp, mix, rng } from './kit/shape.js';
import { V, join, box, can, at, pipe, paint, drawn } from './kit/geo.js';
import { write, ink } from './kit/strokes.js';
import { Look, stuff } from './kit/look.js';
import { SPREADS } from './spreads.js';
import { drawMark } from './kit/studio.js';
import { page, card, strip, smoothed } from './paper.js';

const root = document.documentElement,
  canvas = document.querySelector('.book'),
  band = canvas.dataset.book === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  still = reduced || q.has('still'),
  PI = Math.PI;
let pin = q.has('u') ? +q.get('u') : null;

export function start() {
  const look = new Look(canvas, { still }),
    scene = new T.Scene(),
    cam = new T.PerspectiveCamera(21, 1, 4, 220),
    gl = look.r.getContext(),
    info = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    ),
    phone = Math.min(innerWidth, innerHeight) < 560;
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit'));
  canvas.addEventListener('webglcontextrestored', () => location.reload());
  if (soft && !still && pin == null) look.scale = 0.5;
  look.samples = soft && !still && pin == null ? 2 : 4;
  const tight = !band && innerWidth < innerHeight * 0.95; // a phone gets a tall, narrow book
  const w = {
      phone,
      tight,
      PW: tight ? 7.4 : 10,
      PH: tight ? 27.4 : 13.2,
      S: tight ? 0.76 : 1,
      Z0: tight ? -5.6 : -0.5,
      thump: 0,
      jolt: 0,
      shake: (k) => {
        w.jolt = Math.max(w.jolt, k);
      },
      quiver: (k) => {
        wob.v += k * 5;
      },
    },
    wob = { x: 0, v: 0 },
    { PW, PH, S, Z0 } = w;

  /* light: one lamp with a real width, so shadows are sharp where things touch and soft where they don't */
  look.sky({});
  for (const [k, v] of [
    ['uZen', [0.05, 0.05, 0.07]],
    ['uHor', [0.1, 0.085, 0.08]],
    ['uLow', [0.3, 0.19, 0.11]],
    ['uDisc', [0, 0, 0]],
    ['uGlow', [0, 0, 0]],
  ])
    look.skyU[k].value.set(...v);
  look.skyU.uCloud.value.w = 0;
  scene.environment = look.envFor('room');
  scene.environmentIntensity = 0.85;
  const LP = tight ? V(-9, 31, 12) : V(-12, 27, 17),
    lamps = [
      [0, 0],
      [1.1, 0.35],
      [-0.75, 0.85],
      [-0.2, -1.1],
    ]
      .slice(0, phone || soft ? 3 : 4)
      .map(([a, b], i, L) => {
        const l = new T.SpotLight('#ffd9a8', 1, 0, tight ? 0.6 : 0.56, 1, 0);
        l.position.set(LP.x + a, LP.y + b * 0.4, LP.z + b);
        l.castShadow = true;
        l.shadow.mapSize.setScalar(phone ? 1024 : 1536);
        l.shadow.bias = -0.0006;
        l.shadow.normalBias = 0.02;
        l.shadow.radius = 2.4;
        l.shadow.camera.near = 8;
        l.shadow.camera.far = 70;
        l.target.position.set(0, 0, tight ? 2 : 1.2);
        scene.add(l, l.target);
        l.userData.k = 7.0 / L.length;
        return l;
      });
  const fill = new T.HemisphereLight('#7f93c4', '#c98d5c', 0.55);
  scene.add(fill);
  let night = 0;
  w.dark = (v) => {
    night = v;
  };

  /* stuff to make things from */
  const grain = look.tile({
    size: 512,
    bump: 0.5,
    dark: 0.4,
    height:
      'h=.5+.10*(tf(p,24.)-.5)+.05*(tf(p.yx,90.)-.5);vec2 q=p*46.;for(int i=0;i<3;i++){float fi=float(i);vec2 c=floor(q+fi*.37),f=fract(q+fi*.37)-.5;vec3 r=h23(mod(c,46.)+fi*9.);float a=r.x*6.283;f+=(r.yz-.5)*.5;float d=abs(dot(f,vec2(-sin(a),cos(a))))+max(abs(dot(f,vec2(cos(a),sin(a))))-.33,0.)*3.;h+=.05*smoothstep(.045,.0,d);}',
    colour: 'float s=tf(p+.3,60.);c=vec3(.90+.16*s-.05*step(.985,h21(floor(p*300.))));rough=.93;',
  });
  const pin3 = (o) =>
    stuff(grain, { map: 'tri', scale: 0.5, local: true, colours: true, vary: 0.04, bump: 0.3, ...o });
  const uNight = { value: 0 },
    glowing = (m, k0, k1) => {
      const f = m.onBeforeCompile;
      m.onBeforeCompile = (s) => {
        f(s);
        s.fragmentShader = s.fragmentShader.replace(
          'totalEmissiveRadiance+=glow;',
          `totalEmissiveRadiance+=diffuseColor.rgb*mix(${k0.toFixed(2)},${k1.toFixed(2)},uNight);`,
        );
      };
      return m;
    };
  look.r.localClippingEnabled = true;
  // each spread has its own stock of card, and nothing on it can show through the two pages it sits between
  w.stock = () => {
    const cut = [new T.Plane(V(0, 1, 0), 0.012), new T.Plane(V(0, 1, 0), 0.012)],
      own = (m) => {
        m.side = T.DoubleSide;
        m.clippingPlanes = cut;
        m.clipShadows = true;
        return m;
      },
      lit = (key) =>
        own(
          stuff(grain, {
            map: 'tri',
            scale: 0.5,
            local: true,
            colours: true,
            vary: 0.04,
            bump: 0.3,
            head: 'uniform float uNight;',
            uniforms: { uNight },
            key,
          }),
        );
    return {
      cut,
      paper: own(pin3({})),
      paperTint: own(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })),
      glow: glowing(lit('win'), 0.2, 1.25),
      glowMoon: glowing(lit('moon'), 0.1, 1.1),
      printed: (t) =>
        own(
          stuff(grain, {
            map: 'tri',
            scale: 0.5,
            local: true,
            vary: 0.03,
            bump: 0.3,
            head: 'uniform sampler2D uPrint;',
            extra: 'if(abs(G.z)>.5)c*=texture2D(uPrint,vT).rgb;',
            uniforms: { uPrint: { value: t } },
            key: 'print',
          }),
        ),
    };
  };
  const bare = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: T.DoubleSide });

  /* pages */
  const pageGeo = (side) => {
      const g = new T.PlaneGeometry(PW, PH, 1, 1);
      g.rotateX(-PI / 2);
      g.translate((side * PW) / 2, 0, 0);
      return g;
    },
    TS = phone ? 70 : soft && pin == null && !still ? 90 : 150,
    cut = new T.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.9 }),
    slab = join([box(PW, 0.046, PH)]);
  const inkOn = { value: 0 };
  class Page {
    constructor() {
      this.c = document.createElement('canvas');
      this.c.width = Math.round(PW * TS);
      this.c.height = Math.round(PH * TS);
      this.x = this.c.getContext('2d');
      this.t = new T.CanvasTexture(this.c);
      this.t.colorSpace = T.SRGBColorSpace;
      this.t.anisotropy = 8;
      this.key = '';
      this.m = stuff(grain, {
        map: 'flat',
        scale: 0.45,
        vary: 0.02,
        bump: 0.28,
        head: 'uniform sampler2D uPrint;uniform float uInk,uHalf;',
        extra:
          'vec3 pc=texture2D(uPrint,vT).rgb;float gut=abs(vT.x-uHalf)*' +
          PW.toFixed(1) +
          ';c*=pc*(1.-.42*exp(-gut*5.))*(1.-.18*exp(-gut*1.1));glow=pow(max(pc-.13,0.),vec3(1.5))*vec3(.55,1.,.72)*1.5*uInk;',
        uniforms: { uPrint: { value: this.t }, uInk: inkOn, uHalf: { value: 0 } },
        key: 'page',
      });
    }
  }
  const pool = Array.from({ length: 4 }, () => new Page()),
    sides = [0, 1, 2, 3].map((i) => {
      const g = new T.Group(),
        s = i % 2 ? 1 : -1,
        m = new T.Mesh(pageGeo(s), pool[i].m),
        b = new T.Mesh(slab, cut);
      b.position.set((s * PW) / 2, -0.025, 0);
      m.position.y = 0.001;
      m.receiveShadow = b.receiveShadow = b.castShadow = true;
      g.add(m, b);
      g.matrixAutoUpdate = false;
      scene.add(g);
      return { g, m, s, b };
    });
  const sheets = [...document.querySelectorAll('.sheet-in')],
    fonts = document.fonts?.ready;
  // print the words: find where the browser put each line, then set it on the page in the same place
  function words(x, el) {
    if (!el) return;
    const base = el.getBoundingClientRect(),
      walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
      R = document.createRange();
    x.textBaseline = 'alphabetic';
    for (const h of el.querySelectorAll('[data-ink]')) {
      const b = h.getBoundingClientRect();
      if (h.dataset.ink === 'mark') {
        const H = b.height,
          X = b.left - base.left,
          Y = b.top - base.top,
          T1 = h.textContent.trim(),
          cut = T1.lastIndexOf(' '),
          L = cut > 0 ? [T1.slice(0, cut), T1.slice(cut + 1)] : [T1],
          x0 = X + H * 1.14,
          wide = b.width - H * 1.14;
        drawMark(x, X + H / 2, Y + H / 2, H);
        let y = Y + H * (cut > 0 ? 0.33 : 0.5),
          cap = H * 0.46;
        L.forEach((s, i) => {
          const t = write(s, { height: 1, gap: 0.3 }),
            hh = Math.min(cap, wide / (t.box.w + 0.2));
          x.strokeStyle = i ? '#ff7a45' : getComputedStyle(h).color;
          ink(x, t, x0 + (t.box.w / 2 + 0.1) * hh, y, hh, hh * 0.86, hh * 0.17);
          y += hh * 0.5 + H * 0.22;
          cap = Math.min(H * 0.27, hh);
        });
        continue;
      }
      const t = write(h.textContent.trim().replace(/’/g, "'"), { height: 1, gap: 0.3 }),
        cs = getComputedStyle(h),
        hh = Math.min(b.height * 0.8, b.width / (t.box.w + 0.2));
      x.strokeStyle = cs.color;
      ink(
        x,
        t,
        b.left - base.left + (t.box.w / 2 + 0.1) * hh,
        b.top - base.top + b.height / 2,
        hh,
        hh * 0.86,
        hh * 0.17,
      );
    }
    while (walk.nextNode()) {
      const n = walk.currentNode,
        P = n.parentElement;
      if (!n.data.trim() || P.closest('[data-ink],.vh')) continue;
      const cs = getComputedStyle(P);
      x.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      x.fillStyle = x.strokeStyle = cs.color;
      const dark = +cs.color.match(/\d+/) < 128;
      x.lineWidth = parseFloat(cs.fontSize) * 0.026;
      if ('letterSpacing' in x) x.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      const as = x.measureText('Hg').fontBoundingBoxAscent;
      let line = '',
        L = 0,
        top = -1e9,
        right = 0;
      const out = () => {
        if (!line.trim()) return;
        x.fillText(line, L - base.left, top - base.top + as);
        if (dark) x.strokeText(line, L - base.left, top - base.top + as);
        if (P.closest('a,button')) {
          x.fillRect(
            L - base.left,
            top - base.top + as + parseFloat(cs.fontSize) * 0.13,
            right - L,
            Math.max(1.5, parseFloat(cs.fontSize) * 0.06),
          );
        }
      };
      for (const m of n.data.matchAll(/\S+\s*/g)) {
        R.setStart(n, m.index);
        R.setEnd(n, m.index + m[0].trimEnd().length);
        const b = R.getClientRects()[0];
        if (!b) continue;
        if (Math.abs(b.top - top) > 3) {
          out();
          line = '';
          L = b.left;
          top = b.top;
        }
        line += m[0].replace(/\s+/g, ' ');
        right = b.right;
      }
      out();
    }
  }
  let mid = null;
  const printed = new Map(); // each spread is printed once, on one wide sheet, then cut in two
  function print(i, side, P) {
    const key = i + ':' + side + ':' + version;
    if (P.key === key) return;
    P.key = key;
    const x = P.x,
      k = TS;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, P.c.width, P.c.height);
    x.setTransform(k, 0, 0, k, side < 0 ? PW * k : 0, (PH / 2) * k);
    pops[i].print(x, PW, PH / 2);
    const el = sheets[i];
    if (el) {
      const t = el.style.transform;
      el.style.transform = 'none';
      x.setTransform(k / 100, 0, 0, k / 100, side < 0 ? 0 : -PW * k, 0);
      words(x, el);
      el.style.transform = t;
    }
    P.t.needsUpdate = true;
    P.m.uniforms;
  }
  let version = 0;
  // longer words get smaller rather than run up under the snow
  const snug = () => {
    const el = document.querySelector('.s-studio .sheet-in');
    if (!el) return;
    const [l, r] = el.children;
    for (let k = 1; k > 0.6; k -= 0.04) {
      el.style.setProperty('--k', k);
      if (
        tight ? l.offsetHeight + r.offsetHeight + 34 <= 1400 : Math.max(l.offsetHeight, r.offsetHeight) <= 415
      )
        break;
    }
  };

  /* the desk */
  const wood = look.tile({
      size: 1024,
      bump: 0.5,
      head: '',
      height:
        'float b=floor(p.y*3.),y=fract(p.y*3.);float r=tf(p+b*.37,3.);float g=tn(vec2(p.x*5.+b*3.,p.y*230.),230.);float s=.5+.5*sin((y+r*.55)*26.+b*9.);float gap=smoothstep(.0,.012,min(y,1.-y));h=.5+.03*(g-.5)+.012*s;h*=mix(.45,1.,gap);id=vec3(s,r,b);',
      colour:
        'float f=tn(vec2(p.x*7.+id.z*5.,p.y*300.),300.);float y=fract(p.y*3.);c=mix(vec3(.135,.060,.028),vec3(.30,.145,.066),id.x*.42+.40*f+.18*id.y);c*=.80+.16*mod(id.z*1.7,2.);c*=1.-.3*smoothstep(.66,.95,f);c*=mix(.35,1.,smoothstep(.0,.014,min(y,1.-y)));rough=.40+.22*f;',
    }),
    desk = new T.Mesh(
      new T.PlaneGeometry(120, 90),
      stuff(wood, { map: 'flat', scale: 0.062, vary: 0.25, bump: 0.6 }),
    );
  desk.rotation.x = -PI / 2;
  desk.position.y = -1.32;
  desk.receiveShadow = true;
  scene.add(desk);
  const blockL = new T.Group(),
    blockR = new T.Group(),
    sidesTex = drawn(64, 512, (x) => {
      x.fillStyle = '#efe5cf';
      x.fillRect(0, 0, 64, 512);
      const r = rng(2);
      for (let y = 0; y < 512; y += 36) {
        x.fillStyle = `rgba(70,45,25,${0.35 + r() * 0.3})`;
        x.fillRect(0, y, 64, 5);
        x.fillStyle = '#fffaf0';
        x.fillRect(0, y + 5, 64, 5);
      }
    }),
    edgeM = new T.MeshStandardMaterial({ map: sidesTex, roughness: 0.95 }),
    cover = new T.MeshStandardMaterial({ color: '#8a1f1f', roughness: 0.62 });
  for (const [g, s] of [
    [blockL, -1],
    [blockR, 1],
  ]) {
    const m = new T.Mesh(new T.BoxGeometry(PW, 0.95, PH), [edgeM, edgeM, cut, cut, edgeM, edgeM]),
      c = new T.Mesh(box(PW + 0.45, 0.16, PH + 0.6, 0.06), cover);
    m.position.set((s * PW) / 2, -0.63, 0);
    c.position.set((s * (PW + 0.45)) / 2, -1.2, 0);
    m.castShadow = m.receiveShadow = c.castShadow = c.receiveShadow = true;
    g.add(m, c);
    g.m = m;
    scene.add(g);
  }
  {
    // things left on it
    const P = [],
      red = '#c8352b',
      put = (g) => P.push(g);
    const pen = (x, z, a, c) => {
      const h = join([
        paint(at(new T.CylinderGeometry(0.24, 0.24, 6.4, 6), 0, 0, 0), c, 0.35),
        paint(at(can(0.05, 0.24, 0.75, 6), 0, 3.57), '#e3bd8a', 0.8),
        paint(at(can(0.0, 0.055, 0.2, 6), 0, 3.98), '#1c1c20', 0.5),
        paint(at(can(0.25, 0.25, 0.42, 16), 0, -3.35), '#c9b27a', 0.3, 1),
        paint(at(can(0.23, 0.23, 0.45, 16), 0, -3.75), '#e08a86', 0.8),
      ]);
      h.rotateZ(PI / 2);
      h.rotateY(a);
      h.translate(x, -1.09, z);
      put(h);
    };
    const PM = new T.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.5,
      metalness: 0,
      clearcoat: 0.3,
    });
    const edgeX = PW + (tight ? 0.9 : 1.5);
    pen(-edgeX - 0.3, 2.2, 1.35, '#2f7fe0');
    pen(edgeX + 0.7, -5.2, 1.9, red);
    const m = new T.Mesh(join(P), PM);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
    const steel = new T.MeshStandardMaterial({ color: '#c3c8d0', roughness: 0.34, metalness: 0.55 }),
      blade = (s) => {
        const g = join([
          card(
            [
              [-0.05, 0],
              [0.36, 0.1],
              [0.3, 3.6],
              [0.0, 4.4],
            ],
            '#fff',
            { t: 0.1 },
          ),
        ]);
        g.rotateZ(s * 0.22);
        return g;
      },
      sc = new T.Group(),
      b1 = new T.Mesh(join([blade(1), at(blade(-1), 0, 0, 0.12)]), steel),
      h = new T.Mesh(
        join(
          [-1, 1].map((s) =>
            pipe(
              smoothed(
                [
                  [0, 0],
                  [s * 0.5, -1.2],
                  [s * 0.75, -2.5],
                  [s * 1.5, -3.5],
                  [s * 0.9, -4.1],
                  [s * 0.15, -3.0],
                  [s * 0.1, -1.6],
                ],
                3,
              ).map((p) => V(p[0], p[1], 0.1)),
              0.17,
              8,
              60,
              true,
            ),
          ),
        ),
        new T.MeshPhysicalMaterial({ color: '#e2481f', roughness: 0.35, clearcoat: 1 }),
      );
    sc.add(b1, h);
    sc.rotation.set(-PI / 2, 0, -0.5);
    sc.position.set(PW + (tight ? 2 : 2.7), -1.22, 4.4);
    sc.traverse((o) => {
      o.castShadow = o.receiveShadow = true;
    });
    scene.add(sc);
    const r = rng(8),
      hues = ['#f2a21f', '#17606a', '#ff5a1f', '#bfe7f8', '#f4f0e6', '#b3202c', '#5cb8a6'],
      bits = [];
    for (let i = 0; i < 46; i++) {
      const n = 3 + Math.floor(r() * 3),
        s = 0.15 + r() * 0.6,
        a0 = r() * TAU,
        g = card(
          Array.from({ length: n }, (_, k) => {
            const a = a0 + (k / n) * TAU;
            return [Math.cos(a) * s * (0.6 + r() * 0.8), Math.sin(a) * s * (0.6 + r() * 0.8)];
          }),
          hues[i % 7],
          { t: 0.03 },
        ),
        sd = r() < 0.5 ? -1 : 1,
        away = r();
      g.rotateX(-PI / 2);
      g.rotateY(r() * 6);
      if (r() < 0.4) g.rotateX((r() - 0.5) * 0.35);
      if (away < 0.55) g.translate(sd * (PW + 0.8 + r() * 4.5), -1.27, (r() - 0.5) * PH * 1.15);
      else g.translate((r() - 0.5) * PW * 2.4, -1.27, (away < 0.8 ? -1 : 1) * (PH / 2 + 0.8 + r() * 2.6));
      bits.push(g);
    }
    const o = new T.Mesh(join(bits), bare);
    o.castShadow = o.receiveShadow = true;
    scene.add(o);
  }
  const ribbon = new T.Mesh(
    (() => {
      const g = join([
        card(
          strip(
            [
              [0, 0],
              [0.1, -2],
              [-0.15, -3.2],
              [0.25, -4.6],
            ],
            0.5,
          ),
          '#d8402c',
          { t: 0.03 },
        ),
      ]);
      g.rotateX(-PI / 2);
      return g;
    })(),
    bare,
  );
  ribbon.position.set(0.05, -1.27, PH / 2 - 1);
  ribbon.castShadow = ribbon.receiveShadow = true;
  scene.add(ribbon);
  // the cover, for the moment before it opens
  const coverT = drawn(1000, Math.round((1000 * PH) / PW), (x, W, H) => {
      x.fillStyle = '#8a1f1f';
      x.fillRect(0, 0, W, H);
      x.translate(W / 2, H * 0.5);
      for (let i = 0; i < 40; i++) {
        x.fillStyle = i % 2 ? '#94262a' : '#801a1c';
        x.beginPath();
        x.moveTo(0, 0);
        x.arc(0, 0, 1600, (i / 40) * TAU, ((i + 1) / 40) * TAU);
        x.fill();
      }
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.strokeStyle = '#f2c14e';
      x.lineWidth = 10;
      x.strokeRect(50, 50, W - 100, H - 100);
      x.lineWidth = 3;
      x.strokeRect(72, 72, W - 144, H - 144);
      ink(x, write('PRANAV', { height: 1, gap: 0.3 }), W / 2, H * 0.38, 125, 150, 25);
      ink(x, write('GARG', { height: 1, gap: 0.3 }), W / 2, H * 0.55, 160, 185, 30);
    }),
    cv = new T.Group();
  {
    const m = new T.Mesh(box(PW + 0.45, 0.16, PH + 0.6, 0.06), cover),
      f = new T.Mesh(
        new T.PlaneGeometry(PW + 0.3, PH + 0.4),
        new T.MeshStandardMaterial({ map: coverT, roughness: 0.6 }),
      );
    m.position.set((PW + 0.45) / 2, 0.1, 0);
    f.rotation.x = -PI / 2;
    f.position.set((PW + 0.45) / 2, 0.185, 0);
    m.castShadow = m.receiveShadow = f.receiveShadow = true;
    cv.add(m, f);
    scene.add(cv);
  }
  // dust in the lamplight
  const DN = phone ? 90 : 220,
    dustP = new Float32Array(DN * 3),
    dr = rng(3);
  for (let i = 0; i < DN; i++)
    dustP.set([(dr() - 0.5) * PW * 2.6, dr() * 13, (dr() - 0.5) * PH * 1.4], i * 3);
  const dust = new T.Points(
    (() => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(dustP, 3));
      return g;
    })(),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { uT: { value: 0 }, uK: { value: 1 }, uH: { value: 800 } },
      vertexShader:
        'uniform float uT,uH;varying float vA;void main(){vec3 p=position;float s=fract(sin(p.x*91.7+p.z*13.1)*4375.5);p+=vec3(sin(uT*.13+s*40.),sin(uT*.1+s*70.)*.8,cos(uT*.11+s*50.))*1.1;p.y=mod(p.y-uT*.05*(.5+s),13.);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=uH*(.0009+.0016*s)*30./-v.z;vA=(.25+.75*s)*(.6+.4*sin(uT*(.6+s)+s*30.));}',
      fragmentShader:
        'varying float vA;uniform float uK;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.8,.55)*vA*uK*.5*smoothstep(.5,.0,d),1.);}',
    }),
  );
  dust.frustumCulled = false;
  scene.add(dust);

  /* the spreads. Made one at a time, the first before anything is shown */
  const pops = [],
    build = (i) => {
      if (pops[i]) return pops[i];
      const p = SPREADS[i](w);
      p.i = i;
      p.group.scale.setScalar(p.S);
      p.group.position.set(0, 0, p.Z0);
      p.group.visible = false;
      scene.add(p.group);
      pops[i] = p;
      return p;
    },
    N = band ? 1 : SPREADS.length;

  /* where we are: 0 is the first spread, 1.5 is half way through turning the second page */
  let W = 0,
    H = 0,
    open = 0,
    pos = 0,
    held = null,
    t = 0,
    corner = 0,
    light = 1,
    current = -1;
  const acts = [...document.querySelectorAll('.spread')],
    step = () => (acts[1] ? acts[1].offsetTop - acts[0].offsetTop : innerHeight),
    where = () => {
      const v = pin ?? scrollY / step();
      return clamp(reduced && pin == null ? Math.round(v) : v, 0, N - 1);
    };
  const mouse = { x: 0, y: 0, px: 0, py: 0, sx: 0, sy: 0 },
    ray = new T.Raycaster(),
    ndc = new T.Vector2(),
    aim = V();
  const fit = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    look.size(W, H, Math.min(devicePixelRatio, phone ? 2 : 1.75));
    cam.aspect = W / H;
    dust.material.uniforms.uH.value = look.H;
  };
  // stand where the whole book fits: push back until every corner and every tall thing is inside the picture
  const seen = tight
      ? [
          [-PW, 0, PH / 2],
          [PW, 0, PH / 2],
          [0, 9.8 * S, -5.6 * S + Z0],
          [-9.4 * S, 5 * S, -4 * S + Z0],
          [9.4 * S, 5 * S, -4 * S + Z0],
        ]
      : band
        ? [
            [-8.6, 1, 0.6],
            [8.6, 1, 0.6],
            [0, 7.4, -5],
          ]
        : [
            [-PW, 0, PH / 2],
            [PW, 0, PH / 2],
            [0, 8.4, -5.8 + Z0],
            [-9.4, 5, -4 + Z0],
            [9.4, 5, -4 + Z0],
          ],
    FOV = tight ? 24 : 21;
  let stood = '',
    D0 = 40,
    Y0 = 0;
  const frame3 = () => {
    const el = ((tight ? 56 : band ? 33 : 48) * PI) / 180,
      k = W + 'x' + H,
      dir = V(0, Math.sin(el), Math.cos(el)),
      upv = V(0, Math.cos(el), -Math.sin(el)),
      th = Math.tan((FOV * PI) / 360),
      ta = (th * W) / H;
    cam.fov = FOV;
    if (stood !== k) {
      stood = k;
      let d = 20,
        y = 0;
      for (let n = 0; n < 60; n++) {
        let lo = 1e9,
          hi = -1e9,
          wide = 0;
        for (const p of seen) {
          const v = V(...p),
            z = d - v.dot(dir),
            sy = (v.dot(upv) - y) / z / th,
            sx = Math.abs(v.x) / z / ta;
          lo = Math.min(lo, sy);
          hi = Math.max(hi, sy);
          wide = Math.max(wide, sx);
        }
        y += ((lo + hi) / 2 - (tight ? 0.0 : 0.012)) * d * th * 0.8;
        const need = Math.max((hi - lo) / 2 / (tight ? 0.93 : 0.965), wide / (tight ? 0.985 : 0.955));
        d *= mix(1, need, 0.6);
      }
      D0 = d;
      Y0 = y;
    }
    aim.copy(upv).multiplyScalar(Y0);
    cam.position.copy(aim).addScaledVector(dir, D0);
    return D0;
  };
  const ease = (v) => (v < 0.5 ? 2 * v * v : 1 - (2 - 2 * v) ** 2 / 2),
    setPage = (o, a, y) => {
      o.g.matrix.makeRotationZ(a);
      o.g.matrix.setPosition(Math.sin(a) * 0, y, 0);
    };
  const G = new T.Matrix4();
  function tick(dt, blind) {
    t += dt;
    look.time = t;
    const target = where();
    pos = held ? pos : still || pin != null ? target : pos + (target - pos) * Math.min(1, dt * 14);
    if (Math.abs(target - pos) > 1.2 && !held) pos = target;
    const s = Math.min(N - 1, Math.floor(pos + 1e-4)),
      f = clamp(pos - s),
      k = held ? f : ease(clamp((f - 0.04) / 0.92)),
      phi = Math.max(k * PI, corner),
      turning = phi > 0.004 && s < N - 1;
    mouse.sx += (mouse.px - mouse.sx) * Math.min(1, dt * 3);
    mouse.sy += (mouse.py - mouse.sy) * Math.min(1, dt * 3);
    const at0 = Math.round(pos);
    if (at0 !== current) {
      current = at0;
      sheets.forEach((e, i) => e.classList.toggle('here', i === at0));
      if (!still) wob.v += 3.2;
    }
    wob.v += (-wob.x * 130 - wob.v * 7) * dt;
    wob.x += wob.v * dt;
    w.thump *= Math.exp(-dt * 6);
    w.jolt *= Math.exp(-dt * 4);
    const q3 = Math.abs(wob.x) * 0.06 + (still ? 0 : 0.0035 * (1 + Math.sin(t * 0.9)));
    let dark = 0;
    w.dark = (v) => {
      dark = Math.max(dark, v);
    };
    const op = open * PI,
      a = pops[s] || build(s),
      b = turning ? pops[s + 1] || build(s + 1) : null,
      thA = Math.min(op, PI - (turning ? phi : 0)) - q3,
      thB = phi - q3;
    // [left of s, right of s, left of s+1, right of s+1]
    const show = (o, on) => {
      o.g.visible = on;
    };
    show(sides[0], true);
    show(sides[1], true);
    show(sides[2], turning);
    show(sides[3], turning);
    print(s, -1, pool[0]);
    print(s, 1, pool[1]);
    if (turning) {
      print(s + 1, -1, pool[2]);
      print(s + 1, 1, pool[3]);
    }
    const leafUp = turning ? phi : 0;
    sides[0].g.matrix
      .makeRotationZ(open < 1 ? op - PI : 0)
      .setPosition(0, turning ? (-0.1 * phi) / PI : 0, 0);
    const L = (o, ang, off) => {
      o.g.matrix.makeRotationZ(ang);
      o.g.matrix.setPosition(-Math.sin(ang) * off, Math.cos(ang) * off - 0.05, 0);
    };
    if (turning) {
      L(sides[1], leafUp, 0.05);
      L(sides[2], leafUp - PI, 0.05);
      sides[3].g.matrix.makeTranslation(0, -0.1 * (1 - phi / PI) - 0.004, 0);
    } else sides[1].g.matrix.identity();
    for (const o of sides) o.b.visible = o !== sides[0] || open >= 1;
    for (const p of pops) if (p) p.group.visible = false;
    if (thA > 0.03) {
      a.group.visible = true;
      const fd = page(thA);
      if (turning) fd.r.set(Math.cos(phi), Math.sin(phi), 0);
      a.update(fd, dt, turning ? phi : 0);
    }
    if (b && thB > 0.03) {
      b.group.visible = true;
      b.update(page(thB), dt, 0);
    }
    night += (dark - night) * Math.min(1, dt * 3.2);
    if (still || blind) night = dark;
    uNight.value = night;
    inkOn.value = night;
    const on = (1 - night * 0.965) * (still ? 1 : 1 + w.thump * 0.5 * Math.sin(t * 60));
    for (const l of lamps) l.intensity = l.userData.k * on * light;
    fill.intensity = mix(0.55, 0.16, night);
    scene.environmentIntensity = mix(0.85, 0.12, night);
    dust.material.uniforms.uK.value = on;
    dust.material.uniforms.uT.value = t;
    cv.visible = open < 1;
    if (cv.visible) {
      cv.rotation.z = op;
      blockL.visible = false;
    }
    blockL.visible = open >= 1;
    blockR.visible = true;
    desk.visible = true;
    if (blind) return;
    const d = frame3(),
      sw = still ? 0 : 1,
      ox = (mouse.sx * 1.5 + Math.sin(t * 0.21) * 0.25) * sw,
      oy = (-mouse.sy * 0.9 + Math.sin(t * 0.17) * 0.15) * sw,
      shut = 1 - open;
    cam.position.x += (ox * d) / 30 + Math.sin(t * 47) * w.jolt * 0.22 + shut * PW * 0.5;
    cam.position.y += (oy * d) / 30 + Math.sin(t * 53) * w.jolt * 0.2;
    aim.x += shut * PW * 0.5;
    cam.lookAt(aim);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    look.lens = {
      ...look.lens,
      focus: d * 0.985,
      blur: tight ? 0.5 : 0.62,
      exposure: mix(1.1, 1.2, night),
      grain: 0.022,
      vignette: 0.62,
      ao: [1.1, 0.85, 90],
      sat: 1.06,
      glow: mix(0.7, 1.5, night),
      warm: 0.12,
      low: [1.02, 1, 1.03],
    };
    scene.updateMatrixWorld();
    if (blind !== 0) overlay();
    look.render(scene, cam);
  }
  // lay the real, selectable words exactly over the printed ones
  const mvp = new T.Matrix4();
  function overlay() {
    const el = sheets[current];
    if (!el || !W) return;
    mvp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const m = mvp.elements,
      col = (x, z, c) => {
        const X = m[0] * x + m[8] * z + m[12] * c,
          Y = m[1] * x + m[9] * z + m[13] * c,
          w1 = m[3] * x + m[11] * z + m[15] * c;
        return [0.5 * W * (X + w1), 0.5 * H * (w1 - Y), w1];
      },
      u = col(0.01, 0, 0),
      v = col(0, 0.01, 0),
      o = col(-PW, -PH / 2, 1);
    el.style.transform = `matrix3d(${[u[0], u[1], 0, u[2], v[0], v[1], 0, v[2], 0, 0, 1, 0, o[0], o[1], 0, o[2]].map((n) => +n.toPrecision(8)).join()})`;
  }

  /* hands */
  const cast = (x, y) => {
      ndc.set((x / W) * 2 - 1, 1 - (y / H) * 2);
      ray.setFromCamera(ndc, cam);
      return ray.ray;
    },
    pick = (x, y) => {
      cast(x, y);
      const p = pops[current];
      if (!p || (pos % 1 > 0.02 && pos % 1 < 0.98)) return null;
      let best = null,
        bd = 1e9;
      for (const h of p.grab) {
        if (!h.m.visible) continue;
        const i = ray.intersectObject(h.m, false)[0];
        if (i && i.distance < bd) {
          bd = i.distance;
          best = { ...h, at: i.point, p };
        }
      }
      if (!best)
        for (const g of p.grab)
          if (g.size || g.kind === 'pull') {
            const h = { ...g, p };
            const c = V().setFromMatrixPosition(h.m.matrixWorld);
            if (h.kind === 'pull' && !h.size) c.z += 2.4 * h.p.S;
            const s = c.clone().project(cam),
              dx = (s.x * 0.5 + 0.5) * W - x,
              dy = (0.5 - s.y * 0.5) * H - y;
            if (Math.hypot(dx, dy) < (phone ? 34 : 26) * (h.size || 1)) return { ...h, at: c, p };
          }
      return best;
    };
  const go = (i) => {
    i = clamp(i, 0, N - 1);
    const y = i * step();
    if (reduced) return scrollTo(0, y);
    glide(y);
  };
  let gl0 = 0;
  const glide = (y, dur) => {
    cancelAnimationFrame(gl0);
    const a = scrollY,
      t0 = performance.now(),
      T1 = dur || 700 + 200 * Math.min(2, Math.abs(y - a) / step());
    root.classList.add('free');
    const f = (n) => {
      const k = clamp((n - t0) / T1);
      scrollTo({ top: mix(a, y, k * k * (3 - 2 * k)), behavior: 'instant' });
      if (k < 1) gl0 = requestAnimationFrame(f);
      else setTimeout(() => root.classList.remove('free'), 60);
    };
    gl0 = requestAnimationFrame(f);
  };
  let drag = null;
  const busy = () => {
    if (still && pin == null) settle();
  };
  const act = (h) => {
    const p = h.p;
    p.used = true;
    if (h.kind === 'pull') {
      const k = h.key || 'pull';
      animate(p, p[k] > 0.5 ? 0 : 1, k);
    }
    if (h.kind === 'wheel') p.slide++;
    if (h.kind === 'press') p.hop(h.tile);
    if (h.kind === 'key') p.press(h.ch);
  };
  const animate = (p, to, key = 'pull') => {
    p.goals[key] = to;
    if (still) p[key] = to;
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    const h = pick(e.clientX, e.clientY);
    drag = { x: e.clientX, y: e.clientY, h, moved: false, id: e.pointerId, type: e.pointerType };
    if (h) {
      const k = h.key || 'pull';
      drag.from = h.p[k];
      h.p.goals[k] = null;
      if (h.kind === 'pull') {
        const c = h.at.clone().project(cam),
          d = h
            .axis()
            .multiplyScalar(h.length * h.p.S)
            .add(h.at)
            .project(cam);
        drag.ax = [((d.x - c.x) * W) / 2, (-(d.y - c.y) * H) / 2];
      }
      canvas.setPointerCapture(e.pointerId);
      if (h.kind === 'key') {
        act(h);
        drag.done = true;
      }
    } else drag.start = pos;
  });
  addEventListener(
    'pointermove',
    (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.px = (e.clientX / W) * 2 - 1;
      mouse.py = (e.clientY / H) * 2 - 1;
      if (!drag) {
        hoverCorner = false;
        if (e.pointerType === 'mouse' && e.target === canvas) {
          const h = pick(e.clientX, e.clientY);
          canvas.style.cursor = h ? (h.kind === 'pull' ? 'grab' : 'pointer') : '';
          const g = cast(e.clientX, e.clientY).intersectPlane(new T.Plane(V(0, 1, 0), 0), V());
          hoverCorner =
            !h &&
            g &&
            g.x > PW * 0.72 &&
            g.x < PW * 1.08 &&
            g.z > PH * 0.22 &&
            g.z < PH * 0.56 &&
            current < N - 1;
          if (hoverCorner) canvas.style.cursor = 'grab';
        }
        return;
      }
      if (e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 7) drag.moved = true;
      if (!drag.moved) return;
      const h = drag.h;
      if (h) {
        h.p.used = true;
        if (h.kind === 'pull') {
          const [a, b] = drag.ax,
            l = a * a + b * b;
          h.p[h.key || 'pull'] = clamp(drag.from + (dx * a + dy * b) / l);
          if (still) busy();
        }
        if (h.kind === 'wheel') {
          h.p.slide = Math.round((drag.s0 ??= h.p.slide) * 1) + dx / 160;
        }
        return;
      }
      if (Math.abs(dx) < Math.abs(dy) * 0.8 && !held) return;
      if (!held) {
        cancelAnimationFrame(gl0);
        held = { dir: dx < 0 ? 1 : -1, from: Math.round(pos) };
        root.classList.add('free');
        canvas.setPointerCapture(e.pointerId);
      }
      const g = cast(e.clientX, e.clientY).intersectPlane(new T.Plane(V(0, 1, 0), -2.2), V());
      const x = clamp((g.x / PW) * 0.96, -1, 1),
        ph = Math.acos(x) / PI,
        base = held.dir > 0 ? held.from : held.from - 1;
      if (base < 0 || base >= N - 1) return;
      pos = clamp(base + ph, base + 0.001, base + 0.999);
      scrollTo({ top: pos * step(), behavior: 'instant' });
    },
    { passive: true },
  );
  const up = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (held) {
      const b = Math.floor(pos),
        fr = pos - b,
        to = held.dir > 0 ? (fr > 0.28 ? b + 1 : b) : fr < 0.72 ? b : b + 1;
      held = null;
      glide(to * step(), 380);
      return;
    }
    if (!d.moved && e.type === 'pointerup') {
      if (d.h) {
        if (!d.done) act(d.h);
      } else {
        const g = cast(e.clientX, e.clientY).intersectPlane(new T.Plane(V(0, 1, 0), 0), V());
        if (
          g &&
          Math.abs(g.z) < PH * 0.56 &&
          Math.abs(g.x) < PW * 1.1 &&
          Math.abs(g.x) > PW * 0.7 &&
          g.z > PH * 0.15
        )
          go(current + Math.sign(g.x));
        else pops[current]?.tap?.();
      }
    } else if (d.h) {
      const p = d.h.p;
      if (d.h.kind === 'wheel') p.slide = Math.round(p.slide);
      if (d.h.kind === 'pull') {
        const k = d.h.key || 'pull';
        animate(p, p[k] > (d.from > 0.5 ? 0.7 : 0.3) ? 1 : 0, k);
      }
    }
    busy();
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  let hoverCorner = false;
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || band) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      go(current + (e.key === 'ArrowRight' ? 1 : -1));
      return;
    }
    const p = pops[current];
    if (
      p?.press &&
      (/^[a-z0-9.,!'&+/:-]$/i.test(e.key) ||
        e.key === 'Backspace' ||
        (e.key === ' ' && p.typed && !e.target.closest?.('a,button'))) &&
      !e.target.closest?.('input,textarea')
    ) {
      p.used = p.typed = true;
      p.press(e.key);
      if (e.key === ' ' || e.key === "'" || e.key === '/') e.preventDefault();
      busy();
    }
  });
  document.addEventListener('focusin', (e) => {
    const i = sheets.findIndex((s) => s.contains(e.target));
    if (i >= 0 && i !== Math.round(where())) {
      scrollTo({ top: i * step(), behavior: 'instant' });
      if (still) later();
    }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-do]'),
      a = e.target.closest?.('a[href="#top"]');
    if (a) {
      e.preventDefault();
      go(0);
    }
    if (!b) return;
    const p = pops[current];
    p.used = true;
    if (b.dataset.do === 'pull' || b.dataset.do === 'wait')
      animate(p, p[b.dataset.do] > 0.5 ? 0 : 1, b.dataset.do);
    if (b.dataset.do === 'wheel') p.slide++;
    if (b.dataset.do === 'next') go(current + 1);
    busy();
  });
  const hands = (dt) => {
    for (const b of document.querySelectorAll('.here [data-on]')) {
      const up = pops[current]?.[b.dataset.do] > 0.5,
        t = up ? b.dataset.on : (b.dataset.off ??= b.textContent);
      if (b.textContent !== t) {
        b.firstElementChild.textContent = t;
        version++;
      }
    }
    for (const p of pops)
      if (p)
        for (const k in p.goals)
          if (p.goals[k] != null) {
            const d = p.goals[k] - p[k];
            p[k] += clamp(d, -dt * 1.9, dt * 1.9);
            if (Math.abs(d) < 0.002) {
              p[k] = p.goals[k];
              p.goals[k] = null;
            }
            if (k === 'pull' && p.state === 'gone') p.goals.pull = null;
          }
    corner += ((hoverCorner && !held && !still ? 0.09 : 0) - corner) * Math.min(1, dt * 7);
    if (corner < 0.003) corner = 0;
  };
  const run = (n) => {
      for (let i = 0; i < n; i++) {
        hands(0.05);
        tick(0.05, i < n - 1);
      }
    },
    settle = () => run(pops[current]?.name === 'studio' && pops[current].pull > 0.5 ? 150 : 30); // without motion, a blast is only seen once it is over

  /* wrap the printed words so the page shows the print, while links, selection and readers keep the text */
  for (const el of sheets) {
    const W0 = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
      L = [];
    while (W0.nextNode()) if (W0.currentNode.data.trim()) L.push(W0.currentNode);
    for (const n of L) {
      const s = document.createElement('span');
      s.className = 'pr';
      n.replaceWith(s);
      s.append(n);
    }
  }
  let last = 0,
    slow = 0,
    t0 = 0;
  const adapt = (raw) => {
    if (raw > 1.5 || document.hidden) return;
    raw = Math.min(raw, 0.5);
    slow = raw > 1 / 38 ? slow + raw : Math.max(0, slow - raw * 0.5);
    if (slow > 1.4 && look.scale > 0.5) {
      slow = -1;
      look.scale = Math.max(0.5, look.scale * 0.82);
      if (look.scale < 0.75) look.samples = 2;
      fit();
    } else if (slow > 3 && lamps.filter((l) => l.castShadow).length > 1) {
      slow = 0;
      const l = lamps.findLast((l) => l.castShadow);
      l.castShadow = false;
      l.visible = false;
      const on = lamps.filter((l) => l.visible);
      on.forEach((l) => (l.userData.k = 7.0 / on.length));
    }
  };
  const frame = (now) => {
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    if (!(band && scrollY > H + 40)) {
      const dt = Math.min(0.05, raw);
      if (open < 1) {
        t0 += Math.min(raw, 0.3);
        open = clamp((t0 - 0.35) / 1.5);
        open = open < 1 ? ease(open) : 1;
        if (open === 1) wob.v += 9;
      }
      hands(dt);
      tick(dt);
      adapt(raw);
    }
    requestAnimationFrame(frame);
  };
  let queued = 0;
  const later = () => {
      cancelAnimationFrame(queued);
      queued = requestAnimationFrame(() => run(2));
    },
    begin = () => {
      snug();
      fit();
      build(0);
      version++;
      if (pin != null) {
        open = 1;
        for (let i = 0; i < N; i++) build(i);
        pos = pin;
        const pre = +(q.get('pull') ?? 0);
        run(+(q.get('warm') || 40));
        root.classList.add('lit');
        window.world = { run, w, pops, bang: () => pops[1].bang() };
        window.photograph = (u, n = 20) => {
          pin = pos = u;
          scrollTo({ top: u * step(), behavior: 'instant' });
          if (pops[Math.round(u)]?.finish) pops[Math.round(u)].finish();
          run(n);
          return [look.tris, look.calls];
        };
        if (pre) {
          pops[Math.round(pin)].pull = pre;
          run(20);
        }
        pops[Math.round(pin)].finish?.();
        run(1);
        document.title += ' ready';
        return;
      }
      open = still || scrollY > innerHeight * 0.5 || band ? 1 : 0;
      pos = where();
      if (still) {
        run(band ? 6 : 24);
        root.classList.add('lit');
        window.world = { run };
        addEventListener(
          'scroll',
          () => {
            cancelAnimationFrame(queued);
            queued = requestAnimationFrame(() => {
              const i = Math.round(where()),
                first = !pops[i]?.seen;
              build(i).seen = true;
              pops[i].finish?.();
              run(first ? 24 : 1);
            });
          },
          { passive: true },
        );
      } else {
        tick(0.016);
        root.classList.add('lit');
        last = performance.now();
        requestAnimationFrame(frame);
        window.world = { run };
      }
      const rest = (i) => {
        if (i >= N) return;
        (window.requestIdleCallback || ((f) => setTimeout(f, 30)))(() => {
          build(i);
          look.warm(scene, cam);
          rest(i + 1);
        });
      };
      if (!band) setTimeout(() => rest(1), still ? 50 : 1900);
    };
  addEventListener('resize', () => {
    if (!band && innerWidth < innerHeight * 0.95 !== tight) return location.reload();
    fit();
    if (still || pin != null) later();
    else if (W) tick(0.001);
  });
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
  });
  Promise.race([Promise.all([fonts]), new Promise((r) => setTimeout(r, pin != null ? 4000 : 700))]).then(
    begin,
  );
}
