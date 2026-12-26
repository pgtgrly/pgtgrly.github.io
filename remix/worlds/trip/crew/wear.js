/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{join}from'/remix/parts/kit/geo.js';
import{skin}from'../skin.js';
import{guests}from'../stage.js';


export function wear(joint,mat,pieces){
const m=new T.Mesh(join([pieces]),skin(mat,{own:1}));
m.lit=m.material;
m.frustumCulled=false;
m.casts=true;
m.name=mat;
joint.add(m);
guests.push(m);
return m;
}

export function cord(g,top){
const p=g.attributes.position,
uv=new Float32Array(p.count*2);
for(let i=0;i<p.count;i++){
const x=p.getX(i);
uv[i*2]=Math.sign(x||1)*(Math.abs(x)+(top-p.getY(i)));
uv[i*2+1]=p.getZ(i);
}
g.setAttribute('uv',new T.BufferAttribute(uv,2));
return g;
}
