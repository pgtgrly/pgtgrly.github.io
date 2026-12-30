/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{clip,ease,mix,hypot}from'/remix/parts/paintbox.js';

export const BACK=130;
const LOW=5,
UP=128,
WEST=-12,
SWING=24;

const part=(z)=>clip(-z/BACK);
export const lineX=(z)=>WEST+SWING*ease(part(z));
export const lineY=(z)=>{
const t=Math.min(1.25,Math.max(-0.3,-z/BACK));
return LOW+UP*(0.55*t+0.45*t*Math.abs(t));
};

export const LINE=`
float lineX(float z) { float t = clamp(-z / ${BACK}., 0., 1.); return ${WEST}. + ${SWING}. * t * t * (3. - 2. * t); }
float lineY(float z) { float t = clamp(-z / ${BACK}., -.3, 1.25); return ${LOW}. + ${UP}. * (.55 * t + .45 * t * abs(t)); }
`;


const MANY=520,
table=[];
let far=0;
for(let i=0;i<=MANY;i++){
const z=(-BACK*i)/MANY,
p=[lineX(z),lineY(z),z];
if(i)far+=hypot(p[0]-table[i-1][0],p[1]-table[i-1][1],p[2]-table[i-1][2]);
table.push([...p,far]);
}
export const LONG=far;
export const END=5.2;
export const RUN=LONG-2*END;


export function along(d){
let i=Math.min(MANY-1,Math.max(0,Math.floor((d/LONG)*MANY)));
while(i>0&&table[i][3]>d)i--;
while(i<MANY-1&&table[i+1][3]<d)i++;
const[a,b]=[table[i],table[i+1]],
long=b[3]-a[3],
k=(d-a[3])/long;
const f=[(b[0]-a[0])/long,(b[1]-a[1])/long,(b[2]-a[2])/long],
flat=hypot(f[0],f[2]);
return{
x:mix(a[0],b[0],k),
y:mix(a[1],b[1],k),
z:mix(a[2],b[2],k),
f,
r:[-f[2]/flat,0,f[0]/flat],
};
}
export const MIDDLE=LONG/2;

const WIDE=[-3.78,2.6],
SPLIT=[8,17];

export const beside=(d,side,k=1)=>
WIDE[side]*k*(1-ease((Math.abs(d-MIDDLE)/k**0.6-SPLIT[0])/(SPLIT[1]-SPLIT[0])));
export const SPLITS=[MIDDLE-SPLIT[1],MIDDLE+SPLIT[1]];


export const GORGE={from:0.185,to:0.328};
export const TUNNEL={from:0.35,to:0.416,wide:4.7,high:9.4};
export const CREST={from:0.6,to:1};

export function share(t){
let a=0,
b=LONG;
for(let i=0;i<30;i++){
const m=(a+b)/2;
if(-along(m).z/BACK<t)a=m;
else b=m;
}
return a;
}
export function onTrack(d,side,right=0,up=0){
const p=along(d),
s=beside(d,side)+right;
return[p.x+p.r[0]*s,p.y+up,p.z+p.r[2]*s];
}
