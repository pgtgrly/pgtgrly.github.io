/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{Sheet}from'./fold.js';

const HALF=Math.SQRT1_2,
OUT=0.99;
const flat=()=>new Sheet(-1,45),
both=(f)=>[1,-1].forEach(f);


const across=(o,y,way)=>o.beyond([0,y*2],[-1,y],[1,y],way),
down=(o,x,way)=>o.beyond([x*2,0],[x,-1],[x,1],way),

corners=(o,w,h,c,way=-1)=>
both((i)=>both((j)=>o.beyond([i*w,j*h],[i*(w-c),j*h],[i*w,j*(h-c)],way)));


const round=(s,list,tag='round')=>
s.step((o)=>{
for(const[x,a]of list)
both((q)=>o.beyond([q*OUT,0],[q*x,0],[q*x,1],-1,'over',a,tag));
});


function framed(w,h,[top,side],c){
const s=flat(),
roll=(cut,at,hem)=>(o)=>both((q)=>HALF-at>hem+0.02&&cut(o,q*(at+hem),1));
if(HALF-h>top+0.02)s.step(roll(across,h,top));
s.step((o)=>both((q)=>across(o,q*h,1)));
if(HALF-w>side+0.02)s.step(roll(down,w,side));
s.step((o)=>both((q)=>down(o,q*w,1)));
return s.step((o)=>corners(o,w,h,c));
}

export const CAST={

botch:()=>
round(framed(0.6,0.5,[0.115,0.107],0.15),[
[0.44,11],
[0.2,8],
]),
tummy:()=>
round(framed(0.4,0.46,[0.12,0.13],0.2),[
[0.22,14],
[0.08,9],
]),

pad(){
const s=new Sheet(1,45);
s.step((o)=>corners(o,HALF,HALF,0.42));
return s.step((o)=>o.fold([0,0.05],[-1,0.02],[1,0.02],-1));
},

strip(){
const s=flat();
s.step((o)=>both((q)=>down(o,q*0.4,1)));
s.step((o)=>both((q)=>down(o,q*0.12,1)));
return s.step((o)=>o.beyond([0,0.7],[-0.5,-0.12],[0.5,0.22],-1));
},

cup(){
const s=new Sheet(-1),
rim=2-Math.SQRT2,
foot=0.1716;
s.step((o)=>o.fold([0,-OUT],[-1,0],[1,0],1));
for(const q of[1,-1])s.step((o)=>o.beyond([q,0],[q*foot,0],[q*(1-rim),rim],1));
return s.step((o)=>o.fold([0,-OUT],[-1,rim],[1,rim],1).fold([0,OUT],[-1,rim],[1,rim],-1));
},

coat(){
const s=new Sheet(-1);
s.step((o)=>both((q)=>o.beyond([q,0],[0,1],[q*0.4142,0],1)));
s.step((o)=>o.beyond([0,1],[-1,0.42],[1,0.42],-1));
s.step((o)=>o.beyond([0,-1],[-1,-0.42],[1,-0.42],-1));
return round(s,[
[0.2,12],
[0.07,9],
]);
},

ear(){
const s=new Sheet(1);
s.step((o)=>both((q)=>o.beyond([q,0],[0,-1],[q*0.42,0],-1)));
s.step((o)=>o.beyond([0,-1],[-1,-0.66],[1,-0.66],-1));
return s.step((o)=>o.beyond([0,1],[-1,0.36],[1,0.2],1));
},
fetch:()=>
round(framed(0.5,0.42,[0.09,0.1],0.13),[
[0.36,11],
[0.14,8],
]),
};
