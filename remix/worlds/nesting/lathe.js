/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */





import{sin,cos,PI,TAU,hypot,mix,max,min}from'/remix/parts/paintbox.js';

export const SKIN=0,
CUT=1,
HOLLOW=2;
export const NUMBERS=9;


export const FRONT=0.7;
export const across=(a)=>{
const k=a/(PI/2);
return(
0.5+
(Math.abs(k)<=1
?k*FRONT*0.5
:Math.sign(k)*(FRONT*0.5+(Math.abs(k)-1)*(0.5-FRONT*0.5)))
);
};


export function curve(points,each=10){
const out=[];
const far=(a,b)=>Math.sqrt(hypot(a[0]-b[0],a[1]-b[1]))||1e-3;
const end=points.length-1;
for(let i=0;i<end;i++){
const p1=points[i],
p2=points[i+1],
p0=points[i-1]??[2*p1[0]-p2[0],2*p1[1]-p2[1]],
p3=points[i+2]??[2*p2[0]-p1[0],2*p2[1]-p1[1]];
const a=far(p0,p1),
b=far(p1,p2),
d=far(p2,p3);
const slope=(k)=>{
const m1=b*((p1[k]-p0[k])/a-(p2[k]-p0[k])/(a+b)+(p2[k]-p1[k])/b),
m2=b*((p2[k]-p1[k])/b-(p3[k]-p1[k])/(b+d)+(p3[k]-p2[k])/d);
return[m1,m2];
};
const[mx,my]=[slope(0),slope(1)];

const n=max(1,min(9,Math.round(hypot(p2[0]-p1[0],p2[1]-p1[1])/each)));
for(let j=i?1:0;j<=n;j++){
const t=j/n,
t2=t*t,
t3=t2*t;
const h=[2*t3-3*t2+1,t3-2*t2+t,-2*t3+3*t2,t3-t2];
out.push([
Math.max(0,h[0]*p1[0]+h[1]*mx[0]+h[2]*p2[0]+h[3]*mx[1]),
h[0]*p1[1]+h[1]*my[0]+h[2]*p2[1]+h[3]*my[1],
]);
}
}
return out;
}

export function lengths(points){
let s=0;
return points.map((p,i)=>(i?(s+=hypot(p[0]-points[i-1][0],p[1]-points[i-1][1])):0));
}



export function turned(runs,around=48,opening=null){
const corners=[],
faces=[];
const edge=Math.round(around*0.15),
side=around/2;
for(const{kind,points}of runs){
const first=corners.length/NUMBERS,
n=points.length;
points.forEach(([r,y,v=0],i)=>{
const a=points[Math.max(0,i-1)],
b=points[Math.min(n-1,i+1)];
const wide=kind===SKIN&&opening?opening(r,y):null;
const long=hypot(b[0]-a[0],b[1]-a[1])||1,
out=(a[1]-b[1])/long,
up=(b[0]-a[0])/long;
for(let k=0;k<=around;k++){
let t=(k/around-0.5)*TAU;
if(wide!==null){
const c=k-side,
n=Math.abs(c);
t=
n<=edge
?(c/edge)*wide
:Math.sign(c)*(wide+((n-edge)/(side-edge))*(PI-wide));
}
corners.push(r*sin(t),y,r*cos(t),out*sin(t),up,out*cos(t));
corners.push(kind===SKIN?across(t):(t/TAU)*6,v,kind);
}
});
for(let i=0;i<n-1;i++)
for(let k=0;k<around;k++){
if(
kind===SKIN&&
opening&&
Math.abs(k+0.5-side)<edge&&
opening(...points[i])!==null&&
opening(...points[i+1])!==null
)
continue;
const a=first+i*(around+1)+k,
b=a+around+1;
faces.push(a,b,a+1,a+1,b,b+1);
}
}
return{corners,faces};
}


export function facing({corners,faces}){
for(let i=0;i<faces.length;i+=3){
const[a,b,c]=[0,1,2].map((k)=>faces[i+k]*NUMBERS),
p=(q,k)=>corners[q+k]-corners[a+k];
const u=[p(b,0),p(b,1),p(b,2)],
v=[p(c,0),p(c,1),p(c,2)];
let dot=0;
for(let k=0;k<3;k++){
const n=u[(k+1)%3]*v[(k+2)%3]-u[(k+2)%3]*v[(k+1)%3];
dot+=n*(corners[a+3+k]+corners[b+3+k]+corners[c+3+k]);
}
if(dot<0)[faces[i+1],faces[i+2]]=[faces[i+2],faces[i+1]];
}
return{corners,faces};
}


export function moulding(path,thick,y0=0,n=8,closed=true){
const corners=[],
faces=[],
m=path.length;
const end=closed?m:m-1,
of=(i)=>path[closed?(i+m)%m:max(0,min(m-1,i))];
for(let i=0;i<=end;i++){
const p=of(i),
a=of(i-1),
b=of(i+1);
const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],
l=hypot(...d)||1,
t=d.map((q)=>q/l);

let u=[t[1],-t[0],0];
const lu=hypot(...u)||1;
u=u.map((q)=>q/lu);
const w=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];
for(let k=0;k<=n;k++){
const c=cos((k/n)*TAU),
s=sin((k/n)*TAU),
q=[0,1,2].map((j)=>u[j]*c+w[j]*s);
corners.push(
p[0]+q[0]*thick,
p[1]-y0+q[1]*thick,
p[2]+q[2]*thick,
...q,
i/m,
k/n,
SKIN,
);
}
}
for(let i=0;i<end;i++)
for(let k=0;k<n;k++){
const a=i*(n+1)+k,
b=a+n+1;
faces.push(a,b,a+1,a+1,b,b+1);
}
return facing({corners,faces});
}


export const ball=(n=18,around=24)=>
turned(
[
{
kind:SKIN,
points:Array.from({length:n+1},(_,i)=>[
sin((PI*i)/n)*0.5,
cos((PI*i)/n)*0.5,
i/n,
]),
},
],
around,
);

export const peg=(round=0.12,around=20)=>
turned(
[
{kind:CUT,points:[[0,1,0],[0.5-round,1,0.5]]},
{kind:SKIN,points:[[0.5-round,1,0],[0.5,1-round,0.06],[0.5,round,0.94],[0.5-round,0,1]]},
{kind:CUT,points:[[0.5-round,0,0.5],[0,0,0]]},
],
around,
);

export const hoop=(thick=0.12,n=10,around=40)=>
turned(
[
{
kind:SKIN,
points:Array.from({length:n+1},(_,i)=>{
const a=(i/n)*TAU;
return[0.5+sin(a)*thick*0.5,cos(a)*thick*0.5,i/n];
}),
},
],
around,
);
export const skittle=(points,around=28,each=0.06)=>{
const line=curve(points,each),
long=lengths(line);
return turned([{kind:SKIN,points:line.map(([r,y],i)=>[r,y,long[i]/long.at(-1)])}],around);
};

export const sheet=(kind=SKIN,flat=false,n=2)=>{
const corners=[],
faces=[];
for(let j=0;j<=n;j++)
for(let i=0;i<=n;i++){
const x=i/n-0.5,
y=0.5-j/n;
if(flat)corners.push(x,0,-y,0,1,0,i/n,j/n,kind);
else corners.push(x,y,0,0,0,1,i/n,j/n,kind);
}
for(let j=0;j<n;j++)
for(let i=0;i<n;i++){
const a=j*(n+1)+i,
b=a+n+1;
faces.push(a,b,a+1,a+1,b,b+1);
}
return{corners,faces};
};

export const block=()=>{
const corners=[],
faces=[];
for(let k=0;k<6;k++){
const n=[0,0,0],
s=k%2?1:-1,
i=k>>1;
n[i]=s;
const first=corners.length/9;
for(const[a,c]of[
[-0.5,-0.5],
[0.5,-0.5],
[-0.5,0.5],
[0.5,0.5],
]){

const p=[0,0,0];
p[i]=s*0.5;
p[(i+1)%3]=a;
p[(i+2)%3]=c;
corners.push(p[0],p[1]+0.5,p[2],...n,a+0.5,c+0.5,SKIN);
}
faces.push(first,first+1,first+2,first+2,first+1,first+3);
}
return facing({corners,faces});
};

export{mix};
