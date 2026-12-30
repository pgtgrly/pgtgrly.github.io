/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{clip,ease,mix}from'/remix/parts/paintbox.js';


const WAY=[
[0,[0,2.1,70],[0,3.6],0.55],
[0.16,[0,5,58],[0,6],0.56],
[0.42,[2,19,-16],[4,9],0.6],
[0.62,[8,34,-58],[-10,17],0.6],
[1,[4,64,-96],[0,9],0.55],
[1.36,[-10,112,-120],[-16,15],0.6],
[1.62,[-18,160,-136],[-7,9],0.6],
[2,[-14,196,-140],[2,-4.5],0.55],
[2.4,[10,203,-196],[12,-6],0.57],
[2.7,[34,196,-232],[15,-3],0.57],
[3,[40,197,-236],[11,1.5],0.55],
[3.3,[34,176,-170],[9,-16],0.6],
[3.58,[18,96,-20],[6,-17],0.6],
[3.8,[3,48,76],[-4,-18],0.57],
[4,[0,34,104],[-7,-17.5],0.55],
];
export const CLOUDS=[118,176];


export function through(list,u,pick,still=()=>false){
let i=0;
while(i<list.length-2&&u>list[i+1][0])i++;
const a=list[i],
b=list[i+1],
long=b[0]-a[0],
k=clip((u-a[0])/long);
const slope=(n)=>{
const l=list[n-1],
r=list[n+1];
return!l||!r||still(list[n])?0:(pick(r)-pick(l))/(r[0]-l[0]);
};
const p=pick(a),
q=pick(b),
s=slope(i)*long,
t=slope(i+1)*long,
k2=k*k,
k3=k2*k;
return(2*k3-3*k2+1)*p+(k3-2*k2+k)*s+(3*k2-2*k3)*q+(k3-k2)*t;
}

const along=(u,pick)=>through(WAY,u,pick,(w)=>Number.isInteger(w[0]));
export function way(u,aspect){
const at=[0,1,2].map((i)=>along(u,(w)=>w[1][i]));
const turn=(along(u,(w)=>w[2][0])*Math.PI)/180,
lift=(along(u,(w)=>w[2][1])*Math.PI)/180;
const front=[Math.sin(turn)*Math.cos(lift),Math.sin(lift),-Math.cos(turn)*Math.cos(lift)];

const wide=clip((aspect-0.6)/0.9);
return{at,look:at.map((v,i)=>v+front[i]),high:along(u,(w)=>w[3])*mix(1,0.86,wide)};
}
export const near=(u,a,b,edge=0.12)=>ease((u-a)/edge)*ease((b-u)/edge);
