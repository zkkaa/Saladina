from playwright.sync_api import sync_playwright
import os,pathlib,base64
HERE=pathlib.Path(__file__).resolve().parent
MOCK=str(HERE/'sb_mock.js')
PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')
# Tes mode DB memerlukan localStorage yang bertahan lintas reload. Lewat file:// Chromium headless sering memberi localStorage kosong
# (terukur: sekitar 4 dari 10 run lulus); lewat HTTP stabil (12 dari 12 lulus). Karena itu tes menyalakan server HTTP sendiri
# (proses terpisah) atau memakai SALADINA_URL bila diberikan. Penyebab file:// tidak stabil belum dipahami.
import subprocess,socket,sys,atexit,time
def _start_server():
    s=socket.socket(); s.bind(('127.0.0.1',0)); port=s.getsockname()[1]; s.close()
    pr=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1','--directory',str(HERE.parent)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    atexit.register(pr.terminate)
    for _ in range(60):
        try: socket.create_connection(('127.0.0.1',port),timeout=0.2).close(); break
        except OSError: time.sleep(0.1)
    return f'http://127.0.0.1:{port}/index.html'
URL=os.environ.get('SALADINA_URL') or _start_server()
FAILS=[]
def chk(c,msg):
    print('OK    ' if c else 'GAGAL ',msg)
    if not c: FAILS.append(msg)
READY="typeof DB!=='undefined'&&DB.ready"
with sync_playwright() as p:
    b=p.chromium.launch()
    # ===== A. gerbang muat: halaman pelanggan menunggu data siap (jaringan lambat), tidak menampilkan data bawaan dulu =====
    cA=b.new_context(viewport={'width':1512,'height':982}); cA.add_init_script("localStorage.setItem('__mockdelay','700')"); cA.add_init_script(path=MOCK); a=cA.new_page()
    a.goto(URL+'#menu'); a.wait_for_timeout(300)
    chk('Memuat' in a.inner_text('#view') and a.locator('.mk').count()==0,'jaringan lambat: #menu menampilkan "Memuat…" dan BELUM menampilkan kartu menu')
    a.wait_for_function(READY,timeout=15000); a.wait_for_timeout(300)
    chk(a.locator('.mk').count()==6,'setelah data siap: 6 kartu menu tampil'); cA.close()

    ctx=b.new_context(viewport={'width':1512,'height':982}); ctx.add_init_script(path=MOCK); pg=ctx.new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    def go(h): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(250)
    def reload(): pg.reload(); pg.wait_for_function(READY,timeout=15000); pg.wait_for_timeout(300)
    def H(): return pg.evaluate('location.hash')
    def T(t): return pg.evaluate(f"__SB_MOCK__._db().t['{t}']")
    def toast(): return pg.inner_text('#toast span')
    def login():
        go('staf/login'); pg.fill('#sf-u','staf.saladina'); pg.fill('#sf-p','saladina123'); pg.click('[data-sa=login]'); pg.wait_for_timeout(500)
    pg.goto(URL); pg.wait_for_function(READY,timeout=15000); pg.wait_for_timeout(300)
    # ===== B. katalog dibaca dari DB (bukan dari data bawaan/localStorage) =====
    chk(pg.evaluate('MENU.length')==6 and pg.evaluate('UK.length')==3 and pg.evaluate('BUAH.length')==8,'katalog termuat: 6 menu, 3 ukuran, 8 buah')
    pg.evaluate("""()=>{const d=JSON.parse(localStorage.getItem('__mockdb'));d.t.produk[0].nama='Yogurt DB';d.t.harga_produk.find(h=>h.produk_id==='yogurt'&&h.ukuran==='mantap').harga=19000;
      d.t.aturan_ukuran.find(a=>a.ukuran==='mantap').harga_custom=16500;d.t.bahan_buah.find(x=>x.id==='kiwi').habis=true;localStorage.setItem('__mockdb',JSON.stringify(d))}""")
    reload(); go('menu')
    chk('Yogurt DB' in pg.inner_text('.mk >> nth=0') and 'Rp19.000' in pg.inner_text('.mk >> nth=0'),'data diubah DI DB -> halaman menu ikut berubah (Yogurt DB, Rp19.000)')
    go('custom'); chk('Rp16.500' in pg.inner_text('.sz >> nth=0') and 'hb' in pg.locator('.fr:has-text("Kiwi")').get_attribute('class'),'Custom Salad: harga ukuran 16.500 dan Kiwi habis, sesuai DB')
    chk(pg.evaluate("localStorage.getItem('saladina-products')")is None and pg.evaluate("localStorage.getItem('saladina-bahan')")is None,'localStorage produk/bahan lama TIDAK dipakai')
    chk(pg.evaluate("__SB_MOCK__.rpc('simpan_produk',{p_id:'x',p_nama:'x',p_harga:[1,2,3],p_baru:true}).then(r=>r.error&&r.error.code)")=='42501','anon tidak boleh memanggil simpan_produk (42501)')
    # kembalikan nilai uji
    pg.evaluate("""()=>{const d=JSON.parse(localStorage.getItem('__mockdb'));d.t.bahan_buah.find(x=>x.id==='kiwi').habis=false;localStorage.setItem('__mockdb',JSON.stringify(d))}"""); reload()
    # ===== C. Kelola Produk =====
    login(); go('staf/produk')
    chk(pg.locator('.prt .r:not(.h)').count()==6 and 'Yogurt DB' in pg.inner_text('.prt .r:not(.h) >> nth=0'),'Kelola Produk: 6 baris dari DB')
    pg.click('[data-pr="tg|citrus"]'); pg.wait_for_timeout(300)
    chk(toast()=='Status Produk Diperbarui' and [x for x in T('produk') if x['id']=='citrus'][0]['habis']==True,'saklar Citrus -> habis=true di DB')
    go('menu'); chk('Stok habis' in pg.inner_text('.mk:has-text("Citrus Boost") .tag'),'halaman pelanggan: Citrus "Stok habis"')
    reload(); go('menu'); chk('Stok habis' in pg.inner_text('.mk:has-text("Citrus Boost") .tag'),'reload: status Citrus bertahan (dari DB)')
    go('staf/produk'); pg.click('[data-pr="tg|citrus"]'); pg.wait_for_timeout(300)
    # tambah produk + foto
    pg.click('[data-pr=add]'); pg.fill('#pr-n','Salad Mangga Madu'); pg.fill('#pr-d','Mangga manis dengan madu')
    pg.click('#pr-p0'); pg.keyboard.type('16000'); pg.click('#pr-p1'); pg.keyboard.type('21000'); pg.click('#pr-p2'); pg.keyboard.type('29000')
    pg.set_input_files('#pr-file',files=[{'name':'m.png','mimeType':'image/png','buffer':PNG}]); pg.wait_for_timeout(400)
    pg.click('[data-pr=save]'); pg.wait_for_timeout(500)
    P=[x for x in T('produk') if x['id']=='saladmanggamadu']; HG=[h for h in T('harga_produk') if h['produk_id']=='saladmanggamadu']
    chk(toast()=='Data Disimpan' and len(P)==1 and P[0]['urutan']==6 and (P[0]['foto'] or '').startswith('data:image/jpeg') and P[0]['kategori']=='Salad Buah','tambah produk -> tersimpan di DB (urutan 6, foto JPEG, kategori Salad Buah)')
    chk(sorted((h['ukuran'],h['harga']) for h in HG)==[('istimewa',29000),('mantap',16000),('spesial',21000)],'tiga harga tersimpan bersama produk: %s'%sorted((h['ukuran'],h['harga']) for h in HG))
    go('menu/saladmanggamadu'); chk('Salad Mangga Madu' in pg.inner_text('.info h1') and pg.inner_text('#hg')=='Rp21.000','halaman detail produk baru (harga ukuran Spesial 21.000)')
    reload(); go('menu/saladmanggamadu'); chk('Salad Mangga Madu' in pg.inner_text('.info h1'),'reload: produk baru tetap ada (dari DB)')
    chk(pg.evaluate("getComputedStyle(document.querySelector('.vis .big')).backgroundImage").startswith('url("data:image/jpeg'),'foto produk dari DB tampil')
    # edit (foto tidak dikirim ulang)
    foto0=P[0]['foto']; go('staf/produk'); pg.click('[data-pr="pg|2"]'); pg.click('[data-pr="ed|saladmanggamadu"]'); pg.fill('#pr-n','Salad Mangga Premium'); pg.click('#pr-p0'); pg.keyboard.press('End'); pg.keyboard.type('0')
    chk(pg.input_value('#pr-p0')=='160.000','edit: harga terisi 16.000 + ketik 0 -> 160.000'); pg.fill('#pr-p0','17000'); pg.click('[data-pr=save]'); pg.wait_for_timeout(500)
    P=[x for x in T('produk') if x['id']=='saladmanggamadu']; HG=[h for h in T('harga_produk') if h['produk_id']=='saladmanggamadu']
    chk(P[0]['nama']=='Salad Mangga Premium' and len(HG)==3 and [h['harga'] for h in HG if h['ukuran']=='mantap']==[17000] and P[0]['foto']==foto0 and len(T('produk'))==7,'edit -> nama+harga berubah, tetap 3 harga (tak dobel), foto utuh, tetap 7 produk')
    # keranjang berisi produk baru lalu hapus produk
    go('menu/saladmanggamadu'); pg.click('#addd'); pg.wait_for_timeout(200); chk(pg.evaluate('S.cart.length')>=1,'produk baru masuk keranjang')
    go('staf/produk'); pg.click('[data-pr="pg|2"]'); pg.click('[data-pr="rm|saladmanggamadu"]'); chk(pg.is_visible('.dlg'),'popup hapus produk'); pg.click('[data-pr=dyes]'); pg.wait_for_timeout(400)
    chk(toast()=='Data Dihapus' and len(T('produk'))==6 and not [h for h in T('harga_produk') if h['produk_id']=='saladmanggamadu'],'hapus -> produk dan 3 harganya hilang dari DB (cascade)')
    chk(pg.evaluate('S.cart.filter(x=>x.id==="saladmanggamadu").length')==0,'item produk terhapus ikut keluar dari keranjang')
    # ===== D. gagal: jaringan putus & ditolak server =====
    pg.evaluate("__SB_MOCK__.fail=true"); go('staf/produk'); pg.click('[data-pr="tg|hijau"]'); pg.wait_for_timeout(500)
    chk(toast()=='Gagal Menyimpan' and pg.evaluate("by('hijau').habis")in(None,False) and pg.locator('#dbbar').count()==1 and [x for x in T('produk') if x['id']=='hijau'][0]['habis']==False,'offline: toast Gagal Menyimpan, TAMPILAN/memori tidak berubah, banner merah, DB tak berubah')
    pg.evaluate("__SB_MOCK__.fail=false"); pg.click('[data-pr="tg|hijau"]'); pg.wait_for_timeout(400)
    chk(toast()=='Status Produk Diperbarui' and pg.locator('#dbbar').count()==0,'pulih: berhasil, banner hilang'); pg.click('[data-pr="tg|hijau"]'); pg.wait_for_timeout(300)
    pg.click('[data-pr=add]'); pg.fill('#pr-n','Uji ditolak'); pg.click('#pr-p0'); pg.keyboard.type('1000'); pg.click('#pr-p1'); pg.keyboard.type('2000'); pg.click('#pr-p2'); pg.keyboard.type('3000')
    pg.evaluate("S.pr.form.n='N'.repeat(41)"); pg.click('[data-pr=save]'); pg.wait_for_timeout(400)
    chk(toast()=='Gagal Menyimpan' and pg.locator('.mdl').count()==1 and len(T('produk'))==6 and pg.evaluate('MENU.length')==6 and pg.locator('#dbbar').count()==0,'ditolak server (nama >40): Gagal Menyimpan, modal tetap, tak ada baris, TANPA banner offline'); pg.click('[data-pr=close]')
    r=pg.evaluate("__SB_MOCK__.rpc('simpan_produk',{p_id:'rb1',p_nama:'Uji Rollback',p_deskripsi:'',p_kategori:'Salad Buah',p_gradien:'g2',p_foto:null,p_foto_ubah:false,p_harga:[1000,0,3000],p_baru:true}).then(r=>r.error&&r.error.code)")
    chk(r=='23514' and not [x for x in T('produk') if x['id']=='rb1'],'transaksi: harga tidak valid -> produk ikut BATAL (tanpa produk setengah jadi) [pada mock]')
    # ===== E. Bahan Custom =====
    go('staf/bahan'); pg.click('[data-bh="tg|kiwi"]'); pg.wait_for_timeout(300)
    chk(toast()=='Status Bahan Custom Diperbarui' and [x for x in T('bahan_buah') if x['id']=='kiwi'][0]['habis']==True,'saklar Kiwi -> habis di DB'); pg.click('[data-bh="tg|kiwi"]'); pg.wait_for_timeout(300)
    pg.click('[data-bh=add]'); pg.fill('#bh-n','apel'); pg.set_input_files('#bh-file',files=[{'name':'n.png','mimeType':'image/png','buffer':PNG}]); pg.wait_for_timeout(400); pg.click('[data-bh=save]'); pg.wait_for_timeout(300)
    chk(len(T('bahan_buah'))==8 and pg.locator('.mdl').count()==1,'nama duplikat (apel) ditolak di sisi klien, DB tak berubah')
    pg.fill('#bh-n','Nanas'); pg.click('[data-bh=save]'); pg.wait_for_timeout(500)
    N=[x for x in T('bahan_buah') if x['id']=='nanas']
    chk(toast()=='Data Disimpan' and len(N)==1 and N[0]['urutan']==8 and (N[0]['foto'] or '').startswith('data:image/jpeg'),'tambah buah Nanas -> DB (urutan 8, foto)')
    go('custom'); chk(pg.locator('.fr:has-text("Nanas") img').count()==1,'Custom Salad menampilkan Nanas berfoto')
    go('staf/bahan'); pg.click('[data-bh="es|spesial"]'); pg.fill('#bh-mx','2'); pg.click('#bh-cp'); pg.fill('#bh-cp',''); pg.keyboard.type('21500'); chk(pg.input_value('#bh-cp')=='21.500','nominal aturan ukuran ber-titik'); pg.click('[data-bh=zsave]'); pg.wait_for_timeout(500)
    A=[x for x in T('aturan_ukuran') if x['ukuran']=='spesial'][0]; chk(A['maks_buah']==2 and A['harga_custom']==21500,'aturan ukuran Spesial di DB: maks 2 buah, Rp21.500')
    go('custom'); pg.click('[data-usz=spesial]'); chk(pg.inner_text('.sz.on strong')=='Rp21.500' and 'Maks. 2' in pg.inner_text('.sz.on span'),'Custom Salad memakai aturan baru')
    go('staf/bahan'); pg.click('[data-bh="rm|apel"]'); pg.click('[data-bh=dyes]'); pg.wait_for_timeout(400)
    chk(toast()=='Data Dihapus' and not [x for x in T('bahan_buah') if x['id']=='apel'],'hapus Apel -> hilang dari DB')
    pg.evaluate("__SB_MOCK__.fail=true"); pg.click('[data-bh="tg|pir"]'); pg.wait_for_timeout(500)
    chk(toast()=='Gagal Menyimpan' and pg.evaluate("BUAH.find(x=>x.id==='pir').habis")in(None,False),'bahan offline: Gagal Menyimpan, status tak berubah'); pg.evaluate("__SB_MOCK__.fail=false")
    reload(); go('staf/bahan'); chk(pg.locator('.bhk').count()==8 and pg.locator('.bhk:has-text("Nanas") img').count()==1 and pg.locator('.bhk:has-text("Apel")').count()==0,'reload: bahan (8 buah, Nanas berfoto, Apel terhapus) dari DB')
    # ===== F. cadangan saat database tak terjangkau saat boot =====
    pg.evaluate("__SB_MOCK__.fail=false"); pg.evaluate("""()=>{const d=JSON.parse(localStorage.getItem('__mockdb'));d.t.produk[0].nama='Yogurt Cadangan';localStorage.setItem('__mockdb',JSON.stringify(d))}"""); reload()
    pg.evaluate("localStorage.setItem('__mockfail','1')"); reload(); go('menu')
    chk(pg.locator('#dbbar').count()==1 and 'terhubung' in pg.inner_text('#dbbar'),'boot tanpa jaringan: banner merah muncul')
    chk('Yogurt Cadangan' in pg.inner_text('.mk >> nth=0'),'boot tanpa jaringan: menu memakai SALINAN TERAKHIR (cadangan), bukan kosong')
    go('staf/login'); pg.fill('#sf-u','staf.saladina'); pg.fill('#sf-p','saladina123'); pg.click('[data-sa=login]'); pg.wait_for_timeout(400); chk('terhubung' in pg.inner_text('.dlg p'),'login saat offline: pesan koneksi'); pg.click('[data-sa=retry]')
    pg.evaluate("localStorage.removeItem('saladina-katalog-cache')"); reload(); go('menu')
    chk(pg.locator('.mk').count()==6 and 'Yogurt Granola Bowl' in pg.inner_text('.mk >> nth=0'),'tanpa jaringan dan tanpa cadangan: data bawaan aplikasi (6 menu) tampil')
    pg.evaluate("localStorage.removeItem('__mockfail')"); reload(); go('menu'); chk(pg.locator('#dbbar').count()==0 and 'Yogurt Cadangan' in pg.inner_text('.mk >> nth=0'),'jaringan pulih + muat ulang: banner hilang, data DB kembali')
    print('errors',errs); chk(not errs,'tanpa galat JS')
    b.close()
print('\nRINGKASAN:','SEMUA LULUS' if not FAILS else f'{len(FAILS)} GAGAL: {FAILS}')
raise SystemExit(1 if FAILS else 0)
