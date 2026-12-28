/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{painted}from'/remix/parts/surface.js';
import{tiles}from'/remix/parts/speller.js';
export{
FIRST,
WHOLE,
FEW,
root,
cv,
band,
$,
qs,
still,
PI,
EYE,
fail,
dot,
unit,
cross,
add,
sub,
spin,
qm,
ro,
alongX,
alongY,
qv,
mm,
persp,
view,
inverse,
};


const FIRST=tiles.filter((l)=>!l.late).map((l)=>l.i),
WHOLE=tiles.map((l)=>l.i),
FEW=Math.min(1,5/Math.max(1,tiles.length));

const root=document.documentElement,
cv=document.querySelector('canvas.sea'),
band=cv?.dataset.sea==='band',
$=(s,e=document)=>[...e.querySelectorAll(s)],
qs=new URLSearchParams(location.search),
calm=matchMedia('(prefers-reduced-motion: reduce)').matches,
still=calm||qs.has('still'),
PI=Math.PI,
EYE=10;
const fail=(e)=>{
console.info('The water could not be drawn, so the page is showing its words alone. '+e.message);
root.classList.remove('js','lit');
};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
unit=(a)=>{
const l=Math.hypot(...a)||1;
return a.map((v)=>v/l);
},
cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],
sub=(a,b)=>add(a,b,-1);
const spin=(x,y,z,a)=>{
const s=Math.sin(a/2);
return[x*s,y*s,z*s,Math.cos(a/2)];
},
qm=(a,b)=>[
a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],
a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],
a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],
a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2],
],
ro=(x,y,z)=>qm(qm(spin(0,1,0,y),spin(1,0,0,x)),spin(0,0,1,z));
const frame3=(x,y,z)=>{
const t=x[0]+y[1]+z[2];
let s;
if(t>0){
s=Math.sqrt(t+1)*2;
return[(y[2]-z[1])/s,(z[0]-x[2])/s,(x[1]-y[0])/s,s/4];
}
if(x[0]>y[1]&&x[0]>z[2]){
s=Math.sqrt(1+x[0]-y[1]-z[2])*2;
return[s/4,(y[0]+x[1])/s,(z[0]+x[2])/s,(y[2]-z[1])/s];
}
if(y[1]>z[2]){
s=Math.sqrt(1+y[1]-x[0]-z[2])*2;
return[(y[0]+x[1])/s,s/4,(z[1]+y[2])/s,(z[0]-x[2])/s];
}
s=Math.sqrt(1+z[2]-x[0]-y[1])*2;
return[(z[0]+x[2])/s,(z[1]+y[2])/s,s/4,(x[1]-y[0])/s];
};
const alongX=(d)=>{
const x=unit(d),
z=unit(cross(x,Math.abs(x[1])>0.95?[1,0,0]:[0,1,0])),
y=cross(z,x);
return frame3(x,y,z);
},
alongY=(d,a=0)=>{
const y=unit(d),
x0=unit(cross(Math.abs(y[1])>0.95?[1,0,0]:[0,1,0],y));
return qm(frame3(x0,y,cross(x0,y)),spin(0,1,0,a));
},
qv=(q,v)=>{
const c=cross(q,add(cross(q,v),v,q[3]));
return add(v,c,2);
};
const mm=(a,b)=>{
const o=new Float32Array(16);
for(let c=0;c<4;c++)
for(let r=0;r<4;r++){
let s=0;
for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];
o[c*4+r]=s;
}
return o;
},
persp=(f,a,n,z)=>{
const t=1/Math.tan(f/2);
return[t/a,0,0,0,0,t,0,0,0,0,(z+n)/(n-z),-1,0,0,(2*z*n)/(n-z),0];
},
view=(p,r,u,f)=>[
r[0],
u[0],
-f[0],
0,
r[1],
u[1],
-f[1],
0,
r[2],
u[2],
-f[2],
0,
-dot(r,p),
-dot(u,p),
dot(f,p),
1,
];
const inverse=(m)=>{
const a=Array.from({length:4},(_,r)=>[
m[r],
m[4+r],
m[8+r],
m[12+r],
...[0,1,2,3].map((k)=>(k===r?1:0)),
]);
for(let i=0;i<4;i++){
let p=i;
for(let r=i;r<4;r++)if(Math.abs(a[r][i])>Math.abs(a[p][i]))p=r;
[a[i],a[p]]=[a[p],a[i]];
const d=a[i][i];
for(let k=0;k<8;k++)a[i][k]/=d;
for(let r=0;r<4;r++)
if(r!==i){
const f=a[r][i];
for(let k=0;k<8;k++)a[r][k]-=f*a[i][k];
}
}
const o=new Float32Array(16);
for(let r=0;r<4;r++)for(let c=0;c<4;c++)o[c*4+r]=a[r][4+c];
return o;
};

const start=async()=>{
await painted();
return (["/remix/worlds/abyss/scene.js","/remix/worlds/abyss/state.js","/remix/parts/kit/shape.js","/remix/worlds/abyss/stage.js","/remix/worlds/abyss/deep.js","/remix/parts/linking.js","/remix/parts/visible.js","/remix/worlds/abyss/life.js","/remix/worlds/abyss/flesh.js","/remix/worlds/abyss/vista.js","/remix/worlds/abyss/cast.js","/remix/parts/kit/strokes.js","/remix/worlds/abyss/crew.js","/remix/worlds/abyss/moves.js","/remix/parts/marks.js","/remix/worlds/abyss/mine.js","/remix/worlds/abyss/draw.js","/remix/worlds/abyss/captions.js","/remix/worlds/abyss/sight.js","/remix/worlds/abyss/noises.js","/remix/parts/sound/page.js"].forEach(href=>{const l=document.createElement("link");l.rel="modulepreload";l.href=href;document.head.append(l)}),import('./scene.js'));
};

function go(){
if(!cv)return;
if(!innerWidth||!innerHeight||!cv.clientWidth){
addEventListener('resize',go,{once:true});
return;
}
start().catch(fail);
}
go();
