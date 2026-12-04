const Env={
 q:1,key:null,lights:[],
 init(w,h){
  this.r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  this.r.setPixelRatio(1);this.r.setSize(w,h,false);this.r.shadowMap.enabled=true;
  this.dom=this.r.domElement;this.scene=new THREE.Scene();
  this.cam=new THREE.PerspectiveCamera(50,w/h,.1,300);this.g=new THREE.Group();this.scene.add(this.g)},
 resize(w,h){this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()},
 n(v){return Math.max(2,Math.round(v*this.q))},
 mat(c){return new THREE.MeshLambertMaterial({color:c})},
 add(geo,col,x,y,z,hh){const m=new THREE.Mesh(geo,this.mat(col));m.position.set(x,y+hh/2,z);m.castShadow=m.receiveShadow=true;this.g.add(m);return m},
 box(w,h,d,c,x,y,z){return this.add(new THREE.BoxGeometry(w,h,d),c,x,y,z,h)},
 cone(r,h,c,x,y,z,seg){return this.add(new THREE.ConeGeometry(r,h,seg||6),c,x,y,z,h)},
 cyl(r,h,c,x,y,z){return this.add(new THREE.CylinderGeometry(r,r,h,8),c,x,y,z,h)},
 tree(x,z,s,c){this.cyl(.3*s,2*s,0x6b4a2b,x,0,z);this.cone(1.6*s,4*s,c||0x2e7d32,x,2*s,z,7)},
 car(x,z,c){this.box(4,.9,1.9,c,x,.4,z);this.box(2.1,.8,1.7,c,x-.2,1.3,z);
  [[-1.3,-.9],[1.3,-.9],[-1.3,.9],[1.3,.9]].forEach(w=>{const m=this.cyl(.45,.3,0x111111,x+w[0],.45,z+w[1]);m.rotation.x=Math.PI/2;m.position.y=.45})},
 road(c,w){this.box(400,.05,w,c,0,0,0)},
 build(type,light){
  const key=type+light;if(key==this.key)return;this.key=key;
  while(this.g.children.length){const o=this.g.children.pop();o.geometry&&o.geometry.dispose();o.material&&o.material.dispose()}
  this.lights.forEach(l=>this.scene.remove(l));this.lights=[];
  let sd=7+type.length*13;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const D={day:[0x87ceeb,0xffffff,1,.6,[20,30,20]],morning:[0xffd9a0,0xffcf8a,.9,.55,[-30,12,20]],dusk:[0xff8a5a,0xff7a3a,.8,.45,[30,8,10]],night:[0x0a1030,0x6f86ff,.35,.28,[-15,30,10]],rain:[0x6b7785,0xcfd8e0,.4,.6,[10,30,10]]}[light]||[0x87ceeb,0xffffff,1,.6,[20,30,20]];
  this.scene.background=new THREE.Color(D[0]);this.scene.fog=new THREE.Fog(D[0],25,110);
  const am=new THREE.AmbientLight(0xffffff,D[3]),sun=new THREE.DirectionalLight(D[1],D[2]);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=sc.bottom=-40;sc.right=sc.top=40;sc.far=120;
  this.sun=sun;this.sp=D[4];this.scene.add(am,sun,sun.target);this.lights=[am,sun,sun.target];
  const gc={desa:0x5aa84a,kota:0x777777,rumah:0x6bb35a,ruangan:0xb08d5f,jalan:0x6a8f55,gedung:0x888888,hutan:0x2f6a35,gunung:0x7a8b6a}[type]||0x5aa84a;
  this.box(400,.1,120,gc,0,-.1,-20);
  const tint=[0xc9ced6,0xaab4c4,0x99a3b3,0xd8d2c4];
  const row=(n,x0,dx,fn)=>{for(let i=0;i<n;i++)fn(x0+i*dx+R()*dx*.4,i)};
  if(type=='desa'){
   row(this.n(10),-80,17,(x)=>{const z=-9-R()*6;this.box(5,3,5,0xe8d8b8,x,0,z);const c=this.cone(4.2,2.5,0xb5502e,x,3,z,4);c.rotation.y=Math.PI/4});
   row(this.n(14),-80,11,x=>this.tree(x,-5-R()*10,1+R()*.5));
   row(5,-90,38,x=>this.cone(25,20,0x6b7f8f,x,0,-60,5));
  }else if(type=='kota'){
   this.road(0x333333,12);row(this.n(14),-80,12,x=>this.box(6+R()*3,8+R()*17,6,tint[(R()*4)|0],x,0,-12-R()*6));
   this.car(8,3,0xc0392b);
  }else if(type=='rumah'){
   row(7,-84,28,(x,i)=>{this.box(12,6,8,[0xe8d8b8,0xd9e4ee,0xf0d0c0][i%3],x,0,-8);const c=this.cone(10,4,0x8b3a2b,x,6,-8,4);c.rotation.y=Math.PI/4;this.box(1.6,3,.3,0x5a3a20,x,0,-3.8)});
   row(this.n(10),-80,16,x=>this.tree(x,-14-R()*4,1.2));
  }else if(type=='ruangan'){
   this.box(400,10,.5,0xd9cbb0,0,0,-6);row(12,-80,14,x=>this.box(4,3,.2,0x9fd3ff,x,3,-5.7));
   row(8,-80,20,x=>{this.box(3,1.1,1.5,0x8a5a2b,x,0,-3);this.box(.9,1,.9,0x6e4a22,x+2.4,0,-3)});
  }else if(type=='jalan'){
   this.road(0x333333,12);row(21,-80,8,x=>this.box(3,.06,.4,0xffffff,x,0,3));
   row(14,-80,12,x=>{this.cyl(.12,5,0x444444,x,0,-5.5);this.box(1.2,.2,.4,0xffe08a,x,5,-5.5)});
   this.car(-6,-2.5,0x2980b9);this.car(14,3,0xf1c40f);row(this.n(8),-80,20,x=>this.tree(x,-9,1.1));
  }else if(type=='gedung'){
   row(this.n(16),-80,10,x=>this.box(8,20+R()*20,7,tint[(R()*4)|0],x,0,-9-R()*3));
  }else if(type=='hutan'){
   row(this.n(30),-80,5.5,x=>this.tree(x,-3-R()*22,1+R()*.8,R()>.5?0x2e7d32:0x1b5e20));
  }else{
   row(7,-90,28,x=>{const z=-25-R()*20,h=15+R()*15;this.cone(18,h,0x6f7f6a,x,0,z,5);this.cone(5,h*.3,0xffffff,x,h*.7,z,5)});
   row(this.n(8),-80,20,x=>this.tree(x,-8-R()*6,1.3,0x1f5a2a));
  }
 },
 follow(x){this.sun.position.set(x+this.sp[0],this.sp[1],this.sp[2]);this.sun.target.position.set(x,0,0)}
};
