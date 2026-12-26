/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's robot and dog as two tin toys somebody lost in the grass. They are wind-up toys, and they still have some spring left.
import * as T from './kit/three.min.js';
import { painted } from './kit/geo.js';
import { robot, fetch } from './kit/mascot.js';

const TIN = {
  robot: { shell: '#d9702a', dark: '#7d3a1a', light: '#edaa57', sole: '#33302a' },
  fetch: { shell: '#b9b69a', light: '#ddd6b8', body: '#1f5150', ear: '#a83c22' },
};
// paint worn through to the metal on every edge that would have been handled, and dust in the rest
const worn = () =>
  painted({
    coat: 0.35,
    key: 'worn tin',
    vhead: 'varying vec3 vTinN;',
    vert: 'vTinN=normal;',
    head: `varying vec3 vTinN;
float tinH(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}
float tinN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(tinH(i),tinH(i+e.yxx),f.x),mix(tinH(i+e.xyx),tinH(i+e.yyx),f.x),f.y),mix(mix(tinH(i+e.xxy),tinH(i+e.yxy),f.x),mix(tinH(i+e.xyy),tinH(i+e.yyy),f.x),f.y),f.z);}`,
    frag: `{float a=tinN(vO*9.)*.6+tinN(vO*31.)*.4,edge=1.-max(max(abs(vTinN.x),abs(vTinN.y)),abs(vTinN.z)),gone=smoothstep(.60,.68,a+edge*.42)*step(vM.z,.01);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.20,.085,.035),vec3(.34,.31,.27),tinN(vO*17.)),gone);pr=mix(pr,.62,gone);pm=mix(pm,.55,gone);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.20,.11),smoothstep(.45,.85,tinN(vO*4.+3.)+.15)*.42);}`,
  });

export class Toys {
  constructor(land, [bx, bz], [dx, dz], size) {
    const mat = worn();
    this.bot = robot({ mat, skin: TIN.robot, mug: false }).pose('wave');
    this.dog = fetch({ mat, skin: TIN.fetch }).pose('sniff');
    this.jump = 0;
    this.t = 0;
    const b = (this.b = new T.Group()),
      d = (this.d = new T.Group());
    b.add(this.bot.group);
    d.add(this.dog.group);
    this.low = [land.y(bx, bz) + size * 0.42, land.y(dx, dz) - size * 0.03];
    b.position.set(bx, this.low[0], bz);
    d.position.set(dx, this.low[1], dz);
    // the robot is on his back, looking up at whoever is looking down
    b.rotation.set(-1.16, 0.32, 0.16, 'YXZ');
    d.rotation.set(-0.06, -0.75, 0.05);
    b.scale.setScalar(size);
    d.scale.setScalar(size * 0.92);
    for (const g of [b, d]) g.traverse((o) => o.isMesh && (o.castShadow = o.receiveShadow = true));
    land.group.add(b, d);
  }
  bang() {
    this.jump = 2.6;
  }
  step(dt) {
    this.t += dt;
    this.jump = Math.max(0, this.jump - dt);
    const up = this.jump > 1.7 ? Math.sin(((2.6 - this.jump) / 0.9) * Math.PI) : 0;
    this.b.position.y = this.low[0] + up * 1.5;
    this.d.position.y = this.low[1] + up * 2.3;
    this.bot.pose(this.jump ? 'cheer' : 'wave').tick(dt);
    this.dog.pose(this.jump ? 'bow' : Math.sin(this.t * 0.4) > 0.3 ? 'sit' : 'sniff').tick(dt);
  }
}
