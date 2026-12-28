/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Four layers of rock with separate silhouettes. Wind-cut ledges alternate
// with broad smooth slopes. Pack them into one small strip at start-up.
import { random, sin, clip, mix, ease } from './paintbox.js';
export function canyon(gl) {
  const count = 2048,
    row = new Uint8Array(count * 4),
    r = random(73197);
  for (let layer = 0; layer < 4; layer++) {
    const knots = Array.from({ length: 29 }, () => r());
    let rolling = 0;
    for (let i = 0; i < count; i++) {
      const t = i / count,
        x = t * (13 + layer * 2.3),
        j = x | 0;
      rolling = 0.87 * rolling + (r() - 0.5) * 0.035;
      const rough = mix(
        knots[j],
        knots[j + 1],
        layer === 1 || layer === 3 ? ease((x - j - 0.335) * 3) : x - j,
      );
      const wind = 0.048 * sin(t * 177 + layer) + 0.016 * sin(700 * t) + rolling;
      row[i * 4 + layer] = Math.round(
        255 * clip(0.15 + 0.16 * sin(11 * t + 1.38 * layer) + 0.65 * rough + wind),
      );
    }
  }
  const channel = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, channel);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, count, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, row);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
}

export const vertex = `#version 300 es
void main(){
  vec2 p=vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2));
  gl_Position=vec4(p*2.-1.,0.,1.);
}`;
export const fragment = `#version 300 es
precision highp float;
uniform sampler2D ridge;
uniform vec4 view;
uniform vec4 sun;
uniform vec4 weather;
uniform vec3 daylight;
out vec4 pixel;
float grain(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
float falloff(float z,float scale) { return scale/(z*z+scale); }
void main(){
  vec2 p=gl_FragCoord.xy/view.z-view.xy*.5;
  float h=(p.y-view.w)/view.y;
  float x=p.x/view.x;
  float warm=1.-weather.y;
  float night=weather.z;
  float strength=1.-night*.61;
  vec2 rel=(p-sun.xy)/sun.z;
  float dist=length(rel);
  float dx=(p.x-sun.x)/view.x;
  float haze=falloff(dx,.134);
  vec3 blue=vec3(.028,.112,.252);
  vec3 peach=vec3(1.,.414,.162);
  vec3 straw=vec3(1.,.875,.55);
  vec3 tint=mix(vec3(.18,.595,.837),vec3(.298,.308,.632),warm);
  vec3 sky=mix(mix(vec3(1.,.92,.721),peach,warm),tint,smoothstep(-.04,.41,h));
  sky=mix(sky,blue,smoothstep(.3,.73,h));
  sky=mix(sky,vec3(.14,.086,.299)*(.68+1.37*max(.33-h,0.)),night*.77);
  sky+=falloff(h-.12,.012)*mix(vec3(.29,.17,.07),vec3(.53,.32,.16),warm)*strength*haze;
  sky+=vec3(.35,.28,.32)*falloff(h-.046,.002)*(.51+.49*haze)*strength;
  float vapour=sin(h*84.+sin(x*7.+sun.w*.046)*1.8+sin(x*21.)*.82);
  vapour+=.41*sin(x*22.+h*372.)+.31*sin(h*218.+x*11.);
  sky+=.074*max(0.,vapour-.51)*falloff(h-.32,.044)*vec3(1.,.68,.51);
  // A narrow atmospheric crown, then a hard core.
  sky+=vec3(.93,.47,.13)*falloff(dist,2.62)*strength;
  sky+=vec3(.09,.13,.085)*falloff(dist-1.,.082);
  sky=mix(sky,vec3(1.14,1.08,.89),1.-smoothstep(.99,1.01,dist));
  sky+=falloff(dist-1.25,.00004)*vec3(.08,.109,.12);
  sky+=falloff(dist-1.45,.00001)*vec3(.073,.106,.096);
  if(weather.x>3.&&h>-.08) {
    float at=smoothstep(3.,4.,weather.x);
    float full=weather.w;
    float angle=atan(rel.y,rel.x);
    float beams=.41+.21*sin(17.*angle+sin(12.*angle)+sun.w*.26)+.088*sin(79.*angle+sun.w);
    beams+=.083*cos(171.*angle)+.108*sin(7.*angle-sun.w*.38);
    vec3 skyAtNight=mix(vec3(.024,.054,.175),vec3(.19,.08,.277),falloff(dist-2.,2.24));
    skyAtNight+=vec3(.3,.107,.14)*falloff(h-.091,.008);
    vec2 star=p/18.;
    vec2 cell=floor(star);
    float seed=grain(cell);
    vec2 spot=vec2(grain(cell+62.),grain(cell+129.));
    float speck=length(fract(star)-.09-.82*spot);
    if(seed>.815)skyAtNight+=falloff(speck,.00068)*(.66+.23*sin(seed*11.+sun.w*1.1));
    float nearSun=falloff(dist-1.,.043+beams*.061);
    skyAtNight+=vec3(.97,.44,.13)*nearSun*(.58+beams*1.46);
    skyAtNight+=vec3(.96,.58,.23)*falloff(dist-1.,.0011)*2.1;
    skyAtNight+=vec3(.59,.48,.21)*beams*beams*falloff(dist-1.,.53);
    skyAtNight=mix(skyAtNight,vec3(1.2,1.08,.78),1.-smoothstep(.991,1.,dist));
    vec2 moon=rel-vec2(.534,-.132)*(1.-full);
    float edge=length(moon)-.996;
    vec3 disc=vec3(.024,.038,.098)+.046*vec3(.487,.53,.83)*dot(moon,moon);
    disc+=vec3(.72,.257,.121)*falloff(edge,.00022);
    skyAtNight=mix(skyAtNight,disc,1.-smoothstep(-.012,.002,edge));
    vec2 gem=rel-vec2(.754,.657);
    float ring=falloff(length(gem),.0064)+.49*falloff(gem.y,.000033)*falloff(gem.x,.21);
    skyAtNight+=full*vec3(1.,.942,.821)*ring*2.44;
    sky=mix(sky,skyAtNight,at);
  }
  if(h<.31) {
    float u=.34+x*.56+.03*weather.x;
    vec4 ridgeLine=texture(ridge,vec2(u,.5));
    float high=.145*ridgeLine.r+.086*abs(x)+.035;
    float mid=.143*ridgeLine.g+.095*abs(x)-.005;
    float low=.106*ridgeLine.b+.09*abs(x)-.024;
    float bank=.07*ridgeLine.a+.059*abs(x)-.052;
    float scale=mix(1.,min(1.,sun.z*4.3/view.y),smoothstep(3.,4.,weather.x));
    high*=scale;mid*=scale;low*=scale;bank*=scale;
    vec3 rock=mix(vec3(.934,.412,.216),vec3(.416,.244,.428),weather.y);
    vec3 far=mix(rock,straw,.35*haze+.23*falloff(h-high,.000018));
    vec3 near=mix(.56*rock+.48*blue,peach,.36*haze+.3*falloff(h-mid,.000012));
    vec3 foot=mix(blue*.9+rock*.18,rock,.28*haze+.07*ridgeLine.r);
    vec3 soil=mix(vec3(.038,.08,.155),vec3(.44,.156,.12),.39*haze+.36*ridgeLine.r);
    vec3 layers=far;
    if(h<mid)layers=near;
    if(h<low)layers=foot;
    if(h<bank)layers=soil;
    if(h<max(max(high,mid),max(low,bank)))sky=mix(layers*daylight,layers*vec3(.28,.35,.56),night*.68)+.29*vec3(1.,.63,.21)*haze*falloff(h,.0021)*strength;
    if(h<-.026){
      vec3 sand=mix(vec3(.069,.138,.239),vec3(.682,.316,.201),exp(5.2*h)*(.56+.44*haze));
      sand+=.053*ridgeLine.b*vec3(1.,.62,.31)*sin(h*235.+x*8.+ridgeLine.r*5.);
      sky=mix(sky,sand*daylight,smoothstep(.026,.04,-h));
    }
  }
  float grainValue=grain(gl_FragCoord.xy);
  sky+=(grainValue-.5)*.026;
  pixel=vec4(sky,1.);
}`;
