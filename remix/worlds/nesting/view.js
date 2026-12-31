/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


export function view(W,H){
const D=1.35*Math.max(H,0.8*W),
near=D*0.045,
far=D*60;
const v={
W,
H,
D,
low:0.12*H,
get eye(){
return[0,-v.low,D];
},
rows(){
const a=1-(2*v.low)/H;
return[
...[(2*D)/W,0,0,0],
...[0,(2*D)/H,-a,a*D+(2*D*v.low)/H],
...[
0,
0,
-(far+near)/(far-near),
((far+near)/(far-near))*D-(2*far*near)/(far-near),
],
...[0,0,-1,D],
];
},

see(x,y,z){
const k=D/(D-z);
return[W/2+x*k,v.low+(-y-v.low)*k,k];
},
meets(sx,sy,z=0){
const k=D/(D-z);
return[(sx-W/2)/k,-(v.low+(sy-v.low)/k),z];
},

height:(sy,z)=>-(v.low+(sy-v.low)*(1-z/D)),

away:(y,k)=>-v.low+(y+v.low)*k,
};
return v;
}
