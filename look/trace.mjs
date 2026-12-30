/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What every program, every pass and every texture costs until a world opens. It waits for the graphics card after each step, so the sum is longer than a real visit.
import fs from 'node:fs';
import { real } from './real.mjs';
function patch() {
  const P = WebGL2RenderingContext.prototype, now = () => performance.now(), T = (window.__trace = { progs: [], passes: {}, tex: [0, 0, 0], reads: 0, wait: [], steps: [], other: 0 });
  const O = {}; for (const k of ['linkProgram', 'useProgram', 'bindFramebuffer', 'drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements', 'texImage2D', 'texSubImage2D', 'texImage3D', 'texStorage2D', 'texSubImage3D', 'generateMipmap', 'blitFramebuffer', 'readPixels', 'viewport', 'shaderSource', 'attachShader', 'getProgramParameter', 'invalidateFramebuffer', 'compileShader', 'bufferData']) O[k] = P[k];
  const S = new WeakMap(), src = new WeakMap(), id = new WeakMap(), shaders = new WeakMap();
  const st = (gl) => { let s = S.get(gl); if (!s) { S.set(gl, (s = { n: S.size, fb: null, vp: [0, 0], prog: null })); s.tex = gl.createTexture(); s.f = gl.createFramebuffer(); const old = gl.getParameter(gl.TEXTURE_BINDING_2D), of = gl.getParameter(gl.FRAMEBUFFER_BINDING); gl.bindTexture(gl.TEXTURE_2D, s.tex); O.texImage2D.call(gl, gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); O.bindFramebuffer.call(gl, gl.FRAMEBUFFER, s.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.tex, 0); O.bindFramebuffer.call(gl, gl.FRAMEBUFFER, of); gl.bindTexture(gl.TEXTURE_2D, old); s.px = new Uint8Array(4); } return s; };
  // everything given to the card so far is done when this comes back
  const settle = (gl) => {
    const s = st(gl), d = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING), r = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), cc = gl.getParameter(gl.COLOR_CLEAR_VALUE), m = gl.getParameter(gl.COLOR_WRITEMASK), sc = gl.isEnabled(gl.SCISSOR_TEST), pb = gl.getParameter(gl.PIXEL_PACK_BUFFER_BINDING);
    if (pb) gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    O.bindFramebuffer.call(gl, gl.FRAMEBUFFER, s.f); gl.colorMask(true, true, true, true); if (sc) gl.disable(gl.SCISSOR_TEST); gl.clearColor(Math.random(), 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); O.readPixels.call(gl, 0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, s.px);
    gl.clearColor(...cc); gl.colorMask(...m); if (sc) gl.enable(gl.SCISSOR_TEST); O.bindFramebuffer.call(gl, gl.DRAW_FRAMEBUFFER, d); O.bindFramebuffer.call(gl, gl.READ_FRAMEBUFFER, r); if (pb) gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pb);
  };
  const caller = () => (new Error().stack || '').split('\n').slice(3).map((l) => (l.match(/([\w$.<>]+)?\s*\(?https?:\/\/[^/]+\/(?:remix\/)?(?:worlds\/)?([^)]*?):(\d+):\d+\)?$/) || []).slice(1).join(':')).filter((l) => l && !/three\.min/.test(l)).slice(0, 4).join(' < ');
  P.shaderSource = function (s, t) { src.set(s, t); return O.shaderSource.call(this, s, t); };
  P.attachShader = function (p, s) { (shaders.get(p) || shaders.set(p, []).get(p)).push(src.get(s) || ''); return O.attachShader.call(this, p, s); };
  P.linkProgram = function (p) {
    st(this); settle(this);
    const t = now(); O.linkProgram.call(this, p); O.getProgramParameter.call(this, p, this.LINK_STATUS); const ms = now() - t;
    const [v = '', f = ''] = shaders.get(p) || [], all = v + f, type = (f.match(/#define SHADER_TYPE (\w+)/) || [])[1], nm = (f.match(/#define SHADER_NAME (\S*)/) || [])[1], use = [...new Set(f.match(/#define (USE_\w+|NUM_\w+ [1-9]\d*|[A-Z][A-Z0-9_]{2,}(?: \d+)?)/g) || [])].map((x) => x.slice(8)).filter((x) => !/^(SHADER|varying|HIGH_PREC|PI|EPSILON|RECIPROCAL|LOG2|saturate|whiteC|GAMMA|IBLMIP|USE_FOG|cube|STANDARD$)/.test(x)).slice(0, 26).join(' ');
    const e = { n: T.progs.length, at: Math.round(t), type: type || '', name: nm || '', use, len: all.length, link: ms, first: 0, rest: 0, draws: 0, by: caller(), hash: [...f].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7), vhash: [...v].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7) };
    T.progs.push(e); id.set(p, e);
  };
  P.useProgram = function (p) { st(this).prog = p; return O.useProgram.call(this, p); };
  P.bindFramebuffer = function (t, f) { const s = st(this); if (t !== this.READ_FRAMEBUFFER) s.fb = f; return O.bindFramebuffer.call(this, t, f); };
  P.viewport = function (x, y, w, h) { st(this).vp = [w, h]; return O.viewport.call(this, x, y, w, h); };
  for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) P[k] = function (...a) {
    const s = st(this); if (window.__done) return O[k].apply(this, a);
    settle(this); const t = now(); O[k].apply(this, a); settle(this); const ms = now() - t, e = id.get(s.prog);
    if (e) { if (!e.draws++) e.first = ms; else e.rest += ms; }
    const key = (s.fb ? 'fb ' : 'screen ') + s.vp.join('x'), p = (T.passes[key] ||= { ms: 0, draws: 0, first: 0 }); p.draws++; if (e && e.draws === 1) p.first += ms; else p.ms += ms;
  };
  for (const k of ['texImage2D', 'texSubImage2D', 'texImage3D', 'texSubImage3D', 'texStorage2D', 'generateMipmap', 'blitFramebuffer']) P[k] = function (...a) {
    st(this); if (window.__done) return O[k].apply(this, a); settle(this); const t = now(), r = O[k].apply(this, a); settle(this); const ms = now() - t, big = a.find((x) => x && typeof x === 'object' && (x.width || x.byteLength)); T.tex[0]++; T.tex[1] += ms; if (ms > 12) T.steps.push([Math.round(t), k, Math.round(ms), big ? big.width ? big.width + 'x' + big.height : big.byteLength : a.filter((x) => typeof x === 'number').slice(2, 5).join(','), caller()]); return r;
  };
  P.readPixels = function (...a) { const t = now(), r = O.readPixels.apply(this, a); T.reads += now() - t; return r; };
  // the page's own long tasks, with the waiting above in them
  try { new PerformanceObserver((l) => l.getEntries().forEach((e) => T.wait.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true }); } catch (e) {}
  const iv = setInterval(() => { if (performance.getEntriesByName('opened').length) { window.__done = 1; clearInterval(iv); } }, 20);
}
export default async function ({ b, site, name, job, out }) {
  const context = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: job.dots ?? 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  try {
    await page.addInitScript(patch);
    await real(page, job);
    await page.goto(`${site}/remix/worlds/${name}/`, { waitUntil: 'commit' });
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-loading') && performance.getEntriesByName('opened').length, null, { timeout: (job.longest ?? 20000) + 60000, polling: 200 }).catch(() => {});
    const t = await page.evaluate(() => ({ ...window.__trace, opened: Math.round(performance.getEntriesByName('opened')[0]?.startTime ?? -1), kb: Math.round(performance.getEntriesByType('resource').reduce((n, e) => n + (e.encodedBodySize || 0), 0) / 1024) }));
    fs.writeFileSync(`${out}/${name}.trace.json`, JSON.stringify({ name, ...t }));
    console.log('TRACE ' + JSON.stringify({ name, ...t }));
  } finally { await context.close().catch(() => {}); }
}
