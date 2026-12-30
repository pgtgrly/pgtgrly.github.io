/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{swarm}from'/remix/parts/stage/swarm.js';
import{words,lines,exactly}from'./writing.js';
import{nameRows}from'/remix/parts/words.js';
import{clip,ease,hypot,cos,sin,min,max,mix,PI}from'/remix/parts/paintbox.js';
import{SPOT}from'./wall.js';

const MOST={full:1000,light:260,still:260},
KEPT=14,
FIRST=0.42,
TEN=1.0,
ALL=1.15,
SWIM=0.55,
GATHER={full:26,light:11,still:11},
STAY=1.5,
CHAIN={full:210,light:64,still:64},
HOLE=9;
const{sqrt}=Math;
const UNIT=0.52;
const CODE=
'.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..'.split(
' ',
);
const initials=nameRows.filter(Boolean).map((row)=>row[0]);


const signal=[];
let long=2;
initials.forEach((letter,k)=>{
for(const mark of CODE[letter.charCodeAt(0)-65]??'-'){
const n=mark==='-'?3:1;
signal.push([k,long,long+n]);
long+=n+1;
}
long+=3;
});
long+=3;

export function morse(t){
const at=(t/UNIT)%long,
out=initials.map(()=>0);
for(const[k,a,b]of signal)
out[k]=max(out[k],clip((at-a)*2.4+0.4)*clip((b-at)*2.4+0.4));
return out.map((v)=>ease(v));
}

export function spots(level){
const most=MOST[level],
s=swarm({most:most+KEPT,near:0.6,turns:level==='full'?1:3});
const lit=new Float32Array(most+KEPT),
home=[new Float32Array(most+KEPT),new Float32Array(most+KEPT)],
group=new Uint8Array(most+KEPT),
rank=new Uint16Array(most+KEPT),
up=new Float32Array(most+KEPT),
called=new Float32Array(most+KEPT);
const kept=[];
let n=0,
size=0.3,
now='',
plan={},
delay=new Float32Array(most+KEPT),
first=0;

function goTo(name,places){
now=name;
const m=s.n;
s.n=n;
s.goal(places);
s.n=m;
home[0].set(s.gx);
home[1].set(s.gy);
}
const me={
s,
kept,
get n(){
return n;
},
get size(){
return size;
},
get now(){
return now;
},

layout({name,sign,last,dot,wide,sun}){
const lone=level!=='full'||!wide,
rows=wide?[nameRows.filter(Boolean).join(' ')]:nameRows;
const text=(box,gap,thick)=>{

if(!wide)return words(rows,box,{gap,thick});
const[a,b]=nameRows,
all=a.length+b.length+0.9,
one=(part,from)=>
words(
[part],
{
...box,
x:box.x-box.w/2+(box.w*(from+part.length/2))/all,
w:(box.w*part.length)/all-(box.w/all)*0.26,
},
{gap,thick},
);
return[...one(a,0),...one(b,a.length+0.9)];
};

const thick=lone?1:2;
let gap=(level!=='full'?10.6:wide?11.5:9)*dot;
let places=text(name,gap,thick);
for(let k=0;k<6&&places.length>most;k++)
places=text(name,(gap*=sqrt(places.length/most)*1.02),thick);
while(places.length>most)places.pop();
n=places.length;
size=gap*0.445;
s.n=n+kept.length;
s.near=gap*0.93;
const lastGap=(gap*hypot(last.w,last.h))/hypot(name.w,name.h);
const fit=(make,start)=>{
let g=start,
out=make(g);
for(let k=0;k<8&&out.length>n;k++)out=make((g*=1.05));
for(let k=0;k<8&&out.length<n*0.97;k++)out=make((g*=0.965));
return[out,g];
};

const endGap=lastGap*(!lone?1.85:wide?1.4:level==='full'?1.45:1.18),
ends=text(last,endGap,1);

const[big,bigGap]=fit(
(g)=>words([initials.join('')],sign,{gap:g,thick:lone?2:3,slim:1.7,most:1}),
gap,
);
const middle=sign.x;
plan={
name:{places,size},
last:{
places:exactly(ends,n,s.random,{
...last,
y:last.y-last.h*1.25,
w:last.w*1.3,
h:last.h*1.1,
}),
size:endGap*(wide?0.4:0.43),
},
sign:{places:exactly(big,n,s.random),size:bigGap*0.445,group:(x)=>(x>middle?1:0)},

sun:{
places:Array.from({length:n},(_,i)=>{
const r=i?sun.r*sqrt((i+HOLE)/(n+HOLE)):0,
a=i*2.39996;
return[sun.x+r*cos(a),sun.y+r*sin(a)];
}),
size:(sun.r/sqrt(n+HOLE))*(level==='full'?0.6:0.66),
},
close:null,
};
now='';
},
frame(strokes,dot){
const total=strokes.reduce(
(sum,line)=>
line.reduce((d,p,i)=>(i?d+hypot(p[0]-line[i-1][0],p[1]-line[i-1][1]):d),sum),
0,
);
const g=max(7.5*dot,min(size*2.25,13*dot)),
rows=max(1,min(3,Math.round((n*g)/total)));
const places=lines(strokes,max(g,(total*rows)/n),rows);
plan.frame={places:exactly(places,n,s.random),size:g*0.4};
if(now==='frame')now='';
},

spread(x,y,w,h){
const g=sqrt((w*h)/n),

places=Array.from({length:n},(_,i)=>{
const r=0.58*sqrt((i+0.5)/n),
a=i*2.39996;
return[x+w*r*cos(a)+g*0.3*s.random(),y+h*r*sin(a)+g*0.3*s.random()];
});
plan.close={places,size:g*0.34};
},
want(name){
if(name===now||!plan[name])return false;
goTo(name,plan[name].places);
if(plan[name].group)for(let i=0;i<n;i++)group[i]=plan[name].group(home[0][i]);
return true;
},

gather(x,y,name='point',loose=0.02){
now=name;
for(let i=0;i<n;i++){
const r=size*loose*sqrt(i),
a=i*2.39996;
home[0][i]=s.gx[i]=x+r*cos(a);
home[1][i]=s.gy[i]=y+r*sin(a);
}
},



climb([x,y],go,flock){
if(now!=='climb'){
goTo('climb',plan.frame.places);

const order=Array.from({length:n},(_,i)=>i).sort((a,b)=>home[0][b]-home[0][a]);
order.forEach((i,k)=>(rank[i]=k));
}
const chain=CHAIN[level],
gone=go*(n+chain),
round=6.5;
const bx=x-round*0.95,
by=y-round*0.35;
for(let i=0;i<n;i++){
const k=clip((gone-rank[i])/chain),
off=(((i*0.618)%1)-0.5)*3.4*min(1,k*6,(1-k)*4);
up[i]=k;
const a=(i*0.7549)%1,
b=(i*0.5698)%1,

off1=ease(flock.off*1.7-0.7*((i*0.618)%1)),
wave=sin(a*5-flock.t*1.3)*0.5+sin(a*9+flock.t*0.8+b)*0.2;
const hx=mix(home[0][i],flock.x+(a-0.5+0.06*sin(flock.t*0.7+b*6))*flock.w,off1),
hy=mix(home[1][i],flock.y+((b-0.5)*0.55+wave*0.6)*flock.h,off1);
if(k<0.72){
const t=k/0.72,
m=1-t;
const c=[m*m*m,3*m*m*t,3*m*t*t,t*t*t];
s.gx[i]=c[0]*hx+c[1]*mix(hx,x,0.55)+c[2]*(x-10)+c[3]*bx+off;
s.gy[i]=c[0]*hy+c[1]*1+c[2]*mix(1,y,0.1)+c[3]*by+off*0.7;
}else{
const t=(k-0.72)/0.28,
r=round*(1-t*t)+off*0.5*(1-t),
a=PI*1.12-t*PI*2.2;
s.gx[i]=x+r*cos(a);
s.gy[i]=y+r*sin(a);
}
}
return clip((gone-chain)/n);
},

up:(i)=>(now==='climb'?up[i]:0),

push(i,x,y){
s.gx[i]=home[0][i]+x;
s.gy[i]=home[1][i]+y;
},

crouch(box){
now='low';
for(let i=0;i<n;i++){
home[0][i]=s.gx[i]=box.x+(s.random()-0.5)*box.w;
home[1][i]=s.gy[i]=box.y-box.h*(0.7+0.5*s.random());
}
},
settle:()=>s.settle(),

begin(from){
const mid=plan.name.places.reduce((a,p)=>
hypot(p[0]-from.x,p[1]-from.y)<hypot(a[0]-from.x,a[1]-from.y)?p:a,
);
for(let i=0;i<n;i++){
s.x[i]=from.x+(s.random()-0.5)*from.w*1.25;
s.y[i]=from.low+s.random()*from.h*0.55;
s.vx[i]=s.vy[i]=0;
lit[i]=0;
}
goTo('name',plan.name.places);
first=0;
for(let i=0;i<n;i++)if(hypot(s.gx[i]-mid[0],s.gy[i]-mid[1])<0.01)first=i;
for(let i=0;i<n;i++)
delay[i]=i===first?FIRST:i%29===3?TEN+0.25*s.random():ALL+SWIM*s.random();
s.x[first]=from.x+from.w*0.06;
s.y[first]=from.y+from.h*0.08;
return[s.x[first],s.y[first]];
},

open(t){
for(let i=0;i<n;i++){
const k=clip((t-delay[i])*(i===first?9:5));
lit[i]=k;
const go=i===first?t>ALL+0.1:k>0;
s.motor[i]=go?1:0;
if(!go)s.vx[i]=s.vy[i]=0;
}
},
opened(){
s.motor.fill(1);
lit.fill(1);
},

get hub(){
if(now!=='sun')return-1;
if(plan.hubOf!==home[0][0]+home[0][n-1]){
plan.hubOf=home[0][0]+home[0][n-1];
for(let i=0;i<n;i++)
if(hypot(home[0][i]-plan.sun.places[0][0],home[1][i]-plan.sun.places[0][1])<0.02)
plan.hub=i;
}
return plan.hub;
},
light:lit,
group,
call(x,y,across,down){
const many=GATHER[level],
near=Array.from({length:n},(_,i)=>i).sort(
(a,b)=>hypot(s.x[a]-x,s.y[a]-y)-hypot(s.x[b]-x,s.y[b]-y),
);
const start=near[0];
near.slice(0,many).forEach((i,k)=>{
const r=size*2.3*sqrt(k+1),
a=k*2.39996;
s.gx[i]=x+r*cos(a);
s.gy[i]=y+r*sin(a);
called[i]=STAY+0.035*k;
});

if(kept.length<KEPT)kept.push(0);
else kept.unshift(kept.pop());
const j=n+kept.length-1;
kept[kept.length-1]=[across,down];
s.n=n+kept.length;
s.x[j]=s.x[start];
s.y[j]=s.y[start];
s.vx[j]=s.vy[j]=0;
s.gx[j]=home[0][j]=x;
s.gy[j]=home[1][j]=y;
lit[j]=1;
return near.slice(0,6);
},

carry(place){
kept.forEach(([a,b],k)=>{
const p=place(a,b);
if(p)[s.gx[n+k],s.gy[n+k]]=p;
});
},

pull(x,y,power){
for(let i=0;i<n;i++){
const r=size*1.75*sqrt(i),
a=i*2.39996;
s.gx[i]=power>0.15?x+r*cos(a):home[0][i];
s.gy[i]=power>0.15?y+r*sin(a):home[1][i];
}
},
loose(){
for(let i=0;i<n;i++){
s.gx[i]=home[0][i];
s.gy[i]=home[1][i];
}
},
step(dt,how){
for(let i=0;i<n;i++)
if(called[i]>0&&(called[i]-=dt)<=0){
s.gx[i]=home[0][i];
s.gy[i]=home[1][i];
}

s.step(dt,now==='point'||now==='climb'?{...how,push:0}:how);
},
get goalSize(){
return plan[now]?.size??size;
},

draw(wall,half,strength,colour,other){
const all=s.n,
hub=me.hub;
for(let i=0;i<all;i++){
const mine=i>=n,
a=strength(i,mine)*lit[i];
if(a<=0.004)continue;

const v=min(1,hypot(s.vx[i],s.vy[i])/60),
r=half*(mine?1.35:i===hub?3.1:1+0.35*min(1,me.up(i)*9));
wall.put(
s.x[i],
s.y[i],
r*(1+0.5*v),
r*(1-0.12*v),
v>0.06?Math.atan2(s.vy[i],s.vx[i]):0,
SPOT,
0,
mine||now!=='climb'||up[i]>0?colour:other,
a,
);
}
},
};
return me;
}
