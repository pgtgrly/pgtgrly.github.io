// The way in. If this browser can't do 3D, the page keeps its words on plain dark stone and never loads the rest.
const root = document.documentElement,
  plain = () => root.classList.remove('js', 'lit');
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
if (able())
  await import('./kolam.js').catch((e) => {
    console.info('The floor could not be drawn, so the page is showing its words alone.', e);
    plain();
  });
else plain();
