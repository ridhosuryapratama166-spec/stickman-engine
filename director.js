// Analisis naskah berbasis aturan lokal (tanpa API).
const Director={
 W:s=>s.split(' '),
 LOC:{desa:'desa kampung sawah petani',kota:'kota kantor pasar mall toko',rumah:'rumah halaman',ruangan:'kamar ruang ruangan dapur kelas',jalan:'jalan jalanan mobil motor bus kendaraan',gedung:'gedung menara sekolah pabrik',hutan:'hutan pohon semak rimba',gunung:'gunung bukit puncak'},
 ACT:{fall:'jatuh terjatuh tersandung roboh',jump:'lompat melompat loncat meloncat',run:'lari berlari kabur mengejar dikejar',walk:'berjalan melangkah pergi menuju mendekati berangkat pulang',react:'kaget terkejut takut gemetar tersentak',sit:'duduk terduduk istirahat'},
 EMO:{happy:'senang bahagia gembira tertawa tersenyum',sad:'sedih menangis kecewa lelah',surprised:'kaget terkejut takut ngeri',angry:'marah kesal geram'},
 LIGHT:{night:'malam gelap',morning:'pagi subuh',dusk:'sore senja',rain:'hujan mendung badai'},
 first(map,words){for(const w of words)for(const k in map)if(this.W(map[k]).includes(w))return k;return null},
 prio(map,words){for(const k in map)if(this.W(map[k]).some(x=>words.includes(x)))return k;return null},
 analyze(text,audioDur){
  const sents=text.split(/(?<=[.!?])\s+|\n+/).map(s=>s.trim()).filter(Boolean);
  if(!sents.length)throw new Error('Naskah kosong.');
  const cnt={};sents.forEach(s=>s.split(/\s+/).forEach((w,i)=>{w=w.replace(/[^A-Za-z]/g,'');if(i>0&&/^[A-Z][a-z]{2,}$/.test(w))cnt[w]=(cnt[w]||0)+1}));
  const names=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).slice(0,3);
  const groups=[];let cur=[],wc=0;
  sents.forEach(s=>{cur.push(s);wc+=s.split(/\s+/).length;if(wc>=20){groups.push(cur.join(' '));cur=[];wc=0}});
  if(cur.length)groups.push(cur.join(' '));
  const totalWords=groups.reduce((a,g)=>a+g.split(/\s+/).length,0);
  const total=audioDur>0?audioDur+.5:Math.max(4,totalWords*.42);
  let loc='desa',light='day';
  const cyc=['close','dollyin','orbit','pan','dollyout','tilt','low'];
  const sc=groups.map((g,i)=>{
   const w=g.toLowerCase().replace(/[^a-z\s]/g,' ').split(/\s+/).filter(Boolean);
   loc=this.first(this.LOC,w)||loc;light=this.first(this.LIGHT,w)||light;
   const action=this.prio(this.ACT,w)||'talk',emotion=this.first(this.EMO,w)||'neutral';
   let shot=cyc[i%cyc.length];
   if(i==0)shot='wide';else if(action=='run'||action=='walk')shot='track';else if(action=='fall')shot='high';else if(action=='react')shot='dollyin';else if(action=='jump')shot='low';
   if(i==groups.length-1&&i>0)shot='dollyout';
   return{text:g,words:g.split(/\s+/).length,loc,light,action,emotion,shot,sfx:{jump:'whoosh',run:'whoosh',fall:'thud',react:'pop'}[action]||null};
  });
  let d=sc.map(s=>Math.max(2.2,total*s.words/totalWords)),sum=d.reduce((a,b)=>a+b,0),t=0,x=0;
  sc.forEach((s,i)=>{s.dur=d[i]*total/sum;s.start=t;t+=s.dur;s.end=t;s.x0=x;x+=({run:3.2,walk:1.5}[s.action]||0)*s.dur});
  return{scenes:sc,total,names,hero:names[0]||Character.cfg.name};
 }};
