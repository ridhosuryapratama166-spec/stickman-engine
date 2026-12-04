// Posisi relatif terhadap tokoh (x tokoh ditambahkan oleh renderer).
const Cam={
 get(shot,u){
  const L=(a,b,t)=>a+(b-a)*t,e=Anim.E.inOut(u);
  switch(shot){
   case'close':return{p:[1.2,1.6,L(5.2,4.4,e)],l:[0,1.45,0]};
   case'dollyin':return{p:[0,1.8,L(16,7,e)],l:[0,1.3,0]};
   case'dollyout':return{p:[0,1.8,L(6,17,e)],l:[0,1.3,0]};
   case'pan':return{p:[0,2.2,12],l:[L(-5,5,e),1.4,0]};
   case'tilt':return{p:[0,1,10],l:[0,L(.4,2.6,e),0]};
   case'orbit':{const a=L(-.7,.7,e);return{p:[Math.sin(a)*12,2.5,Math.cos(a)*12],l:[0,1.3,0]}}
   case'low':return{p:[2,.35,8],l:[0,1.7,0]};
   case'high':return{p:[0,12,9],l:[0,.5,0]};
   case'track':return{p:[L(4,2,e),2,10],l:[1.5,1.3,0]};
   default:return{p:[0,3.5,L(18,16,e)],l:[0,1.6,0]};
  }}};
