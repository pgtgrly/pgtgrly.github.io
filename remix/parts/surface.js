/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


export const lowPower=!!globalThis.document?.documentElement?.hasAttribute('data-low-power');



export async function painted(){


if(!document.hidden&&performance.getEntriesByName?.('first-contentful-paint').length)return;
await new Promise((resolve)=>{
let observer,frame;
const done=()=>{
observer?.disconnect();
cancelAnimationFrame(frame);
resolve();
};
if(window.PerformanceObserver?.supportedEntryTypes?.includes('paint')){
observer=new PerformanceObserver((batch)=>{
if(!document.hidden&&batch.getEntriesByName('first-contentful-paint').length)done();
});
observer.observe({type:'paint',buffered:true});
}

frame=requestAnimationFrame(()=>{
frame=requestAnimationFrame(done);
});
});
}



export async function surface(canvas,{depth=false,colour='float',...options}={}){
if(!canvas||!window.WebGL2RenderingContext)return false;
await painted();
try{
const gl=canvas.getContext('webgl2',{
alpha:false,
depth,
...options,
antialias:!lowPower&&!!options.antialias,
powerPreference:lowPower?'low-power':(options.powerPreference??'high-performance'),
});
if(!gl)return false;
if(
!colour||
gl.getExtension('EXT_color_buffer_float')||
(colour==='half'&&gl.getExtension('EXT_color_buffer_half_float'))
)
return true;
gl.getExtension('WEBGL_lose_context')?.loseContext();
}catch{
return false;
}
return false;
}


export function sceneRatio(w,h,dpr,scale,pixels,side){
const area=Math.max(1,w*h);
const normal=Math.min(dpr,Math.sqrt(pixels/area),side/Math.max(w,h))*scale;
return lowPower?Math.min(1.25,Math.sqrt(690000/area),normal):normal;
}




export function sampleLimit(gl,colour=gl.RGBA16F,depth=gl.DEPTH_COMPONENT24){
if(lowPower)return()=>0;
const counts=(format)=>gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)??[];
const shared=counts(depth);
const choices=Array.from(counts(colour))
.filter((n)=>n>1&&shared.includes(n))
.sort((a,b)=>b-a);
return(limit)=>choices.find((n)=>n<=limit)??0;
}

export function software(gl){
const card=gl.getExtension('WEBGL_debug_renderer_info');
return/swiftshader|llvmpipe|software|basic render/i.test(
gl.getParameter(card?card.UNMASKED_RENDERER_WEBGL:gl.RENDERER),
);
}


export async function caughtUp(gl){
const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0),
since=performance.now();
if(!fence)return;
gl.flush();
do await new Promise((go)=>setTimeout(go));
while(performance.now()-since<3000&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED);
gl.deleteSync(fence);
}




export function paced(gl,draw){
let pending,sent;
const cancel=()=>{
if(pending)gl.deleteSync(pending);
pending=null;
};
function frame(value,once=false){
if(pending){
if(!once&&performance.now()-sent<1000&&gl.clientWaitSync(pending,0,0)===gl.TIMEOUT_EXPIRED)
return;
cancel();
}
draw(value);
if(!once){
pending=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
sent=performance.now();
}
}
frame.cancel=cancel;
return frame;
}
