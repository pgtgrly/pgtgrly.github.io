/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{join}from'/remix/parts/kit/geo.js';

const CLOSE=16;
const eye=new T.Frustum();
const seen=new T.Matrix4();
const point=new T.Vector3();
const sun=new T.Vector3(0,1,0);
let shade=null;
let px=99;


export function look(cam,lamp,pixels){
eye.setFromProjectionMatrix(seen.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
sun.copy(lamp.position).sub(lamp.target.position).normalize();
shade=lamp.shadow.getFrustum();
px=pixels;
}
export const far=()=>px<CLOSE;


export function lean(g){
const p=g.attributes.position;
const[a,b,c]=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
const kept=[];
for(let i=0;i<g.index.count;i+=3){
const t=[0,1,2].map((k)=>g.index.getX(i+k));
a.fromBufferAttribute(p,t[0]);
b.fromBufferAttribute(p,t[1]).sub(a);
c.fromBufferAttribute(p,t[2]).sub(a);
if(b.cross(c).lengthSq()>1e-14)kept.push(...t);
}
g.setIndex(kept);
return g;
}

export function bead(n){
const g=n<20?new T.OctahedronGeometry(1):new T.IcosahedronGeometry(1,n>20?1:0);
const p=g.attributes.position;
const names=new Map();
const at=[];
const index=[];
for(let i=0;i<p.count;i++){
const name=[p.getX(i),p.getY(i),p.getZ(i)].map((v)=>Math.round(v*1e4)).join();
if(!names.has(name)){
names.set(name,names.size);
at.push(p.getX(i),p.getY(i),p.getZ(i));
}
index.push(names.get(name));
}
const out=new T.BufferGeometry();
out.setAttribute('position',new T.Float32BufferAttribute(at,3));
out.setAttribute('normal',new T.Float32BufferAttribute(at,3));
out.setIndex(index);
return out;
}

export function plain(g,simple,upto=1){
g.plain=simple;
g.upto=upto;
return g;
}


export function together(shapes){
const long=shapes.map((g)=>g.index?.count??g.attributes.position.count);
let n=0;
const parts=long.map((k)=>[(n+=k)-k,k]);
return{shape:join(shapes),parts};
}
export function choose(mesh,{near,away=near,shadow=away,awayShadow=shadow}){
const g=mesh.geometry;
mesh.onBeforeRender=()=>g.setDrawRange(...(far()?away:near));
mesh.onBeforeShadow=()=>g.setDrawRange(...(far()?awayShadow:shadow));
return mesh;
}

const fallen=(x,y,z)=>point.set(x-(sun.x*y)/sun.y,0,z-(sun.z*y)/sun.y);

export function onlyInSight(mesh,grow){
let box,corners;
const measure=()=>{
box=mesh.geometry.boundingBox.clone().expandByVector(grow);
box.min.y=0;
corners=[];
for(const x of[box.min.x,box.max.x])
for(const y of[box.min.y,box.max.y])for(const z of[box.min.z,box.max.z])corners.push([x,y,z]);
};
const falls=()=>
eye.planes.every((plane)=>
corners.some(
(c)=>plane.distanceToPoint(point.set(...c))>0||plane.distanceToPoint(fallen(...c))>0,
),
);
mesh.intersectsFrustum=(f)=>{
if(!box)measure();
return f.intersectsBox(box)&&(f!==shade||falls());
};
return mesh;
}


export function shadowInSight(mesh){
const ball=new T.Sphere();
mesh.intersectsFrustum=(f)=>{
if(!f.intersectsObject(mesh))return false;
if(f!==shade)return true;
const{center:c,radius:r}=ball.copy(mesh.geometry.boundingSphere).applyMatrix4(mesh.matrixWorld);
const long=r/sun.y;
return eye.planes.every(
(plane)=>
plane.distanceToPoint(c)>-r||plane.distanceToPoint(fallen(c.x,Math.max(0,c.y),c.z))>-long,
);
};
return mesh;
}


export function fewerSides(limbs,sizes){
const{g,mesh}=limbs;
const parts=[];
const[at,end,index]=[[],[],[]];
for(const[sides,rings]of sizes){
const first=at.length/3;
const from=index.length;
const wide=sides<7?Math.PI/sides/Math.sin(Math.PI/sides):1;
for(let j=0;j<=rings*2+1;j++){
const top=j>rings;
const f=(((top?j-rings-1:j-rings)/rings)*Math.PI)/2;
for(let i=0;i<=sides;i++){
const q=(i/sides)*Math.PI*2;
at.push(Math.cos(q)*Math.cos(f)*wide,Math.sin(q)*Math.cos(f)*wide,Math.sin(f));
end.push(top?1:0);
}
}
const last=rings*2;
for(let j=0;j<=last;j++)
for(let i=0;i<sides;i++){
const p=first+j*(sides+1)+i;
const q=p+sides+1;
if(j<last)index.push(p+1,q+1,q);
if(j)index.push(p,p+1,q);
}
parts.push([from,index.length-from]);
}
g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(at.length),3));
g.setAttribute('normal',new T.Float32BufferAttribute(at,3));
g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array((at.length/3)*2),2));
g.setAttribute('iT',new T.Float32BufferAttribute(end,1));
g.setIndex(index);
const[near,away,awayShadow]=parts;
choose(mesh,{near,away,awayShadow});

const add=limbs.add.bind(limbs);
limbs.add=(a,b,ra,rb,...rest)=>{
const r=Math.max(ra,rb);
if(far()&&r<0.05&&(r*2+a.distanceTo(b))*px<1)return;
add(a,b,ra,rb,...rest);
};
return limbs;
}


export function fewerRings(birds){
const{geometry:g}=birds.mesh;
const near=[...g.index.array];
const ROUND=8;
const RINGS=10;
const body=(RINGS-1)*ROUND*6;
const away=near.slice(body);
const kept=[0,3,6,9];
for(let k=1;k<kept.length;k++)
for(let i=0;i<ROUND;i+=2){
const a=kept[k-1]*(ROUND+1)+i;
const b=kept[k]*(ROUND+1)+i;
away.push(a,b,a+2,a+2,b,b+2);
}
g.setIndex(near.concat(away));
choose(birds.mesh,{near:[0,near.length],away:[near.length,away.length]});
return birds;
}
