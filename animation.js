const Anim={
 E:{inOut:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,out:t=>1-Math.pow(1-t,3)},
 base(){return{lean:0,lSh:0,lEl:15,rSh:0,rEl:15,lHp:0,lKn:0,rHp:0,rKn:0,dy:0,mouth:0,blink:0}},
 pose(a,t,emo){
  const p=this.base(),S=Math.sin,PI=Math.PI,c=Character.cfg,E=this.E,m=Math.max;
  if(a=='walk'||a=='run'){
   const run=a=='run',ph=t*(run?2.4:1.3)*2*PI,A=run?58:30,K=run?75:35,G=run?1.3:.9;
   p.lHp=A*S(ph);p.rHp=-p.lHp;p.lKn=K*m(0,S(ph+1.6));p.rKn=K*m(0,S(ph+1.6+PI));
   p.lSh=-p.lHp*G;p.rSh=-p.rHp*G;p.lEl=p.rEl=run?85:20;p.lean=run?14:3;p.dy=-Math.abs(S(ph))*(run?7:3);
  }else if(a=='jump'){
   const j=(t%1.4)/1.4;
   if(j<.2){const k=j/.2;p.dy=12*k;p.lHp=p.rHp=40*k;p.lKn=p.rKn=70*k;p.lSh=p.rSh=-30*k}
   else{const v=S(PI*(j-.2)/.8);p.dy=-70*v;p.lHp=p.rHp=35*v;p.lKn=p.rKn=50*v;p.lSh=p.rSh=140*v}
  }else if(a=='fall'){
   const u=E.out(Math.min(t/.7,1));p.lean=85*u;p.dy=(c.thigh+c.shin-8)*u;p.lHp=60*u;p.rHp=-20*u;p.lKn=40*u;p.rKn=20*u;
   p.lSh=130*u+20*S(t*9)*u;p.rSh=110*u+20*S(t*8+1)*u;
  }else if(a=='sit'){
   const u=E.inOut(Math.min(t/.5,1));p.dy=c.thigh*u;p.lHp=p.rHp=90*u;p.lKn=p.rKn=90*u;p.lSh=20*u;p.rSh=30*u;p.lEl=p.rEl=50*u;
  }else if(a=='react'){
   const u=E.out(Math.min(t/.25,1));p.lean=-12*u+S(t*30)*u;p.lSh=p.rSh=100*u;p.lEl=p.rEl=30;p.dy=-6*u;
  }else{p.dy=S(t*2);p.lSh=3*S(t*1.7);p.rSh=-3*S(t*1.7)}
  if(a!='fall'){
   p.mouth=Math.abs(S(t*10))*(.5+.5*S(t*3.1));
   if(a=='idle'||a=='talk'){const g=emo=='sad'?.4:1;p.rSh=(50+20*S(t*3.3))*g;p.rEl=(60+25*S(t*4.1))*g;p.lSh=(10+8*S(t*2.7))*g}
  }
  if(emo=='sad')p.lean+=8;if(emo=='happy')p.dy+=S(t*5)*2;
  p.blink=(t%3.2)<.12?1:0;return p;
 }};
