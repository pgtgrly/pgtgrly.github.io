/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One bath for every sheet. Draw the ground into a repeatable tile, then
// keep just the foregrounds we can see or expect to see at the next stop.
import { linked, prepared } from './linking.js';
import { surface } from './surface.js';
import { random, min, max, paper } from './paintbox.js';
import { quad, ground, bath } from './pigment.js';

function link(gl, fragment) {
  const program = gl.createProgram();
  const sources = [quad, fragment].map((text, i) => {
    const shader = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  });
  gl.linkProgram(program);
  linked(gl, program, () => {
    const ok = gl.getProgramParameter(program, gl.LINK_STATUS);
    const reason = ok
      ? ''
      : gl.getProgramInfoLog(program) || sources.map((s) => gl.getShaderInfoLog(s)).join('\n');
    for (const shader of sources) {
      gl.detachShader(program, shader);
      gl.deleteShader(shader);
    }
    if (!ok) throw new Error(reason);
  });
  return program;
}
function background() {
  const r = random(9217);
  const data = new Float32Array(48 * 4);
  const tones = [0, 2, 3, 1, 4, 3, 0, 2, 1, 3, 0, 0, 1, 5, 3, 2, 0, 3, 1, 3, 0, 1, 2, 3];
  for (let i = 0; i < 48; i++) {
    const w = i < 25 ? 5 : 6;
    data[4 * i] = ((i % w) + r() * 0.92) / w;
    data[4 * i + 1] = ((Math.floor(i / w) % w) + r() * 0.92) / w;
    data[4 * i + 2] = (i < 25 ? 0.119 : 0.05) + 0.059 * r();
    data[4 * i + 3] = tones[i % tones.length];
  }
  return data;
}
function texture(gl, w, h, wrap) {
  const handle = gl.createTexture();
  const levels = wrap ? Math.floor(Math.log2(w)) + 1 : 1;
  gl.bindTexture(gl.TEXTURE_2D, handle);
  gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGBA8, w, h);
  const option = (field, value) => gl.texParameteri(gl.TEXTURE_2D, field, value);
  option(gl.TEXTURE_MIN_FILTER, wrap ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  option(gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  option(gl.TEXTURE_WRAP_S, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  option(gl.TEXTURE_WRAP_T, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  return handle;
}

function spread(gl, program) {
  const side = navigator.deviceMemory <= 2 ? 768 : 1152;
  const fb = gl.createFramebuffer();
  const tile = texture(gl, side, side, true);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tile, 0);
  gl.useProgram(program);
  gl.uniform4f(gl.getUniformLocation(program, 'box'), 0, 0, 2, 2);
  gl.uniform4fv(gl.getUniformLocation(program, 'drops[0]'), background());
  gl.viewport(0, 0, side, side);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(fb);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.deleteProgram(program);
}
function layer(gl, frame, sharp, draw) {
  const { w, h } = frame;
  const d = min(max(1, sharp * 1.14), Math.sqrt(1600000 / (w * h)), 2990 / max(w, h));
  const source = paper(w, h, (c) => draw(c, w, h), d);
  const { width, height } = source;
  const handle = texture(gl, width, height, false);
  const c = source.getContext('2d');
  const rows = max(1, Math.floor(131072 / width));
  for (let y = 0; y < height; y += rows) {
    const count = min(rows, height - y);
    const { data } = c.getImageData(0, y, width, count);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, width, count, gl.RGBA, gl.UNSIGNED_BYTE, data);
  }
  source.width = source.height = 1;
  return handle;
}

export async function water() {
  const canvas = document.querySelector('canvas.world');
  if (
    !(await surface(canvas, {
      colour: false,
      alpha: true,
      preserveDrawingBuffer: new URLSearchParams(location.search).has('u'),
    }))
  )
    return;
  const gl = canvas.getContext('webgl2');
  const base = link(gl, ground);
  const show = link(gl, bath);
  await prepared(gl);
  let mixed = false;
  gl.useProgram(show);
  const loc = (name) => gl.getUniformLocation(show, name);
  const box = loc('box'),
    ink = loc('drops[0]'),
    scale = loc('scale'),
    time = loc('time'),
    pull = loc('pull'),
    page = loc('page'),
    count = loc('count');
  gl.uniform1i(loc('paint'), 0);
  const windowBox = loc('windowBox'),
    motion = loc('motion');
  gl.uniform1i(loc('printLayer'), 1);
  gl.uniform1i(loc('foil'), 2);
  gl.activeTexture(gl.TEXTURE1);
  const cache = new Map();
  function discard(sheet) {
    gl.deleteTexture(sheet.handle);
    if (sheet.detail) gl.deleteTexture(sheet.detail);
  }
  function use(s, i, { page, motif }) {
    const f = s.frame(i);
    let sheet = cache.get(i);
    if (sheet) {
      cache.delete(i);
      if (sheet.w !== f.w || sheet.h !== f.h || sheet.sharp !== s.sharp) {
        discard(sheet);
        sheet = null;
      }
    }
    if (!sheet) {
      if (cache.size > 1) {
        const oldest = cache.keys().next().value;
        discard(cache.get(oldest));
        cache.delete(oldest);
      }
      const handle = layer(gl, f, s.sharp, page);
      sheet = { handle, w: f.w, h: f.h, sharp: s.sharp };
    }
    // A studio change only replaces the small area the app occupies.
    const app = i === 2 ? s.app : null;
    if (motif && (!sheet.detail || sheet.app !== app)) {
      if (sheet.detail) gl.deleteTexture(sheet.detail);
      const k = min(f.w, f.h) / 1000;
      const [x, y, w, h] = motif.area;
      sheet.detail = layer(gl, { w: w * k, h: h * k }, s.sharp, (c) => {
        c.scale(k, k);
        c.translate(-x, -y);
        motif.draw(c, app);
      });
      sheet.app = app;
    }
    cache.set(i, sheet);
    return sheet;
  }
  return {
    gl,
    use,
    size() {
      // A change to the drawing buffer can wait for all earlier GPU work.
      // Start the expensive bath only after the canvas has its real size.
      if (!mixed) {
        mixed = true;
        gl.activeTexture(gl.TEXTURE0);
        spread(gl, base);
        gl.useProgram(show);
        gl.activeTexture(gl.TEXTURE1);
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    begin(t, points, n) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(time, t * 0.38);
      gl.uniform1i(count, n);
      if (n) gl.uniform4fv(ink, points);
    },
    sheet(s, i, y, draw, movement) {
      const { w, h, x } = s.frame(i);
      const unit = min(w, h);
      const { handle, detail } = use(s, i, draw);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, detail || handle);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, handle);
      if (detail) gl.uniform4f(windowBox, ...draw.motif.area);
      gl.uniform4f(box, (2 * x) / s.W - 1, 1 - (2 * y) / s.H, (2 * w) / s.W, (-2 * h) / s.H);
      gl.uniform2f(scale, w / unit, h / unit);
      gl.uniform1i(page, i);
      if (i === 2) gl.uniform1i(motion, ['pop', 'attract', 'orbit', 'pour'].indexOf(s.app?.motion));
      gl.uniform1f(pull, movement);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
