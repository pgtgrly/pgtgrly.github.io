/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';


export function levels(shapes,g=new T.BufferGeometry()){
const first=shapes[0].attributes;
for(const k in first){
const size=first[k].itemSize,
all=new Float32Array(shapes.reduce((n,s)=>n+s.attributes[k].count*size,0));
let at=0;
for(const s of shapes){
all.set(s.attributes[k].array,at);
at+=s.attributes[k].count*size;
}
g.setAttribute(k,new T.BufferAttribute(all,size));
}
const I=[];
g.spans=[];
let from=0;
for(const s of shapes){
const n=s.index?s.index.count:s.attributes.position.count,
at=I.length;
for(let i=0;i<n;i++)I.push(from+(s.index?s.index.array[i]:i));
g.spans.push([at,n]);
from+=s.attributes.position.count;
}
g.setIndex(from>65535?new T.BufferAttribute(new Uint32Array(I),1):I);
return g;
}

export function thrifty(m,level=0){
m.level=level;
m.onBeforeRender=()=>m.geometry.setDrawRange(...m.geometry.spans[m.level]);
m.onBeforeShadow=()=>
m.geometry.setDrawRange(...m.geometry.spans[m.shade??m.geometry.spans.length-1]);
return m;
}

export function pieces(g,size,make){
const P=g.attributes.position,
I=g.index.array,
bins=new Map();
for(let i=0;i<I.length;i+=3){
const k=Math.floor(P.getX(I[i])/size)+'_'+Math.floor(P.getY(I[i])/size);
(bins.get(k)||bins.set(k,[]).get(k)).push(I[i],I[i+1],I[i+2]);
}
return[...bins.values()].map((list)=>{
const h=new T.BufferGeometry(),
box=new T.Box3(),
v=new T.Vector3();
for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);
h.setIndex(new T.BufferAttribute(new Uint32Array(list),1));
for(const n of list)box.expandByPoint(v.fromBufferAttribute(P,n));
h.boundingBox=box;
h.boundingSphere=box.getBoundingSphere(new T.Sphere());
return make(h);
});
}
