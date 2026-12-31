/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{write}from'/remix/parts/kit/strokes.js';
import{hypot}from'/remix/parts/paintbox.js';

export function holes(rows,{height,gap,lead,apart,middle=[0,0]}){
const{strokes,box}=write(rows,{height,gap,lead});
const out=[];
const put=(x,y)=>{

if(!out.some((q)=>hypot(q[0]-x,q[1]-y)<apart*0.62))out.push([x,y]);
};
for(const s of strokes){

let run=[s[0]];
const runs=[];
for(let i=1;i<s.length;i++){
run.push(s[i]);
const next=s[i+1];
if(!next)break;
const a=[s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]],
b=[next[0]-s[i][0],next[1]-s[i][1]];
if((a[0]*b[0]+a[1]*b[1])/(hypot(...a)*hypot(...b)||1)<0.72){
runs.push(run);
run=[s[i]];
}
}
runs.push(run);
for(const r of runs){
const far=[0];
for(let i=1;i<r.length;i++)
far.push(far[i-1]+hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]));
const long=far.at(-1),
n=Math.max(1,Math.round(long/apart));
for(let k=0;k<=n;k++){
const d=(long*k)/n;
let i=1;
while(i<r.length-1&&far[i]<d)i++;
const t=(d-far[i-1])/(far[i]-far[i-1]||1);
put(r[i-1][0]+(r[i][0]-r[i-1][0])*t,r[i-1][1]+(r[i][1]-r[i-1][1])*t);
}
}
}
return{places:out.map(([x,y])=>[x+middle[0],y+middle[1]]),box};
}
