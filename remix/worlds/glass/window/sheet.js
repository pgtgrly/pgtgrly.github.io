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
this.idData=new Uint8Array(car.w*car.h*4);
this.ids=new T.DataTexture(this.idData,car.w,car.h);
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
this.read([0,0,car.w,car.h]);
for(const p of car.panes)if(p)this.ink(p);
}

read([x0,y0,rw,rh]){
const{w,h,ids}=this.car;
for(let y=y0;y<y0+rh;y++)
for(let i=y*w+x0,j=((h-1-y)*w+x0)*4,end=i+rw;i<end;i++,j+=4){
this.idData[j]=ids[i]&255;
this.idData[j+1]=ids[i]>>8;
this.idData[j+3]=255;
}
this.ids.needsUpdate=this.art.needsUpdate=this.stale=true;
}

ink(p){
this.table.set([...p.rgb,p.in],p.id*4);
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
