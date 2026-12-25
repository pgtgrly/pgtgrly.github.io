// The set: tunes the programmes, keeps the room lit by them, minds the remote and the cat.
import { clamp, mix, smooth, rng } from './kit/shape.js';
import { write, distance } from './kit/strokes.js';
import { VERT, BAKE, LOOK, CAT } from './room.js';
import { show, CABLE } from './shows.js';

const root = document.documentElement,
  canvas = document.querySelector('.set'),
  band = canvas.dataset.set === 'band',
  q = new URLSearchParams(location.search),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches,
  pinned = q.has('u'),
  still = reduced || q.has('still'),
  $ = (s, e = document) => [...e.querySelectorAll(s)],
  r = rng(11);
const LIST = band
    ? [canvas.dataset.show]
    : ['ident', 'weather', 'cartoon', 'whale', 'text', 'text', 'snow', 'card'],
  N = LIST.length;
const gl = (() => {
  try {
    return canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }
})();
if (
  (gl && gl.getExtension('EXT_color_buffer_float')) ||
  (gl && gl.getExtension('EXT_color_buffer_half_float'))
)
  begin();
else {
  root.classList.remove('js');
  console.info('No 3D here, so the page is showing its words without the television.');
}

function begin() {
  const par = gl.getExtension('KHR_parallel_shader_compile');
  gl.getExtension('OES_texture_float_linear');
  const vs = gl.createShader(gl.VERTEX_SHADER);
  gl.shaderSource(vs, VERT);
  gl.compileShader(vs);
  const make = (f) => {
    const p = gl.createProgram(),
      h = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(h, f);
    gl.compileShader(h);
    gl.attachShader(p, vs);
    gl.attachShader(p, h);
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    return { p, h, u: null };
  };
  const done = (x) => !par || gl.getProgramParameter(x.p, par.COMPLETION_STATUS_KHR),
    use = (x) => {
      if (!x.u) {
        if (!gl.getProgramParameter(x.p, gl.LINK_STATUS))
          throw new Error(
            (gl.getShaderInfoLog(x.h) || gl.getShaderInfoLog(vs) || gl.getProgramInfoLog(x.p)).slice(0, 900),
          );
        x.u = {};
        const n = gl.getProgramParameter(x.p, gl.ACTIVE_UNIFORMS);
        for (let i = 0; i < n; i++) {
          const a = gl.getActiveUniform(x.p, i);
          x.u[a.name.replace('[0]', '')] = gl.getUniformLocation(x.p, a.name);
        }
      }
      gl.useProgram(x.p);
      return x.u;
    };
  const f = (u, o) => {
      for (const k in o)
        if (u[k]) {
          const v = o[k];
          Array.isArray(v) ? gl['uniform' + v.length + 'f'](u[k], ...v) : gl.uniform1f(u[k], v);
        }
    },
    bind = (u, o) => {
      let i = 0;
      for (const k in o) {
        if (!u[k]) continue;
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, o[k]);
        gl.uniform1i(u[k], i++);
      }
    };
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const draw = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4),
    FULL = [0, 0, 1, 1];
  const card = gl.getExtension('WEBGL_debug_renderer_info'),
    soft = /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
    );
  const tex = (w, h, fmt = gl.RGBA8, type = gl.UNSIGNED_BYTE, mip = false, data = null) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, gl.RGBA, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const target = (...t) => {
    const b = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, b);
    t.forEach((x, i) =>
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0),
    );
    gl.drawBuffers(t.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    return { b, t };
  };
  const P = { bake: make(BAKE), look: make(LOOK), cable: make(CABLE), cat: band ? null : make(CAT) },
    shows = {};
  for (const k of new Set(LIST)) shows[k] = null;
  const want = (k) => (shows[k] ||= make(show(k)));
  want(LIST[0]);
  const small = soft && !pinned && !still,
    VW = small ? 320 : 512,
    VH = small ? 240 : 384,
    src = target(tex(VW, VH)),
    vid = [0, 1].map(() => target(tex(VW, VH, gl.RGBA8, gl.UNSIGNED_BYTE, true)));
  let vi = 0,
    shown = -1;

  /* the letters every programme shares, as distances */
  const tL = (() => {
    const w = 384,
      h = 288,
      a = new Float32Array(w * h * 4).fill(9),
      put = (c, word, cx, cy, sx, sy, gap = 0.26) => {
        const t = write([word], { gap }),
          s = sx < 0 ? -sx / t.box.w : sx,
          d = distance(t.strokes.map((k) => k.map(([x, y]) => [cx + x * s, cy + y * sy])));
        const hw = (t.box.w * s) / 2 + 0.5,
          hh = sy / 2 + 0.4;
        for (let j = 0; j < h; j++) {
          const y = ((j + 0.5) / h - 0.5) * 2;
          if (Math.abs(y - cy) > hh) continue;
          for (let i = 0; i < w; i++) {
            const x = ((i + 0.5) / w - 0.5) * 2.6667;
            if (Math.abs(x - cx) > hw) continue;
            const o = (j * w + i) * 4 + c;
            a[o] = Math.min(a[o], d(x, y));
          }
        }
      };
    const word = canvas.dataset.word;
    if (LIST.includes('ident')) {
      if (word) put(0, word, 0, 0, -1.9, 1.0, 0.3);
      else {
        put(0, 'PRANAV', 0, 0.5, -2.24, 0.62, 0.42);
        put(0, 'GARG', 0, -0.24, -1.66, 0.62, 0.42);
      }
    }
    if (LIST.includes('cartoon')) [...'CATER'].forEach((l, i) => put(1, l, (i - 2) * 0.385, 0, 0.19, 0.2));
    if (LIST.includes('text')) {
      put(2, 'TALKS', -0.5, 0.632, -1.12, 0.2, 0.34);
      put(3, 'WRITING', -0.34, 0.632, -1.44, 0.2, 0.34);
    }
    const t = tex(1, 1);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, a);
    return t;
  })();

  let W = 0,
    H = 0,
    dpr = 1,
    scale = soft && !still && !pinned ? 0.5 : 1,
    phone = false,
    K = 1,
    cx = 0,
    cy = 0,
    D = 1.9,
    eye = [0, 0.13],
    scr = [0, 0, 1, 1],
    rem = [0, 0, 0, 0],
    keys = new Float32Array(60),
    rough = null,
    fine = null,
    job = null,
    sets = null;
  function layout() {
    phone = W < 700 || W < H * 0.82;
    const keysEl = $('.remote > *');
    if (band) {
      const s = Math.min(H * 0.6, W * 0.52);
      K = s / 0.48;
      cx = W / 2;
      cy = H * 0.5;
      eye = [0, 0.1];
      D = 1.9;
      rem = [0, 0, 0, 0];
    } else if (phone) {
      K = Math.min((W * 0.93) / 0.64, (H * 0.345) / 0.48);
      cx = W / 2;
      cy = Math.max(58 + 0.44 * K, H * 0.335);
      eye = [0, 0.16];
      D = 1.7;
    } else {
      K = Math.min((H * 0.53) / 0.48, (W * 0.58) / 0.77);
      cx = W * 0.53;
      cy = H * 0.542;
      eye = [((W / 2 - cx) / K) * 0.5, 0.15];
      D = 1.9;
    }
    scr = [cx - 0.32 * K, cy - 0.24 * K, 0.64 * K, 0.48 * K];
    const st = root.style;
    ['x', 'y', 'w', 'h'].forEach((k, i) => st.setProperty('--s' + k, scr[i].toFixed(1) + 'px'));
    if (band) return;
    // the remote stands against the set on a table, and in your hand on a phone. Its keys are where the real buttons are
    const zr = phone ? 0.42 : 0.1,
      z = zr + 0.012,
      sc = (D - z) / D,
      wx = (x) => eye[0] + ((x - cx) / K - eye[0]) * sc,
      wy = (y) => eye[1] + (-(y - cy) / K - eye[1]) * sc,
      pad = 13,
      g = 7,
      rw = phone ? Math.min(W - 40, 330) : 176,
      kw = (rw - pad * 2 - g * 2) / 3,
      kh = phone ? clamp((H - cy - 0.4 * K - 130) / 6, 40, 50) : 37,
      rh = pad * 2 + 6 + kh * 6 + g * 6,
      bottom = phone ? H - 16 : cy - (eye[1] + (-0.386 - eye[1]) / sc) * K,
      x0 = phone ? (W - rw) / 2 : Math.max(18, cx - 0.385 * K - rw - Math.min(56, W * 0.03)),
      y0 = Math.min(bottom, H - 10) - rh;
    rem = [wx(x0 + rw / 2), wy(y0 + rh / 2), (rw / 2 / K) * sc, (rh / 2 / K) * sc];
    keysEl.forEach((e, i) => {
      const d = i < 9,
        col = d ? i % 3 : (i - 9) % 2,
        row = d ? (i / 3) | 0 : 3 + (((i - 9) / 2) | 0),
        w = d ? kw : (rw - pad * 2 - g) / 2,
        x = x0 + pad + col * (w + g),
        y = y0 + pad + 6 + row * (kh + g) + (d ? 0 : g);
      Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: kh + 'px' });
      keys.set([wx(x + w / 2), wy(y + kh / 2), (w / 2 / K) * sc, (kh / 2 / K) * sc], i * 4);
    });
  }
  const cam = () => ({ uR: [W, H], uC: [cx, cy], uK: K, uD: D, uEye: eye });
  const store = (w, h) => {
      const t = [0, 1, 2, 3].map(() => tex(w, h, gl.RGBA16F, gl.HALF_FLOAT));
      return Object.assign(target(...t), { w, h });
    },
    drop = (s) => {
      if (!s) return;
      s.t.forEach((t) => gl.deleteTexture(t));
      gl.deleteFramebuffer(s.b);
    };
  function trace(s, box, jx, jy, k) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.b);
    gl.viewport(0, 0, s.w, s.h);
    const u = use(P.bake);
    f(u, cam());
    const [a, b, c, d] = box,
      sx = W / s.w,
      sy = H / s.h;
    f(u, {
      uBox: box,
      uPh: phone || band ? 1 : 0,
      uRem: rem,
      uArea: [a * W + jx * sx, (1 - b) * H + jy * sy, c * W + jx * sx, (1 - d) * H + jy * sy],
      uSeed: k,
    });
    gl.uniform4fv(u.uKeys, keys);
    if (k) {
      gl.enable(gl.BLEND);
      gl.blendColor(0, 0, 0, 1 / (k + 1));
      gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
    } else gl.disable(gl.BLEND);
    draw();
    gl.disable(gl.BLEND);
  }
  const JIT = [
      [0, 0],
      [0.25, -0.25],
      [-0.25, 0.25],
      [0.3, 0.3],
      [-0.3, -0.3],
    ],
    PASS = soft && !pinned && !still ? 2 : 4;
  // a quick rough room at once, then the careful one a few tiles at a time
  function* carefully() {
    const nx = 6,
      ny = Math.max(3, Math.round((6 * H) / W));
    for (let k = 0; k < PASS; k++)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          trace(fine, [i / nx, j / ny, (i + 1) / nx, (j + 1) / ny], ...JIT[k], k);
          if (k === 0 && i === nx - 1 && j === ny - 1) sets = fine;
          yield k;
        }
  }
  function fit() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    W = w;
    H = h;
    dpr = Math.min(devicePixelRatio, 2) * scale;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    dpr = canvas.width / W;
    layout();
    drop(rough);
    drop(fine);
    const m = Math.min(1, Math.sqrt(2.4e6 / (canvas.width * canvas.height)));
    rough = store(Math.ceil(W / 3.2), Math.ceil(H / 3.2));
    fine = store(Math.round(canvas.width * m), Math.round(canvas.height * m));
    trace(rough, FULL, 0, 0, 0);
    sets = rough;
    job = carefully();
  }
  const finish = () => {
    while (job && !job.next().done);
    job = null;
  };

  /* the evening */
  let t = 0,
    ch = 0,
    age = 0,
    sw = 9,
    power = still ? 1 : 0.0,
    on = 1,
    bad = 0,
    badT = 0,
    next = 24,
    shake = 0,
    gauss = 0,
    flash = 0,
    lamp = 1,
    lampTo = 1,
    frameNo = 0,
    air = null;
  const m = { x: 0, y: 0, on: 0 },
    cat = { lx: 0, ly: -0.5, tx: 0, ty: -0.6, blink: 0, bt: 3, fear: 0, sleep: 0, wag: 0.5, look: 0 },
    toon = { cd: 6, bang: 9, at: 12, er: 0 };
  let sneak = -0.9;
  const secs = $('.air'),
    nav = $('.remote a'),
    high = () => Math.max(1, H * (phone ? 0.82 : 0.9));
  function tune(n, quick) {
    if (n === ch && air === secs[n]) return;
    const first = air == null;
    ch = n;
    age = 0;
    sw = first || quick ? 9 : 0;
    bad = 0;
    badT = 0;
    next = 20 + r() * 22;
    toon.cd = 6;
    toon.bang = 9;
    toon.at = 9 + r() * 4;
    toon.er = 0;
    if (!first && !quick) {
      clunk(0.5, 420, 0.05);
      hiss(0.25);
      cat.look = 1.2;
      cat.tx = -0.1;
      cat.ty = -0.9;
    }
    air = secs[n] || null;
    secs.forEach((s, i) => s.classList.toggle('on', i === n));
    nav.forEach((a, i) =>
      i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'),
    );
    want(LIST[n]);
    bed();
  }
  const go = (n, smoothly) =>
    scrollTo({ top: n * high() + (n ? 2 : 0), behavior: smoothly && !reduced ? 'smooth' : 'instant' });
  function where() {
    if (band) return;
    const y = scrollY / high(),
      end = (root.scrollHeight - H) / high();
    const n = clamp(Math.floor(y + 0.5), 0, N - 1);
    if (n !== ch || !air) tune(n, still || pinned);
    on = y > N - 1 + (end - N + 1) * 0.62 ? 0 : 1;
  }

  /* sound, when asked for */
  let ac = null,
    loud = false,
    nb,
    main,
    bedG;
  const env = (v, t0, a, d) => {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
    g.connect(main);
    return g;
  };
  function clunk(v, fr, d) {
    if (!loud) return;
    const n = ac.currentTime,
      s = ac.createBufferSource(),
      b = ac.createBiquadFilter();
    s.buffer = nb;
    b.type = 'bandpass';
    b.frequency.value = fr;
    b.Q.value = 1.5;
    s.connect(b);
    b.connect(env(v * 2, n, 0.002, d));
    s.start(n, r());
    s.stop(n + d + 0.1);
  }
  const hiss = (d) => {
      if (!loud) return;
      const n = ac.currentTime,
        s = ac.createBufferSource();
      s.buffer = nb;
      s.connect(env(0.12, n, 0.01, d));
      s.start(n, r());
      s.stop(n + d + 0.1);
    },
    note = (fr, at, d, v = 0.08, type = 'triangle', to = 0) => {
      if (!loud) return;
      const n = ac.currentTime + at,
        o = ac.createOscillator();
      o.type = type;
      o.frequency.setValueAtTime(fr, n);
      if (to) o.frequency.exponentialRampToValueAtTime(to, n + d);
      o.connect(env(v, n, 0.012, d));
      o.start(n);
      o.stop(n + d + 0.1);
    };
  function bed() {
    if (!loud) return;
    const k = LIST[ch];
    if (bedG) {
      bedG.gain.setTargetAtTime(0, ac.currentTime, 0.05);
      bedG = null;
    }
    if (k === 'snow' && on) {
      const s = ac.createBufferSource(),
        g = ac.createGain();
      s.buffer = nb;
      s.loop = true;
      g.gain.value = 0.05;
      s.connect(g);
      g.connect(main);
      s.start();
      bedG = g;
    }
    if (k === 'ident')
      [261.6, 329.6, 392, 523.3, 659.3].forEach((n, i) => {
        note(n, 0.3 + i * 0.13, 1.6, 0.06, 'sawtooth');
        note(n / 2, 0.3 + i * 0.13, 1.8, 0.05);
      });
    if (k === 'card') note(1000, 0.5, 1.6, 0.03, 'sine');
  }
  let tuneT = 0;
  const TOON = [392, 0, 494, 0, 587, 494, 392, 0, 440, 0, 523, 0, 440, 392, 330, 0];
  function music(dt) {
    if (!loud || !on) return;
    tuneT += dt;
    const k = LIST[ch],
      beat = k === 'whale' ? 3.1 : 0.19;
    if (tuneT < beat) return;
    tuneT = 0;
    music.n = (music.n || 0) + 1;
    if (k === 'cartoon' && toon.bang > 4) {
      const n = TOON[music.n % 16];
      if (n) note(n, 0, 0.14, 0.035, 'square');
      if (music.n % 2) note(98 * (music.n % 4 > 1 ? 1.5 : 1), 0, 0.1, 0.05);
    }
    if (k === 'whale') note(130 + r() * 170, 0, 2.6, 0.07, 'sine', 90 + r() * 200);
  }
  function sound(b) {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      main = ac.createGain();
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 4200;
      main.connect(lp);
      lp.connect(ac.destination);
    }
    loud = !loud;
    ac.resume();
    main.gain.value = loud ? 1 : 0;
    b.textContent = loud ? 'Sound off' : 'Sound on';
    b.setAttribute('aria-pressed', loud);
    if (loud) bed();
  }

  const thump = () => {
      shake = 1;
      bad = Math.max(bad, 0.5);
      badT = -0.22;
      next = 26 + r() * 20;
      cat.fear = 1;
      clunk(1, 110, 0.16);
      clunk(0.5, 380, 0.05);
    },
    degauss = () => {
      gauss = 1;
      shake = Math.max(shake, 0.35);
      note(52, 0, 0.9, 0.5, 'sawtooth');
      note(104, 0, 0.7, 0.3, 'square');
      cat.fear = Math.max(cat.fear, 0.5);
    },
    pet = () => {
      cat.look = 3;
      cat.tx = 0;
      cat.ty = 0.25;
      cat.sleep = 0;
      cat.wag = 1.7;
      for (let i = 0; i < 14; i++) note(27, i * 0.11, 0.07, 0.22, 'sawtooth');
    };

  function advance(dt) {
    t += dt;
    age += dt;
    sw += dt;
    m.on = Math.max(0, m.on - dt * 0.6);
    shake = Math.max(0, shake - dt * 2.4);
    gauss = Math.max(0, gauss - dt * 0.85);
    flash = Math.max(0, flash - dt * 3.2);
    lamp += (lampTo - lamp) * Math.min(1, dt * 9);
    power = clamp(power + (on ? dt * 1.5 : -dt * 2.6));
    if (still) {
      power = on;
      sw = 9;
    }
    if (!still && !band) {
      if (badT < 0) {
        badT += dt;
        if (badT >= 0) {
          bad = 0;
          badT = 0;
        }
      } else if (bad > 0 && badT > 0) {
        badT -= dt;
        bad = Math.min(0.85, bad + dt * 0.5);
        if (badT <= 0) {
          bad = 0;
          badT = 0;
          next = 26 + r() * 24;
        }
      } else if ((next -= dt) < 0) {
        bad = 0.05;
        badT = 9;
      }
    }
    const k = LIST[ch];
    if (k === 'cartoon') {
      toon.bang += dt;
      toon.cd -= dt * (toon.bang > 4 ? 0.8 : 0);
      if (age > toon.at && toon.bang > 8) {
        toon.bang = 0;
        toon.er = 0.001;
        toon.at = age + 20 + r() * 8;
        [0, 1].forEach((i) => note(784 * (i ? 1.335 : 1), 0.9 + i * 0.28, 0.3, 0.05, 'square'));
        if (!still) {
          flash = 1;
          shake = 0.8;
          bad = 0.8;
          badT = 5;
          cat.fear = 1;
        }
        clunk(1.4, 90, 0.7);
        hiss(0.5);
      }
      if (toon.bang > 3.8 && toon.bang < 3.8 + dt * 1.5) toon.cd = 7;
    }
    if (toon.er > 0 && (toon.er += dt) > 17) toon.er = 0;
    if (k === 'snow') {
      const h = (clamp((m.x - scr[0]) / scr[2]) - 0.5) * 2.6667;
      if (m.on > 0) sneak += clamp(h - sneak, -1, 1) * Math.min(1, dt * 1.6);
      else {
        sneak += dt * 0.17;
        if (sneak > 2.2) sneak = -2.2;
      }
    }
    cat.bt -= dt;
    if (cat.bt < 0) cat.bt = 2.5 + r() * 4;
    cat.blink = cat.bt < 0.16 ? 1 : 0;
    cat.fear = Math.max(0, cat.fear - dt * 0.5);
    cat.look -= dt;
    const cxp = cx + 0.1 * K,
      cyp = cy - 0.39 * K;
    if (cat.look <= 0) {
      if (m.on > 0) {
        cat.tx = clamp((m.x - cxp) / (W * 0.35), -1, 1);
        cat.ty = clamp((cyp - m.y) / (H * 0.5), -1, 0.6);
      } else {
        cat.tx = Math.sin(t * 0.23) * 0.5 - 0.1;
        cat.ty = -0.75 + 0.3 * Math.sin(t * 0.17);
      }
    }
    cat.lx = mix(cat.lx, cat.tx, Math.min(1, dt * 4));
    cat.ly = mix(cat.ly, cat.ty, Math.min(1, dt * 4));
    const nap = (!on || (k === 'whale' && age > 6)) && cat.look <= 0 && cat.fear < 0.1 ? 1 : 0;
    cat.sleep = clamp(cat.sleep + (nap ? dt * 0.5 : -dt * 3));
    cat.wag = mix(
      cat.wag,
      cat.fear > 0.2 ? 2.2 : k === 'cartoon' ? 1.2 : nap ? 0.25 : 0.7,
      Math.min(1, dt * 1.2),
    );
    music(dt);
  }
  function render(force) {
    const k = LIST[ch],
      s = want(k);
    if (!force && !done(s)) return;
    const T = still ? 7.4 + ch : t,
      A = still || band ? 9 : age;
    let u;
    const mx = (m.x - scr[0]) / scr[2],
      my = (m.y - scr[1]) / scr[3],
      inS = mx > 0 && mx < 1 && my > 0 && my < 1,
      now = new Date(),
      sec = now.getSeconds() + (still ? 0 : now.getMilliseconds() / 1000),
      min = now.getMinutes() + sec / 60;
    let X = [0, 0, 0, 0];
    if (k === 'cartoon') {
      const lift = phone ? 0.27 : 0.2;
      X = still
        ? [3, 9, lift, 9]
        : [
            toon.cd >= 0 ? Math.floor(toon.cd) : Math.ceil(toon.cd) - (toon.cd < 0 ? 1 : 0) * 0 - 1,
            toon.bang,
            lift,
            toon.er,
          ];
    }
    if (k === 'text') X = [ch === 4 ? 0 : 1, 0, 0, 0];
    if (k === 'snow') X = [still ? 0.3 : sneak, 0, 0, 0];
    if (k === 'card')
      X = [
        (((now.getHours() % 12) + min / 60) / 12) * 6.28318,
        (min / 60) * 6.28318,
        (sec / 60) * 6.28318,
        0,
      ];
    if (force || t - shown > 0.031 || shown > t) {
      shown = t;
      u = use(s);
      gl.bindFramebuffer(gl.FRAMEBUFFER, src.b);
      gl.viewport(0, 0, VW, VH);
      f(u, {
        uBox: FULL,
        uT: T,
        uAge: A,
        uHit: 0,
        uX: X,
        uM: [(mx - 0.5) * 2.6667, (0.5 - my) * 2, inS && m.on > 0 ? 1 : 0],
      });
      bind(u, { tL });
      draw();
      const pr = 1 - vi,
        pw = smooth(0, 1, power);
      u = use(P.cable);
      gl.bindFramebuffer(gl.FRAMEBUFFER, vid[pr].b);
      f(u, {
        uBox: FULL,
        uT: T,
        uBad: still ? 0 : bad,
        uSw: sw,
        uN: [VW, VH],
        uFrame: frameNo++ % 2,
        uKeep: still ? 0 : 0.5,
        uMono: 0,
        uPow: [
          smooth(0, 0.45, power) * 0.998 + 0.002,
          smooth(0.25, 1, power) * 0.997 + 0.003,
          power <= 0 ? 0 : mix(2.2, 1, pw),
        ],
      });
      bind(u, { tS: src.t[0], tO: vid[vi].t[0] });
      draw();
      vi = pr;
      gl.bindTexture(gl.TEXTURE_2D, vid[vi].t[0]);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    u = use(P.look);
    const [a, b, c, d] = sets.t,
      rain = 1,
      tV = vid[vi].t[0];
    f(u, {
      ...cam(),
      uBox: FULL,
      uT: T,
      uDpr: dpr,
      uOn: 1,
      uLamp: lamp * (0.985 + (still ? 0 : 0.015 * Math.sin(t * 13))),
      uShake: shake * shake,
      uGauss: gauss,
      uStill: still ? 1 : 0,
      uFlash: flash * 0.5,
      uScr: [scr[0] * dpr, scr[1] * dpr, scr[2] * dpr, scr[3] * dpr],
      uRain: rain,
    });
    bind(u, { tA: a, tB: b, tC: c, tD: d, tV });
    draw();
    if (!band) {
      u = use(P.cat);
      const x0 = cx + (0.185 - 0.2) * K,
        x1 = cx + (0.185 + 0.27) * K,
        y0 = cy - (0.288 + 0.19) * K,
        y1 = cy + 0.02 * K,
        bx = (v) => [clamp(v[0] / W), clamp(1 - v[3] / H), clamp(v[2] / W), clamp(1 - v[1] / H)],
        B = bx([x0, y0, x1, y1]);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      f(u, {
        ...cam(),
        uBox: B,
        uArea: [B[0] * W, (1 - B[1]) * H, B[2] * W, (1 - B[3]) * H],
        uT: T,
        uDpr: dpr,
        uOn: 1,
        uLamp: lamp,
        uWag: still ? 0.5 : cat.wag,
        uLookX: cat.lx,
        uLookY: cat.ly,
        uBlink: still ? 0 : cat.blink,
        uFear: cat.fear,
        uSleep: cat.sleep,
        uRain: rain,
      });
      bind(u, { tV });
      draw();
      gl.disable(gl.BLEND);
    }
    if (air) {
      const hide = !still && (sw < 0.5 || (on && power < 0.8));
      air.classList.toggle('dim', hide);
      const j = still ? 0 : bad;
      air.style.transform =
        j > 0.06 || shake > 0.05
          ? `translate(${(Math.sin(t * 41) * 5 * j + Math.sin(t * 71) * shake * 4).toFixed(1)}px,${(Math.cos(t * 57) * shake * 4).toFixed(1)}px) skewX(${(Math.sin(t * 7) * 1.6 * j).toFixed(2)}deg)`
          : '';
    }
  }
  const pad = (n) => String(n).padStart(2, '0'),
    clocks = $('.now');
  let lastS = -1;
  function clock() {
    const d = new Date();
    if (d.getSeconds() === lastS) return;
    lastS = d.getSeconds();
    for (const c of clocks) c.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(lastS)}`;
  }

  const blow = () => {
    if (toon.bang > 4) {
      toon.bang = 8.1;
      toon.at = age + 0.4;
    }
  };
  function hands() {
    const hit = (x, y) => {
      const X = (x - cx) / K,
        Yy = -(y - cy) / K;
      if (X > 0.06 && X < 0.36 && Yy > 0.28 && Yy < 0.46) return 'cat';
      if (Math.abs(X) < 0.32 && Math.abs(Yy) < 0.24) return 'glass';
      if (X > 0.44 && X < 0.8 && Yy > -0.32 && Yy < 0.2) return 'lamp';
      if (Math.abs(X) < 0.385 && Yy < 0.285 && Yy > -0.37) return 'set';
      return '';
    };
    addEventListener(
      'pointermove',
      (e) => {
        m.x = e.clientX;
        m.y = e.clientY + (band ? scrollY : 0);
        m.on = 1;
        const h = e.target === canvas ? hit(m.x, m.y) : '';
        canvas.style.cursor = h && h !== 'glass' ? 'pointer' : '';
        if (still) redraw();
      },
      { passive: true },
    );
    canvas.addEventListener('pointerdown', (e) => {
      m.x = e.clientX;
      m.y = e.clientY;
      m.on = 1.6;
    });
    canvas.addEventListener('click', (e) => {
      const h = hit(e.clientX, e.clientY);
      if (h === 'cat') pet();
      if (h === 'lamp') lampTo = lampTo ? 0 : 1;
      if (h === 'set') thump();
      if (h === 'glass' && LIST[ch] === 'cartoon') blow();
      if (still) redraw();
    });
    for (const b of $('[data-do]'))
      b.addEventListener('click', () => {
        const d = b.dataset.do;
        if (d === 'sound') sound(b);
        if (d === 'thump') thump();
        if (d === 'degauss') degauss();
        if (d === 'bang') {
          if (LIST[ch] !== 'cartoon') go(LIST.indexOf('cartoon'));
          where();
          blow();
        }
        if (d === 'lamp') {
          lampTo = lampTo ? 0 : 1;
          b.setAttribute('aria-pressed', !!lampTo);
          if (still) lamp = lampTo;
          clunk(0.4, 1500, 0.03);
        }
        if (d === 'next' || d === 'back') go(clamp(ch + (d === 'next' ? 1 : -1), 0, N - 1), true);
        if (still) redraw();
      });
    nav.forEach((a, i) =>
      a.addEventListener('click', (e) => {
        e.preventDefault();
        go(i, false);
        history.replaceState(null, '', a.hash);
      }),
    );
    document.querySelector('.skip')?.addEventListener('click', (e) => {
      e.preventDefault();
      go(1);
      secs[1].focus({ preventScroll: true });
    });
    addEventListener('focusin', (e) => {
      const s = e.target.closest?.('.air');
      if (!s) return;
      const n = secs.indexOf(s);
      if (n >= 0 && n !== ch) go(n);
    });
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea/i.test(e.target.tagName)) return;
      if (/^[1-9]$/.test(e.key)) go(+e.key - 1);
      if (e.key === 't') thump();
    });
  }

  let last = 0,
    slow = 0,
    per = 1,
    rq = 0;
  const redraw = () => {
    cancelAnimationFrame(rq);
    rq = requestAnimationFrame(() => {
      where();
      advance(0);
      render(true);
    });
  };
  function frame(now) {
    const raw = Math.max(0, now - last) / 1000;
    last = now;
    requestAnimationFrame(frame);
    if (document.hidden || (band && scrollY > H + 40)) return;
    const dt = Math.min(0.05, raw);
    if (job) {
      if (raw < 0.022) per = Math.min(24, per + 1);
      else if (raw > 0.05) per = Math.max(1, per >> 1);
      for (let i = 0; i < per && job; i++) if (job.next().done) job = null;
    }
    where();
    clock();
    advance(dt);
    render();
    if (!job && raw < 1.5) {
      if (raw > 1 / 34) slow += Math.min(raw, 0.5);
      else slow = Math.max(0, slow - raw * 0.5);
      if (slow > 1.6 && scale > 0.5) {
        slow = -2;
        scale = Math.max(0.5, scale * 0.8);
        fit();
      }
    }
  }
  const ready = () => {
    const all = [P.bake, P.look, P.cable, P.cat, shows[LIST[0]]].filter(Boolean);
    if (!pinned && !all.every(done)) return setTimeout(ready, 30);
    try {
      all.forEach(use);
      fit();
    } catch (e) {
      root.classList.remove('js');
      console.info('The television would not start, so the page is showing its words without it.', e.message);
      return;
    }
    if (!W) {
      addEventListener('resize', ready, { once: true });
      return;
    }
    if (!band) hands();
    where();
    if (band) tune(0, true);
    addEventListener('resize', () => {
      const w = canvas.clientWidth;
      if (w !== W || Math.abs(canvas.clientHeight - H) > 130) {
        const n = ch;
        fit();
        if (still || pinned) finish();
        if (!band) go(n);
        render(true);
      }
    });
    canvas.addEventListener('webglcontextlost', () => root.classList.remove('lit', 'js'));
    if (pinned || still) {
      canvas.style.transition = 'none';
      finish();
      power = 1;
    } else power = 0.3;
    clock();
    render(true);
    root.classList.add('lit');
    window.world = {
      run: (n) => {
        for (let i = 0; i < n; i++) {
          where();
          advance(0.05);
          if (i > n - 4) render(true);
        }
        clock();
      },
      go,
      thump,
      degauss,
      pet,
      bad: (v) => {
        bad = v;
        badT = 9;
      },
      get state() {
        return { ch, scale, job: !!job, on, power, bad, toon };
      },
    };
    window.photograph = (u, w = 20) => {
      const n = Math.floor(u);
      scrollTo({ top: u >= N ? 1e6 : u * high(), behavior: 'instant' });
      world.run(Math.max(6, w));
      return [n, 0];
    };
    if (pinned) {
      if (!band) photograph(+q.get('u'), +(q.get('warm') || 20));
      document.title += ' ready';
      return;
    }
    if (still) {
      addEventListener('scroll', redraw, { passive: true });
      addEventListener('focusin', redraw);
      return;
    }
    last = performance.now();
    requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', () => (last = performance.now()));
    setTimeout(() => LIST.forEach(want), 900);
  };
  ready();
}
