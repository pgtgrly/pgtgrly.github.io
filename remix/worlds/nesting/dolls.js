/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{curve,lengths,turned,SKIN,CUT,HOLLOW}from'./lathe.js';

export const HEAD=0.42;
const LIP=0.05;


export function outline({head,belly,seam,foot,slim=0.8,chin=1}){
const h=head,
neck=-1.8*h*chin,
drop=0.27*(belly-slim*h)+0.2*h,
full=neck-drop*2.1,
low=Math.min(full-0.02*belly,seam-(seam-foot)*0.12);
const line=curve(
[
[0,0],
[0.48*h,-0.115*h],
[0.86*h,-0.46*h],
[h,-0.96*h],
[0.93*h,-1.42*h*chin],
[slim*h,neck],
[slim*h+(belly-slim*h)*0.42,neck-drop*0.42],
[slim*h+(belly-slim*h)*0.82,neck-drop*1.05],
[belly*0.985,full],
[belly,(full+low)/2],
[belly*0.985,low],
[belly*0.9,foot+(low-foot)*0.36],
[belly*0.74,foot],
],
belly>20?Math.max(6,belly/26):belly/7,
);
const long=lengths(line),
at=line.findIndex(([,y],i)=>i>4&&y<=neck+1e-6),
toNeck=long[at],
all=long.at(-1);
const v=(s)=>(s<toNeck?(s/toNeck)*HEAD:HEAD+((s-toNeck)/(all-toNeck))*(1-HEAD));
const points=line.map(([r,y],i)=>[r,y,v(long[i])]);
return{
points,
neck,
full,
head:h,
belly,
seam,
foot,

room:{head:{r:h,high:toNeck},belly:{r:belly,high:all-toNeck}},

down(y){
const i=Math.max(
1,
points.findIndex((p,j)=>j>2&&p[1]<=y),
),
a=line[i-1],
b=line[i],
t=(a[1]-y)/(a[1]-b[1]||1);
const s=long[i-1]+t*(long[i]-long[i-1]);
return s<toNeck?s:s-toNeck;
},

spot(part,x,s){
const l=part==='head'?s:s+toNeck,
i=Math.max(
1,
long.findIndex((q)=>q>=l),
),
a=line[i-1],
b=line[i],
t=(l-long[i-1])/(long[i]-long[i-1]||1),
r=a[0]+(b[0]-a[0])*t,
turn=x/(part==='head'?h:belly),
flat=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
return{
r,
turn,
at:[r*Math.sin(turn),a[1]+(b[1]-a[1])*t,r*Math.cos(turn)],
tip:Math.asin((b[0]-a[0])/flat),
};
},
wide(y){
const i=Math.max(
1,
points.findIndex((p,j)=>j>2&&p[1]<=y),
),
a=line[i-1],
b=line[i];
return a[0]+((a[1]-y)/(a[1]-b[1]||1))*(b[0]-a[0]);
},
};
}



export function halves(line,around,wall=0.075,niche=null){
const{seam,belly}=line,
points=niche?niche.rows(line.points):line.points,
w=belly*wall,
thin=Math.min(1.5,belly*0.015),
lip=belly*LIP*1.6;
let cut=points.findIndex(([,y],i)=>i>4&&y<=seam);
const a=points[cut-1],
b=points[cut],
t=(a[1]-seam)/(a[1]-b[1]);
const edge=a.map((q,i)=>q+(b[i]-q)*t);
const move=([r,y,v])=>[r,y-seam,v];
const over=[...points.slice(0,cut),edge].map(move),
under=[edge,...points.slice(cut)].map(move);
const inside=(list,dy)=>list.map(([r,y])=>[Math.max(0,r-w),y+dy,(y*1)/belly]);
const rim=edge[0];
const upper=turned(
[
{kind:SKIN,points:over},
{kind:SKIN,points:[[rim,0,edge[2]],[rim-thin,-thin,edge[2]]]},
{kind:CUT,points:[[rim-thin,-thin,0],[rim-w*0.45,-thin,0.08]]},
{kind:HOLLOW,points:[[rim-w*0.45,-thin,0],[rim-w*0.45,lip,lip/belly]]},
{kind:CUT,points:[[rim-w*0.45,lip,0],[rim-w,lip,0.08]]},
{kind:HOLLOW,points:inside(over.slice(2).reverse(),0).filter((p)=>p[1]>lip)},
],
around,
niche&&((r,y)=>niche.half(r,y+seam)),
);
const foot=under.at(-1);
const lower=turned(
[
{kind:CUT,points:[[rim-w,lip*0.9,0],[rim-w*0.55,lip*0.9,0.1]]},
{kind:CUT,points:[[rim-w*0.55,lip*0.9,0],[rim-w*0.55,0,0.2]]},
{kind:CUT,points:[[rim-w*0.55,0,0],[rim,0,0.1]]},
{kind:SKIN,points:under},
{kind:CUT,points:[[foot[0],foot[1],0.4],[0,foot[1],0]]},
{
kind:HOLLOW,
points:[
[0,foot[1]+w*1.3,0],
[Math.max(thin,foot[0]-w*2),foot[1]+w*1.3,(foot[0]-w*2)/belly],
...inside(under.slice().reverse(),0)
.filter((p)=>p[1]>foot[1]+w*2.4)
.map((p)=>[p[0],p[1],2+p[2]]),
[rim-w,lip*0.9,2+lip/belly],
],
},
],
around,
);
return{upper,lower,rim,wall:w,high:over[0][1],deep:-foot[1]};
}
