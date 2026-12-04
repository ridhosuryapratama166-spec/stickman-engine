const Engine={
 plan:null,running:false,pose:Anim.base(),cur:-1,
 setup(cv,w,h){this.cv=cv;cv.width=w;cv.height=h;this.W=w;this.H=h;this.ctx=cv.getContext('2d');this.vbr=w*h>1e6?6e6:3e6},
 setPlan(p){this.plan=p;this.cur=-1;this.pose=Anim.base()},
 frame(t,dt){
  const sc=this.plan.scenes;let i=sc.findIndex(s=>t<s.end);if(i<0)i=sc.length-1;
  const s=sc[i],lt=t-s.start,u=Math.min(1,lt/s.dur),ctx=this.ctx,W=this.W,H=this.H;
  if(i!=this.cur){this.cur=i;AudioEngine.sfx(s.sfx)}
  Env.build(s.loc,s.light);
  const cx=s.x0+({run:3.2,walk:1.5}[s.action]||0)*lt,c=Cam.get(s.shot,u),cam=Env.cam;
  cam.position.set(cx+c.p[0],c.p[1],c.p[2]);cam.lookAt(cx+c.l[0],c.l[1],c.l[2]);
  Env.follow(cx);Env.r.render(Env.scene,cam);ctx.drawImage(Env.dom,0,0,W,H);
  const a=new THREE.Vector3(cx,0,0).project(cam),b=new THREE.Vector3(cx,1.7,0).project(cam);
  if(a.z<1){
   const fx=(a.x+1)/2*W,fy=(1-a.y)/2*H,px=(a.y-b.y)/2*H*-1;
   const sc2=Math.abs((1-b.y)/2*H-fy)/Character.height();
   const tg=Anim.pose(s.action,lt,s.emotion),k=1-Math.exp(-dt*14);
   for(const key in tg)this.pose[key]=key=='blink'?tg[key]:this.pose[key]+(tg[key]-this.pose[key])*(dt>0?k:1);
   Character.draw(ctx,fx,fy,sc2,this.pose,s.emotion);
  }
  if(lt<.35){ctx.fillStyle='rgba(0,0,0,'+(1-lt/.35)+')';ctx.fillRect(0,0,W,H)}
 },
 play(o){
  return new Promise(async(res,rej)=>{
   let rec=null;const chunks=[];
   try{
    await AudioEngine.resume();const total=this.plan.total;
    if(o.record){
     if(!window.MediaRecorder)throw new Error('Browser tidak mendukung MediaRecorder. Gunakan Chrome Android terbaru.');
     const stream=this.cv.captureStream(30);AudioEngine.dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
     const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
     if(!mime)throw new Error('Format WebM tidak didukung perangkat ini.');
     rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:this.vbr});
     rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
     rec.onerror=e=>rej(e.error||new Error('Perekam gagal.'));
     rec.onstop=()=>{const b=new Blob(chunks,{type:'video/webm'});b.size?res(b):rej(new Error('File rekaman kosong.'))};
     rec.start(1000);
    }
    const fin=()=>{this.running=false;AudioEngine.stop();if(rec){if(rec.state!='inactive')rec.stop()}else res(null)};
    AudioEngine.start();this.cur=-1;this.running=true;const t0=performance.now();let last=t0;
    const loop=now=>{
     if(!this.running)return fin();const t=(now-t0)/1000;
     if(t>=total)return fin();
     try{this.frame(t,Math.min(.1,(now-last)/1000))}catch(e){this.running=false;AudioEngine.stop();if(rec&&rec.state!='inactive')rec.onstop=null,rec.stop();return rej(e)}
     last=now;o.onProgress&&o.onProgress(t/total);requestAnimationFrame(loop)};
    requestAnimationFrame(loop);
   }catch(e){this.running=false;AudioEngine.stop();rej(e)}
  });
 },
 stop(){this.running=false}
};
