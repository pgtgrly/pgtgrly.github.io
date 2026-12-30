/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{sin,clip,max,min}from'/remix/parts/paintbox.js';
import{sheet,SKIN}from'./lathe.js';
import{turn,on}from'./place.js';
import{LAYERS}from'./skins.js';
import{cell,FLOWERS}from'./atlas.js';
import{rock}from'./ten.js';

const MOST=14;

const FREE=[[1.02,0.66],[-1.02,0.66],[1.24,1.3],[-1.24,1.3],[1.1,1.98],[-1.1,1.98],[0.5,0.36],[-0.5,0.36]];

export function knocks(b){
const face=b.shape(sheet(SKIN));
const all=[];
const since=[99,99,99,99,99];
let free=0;
const flower=(d,q,size)=>{
const s=d.line.spot(q.part,q.x,q.down),
grown=clip(q.age*3.2),
k=size*(grown+0.32*sin(grown*3.14)*(1-grown));
return on(turn(s.at[0]*1.012,s.at[1]-d.line.seam,s.at[2]*1.012,k,s.turn,0,0),turn(0,0,0,1,0,q.x,-s.tip*0.9));
};
return{
since,
all,
step(dt){
for(const i in since)since[i]+=dt;
for(const q of all)q.age+=dt;
},
calm(){
since.fill(99);
for(const q of all)q.age=9;
},

lean:(i)=>(since[i]>2?0:rock(since[i],0.03,12)),

knock(i,d,x,y,words){
since[i]=0;
const{line}=d,
kind=FLOWERS[(all.length*5+i)%FLOWERS.length];
const onWords=x===undefined||(words&&y>words[0]&&y<words[1]);
let q;
if(onWords){
const[a,c]=FREE[free++%FREE.length];
q={part:'head',x:a*line.head,down:c*line.head};
}else{
const r=max(8,line.wide(-y)),
part=-y>line.neck?'head':'belly',
turnTo=Math.asin(max(-0.96,min(0.96,x/r)));
q={part,x:turnTo*(part==='head'?line.head:line.belly),down:line.down(-y)};
}
all.push({...q,i,kind,age:0});
if(all.filter((f)=>f.i===i).length>MOST)all.splice(all.findIndex((f)=>f.i===i),1);
},

draw(i,d,m,look){
const same=i===0||i===4;
for(const q of all){
if(!same&&q.i!==i)continue;
const own=q.i===i||(same&&(q.i===0||q.i===4));
const k=d.line.head/100;

const here=own&&q.i===i?q:{...q,part:'head',x:FREE[all.indexOf(q)%8][0]*d.line.head*(1+0.1*sin(q.x)),down:FREE[all.indexOf(q)%8][1]*d.line.head*(1+0.1*sin(q.down))};
b.put(face,on(m,flower(d,here,46*k)),{
layer:LAYERS.crew,
cell:cell(q.kind),
shine:0.9,
...look,
});
}
},
};
}
