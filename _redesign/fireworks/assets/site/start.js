// The way in. Without WebGL 2, or if anything goes wrong, the page stays a flat book of coloured pages.
const root = document.documentElement,
  plain = (e) => {
    console.info('The display could not start, so the page is showing its words alone.', e || '');
    root.classList.remove('js', 'lit');
  };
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
  import('./fireworks.js').then((m) => m.start()).catch(plain);
};
if (able()) go();
else plain();
