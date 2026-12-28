/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import*as T from'/remix/parts/kit/three.min.js';

const PATCH=170,
SLACK=45,
VERY=5.5,
WELL=2.2,
HARDLY=0.9;


export function net(across,along){
const g=new T.BufferGeometry(),
uv=[],
index=[],
w=across.length;
along.forEach((v,j)=>{
across.forEach((u,i)=>{
uv.push(u,v);
const a=j*w+i;
if(i<w-1&&j<along.length-1)index.push(a,a+w,a+1,a+1,a+w,a+w+1);
});
});
g.setIndex(index);
g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array((uv.length/2)*3),3));
return g;
}



export function crowd({usual,fine=usual,plain=usual,dark=plain},layout,list,material){
const group=new T.Group(),
patches=new Map();
for(const row of list){
const key=`${Math.floor(row[0]/PATCH)} ${Math.floor(row[1]/PATCH)}`;
if(!patches.has(key))patches.set(key,[]);
patches.get(key).push(row);
}
for(const rows of patches.values())group.add(patch({fine,usual,plain,dark},layout,rows,material));
return group;
}

const where=new T.Vector3();
function patch(shapes,layout,rows,material){
const count=rows.length,
attributes=[],
ball=new T.Box3().setFromPoints(rows.map((r)=>new T.Vector3(...r))).getBoundingSphere(new T.Sphere());
ball.radius+=SLACK;
let first=0;
for(const[name,size]of layout){
const a=new Float32Array(rows.length*size);
rows.forEach((row,i)=>a.set(row.slice(first,first+size),i*size));
attributes.push([name,new T.InstancedBufferAttribute(a,size)]);
first+=size;
}
const made=new Map(),
dress=(shape)=>{
if(!made.has(shape)){
const g=new T.InstancedBufferGeometry();
g.index=shape.index;
for(const[name,a]of[...Object.entries(shape.attributes),...attributes])g.setAttribute(name,a);
g.instanceCount=count;
g.boundingSphere=ball;
made.set(shape,g);
}
return made.get(shape);
};
const mesh=new T.Mesh(dress(shapes.usual),material);


mesh.release=()=>{
for(const g of made.values())g.dispose();
made.clear();
};

mesh.fit=(eye,dots,dark)=>{
const e=mesh.matrixWorld.elements,
big=Math.hypot(e[0],e[1],e[2]),
k=
dots(where.copy(ball.center).applyMatrix4(mesh.matrixWorld).distanceTo(eye)-ball.radius*big)*
big;
mesh.geometry=dress(
dark||k<HARDLY?shapes.dark:k>VERY?shapes.fine:k>WELL?shapes.usual:shapes.plain,
);
};
return mesh;
}
