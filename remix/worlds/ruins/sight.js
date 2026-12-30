/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{join}from'/remix/parts/kit/geo.js';
import{GATE}from'./place.js';


export const eye={cam:null,reach:100};


const WALL=[
[-29.5,29.5,33],
[-24,24,42],
[-19,19,49],
[-15,15,55],
[-48.5,48.5,13.5],
[-48.5,29.5,22],
],
DOOR=[7.2,11.6];
function behind(from,box){
if(from.z<GATE+2||box.max.z>GATE-10)return false;
let l=1e9,
r=-1e9,
low=1e9,
top=-1e9;

for(let i=0;i<8;i++){
const p=(k,bit)=>(i&bit?box.max[k]:box.min[k]),
t=(from.z-GATE)/(from.z-p('z',4)),
x=from.x+(p('x',1)-from.x)*t,
y=from.y+(p('y',2)-from.y)*t;
l=Math.min(l,x);
r=Math.max(r,x);
low=Math.min(low,y);
top=Math.max(top,y);
}
if(r>-DOOR[0]&&l<DOOR[0]&&low<DOOR[1])return false;
return WALL.some(([x0,x1,y])=>l>x0&&r<x1&&top<y);
}

const F=new T.Frustum(),
PM=new T.Matrix4();
export const inSight=(cam,box)=>
F.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)).intersectsBox(
box,
)&&!behind(cam.position,box);



export function ways(o,{close,plain,away=plain,glass=plain,reach=eye.reach,box=null}){
const g=o.geometry,
use=([from,n,copies])=>{
g.setDrawRange(from,n);
if(copies!=null)o.count=copies;
};
if(!box){
g.computeBoundingBox();
box=g.boundingBox;
}
const place=new T.Box3();
o.onBeforeRender=(r,scene,cam)=>{
place.copy(box).applyMatrix4(o.matrixWorld);
if(!inSight(cam,place))g.setDrawRange(0,0);
else use(cam!==eye.cam?glass:place.distanceToPoint(cam.position)<reach?close:away);
};
o.onBeforeShadow=()=>use(plain);
use(close);
return o;
}
export const EVERYWHERE=new T.Box3(new T.Vector3(-1e4,-1e4,-1e4),new T.Vector3(1e4,1e4,1e4));

export function versions(...shapes){
let at=0;
const from=shapes.map((g)=>{
const n=g.index?.count??g.attributes.position.count;
at+=n;
return[at-n,n];
});
return[join(shapes),...from];
}

export function spread(o){
const a=o.instanceMatrix.array,
box=new T.Box3(),
p=new T.Vector3();
for(let i=12;i<o.count*16;i+=16)box.expandByPoint(p.set(a[i],a[i+1],a[i+2]));
box.expandByScalar(1);
o.boundingSphere=box.getBoundingSphere(new T.Sphere());
o.frustumCulled=true;
return box;
}

export function crowd(o,{close,away,plain,some=1,reach}){
const n=o.count,
a=o.instanceMatrix.array,
was=a.slice(0,n*16),
step=[7919,104729,1].find((k)=>k===1||n%k);

for(let i=0;i<n;i++){
const j=(i*step)%n;
a.set(was.subarray(j*16,j*16+16),i*16);
}
return ways(o,{
close:[...close,n],
away:[...away,n],
plain:[...plain,Math.ceil(n*some)],
reach,
box:spread(o),
});
}
