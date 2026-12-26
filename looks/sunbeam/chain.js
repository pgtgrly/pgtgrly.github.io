/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{between,dice}from'./draw.js';




export function chain(points,start,{pace=0.2,sooner=0.9,far=100}={}){
const left=new Set(points.keys()),
lit=[{i:start,t:0,from:start}];
left.delete(start);
let edge=[start],
t=0,
wait=pace;
while(left.size&&edge.length){
const next=[];
for(const i of edge)
for(const wish of[0,between(i*3.7,0.3,1)*far]){
let best=-1,
off=Infinity;
for(const j of left){
const d=Math.abs(Math.hypot(points[j][0]-points[i][0],points[j][1]-points[i][1])-wish);
if(d<off)[best,off]=[j,d];
}
if(best<0)break;
left.delete(best);
next.push(best);
lit.push({i:best,t:t+wait*(0.7+dice(best)*0.6),from:i});
}
t+=wait;
wait*=sooner;
edge=next;
}
return lit.sort((a,b)=>a.t-b.t);
}
