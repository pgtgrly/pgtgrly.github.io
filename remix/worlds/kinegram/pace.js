/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const SLOW=1/38,
PATIENCE=1.2,
LEAST=0.42;

export const software=(renderer)=>{
const gl=renderer.getContext(),
card=gl.getExtension('WEBGL_debug_renderer_info');
return/swiftshader|llvmpipe|software|basic render/i.test(
gl.getParameter(card?card.UNMASKED_RENDERER_WEBGL:gl.RENDERER),
);
};

export class Pace{
constructor(look,refit){
Object.assign(this,{look,refit,slow:0,busy:0});
}

saw(took,drew){
this.busy=drew?this.busy+1:0;
if(this.busy<4||took>1.5||window.loading?.busy)return;
this.slow=took>SLOW?this.slow+Math.min(took,0.5):Math.max(0,this.slow-took*0.5);
const{look}=this;
if(this.slow<PATIENCE||look.scale<=LEAST)return;
this.slow=-0.8;
look.scale=Math.max(LEAST,look.scale*0.8);
if(look.scale<0.7)look.samples=Math.min(look.samples,2);
this.refit();
}
}
