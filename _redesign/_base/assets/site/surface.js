/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Set before scripts start, so a context never has to be replaced to
// change its initial options. Also works if a WebGL world uses a worker.
export const lowPower = !!globalThis.document?.documentElement?.hasAttribute('data-low-power');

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
      depth,
      ...options,
      antialias: !lowPower && !!options.antialias,
      powerPreference: lowPower ? 'low-power' : (options.powerPreference ?? 'high-performance'),
    });
    if (!gl) return false;
    // the loader hears that a scene is coming: the card can be busy for seconds before anything else is heard
    globalThis.loading?.to?.(0);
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
// A frame can have several full-size colour and depth buffers. Limit
// the finished image without multiplying two independent quality cuts.
export function sceneRatio(w, h, dpr, scale, pixels, side) {
  const area = Math.max(1, w * h);
  const normal = Math.min(dpr, Math.sqrt(pixels / area), side / Math.max(w, h)) * scale;
  return lowPower ? Math.min(1.25, Math.sqrt(690000 / area), normal) : normal;
}

// WebGL can round a request up to the next supported sample count.
// Pick an exact value both attachments can use. Query once while creating
// the renderer, never in the resize or animation paths.
export function sampleLimit(gl, colour = gl.RGBA16F, depth = gl.DEPTH_COMPONENT24) {
  if (lowPower) return () => 0;
  const counts = (format) => gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES) ?? [];
  const shared = counts(depth);
  const choices = Array.from(counts(colour))
    .filter((n) => n > 1 && shared.includes(n))
    .sort((a, b) => b - a);
  return (limit) => choices.find((n) => n <= limit) ?? 0;
}
// Is there no graphics card? Then the processor draws, and links every program by itself, one after the other.
export function software(gl) {
  const card = gl.getExtension('WEBGL_debug_renderer_info');
  return /swiftshader|llvmpipe|software|basic render/i.test(
    gl.getParameter(card ? card.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
  );
}
// Settles when the card has drawn all that it was asked for. Behind the loader nothing else holds back the one who asks: a phone
// takes the picture away from a page that gives its card too much at once.
export async function caughtUp(gl) {
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0),
    since = performance.now();
  if (!fence) return;
  gl.flush();
  do await new Promise((go) => setTimeout(go));
  while (performance.now() - since < 3000 && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED);
  gl.deleteSync(fence);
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
