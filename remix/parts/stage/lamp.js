/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

















import{lowPower,paced}from'../surface.js';
import{card}from'./card.js';
import{ADD,BLUR,COPY,FINAL,SOFTEN,UNROLL}from'./shaders.js';

const FEW=3;
export const GLOW=4;

export async function lamp(canvas){
const gl=canvas.getContext('webgl2',{
alpha:false,
antialias:false,
depth:false,
powerPreference:lowPower?'low-power':'high-performance',
failIfMajorPerformanceCaveat:true,
});
if(!gl)return null;
const info=gl.getExtension('WEBGL_debug_renderer_info');
const basic=/swiftshader|llvmpipe|software|basic render/i.test(
gl.getParameter(info?info.UNMASKED_RENDERER_WEBGL:gl.RENDERER),
);
const kit=card(gl),

light=bench(kit,basic||lowPower?{passes:7,angles:768}:{});
await kit.ready();
return{
...light,
basic,
pace:(draw)=>paced(gl,draw),
putAway(){
light.putAway();
kit.putAway();
},
};
}

export function bench(kit,{passes=8,angles=1536}={}){
const{gl,use,onto,fill}=kit,
steps=2**passes;
const[copy,unroll,add,soften,blur,final]=[COPY,UNROLL,ADD,SOFTEN,BLUR,FINAL].map((text)=>
kit.program(text),
);
let own,rolls;
let W=1,
H=1,
small=null,
form=[],
soft=[];
const sizes=new Map();

function lay(i,picture){
if(picture.t)return picture.t;
const t=own[i],
size=`${picture.width} ${picture.height}`,
what=[gl.RGBA,gl.UNSIGNED_BYTE,picture];
gl.bindTexture(gl.TEXTURE_2D,t);
if(sizes.get(t)===size)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,...what);
else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,...what);
sizes.set(t,size);
return t;
}

return{
size(w,h){
if(W===w&&H===h&&small)return;
W=w;
H=h;
small=kit.target(Math.ceil(w/FEW),Math.ceil(h/FEW),{reuse:small});
form=[0,1].map((i)=>kit.target(Math.ceil(w/6)+1,Math.ceil(h/6)+1,{reuse:form[i]}));
soft=[8,16,32,64].map((n,i)=>
[0,1].map((j)=>kit.target(Math.ceil(w/n)+1,Math.ceil(h/n)+1,{reuse:soft[i]?.[j]})),
);
},
putAway(){
if(gl.isContextLost())return;
for(const q of[small,...form,...soft.flat(),...(rolls??[])])kit.drop(q);
for(const t of own??[])gl.deleteTexture(t);
[small,form,soft,own,rolls]=[null,[],[],null,null];
sizes.clear();
},
draw({back,front,glow},s,mood,into=null){
own??=[kit.texture(),kit.texture(),kit.texture()];
rolls??=[kit.target(angles,steps,{round:true}),kit.target(angles,steps,{round:true})];
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
gl.activeTexture(gl.TEXTURE0);
const[far,near,burn]=[back,front,glow].map((picture,i)=>lay(i,picture));
gl.disable(gl.BLEND);
const size=[W,H],
lights=[s.lamp,s.hearth,s.flash].map((l)=>l??[W/2,H/2,0]),
spot=lights.map(([x,y])=>[x,H-y]).flat(),
reach=Math.hypot(W,H);

onto(small);
use(copy,{picture:near,pixel:[1/W,1/H]});
fill();

onto(rolls[0]);
use(unroll,{
picture:small,
size,
spot,
reach,
thick:mood.thick*s.e,
slice:1/steps,
bare:lights.map((l)=>l[3]??0),
});
fill();
for(let i=0;i<passes;i++){
onto(rolls[1-(i%2)]);
use(add,{picture:rolls[i%2],hop:2**i/steps});
fill();
}
onto(rolls[1-(passes%2)]);
use(soften,{picture:rolls[passes%2],wide:mood.soft??0.012});
fill();

onto(form[0]);
use(blur,{picture:small,pixel:[1.5/form[0].w,0],more:0,wide:small});
fill();
onto(form[1]);
use(blur,{picture:form[0],pixel:[0,1.5/form[0].h],more:0,wide:small});
fill();

let from=burn;
for(const[a,b]of soft){
onto(a);
use(blur,{picture:from,pixel:[1/a.w,0],more:0,wide:from});
fill();
onto(b);
use(blur,{picture:a,pixel:[0,1/b.h],more:0,wide:from});
fill();
from=b.t;
}
for(let i=soft.length-1;i-- >0;){
const[a,b]=soft[i];
onto(a);
use(blur,{picture:b,pixel:[0.5/a.w,0.5/a.h],more:0.85,wide:from});
fill();
from=a.t;
}
onto(into);
use(final,{
back:far,
front:near,
burn,
bloom:from,
way:rolls[1-(passes%2)],
form:form[1],
pixel:[1/form[1].w,1/form[1].h],
shade:mood.shade??1,
body:mood.body??2.6,
rich:mood.rich??1.1,
size,
spot,
reach,
power:lights.map((l)=>l[2]),
dim:mood.dim,
light:mood.light,
far:mood.far*reach,
haze:mood.haze,
glow:mood.glow,
rim:mood.rim*s.e,
rush:s.rush??[0.5,0.5,0],
});
fill();
},
};
}
