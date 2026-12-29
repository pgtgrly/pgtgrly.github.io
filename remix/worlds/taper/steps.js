/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{DULL,bake,boards}from'./wood.js';

const LIP=0.05;
const BACK=-7;
const WIDE=60;


function plank(back,front,high,wide=WIDE){
const s=new T.Shape();
s.moveTo(-back,0);
s.lineTo(-front+LIP,0);
s.absarc(-front+LIP,-LIP,LIP,Math.PI/2,Math.PI,false);
s.lineTo(-front,-high);
s.lineTo(-back,-high);
const g=new T.ExtrudeGeometry(s,{depth:wide,bevelEnabled:false,curveSegments:5});
g.rotateY(Math.PI/2);
g.translate(-wide/2,0,0);
return T.toCreasedNormals(g,0.9);
}

export class Steps{
constructor(world){
this.world=world;
this.group=new T.Group();

this.tile=world.grain??=bake(world.look);
this.solid=[this.group];
}

lay(places){
let[y,z]=[0,0];
places.forEach((p,i)=>{
if(i)y-=p.rise;
p.o.set(0,y,z);
p.group.position.copy(p.o);
const next=places[i+1];
const step=new T.Mesh(plank(i?-0.2:BACK,p.front,(next?.rise??9)+0.02),this.wood(i));
step.position.copy(p.o);
this.group.add(step);
z+=p.front;
});
this.places=places;
}



ledger(group,back,front,wide){
const slab=new T.Mesh(plank(back,front,0.18,wide),this.wood(7,DULL));
slab.position.y=0.2;
group.add(slab);
}

wood(i,mirror=this.world.mirror){
const mat=boards(this.tile,mirror??DULL);
mat.uniforms.uGrain.value.set(0.13+i*0.37,0.29+i*0.71);
return mat;
}

near(i){
return this.places[i].o.y;
}
}
