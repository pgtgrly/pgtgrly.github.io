/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{write}from'/remix/parts/kit/strokes.js';
import{clamp}from'/remix/parts/kit/shape.js';
import{feed,spare}from'../mould/food.js';
import{sow}from'../mould/ground.js';
import{NEVER}from'../mould/grid.js';
import{plate}from'./plate.js';

const NARROW=420;



export function spell(text,r,many=text.length){


const narrow=r.w<NARROW,
w=write([text],{height:1,gap:narrow&&text.length<5?0.24:0.36}),
width=narrow?Math.min(0.034,0.15/w.box.w):0.034,
line=Math.min(r.h*0.105,r.w*width),
sx=(r.w-line*2)/w.box.w,
sy=Math.min(r.h-line*2,sx*(narrow?2.15:1.22)),
cx=r.x+r.w/2,
cy=r.y+r.h/2,
shape={text,bars:[],homes:[],many,on:true,rect:r};
w.letters.forEach((l,n)=>{
const home={
n,
from:null,
bars:[],
line,
x0:cx+(l.x-l.w/2)*sx-line*1.2,
x1:cx+(l.x+l.w/2)*sx+line*1.2,
y0:cy-sy/2-line,
y1:cy+sy/2+line,
mid:[cx+l.x*sx,cy-l.y*sy,l.w*sx],
};
w.strokes.forEach((s,i)=>{
if(w.of[i]!==n)return;
const q=s.map((p)=>[cx+p[0]*sx,cy-p[1]*sy]);
for(let j=1;j<q.length;j++)
home.bars.push({a:q[j-1],b:q[j],w:line,n,home,seen:NEVER});
});
const ends=home.bars.flatMap((b)=>[b.a,b.b]);
if(!ends.length)return;
home.head=ends.reduce((a,b)=>(b[1]<a[1]-2?b:a));
home.foot=ends.reduce((a,b)=>(b[1]>a[1]+2?b:a));
shape.homes.push(home);
shape.bars.push(...home.bars);
});
return shape;
}
export const there=(shape,home)=>shape.on&&home.n<shape.many;


export const plant=(shape,from=0,extra={})=>{
for(const o of shape.homes)
if(o.n>=from&&there(shape,o))
for(const e of[o.head,o.foot])
feed(plate.net,{x:e[0],y:e[1],far:260,kin:0,weight:0.4,shape,letter:o.n,...extra});
};

export const spores=(shape)=>{
for(const o of shape.homes)if(o.n%2===0||o.n===5)sow(plate.net,...(o.n%4?o.foot:o.head));
};


const off=(l,x,y)=>{
const dx=l.b[0]-l.a[0],
dy=l.b[1]-l.a[1],
k=clamp(((x-l.a[0])*dx+(y-l.a[1])*dy)/(dx*dx+dy*dy||1));
return Math.hypot(x-l.a[0]-dx*k,y-l.a[1]-dy*k);
};


export const hollow=()=>{
const{g}=plate.net,
soft=(x,y)=>
g*(1.25+0.95*Math.sin(x*0.0115+y*0.004+1)+0.45*Math.sin(x*0.031+2)),
rooms=plate.shapes
.filter((s)=>s.on&&s.homes.length)
.map((s)=>({
homes:s.homes,
x0:Math.min(...s.homes.map((o)=>o.x0)),
x1:Math.max(...s.homes.map((o)=>o.x1)),
y0:Math.min(...s.homes.map((o)=>o.y0)),
y1:Math.max(...s.homes.map((o)=>o.y1)),
}));
spare(plate.net,(x,y)=>{
const c=soft(x,y),
d=soft(y*1.3,x)*0.6;
return rooms.some(
(w)=>
x>w.x0-d&&
x<w.x1+d&&
y>w.y0-c&&
y<w.y1+c&&
!w.homes.some(
(o)=>
o.bars.some((l)=>off(l,x,y)<Math.max(o.line*1.2,g))||
(o.n%2
?Math.abs(x-o.foot[0])<g*0.75&&y>o.foot[1]
:Math.abs(x-o.head[0])<g*0.75&&y<o.head[1]),
),
);
});
};

export const touch=()=>{
const{net,top,H}=plate,
{cols,rows,g,wet,kin,x,y}=net;
for(const shape of plate.shapes)
for(const o of shape.homes){
if(o.y1<top-170||o.y0>top+H+170)continue;
if(!there(shape,o)){
o.from=null;
continue;
}
let best=null;
const j1=Math.min(rows-1,((o.y1+g)/g)|0),
i1=Math.min(cols-1,((o.x1+g)/g)|0);
for(let j=Math.max(0,((o.y0-g)/g)|0);j<=j1;j++)
for(let i=Math.max(0,((o.x0-g)/g)|0);i<=i1;i++){
const n=j*cols+i;
if(wet[n]<NEVER&&!kin[n]&&(!best||wet[n]<best.t))best={x:x[n],y:y[n],t:wet[n]};
}
if(!best)o.from=null;
else o.from??={...best,t:net.t};
}
};
