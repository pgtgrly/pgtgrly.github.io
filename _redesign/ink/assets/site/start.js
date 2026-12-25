// The way in. The writing on the page is a font made here, from the same strokes the big brush uses. Without WebGL 2, or if anything goes wrong, the words stay on the page as plain writing.
import { makeFont } from './font.js';
const root = document.documentElement,
  plain = (e) => {
    console.info('The water could not be set up, so the page is showing its words on dry paper.', e || '');
    root.classList.remove('js', 'lit');
  };
const fonts = [
  [4.1, '400'],
  [6.2, '700'],
].map(([width, weight]) => {
  try {
    const f = new FontFace('Brush', makeFont('Brush', { weight: +weight, width, wander: 1 }), { weight });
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
  import('./ink.js').then((m) => m.start(Promise.all(fonts))).catch(plain);
};
if (able()) go();
else plain();
