/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Let the browser present the name and links before it negotiates a graphics
// context. The frame may be later in a background tab. Let it wait there.
export async function painted() {
  // A task posted from the first frame can still run before that frame
  // reaches the display. Stop waiting as soon as the text has been painted.
  if (!document.hidden && performance.getEntriesByName?.('first-contentful-paint').length) return;
  await new Promise((resolve) => {
    let observer, frame;
    const done = () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      resolve();
    };
    if (window.PerformanceObserver?.supportedEntryTypes?.includes('paint')) {
      observer = new PerformanceObserver((batch) => {
        if (!document.hidden && batch.getEntriesByName('first-contentful-paint').length) done();
      });
      observer.observe({ type: 'paint', buffered: true });
    }
    // Browsers without paint timing and pages with no paintable text yet.
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(done);
    });
  });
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
// WebGL can round a request up to the next supported sample count.
// Pick an exact value both attachments can use. Query once while creating
// the renderer, never in the resize or animation paths.
export function sampleLimit(gl, colour = gl.RGBA16F, depth = gl.DEPTH_COMPONENT24) {
  const counts = (format) => gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES) ?? [];
  const shared = counts(depth);
  const choices = Array.from(counts(colour))
    .filter((n) => n > 1 && shared.includes(n))
    .sort((a, b) => b - a);
  return (limit) => choices.find((n) => n <= limit) ?? 0;
}
// Keep at most one moving frame ahead of the reader. A zero timeout
// checks the previous frame without waiting for it. While it is in flight
// the browser can handle taps and scrolling. The next draw reads the
// current state. Never skip a still image or wait forever on a lost fence.
export function paced(gl, draw) {
  let pending, sent;
  const cancel = () => {
    if (pending) gl.deleteSync(pending);
    pending = null;
  };
  function frame(value, once = false) {
    if (pending) {
      if (!once && performance.now() - sent < 1000 && gl.clientWaitSync(pending, 0, 0) === gl.TIMEOUT_EXPIRED)
        return;
      cancel();
    }
    draw(value);
    if (!once) {
      pending = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      sent = performance.now();
    }
  }
  frame.cancel = cancel;
  return frame;
}
