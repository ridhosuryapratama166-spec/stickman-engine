// Rig berbasis sendi. Sudut diukur dari arah "bawah", positif = ke depan (+x).
const Character={
 cfg:{name:'Tokoh',head:20,torso:48,arm:32,fore:28,thigh:38,shin:38,w:6,color:'#ffffff',outline:'#111111'},
 load(o){Object.assign(this.cfg,o)},
 height(){const c=this.cfg;return c.thigh+c.shin+c.torso+c.head*2},
 draw(ctx,x,y,s,p,emo){
  const c=this.cfg,r=Math.PI/180,sn=Math.sin,cs=Math.cos;
  const hip=[x,y-(c.thigh+c.shin)*s+p.dy*s];
  const pt=(o,len,a)=>[o[0]+sn(a*r)*len*s,o[1]+cs(a*r)*len*s];
  const dir=[sn(p.lean*r),-cs(p.lean*r)];
  const neck=[hip[0]+dir[0]*c.torso*s,hip[1]+dir[1]*c.torso*s];
  const sh=[hip[0]+dir[0]*c.torso*.92*s,hip[1]+dir[1]*c.torso*.92*s];
  const hd=[neck[0]+dir[0]*c.head*s,neck[1]+dir[1]*c.head*s];
  const seg=[[hip,neck]];
  const limb=(o,l1,a1,l2,a2)=>{const m=pt(o,l1,a1),e=pt(m,l2,a2);seg.push([o,m],[m,e])};
  limb(hip,c.thigh,p.lHp,c.shin,p.lHp-p.lKn);limb(hip,c.thigh,p.rHp,c.shin,p.rHp-p.rKn);
  const L=p.lean*.5;
  limb(sh,c.arm,p.lSh+L,c.fore,p.lSh+L+p.lEl);limb(sh,c.arm,p.rSh+L,c.fore,p.rSh+L+p.rEl);
  ctx.lineCap=ctx.lineJoin='round';
  const stroke=(col,w)=>{ctx.strokeStyle=col;ctx.lineWidth=w*s;ctx.beginPath();seg.forEach(q=>{ctx.moveTo(q[0][0],q[0][1]);ctx.lineTo(q[1][0],q[1][1])});ctx.stroke()};
  stroke(c.outline,c.w+4);stroke(c.color,c.w);
  const R=c.head*s;
  ctx.fillStyle=c.color;ctx.strokeStyle=c.outline;ctx.lineWidth=3*s;
  ctx.beginPath();ctx.arc(hd[0],hd[1],R,0,7);ctx.fill();ctx.stroke();
  ctx.fillStyle=ctx.strokeStyle=c.outline;ctx.lineWidth=2*s;
  const ey=hd[1]-R*.15,k={angry:[-1,1],sad:[1,-1],surprised:[-2,-2],happy:[-.5,-.5],neutral:[0,0]}[emo]||[0,0];
  [hd[0]+R*.25,hd[0]+R*.62].forEach((ex,i)=>{
   ctx.beginPath();ctx.ellipse(ex,ey,R*.12,R*.15*(1-p.blink*.9)*(emo=='surprised'?1.4:1),0,0,7);ctx.fill();
   const a=k[0]*R*.16,b=k[1]*R*.16,by=ey-R*.36;
   ctx.beginPath();ctx.moveTo(ex-R*.16,by+(i?b:a));ctx.lineTo(ex+R*.16,by+(i?a:b));ctx.stroke()});
  const mx=hd[0]+R*.45,my=hd[1]+R*.5;ctx.beginPath();
  if(p.mouth>.08)ctx.ellipse(mx,my,R*.18,R*.06+R*.2*p.mouth,0,0,7);
  else if(emo=='happy')ctx.arc(mx,my-R*.1,R*.22,.15,Math.PI-.15);
  else if(emo=='sad')ctx.arc(mx,my+R*.2,R*.2,Math.PI+.3,-.3);
  else if(emo=='surprised')ctx.arc(mx,my,R*.14,0,7);
  else{ctx.moveTo(mx-R*.2,my);ctx.lineTo(mx+R*.2,my)}
  p.mouth>.08||emo=='surprised'?ctx.fill():ctx.stroke();
 }};
