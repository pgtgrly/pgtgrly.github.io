/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{at,ball,can,join,pipe,V}from'/remix/parts/kit/geo.js';
import{smooth as ease}from'/remix/parts/kit/shape.js';
import{bomb}from'/remix/parts/kit/studio.js';
import{calm}from'../trucks/materials.js';
import{truck}from'../trucks/truck.js';

const gloss=(color,roughness,more)=>
new T.MeshPhysicalMaterial({color,roughness,clearcoat:1,...more});


function face(ivory){
const eyes=[-1,1].map((s)=>{
const[side,up]=[s*0.33,0.12];
const e=ball(0.13,18,12);
e.scale(1,1.5,0.45);
e.rotateY(side);
return e.translate(
Math.sin(side)*0.97*Math.cos(up),
Math.sin(up),
Math.cos(side)*0.97*Math.cos(up),
);
});
const zig=[
[-0.34,-0.26],
[-0.2,-0.4],
[-0.07,-0.24],
[0.07,-0.42],
[0.2,-0.24],
[0.34,-0.38],
].map(([x,y])=>V(x,y,Math.sqrt(1-x*x-y*y)+0.004));
const over=(p,q)=>[p,p.clone().lerp(q,0.5).setLength(1.006),q];
const mouth=ivory.clone();
mouth.emissive=new T.Color('#ff5a1f');
mouth.emissiveIntensity=0;
return[
new T.Mesh(join(eyes),ivory),
new T.Mesh(join(zig.slice(1).map((p,i)=>pipe(over(zig[i],p),0.03,7,6))),mouth),
];
}

function mark(){
const black=gloss('#0b0b0e',0.16,{
clearcoatRoughness:0.05,
onBeforeCompile:calm,
customProgramCacheKey:()=>'black',
});
const ivory=gloss('#f4f0e6',0.3);
const shape=bomb({fine:1.5});
const g=new T.Group();
for(const[part,m]of[
['body',black],
['cap',black],
['fuse',ivory],
['star',ivory],
['crack',ivory],
]){
const o=new T.Mesh(shape[part],m);
o.castShadow=true;
if(part==='crack'){
o.rotation.set(-0.25,-0.62,0);
o.scale.setScalar(1.002);
}
g.add(o);
}
const[eyes,mouth]=face(ivory);
g.add(eyes,mouth);
return{g,ivory,mouth:mouth.material,end:shape.end.clone()};
}


export function tanker(w,h,px){
const tall=h>w;
const board=h*(tall?0.8:0.74);
const g=truck('studio',w,board,px,2);
const top=1.5+board;
const R=w*(tall?0.22:0.16);
const mid=top+R*0.96+w*(tall?0.075:0.06);
const m=mark();
m.g.position.set(0,mid,-R*1.02);
m.g.scale.setScalar(R);
const disc=(r,deep,z,mat)=>{
const o=new T.Mesh(at(can(R*r,R*r,deep,60),0,0,z,Math.PI/2),mat);
o.position.set(0,mid,-R*1.5);
o.castShadow=o.receiveShadow=true;
return o;
};
g.add(disc(1.42,0.06,0,m.ivory),disc(1.26,0.07,0.01,gloss('#ff4a12',0.24)),m.g);
const tip=V();
Object.assign(g.userData,{
roof:top,
bomb:{
R,
group:m.g,

tick(t,k,dark,size=1){
m.g.scale.setScalar(Math.max(0.001,R*size*(1+0.012*Math.sin(t*6))));
m.mouth.emissiveIntensity=k===null?dark*1.5:3*ease(0,0.1,k)*(1-ease(0.8,1,k));
},

get tip(){
return tip.copy(m.end).applyMatrix4(m.g.matrixWorld);
},
},
});
return g;
}
