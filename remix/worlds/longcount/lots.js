/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{V,join}from'/remix/parts/kit/geo.js';

const GAP=900,
WIDE=2.4;


export function sorted(g,cuts,box){
const I=new Uint32Array(cuts.flat().reduce((n,c)=>n+c.length,0));
let n=0;
g.userData.cuts=cuts.map((pieces)=>
pieces.map((c)=>{
I.set(c,n);
n+=c.length;
return[n-c.length,c.length];
}),
);
g.userData.box=box;
g.setIndex(new T.BufferAttribute(I,1));
return g;
}

export function room(g,corners,pad=0.1){
const p=g.attributes.position.array,
lo=[1e9,1e9,1e9],
hi=[-1e9,-1e9,-1e9];
for(let i=0;i<corners.length;i++)
for(let k=0,at=corners[i]*3;k<3;k++){
const v=p[at+k];
if(v<lo[k])lo[k]=v;
if(v>hi[k])hi[k]=v;
}
return[...lo.map((v,k)=>(v+hi[k])/2),...lo.map((v,k)=>(hi[k]-v)/2+pad)];
}

const chain=(lists,on=[])=>{
const out=new Uint32Array(lists.reduce((n,I)=>n+I.length,0));
let n=0;
lists.forEach((I,k)=>{
for(let i=0,by=on[k]??0;i<I.length;i++)out[n++]=I[i]+by;
});
return out;
};

export function pieces(list,sort=null){
const way=(g)=>{
g.computeBoundingBox();
return sort(g.boundingBox.getCenter(V()));
};
if(sort)
list=list
.map((g)=>[way(g),g])
.sort((a,b)=>a[0]-b[0])
.map(([,g])=>g);
const full=[],
plain=[];
let n=0;
for(const g of list){
full.push(chain([g.index.array],[n]));
plain.push(g.userData.plain?chain([g.userData.plain],[n]):full.at(-1));
n+=g.attributes.position.count;
}
const all=join(list);
if(!sort)return sorted(all,[[chain(full)],[chain(plain)]],room(all,all.index.array));
return sorted(
all,
[full,plain],
full.flatMap((c)=>room(all,c)),
);
}

export const strips=(rest)=>(v)=>Math.floor(v.x/WIDE)*100+v[rest];


export function plainer(g,cell){
const p=g.attributes.position.array,
I=g.index.array,
[x,y,z,w,h,d]=room(g,I,0),
n=[w,h,d].map((v)=>Math.ceil((v*2)/cell)+2),
seen=new Int32Array(n[0]*n[1]*n[2]).fill(-1),
k=(v,from)=>Math.round((v-from)/cell),
to=(i)=>{
const at=(k(p[i*3],x-w)*n[1]+k(p[i*3+1],y-h))*n[2]+k(p[i*3+2],z-d);
return seen[at]<0?(seen[at]=i):seen[at];
},
out=[];
for(let i=0;i<I.length;i+=3){
const a=to(I[i]),
b=to(I[i+1]),
c=to(I[i+2]);
if(a!==b&&b!==c&&c!==a)out.push(a,b,c);
}
return out;
}

export const whole=(g,cell=0,still=true)=>{
const all=g.index.array;
return sorted(g,[[all],...(cell?[[plainer(g,cell)]]:[])],still?room(g,all,0.2):null);
};

export const front=(g,I)=>{
const N=g.attributes.normal.array,
z=(i)=>N[I[i]*3+2],
out=[];
for(let i=0;i<I.length;i+=3)
if(Math.max(z(i),z(i+1),z(i+2))>-0.35)out.push(I[i],I[i+1],I[i+2]);
return out;
};

export function grid(across,cols,rows){
const out=new Uint32Array((rows.length-1)*(cols.length-1)*6);
let n=0;
for(let j=1;j<rows.length;j++)
for(let i=1;i<cols.length;i++){
const a=rows[j-1]*(across+1)+cols[i-1],
b=rows[j]*(across+1)+cols[i-1],
on=cols[i]-cols[i-1];
out[n++]=a;
out[n++]=a+on;
out[n++]=b;
out[n++]=a+on;
out[n++]=b+on;
out[n++]=b;
}
return out;
}
export const every=(n,by)=>[...Array(Math.ceil(n/by)).keys()].map((i)=>i*by).concat(n);


export function lots(g,list){
const by=new Map(),
r=g.boundingSphere??(g.computeBoundingSphere(),g.boundingSphere);
for(const m of list){
const k=Math.floor(m.elements[12]/WIDE);
by.has(k)?by.get(k).push(m):by.set(k,[m]);
}
return[...by.values()].map((own)=>{
const B=new T.Box3(),
S=new T.Sphere(),
c=V(),
h=V();
for(const m of own)B.union(S.copy(r).applyMatrix4(m).getBoundingBox(new T.Box3()));
B.getCenter(c);
B.getSize(h).multiplyScalar(0.5).addScalar(0.1);
return{own,box:[...c,...h]};
});
}


const F=new T.Frustum(),
M=new T.Matrix4(),
hidden=[];
const outside=(b,o)=>{
for(const{normal:n,constant:c}of F.planes)
if(
n.x*b[o]+
n.y*b[o+1]+
n.z*b[o+2]+
c+
Math.abs(n.x)*b[o+3]+
Math.abs(n.y)*b[o+4]+
Math.abs(n.z)*b[o+5]<
0
)
return true;
return false;
};
const mid=V();

function plainness({matrixWorld,geometry:g},cuts,eye,px){
if(!g.userData.step)return px?0:cuts.length-1;
if(!px)return 1;
const near=mid.setFromMatrixPosition(matrixWorld).distanceTo(eye)-g.userData.reach,
dots=(g.userData.step*matrixWorld.getMaxScaleOnAxis()*px)/Math.max(near,0.5);
return Math.min(cuts.length-1,Math.max(0,Math.floor(Math.log2(2.6/dots))));
}
export function see(list,view,wear,eye,px){
for(const m of list){
const g=m.geometry,
{cuts}=g.userData,
box=m.userData.box??g.userData.box;
m.material=wear(m);
if(!cuts||!m.visible)continue;


const cut=cuts[plainness(m,cuts,eye,px)];
const{ranges,runs,coat}=(m.userData.visibleParts??={ranges:[],runs:[],coat:[]});
runs.length=0;
F.setFromProjectionMatrix(M.multiplyMatrices(view,m.matrixWorld));
cut.forEach(([start,count],i)=>{
if(!count||(box&&outside(box,i*6)))return;
const last=runs.at(-1);
if(last&&start-last.start-last.count<GAP)last.count=start+count-last.start;
else{
const span=(ranges[runs.length]??={start,count,materialIndex:0});
span.start=start;
span.count=count;
runs.push(span);
}
});
if(!runs.length){
m.visible=false;
hidden.push(m);
}else if(runs.length===1){
g.setDrawRange(runs[0].start,runs[0].count);
g.groups.length=0;
}else{
g.groups=runs;
g.setDrawRange(0,Infinity);
coat[0]=m.material;
m.material=coat;
}
}
}
export const unsee=()=>{
for(const m of hidden)m.visible=true;
hidden.length=0;
};
