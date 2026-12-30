/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{sin,clip,ease}from'/remix/parts/paintbox.js';

export function things(T,q){
let list=[],
e0=null;
const o={
from(eye){
e0=eye;
list=[];
},

at:(px,py,z)=>e0.under(px,py,z),
metre:(z)=>(e0.z-z)/e0.F,

add(name,px,py,z,size,how={}){
const[x,y]=e0.under(px,py,z);
return o.stand(name,x,y,z,size*o.metre(z),{big:Math.max(1.5,size*2.8),...how});
},
stand(name,x,y,z,m,how={}){
const it={q:name,x,y,z,m,how};
list.push(it);
return it;
},
draw(t){
for(const p of list){
const how=p.how;
if(how.mirror!==undefined)how.tint[0]=T.e.py(p.y,p.z)+how.mirror;

const aside=how.part?how.part*ease(clip((13-T.e.z+p.z)/10)):0;
T.put(
q[p.q],
how.drift===undefined?p.x+aside*4.6:p.x+sin(t*0.05+how.drift)*3,
p.y,
p.z,
p.m,
how,
);
}
},
};
return o;
}
