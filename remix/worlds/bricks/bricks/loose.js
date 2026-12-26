/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{hop}from'./flight.js';
import{now,time}from'./now.js';
import{changed}from'./support.js';

export const loose=[];
const homes=(S)=>(S.homes||=new Map());


export function move(S,b,p,q,{g=0}={}){
const H=homes(S);
if(!H.has(b))
H.set(b,{
p:[...S.P.subarray(b*3,b*3+3)],
q:[...S.Q.subarray(b*4,b*4+4)],
g:S.G[b],
up:S.up[b],
spare:S.spare[b],
});
S.P.set(p,b*3);
S.Q.set(q,b*4);
S.G[b]=g;
S.up[b]=p[1];
S.spare[b]=0;
S.movers=null;
changed(S);
}
export const homeOf=(S,b)=>S.homes?.get(b);
export const forget=(b)=>{
const i=loose.findIndex((l)=>l.b===b);
if(i>=0)loose.splice(i,1);
};

export function leave(S,b,p,q){
move(S,b,p,q);
forget(b);
loose.push({S,b,at:time.value});
}

export function goHome(S,b,how){
forget(b);
const h=homeOf(S,b);
if(!h)return;
if(how)hop(b,how);
S.P.set(h.p,b*3);
S.Q.set(h.q,b*4);
S.G[b]=h.g;
S.up[b]=h.up;
S.spare[b]=h.spare;
S.homes.delete(b);
S.movers=null;
changed(S);
now.moved=true;
}

export function tidy(S){
for(const b of[...homes(S).keys()])goHome(S,b);
}
