/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{at,join,paint}from'/remix/parts/kit/geo.js';

const GLOW='#fff3d2',
SHINE=0.75;


export function eyes({apart,tall,thick,y=0}){
const bar=(long,x,up,tilt)=>
at(new T.CapsuleGeometry(thick,long,4,10),x,y+up,0,0,0,tilt,[1,1,0.35]),
pair=(make)=>
join([-1,1].flatMap((s)=>make(s*apart,s)).map((g)=>paint(g,GLOW,0.4,0,SHINE))),
wing=tall*0.42;
return{
open:pair((x)=>[bar(tall,x,0,0)]),
shut:pair((x)=>[bar(tall*0.75,x,-tall*0.12,Math.PI/2)]),
happy:pair((x)=>[-1,1].map((k)=>bar(wing,x+k*wing*0.42,0,k*0.8))),
};
}
