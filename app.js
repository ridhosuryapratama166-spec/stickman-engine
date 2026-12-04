const $=id=>document.getElementById(id);
const SAMPLE=`Pagi itu Budi berjalan keluar dari rumah di desa. Udara terasa segar dan Budi merasa senang.
Tiba-tiba hujan turun dan Budi berlari menuju jalan raya. Ia tersandung dan jatuh di tengah jalan.
Sebuah mobil melintas, Budi terkejut dan melompat ke pinggir. Sore harinya Budi duduk di kamar, lelah tapi lega.`;
let plan=null,audioDur=0,busy=false,url=null;
const say=m=>$('status').textContent=m,prog=p=>$('bar').style.width=Math.round(p*100)+'%';
function size(){const q=+$('quality').value,r=$('ratio').value;
 return r=='9:16'?[q,Math.round(q*16/9)]:r=='16:9'?[Math.round(q*16/9),q]:[q,q]}
function fillChar(){const c=Character.cfg;$('cName').value=c.name;$('cColor').value=c.color;$('cW').value=c.w;$('cHead').value=c.head}
function readChar(){Character.load({name:$('cName').value||'Tokoh',color:$('cColor').value,w:+$('cW').value,head:+$('cHead').value})}
function lock(b){busy=b;['bGen','bPrev','bRec'].forEach(i=>$(i).disabled=b||(i!='bGen'&&!plan));$('bStop').disabled=!b}
async function init(){
 $('script').value=SAMPLE;
 try{const j=await(await fetch('character-bible.json')).json();Character.load(j.characters.default)}catch(e){}
 try{const s=localStorage.getItem('shce.char');if(s)Character.load(JSON.parse(s))}catch(e){}
 fillChar();
 if(typeof THREE=='undefined')say('Three.js gagal dimuat. Periksa koneksi internet.');
}
function prep(){
 readChar();const[w,h]=size();
 if(!Env.r)Env.init(w,h);else Env.resize(w,h);
 Env.q=+$('quality').value==720?.6:1;Env.key=null;
 AudioEngine.init();AudioEngine.vol.voice=+$('vVoice').value;AudioEngine.vol.music=+$('vMusic').value;
 Engine.setup($('stage'),w,h);Engine.setPlan(plan);
}
$('fScript').onchange=e=>{const f=e.target.files[0];if(f)f.text().then(t=>{$('script').value=t;say('Naskah dimuat.')})};
$('fVoice').onchange=async e=>{const f=e.target.files[0];if(!f)return;
 try{audioDur=await AudioEngine.load(f);say('Voice-over dimuat: '+audioDur.toFixed(1)+' detik. Tekan Generate lagi.')}
 catch(err){audioDur=0;say('Voice-over tidak bisa dibaca: '+err.message)}};
$('fMusic').onchange=async e=>{const f=e.target.files[0];if(!f)return;
 try{await AudioEngine.loadMusic(f);say('Musik dimuat.')}catch(err){say('Musik gagal dibaca.')}};
$('bSave').onclick=()=>{readChar();try{localStorage.setItem('shce.char',JSON.stringify(Character.cfg));say('Karakter tersimpan.')}catch(e){say('Gagal menyimpan.')}};
$('bGen').onclick=()=>{
 try{readChar();plan=Director.analyze($('script').value,audioDur)}catch(e){return say(e.message)}
 $('scenes').innerHTML='<p>Tokoh: '+plan.hero+(plan.names.length>1?' (juga disebut: '+plan.names.slice(1).join(', ')+')':'')+' · Durasi '+plan.total.toFixed(1)+' dtk</p>'+
  plan.scenes.map((s,i)=>'<div class="sc"><b>Adegan '+(i+1)+'</b> '+s.dur.toFixed(1)+' dtk<br><span>'+s.loc+', '+s.light+', aksi '+s.action+', emosi '+s.emotion+', kamera '+s.shot+'</span></div>').join('');
 lock(false);say('Animasi siap. Coba Preview.');
};
async function run(record){
 if(!plan||busy)return;lock(true);$('dl').hidden=true;prog(0);
 try{prep();say(record?'Merekam… biarkan layar tetap menyala dan tab terbuka.':'Preview berjalan…');
  const blob=await Engine.play({record,onProgress:prog});
  if(record){
   if(!blob||!blob.size)throw new Error('File belum tersedia.');
   if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);
   $('dl').href=url;$('dl').download='stickman-'+Date.now()+'.webm';$('dl').hidden=false;
   say('Selesai. File siap diunduh ('+(blob.size/1048576).toFixed(1)+' MB). Konversi ke MP4 lewat Termux (lihat README).');
  }else say('Preview selesai.');prog(1);
 }catch(e){
  let m='Gagal: '+(e.message||e);
  if($('quality').value=='1080'){$('quality').value='720';m+=' Kualitas diturunkan ke 720p, coba lagi.'}
  say(m);prog(0);
 }
 lock(false);
}
$('bPrev').onclick=()=>run(false);$('bRec').onclick=()=>run(true);$('bStop').onclick=()=>Engine.stop();
lock(false);init();
