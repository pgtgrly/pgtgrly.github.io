// The same two voltages, sent to your ears: left is across, right is up.
const CODE = `registerProcessor('tube',class extends AudioWorkletProcessor{constructor(){super();this.a=null;this.b=null;this.f=0;this.p=0;this.g=0;this.v=0;this.L=0;this.R=0;this.l1=0;this.r1=0;this.pings=[];this.port.onmessage=e=>{const d=e.data;if(d.wave){if(this.b&&this.f<1){this.a=this.b}else if(this.b)this.a=this.b;this.b=d.wave;this.rate=d.rate;this.f=this.a?0:1}if(d.v!=null)this.v=d.v;if(d.ping)this.pings.push({f:d.ping,t:0,d:d.long||.12});}}
process(_,[o]){const X=o[0],Y=o[1]||o[0],n=X.length,b=this.b;if(!b)return true;const read=(w,p)=>{const K=w.length/2,q=p*K,i=q|0,t=q-i,j=(i+1)%K;return[w[i*2]*(1-t)+w[j*2]*t,w[i*2+1]*(1-t)+w[j*2+1]*t]};for(let i=0;i<n;i++){this.p+=this.rate/sampleRate;if(this.p>=1)this.p-=1;let [x,y]=read(b,this.p);if(this.a&&this.f<1){const [u,v]=read(this.a,this.p),f=this.f;x=u+(x-u)*f;y=v+(y-v)*f;this.f=Math.min(1,f+1/(sampleRate*.05))}
this.g+=(this.v-this.g)*.0008;this.L+=(x-this.L)*.42;this.R+=(y-this.R)*.42;this.l1+=(this.L-this.l1)*.002;this.r1+=(this.R-this.r1)*.002;let k=0;for(const q of this.pings){q.t+=1/sampleRate;k+=Math.sin(q.t*q.f*6.2832)*Math.exp(-q.t/q.d)*Math.min(1,q.t*400)}X[i]=(this.L-this.l1+k*.35)*this.g;Y[i]=(this.R-this.r1+k*.35)*this.g}this.pings=this.pings.filter(q=>q.t<q.d*7);return true}})`;
export class Voice {
  constructor() {
    this.on = false;
    this.v = 0.5;
    this.ready = null;
  }
  async toggle() {
    this.on = !this.on;
    if (this.on && !this.ready)
      this.ready = (async () => {
        const c = (this.c = new (window.AudioContext || window.webkitAudioContext)()),
          url = URL.createObjectURL(new Blob([CODE], { type: 'text/javascript' }));
        await c.audioWorklet.addModule(url);
        URL.revokeObjectURL(url);
        this.node = new AudioWorkletNode(c, 'tube', { outputChannelCount: [2] });
        const f = c.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 4200;
        const z = c.createDynamicsCompressor();
        this.node.connect(f).connect(z).connect(c.destination);
      })().catch(() => {
        this.on = false;
        this.ready = null;
      });
    await this.ready;
    if (this.on) this.c?.resume();
    this.level();
    return this.on;
  }
  level() {
    this.node?.port.postMessage({ v: this.on ? this.v * 0.34 : 0 });
  }
  play(wave, rate) {
    if (this.on && this.node) this.node.port.postMessage({ wave, rate }, [wave.buffer]);
  }
  ping(f, long) {
    if (this.on && this.node) this.node.port.postMessage({ ping: f, long });
  }
}
