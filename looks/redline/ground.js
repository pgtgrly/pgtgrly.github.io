/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{seenBy}from'./eye.js';


export function net(tube,{from,to,step,high=()=>0,level=2,fine=1,thick=1}){
const see=seenBy(tube.eye);
const small=step/fine;
const line=(points)=>points.reduce((a,b)=>(tube.wire(a,b,level,{thick}),b));
const row=(n)=>Array.from({length:n+1},(_,i)=>i);
const[across,along]=[0,1].map((i)=>Math.round((to[i]-from[i])/small));
for(let x=from[0];x<=to[0]+1e-6;x+=step)
line(row(along).map((i)=>see([x,high(x,from[1]+i*small),from[1]+i*small])));
for(let z=from[1];z<=to[1]+1e-6;z+=step)
line(row(across).map((i)=>see([from[0]+i*small,high(from[0]+i*small,z),z])));
}


export function dice(seed){
let s=(seed*7919)%2147483647;
return()=>(s=(s*16807)%2147483647)/2147483647;
}


export function stars(many,seed=1){
const chance=dice(seed);
return Array.from({length:many},()=>{
const[turn,up]=[chance()*6.2832,chance()*1.9-0.75];
const flat=Math.sqrt(1-Math.min(0.98,up*up));
return{
at:[Math.sin(turn)*flat*400,up*400,Math.cos(turn)*flat*400],
level:chance()<0.12?3:chance()<0.35?2:1,
};
});
}
export function shine(tube,list){
const see=seenBy({...tube.eye,at:[0,0,0]});
for(const{at,level}of list)tube.point(see(at),level);
}
