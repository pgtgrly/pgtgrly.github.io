/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */





import*as T from'/remix/parts/kit/three.min.js';
import{
fullVert,
windowVert,
windowFrag,
spriteVert,
spriteFrag,
paperFrag,
healFrag,
lightFrag,
STRIP,
ROW,
}from'./glsl.js';
import{print,sayings}from'./tiny.js';

const MOST=6000;
const LEVELS=40;
const ROOMS=[28,40,54,78,120];

const raw=(vertexShader,fragmentShader,uniforms,rest={})=>
new T.RawShaderMaterial({
glslVersion:'300 es',
vertexShader,
fragmentShader,
uniforms,
depthTest:false,
depthWrite:false,
...rest,
});


class Batch{
constructor(names,material,parts=[0]){
const g=(this.sheet=new T.InstancedBufferGeometry());
const corners=[];
for(const part of parts)
for(const[x,y]of[
[0,0],
[0,1],
[1,0],
[1,0],
[0,1],
[1,1],
])
corners.push(x,y,part);
g.setAttribute('position',new T.BufferAttribute(new Float32Array(corners),3));
this.lists=names.map((name)=>{
const a=new T.InstancedBufferAttribute(new Float32Array(MOST*4),4).setUsage(T.DynamicDrawUsage);
g.setAttribute(name,a);
return a;
});
this.count=0;
const mesh=new T.Mesh(g,material);
mesh.frustumCulled=false;
this.scene=new T.Scene();
this.scene.add(mesh);
}
add(...fours){
const i=this.count++ *4;
fours.forEach((four,k)=>this.lists[k].array.set(four,i));
return this.count===MOST;
}
draw(renderer,camera,target){
if(!this.count)return;
this.sheet.instanceCount=this.count;
for(const a of this.lists){
a.clearUpdateRanges();
a.addUpdateRange(0,this.count*4);
a.needsUpdate=true;
}
renderer.setRenderTarget(target);
renderer.render(this.scene,camera);
this.count=0;
}
}

export class Screen{
constructor(renderer,width,height){
this.r=renderer;
this.w=width;
this.h=height;
this.size={value:new T.Vector2(width,height)};
this.lamp={value:new T.Vector3(width*0.3,height*0.1,300)};
this.kept=this.store();
this.base=this.store();
this.now=this.store();
this.wreck=this.store();

this.signal=new T.WebGLRenderTarget(width,height,{
depthBuffer:false,
minFilter:T.LinearMipmapLinearFilter,
magFilter:T.LinearFilter,
generateMipmaps:true,
});
this.signal.texture.anisotropy=8;
this.camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
this.full=new T.Mesh(new T.PlaneGeometry(2,2));
this.full.frustumCulled=false;
this.fullScene=new T.Scene();
this.fullScene.add(this.full);

this.prints=new Set();
this.lines={value:null};
const over={
side:T.DoubleSide,
transparent:true,
blending:T.CustomBlending,
blendSrc:T.SrcAlphaFactor,
blendDst:T.OneMinusSrcAlphaFactor,
blendSrcAlpha:T.ZeroFactor,
blendDstAlpha:T.OneFactor,
};
this.ink=raw(windowVert,windowFrag,{uSize:this.size,uLines:this.lines},over);
const named=['iRect','iTint','iMore'];
this.stamps=new Batch(named,this.ink,[0,1]);
this.live=new Batch(named,this.ink,[0,1]);
this.picture={value:null};
this.faces={value:null};
this.hasFaces={value:0};
this.sprites=new Batch(
['iPlace','iTurn','iFrom','iTint'],
raw(
spriteVert,
spriteFrag,
{uSize:this.size,uPicture:this.picture,uFaces:this.faces,uHasFaces:this.hasFaces},
{side:T.DoubleSide},
),
);

this.paper=raw(fullVert,paperFrag,{
uSize:this.size,
uPaper:{value:new T.Vector3(0.1,0.08,0.19)},
});
this.copy=raw(fullVert,healFrag,{
uTint:{value:null},
uFace:{value:null},
uSize:this.size,
uHow:{value:0},
uBand:{value:new T.Vector3()},
uFrom:{value:new T.Vector2()},
uTo:{value:new T.Vector2()},
uWide:{value:1},
uSome:{value:new T.Vector2()},
uDisc:{value:new T.Vector3()},
});
this.light=raw(fullVert,lightFrag,{
uTint:{value:this.now.textures[0]},
uFace:{value:this.now.textures[1]},
uSize:this.size,
uLamp:this.lamp,
uLevels:{value:LEVELS},
});
}
store(){
return new T.WebGLRenderTarget(this.w,this.h,{
count:2,
depthBuffer:false,
minFilter:T.NearestFilter,
magFilter:T.NearestFilter,
});
}
dispose(){
for(const tex of this.prints){
tex.dispose();
tex.image.width=tex.image.height=0;
}
this.prints.clear();
this.full.geometry.dispose();
for(const batch of[this.stamps,this.live,this.sprites])batch.sheet.dispose();
for(const m of[this.ink,this.paper,this.copy,this.light,this.sprites.scene.children[0].material])
m.dispose();
for(const t of[this.kept,this.base,this.now,this.wreck,this.signal])t.dispose();
}



say(sentences){
this.shelves=[];
const lines=[];
for(const room of ROOMS){
const groups=sayings(sentences,room);
if(!groups.length)continue;
this.shelves.push({room,first:lines.length,count:groups.length});
for(const g of groups)lines.push(...g);
}
if(!lines.length)lines.push('','','');
const c=document.createElement('canvas');
c.width=STRIP;
c.height=lines.length*ROW;
const x=c.getContext('2d');
x.fillStyle='#fff';
lines.forEach((line,i)=>print(x,line,0,i*ROW));
const old=this.lines.value;
if(old){
old.dispose();
old.image.width=old.image.height=0;
this.prints.delete(old);
}
this.lines.value=this.asPicture(c);
}

sentence(n,w){
let shelf=null;
for(const s of this.shelves)if(s.room<=w-9)shelf=s;
return shelf?shelf.first+(((n%shelf.count)+shelf.count)%shelf.count)*3:-1;
}
asPicture(canvas){
const t=new T.CanvasTexture(canvas);
this.prints.add(t);
t.flipY=false;
t.minFilter=t.magFilter=T.NearestFilter;
t.generateMipmaps=false;
t.colorSpace=T.NoColorSpace;
return t;
}



stamp(x,y,w,h,tint,{dim=1,shade=0.16,say=null,dye=0,bar=0}={},batch=this.stamps){
w=Math.round(w);
const line=say===null?-1:this.sentence(say,w);
const full=batch.add(
[Math.round(x),Math.round(y),w,Math.round(h)],
[tint[0],tint[1],tint[2],dim],
[line,dye,shade,bar],
);
if(full)batch===this.stamps?this.flush():this.flushLive();
}
flush(target=this.kept){
this.stamps.draw(this.r,this.camera,target);
}


window(x,y,w,h,tint,more){
if(this.last!=='window')this.flushLive();
this.last='window';
this.stamp(x,y,w,h,tint,more,this.live);
}

sprite(
picture,
from,
x,
y,
{w=from[2]-from[0],h=from[3]-from[1],turn=0,tint=[1,1,1],dim=1,shine=0.1}={},
){
if(this.last!==picture)this.flushLive();
this.last=picture;
this.picture.value=picture.isTexture?picture:picture.textures[0];
this.faces.value=picture.isTexture?null:picture.textures[1];
this.hasFaces.value=picture.isTexture?0:1;
if(!turn){
x=Math.round(x-w/2)+w/2;
y=Math.round(y-h/2)+h/2;
}
if(this.sprites.add([x,y,w,h],[Math.cos(turn),Math.sin(turn),shine,0],from,[...tint,dim]))
this.flushLive();
}

press(picture,from,x,y,more){
this.flush();
this.sprite(picture,from,x,y,more);
}
flushLive(target=this.now){
this.live.draw(this.r,this.camera,target);
this.sprites.draw(this.r,this.camera,target);
this.last=null;
}


draw(material,target){
this.full.material=material;
this.r.setRenderTarget(target);
this.r.render(this.fullScene,this.camera);
}

lay(paper,more){
this.flush();
this.paper.uniforms.uPaper.value.set(...paper);
this.draw(this.paper,this.base);
more?.(this);
this.flush(this.base);
}
copyOver(from,to,how=0,set={}){
const u=this.copy.uniforms;
u.uTint.value=from.textures[0];
u.uFace.value=from.textures[1];
u.uHow.value=how;
for(const[name,v]of Object.entries(set))
Array.isArray(v)?u[name].value.set(...v):(u[name].value=v);
this.draw(this.copy,to);
}
heal(){
this.stamps.count=0;
this.copyOver(this.base,this.kept);
}

healRows(was,now,ragged=46){
if(was===now)return;
this.flush();
this.copyOver(this.base,this.kept,1,{uBand:[was,now,ragged]});
}

healStroke(x0,y0,x1,y1,wide){
this.flush();
this.copyOver(this.base,this.kept,2,{uFrom:[x0,y0],uTo:[x1,y1],uWide:wide});
}

healDots(x,y,r,from,to){
this.flush();
this.copyOver(this.base,this.kept,3,{uDisc:[x,y,r],uSome:[from,to>0.999?2:to]});
}
photograph(){
this.copyOver(this.now,this.wreck);
}


begin(){
this.flushLive(this.kept);
this.flush();
this.copyOver(this.kept,this.now);
}

show(){
this.flushLive();
this.draw(this.light,this.signal);
this.r.setRenderTarget(null);
}
}
