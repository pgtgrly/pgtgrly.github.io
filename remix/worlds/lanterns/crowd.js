/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */






import{clip,ease,mix,sin,cos,hypot,PI,random}from'/remix/parts/paintbox.js';
import{CLOUDS}from'./path.js';

const{exp}=Math;
const MOST={
full:{lake:3400,name:2000,near:1500,river:3600},
light:{lake:900,name:760,near:330,river:900},
};
const ROUND=170;
const BOX=[84,96,190];
const RUSH=58,
RUSHED=4.6;

const EXTRA=40;
export const howMany=(level)=>Object.values(MOST[level]).reduce((a,b)=>a+b)+EXTRA;

export const pace=(t)=>t+RUSH*(1-(1-clip(t/RUSHED))**2.2);

export function crowd(level){
const most=MOST[level],
dice=random(20261231),
rnd=(a,b)=>a+(b-a)*dice();
const total=howMany(level);

const wind={};
for(const k in most)wind[k]={n:most[k],at:new Float32Array(most[k]*6),busy:0};
const seeds=(n,f)=>{
const list=[];
for(let i=0;i<n;i++)list.push(f(i));
return list;
};
const lake=seeds(most.lake,(i)=>{

const far=i%3===0,
z=far?rnd(-215,-90):rnd(-150,58),
x=(far?rnd(-1,1)*150:rnd(-1,1)**3*60+rnd(-1,1)*62)*(1-0.2*dice());
return{
x:x+9*sin(z*0.05),
z,
start:rnd(0,1)**0.85*ROUND,
size:rnd(1.05,1.5),
seed:dice(),
swing:rnd(0.6,2.4),
side:rnd(-1,1),
up:rnd(0.86,1.2),
};
}),
near=seeds(most.near,()=>({
x:dice(),
y:dice(),
z:dice(),
size:rnd(1,1.7),
seed:dice(),
up:rnd(0.7,1.25),
})),
river=seeds(most.river,()=>{
const s=dice()**0.8;
return{
s,
a:(dice()+dice()+dice()-1.5)/1.5,
b:(dice()+dice()-1)*0.9,
size:rnd(1.2,2),
seed:dice(),
go:rnd(0.7,1.2),
};
}),
writers=seeds(most.name,()=>({
seed:dice(),
size:rnd(0.95,1.06),
a:rnd(-1,1),
b:rnd(-1,1),
c:rnd(-1,1),
wait:dice(),
}));
let title=[],
last=[],
room=null,
menu=null;

const list=new Float32Array(total*8),
deep=new Float32Array(total),
order=new Uint32Array(total),
bins=new Uint32Array(1025);
let n=0;
function put(x,y,z,size,lit,a,b,seed){
const i=n*8;
list[i]=x;
list[i+1]=y;
list[i+2]=z;
list[i+3]=size;
list[i+4]=lit;
list[i+5]=a;
list[i+6]=b;
list[i+7]=seed;
n++;
}

function stream(s){
const z=-120-640*s,
x=-10+95*s+58*sin(s*7.4+0.5)*(0.35+0.65*s);
return[x,CLOUDS[1]-22+118*s**0.8+9*sin(s*11),z,15+46*s];
}

const all={
share:1,
get n(){
return n;
},

names(first,end,free,top){
room=free;
menu=top;
title=first.slice(0,most.name);
last=end.slice(0,most.name);
},

push(eye,front,[dx,dy,dz],power,wide=0.13){
for(const k in wind)wind[k].busy=1;
gusts.push({eye:[...eye],front:[...front],d:[dx,dy,dz],power,wide,t:0});
if(gusts.length>6)gusts.shift();
},
step(dt){
for(const g of gusts)g.t+=dt;
while(gusts.length&&gusts[0].t>0.5)gusts.shift();
for(const k in wind){
const w=wind[k];
if(!w.busy)continue;
let most1=0;
const drag=exp(-1.15*dt),
at=w.at;
for(let i=0;i<at.length;i+=6){
for(let j=i;j<i+3;j++){
at[j+3]=(at[j+3]-at[j]*0.75*dt)*drag;
at[j]+=at[j+3]*dt;
}
const e=Math.abs(at[i])+Math.abs(at[i+1])+Math.abs(at[i+3])+Math.abs(at[i+4]);
if(e>most1)most1=e;
}
if(most1<0.02&&!gusts.length){
w.busy=0;
at.fill(0);
}
}
},

fill({t,u,eye,dt,keep,boat,more}){
n=0;
const T=pace(t),
[ex,ey,ez]=eye.at;

const bx=boat.x-ex,
by=boat.y+1.3-ey,
bz=boat.z-ez,
bl=hypot(bx,by,bz);
const clear=(x,y,z,size)=>{
const a=x-ex,
b=y+size/2-ey,
c=z-ez,
l=(a*bx+b*by+c*bz)/bl;
if(l<0.5||l>bl-1)return 1;
return ease(
(hypot(a-(bx*l)/bl,b-(by*l)/bl,c-(bz*l)/bl)-size*0.5)/l/0.07-1.7,
);
};
const blown=(k,i,x,y,z)=>{
const at=wind[k].at,
j=i*6;
if(dt>0)
for(const g of gusts){
if(g.t>0.22)continue;
const a=x+at[j]-g.eye[0],
b=y+at[j+1]-g.eye[1],
c=z+at[j+2]-g.eye[2],
along=a*g.front[0]+b*g.front[1]+c*g.front[2];
if(along<1)continue;
const p=a-g.front[0]*along,
q=b-g.front[1]*along,
r=c-g.front[2]*along,
off=hypot(p,q,r)/along;
if(off>g.wide*2)continue;
const f=exp(-((off/g.wide)**2))*g.power*along*dt,
away=0.55/(hypot(p,q,r)+0.02*along);
at[j+3]+=(g.d[0]+p*away)*f;
at[j+4]+=(g.d[1]+q*away)*f;
at[j+5]+=(g.d[2]+r*away)*f;
}
return j;
};
const first=(x,z)=>0.85+(hypot(x-boat.x,z-boat.z)/270)**0.7*1.5;
const lean=(k,j)=>[clip2(wind[k].at[j+3]*0.12),clip2(wind[k].at[j+5]*0.12)];


if(u<2.1){
const seen=1-ease((u-1.7)/0.4);
for(let i=0;i<most.lake*all.share;i++){
const l=lake[i];

const wave=first(l.x,l.z)+l.seed*0.4,
lit=ease((t-wave)/0.35);
let age=T-14-l.start;
if(age>0)age%=ROUND;
const a=Math.max(0,age),
rise=a<8?(a*a)/16:a-4,
y=rise*1.02*l.up;
let x=
l.x+
l.side*5*(1-exp(-a*0.05))+
l.swing*sin(T*0.17+l.seed*40)*clip(a/9)+
y*0.05,
z=l.z-y*0.42-l.swing*cos(T*0.13+l.seed*70)*clip(a/9);
const bob=a>0?0:0.05*sin(T*0.9+l.seed*50);
let size=
l.size*
seen*
ease((T-0)*9)*
(1-ease((a-ROUND+26)/24))*
(age<0?1:ease((a+0.4)/0.4));
if(size<0.02)continue;

let there=1;
if(room&&a>0){
const k=room[4]/(room[5]-z),
h=x*k,
v=room[6]+(y-room[6])*k;
const o=Math.max(Math.abs(h-room[0])/room[1],Math.abs(v-room[2])/room[3]);
there=1-(1-ease((o-0.96)/0.3))*(1-ease((u-0.1)/0.25));

const e=Math.max(Math.abs(h-menu[0])/menu[1],Math.abs(v-menu[2])/menu[3]);
size*=1-(1-ease((e-1)/0.22))*(1-ease((u-0.05)/0.1));
}

if(a===0&&z>boat.z-3&&Math.abs(x-boat.x)<4.6&&u<0.5)continue;
const j=blown('lake',i,x,y,z),
w=wind.lake.at,
[p,q]=lean('lake',j);
x+=w[j];
z+=w[j+2];
put(
x,
Math.max(-0.12,y-0.1+bob+w[j+1]),
z,
size*(0.55+0.45*there),
lit*(0.42+0.58*there),
0.05*sin(T*0.6+l.seed*90)+p,
0.05*cos(T*0.5+l.seed*60)+q,
l.seed,
);
}
}

if(u<1.05)
for(let i=0;i<title.length;i++){
const w=writers[i],
[gx,gy,gz,size]=title[i];
const sx=gx*0.9+w.a*22,
sz=gz+w.b*34+6,
wave=first(sx,sz)+w.seed*0.3,
from=wave+0.25+w.wait*0.5,
k=keep?1:clip((t-from)/2.15),
e=k*k*k*(k*(6*k-15)+10),
arc=sin(PI*e);
let x=mix(sx,gx,e)+arc*(w.a*11+9*sin(e*5+w.seed*6)),
y=mix(-0.1,gy,e**0.86)+arc*w.c*5,
z=mix(sz,gz+w.c*1.8,e)+arc*w.b*14;
const hang=e*0.1*size;
x+=hang*sin(T*0.5+w.seed*60);
y+=hang*cos(T*0.42+w.seed*80);
const j=blown('name',i,x,y,z),
o=wind.name.at,
[p,q]=lean('name',j);
put(
x+o[j],
Math.max(-0.1,y+o[j+1]),
z+o[j+2],
size*w.size*(0.8+0.2*e),
(keep?1:ease((t-wave)/0.3))*(1+0.75*e),
0.05*sin(T*0.7+w.seed*50)+p,
q,
w.seed,
);
}

const up=ease((u-0.3)/0.35)*(1-ease((u-1.72)/0.2)),
down=ease((u-3.1)/0.12)*(1-ease((u-3.62)/0.16)),
many=Math.round(most.near*all.share*Math.max(up,down*0.8));
if(many){
const cx=ex+eye.front[0]*BOX[2]*0.46,
cy=ey+eye.front[1]*BOX[2]*0.3,
cz=ez+eye.front[2]*BOX[2]*0.46;
const dawn=down>0;
for(let i=0;i<many;i++){
const l=near[i],
go=T*1.1*l.up*(dawn?-0.6:1);
const wrap=(v,c,b)=>c+(((((v-c)/b)%1)+1.5)%1)*b-b/2;
let x=wrap(l.x*BOX[0]+1.6*sin(T*0.21+l.seed*50),cx,BOX[0]),
y=wrap(l.y*BOX[1]+go,cy,BOX[1]),
z=wrap(l.z*BOX[2]-go*0.25,cz,BOX[2]);
const side=
Math.max(Math.abs(x-cx)/BOX[0],Math.abs(y-cy)/BOX[1],Math.abs(z-cz)/BOX[2])*2,
size=l.size*ease((1-side)/0.16)*ease((y+1)/2)*clear(x,y,z,l.size);
if(size<0.03)continue;
const j=blown('near',i,x,y,z),
w=wind.near.at,
[p,q]=lean('near',j);
put(
x+w[j],
y+w[j+1],
z+w[j+2],
size,
dawn?0:1,
0.09*sin(T*0.7+l.seed*90)+p,
0.09*cos(T*0.6+l.seed*60)+q,
l.seed,
);
}
}

if(u>1.3&&u<3.7){
const seen=ease((u-1.35)/0.3)*(1-ease((u-3.45)/0.2));
for(let i=0;i<most.river*all.share;i++){
const l=river[i],
s=(l.s+T*0.0011*l.go)%1,
[mx,my,mz,wide]=stream(s);
let x=mx+l.a*wide+2*sin(T*0.2+l.seed*50),
y=my+l.b*wide*0.62+1.4*sin(T*0.16+l.seed*30),
z=mz+l.a*wide*0.35;

const out=2.86-0.36*s+0.09*(l.seed-0.5),
lit=1-ease((u-out)/0.05);
const size=l.size*seen*ease(s/0.05)*ease((1-s)/0.08)*clear(x,y,z,l.size);
if(size<0.03)continue;
const j=blown('river',i,x,y,z),
w=wind.river.at,
[p,q]=lean('river',j);
put(
x+w[j],
y+w[j+1],
z+w[j+2],
size,
lit,
0.08*sin(T*0.5+l.seed*90)+p,
0.08*cos(T*0.4+l.seed*60)+q,
l.seed,
);
}
}

if(u>3.4){
const seen=ease((u-3.4)/0.15);
for(let i=0;i<last.length;i++){
const w=writers[i],
[x,,z,size]=last[i],
bob=0.03*sin(T*0.8+w.seed*70);
const j=blown('name',i,x,0,z),
o=wind.name.at;
put(
x+o[j],
-0.12*size+bob,
z+o[j+2],
size*w.size*seen,
Math.max(0.42,all.again(i,x,z)),
0.1*sin(T*0.4+w.seed*90)+0.08*w.a,
0.12*w.b+0.05*sin(T*0.33+w.seed*30),
w.seed,
);
}
for(let i=0;i<most.lake*0.3*all.share;i++){
const l=lake[i];
put(
l.x*1.35,
-0.13+0.03*sin(T*0.8+l.seed*70),
l.z,
l.size*seen,
0.7*all.again(i,l.x*1.35,l.z),
0.16*(l.seed-0.5)+0.05*sin(T*0.4+l.seed*60),
0.2*l.side*0.5,
l.seed,
);
}
}
more(put);
return n;
},

sort(eye,data){
const[fx,fy,fz]=eye.front,
[x,y,z]=eye.at;
let m=0,
most1=1;
for(let i=0;i<n;i++){
const j=i*8,
d=(list[j]-x)*fx+(list[j+1]-y)*fy+(list[j+2]-z)*fz;
deep[i]=d;
if(d>most1)most1=d;
}
bins.fill(0);
const k=1023/Math.log(1+most1);
for(let i=0;i<n;i++){
if(deep[i]<0.9)continue;
bins[1023-Math.floor(Math.log(1+deep[i])*k)+1]++;
m++;
}
for(let i=1;i<1025;i++)bins[i]+=bins[i-1];
for(let i=0;i<n;i++)
if(deep[i]>=0.9)order[bins[1023-Math.floor(Math.log(1+deep[i])*k)]++]=i;
for(let i=0;i<m;i++){
const a=order[i]*8,
b=i*8;
for(let j=0;j<8;j++)data[b+j]=list[a+j];
}
return m;
},
};
const gusts=[];
const clip2=(v)=>Math.max(-0.7,Math.min(0.7,v));
return all;
}
