/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// How the land wakes. A map of the valley, seen from above, holds for every place: how much ink has reached it, how much colour has come out, how alive it is, how wet it still is.
// Ink creeps from place to place, quickly along ditches and the stream, slowly and in fingers through dry earth, and stops when it is used up. Colour follows the ink; life follows the colour.
import { HEAD } from './gpu.js';
import { clamp, mix, noise, smooth } from './chance.js';

export const LAND = [-140, -180, 280, 300]; // the part of the world that is on the map: x, z, width, depth
const SIDE = 512;
const MOST = 12; // drops that can fall in one step
const PROBES = 48;
export const AWAKE = [135, 115]; // a corner of the map where it is always day, for what never sleeps
export const LATER = [135, 60]; // and one that no ink can creep to, for what only the bang can wake
const WALL = 124; // from here on nothing creeps
const FAR = -105; // behind this line the mountains stand up in the map: the higher, the further back

export const onMap = ([x, y, z]) => (z < FAR ? [x, -106 - y] : [x, z]);

const CREEP = `${HEAD}
in vec2 at; out vec4 o; uniform sampler2D was, bed; uniform vec4 drops[${MOST}]; uniform vec4 land; uniform float dt, all; uniform int n;
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy), last=ivec2(${SIDE - 1}); vec4 me=texelFetch(was,p,0);
  float cost=texelFetch(bed,p,0).r, reach=me.r; cost=cost>.995?99.:cost*4.*(land.z/${SIDE}.);
  for(int i=0;i<8;i++){ ivec2 d=ivec2(i<3?-1:i<5?0:1, i<3?i-1:i==3?-1:i==4?1:i-6);
    reach=max(reach,texelFetch(was,clamp(p+d,ivec2(0),last),0).r-cost*(d.x*d.y==0?1.:1.414)); }
  float r=me.r+(reach-me.r)*min(1.,dt*15.);
  vec2 w=land.xy+at*land.zw;
  for(int i=0;i<n;i++){ float d=length(w-drops[i].xy); r=max(r,drops[i].w*(1.-smoothstep(0.,1.,d/drops[i].z))); }
  r=max(r,all*step(w.x,${WALL}.)); if(w.x>${WALL}.&&w.y>104.) r=9.;
  float g=me.g+(max(me.g,smoothstep(.05,1.6,r))-me.g)*min(1.,dt*(1.1+1.4*smoothstep(0.,6.,r)));
  if(g>.985) g=1.;
  float life=min(1.,me.b+dt*.62*smoothstep(.62,.96,g));
  float wet=max(me.a*exp(-dt*.42),smoothstep(.02,.2,g)*(1.-smoothstep(.9,1.,g)));
  o=vec4(r,g,life,wet);
}`;

// a few places looked up one by one, so that the page can know how far the waking has come
const ASK = `${HEAD}
out vec4 o; uniform sampler2D was; uniform vec4 land; uniform vec2 places[${PROBES}];
void main(){ vec4 w=texture(was,(places[int(gl_FragCoord.x)]-land.xy)/land.zw); o=vec4(w.g,w.b,w.a,min(w.r/20.,1.)); }`;

export function makeWake(g, land) {
  const { gl, program, texture, target, into, use, cover } = g;
  const creep = program('creep', CREEP);
  const ask = program('ask', ASK);
  let [now, next] = [0, 1].map(() => target(SIDE, SIDE));
  for (const t of [now, next]) {
    into(t);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  // how hard it is for ink to get through the ground here, 0 to 1
  const [x0, z0, wide, deep] = LAND;
  const { box } = land;
  const cost = new Uint8Array(SIDE * SIDE);
  for (let j = 0; j < SIDE; j++)
    for (let i = 0; i < SIDE; i++) {
      const x = x0 + ((i + 0.5) / SIDE) * wide;
      const z = z0 + ((j + 0.5) / SIDE) * deep;
      let c =
        0.2 +
        0.32 * (0.5 + 0.5 * noise(x * 0.16, z * 0.1, 3)) +
        0.3 * smooth(-0.1, 0.6, noise(x * 0.5, z * 0.34, 8));
      if (x > box[0] && x < box[0] + box[2] && z > box[1] && z < box[1] + box[3]) {
        const inField = 1 - smooth(land.bank * 0.5, land.bank * 0.95, land.read(land.letters, x, z));
        const inWater = 1 - smooth(-0.9, 0.2, land.read(land.water, x, z));
        c = mix(c, 0.07, Math.max(inField, inWater));
        c = Math.min(c, 0.9);
      }
      if (x > WALL) c = 1;
      cost[j * SIDE + i] = clamp(c) * 255;
    }
  const bed = texture(SIDE, SIDE, gl.R8);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, SIDE, SIDE, gl.RED, gl.UNSIGNED_BYTE, cost);

  const drops = [];
  const list = new Float32Array(MOST * 4);
  let busy = 0; // seconds until everything has settled
  let all = 0;

  const row = target(PROBES, 1, { format: gl.RGBA8 });
  const places = new Float32Array(PROBES * 2);
  const names = new Map();
  const answers = new Uint8Array(PROBES * 4);
  const post = gl.createBuffer();
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, post);
  gl.bufferData(gl.PIXEL_PACK_BUFFER, PROBES * 4, gl.STREAM_COPY); // with a READ one Chrome makes a copy of its own that it then throws away
  gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  let waiting = null;
  let news = true; // something may have woken since we last asked

  const wake = {
    get map() {
      return now.t;
    },
    // is ink still running somewhere?
    get creeps() {
      return busy > 5;
    },
    // ink falls: at [x, z] of the map, in a spot of this size, enough to creep this far through easy ground
    drop(x, z, size = 1.6, reach = 9) {
      drops.push([x, z, size, reach]);
      busy = 11;
    },
    // everything at once
    flood(reach = 12) {
      all = reach;
      busy = 11;
    },
    step(dt) {
      if (busy <= 0) return;
      news = true;
      busy -= dt;
      const n = Math.min(MOST, drops.length);
      drops.splice(0, n).forEach((d, i) => list.set(d, i * 4));
      gl.disable(gl.BLEND);
      into(next);
      use(creep, { was: now.t, bed, drops: list, land: LAND, dt, all, n });
      cover();
      [now, next] = [next, now];
      all = 0;
      if (drops.length) busy = 11;
    },
    // name a place, then ask() now and then, and read how it is: colour(name), life(name), 0 to 1
    watch(name, x, z) {
      const i = names.has(name) ? names.get(name) : names.size;
      names.set(name, i);
      news ||= places[i * 2] !== Math.fround(x) || places[i * 2 + 1] !== Math.fround(z);
      places.set([x, z], i * 2);
    },
    colour: (name) => answers[(names.get(name) ?? 0) * 4] / 255,
    life: (name) => answers[(names.get(name) ?? 0) * 4 + 1] / 255,
    ask(atOnce = false) {
      if (waiting && !atOnce) {
        const s = gl.clientWaitSync(waiting, 0, 0);
        if (s === gl.TIMEOUT_EXPIRED) return false;
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, post);
        gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, answers);
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
        gl.deleteSync(waiting);
        waiting = null;
        return true;
      }
      if (!news && !atOnce) return false;
      news = false;
      gl.disable(gl.BLEND);
      into(row);
      use(ask, { was: now.t, land: LAND, places });
      cover();
      if (atOnce) {
        gl.readPixels(0, 0, PROBES, 1, gl.RGBA, gl.UNSIGNED_BYTE, answers);
        return true;
      }
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, post);
      gl.readPixels(0, 0, PROBES, 1, gl.RGBA, gl.UNSIGNED_BYTE, 0);
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      waiting = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      return false;
    },
  };
  return wake;
}
