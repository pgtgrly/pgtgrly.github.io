/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{V}from'/remix/parts/kit/geo.js';
import{smooth}from'/remix/parts/kit/shape.js';
const Q=[V(),V(),V(),V()],
Z=V();
export class Sign{

constructor(el,s){
this.el=el;
this.frame=el.parentElement;
this.host=el.closest('.stop');
Object.assign(this,{rx:0,ry:0,px:90,pad:0.4},s);
}


corners(){
const c=Math.cos(this.ry),
s=Math.sin(this.ry),
cx=Math.cos(this.rx),
sx=Math.sin(this.rx),
hw=this.W/this.px/2,
y1=this.h/2-this.pad-this.top/this.px,
y0=y1-this.eh/this.px;
const edge=(x,y)=>
V(this.at[0]+x*c+y*sx*s,this.at[1]+y*cx,this.at[2]-x*s+y*sx*c);
this.points=[edge(-hw,y1),edge(hw,y1),edge(hw,y0),edge(-hw,y0)];
}
size(){
const{el,w,h,px}=this;
this.W=Math.round((w-this.pad*2)*px);
this.H=Math.round((h-this.pad*2)*px);
el.style.width=this.W+'px';
el.style.height='auto';
let u=this.u??1;
el.style.setProperty('--u',u);


if(!this.compact&&(el.offsetHeight>this.H||el.scrollWidth>this.W+1)){
let min=0.68,
max=u;
for(let i=0;i<5;i++){
u=(min+max)*0.5;
el.style.setProperty('--u',u);
if(el.offsetHeight>this.H||el.scrollWidth>this.W+1)max=u;
else min=u;
}
el.style.setProperty('--u',min);
}
this.full=el.offsetHeight;
this.eh=Math.min(this.H,this.full);
this.top=this.mid===false?0:Math.max(0,(this.H-this.full)/2);
this.travel=this.full-this.eh;
const{frame}=this;
frame.classList.toggle('lengthy',this.travel>0);
frame.style.width=this.W+'px';
frame.style.height=this.eh+'px';
this.matrix='';
frame.style.transform='';
frame.style.left=this.compact?Math.round(this.centreX-this.W/2)+'px':'';
frame.style.top=this.compact?Math.round(this.centreY-this.eh/2)+'px':'';
if(!this.compact)this.corners();
this.offset=-1;
this.slide(this.i-0.3);
}


slide(raw){
const fraction=Math.max(0,Math.min(1,(raw-this.i+0.21)/0.46));
const offset=Math.round(fraction*this.travel);
if(this.offset===offset)return;
this.offset=offset;
this.el.style.top=offset?-offset+'px':'';
}
read(control){
if(!this.travel)return this.i;
if(!control||!this.el.contains(control))return this.i-0.22;
const app=control.closest('.apps');
const group=app&&app.offsetHeight<=this.eh-10?app:control;
let y=group.offsetHeight/2;
for(let p=group;p&&p!==this.el;p=p.offsetParent)y+=p.offsetTop;
return this.i-0.21+0.46*Math.max(0,Math.min(1,(y-this.eh/2)/this.travel));
}
fade(amount){
const opacity=Math.round(amount*1000);
if(opacity===this.alpha)return;
this.alpha=opacity;
this.frame.style.opacity=opacity/1000;
this.host.classList.toggle('on',opacity>500);
}
place(cam,W,H,u){
const k=smooth(this.from,this.from+0.22,u)*(1-smooth(this.to-0.22,this.to,u)),
{frame:el}=this;
if(this.compact){



const alpha=k>0?smooth(0.065,0.025,Math.abs(u-this.i)):0;
this.fade(alpha);
return;
}
if(k<=0.01)return this.fade(0);
let edge=0;
for(let i=0;i<4;i++){
Z.copy(this.points[i]).applyMatrix4(cam.matrixWorldInverse);
if(Z.z>-0.2)return this.fade(0);
const q=Q[i].copy(Z).applyMatrix4(cam.projectionMatrix);
edge=Math.max(edge,Math.abs(q.x));
}


const atRest=Math.abs(u-Math.round(u))<0.03;
const reveal=k*(atRest?1:smooth(1,0.97,edge));
if(!(reveal>0))return this.fade(0);
const P=Q.map((q)=>[(q.x*0.5+0.5)*W,(0.5-q.y*0.5)*H]),
[a,b,d,e]=P,
EW=this.W,
EH=this.eh;


if(
atRest&&
this.matrix&&
P.every((p,i)=>Math.hypot(p[0]-this.set[i][0],p[1]-this.set[i][1])<0.8)
)
return this.fade(reveal);
this.set=P;
const dx1=b[0]-d[0],
dx2=e[0]-d[0],
sx=a[0]-b[0]+d[0]-e[0],
dy1=b[1]-d[1],
dy2=e[1]-d[1],
sy=a[1]-b[1]+d[1]-e[1],
D=dx1*dy2-dx2*dy1;
if(!(Math.abs(D)>1e-7)||!EW||!EH)return this.fade(0);
const g=(sx*dy2-dx2*sy)/D,
h=(dx1*sy-sx*dy1)/D;
const matrix=`matrix3d(${[(b[0]-a[0]+g*b[0])/EW,(b[1]-a[1]+g*b[1])/EW,0,g/EW,(e[0]-a[0]+h*e[0])/EH,(e[1]-a[1]+h*e[1])/EH,0,h/EH,0,0,1,0,a[0],a[1],0,1].map((v)=>v.toFixed(8)).join()})`;
if(this.matrix!==matrix){
this.matrix=matrix;
el.style.transform=matrix;
}
this.fade(reveal);
}
}
