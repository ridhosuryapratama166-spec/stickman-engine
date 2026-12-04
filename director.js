// Analisis naskah berbasis aturan lokal (tanpa API).
// Naskah dipecah per klausa; tiap kata aksi di dalam klausa menjadi satu adegan sendiri, sesuai urutan kemunculannya.
const Director={
 W:s=>s.split(' '),
 LOC:{desa:'desa kampung sawah petani',kota:'kota kantor pasar mall toko',rumah:'rumah halaman',ruangan:'kamar ruang ruangan dapur kelas',jalan:'jalan jalanan mobil motor bus kendaraan',gedung:'gedung menara sekolah pabrik',hutan:'hutan pohon semak rimba',gunung:'gunung bukit puncak'},
 ACT:{fall:'jatuh terjatuh tersandung roboh',jump:'lompat melompat loncat meloncat',run:'lari berlari kabur mengejar dikejar',walk:'berjalan melangkah pergi berangkat pulang',react:'kaget terkejut takut gemetar tersentak',sit:'duduk terduduk istirahat'},
 EMO:{happy:'senang bahagia gembira tertawa tersenyum lega',sad:'sedih menangis kecewa lelah',surprised:'kaget terkejut takut ngeri',angry:'marah kesal geram'},
 LIGHT:{night:'malam gelap',morning:'pagi subuh',dusk:'sore senja',rain:'hujan mendung badai'},
 first(map,words){for(const w of words)for(const k in map)if(this.W(map[k]).includes(w))return k;return null},
 analyze(text,audioDur){
  const sents=text.split(/(?<=[.!?])\s+|\n+/).map(s=>s.trim()).filter(Boolean);
  if(!sents.length)throw new Error('Naskah kosong.');
  const cnt={};sents.forEach(s=>s.split(/\s+/).forEach((w,i)=>{w=w.replace(/[^A-Za-z]/g,'');if(i>0&&/^[A-Z][a-z]{2,}$/.test(w))cnt[w]=(cnt[w]||0)+1}));
  const names=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).slice(0,3);
  const clauses=[];
  sents.forEach(s=>s.split(/[,;]|\s+(?=lalu\b|kemudian\b|tiba-tiba\b|namun\b|tetapi\b|tapi\b|setelah itu\b)/i).map(c=>(c||'').trim()).filter(Boolean).forEach(c=>{
   if(c.split(/\s+/).length<3&&clauses.length)clauses[clauses.length-1]+=' '+c;else clauses.push(c)}));
  const aw={};for(const k in this.ACT)this.W(this.ACT[k]).forEach(x=>aw[x]=k);
  let loc='desa',light='day';
  const sc=[],cyc=['close','dollyin','orbit','pan','dollyout','tilt','low'];
  clauses.forEach(g=>{
   const w=g.toLowerCase().replace(/[^a-z\s]/g,' ').split(/\s+/).filter(Boolean);
   loc=this.first(this.LOC,w)||loc;light=this.first(this.LIGHT,w)||light;
   const emotion=this.first(this.EMO,w)||'neutral',acts=[];
   w.forEach(x=>{const a=aw[x];if(a&&acts[acts.length-1]!=a)acts.push(a)});
   if(!acts.length)acts.push('talk');
   const n=g.split(/\s+/).length;
   acts.forEach(action=>sc.push({text:g,words:Math.max(3,Math.ceil(n/acts.length)),loc,light,action,emotion,sfx:{jump:'whoosh',run:'whoosh',fall:'thud',react:'pop'}[action]||null}));
  });
  sc.forEach((s,i)=>{
   let shot=cyc[i%cyc.length];
   if(i==0)shot='wide';else if(s.action=='run'||s.action=='walk')shot='track';else if(s.action=='fall')shot='high';else if(s.action=='react')shot='dollyin';else if(s.action=='jump')shot='low';
   if(i==sc.length-1&&i>0&&(s.action=='talk'||s.action=='sit'))shot='dollyout';
   s.shot=shot});
  const totalWords=sc.reduce((a,s)=>a+s.words,0);
  const total=audioDur>0?audioDur+.5:Math.max(4,totalWords*.42);
  const d=sc.map(s=>Math.max(s.action=='fall'?3:2.2,total*s.words/totalWords)),sum=d.reduce((a,b)=>a+b,0);
  let t=0,x=0;
  sc.forEach((s,i)=>{s.dur=d[i]*total/sum;s.start=t;t+=s.dur;s.end=t;s.x0=x;x+=({run:3.2,walk:1.5}[s.action]||0)*s.dur});
  return{scenes:sc,total,names,hero:names[0]||Character.cfg.name};
 }};
