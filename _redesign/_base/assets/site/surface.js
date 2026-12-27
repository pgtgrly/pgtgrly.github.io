/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Let the browser present the name and links before it negotiates a graphics
// context. The frame may be later in a background tab. Let it wait there.
export async function painted() {
  if (document.hidden || !performance.getEntriesByName?.('first-contentful-paint').length) {
    await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
  }
}

// Test the canvas we will actually use. A second getContext with the same type
// returns this context, so the initial options must agree with the renderer.
export async function surface(canvas, { depth = false, colour = 'float', ...options } = {}) {
  if (!canvas || !window.WebGL2RenderingContext) return false;
  await painted();
  try {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth,
      powerPreference: 'high-performance',
      ...options,
    });
    if (!gl) return false;
    if (
      !colour ||
      gl.getExtension('EXT_color_buffer_float') ||
      (colour === 'half' && gl.getExtension('EXT_color_buffer_half_float'))
    )
      return true;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    return false;
  }
  return false;
}
