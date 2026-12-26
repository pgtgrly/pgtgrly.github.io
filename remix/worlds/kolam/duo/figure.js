/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import*as K from'../line/knot.js';
import{TAU}from'../line/knot.js';

export class Figure{
constructor(){
this.g={dots:[],bonds:[],r:[]};
this.colour=[];
this.rest=[];
this.of=new Map();
}

dot(name,x,y,r,colour){
this.of.set(name,this.g.dots.length);
this.g.dots.push([x,y]);
this.rest.push([x,y]);
this.g.r.push(r);
this.colour.push(colour);
return this;
}
bond(...names){
for(let i=1;i<names.length;i++)
this.g.bonds.push([this.of.get(names[i-1]),this.of.get(names[i]),0]);
return this;
}

ring(name,n,x,y,a,b,square,r,colour){
const P=[];
for(let i=0;i<720;i++){
const t=Math.PI/2-(i/720)*TAU,
c=Math.cos(t),
s=Math.sin(t);
P.push([
x+a*Math.sign(c)*Math.abs(c)**(2/square),
y+b*Math.sign(s)*Math.abs(s)**(2/square),
]);
}
const L=[0];
for(let i=1;i<=720;i++)
L.push(L[i-1]+Math.hypot(P[i%720][0]-P[i-1][0],P[i%720][1]-P[i-1][1]));
for(let k=0,i=0;k<n;k++){
while(L[i]<(L[720]*k)/n)i++;
this.dot(name+k,...P[i],r,colour(k/n));
}
for(let k=0;k<n;k++)this.bond(name+k,name+((k+1)%n));
return this;
}

tie(){
K.single(this.g);
return this;
}
get(name){
return this.g.dots[this.of.get(name)];
}
set(name,x,y){
const d=this.get(name);
d[0]=x;
d[1]=y;
}

group(name,{dx=0,dy=0,turn=0,x=0,y=0}){
const c=Math.cos(turn),
s=Math.sin(turn);
for(const[n,i]of this.of){
if(!n.startsWith(name))continue;
const u=this.rest[i][0]-x,
v=this.rest[i][1]-y;
this.g.dots[i][0]=x+dx+u*c-v*s;
this.g.dots[i][1]=y+dy+u*s+v*c;
}
}

draw(sketch,to,w){
const flat=(P)=>{
const out=new Array(P.length);
for(let i=0;i<P.length;i+=2)[out[i],out[i+1]]=to(P[i],P[i+1]);
return out;
};
K.petals(this.g,{step:0.3}).forEach((P,i)=>{
if(P.length)sketch.shape(flat(P),to(...this.g.dots[i]),this.colour[i]);
});
for(const L of K.draw(this.g,{step:0.14}))sketch.line(flat(L.pts),w,{closed:true,seed:3});
}
}

export function reach(a,b,l1,l2,side){
let dx=b[0]-a[0],
dy=b[1]-a[1];
const far=Math.hypot(dx,dy)||0.001,
d=Math.min(far,(l1+l2)*0.985);
dx/=far;
dy/=far;
const u=(l1*l1-l2*l2+d*d)/(2*d),
v=Math.sqrt(Math.max(0,l1*l1-u*u))*side;
return{elbow:[a[0]+dx*u-dy*v,a[1]+dy*u+dx*v],hand:[a[0]+dx*d,a[1]+dy*d]};
}

export const oval=(x,y,a,b,n=14,square=2)=>
Array.from({length:n},(_,i)=>{
const c=Math.cos((i/n)*TAU),
s=Math.sin((i/n)*TAU);
return[
x+a*Math.sign(c)*Math.abs(c)**(2/square),
y+b*Math.sign(s)*Math.abs(s)**(2/square),
];
}).flat();
export const turned=(P,x,y,turn)=>{
const c=Math.cos(turn),
s=Math.sin(turn),
out=[];
for(let i=0;i<P.length;i+=2){
const u=P[i]-x,
v=P[i+1]-y;
out.push(x+u*c-v*s,y+u*s+v*c);
}
return out;
};
