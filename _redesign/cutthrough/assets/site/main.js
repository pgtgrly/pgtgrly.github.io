// the openings need WebGL2; without it the words stay on plain coloured paper
const able = () => {
  try {
    const g = document.createElement('canvas').getContext('webgl2');
    g?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!g;
  } catch {
    return false;
  }
};
if (able())
  import('./scene.js').catch((e) => {
    console.warn(e);
    document.documentElement.classList.remove('deep', 'lit');
  });
