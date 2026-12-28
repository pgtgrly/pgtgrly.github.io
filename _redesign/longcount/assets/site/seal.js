/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A raised seal, cut in the same limestone as the calendar. The corners are shell and jade.
import * as T from './kit/three.min.js';
import { smooth } from './kit/shape.js';
import { draw } from './marks.js';
import { plate } from './stone.js';
import { slab } from './plates.js';
import { XM } from './court.js';

// Smaller versions of the cutout round over the high edges. The border is a double twist of cord.
const relief = `uniform sampler2D symbol;
void main(){
  vec2 q=vUv-.5;
  float edge=-bx(q,vec2(.494),.080);
  float rim=1.-smoothstep(.037,.050,edge);
  float face=.026*smoothstep(-.006,.042,edge);
  float turn=(abs(q.x)>abs(q.y)?q.y:q.x);
  float cord=.022*rope(turn*18.,(edge-.028)/.017);
  vec2 uv=q/.788+.5;
  float a=textureLod(symbol,uv,.6).a;
  float b=textureLod(symbol,uv,3.1).a;
  float c=textureLod(symbol,uv,4.6).a;
  float h=face+cord+.076*(.24*a+.46*b+.30*c);
  float ink=mix(a,.5,rim);
  vec2 d=abs(q)-vec2(.39);
  if(length(d)<.045){ h+=.032*bead(d,.045); ink=length(d)>.032?3.:2.; }
  gl_FragColor=vec4(h-.012,ink,0.,1.);
}`;
const colours = ['#c03920', '#13316a', '#01766c', '#6a1942'].map((c) => new T.Color(c).toArray());

export function seal({ add, chisel }, tall, soft, current) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 384;
  const ctx = canvas.getContext('2d');
  draw(ctx, current, 192, 192, 384);
  const print = new T.CanvasTexture(canvas);
  const map = chisel.plate(384, 384, relief, { symbol: { value: print } });
  const pigment = plate(map, 1, 1, {
    wash: [0.91, 0.63, 0.23],
    wash2: [0.92, 0.79, 0.58],
    paint: 1.9,
    moss: 0.04,
    wipe: 1,
    steps: soft ? 8 : 12,
  });
  const face = add('seal', slab(1, 1, 0.27, 96, 96), pigment);
  const side = tall ? 1.04 : 1.26;
  face.scale.setScalar(side);
  let elapsed = 1,
    yaw = 0,
    colour = 0,
    motion;
  const dye = () => pigment.uniforms.uInk.value.fromArray(colours[colour % colours.length]);
  function drop(d) {
    elapsed = d ? 0 : 1;
    yaw = d;
  }
  return {
    hide() {
      face.visible = false;
    },
    show(app, i, d) {
      if (app !== current) {
        current = app;
        ctx.clearRect(0, 0, 384, 384);
        draw(ctx, app, 192, 192, 384);
        print.needsUpdate = true;
        map.again();
      }
      face.visible = true;
      motion = app.motion;
      colour = { attract: 0, orbit: 1, pour: 2 }[motion] ?? Math.max(0, i - 1);
      dye();
      drop(d);
    },
    turn(live) {
      colour++;
      dye();
      drop(live ? Math.PI * 2 : 0);
    },
    tick(dt) {
      if (!face.visible || elapsed > 1) return false;
      const t = Math.min(1, elapsed / 0.65),
        go = 1 - smooth(0, 1, t);
      // A whole turn for a tap. A shorter fall onto the shelf as the inscription changes.
      const rise = 0.14 * Math.sin(Math.PI * t) + 0.024 * Math.abs(Math.sin(Math.PI * 3 * t)) * go;
      const snap = motion === 'attract' ? go * 0.17 * Math.sin(t * 15) : 0;
      const run = motion === 'pour' ? go * 0.3 : 0;
      const roll = motion === 'orbit' ? go * 0.6 : 0;
      face.position.set(XM - 0.255 * side + snap, 0.235 + side / 2 + rise + run, 1.66 + rise);
      face.rotation.set(-0.045 - 0.14 * go, -0.225 + yaw * go, roll + 0.07 * go * Math.sin(9 * t));
      elapsed = t === 1 ? 2 : elapsed + dt;
      return true;
    },
    dispose() {
      print.dispose();
      canvas.width = canvas.height = 1;
    },
  };
}
