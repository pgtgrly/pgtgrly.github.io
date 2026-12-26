/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{clamp}from'/remix/parts/kit/shape.js';


export const frame=(at,a,s,{pivot=0,spin=0}={})=>{
const f=[Math.cos(a),Math.sin(a)],
l=[-f[1],f[0]],
c=Math.cos(spin),
n=Math.sin(spin),
out=[];

const P=(ahead,left,up)=>{
const q=up-pivot,
x=ahead*c-q*n,
z=ahead*n+q*c+pivot;
return[at[0]+(f[0]*x+l[0]*left)*s,at[1]+(f[1]*x+l[1]*left)*s,at[2]+z*s];
};
const bar=(A,B,r,what)=>
out.push(
...[0,1,2].map((i)=>(A[i]+B[i])/2),
r*s,
...[0,1,2].map((i)=>(B[i]-A[i])/2),
what,
);

const limb=(points,r,what,to=r)=>{
const n=points.length-1;
for(let i=0;i<n;i++)
bar(P(...points[i]),P(...points[i+1]),r+(to-r)*((i+0.5)/n),what);
};
return{out,P,bar,limb,dab:(p,r,what)=>bar(P(...p),P(...p),r,what),f,l};
};

export const slime=(red)=>-1-clamp(red);
export const GLASS=-3;
export const GLOW=-4;


export const head=(P,[x,y,z],side,nod)=>{
const c=Math.cos(side),
s=Math.sin(side),
cn=Math.cos(nod),
sn=Math.sin(nod);
return(a,l,u)=>{
const a1=a*cn-u*sn,
u1=a*sn+u*cn;
return P(x+a1*c-l*s,y+a1*s+l*c,z+u1);
};
};

export const face=(bar,H,{ahead,up,w,h,gap,tall,r,shut,glad})=>{
const bulge=h*0.55;
bar(H(ahead-bulge,-(w-h),up),H(ahead-bulge,w-h,up),h,GLASS);
for(const e of[-1,1]){
const y=e*gap,
x=ahead+h*0.42;
if(glad){
bar(H(x,y-tall*0.5,up-tall*0.25),H(x,y,up+tall*0.3),r*0.8,GLOW);
bar(H(x,y,up+tall*0.3),H(x,y+tall*0.5,up-tall*0.25),r*0.8,GLOW);
}else if(shut)bar(H(x,y-tall*0.3,up),H(x,y+tall*0.3,up),r*0.7,GLOW);
else bar(H(x,y,up-tall*0.5),H(x,y,up+tall*0.5),r,GLOW);
}
};
