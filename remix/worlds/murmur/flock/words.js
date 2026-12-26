/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{write}from'/remix/parts/kit/strokes.js';
import{lettering,measure}from'./places.js';


export function solid(text,box,view,each){
const m=measure(text);
const size=Math.min(box.w/Math.max(0.6,m.width),box.h/Math.max(0.5,m.up));
return lettering(
[{text,x:box.x-(m.width*size)/2,y:box.y+(m.up*size)/2,size}],
view,
each,
);
}


export function line(text,box,gap){
const flat=write(text,{height:1,gap:0.3});
const size=Math.min(box.w/flat.box.w,box.h);
const out=[];
for(const s of flat.strokes)
for(let i=1;i<s.length;i++){
const[a,b]=[s[i-1],s[i]];
const n=Math.max(1,Math.round((Math.hypot(b[0]-a[0],b[1]-a[1])*size)/gap));
for(let k=0;k<n;k++)
out.push([
box.x+(a[0]+((b[0]-a[0])*k)/n)*size,
box.y-(a[1]+((b[1]-a[1])*k)/n)*size,
]);
}
return out;
}
