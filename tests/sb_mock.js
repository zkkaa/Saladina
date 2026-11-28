/* Mock Supabase untuk tes headless: disuntik lewat add_init_script SEBELUM skrip halaman (window.__SB_MOCK__).
   Meniru: auth (signInWithPassword/getSession/signOut/onAuthStateChange), rpc('is_staf') dan rpc('simpan_produk'),
   query builder select/insert/update/delete/eq/order/single, RLS (anon: hanya baca katalog; staf: semua),
   constraint (pengeluaran, produk, harga, aturan ukuran, bahan: format, panjang, unik, PK), cascade hapus produk -> harga.
   Sengaja meniru perilaku nyata: update/delete yang ditolak RLS = 0 baris TANPA galat; insert ditolak = galat 42501;
   rpc gagal = seluruh perubahan dibatalkan (transaksi).
   Kendali tes: M.fail (galat jaringan), M.delay (ms), M.lagSel (ms, latensi respons SELECT), M.expired (JWT kedaluwarsa), M._db() (isi tabel).
   window.__MOCK_ANON__=1 (dipasang per halaman) = halaman itu bertindak sebagai pelanggan tanpa login. Beberapa halaman dalam satu konteks berbagi satu database (localStorage).
   Kendali saat boot lewat localStorage: '__mockfail'='1' (jaringan mati sejak awal), '__mockdelay'=ms (jaringan lambat).
   Data tabel di localStorage '__mockdb' (bertahan saat reload), sesi di localStorage '__mocksess' (lintas tab, seperti storage klien nyata). */
(function(){
 const K='__mockdb',SK='__mocksess',KAT=['bahan_baku','kemasan','operasional','transport'],UKS=['mantap','spesial','istimewa'];
 const seed=()=>{const P=[['yogurt','Yogurt Granola Bowl','Yogurt dengan granola renyah, pisang, dan buah beri segar.','Yogurt Bowl','g2',false,[18000,23000,32000]],
  ['spesial','Salad Buah Spesial','Potongan buah segar pilihan dengan yogurt dan madu.','Salad Buah','g5',false,[15000,20000,28000]],
  ['tropis','Salad Tropis Segar','Mangga, nanas, dan kiwi dengan saus lemon madu.','Salad Buah','g4',false,[17000,22000,30000]],
  ['hijau','Salad Hijau Fresh','Kiwi, melon, dan anggur hijau dengan saus yogurt.','Salad Buah','g3',false,[16000,21000,29000]],
  ['citrus','Salad Citrus Boost','Jeruk, grapefruit, dan lemon yang menyegarkan.','Salad Buah','g4',false,[14000,19000,27000]],
  ['semangka','Salad Semangka Mint','Semangka, melon, dan mint dengan perasan jeruk nipis.','Salad Buah','g5',true,[13000,18000,26000]]];
  const B=[['apel','Apel','🍎',0],['stroberi','Stroberi','🍓',0],['kiwi','Kiwi','🥝',0],['mangga','Mangga','🥭',1],['pepaya','Pepaya','🍑',0],['anggur','Anggur','🍇',0],['melon','Melon','🍈',0],['pir','Pir','🍐',0]];
  return{produk:P.map((p,i)=>({id:p[0],nama:p[1],deskripsi:p[2],kategori:p[3],gradien:p[4],foto:null,habis:p[5],urutan:i})),
   harga_produk:P.flatMap(p=>UKS.map((u,i)=>({produk_id:p[0],ukuran:u,harga:p[6][i]}))),
   aturan_ukuran:[{ukuran:'mantap',nama:'Mantap',ml:250,maks_buah:3,harga_custom:15000},{ukuran:'spesial',nama:'Spesial',ml:350,maks_buah:4,harga_custom:20000},{ukuran:'istimewa',nama:'Istimewa',ml:500,maks_buah:5,harga_custom:28000}],
   bahan_buah:B.map((b,i)=>({id:b[0],nama:b[1],emoji:b[2],foto:null,habis:!!b[3],urutan:i})),
   pengeluaran:[],pesanan:[],pesanan_item:[],pesanan_counter:[]}};
 const load=()=>{try{const d=JSON.parse(localStorage.getItem(K));if(d&&d.t&&d.t.produk){['pesanan','pesanan_item','pesanan_counter','pengeluaran'].forEach(t=>{d.t[t]=d.t[t]||[]});return d}}catch(e){}
  return{seq:0,users:[{id:'u-staf',email:'staf.saladina@example.com',password:'saladina123'},{id:'u-cust',email:'pelanggan@example.com',password:'pelanggan123'}],staf:['u-staf'],t:seed()}};
 let db=load();const save=()=>localStorage.setItem(K,JSON.stringify(db));if(!localStorage.getItem(K))save();   /* seed langsung ditulis agar tes bisa mengubah data lewat localStorage */
 const sync=()=>{db=load()};   /* beberapa halaman dalam satu konteks berbagi satu database: baca ulang sebelum tiap operasi (operasi sinkron setelah wait(), jadi atomik) */
 const M={fail:localStorage.getItem('__mockfail')==='1',delay:+localStorage.getItem('__mockdelay')||0,expired:false,lagSel:0,listeners:[],_db:()=>(db=load())};
 const sess=()=>{if(window.__MOCK_ANON__)return null;try{return JSON.parse(localStorage.getItem(SK))}catch(e){return null}};   /* window.__MOCK_ANON__=1 (dipasang tes per halaman) = halaman ini pelanggan tanpa login walau halaman lain login */
 const isStaf=()=>{const s=sess();return!!(s&&!M.expired&&db.staf.includes(s.id))};
 const PUB=['produk','harga_produk','aturan_ukuran','bahan_buah'],PK={pesanan:['kode'],produk:['id'],bahan_buah:['id'],aturan_ukuran:['ukuran'],harga_produk:['produk_id','ukuran']};
 const wait=()=>new Promise(r=>setTimeout(r,M.delay));
 const NET={message:'TypeError: Failed to fetch'},JWT={status:401,code:'PGRST301',message:'JWT expired'};
 const E=(code,message)=>({code,message}),CK=m=>E('23514','violates check constraint: '+m);
 const len=(s,a,b)=>{const n=String(s==null?'':s).trim().length;return n>=a&&n<=b};
 const chk=(t,r,rows,old)=>{
  if(t==='pengeluaran'&&(!KAT.includes(r.kat)||!(r.nominal>0)||!/^\d{4}-\d{2}-\d{2}$/.test(r.tgl)||!r.ket||String(r.ket).length>120))return CK(t);
  if(t==='produk'&&(!/^[a-z0-9]{1,20}$/.test(r.id)||r.id==='custom'||!len(r.nama,1,40)||String(r.deskripsi||'').length>100||!/^g[2-5]$/.test(r.gradien||'g2')||(r.foto&&r.foto.length>400000)))return CK(t);
  if(t==='pesanan'&&!['menunggu','diproses','selesai','dibatalkan'].includes(r.status))return CK(t);
  if(t==='harga_produk'&&(!UKS.includes(r.ukuran)||!(r.harga>0)))return CK(t);
  if(t==='aturan_ukuran'&&(!UKS.includes(r.ukuran)||!(r.ml>0)||!(r.maks_buah>=1&&r.maks_buah<=20)||!(r.harga_custom>0)))return CK(t);
  if(t==='bahan_buah'){if(!/^[a-z0-9]{1,40}$/.test(r.id)||!len(r.nama,1,40)||(r.foto&&r.foto.length>200000))return CK(t);
   if(rows.some(x=>x!==old&&String(x.nama).toLowerCase()===String(r.nama).toLowerCase()))return E('23505','duplicate key value violates unique constraint "bahan_buah_nama_uq"')}
  if(PK[t]&&rows.some(x=>x!==old&&PK[t].every(c=>x[c]===r[c])))return E('23505','duplicate key value violates unique constraint (primary key)');
  return null};
 const fin=(q,d)=>q.op!=='select'&&!q.ret?{data:null,error:null}:q.one?(d.length===1?{data:d[0],error:null}:{data:null,error:{code:'PGRST116',message:'JSON object requested, multiple (or no) rows returned'}}):{data:d,error:null};
 class Q{constructor(t){this.t=t;this.op='select';this.fl=[];this.o=null;this.ret=false;this.one=false}
  select(c){this.cols=c||'*';if(this.op!=='select')this.ret=true;return this}
  insert(r){this.op='insert';this.r=r;return this}
  update(r){this.op='update';this.r=r;return this}
  delete(){this.op='delete';return this}
  eq(c,v){this.fl.push([c,v]);return this}
  order(c,{ascending=true}={}){this.o=[c,ascending];return this}
  single(){this.one=true;return this}
  then(a,b){return this.run().then(a,b)}
  async run(){await wait();
   if(M.fail)return{data:null,error:NET};
   if(M.expired&&sess())return{data:null,error:JWT};
   sync();const rows=db.t[this.t];if(!rows)return{data:null,error:{code:'42P01',message:'relation does not exist'}};
   const m=r=>this.fl.every(([c,v])=>r[c]===v),staf=isStaf();
   if(this.op==='select'){let d=(PUB.includes(this.t)||staf)?rows.filter(m).map(x=>({...x})):[];
    if(this.o){const[c,asc]=this.o;d.sort((a,b)=>(a[c]>b[c]?1:a[c]<b[c]?-1:0)*(asc?1:-1))}
    if(this.t==='pesanan'&&/pesanan_item\(/.test(this.cols||''))d.forEach(r=>{r.pesanan_item=db.t.pesanan_item.filter(i=>i.kode===r.kode).map(i=>({...i}))});   /* embedding PostgREST */
    if(M.lagSel)await new Promise(r=>setTimeout(r,M.lagSel));   /* latensi RESPONS: data dibaca sekarang tetapi baru tiba lagi nanti (uji balapan segarkan vs tulis) */
    return fin(this,d)}
   if(!staf)return this.op==='insert'?{data:null,error:E('42501','new row violates row-level security policy')}:{data:[],error:null};
   if(this.op==='insert'){const base=this.t==='pengeluaran'?{id:'r'+(++db.seq),created_at:new Date().toISOString()}:{},r={...base,...this.r},e=chk(this.t,r,rows,null);if(e)return{data:null,error:e};rows.push(r);save();return fin(this,[{...r}])}
   const hit=rows.filter(m);
   if(this.op==='update'){for(const r of hit){const e=chk(this.t,{...r,...this.r},rows,r);if(e)return{data:null,error:e}}hit.forEach(r=>Object.assign(r,this.r));save();return fin(this,hit.map(x=>({...x})))}
   db.t[this.t]=rows.filter(r=>!m(r));
   if(this.t==='produk'){const ids=hit.map(x=>x.id);db.t.harga_produk=db.t.harga_produk.filter(h=>!ids.includes(h.produk_id))}   /* on delete cascade */
   save();return fin(this,hit.map(x=>({...x})))}}
 M.from=t=>new Q(t);
 M.rpc=async(n,a)=>{await wait();sync();if(M.fail)return{data:null,error:NET};if(M.expired&&sess())return{data:null,error:JWT};
  if(n==='is_staf')return{data:isStaf(),error:null};
  if(n==='simpan_produk'){
   if(!isStaf())return{data:null,error:E('42501','permission denied for function simpan_produk')};
   const snap=JSON.stringify([db.t.produk,db.t.harga_produk]),rb=e=>{const s=JSON.parse(snap);db.t.produk=s[0];db.t.harga_produk=s[1];return{data:null,error:e}};
   const H=a.p_harga;if(!Array.isArray(H)||H.length!==3)return rb(E('P0001','harga harus untuk 3 ukuran'));
   const P=db.t.produk,nama=String(a.p_nama||'').trim();
   if(a.p_baru){const r={id:a.p_id,nama,deskripsi:a.p_deskripsi||'',kategori:a.p_kategori||'Salad Buah',gradien:a.p_gradien||'g2',foto:a.p_foto_ubah?(a.p_foto||null):null,habis:false,urutan:P.length?Math.max(...P.map(x=>x.urutan))+1:0},e=chk('produk',r,P,null);if(e)return rb(e);P.push(r)}
   else{const r=P.find(x=>x.id===a.p_id);if(!r)return rb(E('P0001','produk tidak ditemukan atau tidak diizinkan'));
    const n={...r,nama,deskripsi:a.p_deskripsi||'',foto:a.p_foto_ubah?(a.p_foto||null):r.foto},e=chk('produk',n,P,r);if(e)return rb(e);Object.assign(r,n)}
   for(let i=0;i<3;i++){const HP=db.t.harga_produk,old=HP.find(h=>h.produk_id===a.p_id&&h.ukuran===UKS[i]),n={produk_id:a.p_id,ukuran:UKS[i],harga:H[i]},e=chk('harga_produk',n,HP,old);if(e)return rb(e);if(old)old.harga=H[i];else HP.push(n)}
   save();return{data:null,error:null}}
  if(n==='buat_pesanan'){
   /* meniru public.buat_pesanan (security definer): harga/nama/total/kode dari SERVER; semua-atau-tidak-sama-sekali (pencacah ikut dibatalkan; urutan identity TIDAK dibatalkan, seperti Postgres) */
   const snap=JSON.stringify([db.t.pesanan,db.t.pesanan_item,db.t.pesanan_counter]),rb=m=>{const s=JSON.parse(snap);db.t.pesanan=s[0];db.t.pesanan_item=s[1];db.t.pesanan_counter=s[2];return{data:null,error:{code:'P0001',status:400,message:m}}};
   const src=a.p_sumber||'website';
   if(!['website','whatsapp'].includes(src))return rb('sumber tidak valid');
   if(src==='whatsapp'&&!isStaf())return rb('hanya staf');
   const nama=String(a.p_nama||'').trim(),wa=String(a.p_wa||'').trim(),alamat=String(a.p_alamat||'').trim();
   if(!nama||!wa||!alamat)return rb('data pemesan tidak lengkap');
   const its=a.p_items;if(!Array.isArray(its)||!its.length||its.length>50)return rb('item pesanan tidak valid');
   const now=Date.now(),tgl=new Date(now+7*36e5).toISOString().slice(0,10);
   let c=db.t.pesanan_counter.find(x=>x.tgl===tgl);if(c)c.n++;else{c={tgl,n:1};db.t.pesanan_counter.push(c)}
   const kode='SLD-'+tgl.replace(/-/g,'')+'-'+String(c.n).padStart(3,'0'),rows=[];let total=0,porsi=0;
   for(const it of its){
    const qty=Number(it.qty);if(it.qty==null||!Number.isInteger(qty)||qty<1||qty>99)return rb('jumlah tidak valid');
    const ar=db.t.aturan_ukuran.find(x=>x.ukuran===it.ukode);if(!ar)return rb('ukuran tidak valid');
    const uk=ar.nama+' ('+ar.ml+' ml)';let nm,hg,buah=[];
    if(it.pid==='custom'){nm='Custom Salad';hg=ar.harga_custom;buah=Array.isArray(it.buah)?it.buah.map(String):[];
     if(buah.length<1||buah.length>ar.maks_buah)return rb('jumlah buah tidak valid');
     if(new Set(buah).size!==buah.length)return rb('buah duplikat');
     if(buah.some(b=>!db.t.bahan_buah.some(f=>f.nama===b&&!f.habis)))return rb('buah tidak tersedia')}
    else{const p=db.t.produk.find(x=>x.id===it.pid&&!x.habis),h=p&&db.t.harga_produk.find(x=>x.produk_id===p.id&&x.ukuran===it.ukode);if(!h)return rb('produk tidak tersedia');nm=p.nama;hg=h.harga}
    rows.push({id:++db.seq,kode,nama:nm,uk,ukode:it.ukode,qty,harga:hg,note:String(it.note||'').slice(0,120),buah});total+=hg*qty;porsi+=qty}
   db.t.pesanan.push({kode,status:'menunggu',sumber:src,nama:nama.slice(0,100),wa:wa.slice(0,30),email:String(a.p_email||'').trim().slice(0,120),alamat:alamat.slice(0,300),total,porsi,waktu:new Date(now).toISOString()});
   db.t.pesanan_item.push(...rows);save();
   return{data:{kode,total,porsi,waktu:now,items:rows.map(({nama,uk,ukode,qty,harga,note,buah})=>({nama,uk,ukode,qty,harga,note,buah}))},error:null}}
  return{data:null,error:{message:'function not found'}}};
 M.auth={
  async getSession(){await wait();sync();const s=sess();return{data:{session:s?{user:{id:s.id,email:s.email}}:null},error:null}},
  async signInWithPassword({email,password}){await wait();sync();
   if(M.fail)return{data:null,error:{status:0,name:'AuthRetryableFetchError',message:'Failed to fetch'}};
   const u=db.users.find(x=>x.email===email&&x.password===password);
   if(!u)return{data:null,error:{status:400,message:'Invalid login credentials'}};
   localStorage.setItem(SK,JSON.stringify({id:u.id,email:u.email}));M.expired=false;return{data:{session:{}},error:null}},
  async signOut(){localStorage.removeItem(SK);M.listeners.forEach(f=>f('SIGNED_OUT'));return{error:null}},
  onAuthStateChange(f){M.listeners.push(f);return{data:{subscription:{unsubscribe(){}}}}}};
 window.__SB_MOCK__=M;
})(); 