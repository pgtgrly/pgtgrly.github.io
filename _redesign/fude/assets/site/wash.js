/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Flat washes of mineral colour for the ground and the stones: azurite, malachite, ochre. Where there is no colour there is paper.
import { HEAD } from './gpu.js';

const GROUND = 1;
const COMMON = `
vec3 dye(vec3 c){ return -log(max(c,vec3(.02))); }
const vec3 AZURITE=vec3(.20,.42,.62), AZ_PALE=vec3(.52,.72,.80), MALACHITE=vec3(.28,.60,.49), MAL_PALE=vec3(.62,.80,.66), OCHRE=vec3(.83,.63,.38), STRAW=vec3(.90,.80,.55), RICE=vec3(.42,.70,.36), INKY=vec3(.30,.29,.31);
uniform sampler2D wakes; uniform vec4 land;
vec4 wake; float awake, front;
// the ink comes first and darkens the paper, then the colour, darkest where it is still pushing outwards, as wet pigment does
void soak(vec2 place, float n){
  wake=texture(wakes,(place-land.xy)/land.zw); float g=wake.g+(n-.5)*2.1*wake.g*(1.-wake.g);
  awake=smoothstep(.24,.44,g); front=smoothstep(.16,.36,g)*(1.-smoothstep(.45,.85,g)); }
vec3 come(vec3 cold, vec3 warm){ float strong=smoothstep(.02,.35,max(warm.r,max(warm.g,warm.b)));
  return mix(cold,warm*(1.+1.1*front+.22*wake.a),awake)+dye(vec3(.80,.77,.71))*smoothstep(.0,.25,wake.g)*(1.-awake)*.55+dye(vec3(.45,.62,.70))*front*(1.-strong)*.22; }
`;

const LAND_V = `#version 300 es
precision highp float; layout(location=0) in vec3 p; uniform mat4 view; out vec3 w; void main(){ w=p; gl_Position=view*vec4(p,1.); }`;
const LAND_F = `${HEAD}
in vec3 w; out vec4 o; uniform sampler2D field, plots, brush, paper; uniform vec4 box; uniform vec2 cells; uniform float bank, earth, squash, far;${COMMON}
void main(){
  vec2 g=(w.xz-box.xy)/box.zw; vec3 f=texture(field,g).rgb; float d=f.r, s=f.g, path=f.b;
  // which field this is: the four nearest marks of the survey vote, so that its edge is a line and not a stair
  vec2 cell=g*(cells-1.), c0=floor(cell), cf=cell-c0; vec4 id, vote=vec4((1.-cf.x)*(1.-cf.y),cf.x*(1.-cf.y),(1.-cf.x)*cf.y,cf.x*cf.y);
  for(int i=0;i<4;i++) id[i]=texelFetch(plots,ivec2(c0)+ivec2(i&1,i>>1),0).r*255.;
  float plot=0., most=0.; for(int i=0;i<4;i++){ float sum=dot(vote,step(abs(id-id[i]),vec4(.5))); if(sum>most&&id[i]>.5){ most=sum; plot=id[i]; } }
  vec2 q=vec2(w.x,w.z/squash);
  float n=texture(paper,q/150.).b, m=texture(paper,q/61.+.3).b, k=texture(paper,q/22.+.6).a;
  soak(w.xz,k*.6+m*.4);
  float hake=texture(brush,vec2(q.x/90.,q.y/16.)+(d<bank?vec2(.37,.19)*plot:vec2(0.))).r;                // the flat brush, side to side
  float me=.02+${GROUND}./255.; float slumber=0.; vec3 D=vec3(0.);
  if(d<bank-earth){                                                           // a field inside a letter: dark, so that the letter is
    me=.05; float kind=mod(plot*13.,5.), rim=smoothstep(bank-earth*2.6,bank-earth,d);
    if(kind>2.5) D=dye(mix(vec3(.075,.215,.42),vec3(.17,.38,.58),smoothstep(.45,.8,n*.6+hake*.4)*.55));
    else if(kind>1.5) D=dye(vec3(.075,.32,.26))*(1.+.3*(m-.5));
    else D=dye(mix(vec3(.16,.42,.22),vec3(.09,.36,.29),m))*(.96+.3*(m-.5));
    D*=.86+.28*hake+.18*rim; slumber=.17;
  } else if(d<bank+earth*.73){ me=.36; D=dye(vec3(.95,.86,.68))*.8; slumber=.05; }                   // the bank: trodden earth, nearly bare
  else if(s<.1){ me=.40; float shallow=1.-smoothstep(1.2,4.6,-s); // a wide river is bare paper in the middle, as rivers are in old paintings
    D=dye(mix(AZURITE,AZ_PALE,smoothstep(-2.6,.1,-s*1.4-1.+n*1.6)))*(.75+.5*smoothstep(-1.1,0.,s))*(.8+.4*hake)*(.1+.9*shallow); slumber=.06*(.3+.7*shallow); }
  else {
    float open=smoothstep(bank*1.25,bank*3.1+1.2*(m-.5),d), wet=exp(-max(s,0.)*.5);         // round the letters there is only paper and mist
    float sweep=texture(paper,vec2(q.x/210.,q.y/34.)+.11).b, sweep2=texture(paper,vec2(q.x/120.,q.y/15.)+.53).b;
    vec3 turf=mix(dye(STRAW)*.6,dye(MAL_PALE)*.85,smoothstep(.4,.6,n*.6+m*.4));
    turf=mix(turf,dye(MALACHITE)*.8,wet*.75*smoothstep(.3,.6,m+.12));
    // the flat brush goes across in sweeps, and between two of them the paper stays bare
    float laid=sweep*.6+sweep2*.4+.2*wet; D=turf*(.68+.5*hake)*smoothstep(.47,.6,laid+(hake-.5)*.1)*open; 
    float trod=1.-smoothstep(-.5,.35,path+(hake-.5)*.9+(m-.5)*.8); D=mix(D,dye(vec3(.90,.80,.62))*.45*smoothstep(.5,.8,hake),trod);
    slumber=.018+.05*trod*hake;
  }
  // the valley has no edge: towards the sides the sweeps end one after another
  float rim=min(min(w.x-box.x,box.x+box.z-w.x),box.y+box.w-w.z), ends=texture(paper,vec2(q.x/210.,q.y/26.)+.71).b;
  float seen=(1.-smoothstep(far*.55,far,-w.z))*smoothstep(3.,9.,rim+(ends-.5)*26.-4.+hake*2.);
  o=vec4(exp(-come(dye(INKY)*slumber*(.5+hake),D)*seen),me);
}`;

const STONE_V = `#version 300 es
precision highp float; layout(location=0) in vec3 p; layout(location=1) in vec4 a; layout(location=2) in vec4 b; uniform mat4 view; out vec3 w; out vec4 v; flat out vec4 k; 
void main(){ w=p; v=a; v.w=floor(a.w*255.+.25)/255.; k=b; gl_Position=view*vec4(p,1.); }`; // whole steps of the last channel, or half the dots of a thing would count as another thing
const STONE_F = `${HEAD}
in vec3 w; in vec4 v; flat in vec4 k; out vec4 o; uniform sampler2D brush, paper;${COMMON}
void main(){
  float t=v.x, shade=v.y, tint=v.z;
  float foot=1.-smoothstep(k.y*.45,k.y,t);
  float hair=texture(brush,vec2(t*.9+v.w*7.,shade*.35+v.w*3.)).r; vec4 pa=texture(paper,vec2(t*1.3+v.w*9.,shade*.7+v.w*5.)); float n=pa.b;
  if(k.x>3.5) hair=texture(brush,vec2(w.y/20.+v.w,(w.x+w.z*.6)/16.)).r; // on what people built, the hairs run downwards
  soak(w.z<-105.?vec2(w.x,-106.-w.y):k.x>.5&&k.x<1.5?w.xz:k.zw,n*.4+pa.a*.6);
  vec3 top=mix(dye(MALACHITE)*1.05,dye(AZURITE)*1.1,smoothstep(.42,.58,tint+(n-.5)*.3));
  vec3 low=dye(OCHRE)*.55;
  vec3 D=mix(top,low,smoothstep(.12,.62,t+(n-.5)*.3))*foot;
  if(k.x>.5) D=mix(dye(MAL_PALE)*1.2,dye(STRAW)*.6,smoothstep(.2,.8,t+(n-.5)*.5))*foot;      // hills
  if(k.x>1.5) D=mix(dye(INKY)*.32,mix(dye(AZ_PALE),dye(OCHRE),.45)*.6,smoothstep(.1,.8,t))*foot; // loose stones
  if(k.x>2.5) D=mix(dye(AZURITE)*.5,dye(AZ_PALE)*.3,smoothstep(0.,.5,t+(n-.5)*.4))*foot;          // the farthest: colour alone, no line
  D*=.78+.44*hair;
  if(k.x>3.5) D=k.x<4.5?dye(vec3(.80,.62,.38))*(.6+.35*shade)*(.7+.6*hair):k.x<5.5?dye(vec3(.90,.82,.66))*(.6+.6*shade):k.x<6.5?dye(vec3(.30,.27,.27))*.9:k.x<7.5?dye(vec3(.965,.945,.90))*(.5+1.6*shade):dye(vec3(.36,.45,.50))*(.75+.5*shade)*(.7+.6*hair); // straw, walls, a dark doorway, paper, slate
  float dark=smoothstep(.45,1.,shade)*foot*step(k.x,2.5);
  D+=dye(INKY)*dark*.26*(.6+.8*hair);
  vec3 cold=dye(INKY)*(k.x>7.5?.12+.12*shade:k.x>6.5?.02+.1*shade:k.x>3.5?.03+.12*shade+.3*step(5.5,k.x):k.x>2.5?.11:.03+.22*dark*(.4+hair))*foot;
  o=vec4(exp(-come(cold,D)),v.w);
}`;

export function makeWash(g, land) {
  const { gl, program, texture, use } = g;
  const ground = program('ground', LAND_F, LAND_V);
  const stone = program('stone', STONE_F, STONE_V);
  const floats = (a) => (a instanceof Float32Array ? a : new Float32Array(a));
  const whole = (a) => (a instanceof Uint32Array ? a : new Uint32Array(a));
  // sizes: how many numbers there are for each thing a corner knows
  const mesh = (sizes, moves) => {
    const vao = gl.createVertexArray();
    const how = moves ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW;
    const [corners, order] = [gl.createBuffer(), gl.createBuffer()];
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    const wide = sizes.reduce((a, b) => a + b) * 4;
    let at = 0;
    sizes.forEach((n, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, wide, at);
      at += n * 4;
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order);
    const it = { vao, n: 0 };
    it.fill = ({ out, index }) => {
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, corners);
      gl.bufferData(gl.ARRAY_BUFFER, floats(out), how);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, whole(index), how);
      it.n = index.length;
    };
    return it;
  };
  const { nx, nz, letters, water, plots, paths } = land;
  const field = texture(nx, nz, gl.RGB16F);
  const all = new Float32Array(nx * nz * 3);
  for (let i = 0; i < nx * nz; i++) {
    all[i * 3] = letters[i];
    all[i * 3 + 1] = water[i];
    all[i * 3 + 2] = paths[i];
  }
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, nx, nz, gl.RGB, gl.FLOAT, all);
  const which = texture(nx, nz, gl.R8, { near: true });
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, nx, nz, gl.RED, gl.UNSIGNED_BYTE, plots);
  const floor = mesh([3]);
  const { tiles, ...sides } = land.mesh();
  floor.fill(sides);
  const show = (m) => {
    gl.bindVertexArray(m.vao);
    gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0);
  };
  return {
    solid(s, moves) {
      const it = mesh([3, 4, 4], moves);
      it.fill(s);
      return it;
    },
    // seen(low, high): is any of this box in the picture
    draw(shared, stones, seen) {
      use(ground, {
        ...shared,
        field,
        plots: which,
        box: land.box,
        cells: [nx, nz],
        bank: land.bank,
        earth: land.earth,
        squash: land.squash,
        far: land.far ?? 90,
      });
      gl.bindVertexArray(floor.vao);
      let [from, n] = [0, 0];
      const lay = () => n && gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, from * 4);
      for (const t of tiles) {
        if (!seen(t.low, t.high)) continue;
        if (from + n !== t.from) {
          lay();
          [from, n] = [t.from, 0];
        }
        n += t.n;
      }
      lay();
      use(stone, shared);
      for (const s of stones) show(s);
    },
  };
}
