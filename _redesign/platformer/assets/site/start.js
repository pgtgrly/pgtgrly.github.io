// The way in. The handwriting is a font made on the spot, so even the plain page is written by hand. Without WebGL 2, or if anything goes wrong, that plain page is what stays.
import { makeFont } from './hand.js';
const root = document.documentElement,
  plain = (e) => {
    console.info('The desk could not be set up, so the page is showing its words alone.', e || '');
    root.classList.remove('js', 'lit');
  };
const fonts = [
  [0.5, '400'],
  [0.8, '700'],
].map(([w, weight]) => {
  try {
    const f = new FontFace('Hand', makeFont(w, 0.09), { weight });
    document.fonts.add(f);
    return f.load().catch(() => {});
  } catch {
    return null;
  }
});
const able = () => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    const ok =
      !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
};
const go = () => {
  if (!innerWidth || !innerHeight) return addEventListener('resize', go, { once: true });
  import('./game.js').then((m) => m.start(Promise.all(fonts))).catch(plain);
};
if (able()) go();
else plain();
