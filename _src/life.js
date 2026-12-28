/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The home page's Game of Life. Gliders leave stairs and oscillators
// build pillars as the newest generation sinks into the stack.
// Rebuild from the repository root:
//   npx esbuild@0.28.2 _src/life.js --bundle --minify --format=esm --banner:js="$(head -1 _src/life.js)" --outfile=assets/site/life.js
import { board } from './life-board.mjs';

const canvas = document.querySelector('[data-life]');
const toggle = document.querySelector('[data-life-toggle]');
const pitch = 0.55;
const tick = 520;
const tangent = Math.tan((19 * Math.PI) / 180);
const background = [15 / 255, 20 / 255, 28 / 255];

// The camera is always above the tallest block. For each block only the
// top and the two sides towards the eye can show. Build just these quads,
// using the four vertex indices of each face to choose its corners.
const vertex = `#version 300 es
layout(location=0) in vec3 cornerId;
layout(location=1) in vec3 cell;
uniform mat4 camera;
uniform vec3 shape;
uniform vec4 view;
uniform int latest;
uniform vec3 swatch[80];
flat out vec3 ink;
void main(){
  int age=latest-int(cell.z);
  if(age<0)age+=int(shape.y);
  vec2 at=cell.xy-shape.x;
  int face=int(cornerId.x);
  float u=cornerId.y;
  float v=cornerId.z;
  vec3 corner;
  int side;
  if(face==0){
    corner=vec3(u,1.,-v);
    side=1;
  }else if(face==1){
    float s=view.x<at.x?-1.:1.;
    corner=vec3(s,v,-u*s);
    side=s<0.?2:0;
  }else{
    float s=view.y<at.y?-1.:1.;
    corner=vec3(u*s,v,s);
    side=s>0.?3:0;
  }
  ink=swatch[age*4+side];
  float width=.43*(1.-float(age)*.018);
  corner*=vec3(width,shape.z*.46,width);
  if(age==0)corner*=view.w;
  vec3 centre=vec3(at.x,view.z-float(age)*shape.z,at.y);
  gl_Position=camera*vec4(centre+corner,1.);
}`;

const fragment = `#version 300 es
precision highp float;
flat in vec3 ink;
uniform vec3 night;
out vec4 colour;
void main(){
  colour=vec4(mix(ink,night,smoothstep(40.,92.,1./gl_FragCoord.w)),1.);
}`;

// The sun is fixed. Compute each age and face in linear light once,
// including the warm key light, then fog the result in display space.
function palette(depth) {
  const linear = (x) => Math.pow((x / 255 + 0.055) / 1.055, 2.4);
  const display = (x) => (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
  const fresh = [255, 106, 43].map(linear);
  const middle = [79, 138, 124].map(linear);
  const oldest = [23, 38, 46].map(linear);
  const light = [255, 241, 224].map(linear);
  const faces = [0, 30, 12, 18];
  const sun = 1.8 / Math.hypot(12, 30, 18);
  const colours = new Float32Array(depth * 12);
  for (let i = 0; i < depth; i++) {
    const t = i / (depth - 1);
    const start = t < 0.12 ? fresh : middle;
    const end = t < 0.12 ? middle : oldest;
    const blend = t < 0.12 ? t / 0.12 : Math.min(1, (t - 0.12) / 0.5);
    for (let c = 0; c < 3; c++) {
      const dye = start[c] + (end[c] - start[c]) * blend;
      for (let j = 0; j < faces.length; j++) {
        const illumination = 0.75 + faces[j] * sun * light[c];
        colours[12 * i + 3 * j + c] = display((dye * illumination) / Math.PI);
      }
    }
  }
  return colours;
}

// Link both shaders before asking the driver for results. Parallel
// compilation lets the text, links and first scroll work in the meantime.
async function makeRenderer(gl, side, depth, stack, stale) {
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, vertex);
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (parallel) {
    while (!stale() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
      await new Promise(requestAnimationFrame);
    }
  }
  if (stale()) return;
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    throw new Error('Could not link the Life shaders');
  }
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(...background, 1);
  const uniform = (name) => gl.getUniformLocation(program, name);
  gl.uniform3fv(uniform('night'), background);
  gl.uniform3f(uniform('shape'), (side - 1) / 2, depth, pitch);
  gl.uniform3fv(uniform('swatch[0]'), palette(depth));
  const pose = uniform('view'),
    camera = uniform('camera'),
    latest = uniform('latest');

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Int8Array([
      0, -1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 1, -1, -1, 1, 1, -1, 1, -1, 1, 1, 1, 1, 2, -1, -1, 2, 1, -1, 2,
      -1, 1, 2, 1, 1,
    ]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.BYTE, false, 3, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ELEMENT_ARRAY_BUFFER,
    new Uint8Array([0, 1, 2, 2, 1, 3, 4, 5, 6, 6, 5, 7, 8, 9, 10, 10, 9, 11]),
    gl.STATIC_DRAW,
  );
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, stack.data.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribDivisor(1, 1);

  function uploadPart(start, count) {
    gl.bufferSubData(gl.ARRAY_BUFFER, start * 3, stack.data, start * 3, count * 3);
  }
  function drawPart(start, count) {
    gl.vertexAttribPointer(1, 3, gl.UNSIGNED_BYTE, false, 3, start * 3);
    gl.drawElementsInstanced(gl.TRIANGLES, 18, gl.UNSIGNED_BYTE, 0, count);
  }
  // The new cells and the whole visible stack are each at most two
  // contiguous ranges, even when they cross the end of the buffer.
  function ranges(length, action) {
    const first = Math.min(length, stack.capacity - stack.head);
    if (first) action(stack.head, first);
    if (length > first) action(0, length - first);
  }
  ranges(stack.count, uploadPart);
  return {
    update() {
      ranges(stack.newest, uploadPart);
    },
    draw(matrix, x, z, drop, size) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(camera, false, matrix);
      gl.uniform4f(pose, x, z, drop, size);
      gl.uniform1i(latest, stack.layer);
      ranges(stack.count, drawPart);
    },
  };
}

function start() {
  const gl = canvas.getContext('webgl2');
  const light = canvas.hasAttribute('data-low-power');
  const small = light || Math.min(innerWidth, innerHeight) < 700;
  const n = small ? 40 : 60;
  const depth = small ? 12 : 20;
  const stack = board(n, depth);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const radius = small ? 50 : 54;
  const matrix = new Float32Array(16);
  let width, height, aspect, panX, panY;
  let angle = 0.7,
    lookX = 0,
    lookY = 0,
    aimX = 0,
    aimY = 0;
  let sin,
    cos,
    rise,
    run,
    eyeY,
    drop = 0,
    size = 1;
  let renderer,
    epoch = 0;
  let paused = motion.matches,
    visible = true,
    elapsed = 0;
  let last = 0,
    due = 0,
    frame = 0,
    lastPlant = -Infinity;
  let scale = light ? 1.25 : 1.75,
    slow = 0;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(
      devicePixelRatio || 1,
      scale,
      Math.sqrt((light ? 700000 : 2800000) / (width * height)),
    );
    const w = Math.max(1, Math.floor(width * ratio)),
      h = Math.max(1, Math.floor(height * ratio));
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    gl.viewport(0, 0, w, h);
    aspect = width / height;
    // The same breakpoint positions the opening artwork and the text.
    const wide = getComputedStyle(canvas).position === 'fixed';
    panX = wide ? 0.48 : 0;
    panY = wide ? 0 : 0.48;
  }

  // Rotate about the stack. Fold the off-centre perspective and view
  // into one matrix. The inverse ray for a tap uses the same basis.
  function column(i, x, y, distance) {
    matrix[i] = x / (aspect * tangent) + panX * distance;
    matrix[i + 1] = y / tangent + panY * distance;
    matrix[i + 2] = distance * (200.1 / 199.9);
    matrix[i + 3] = distance;
  }
  function paint() {
    if (!renderer || !width || !height) return;
    const a = angle + lookX * 0.25;
    sin = Math.sin(a);
    cos = Math.cos(a);
    eyeY = 30 + lookY * 4;
    const vertical = eyeY + depth * pitch * 0.35;
    const distance = Math.hypot(vertical, radius);
    rise = vertical / distance;
    run = radius / distance;
    column(0, sin, -cos * rise, -cos * run);
    column(4, 0, run, -rise);
    column(8, -cos, -sin * rise, -sin * run);
    column(12, 0, radius * rise - eyeY * run, radius * run + eyeY * rise);
    matrix[14] -= 40 / 199.9;
    renderer.draw(matrix, cos * radius, sin * radius, drop, size);
  }

  function plantAt(event) {
    if (!renderer || !visible || !width || event.target.closest('a, button')) return;
    const moving = event.type === 'pointermove';
    if (moving && (paused || event.pointerType !== 'mouse')) return;
    const bounds = canvas.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / width) * 2 - 1;
    const y = 1 - ((event.clientY - bounds.top) / height) * 2;
    if (Math.abs(x) > 1 || Math.abs(y) > 1) return;
    if (moving) {
      aimX = x;
      aimY = -y;
    }
    const now = performance.now();
    if (moving && now - lastPlant < 140) return;
    const dx = (x - panX) * tangent * aspect;
    const dy = (y - panY) * tangent;
    const t = (eyeY - drop) / (rise - dy * run);
    if (!(t > 0)) return;
    const radial = radius - t * (run + dy * rise);
    const gx = Math.round((n - 1) / 2 + radial * cos + t * dx * sin);
    const gy = Math.round((n - 1) / 2 + radial * sin - t * dx * cos);
    if (gx < -2 || gx >= n + 2 || gy < -2 || gy >= n + 2) return;
    stack.plant(gx, gy);
    lastPlant = now;
    if (!moving) {
      stack.refresh();
      renderer.update();
      size = 1;
      paint();
    }
  }

  const interval = 1000 / (light ? 30 : 60);
  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (now + 1 < due) return;
    due = Math.max(due + interval, now + interval * 0.5);
    const delta = Math.max(0, now - last);
    last = now;
    // Also adapt on machines that report ample hardware but struggle
    // to draw. Avoid reacting to one slow frame or a hidden tab.
    slow = delta > interval * 1.6 ? slow + Math.min(delta, 100) : Math.max(0, slow - delta);
    if (slow > 1500 && scale > 0.625) {
      slow = 0;
      scale = Math.max(0.625, Math.min(scale, canvas.width / width) * 0.8);
      resize();
    }
    const dt = Math.min(100, delta);
    elapsed += dt;
    if (elapsed >= tick) {
      elapsed -= tick;
      stack.advance();
      renderer.update();
    }
    const p = elapsed / tick;
    drop = -pitch * p;
    size = 1 - 0.65 * Math.pow(1 - Math.min(1, p * 2.2), 3);
    angle += dt * 0.00005;
    const follow = 1 - Math.pow(0.96, dt * 0.06);
    lookX += (aimX - lookX) * follow;
    lookY += (aimY - lookY) * follow;
    paint();
  }
  function schedule() {
    if (!renderer || paused || !visible || document.hidden) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) {
      last = due = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }
  function setPaused(value) {
    paused = value;
    toggle.textContent = paused ? 'Play life' : 'Pause life';
    schedule();
  }
  function fallback() {
    epoch++;
    renderer = null;
    schedule();
    document.body.classList.remove('has-life');
    toggle.parentElement.hidden = true;
  }
  async function open() {
    const turn = ++epoch;
    const stale = () => turn !== epoch || gl.isContextLost();
    try {
      const next = await makeRenderer(gl, n, depth, stack, stale);
      if (!next || stale()) return;
      renderer = next;
      document.body.classList.add('has-life');
      resize();
      paint();
      document.querySelector('.life-opening')?.remove();
      setPaused(paused);
      toggle.parentElement.hidden = false;
    } catch {
      if (turn === epoch) fallback();
    }
  }
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    fallback();
  });
  canvas.addEventListener('webglcontextrestored', open);
  toggle.addEventListener('click', () => setPaused(!paused));
  motion.addEventListener('change', (event) => setPaused(event.matches));
  addEventListener('pointermove', plantAt, { passive: true });
  // On touch WebKit, a tap on a plain element can end without a
  // click unless the element itself or a nearby ancestor listens.
  // Let the browser decide whether this was a tap or a scroll.
  canvas.addEventListener('click', plantAt);
  document.querySelector('main')?.addEventListener('click', plantAt);
  document.addEventListener('visibilitychange', schedule);
  new ResizeObserver(() => {
    if (!renderer || (width === canvas.clientWidth && height === canvas.clientHeight)) return;
    resize();
    paint();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(canvas);
  if (gl.isContextLost()) fallback();
  else open();
}
if (canvas && toggle && document.body.classList.contains('has-life')) start();
