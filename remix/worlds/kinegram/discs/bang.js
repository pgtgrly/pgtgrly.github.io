/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{V,at,box,join,paint,pipe}from'/remix/parts/kit/geo.js';
import{TAU,mix}from'/remix/parts/kit/shape.js';
import{BRAND,bomb}from'/remix/parts/kit/studio.js';
import{dress,put,star}from'../parts.js';

const RING=2.62,
SIZE=0.74,
ROUND=0.43,
INK='#0c0d10',
YELLOW='#ffc21a';
const S=Math.sin,
C=Math.cos;


const curve=(()=>{
const way=V(0.55,0.83,0).normalize(),
pts=[];
for(let i=0;i<=9;i++){
const a=1.9-(i/9)*TAU*0.62;
pts.push(V(0.62*S(a),0.05,0.6*C(a)));
}
pts.push(
V(0.55,0.22,0.16),
V(0.52,0.6,0.1),
V(way.x*ROUND*1.75+0.02,ROUND+way.y*ROUND*1.85,0.03),
V(way.x*ROUND*1.2,ROUND+way.y*ROUND*1.2,0),
);
return new T.CatmullRomCurve3(pts,false,'centripetal');
})();


function body(swell,squash,fine){
const b=bomb({fine:0.62*(fine>1?0.8:1)}),
wide=(ROUND*swell)/Math.sqrt(squash),
tall=ROUND*swell*squash;
b.fuse.dispose();
b.star.dispose();
return[paint(b.body,INK,0.22),paint(b.cap,INK,0.3),paint(b.crack,BRAND.ivory,0.6)].map((g)=>
at(g,0,tall,0,0,0,0,[wide,tall,wide]),
);
}
function fuse(burnt){
const n=30,
pts=Array.from({length:n+1},(_,i)=>curve.getPointAt(mix(burnt,1,i/n)));
return paint(pipe(pts,0.036,6,Math.max(8,Math.round(60*(1-burnt)))),'#4a3a2a',0.8);
}
function spark(burnt,turn,size){
const p=curve.getPointAt(burnt),
arms=[0,1,2].map((i)=>
at(new T.CapsuleGeometry(0.038,0.3,3,8),0,0,0,0,0,(i*Math.PI)/3+turn),
);
return paint(at(join(arms),p.x,p.y+0.03,p.z,0,0,0,size),BRAND.ivory,0.5,0,1.6);
}
const bits=(u)=>
Array.from({length:8},(_,i)=>{
const a=i*2.4,
r=0.4+u*(0.6+0.4*S(i*5)),
y=Math.max(0.05,0.7+1.7*u-2.6*u*u+0.2*S(i));
return paint(
at(box(0.1,0.07,0.05,0.012,1),r*C(a),y,r*S(a)*0.6,i,i*2+u*5,0),
i%3?INK:BRAND.orange,
0.3,
);
});

const SWELL=[1,1,1,1.05,1.16],
SQUASH=[1,0.97,1,0.97,0.86];


export function*bang(f,sculpt,fine,floor){
const L=[];
if(f<5)
L.push(...body(SWELL[f],SQUASH[f],fine),fuse(f/4.8),spark(f/4.8,f*0.55,1.1+0.35*(f%2)));
else if(f===5)
L.push(at(star(30,0.74,0.17,[BRAND.ivory,BRAND.orange,YELLOW],0.46,BRAND.ivory),0,0.66,0));
else if(f<8)
L.push(dress(yield sculpt('puff',[(f-6)*0.5+0.2,0.06*fine]),[BRAND.ivory,'#ffd9bd']));
else L.push(...body(f===8?0.6:1.08,1.1,fine),...(f===9?[fuse(0)]:[]));
if(f>5&&f<9)L.push(...bits((f-5)/4));
return[put(at(join(L),0,0,0,0,0,0,SIZE),0,floor,RING)];
}
