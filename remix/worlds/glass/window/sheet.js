/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';

const SIDE=64;
export const MOST=SIDE*SIDE;

export class Sheet{
constructor(car){
this.car=car;
const art=(this.art=new T.CanvasTexture(car.art));
art.colorSpace=T.NoColorSpace;
art.generateMipmaps=true;
art.minFilter=T.LinearMipmapLinearFilter;
art.anisotropy=8;


this.ids=new T.DataTexture(new Uint8Array(car.ids.buffer),car.w,car.h,T.RGFormat);
this.table=new Float32Array(MOST*4);
this.table[3]=1;
this.colours=new T.DataTexture(this.table,SIDE,SIDE,T.RGBAFormat,T.FloatType);
for(const t of[this.ids,this.colours])t.minFilter=t.magFilter=T.NearestFilter;
this.stale=true;
this.uniforms={
uArt:{value:art},
uId:{value:this.ids},
uPal:{value:this.colours},
uOwn:{value:new T.Vector2(car.plan.half,car.h/car.k)},
};
this.read();
for(const p of car.panes)if(p)this.ink(p);
}
read(){
this.ids.needsUpdate=this.art.needsUpdate=this.stale=true;
}

ink(p){
if(p.gone)return;
this.table.set(p.rgb,p.id*4);
this.table[p.id*4+3]=p.in;
this.colours.needsUpdate=this.stale=true;
}

under(x,y){
const{w,h,k,ids,plan,panes}=this.car,
col=Math.floor((x+plan.half)*k),
row=Math.floor(h-y*k);
if(col<0||row<0||col>=w||row>=h)return null;
const p=panes[ids[row*w+col]];
return p&&!p.gone?p:null;
}
}
