from playwright.sync_api import sync_playwright
import os,pathlib,subprocess,socket,sys,atexit,time,re
HERE=pathlib.Path(__file__).resolve().parent
# Tes mode DB: lewat HTTP (server proses terpisah), BUKAN file:// (lihat handoff 2m). Memakai mock Supabase (sb_mock.js).
def _start_server():
    s=socket.socket(); s.bind(('127.0.0.1',0)); port=s.getsockname()[1]; s.close()
    pr=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1','--directory',str(HERE.parent)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    atexit.register(pr.terminate)
    for _ in range(60):
        try: socket.create_connection(('127.0.0.1',port),timeout=0.2).close(); break
        except OSError: time.sleep(0.1)
    return f'http://127.0.0.1:{port}/index.html'
URL=os.environ.get('SALADINA_URL') or _start_server()
MOCK=str(HERE/'sb_mock.js'); READY="typeof DB!=='undefined'&&DB.ready"
FAILS=[]
def chk(c,msg):
    print('OK    ' if c else 'GAGAL ',msg)
    if not c: FAILS.append(msg)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1512,'height':982}); ctx.add_init_script(path=MOCK)
    pg=ctx.new_page()                                   # halaman STAF
    cp=ctx.new_page(); cp.add_init_script("window.__MOCK_ANON__=1")   # halaman PELANGGAN (anon, walau halaman staf login)
    errs=[]
    for x in (pg,cp): x.on('pageerror',lambda e:errs.append(str(e)))
    def go(x,h): x.evaluate(f"location.hash='{h}'"); x.wait_for_timeout(250)
    def T(t): return pg.evaluate(f"__SB_MOCK__._db().t['{t}']")
    def toast(x): return x.inner_text('#toast span')
    def mockdb(js): pg.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('__mockdb'));"+js+";localStorage.setItem('__mockdb',JSON.stringify(d))})()")
    def order(prod='spesial',size='spesial',nama='Syifa Nurul',send=True):
        go(cp,'menu/'+prod); cp.click(f'[data-sz={size}]'); cp.click('#addd'); go(cp,'pemesan')
        cp.fill('#f-nama',nama); cp.fill('#f-wa','081234567890'); cp.fill('#f-alamat','Jl Mawar 1'); cp.evaluate('S.f.ok')or cp.click('.ckb')
        if send: cp.click('#kirim'); cp.wait_for_timeout(500)
    def fill_form(nama='Syifa Nurul'):
        cp.fill('#f-nama',nama); cp.fill('#f-wa','081234567890'); cp.fill('#f-alamat','Jl Mawar 1'); cp.evaluate('S.f.ok')or cp.click('.ckb')
    def staf_login():
        go(pg,'staf/login'); pg.fill('#sf-u','staf.saladina'); pg.fill('#sf-p','saladina123'); pg.click('[data-sa=login]'); pg.wait_for_timeout(500)
    def clear_cart(): cp.evaluate("S.cart=[];save()")
    for x in (pg,cp): x.goto(URL)
    for x in (pg,cp): x.wait_for_function(READY,timeout=15000)
    cp.wait_for_timeout(300)
    today=pg.evaluate('wib(Date.now())').replace('-',''); P1=f'SLD-{today}-'
    chk(pg.evaluate('DB.on&&DB.use("ord")')and cp.evaluate('DB.use("ord")'),'mode DB pesanan aktif (mock) di halaman staf dan pelanggan')
    # ===== A. pelanggan (anon) membuat pesanan =====
    order(); H=cp.evaluate('location.hash')
    chk(H==f'#konfirmasi/{P1}001','kirim -> Konfirmasi dengan kode dari SERVER '+H)
    O=T('pesanan'); I=T('pesanan_item')
    chk(len(O)==1 and O[0]['status']=='menunggu' and O[0]['sumber']=='website' and O[0]['total']==20000 and O[0]['porsi']==1 and O[0]['nama']=='Syifa Nurul','baris pesanan di DB: menunggu, website, total 20000, 1 porsi')
    chk(len(I)==1 and I[0]['harga']==20000 and I[0]['uk']=='Spesial (350 ml)' and I[0]['nama']=='Salad Buah Spesial','baris item di DB: harga satuan dan label dari server')
    chk(cp.evaluate('S.cart.length')==0 and cp.evaluate("JSON.parse(localStorage.getItem('saladina-cart-v2')).length")==0,'keranjang dikosongkan SETELAH server menerima')
    chk(P1+'001' in cp.inner_text('.kd') and 'Rp20.000' in cp.inner_text('.rcp'),'halaman Konfirmasi menampilkan kode dan total')
    chk(cp.evaluate('DB.c.ord.length')==0 and cp.evaluate('allO().length')==0,'pelanggan TIDAK memuat daftar pesanan (cache kosong)')
    cp.reload(); cp.wait_for_function(READY,timeout=15000); cp.wait_for_timeout(300)
    chk(cp.evaluate('location.hash')==f'#konfirmasi/{P1}001' and P1+'001' in cp.inner_text('.kd'),'REFRESH halaman Konfirmasi tetap menampilkan pesanan (salinan lokal perangkat)')
    cp.evaluate("localStorage.removeItem('saladina-pesanan-saya')"); cp.reload(); cp.wait_for_function(READY,timeout=15000); cp.wait_for_timeout(300)
    chk('tidak ditemukan' in cp.inner_text('#view'),'tanpa salinan lokal (perangkat lain) -> "Pesanan tidak ditemukan"')
    # ===== B. RLS: anon tidak bisa baca/tulis langsung =====
    r=lambda js:cp.evaluate(js)
    chk(r("__SB_MOCK__.from('pesanan').select('*,pesanan_item(*)').then(r=>r.data.length)")==0 and r("__SB_MOCK__.from('pesanan_item').select('*').then(r=>r.data.length)")==0,'anon: SELECT pesanan + pesanan_item = 0 baris (RLS)')
    chk(r("__SB_MOCK__.from('pesanan').insert({kode:'X-1',status:'selesai',nama:'x',wa:'1',alamat:'x',total:1,porsi:1}).select().then(r=>r.error&&r.error.code)")=='42501','anon: INSERT langsung ke pesanan ditolak (42501)')
    chk(r("__SB_MOCK__.from('pesanan').update({status:'selesai'}).eq('kode','%s001').select().then(r=>r.data.length)"%P1)==0 and T('pesanan')[0]['status']=='menunggu','anon: UPDATE status = 0 baris, status tidak berubah')
    chk(r("__SB_MOCK__.from('pesanan').delete().eq('kode','%s001').select().then(r=>r.data.length)"%P1)==0 and len(T('pesanan'))==1,'anon: DELETE = 0 baris')
    chk('staf' in (r("__SB_MOCK__.rpc('buat_pesanan',{p_nama:'x',p_wa:'1',p_email:'',p_alamat:'x',p_items:[{pid:'spesial',ukode:'mantap',qty:1}],p_sumber:'whatsapp'}).then(r=>r.error&&r.error.message)") or '') and len(T('pesanan'))==1,'anon: buat_pesanan dengan sumber whatsapp ditolak (hanya staf), tanpa baris')
    # ===== C. harga berubah setelah katalog termuat: total SERVER yang berlaku =====
    mockdb("d.t.harga_produk.find(h=>h.produk_id==='spesial'&&h.ukuran==='spesial').harga=22000")
    order(); chk(cp.evaluate('location.hash')==f'#konfirmasi/{P1}002','pesanan ke-2: kode 002')
    chk(T('pesanan')[1]['total']==22000 and 'Rp22.000' in cp.inner_text('.rcp') and 'harga terbaru' in cp.inner_text('.cf'),'harga di server berubah -> total 22.000 dari server + pemberitahuan harga berubah (klien mengira 20.000)')
    mockdb("d.t.harga_produk.find(h=>h.produk_id==='spesial'&&h.ukuran==='spesial').harga=20000")
    # ===== D. produk tak tersedia di server: gagal, keranjang utuh, kode tidak terpakai =====
    mockdb("d.t.produk.find(x=>x.id==='citrus').habis=true")
    order('citrus','mantap'); 
    cp.wait_for_timeout(500)
    chk(cp.evaluate('location.hash')=='#keranjang' and cp.evaluate('S.cart.length')==0 and 'Citrus' in toast(cp) and cp.locator('#toast.err').count()==1,'produk habis di server -> ditolak, katalog disegarkan, item dibuang DAN diberitahu (toast merah "Tidak Dapat Dipesan: Salad Citrus Boost"): '+toast(cp))
    chk(len(T('pesanan'))==2 and T('pesanan_counter')[0]['n']==2,'tidak ada baris baru; pencacah kode dibatalkan bersama transaksi (n tetap 2)')
    chk(cp.evaluate("by('citrus').habis")==1,'katalog pelanggan disegarkan (Citrus kini habis)')
    mockdb("d.t.produk.find(x=>x.id==='citrus').habis=false"); clear_cart()
    # ===== E. jaringan putus: keranjang aman, pulih -> berhasil =====
    order(send=False); cp.evaluate("__SB_MOCK__.fail=true"); cp.click('#kirim'); cp.wait_for_timeout(500)
    chk(cp.is_visible('#bn2') and 'terhubung' in cp.inner_text('#bn2') and cp.evaluate('S.cart.length')==1 and len(T('pesanan'))==2 and cp.locator('#dbbar').count()==1,'offline: banner merah "tidak dapat terhubung", keranjang utuh, tidak ada baris, banner koneksi')
    cp.evaluate("__SB_MOCK__.fail=false"); cp.click('#kirim'); cp.wait_for_timeout(500)
    chk(cp.evaluate('location.hash')==f'#konfirmasi/{P1}003' and len(T('pesanan'))==3 and cp.locator('#dbbar').count()==0,'pulih -> kirim ulang berhasil (kode 003, banner hilang)')
    # ===== F. klik ganda =====
    order(send=False); cp.evaluate("__SB_MOCK__.delay=400"); cp.evaluate("document.getElementById('kirim').click();document.getElementById('kirim').click()"); cp.wait_for_timeout(1500); cp.evaluate("__SB_MOCK__.delay=0")
    chk(len(T('pesanan'))==4,'klik "Kirim" dua kali saat jaringan lambat -> HANYA 1 pesanan baru (total %d)'%len(T('pesanan')))
    # ===== G. Custom Salad + validasi server =====
    go(cp,'custom'); cp.click('[data-usz=mantap]'); cp.click('[data-fr=apel]'); cp.click('[data-fr=kiwi]'); cp.click('#addc'); go(cp,'pemesan'); fill_form('Dedi Kurniawan'); cp.click('#kirim'); cp.wait_for_timeout(500)
    it=[i for i in T('pesanan_item') if i['nama']=='Custom Salad']
    chk(len(it)==1 and it[0]['buah']==['Apel','Kiwi'] and it[0]['harga']==15000 and it[0]['ukode']=='mantap','Custom Salad: buah dan harga (15000) dari server')
    for fr,why in [(['Apel','Kiwi','Anggur','Melon'],'melebihi maksimal 3 buah'),(['Apel','Apel'],'buah duplikat')]:
        n0=len(T('pesanan')); cp.evaluate("(fr)=>{S.cart=[{k:'c',id:'custom',size:'mantap',qty:1,note:'',fr}];save()}",fr); go(cp,'pemesan'); fill_form(); cp.click('#kirim'); cp.wait_for_timeout(700)
        chk(len(T('pesanan'))==n0 and cp.evaluate('location.hash')=='#pemesan' and cp.is_visible('#bn2'),'server menolak Custom Salad: '+why)
    mockdb("d.t.bahan_buah.find(x=>x.id==='kiwi').habis=true"); n0=len(T('pesanan'))
    cp.evaluate("S.cart=[{k:'c',id:'custom',size:'mantap',qty:1,note:'',fr:['Apel','Kiwi']}];save()"); go(cp,'pemesan'); fill_form(); cp.click('#kirim'); cp.wait_for_timeout(900)
    chk(len(T('pesanan'))==n0 and cp.evaluate('location.hash')=='#pemesan' and 'Custom Salad' in cp.inner_text('#bn2') and cp.evaluate("JSON.stringify(S.cart[0].fr)")=='["Apel"]','buah habis di server (klien belum tahu): ditolak, katalog disegarkan, Kiwi dibuang dari item, banner menyebut Custom Salad, TETAP di Data Pemesan')
    cp.click('#kirim'); cp.wait_for_timeout(600); it=[i for i in T('pesanan_item') if i['nama']=='Custom Salad' and i['buah']==['Apel']]
    chk(len(it)==1 and cp.evaluate('location.hash').startswith('#konfirmasi/'),'kirim ulang setelah disesuaikan -> berhasil (buah: Apel saja)')
    mockdb("d.t.bahan_buah.find(x=>x.id==='kiwi').habis=false"); cp.evaluate("DB.catLoad()"); cp.wait_for_timeout(400)
    # keranjang berisi HANYA buah yang habis -> item dibuang seluruhnya + toast merah
    mockdb("d.t.bahan_buah.find(x=>x.id==='kiwi').habis=true"); n0=len(T('pesanan'))
    cp.evaluate("S.cart=[{k:'c',id:'custom',size:'mantap',qty:1,note:'',fr:['Kiwi']}];save()"); go(cp,'pemesan'); fill_form(); cp.click('#kirim'); cp.wait_for_timeout(900)
    chk(len(T('pesanan'))==n0 and cp.evaluate('location.hash')=='#keranjang' and cp.evaluate('S.cart.length')==0 and 'Custom Salad' in toast(cp),'semua buah di item habis -> item dibuang, ke Keranjang kosong, toast merah menyebut item')
    mockdb("d.t.bahan_buah.find(x=>x.id==='kiwi').habis=false"); cp.evaluate("DB.catLoad()"); cp.wait_for_timeout(400)
    clear_cart()
    # ===== H. staf: daftar pesanan dari DB =====
    staf_login(); go(pg,'staf/pesanan'); N=len(T('pesanan'))
    chk(pg.evaluate('DB.c.ord.length')==N and pg.locator('.spt .r:not(.h)').count()==N,'staf login memuat %d pesanan dari DB; tabel menampilkannya'%N)
    wt=lambda:len([o for o in T('pesanan') if o['status']=='menunggu'])
    chk(pg.inner_text('.mi2[data-go="staf/pesanan"] b')==str(wt()),'lencana sidebar = pesanan menunggu (%d)'%wt())
    k1=T('pesanan')[0]['kode']
    pg.click(f'.spt .r[data-sp="sel|{k1}"]'); pg.click('.ddb'); pg.click('.ddo:has-text("Diproses")'); pg.click('[data-sp=sv]'); pg.wait_for_timeout(300)
    chk(toast(pg)=='Status Pesanan Diperbarui' and T('pesanan')[0]['status']=='diproses','ubah status -> DB berubah (diproses) + toast')
    chk(pg.inner_text('.mi2[data-go="staf/pesanan"] b')==str(wt()),'lencana ikut turun (%d)'%wt())
    k2=T('pesanan')[1]['kode']; pg.click(f'.spt .r[data-sp="sel|{k2}"]'); pg.click('.ddb'); pg.click('.ddo:has-text("Dibatalkan")'); pg.click('[data-sp=sv]'); pg.click('[data-sp=cyes]'); pg.wait_for_timeout(300)
    chk(T('pesanan')[1]['status']=='dibatalkan' and pg.locator('.dlg').count()==0,'batalkan pesanan -> DB dibatalkan, popup tutup')
    # offline: memori TIDAK berubah
    k3=T('pesanan')[2]['kode']; pg.click(f'.spt .r[data-sp="sel|{k3}"]'); pg.evaluate("__SB_MOCK__.fail=true"); pg.click('.ddb'); pg.click('.ddo:has-text("Selesai")'); pg.click('[data-sp=sv]'); pg.wait_for_timeout(400)
    chk(toast(pg)=='Gagal Menyimpan' and pg.locator('#toast.err').count()==1 and pg.evaluate("DB.c.ord.find(o=>o.kode==='%s').status"%k3)=='menunggu' and T('pesanan')[2]['status']=='menunggu' and pg.inner_text('.spd .bs')=='Menunggu','offline: toast merah, status di memori/DB/tampilan TIDAK berubah')
    pg.evaluate("__SB_MOCK__.fail=false"); pg.click('[data-sp=sv]'); pg.wait_for_timeout(400)
    chk(T('pesanan')[2]['status']=='selesai' and toast(pg)=='Status Pesanan Diperbarui','pulih -> simpan ulang berhasil (pilihan status masih tersimpan)')
    # ditolak server tanpa galat (0 baris)
    k4=T('pesanan')[3]['kode']; pg.click(f'.spt .r[data-sp="sel|{k4}"]'); mockdb("d.staf=[]"); pg.click('.ddb'); pg.click('.ddo:has-text("Selesai")'); pg.click('[data-sp=sv]'); pg.wait_for_timeout(400)
    chk(toast(pg)=='Gagal Menyimpan' and pg.evaluate("DB.c.ord.find(o=>o.kode==='%s').status"%k4)=='menunggu' and pg.locator('#dbbar').count()==0,'ditolak RLS (0 baris, tanpa galat) -> Gagal Menyimpan, memori tak berubah, TANPA banner offline')
    mockdb("d.staf=['u-staf']")
    # ===== I. Tambah Pesanan (whatsapp) lewat buat_pesanan =====
    go(pg,'staf/tambah'); chk('otomatis' in pg.inner_text('.tsum .rw2 b'),'kode pesanan: "Dibuat otomatis" (server yang menetapkan)')
    pg.fill('#ta-nama','Rina Wulandari'); pg.fill('#ta-wa','0856 9012 3456'); pg.fill('#ta-alamat','Jl Flamboyan 18'); pg.click('[data-sp="m|tropis"]'); pg.click('[data-sp="u|mantap"]'); pg.click('[data-sp=add]')
    n0=len(T('pesanan')); pg.evaluate("__SB_MOCK__.fail=true"); pg.click('[data-sp=save]'); pg.wait_for_timeout(400)
    chk(pg.evaluate('location.hash')=='#staf/tambah' and 'terhubung' in pg.inner_text('.tsum .cerr') and len(T('pesanan'))==n0 and pg.evaluate('S.ta.cart.length')==1 and toast(pg)=='Gagal Menyimpan','offline: tetap di formulir, pesan merah, keranjang draf utuh, tidak ada baris')
    pg.evaluate("__SB_MOCK__.fail=false"); mockdb("d.t.produk.find(x=>x.id==='tropis').habis=true"); pg.click('[data-sp=save]'); pg.wait_for_timeout(400)
    chk(len(T('pesanan'))==n0 and 'menolak' in pg.inner_text('.tsum .cerr'),'produk habis di server -> ditolak, pesan merah, tidak ada baris')
    mockdb("d.t.produk.find(x=>x.id==='tropis').habis=false"); pg.evaluate("__SB_MOCK__.delay=300"); pg.click('[data-sp=save]'); pg.click('[data-sp=save]'); pg.wait_for_timeout(1200); pg.evaluate("__SB_MOCK__.delay=0")
    W=[o for o in T('pesanan') if o['nama']=='Rina Wulandari']
    chk(len(W)==1 and W[0]['sumber']=='whatsapp' and W[0]['total']==17000 and pg.evaluate('location.hash')=='#staf/pesanan' and toast(pg).startswith('Pesanan Tersimpan'),'simpan (klik dua kali) -> 1 pesanan whatsapp, total 17000 dari server, ke daftar')
    chk(W[0]['kode'] in pg.inner_text('.spd h2'),'pesanan baru langsung terpilih di detail')
    # ===== J. pesanan baru dari pelanggan muncul tanpa logout =====
    go(pg,'staf/pesanan'); n_cache=pg.evaluate('DB.c.ord.length'); w0=int(pg.inner_text('.mi2[data-go="staf/pesanan"] b'))
    order(nama='Pelanggan Polling'); pg.wait_for_timeout(200)
    chk(pg.evaluate('DB.c.ord.length')==n_cache,'(sebelum polling) cache staf belum berisi pesanan baru')
    pg.evaluate("DB.pollMs=0"); pg.wait_for_function("DB.c.ord.length==%d"%(n_cache+1),timeout=9000); pg.wait_for_timeout(300)
    chk(pg.locator('.spt .r:not(.h)').count()==n_cache+1 and pg.inner_text('.mi2[data-go="staf/pesanan"] b')==str(w0+1) and 'Pesanan Baru' in toast(pg),'POLLING otomatis: pesanan baru muncul di tabel, lencana +1, toast "Pesanan Baru" (tanpa logout)')
    pg.evaluate("DB.pollMs=30000")
    order(nama='Pelanggan Manual'); pg.click('[data-sp=refresh]'); pg.wait_for_timeout(400)
    chk(pg.locator('.spt .r:not(.h)').count()==n_cache+2 and toast(pg).startswith('Pesanan Baru'),'tombol "Muat Ulang" memuat pesanan baru')
    pg.click('[data-sp=refresh]'); pg.wait_for_timeout(300); chk(toast(pg)=='Data Diperbarui','Muat Ulang tanpa perubahan -> "Data Diperbarui"')
    # tidak merusak ketikan
    pg.click('#sp-q'); pg.keyboard.type('zz'); order(nama='Pelanggan Ketik'); pg.evaluate("DB.pollMs=0;DB.lastPoll=0;DB.ordTick()"); pg.wait_for_timeout(600); pg.evaluate("DB.pollMs=30000")
    chk(pg.evaluate('DB.c.ord.length')==n_cache+3 and pg.evaluate('document.activeElement.id')=='sp-q' and pg.input_value('#sp-q')=='zz','saat staf mengetik: cache diperbarui tetapi halaman TIDAK dirender ulang (fokus + teks utuh)')
    pg.fill('#sp-q','')
    # balapan: segarkan basi tidak menimpa penulisan lokal
    kk=[o for o in pg.evaluate('DB.c.ord') if o['status']=='menunggu'][0]['kode']; pg.click(f'.spt .r[data-sp="sel|{kk}"]')
    pg.evaluate("__SB_MOCK__.lagSel=3500"); pg.evaluate("window.__rfr=undefined;DB.ordRefresh().then(r=>{window.__rfr=r});0"); pg.wait_for_timeout(150)
    pg.click('.ddb'); pg.click('.ddo:has-text("Diproses")'); pg.click('[data-sp=sv]'); pg.wait_for_timeout(250)
    chk(pg.evaluate('window.__rfr===undefined'),'(race) penyegaran masih berjalan (respons basi belum tiba) saat status disimpan')
    chk(T('pesanan')[[o['kode'] for o in T('pesanan')].index(kk)]['status']=='diproses','(race) status sudah berubah di server')
    pg.wait_for_function("window.__rfr!==undefined",timeout=8000); pg.evaluate("__SB_MOCK__.lagSel=0")
    chk(pg.evaluate("DB.c.ord.find(o=>o.kode==='%s').status"%kk)=='diproses' and pg.evaluate('window.__rfr.skipped')==True,'(race) hasil segar yang basi DIBUANG: status "diproses" tidak kembali ke "menunggu"')
    # polling bukan aktivitas pengguna
    AK='saladina-staf-aktif'; pg.evaluate(f"localStorage.setItem('{AK}',String(Date.now()-5*3600*1000))"); t0=pg.evaluate(f"+localStorage.getItem('{AK}')")
    pg.evaluate("DB.pollMs=0;DB.lastPoll=0"); pg.evaluate("DB.ordTick()"); pg.wait_for_timeout(500); pg.evaluate("DB.pollMs=30000")
    chk(pg.evaluate(f"+localStorage.getItem('{AK}')")==t0,'polling TIDAK memperpanjang sesi 6 jam'); pg.evaluate(f"localStorage.setItem('{AK}',String(Date.now()))")
    # ===== K. Dashboard / Laporan / Profil membaca dari cache DB =====
    go(pg,'staf'); O=T('pesanan'); td=pg.evaluate('wib(Date.now())'); wib=lambda ms:time.strftime('%Y-%m-%d',time.gmtime(ms/1000+7*3600))
    sel=sum(o['total'] for o in O if o['status']=='selesai'); cards=pg.locator('.sfg4 .sfc').all_inner_texts()
    chk(('Rp%s'%f'{sel:,}'.replace(',','.')) in cards[0] and str(len(O)) in cards[2].split('\n')[1],'Dashboard: pendapatan (pesanan Selesai) dan jumlah pesanan hari ini dari DB (%s | %s)'%(cards[0].replace('\n',' '),cards[2].replace('\n',' ')))
    go(pg,'staf/laporan'); c=pg.locator('.xc').all_inner_texts()
    chk(('Rp%s'%f'{sel:,}'.replace(',','.')) in c[0] and c[2].split('\n')[1]==str(len([o for o in O if o['status']=='selesai'])),'Laporan: total pemasukan + jumlah pesanan dari DB')
    go(pg,'staf/profil'); st=pg.locator('.pfst').all_inner_texts()
    chk(st[0].split('\n')[1]==str(wt()) and st[1].split('\n')[1]==str(len([o for o in O if o['status']=='selesai'])),'Profil: pesanan menunggu dan selesai dari DB')
    # ===== L. reload / logout / sesi =====
    go(pg,'staf/pesanan'); pg.reload(); pg.wait_for_function(READY,timeout=15000); pg.wait_for_timeout(300)
    chk(pg.evaluate('location.hash')=='#staf/pesanan' and pg.evaluate('DB.c.ord.length')==len(T('pesanan')) and pg.locator('.spt .r:not(.h)').count()==len(T('pesanan')),'reload staf: tetap login, pesanan dimuat ulang dari DB')
    pg.evaluate("__SB_MOCK__.expired=true"); pg.click('.mi2[data-sa=out]') if False else None
    pg.evaluate("DB.pollMs=0;DB.lastPoll=0;DB.ordTick()"); pg.wait_for_timeout(500)
    chk(pg.evaluate('location.hash')=='#staf/login' and pg.evaluate('DB.c.ord.length')==0,'JWT kedaluwarsa saat polling -> Sesi Berakhir, ke login, cache pesanan dikosongkan')
    pg.evaluate("__SB_MOCK__.expired=false;DB.pollMs=30000"); staf_login(); go(pg,'staf/pesanan')
    pg.click('.mi2[data-sa=out]'); pg.click('[data-sa=outyes]'); pg.wait_for_timeout(300)
    chk(pg.evaluate('DB.c.ord.length')==0 and pg.evaluate('location.hash')=='#staf/login','keluar -> cache pesanan kosong')
    chk(pg.evaluate("__SB_MOCK__.from('pesanan').select('*').then(r=>r.data.length)")==0,'setelah keluar: SELECT pesanan = 0 (RLS)')
    for r_ in ['beranda','menu','custom','keranjang','tentang']: go(cp,r_)
    print('errors',errs); chk(not errs,'tanpa galat JS')
    b.close()
print('\nRINGKASAN:','SEMUA LULUS' if not FAILS else f'{len(FAILS)} GAGAL: {FAILS}')
raise SystemExit(1 if FAILS else 0)
