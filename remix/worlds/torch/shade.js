/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{light}from'./light.js';

const NEAR=0.08;
const FAR=14;
const OPEN=128;
export class Shade{
constructor(size=1024){
this.eye=new T.PerspectiveCamera(OPEN,1,NEAR,FAR);
this.eye.layers.set(1);
this.to=new T.WebGLRenderTarget(size,size,{
depthTexture:new T.DepthTexture(size,size,T.UnsignedIntType),
});
this.skin=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});
light.uShade.value=this.to.depthTexture;
light.uShadeK.value.set(0,NEAR,FAR,0.5/Math.tan((OPEN*Math.PI)/360));
this.look=new T.Vector3();
}

draw(renderer,scene,away){
light.uShadeK.value.x=away?1:0;
if(!away)return;
this.eye.position.copy(light.uTorch.value);
this.eye.lookAt(this.look.copy(this.eye.position).add(away));
this.eye.updateMatrixWorld();
light.uShadeM.value.multiplyMatrices(this.eye.projectionMatrix,this.eye.matrixWorldInverse);
const was=scene.overrideMaterial;
scene.overrideMaterial=this.skin;
renderer.setRenderTarget(this.to);
renderer.clear();
renderer.render(scene,this.eye);
renderer.setRenderTarget(null);
scene.overrideMaterial=was;
}
}
