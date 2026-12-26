/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{at,ball,join,V}from'/remix/parts/kit/geo.js';
import{MARK}from'/remix/parts/kit/studio.js';
import{gilded,lacquered,TONE}from'./matter.js';

const SIZE=64;
const SPARK=[47,15.5];


function shape(path){
const s=new T.Shape();
for(const[,op,list]of path.matchAll(/([MLQC])([^MLQCZ]*)/g)){
const n=list
.trim()
.split(/[\s,]+/)
.map(Number),
step={M:2,L:2,Q:4,C:6}[op],
call={M:'moveTo',L:'lineTo',Q:'quadraticCurveTo',C:'bezierCurveTo'}[op];
for(let i=0;i<n.length;i+=step)
s[call](...n.slice(i,i+step).map((v,j)=>(j%2?SIZE/2-v:v-SIZE/2)));
}
return s;
}
const raised=(layer,from,thick,edge=0.5)=>
at(
new T.ExtrudeGeometry(shape(MARK[layer][1]),{
depth:thick,
bevelEnabled:true,
bevelThickness:edge,
bevelSize:edge*0.7,
bevelSegments:3,
curveSegments:20,
}),
0,
0,
from,
);


export function mark(wide){
const k=wide/SIZE,
place=(g)=>at(g,0,wide/2,0,0,0,0,k);

const body=lacquered(
at(ball(1,40,24),28.5-SIZE/2,SIZE/2-36,2,0,0,0,[16.5,16.5,7]),
TONE.black,
0.1,
);
const crack=gilded(raised(7,7.4,1.4,0.3));
const solid=[
gilded(raised(0,-1.6,1.6)),
gilded(raised(1,0.4,0.8),TONE.copper),
lacquered(raised(2,1,1.6),TONE.black,0.14),
body,
crack,
gilded(raised(6,7.2,1.2,0.3)),
gilded(raised(8,2.4,1.8),TONE.copper),
].map(place);
return{
solid,
spark:place(gilded(join([raised(9,4.6,2.2)]))),
at:V((SPARK[0]-SIZE/2)*k,(SIZE/2-SPARK[1])*k+wide/2,7*k),
};
}
