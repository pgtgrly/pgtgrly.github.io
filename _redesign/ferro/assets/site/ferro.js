/* Ferrofluid. Letter-shaped magnets sit under an orange tray; a black magnetic liquid climbs into spikes over them.
   Each spike is a particle: pulled to its magnet, pushed off by its neighbours (which is what packs real spikes into hexagons),
   and raised by the field it sits in. The particles are splatted into a height field, and that surface is ray marched and lit by softboxes. */

// A tab opened in the background can start with no size. Wait until there's something to measure.
if (!innerWidth || !innerHeight) await new Promise(go => { const look = () => { if (innerWidth && innerHeight) { removeEventListener('resize', look); go(); } }; addEventListener('resize', look); });

const Q = new URLSearchParams(location.search), STILL = Q.has('still');
const calm = STILL || matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ---- The alphabet: centre lines of round-ended strokes. Capitals run from 0 to 100, small letters from 44. [advance, path] ---- */
const o = 'M56 72A28 28 0 1 1 0 72A28 28 0 1 1 56 72', G = {
  a: [56, o + 'M56 44V100'], b: [56, o + 'M0 0V100'], c: [49, 'M49.4 54A28 28 0 1 0 49.4 90'], d: [56, o + 'M56 0V100'], e: [56, 'M2 72H56A28 28 0 1 0 49 91'],
  f: [32, 'M36 1A20 20 0 0 0 14 21V100M0 46H32'], g: [56, o + 'M56 44V107A27 27 0 0 1 6 122'], h: [52, 'M0 0V100M0 71A26 26 0 0 1 52 71V100'], i: [0, 'M0 45V100M0 14V15'], j: [10, 'M10 45V112A18 18 0 0 1 -8 128M10 14V15'],
  k: [48, 'M0 0V100M45 44L3 78M20 66L48 100'], l: [0, 'M0 0V100'], m: [84, 'M0 44V100M0 66A21 21 0 0 1 42 66V100M42 66A21 21 0 0 1 84 66V100'], n: [52, 'M0 44V100M0 71A26 26 0 0 1 52 71V100'], o: [56, o], p: [56, o + 'M0 44V132'], q: [56, o + 'M56 44V132'],
  r: [30, 'M0 44V100M0 74A29 29 0 0 1 33 46'], s: [43, 'M41 53C34 40 3 40 3 57C3 75 43 69 43 87C43 104 7 104 0 90'], t: [34, 'M14 16V80A19 19 0 0 0 37 98M0 44H34'], u: [52, 'M0 44V73A26 26 0 0 0 52 73V44M52 44V100'], v: [52, 'M0 44L26 100L52 44'], w: [80, 'M0 44L20 100L40 50L60 100L80 44'],
  x: [48, 'M0 44L48 100M48 44L0 100'], y: [54, 'M0 44L27 99M54 44L19 130'], z: [47, 'M0 44H46L0 100H48'],
  A: [76, 'M0 100L38 0L76 100M14 66H62'], B: [60, 'M0 0V100H34A26 26 0 0 0 34 48H0M0 0H30A24 24 0 0 1 30 48'], C: [86, 'M86 20A48 48 0 1 0 86 80'], D: [78, 'M0 0V100H28A50 50 0 0 0 28 0Z'], E: [58, 'M56 0H0V100H58M0 50H48'], F: [54, 'M56 0H0V100M0 50H48'], G: [97, 'M85 17A49 49 0 1 0 97 54H60'],
  H: [72, 'M0 0V100M72 0V100M0 50H72'], I: [0, 'M0 0V100'], J: [44, 'M44 0V74A24 24 0 0 1 0 82'], K: [66, 'M0 0V100M64 0L4 60M26 40L68 100'], L: [52, 'M0 0V100H54'], M: [88, 'M0 100V0L44 62L88 0V100'], N: [72, 'M0 100V0L72 100V0'], O: [100, 'M100 50A50 50 0 1 1 0 50A50 50 0 1 1 100 50'],
  P: [58, 'M0 100V0H30A28 28 0 0 1 30 56H0'], Q: [100, 'M100 50A50 50 0 1 1 0 50A50 50 0 1 1 100 50M62 66L98 104'], R: [62, 'M0 100V0H32A27 27 0 0 1 32 54H0M30 54L62 100'], S: [58, 'M56 16C46 -6 2 -4 2 26C2 56 58 42 58 74C58 106 10 106 0 82'], T: [70, 'M0 0H70M35 0V100'], U: [70, 'M0 0V65A35 35 0 0 0 70 65V0'], V: [74, 'M0 0L37 100L74 0'],
  W: [112, 'M0 0L28 100L56 14L84 100L112 0'], X: [70, 'M0 0L70 100M70 0L0 100'], Y: [70, 'M0 0L35 50L70 0M35 50V100'], Z: [66, 'M0 0H66L0 100H68'],
  0: [64, 'M64 32V68A32 32 0 0 1 0 68V32A32 32 0 0 1 64 32'], 1: [20, 'M0 14L20 0V100'], 2: [58, 'M2 26A28 28 0 1 1 52 44L0 100H60'], 3: [56, 'M2 14A26 26 0 1 1 26 47A27 27 0 1 1 0 88'], 4: [64, 'M46 100V0L0 70H64'], 5: [56, 'M52 0H8L4 46A29 29 0 1 1 0 86'], 6: [58, 'M46 0L6 52A29 29 0 1 0 10 47'], 7: [58, 'M0 0H58L16 100'],
  8: [56, 'M28 47A23.500 23.500 0 1 1 28.100 47A27 27 0 1 1 27.900 47'], 9: [58, 'M12 100L52 48A29 29 0 1 0 48 53'], '.': [0, 'M0 99V100'], ',': [2, 'M2 98L-3 112'], ':': [0, 'M0 58V59M0 99V100'], '!': [0, 'M0 0V68M0 99V100'], '?': [48, 'M0 20A25 25 0 1 1 26 48V66M26 99V100'], '-': [26, 'M0 66H26'], '’': [2, 'M3 0L-1 14'], "'": [0, 'M0 0V14'], '&': [70, 'M68 100L14 34A19 19 0 1 1 42 30L10 60A24 24 0 1 0 58 84L68 62'], '(': [18, 'M18 -6A80 80 0 0 0 18 112'], ')': [18, 'M0 -6A80 80 0 0 1 0 112'], '/': [40, 'M40 0L0 104'], '+': [44, 'M22 44V88M0 66H44'],
};
const GAP = 40, SPACE = 44;
const canSet = t => [...t].every(c => c === ' ' || G[c]);
function setLine(text) { let x = 0; const out = []; for (const c of text) { if (c === ' ') { x += SPACE; continue; } const [w, d] = G[c]; out.push([x, d]); x += w + (/[AVWTYvwy]/.test(c) ? GAP - 6 : GAP); } return { glyphs: out, width: x - GAP }; }
const NS = 'http://www.w3.org/2000/svg';
/* flat lettering, for headings that aren't standing over a magnet */
function letter(el, weight = 19, maxEm = 99) {
  const text = el.textContent.trim().replace(/\s+/g, ' ').replace(/[–—]/g, '-').replace(/[“”"]/g, "'"); if (!canSet(text)) return false;
  const size = parseFloat(getComputedStyle(el).fontSize), scale = size * .72 / 100, room = Math.min(el.clientWidth, size * maxEm) / scale, lines = []; let line = '';
  for (const w of text.split(' ')) { const next = line ? line + ' ' + w : w; if (line && setLine(next).width + weight > room) { lines.push(line); line = w; } else line = next; } lines.push(line);
  const lead = 158, svg = document.createElementNS(NS, 'svg'), W = Math.max(...lines.map(l => setLine(l).width)) + weight, H = lead * (lines.length - 1) + 100 + weight + (/[gjpqy,]/.test(lines.at(-1)) ? 34 : 4);
  svg.setAttribute('viewBox', `${-weight / 2} ${-weight / 2} ${W} ${H}`); svg.setAttribute('width', W * scale); svg.setAttribute('height', H * scale); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = lines.map((l, i) => setLine(l).glyphs.map(([x, d]) => `<path transform="translate(${x} ${i * lead})" d="${d}"/>`).join('')).join(''); svg.style.cssText = `fill:none;stroke:currentColor;stroke-width:${weight};stroke-linecap:round;stroke-linejoin:round;display:block;max-width:100%;height:auto;overflow:visible`;
  const real = document.createElement('span'); real.className = 'vh'; real.textContent = el.textContent; el.replaceChildren(real, svg); return true;
}

/* ---- The other magnets, in a 100 by 100 box. [path, stroke width or 0 for a solid, 1 to cut away instead]. big: how much larger its spikes are ---- */
const SHAPES = {
  magnet: { big: 1.45, ops: [['M16 6V52A34 34 0 0 0 84 52V6', 25]] },
  sand: { big: 1.25, ops: [['M50 2C60 20 69 30 69 43A19 19 0 0 1 31 43C31 30 40 20 50 2Z', 0], ['M14 34V36', 8], ['M84 46V49', 10], ['M22 56V57', 5], ['M2 98C22 98 32 74 50 74S78 98 98 98Z', 0]] },
  orbit: { big: 1.05, ops: [['M7 66A46 24 -20 0 1 93 34', 6], ['M50 26A24 24 0 1 1 49.900 26Z', 0, 1], ['M50 32A18 18 0 1 1 49.900 32Z', 0], ['M7 66A46 24 -20 0 0 93 34', 6], ['M84 78V79', 12], ['M18 24V24.500', 7]] },
  edge: { big: 1, ops: [] },
  words: { big: 1.4, ops: [['M3 92L25 18L47 92M10 68H40', 12], ['M96 70A18 18 0 1 1 60 70A18 18 0 1 1 96 70M96 52V92', 12]] },
  mic: { big: 1.2, ops: [['M50 14V44', 31], ['M22 42A28 28 0 0 0 78 42M50 70V92M32 92H68', 8]] },
  pen: { big: 1.2, ops: [['M50 99L22 48L36 6H64L78 48Z', 0], ['M50 54V55', 13, 1], ['M50 60V99', 4, 1]] },
  disc: { big: 2.1, ops: [['M50 4A46 46 0 1 1 49.900 4Z', 0]] },
};

/* ---- Magnets: where each spike wants to stand ---- */
let S = 19; /* spike spacing, px */
const scratch = document.createElement('canvas'), pen = scratch.getContext('2d', { willReadFrequently: true });
function magnet(el, S) {
  const r = el.getBoundingClientRect(), W = Math.ceil(r.width), H = Math.ceil(r.height), pad = 40; if (W < 8 || H < 8) return null;
  scratch.width = W + pad * 2; scratch.height = H + pad * 2; pen.lineCap = pen.lineJoin = 'round'; const inset = S * .72;
  const kind = el.dataset.magnet;
  if (kind === 'text') {
    const text = el.textContent.trim(), L = setLine(text), wt = +el.dataset.weight || 20, desc = /[gjpqy]/.test(text) ? 34 : 0, k = Math.min(W / (L.width + wt), H / (100 + wt + desc));
    pen.setTransform(k, 0, 0, k, pad + wt / 2 * k + (el.dataset.right !== undefined ? W - (L.width + wt) * k : 0), pad + wt / 2 * k); pen.lineWidth = Math.max(wt - inset / k, 2 / k);
    for (const [x, d] of L.glyphs) { pen.save(); pen.translate(x, 0); pen.stroke(new Path2D(d)); pen.restore(); }
  } else if (kind === 'edge') { const n = Math.floor((W - S) / S); return Array.from({ length: n + 1 }, (_, i) => ({ x: S / 2 + i * (W - S) / n, y: H - S * 1.05, lx: 0, ly: -.2, n: 6, key: i })); }
  else {
    const k = Math.min(W, H) / 100; pen.setTransform(k, 0, 0, k, pad + (W - 100 * k) / 2, pad + (H - 100 * k) / 2);
    for (const [d, w, cut] of SHAPES[kind].ops) {
      const p = new Path2D(d), out = cut ? 'destination-out' : 'source-over', inn = cut ? 'source-over' : 'destination-out'; pen.globalCompositeOperation = out;
      if (w) { pen.lineWidth = cut ? w + inset / k * .9 : Math.max(w - inset / k, 1.5 / k); pen.stroke(p); if (cut) pen.globalCompositeOperation = 'source-over'; }
      else { pen.fill(p); if (!cut) { pen.globalCompositeOperation = inn; pen.lineWidth = inset / k; pen.stroke(p); } } pen.globalCompositeOperation = 'source-over';
    }
  }
  const w = scratch.width, h = scratch.height, px = pen.getImageData(0, 0, w, h).data, inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[((y | 0) * w + (x | 0)) * 4 + 3] > 90;
  const pts = [], row = S * .866; for (let y = row / 2, n = 0; y < h; y += row, n++) for (let x = (n % 2) * S / 2; x < w; x += S) for (let t = 0; t < 7; t++) { const a = t * 1.05, qx = x + (t ? Math.cos(a) * S * .42 : 0), qy = y + (t ? Math.sin(a) * S * .42 : 0); if (inside(qx, qy)) { pts.push({ x: qx, y: qy, lx: 0, ly: 0, n: 0 }); break; } }
  /* let the points push apart inside the magnet until they pack */
  for (let it = 0; it < 26; it++) { near(pts, S * 1.12, (p, q, dx, dy, d) => { const f = (S * 1.12 - d) / d * .22; p.fx = (p.fx || 0) - dx * f; p.fy = (p.fy || 0) - dy * f; q.fx = (q.fx || 0) + dx * f; q.fy = (q.fy || 0) + dy * f; }); for (const p of pts) { const nx = p.x + (p.fx || 0), ny = p.y + (p.fy || 0); if (inside(nx, ny)) { p.x = nx; p.y = ny; } else if (inside(nx, p.y)) p.x = nx; else if (inside(p.x, ny)) p.y = ny; p.fx = p.fy = 0; } }
  let keep = pts; { const drop = new Set(); near(pts, S * .6, (p, q) => { if (!drop.has(p)) drop.add(q); }); keep = pts.filter(p => !drop.has(p)); }
  near(keep, S * 1.7, (p, q, dx, dy, d) => { p.lx -= dx / d; p.ly -= dy / d; q.lx += dx / d; q.ly += dy / d; p.n++; q.n++; });
  for (const p of keep) { const m = Math.hypot(p.lx, p.ly) || 1; const k = Math.min(m, 3) / 3 / m; p.lx *= k; p.ly *= k; p.x -= pad; p.y -= pad; p.key = p.y + rnd() * 26; }
  return keep;
}
function near(pts, R, fn) {
  const cell = new Map(), k = (x, y) => (x + 4096) * 16384 + y + 4096; for (const p of pts) { p.cx = Math.floor(p.x / R); p.cy = Math.floor(p.y / R); const id = k(p.cx, p.cy), a = cell.get(id); if (a) a.push(p); else cell.set(id, [p]); }
  for (const [, a] of cell) { const { cx, cy } = a[0]; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) pair(a[i], a[j]); for (const [ox, oy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) { const b = cell.get(k(cx + ox, cy + oy)); if (b) for (const p of a) for (const q of b) pair(p, q); } }
  function pair(p, q) { const dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy; if (d2 < R * R && d2 > 1e-6) fn(p, q, dx, dy, Math.sqrt(d2)); }
}

/* ---- Drawing ---- */
const VS = `#version 300 es
in vec2 q; void main(){ gl_Position = vec4(q*2.-1.,0,1); }`;
const SPLAT_V = `#version 300 es
in vec2 q; in vec4 a; in vec3 b; uniform vec2 view; out vec2 p; out vec3 k; flat out vec2 lean;
void main(){ float R = b.x*2.6; p = (q*2.-1.)*2.6; lean = b.yz; k = vec3(a.z, a.w, 0.); vec2 s = a.xy + (q*2.-1.)*R; gl_Position = vec4(s.x/view.x*2.-1., 1.-s.y/view.y*2., 0, 1); }`;
/* r: sum of exponentials, for a soft maximum over spikes. g: liquid under them. */
const SPLAT_F = `#version 300 es
precision highp float; in vec2 p; in vec3 k; flat in vec2 lean; out vec4 c;
void main(){ float d2 = dot(p,p); if(d2 > 6.7) discard; vec2 t = p - lean*.42*k.x; float d = sqrt(dot(t,t) + .006) - .077;
  float edge = 1. - smoothstep(1.3, 2.5, sqrt(d2)); float spike = k.x * exp(-d*2.45) * edge;
  c = vec4(exp(6.*spike) - 1., k.y * exp(-d2*1.3), 0., 1.); }`;
const SHOW_F = `#version 300 es
precision highp float; out vec4 c; uniform sampler2D f; uniform vec2 res, view; uniform float s, tall, shade; uniform vec2 light; uniform vec3 ground;
float H(vec2 p){ vec2 u = vec2(p.x, view.y - p.y)/view; vec2 t = textureLod(f, u, 0.).rg; float body = smoothstep(.56, 1.06, t.g); float b = sqrt(body)*.34 + .10*min(t.g, 2.2)*body; return s*(b + tall*log(1. + t.r)/6.*body); }
float soft(vec2 p, float l){ vec2 u = vec2(p.x, view.y - p.y)/view; return smoothstep(.12, 1.25, textureLod(f, u, l).g); }
float box(vec2 p, vec2 at, vec2 half_, float e){ vec2 d = abs(p - at) - half_; return smoothstep(e, -e, max(d.x, d.y)); }
vec3 env(vec3 r){ /* a dark studio: a tall softbox beside the camera on the left, a thin strip on the right, one overhead, and the orange tray underneath */
  float az = atan(r.y, r.x) + light.x*.35, el = r.z + light.y*.12; vec2 q = vec2(az, el);
  float key = box(q, vec2(2.35, .30), vec2(.40, .52), .07)*1.95*(.62 + .38*smoothstep(-.2, .8, el)); float strip = box(q, vec2(.38, .22), vec2(.12, .50), .05)*1.4; float back = box(q, vec2(-1.55, .46), vec2(.80, .17), .06)*1.25*smoothstep(-2.6, -1., az); float top = smoothstep(.975, .99, el)*1.2;
  vec3 room = vec3(.012, .011, .016) + vec3(.05, .055, .08)*smoothstep(.2, 1., el)*.5; vec3 tray = ground*(.24*smoothstep(-.30, -.72, el)); return room + tray + vec3(1., .985, .96)*(key + strip + back + top); }
void main(){ vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y)*view/res; vec2 tilt = vec2((p.x/view.x - .5)*-.42, .74);
  vec2 u = gl_FragCoord.xy/res; float zmax = s*(tall*1.35 + .6); vec3 col = ground; float any = textureLod(f, u, 6.).g + textureLod(f, u, 5.).g + textureLod(f, u + vec2(0, -zmax*.5/view.y), 5.).g;
  if(any > .004){
    float hit = -1., z = zmax, dz = zmax/38.; float prev = z;
    for(int i = 0; i < 39; i++){ if(H(p + tilt*z) >= z && z > 0.){ hit = z; break; } prev = z; z -= dz; if(z < 0.) break; }
    float g0 = H(p); if(hit < 0. && g0 > .05){ hit = max(z, 0.); prev = dz; }
    if(hit >= 0.){ float lo = hit, hi = prev; for(int i = 0; i < 6; i++){ float m = .5*(lo + hi); if(H(p + tilt*m) >= m) lo = m; else hi = m; } vec2 h = p + tilt*lo;
      float e = max(.75, view.x/res.x); vec2 dH = vec2(H(h + vec2(e,0)) - H(h - vec2(e,0)), H(h + vec2(0,e)) - H(h - vec2(0,e)))/(2.*e);
      vec3 n = normalize(vec3(-dH*.92, 1.)); vec3 v = normalize(vec3(-tilt.x, .60, .80)); float nv = max(dot(n, v), 0.); vec3 r = reflect(-v, n); float fr = .42 + .58*pow(1. - nv, 3.);
      float valley = smoothstep(0., s*.9, lo); vec3 e1 = env(r); col = e1*fr*mix(.35, 1., valley);
      col = col/(1. + max(col - .82, 0.)*.7);
      float rim = smoothstep(.57, .70, textureLod(f, vec2(h.x, view.y - h.y)/view, 0.).g); col = mix(ground*.30, col, rim);
    } else {
      /* tray: long soft shadow from the spikes, dark contact line, a little bounce */
      vec2 ld = normalize(vec2(.62, .78)); float sh = 0.; float zz = 0.; for(int i = 1; i <= 14; i++){ float q = float(i)*s*.21; zz = q*.78; sh = max(sh, clamp((H(p - ld*q) - zz)/(s*.30), 0., 1.)*(1. - float(i)/20.)); }
      float ao = max(soft(p - ld*s*.4, 3.)*.55, soft(p - ld*s*1.6, 5.)*.42); col = ground*(1. - shade*max(sh*.62, ao*.62)); col = mix(col, col*vec3(1., .86, .74), max(sh, ao)*.5);
    } }
  c = vec4(col, 1.); }`;

class Tray {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: STILL }); if (!gl) return;
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) { this.gl = null; return; }
    this.canvas = canvas; const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u, a: n => gl.getAttribLocation(p, n) }; };
    this.splat = prog(SPLAT_V, SPLAT_F); this.show = prog(VS, SHOW_F); this.tex = gl.createTexture(); this.fbo = gl.createFramebuffer(); this.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); this.inst = gl.createBuffer();
    this.va = gl.createVertexArray(); gl.bindVertexArray(this.va); const at = (l, n, st, off, div) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, st, off); gl.vertexAttribDivisor(l, div); }; at(this.splat.a('q'), 2, 0, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, this.inst); at(this.splat.a('a'), 4, 28, 0, 1); at(this.splat.a('b'), 3, 28, 16, 1);
    this.vb = gl.createVertexArray(); gl.bindVertexArray(this.vb); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); at(this.show.a('q'), 2, 0, 0, 0);
  }
  size(w, h, q) { const gl = this.gl; this.vw = w; this.vh = h; const W = Math.round(w * q), H = Math.round(h * q); if (this.W === W && this.H === H) return; this.W = W; this.H = H; this.canvas.width = W; this.canvas.height = H; gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.HALF_FLOAT, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tex, 0); }
  draw(data, n, o) {
    const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, this.W, this.H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(this.splat.p); gl.uniform2f(this.splat.u.view, this.vw, this.vh); gl.bindVertexArray(this.va); gl.bindBuffer(gl.ARRAY_BUFFER, this.inst); gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, n * 7), gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.disable(gl.BLEND);
    gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.generateMipmap(gl.TEXTURE_2D); gl.bindFramebuffer(gl.FRAMEBUFFER, null); const u = this.show.u; gl.useProgram(this.show.p); gl.uniform1i(u.f, 0); gl.uniform2f(u.res, this.W, this.H); gl.uniform2f(u.view, this.vw, this.vh); gl.uniform1f(u.s, S); gl.uniform1f(u.tall, 2.15); gl.uniform1f(u.shade, .9); gl.uniform2f(u.light, o.lx, o.ly); gl.uniform3f(u.ground, 1, .478, .102); gl.bindVertexArray(this.vb); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

/* ---- The liquid ---- */
function start() {
  const root = document.documentElement, mast = document.querySelector('.inner .mast');
  if (mast) { /* inner pages: the masthead is the tray. Short titles stand up in spikes, long ones lie flat, and a row of spikes fringes the edge */
    const h = mast.querySelector('[data-title]'), t = h.textContent.trim(); if (t.length < 7 && canSet(t)) { h.innerHTML = `<span class="m" data-magnet="text" data-group="top">${t}</span>`; }
    mast.insertAdjacentHTML('afterbegin', '<canvas class="tray" data-tray aria-hidden="true"></canvas>'); mast.insertAdjacentHTML('beforeend', '<div class="m bead" data-magnet="edge" data-group="top" aria-hidden="true"></div>');
  }
  const canvas = document.querySelector('canvas[data-tray]'), mags = [...document.querySelectorAll('[data-magnet]')], top = () => mast ? 0 : scrollY;
  for (const h of document.querySelectorAll('[data-flat]')) letter(h);
  for (const h of document.querySelectorAll('[data-title]')) if (!h.querySelector('[data-magnet]')) letter(h);
  let tray = null; try { tray = canvas && mags.length ? new Tray(canvas) : null; } catch (e) { console.error(e); }
  if (!tray?.gl) { root.classList.remove('wet'); root.classList.add('flat'); for (const m of mags) if (m.dataset.magnet === 'text') { m.style.height = 'auto'; letter(m, +m.dataset.weight || 23); } else m.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${SHAPES[m.dataset.magnet].ops.map(([d, w, cut]) => { const c = cut ? '#ff7a1a' : '#0b0a0c'; return w ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>` : `<path d="${d}" fill="${c}"/>`; }).join('')}</svg>`; return; }
  root.classList.add('wet');
  let A = 0, T = 0, vw = 0, vh = 0, scenes = [], N = 0, P = [], buf = new Float32Array(0), quality = Math.min(devicePixelRatio || 1, 1.5), awake = 0, last = 0, sy = top(), slow = 0, frames = 0;
  const mouse = { x: -9999, y: -9999, on: 0, down: 0, want: 0, lx: 0, ly: 0 };

  function layout() {
    vw = mast ? mast.clientWidth : innerWidth; vh = mast ? mast.clientHeight : innerHeight; canvas.style.width = vw + 'px'; canvas.style.height = vh + 'px'; const base = clamp(vw * .0148, 6.9, 24); tray.size(vw, vh, quality); seed = 11;
    /* magnets sharing a group (the two halves of the name) hold one charge of liquid between them */
    const by = new Map(); mags.forEach((m, i) => { const sz = base * (SHAPES[m.dataset.magnet]?.big || 1) * (m.dataset.magnet !== 'text' && vw < 700 ? 1.35 : 1), pts = magnet(m, sz); if (!pts) return; const r = m.getBoundingClientRect(), k = m.dataset.group || 'm' + i, x = r.left, y = r.top + scrollY; const g = by.get(k) || { pts: [], top: 1e9, bottom: -1e9 }; for (const p of pts) g.pts.push({ x: p.x + x, y: p.y + y, lx: p.lx, ly: p.ly, key: p.key + y, n: p.n }); g.top = Math.min(g.top, r.top + scrollY); g.bottom = Math.max(g.bottom, r.bottom + scrollY); g.calm = +(m.dataset.calm || 0); g.S = sz; by.set(k, g); });
    scenes = [...by.values()].sort((a, b) => a.top - b.top); for (const s of scenes) { s.pts.sort((a, b) => b.key - a.key); s.mid = (s.top + s.bottom) / 2; }
    N = Math.min(2600, Math.max(...scenes.map(s => s.pts.length))); const old = P; P = Array.from({ length: N }, (_, i) => old[i] || { x: 0, y: 0, vx: 0, vy: 0, h: 0, vh: 0, r: 0, lx: 0, ly: 0, fx: 0, fy: 0, id: i, born: 0 }); buf = new Float32Array(N * 7);
    where(); if (!old.length) for (const p of P) { const t = goal(p); p.x = t.x + (rnd() - .5) * 30; p.y = t.y + (rnd() - .5) * 30; p.r = calm ? 1 : 0; }
    dry(); awake = 90;
  }
  /* copy is dry ground: liquid on the move goes round it */
  let walls = [], near_ = [];
  const dry = () => { walls = [...document.querySelectorAll('.hello, .say, .links, .mast .meta')].map(e => { const r = e.getBoundingClientRect(); return [r.left - S, r.top + top() - S, r.right + S, r.bottom + top() + S]; }); };
  /* how far the liquid has let go of one magnet and gone to the next */

  function where() { const v = top() + vh * .5; A = 0; while (A < scenes.length - 2 && v > scenes[A + 1].mid) A++; const a = scenes[A], b = scenes[A + 1]; T = b ? clamp(((v - a.mid) / (b.mid - a.mid) - .38) / .34) : 0; S = b ? a.S + (b.S - a.S) * T : a.S; }
  const out = { x: 0, y: 0, lx: 0, ly: 0, one: true, n: 6, calm: 0 };
  function goal(p) { const s = b => { const n = b.pts.length, j = Math.min(n - 1, Math.floor(p.id * n / N)), q = b.pts[j]; out.x = q.x; out.y = q.y - top(); out.lx = q.lx; out.ly = q.ly; out.n = q.n; out.one = p.id === 0 || Math.floor((p.id - 1) * n / N) !== j; out.calm = b.calm; return out; }; return s(T > 0 && (p.id + .5) / N < T ? scenes[A + 1] : scenes[A]); }

  function step(dt) {
    const R = clamp(vw * .13, 80, 190) * (1 + mouse.down * .45), pull = mouse.on * (1 + mouse.down * 1.1); let move = 0; const Y = top(); near_ = walls.filter(w => w[3] > Y - 80 && w[1] < Y + vh + 80);
    if (!calm || pull > .01) near(P, S, (p, q, dx, dy, d) => { const f = (S - d) / d * 900; p.fx -= dx * f; p.fy -= dy * f; q.fx += dx * f; q.fy += dy * f; });
    for (const p of P) {
      const g = goal(p); let dx = g.x - p.x, dy = g.y - p.y, d = Math.hypot(dx, dy); const hold = Math.max(0, 1 - d / (S * 1.5)), k = d > 240 ? 240 / d : 1;
      let ax = dx * k * 62 + p.fx, ay = dy * k * 62 + p.fy, field = hold * (1 - g.calm * .9), lx = g.lx, ly = g.ly;
      /* liquid in transit wanders a little, like a stream finding its way */
      if (d > 60) { const w = Math.sin(p.y * .013 + p.id * .9) * 900; ax += w; field = 0; for (const b of near_) { const x = p.x, y = p.y + Y; if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) { const side = g.x < b[0] ? -1 : g.x > b[2] ? 1 : x < (b[0] + b[2]) / 2 ? -1 : 1; ax = side * 17000; ay *= .35; } } }
      const mx = mouse.x - p.x, my = mouse.y - p.y, m = Math.hypot(mx, my) || 1; if (pull > .01 && m < R * 2.2) { const f = Math.exp(-(m * m) / (R * R * .55)) * pull; ax += mx / m * f * Math.min(m, 60) * 105; ay += my / m * f * Math.min(m, 60) * 105; field = Math.max(field * (1 + f * .28), f * 1.15); lx += -mx / R * f * .7; ly += -my / R * f * .7; }
      p.vx = (p.vx + ax * dt) * Math.exp(-9.5 * dt); p.vy = (p.vy + ay * dt) * Math.exp(-9.5 * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.fx = p.fy = 0;
      const edge = g.n < 5 ? 1.04 : .97, tone = .93 + .11 * Math.sin(p.id * 12.99), want = field * edge * tone; p.vh = (p.vh + (want - p.h) * 210 * dt) * Math.exp(-12 * dt); p.h = clamp(p.h + p.vh * dt, 0, 1.45);
      const size = g.one ? 1 : 0; p.r += (size - p.r) * (1 - Math.exp(-(size ? 7 : 3) * dt)); p.lx += (lx - p.lx) * .16; p.ly += (ly - p.ly) * .16;
      move = Math.max(move, Math.abs(p.vx) + Math.abs(p.vy), Math.abs(p.vh) * 60);
    }
    return move;
  }
  function settle() { where(); for (const p of P) { const g = goal(p); p.x = g.x; p.y = g.y; p.vx = p.vy = p.vh = 0; p.h = (1 - g.calm * .9) * (g.n < 5 ? 1.04 : .97) * (.93 + .11 * Math.sin(p.id * 12.99)); p.r = g.one ? 1 : 0; p.lx = g.lx; p.ly = g.ly; } }
  function paint() {
    let n = 0; const pad = S * 6; for (const p of P) { if (p.r < .04 || p.y < -pad || p.y > vh + pad || p.x < -pad || p.x > vw + pad) continue; const v = Math.min(1, (Math.abs(p.vx) + Math.abs(p.vy)) / 900), i = n++ * 7; buf[i] = p.x; buf[i + 1] = p.y; buf[i + 2] = p.h * p.r; buf[i + 3] = p.r * (1 + v * .15); buf[i + 4] = S * (1 + v * .12); buf[i + 5] = p.lx; buf[i + 6] = p.ly; }
    tray.draw(buf, n, { lx: mouse.lx, ly: mouse.ly });
  }
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden) { last = now; return; } const real = now - last, dt = clamp(real / 1000 || .016, .004, .1); last = now;
    const y = top(), dy = y - sy; sy = y; if (dy) { if (calm) { where(); settle(); } else for (const p of P) p.y -= dy * .82; awake = 60; }
    mouse.on += (mouse.want - mouse.on) * .12; if (mouse.want || mouse.on > .02) awake = Math.max(awake, 30); if (mast && scrollY > vh) return; if (awake <= 0) return; awake--;
    if (++frames > 12) { slow = slow * .9 + (real > 26 ? .1 : 0); if (slow > .6 && quality > .7) { quality = Math.max(.7, quality * .8); slow = 0; tray.size(vw, vh, quality); } }
    where(); if (calm && mouse.on < .02) { settle(); paint(); awake = 0; return; }
    let move = 0; const parts = Math.max(2, Math.ceil(dt / .017)); for (let i = 0; i < parts; i++) move = step(dt / parts); /* slow machines take more, not bigger, steps */ if (move > 3) awake = Math.max(awake, 12); paint();
  }
  if (!STILL) {
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY + (mast ? scrollY : 0); mouse.want = 1; mouse.lx = (e.clientX / vw - .5) * 1.2; mouse.ly = (e.clientY / vh - .5) * 1.2; }, { passive: true });
  addEventListener('pointerdown', e => { mouse.x = e.clientX; mouse.y = e.clientY + (mast ? scrollY : 0); mouse.want = 1; mouse.down = 1; }, { passive: true });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { mouse.down = 0; if (e.pointerType !== 'mouse') mouse.want = 0; }, { passive: true });
  root.addEventListener('pointerleave', () => { mouse.want = 0; });
  addEventListener('touchmove', e => { mouse.x = e.touches[0].clientX; mouse.y = e.touches[0].clientY + (mast ? scrollY : 0); mouse.want = 1; }, { passive: true }); addEventListener('touchend', () => { mouse.want = 0; mouse.down = 0; }, { passive: true });
  }
  addEventListener('scroll', () => { awake = 60; }, { passive: true });
  let rt, ow = innerWidth, oh = innerHeight; addEventListener('resize', () => { if (innerWidth === ow && Math.abs(innerHeight - oh) < 120) return; ow = innerWidth; oh = innerHeight; clearTimeout(rt); rt = setTimeout(() => { layout(); if (calm) { settle(); paint(); } }, 140); });
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(layout, 200); }).observe(document.body);
  canvas.addEventListener('webglcontextlost', () => root.classList.remove('wet'));
  layout(); where(); if (calm) { settle(); paint(); }
  window.__ferro = { P, get N() { return N; }, scenes: () => scenes.map(s => s.pts.length), step, settle, paint, mouse, state: () => ({ A, T, up: P.filter(p => p.h > .5 && p.r > .5).length, off: P.reduce((m, p) => { const g = goal(p); return Math.max(m, p.r > .5 ? Math.hypot(g.x - p.x, g.y - p.y) : 0); }, 0), quality, bad: P.some(p => !isFinite(p.x + p.y + p.h)) }) };
  requestAnimationFrame(t => { last = t; frame(t); });
}
start();
