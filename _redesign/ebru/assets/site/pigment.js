/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Look up the paint that would have occupied each point before the last
// drop fell. An expanding disc pushes every annulus beyond it outwards by
// the disc's area. Work backwards so the fine veins keep their edges.
export const quad = `#version 300 es
out vec2 uv;
uniform vec4 box;
void main() {
  vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);
  uv=p;
  gl_Position=vec4(box.xy+(p-.5)*box.zw,0.,1.);
}`;

const inks = `
const float turn = 6.2831853;
const vec4 midnight=vec4(.031,.103,.195,0.);
const vec4 lapis=vec4(.054,.218,.401,0.);
const vec4 turquoise=vec4(.037,.498,.513,0.);
const vec4 sky=vec4(.423,.734,.694,0.);
const vec4 garnet=vec4(.531,.084,.106,0.);
const vec4 vermilion=vec4(.876,.232,.107,0.);
const vec4 straw=vec4(.969,.874,.626,0.);
const vec4 bone=vec4(1.,.954,.807,0.);
const vec4 gold=vec4(.846,.635,.291,1.);
vec4 band(float r, float family) {
  vec4 dark=midnight, base=lapis, light=turquoise;
  if(family>4.5){dark=garnet; base=gold; light=straw;}
  else if(family>3.5){dark=lapis; base=bone; light=sky;}
  else if(family>2.5){dark=midnight; base=turquoise; light=sky;}
  else if(family>1.5){dark=garnet; base=vermilion; light=straw;}
  else if(family>.5){dark=lapis; base=midnight; light=sky;}
  if (r>.965) return dark;
  if (r>.921) return family>1.5?straw:gold;
  if (r>.834) return mix(dark,base,(r-.834)*4.);
  if (r>.790) return light;
  if (r>.746) return family>2.5?dark:base;
  if (r>.725) return gold;
  if (r>.417) return mix(dark,base,.52+.48*sin(7.3*(r-.417)));
  if (r>.367) return light;
  if (r>.348) return family<.5?bone:dark;
  return mix(base,dark,r*1.36);
}
vec2 across(vec2 p) {return fract(p+.5)-.5;}
`;

// Build one seamless sheet of colour. The thin outer films of older
// colours are squeezed into ever finer rings by the newer ones.
export const ground = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 pixel;
uniform vec4 drops[48];
${inks}
void main() {
  vec2 p=uv;
  p+=.0019*sin(turn*(p.yx*vec2(13.,17.)+.42*sin(turn*p*7.)));
  p+=.0044*sin(turn*(p.yx*vec2(7.,6.)+.32*cos(turn*p*4.)));
  p.y+=.059*sin(turn*(p.x*4.+.058*sin(p.y*turn*3.)));
  p.x+=.053*sin(turn*(p.y*3.+.11*sin(p.x*turn)));
  // A circular stroke in the bath turns the comb pattern into a rosette.
  vec2 a=across(p-vec2(.245,.704));
  float w=2.8*exp(-dot(a,a)*54.);
  p+=mat2(cos(w),sin(w),-sin(w),cos(w))*a-a;
  p.y+=.064*cos(turn*p.x*2.);
  for (int i=47; i>=0; --i) {
    vec4 d=drops[i];
    vec2 v=across(p-d.xy);
    float rr=d.z*d.z, q=dot(v,v);
    if (q<rr) { pixel=band(sqrt(q/rr),d.w); return; }
    p+=v*(sqrt(max(.000001,1.-rr/q))-1.)*(1.-smoothstep(.088,.228,q));
  }
  pixel=mix(midnight,turquoise,.28+.25*cos(turn*(p.x+2.*p.y)));
}`;

export const bath = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 pixel;
uniform sampler2D paint, printLayer, foil;
uniform vec4 windowBox;
uniform vec2 scale;
uniform float time, pull;
uniform int page, count, motion;
uniform vec4 drops[5];
${inks}
float grain(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*vec3(.11369,.13787,.10993));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
}
vec4 liquid(vec2 p) {
  if(page==0) {
    for(int i=4;i>=0;--i) {
      if(i>=count) continue;
      vec4 d=drops[i];
      vec2 v=p-d.xy;
      float rr=d.z*d.z, q=dot(v,v);
      float wav=sin(22.*v.y+2.3*sin(32.*v.x+time)+time);
      rr*=1.+.12*wav;
      if(q<rr) return band(sqrt(q/rr),d.w);
      p+=v*(sqrt(max(.000001,1.-rr/q))-1.);
    }
  }
  if(page==2||page==3) {
    float teeth=sin(p.x*42.+.75*cos(10.*p.y));
    p.y+=teeth*.072*pull;
    p.x+=.079*sin(p.y*34.)*pull;
  }
  vec2 st=p*.56+vec2(.71,.89)+float(page)*vec2(.192,.256);
  return texture(paint,st);
}
void main() {
  vec2 q=(uv-.5)*scale;
  vec2 tide=.022*sin(5.8*q.yx+1.24*cos(4.9*q+time*.76)+time)
            +.009*sin(12.2*q+time*.8+cos(7.5*q.yx));
  vec4 dye=liquid(q+tide);
  vec2 fibre=floor(gl_FragCoord.xy);
  float tooth=grain(fibre)-.5;
  vec3 col=dye.rgb;
  float light=sin((q.x+q.y*.64)*8.+1.2*sin(q.y*9.+time)+time*1.3)*.5+.5;
  col+=.027*tooth;
  col+=dye.a*(.18*light-.062+.11*tooth)*vec3(1.,.97,.72);
  if(page==1) col=mix(col*vec3(.34,.65,.77),vec3(.009,.087,.136),.52);
  if(page==2) {
    vec3 tint=vec3(.73,.27,.15);
    if(motion==1) tint=vec3(.63,.086,.092);
    if(motion==2) tint=vec3(.15,.12,.42);
    if(motion==3) tint=vec3(.047,.48,.61);
    col=mix(col,tint,.41);
  }
  if(page==3) col=mix(col.brg*vec3(.72,.33,.25),vec3(.32,.044,.071),.57);
  if(page==4) col=mix(col*vec3(.34,.57,.51),vec3(.013,.127,.153),.52);
  vec2 sheet=uv;
  if(page==2) {
    float openCentre=1.-smoothstep(.38,.46,max(abs(q.x),abs(q.y)));
    float sway=sin(time*3.+.7)*.006;
    float comb=1.-smoothstep(.039,.191,abs(q.x));
    sheet.x-=(sway+(.056*pull)*comb)*openCentre/scale.x;
    sheet.y-=.015*openCentre*sin(12.*q.x+time*3.1+pull*2.4)/scale.y;
  }
  float combed=0.;
  if(page==3) {
    // Pull the teeth outwards from the shaft, from the eye down to the tip.
    mat2 axis=mat2(.8678,.4969,-.4969,.8678);
    vec2 quill=transpose(axis)*q;
    float sep=abs(quill.x);
    float soft=1.-smoothstep(.357,.47,length(q));
    float comb=1.-smoothstep(-.58+pull, -.38+pull,quill.y);
    combed=soft*comb*smoothstep(.027,.188,sep);
    float bend=sin(47.*quill.y+24.*sep);
    quill.x+=soft*quill.x*.18*(1.-comb);
    quill.y+=combed*(sep*.19+.008*bend)+.004*soft*sin(time+31.*quill.y);
    sheet+=(axis*quill-q)/scale;
  }
  vec4 ink=texture(printLayer,sheet);
  if(page==3) ink.rgb=mix(ink.rgb,ink.gbr,combed*.67);
  if(page==1 && ink.r>ink.b) {
    ink.rgb*=1.+(dye.r-.27)*.37;
  }
  col=mix(col,ink.rgb,ink.a);
  if(page==1) {
    float stalk=1.-smoothstep(-.23,-.084,q.y);
    float close=1.-pull;
    vec2 pos=q;
    pos.x+=(q.x*1.48*close+.018*sin(time+q.y*6.))*stalk;
    pos.y-=.066*close*stalk;
    vec4 petal=texture(foil,(pos*1000.+500.-windowBox.xy)/windowBox.zw);
    petal.rgb*=1.+(dye.r-.27)*.39;
    col=mix(col,petal.rgb,petal.a);
  }
  if(page==2) {
    vec2 pos=q+vec2(0.,.275);
    float age=time*2.85;
    float around=smoothstep(.145,.23,length(pos));
    if(motion==0) pos.y+=around*.017*sin(age+pos.x*18.);
    if(motion==1) pos.x*=1.+.113*sin(age)*around;
    if(motion==2) {
      float a=.115*sin(age*.63)*around;
      pos=mat2(cos(a),sin(a),-sin(a),cos(a))*pos;
    }
    if(motion==3) pos.y+=around*.03*cos(age*2.+pos.x*24.);
    pos.y-=.01*sin(time*2.6)+.02*pull;
    pos.x+=.009*pull*cos(pos.y*29.);
    vec2 icon=(pos*1000.+vec2(500.,225.)-windowBox.xy)/windowBox.zw;
    vec4 mark=texture(foil,icon);
    if(all(lessThan(abs(icon-.5),vec2(.5)))) {
      mark.rgb+=.114*(dye.g-.3);
      col=mix(col,mark.rgb,mark.a);
    }
  }
  if(page==4) {
    // Project each half of the foil around the spine. A closed wing
    // points towards the reader and catches more of the gold light.
    float side=sign(q.x);
    float angle=.262+.206*sin(4.55*time+side*.29)+pull*.967;
    float span=cos(angle);
    float rise=sin(angle);
    float dist=abs(q.x)-.012;
    float px=dist/(span+.69*rise*dist);
    float py=q.y*(1.-px*.42*rise)+.023*px*rise;
    vec2 local=vec2(px,py);
    vec2 st=(local*1000.-windowBox.xy)/windowBox.zw;
    vec4 wing=texture(foil,st);
    if(all(lessThan(abs(st-.5),vec2(.5)))&&dist>.0) {
      wing.rgb*=1.+(dye.r-.35)*.44;
      wing.rgb+=rise*.13*vec3(1.,.81,.25)*smoothstep(.11,.31,px);
      float behind=1.-smoothstep(.012,.036,abs(q.x));
      col=mix(col,wing.rgb,wing.a*(1.-behind));
    }
  }
  col+=.034*tooth+.01*(grain(floor(gl_FragCoord.xy/vec2(1.,4.)))-.5);
  pixel=vec4(col,1.);
}`;
