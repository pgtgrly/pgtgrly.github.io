/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{Sheet,rng}from'../hand/sheet.js';
import{blown,outlines,someHand}from'./hands.js';
import{pack,picture}from'../stone/paint.js';
import{calm}from'../page.js';
import{say}from'../heard.js';

const KEY='cave hands';
const MOST=9;
const NOTHING=200;
const read=()=>{
try{
const l=JSON.parse(localStorage.getItem(KEY)??'[]');
return Array.isArray(l)?l.filter((h)=>h.length===4&&h.every(Number.isFinite)).slice(-MOST):[];
}catch{
return[];
}
};
const keep=(l)=>{
try{
localStorage.setItem(KEY,JSON.stringify(l));
}catch{

}
};
export const button=document.querySelector('.wash');
let hands=read();
export function mine({u,L,into}){
const all=[];
const discard=(both)=>{
into.remove(...both);
for(const m of both){
m.own.map.value.dispose();
m.material.dispose();
}
};
let washed=false;
const show=([k,dx,dy,seed],z)=>{
const place=L.at[k];
if(!place)return;
const[x,y,S]=[place.x+dx,place.y+dy,0.5];
const box=[x-S/2,y-S/2,S,S];
const[s,shape]=[new Sheet(340,box,seed),new Sheet(340,box,seed)];
const hand=someHand(rng(seed),{x,y:y-0.02,size:0.165,arm:0});
blown(s,hand,1.5);
for(const part of outlines(hand))shape.fill(part,1,0.003);

const under=picture(u,pack([shape,shape,shape,shape]),box,19);
under.material.blendSrc=NOTHING;

const paint=picture(u,pack([s],[1]),box,20);
for(const m of[under,paint])m.own.from.value.set(x,y,z);
into.add(under,paint);
all.push([under,paint]);
};
hands.forEach((h)=>show(h,9));
if(button){
button.hidden=!hands.length;
button.onclick=()=>{
hands=[];
keep(hands);
washed=true;
button.hidden=true;
say('water');
};
}
return{

add(x,y){
const k=L.at.reduce((b,p,i)=>(Math.abs(p.x-x)<Math.abs(L.at[b].x-x)?i:b),0);
const h=[
k,
+(x-L.at[k].x).toFixed(3),
+(y-L.at[k].y).toFixed(3),
1+Math.floor(Math.random()*9999),
];
if(washed)while(all.length)discard(all.pop());
hands=[...hands,h].slice(-MOST);
keep(hands);
washed=false;
show(h,calm?9:0.01);
if(all.length>MOST)discard(all.shift());
if(button)button.hidden=false;
say('blow',{x});
},
step(dt){
for(const both of[...all]){
for(const{
own:{from,wash},
}of both){
if(from.value.z<9)from.value.z=from.value.z>0.5?9:from.value.z+dt*0.62;
if(washed)wash.value+=dt*1.1;
}
if(both[0].own.wash.value<1)continue;
discard(both);
all.splice(all.indexOf(both),1);
}
},
};
}
