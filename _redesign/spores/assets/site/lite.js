/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// For a machine with no graphics card: the same picture with fewer steps between the scene and the screen.

export function light(w) {
  const look = w.look,
    U = look.U,
    sun = w.sun;
  const edge = look.low ? 640 : 896;
  sun.shadow.mapSize.set(edge, edge);
  look.r.shadowMap.autoUpdate = false;
  look.r.shadowMap.needsUpdate = true;
  look.samples = 0;
  // Honour the shared cap on a software canvas. Resizing here changes
  // samples too, before the first colour or depth texture is allocated.
  look.pixels = Math.min(look.pixels ?? Infinity, look.low ? 550000 : 720000);
  if (look.w) look.size(look.w, look.h, look.dpr);
  const glow = look.mat(
      'uniform sampler2D tC;uniform vec2 uPx;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(tC,vUv+(vec2(i&1,i>>1)-.5)*uPx*8.).rgb,vec3(12.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.8,2.6,l),1.);}',
      U,
    ),
    last = look.mat(
      `uniform sampler2D tC,tD,tG;uniform mat4 uInv,uCam;uniform vec4 uFog,uFogH,uLens,uGrade,uTone;uniform vec3 uSunD,uSunC,uLow,uHigh;
vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
void main(){vec3 c=texture2D(tC,vUv).rgb;float z=texture2D(tD,vUv).x;if(z<.99999){vec4 v=uInv*vec4(vec3(vUv,z)*2.-1.,1.);vec3 w=mat3(uCam)*(v.xyz/v.w);float L=length(w);w/=L;float k=uFogH.y,y=clamp(k*(uCam[3].y-uFogH.x),-4.,20.),e=clamp(k*w.y*L,-12.,30.),f=uFog.a*exp(-y)*(abs(e)>1e-3?(1.-exp(-e))/e:1.)*L;c=mix(c,mix(uFog.rgb,uSunC,clamp(pow(max(dot(w,uSunD),0.),7.)*uFogH.z,0.,1.)),1.-exp(-min(f,20.)));}
c=c*uLens.w+texture2D(tG,vUv).rgb*.16*uTone.y;vec2 q=vUv-.5;c*=mix(1.,smoothstep(.95,.12,length(q*vec2(.92,1.))),.62*uGrade.z);c=aces(c*1.35);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uTone.x);c*=mix(uLow,uHigh,smoothstep(0.,.75,l));gl_FragColor=vec4(pow(max(c,0.),vec3(1./2.2)),1.);}`,
      U,
    );
  let n = 0;
  look.render = function (scene, cam) {
    const l = this.lens,
      r = this.r;
    if (w.still || n++ % 3 === 0) r.shadowMap.needsUpdate = true;
    r.info.reset();
    r.setRenderTarget(this.main);
    r.clear();
    r.render(scene, cam);
    this.tris = r.info.render.triangles;
    this.calls = r.info.render.calls;
    U.uLens.value.set(l.focus, l.blur, 1, l.exposure);
    U.uGrade.value.set(0, 0, l.vignette, 0);
    U.uTone.value.set(l.sat, l.glow, 0, 0);
    U.uLow.value.set(...l.low);
    U.uHigh.value.set(...l.high);
    U.tC.value = this.main.texture;
    U.tD.value = this.main.depthTexture;
    U.uInv.value.copy(cam.projectionMatrixInverse);
    U.uCam.value.copy(cam.matrixWorld);
    U.uFog.value.set(...l.fog);
    U.uFogH.value.set(l.fogBase, l.fogFall, l.fogSun, l.fogSky);
    this.blit(glow, this.g3);
    for (const [a, b, x, y] of [
      [this.g3, this.g4, 1, 0],
      [this.g4, this.g3, 0, 1],
    ]) {
      U.tG.value = a.texture;
      U.uDir.value.set(x / a.width, y / a.height);
      this.blit(this.mGauss, b);
    }
    U.tG.value = this.g3.texture;
    this.blit(last, null);
  };
}
