const AudioEngine={
 ctx:null,buf:null,mbuf:null,nodes:[],vol:{voice:1,music:.5,sfx:.6},
 init(){if(this.ctx)return;this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.dest=this.ctx.createMediaStreamDestination()},
 async decode(file){this.init();return this.ctx.decodeAudioData(await file.arrayBuffer())},
 async load(file){this.buf=await this.decode(file);return this.buf.duration},
 async loadMusic(file){this.mbuf=await this.decode(file)},
 async resume(){this.init();if(this.ctx.state!='running')await this.ctx.resume()},
 out(g){g.connect(this.ctx.destination);g.connect(this.dest)},
 start(){
  const c=this.ctx,t=c.currentTime+.05;this.nodes=[];
  if(this.buf){const s=c.createBufferSource(),g=c.createGain();s.buffer=this.buf;g.gain.value=this.vol.voice;s.connect(g);this.out(g);s.start(t);this.nodes.push(s)}
  if(this.vol.music>0){
   const g=c.createGain();g.gain.value=this.vol.music*(this.mbuf?.6:.12);this.out(g);
   if(this.mbuf){const s=c.createBufferSource();s.buffer=this.mbuf;s.loop=true;s.connect(g);s.start(t);this.nodes.push(s)}
   else{const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=700;f.connect(g);
    [110,164.8,220,277.2].forEach((fr,i)=>{const o=c.createOscillator();o.type=i%2?'triangle':'sine';o.frequency.value=fr;o.detune.value=i*3;o.connect(f);o.start(t);this.nodes.push(o)})}
  }
 },
 stop(){this.nodes.forEach(n=>{try{n.stop()}catch(e){}});this.nodes=[]},
 sfx(k){
  const m={whoosh:['sawtooth',500,120,.35],thud:['sine',110,35,.3],pop:['sine',500,1000,.12]}[k];
  if(!this.ctx||!m)return;const c=this.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain();
  o.type=m[0];o.frequency.setValueAtTime(m[1],t);o.frequency.exponentialRampToValueAtTime(m[2],t+m[3]);
  g.gain.setValueAtTime(this.vol.sfx*.3,t);g.gain.exponentialRampToValueAtTime(.001,t+m[3]);
  o.connect(g);this.out(g);o.start(t);o.stop(t+m[3]+.05);
 }};
