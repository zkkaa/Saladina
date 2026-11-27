from playwright.sync_api import sync_playwright
import os,pathlib
HERE=pathlib.Path(__file__).resolve().parent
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
MOCK=str(HERE/'sb_mock.js')
FAILS=[]
def chk(c,msg):
    print('OK    ' if c else 'GAGAL ',msg)
    if not c: FAILS.append(msg)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1512,'height':982}); ctx.add_init_script(path=MOCK); pg=ctx.new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    def go(h): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(250)
    def H(): return pg.evaluate('location.hash')
    def rows(): return pg.evaluate("__SB_MOCK__._db().t.pengeluaran")
    def toast(): return pg.inner_text('#toast span')
    def isi(tgl,ket,nom,kat='kemasan'):
        pg.fill('#xp-tgl',tgl); pg.select_option('#xp-kat',kat); pg.fill('#xp-ket',ket); pg.fill('#xp-nom',nom)
    pg.goto(URL); pg.wait_for_timeout(400)
    chk(pg.evaluate('DB.on&&DB.ready&&DB.use("auth")&&DB.use("exp")'),'mode DB aktif (mock) dan siap')
    today=pg.evaluate('wib(Date.now())')
    # --- guard + login ---
    go('staf/pengeluaran'); chk(H()=='#staf/login','belum login -> dialihkan ke #staf/login (%s)'%H())
    pg.click('[data-sa=login]'); chk(pg.locator('.fld.bad').count()==2,'login kosong -> 2 kolom merah')
    pg.fill('#sf-u','staf.saladina'); pg.fill('#sf-p','salah12345'); pg.click('[data-sa=login]'); pg.wait_for_timeout(300)
    chk(pg.is_visible('.dlg') and 'salah' in pg.inner_text('#sf-err'),'password salah -> popup Login Gagal + pesan merah')
    chk(pg.evaluate("localStorage.getItem('__mocksess')")is None,'password salah -> tidak ada sesi'); pg.click('[data-sa=retry]')
    pg.fill('#sf-u','pelanggan@example.com'); pg.fill('#sf-p','pelanggan123'); pg.click('[data-sa=login]'); pg.wait_for_timeout(300)
    chk('bukan' in pg.inner_text('#sf-err') or 'staf' in pg.inner_text('.dlg p'),'akun non-staf -> ditolak: '+pg.inner_text('.dlg p'))
    chk(pg.evaluate("localStorage.getItem('__mocksess')")is None,'akun non-staf -> sesi dibersihkan'); pg.click('[data-sa=retry]')
    pg.fill('#sf-u','staf.saladina'); pg.fill('#sf-p','saladina123'); pg.click('[data-sa=login]'); pg.wait_for_timeout(400)
    chk(H()=='#staf' and pg.locator('.sfs aside').count()==1,'login staf benar (username tanpa @) -> dashboard'); chk(toast()=='Login Berhasil','toast Login Berhasil')
    # --- CRUD pengeluaran ---
    go('staf/pengeluaran'); chk('Belum ada catatan' in pg.inner_text('.xt .em0'),'daftar kosong dari DB')
    pg.click('[data-xp=add]'); isi(today,'Plastik wrap','55.000'); pg.click('[data-xp=save]'); pg.wait_for_timeout(300)
    chk(toast()=='Data Disimpan' and pg.locator('.xt .r:not(.h)').count()==1,'tambah -> toast + 1 baris'); chk(len(rows())==1 and rows()[0]['nominal']==55000 and rows()[0]['kat']=='kemasan','baris tersimpan di tabel (55000)')
    pg.click('.xt .r:not(.h) .ed'); pg.fill('#xp-nom','60000'); pg.click('[data-xp=save]'); pg.wait_for_timeout(300)
    chk('Rp60.000' in pg.locator('.xt .r:not(.h)').first.inner_text() and len(rows())==1 and rows()[0]['nominal']==60000,'edit -> update baris yang sama (60000), tidak dobel')
    # klik Simpan dua kali saat jaringan lambat -> hanya 1 baris baru
    pg.evaluate("__SB_MOCK__.delay=300"); pg.click('[data-xp=add]'); isi(today,'Uji klik ganda','1000'); pg.click('[data-xp=save]'); pg.click('[data-xp=save]'); pg.wait_for_timeout(900)
    chk(len(rows())==2,'klik Simpan dua kali -> tetap 1 baris baru (total %d)'%len(rows())); pg.evaluate("__SB_MOCK__.delay=0")
    # gagal jaringan: modal tetap terbuka, banner muncul, data tidak berubah; pulih -> sukses
    pg.evaluate("__SB_MOCK__.fail=true"); pg.click('[data-xp=add]'); isi(today,'Saat offline','2000'); pg.click('[data-xp=save]'); pg.wait_for_timeout(400)
    chk(toast()=='Gagal Menyimpan' and pg.locator('.mdl').count()==1 and pg.locator('#dbbar').count()==1 and len(rows())==2,'offline -> toast Gagal Menyimpan, modal tetap, banner merah, data tak berubah')
    pg.evaluate("__SB_MOCK__.fail=false"); pg.click('[data-xp=save]'); pg.wait_for_timeout(400)
    chk(pg.locator('.mdl').count()==0 and pg.locator('#dbbar').count()==0 and len(rows())==3,'jaringan pulih -> tersimpan, banner hilang')
    # constraint DB ditolak server (kat tidak valid) -> Gagal Menyimpan
    pg.click('[data-xp=add]'); isi(today,'Uji','500'); pg.evaluate("document.getElementById('xp-kat').insertAdjacentHTML('beforeend','<option value=\"x\">x</option>')"); pg.select_option('#xp-kat','x')
    pg.evaluate("S.xp.form.kat='x'"); pg.click('[data-xp=save]'); pg.wait_for_timeout(300)
    chk(toast()=='Gagal Menyimpan' and len(rows())==3 and pg.locator('#dbbar').count()==0,'constraint ditolak server -> Gagal Menyimpan, TANPA banner offline'); pg.click('[data-xp=close]')
    # reload: sesi + data bertahan
    pg.reload(); pg.wait_for_function("typeof DB!=='undefined'&&DB.ready",timeout=15000); pg.wait_for_timeout(250)
    chk(H()=='#staf/pengeluaran' and pg.locator('.sfs aside').count()==1 and pg.locator('.xt .r:not(.h)').count()==3,'reload di #staf/pengeluaran -> tetap login, 3 baris dari DB')
    go('staf'); card=pg.locator('.sfg4 .sfc').nth(1).inner_text().replace('\n',' | ')
    chk('Rp63.000' in card,'dashboard: pengeluaran hari ini dari DB (%s)'%card)
    go('staf/laporan'); chk('Rp63.000' in pg.locator('.xc').nth(1).inner_text(),'laporan membaca pengeluaran dari DB')
    # hapus
    go('staf/pengeluaran'); pg.click('.xt .r:not(.h) .rm'); chk('Hapus' in pg.inner_text('.dlg h3'),'popup hapus'); pg.click('[data-xp=dyes]'); pg.wait_for_timeout(300)
    chk(toast()=='Data Dihapus' and len(rows())==2,'hapus -> 2 baris tersisa di tabel')
    # sesi kedaluwarsa saat menyimpan
    pg.evaluate("__SB_MOCK__.expired=true"); pg.click('.xt .r:not(.h) .rm'); pg.click('[data-xp=dyes]'); pg.wait_for_timeout(400)
    chk(H()=='#staf/login' and toast()=='Sesi Berakhir' and len(rows())==2,'JWT kedaluwarsa -> Sesi Berakhir, ke login, data tidak berubah (hash %s, toast %s)'%(H(),toast()))
    chk(pg.evaluate('DB.c.exp.length')==0,'cache pengeluaran dibersihkan saat sesi berakhir')
    # login saat offline
    pg.evaluate("__SB_MOCK__.fail=true"); pg.fill('#sf-u','staf.saladina'); pg.fill('#sf-p','saladina123'); pg.click('[data-sa=login]'); pg.wait_for_timeout(400)
    chk('terhubung' in pg.inner_text('.dlg p') and pg.locator('#dbbar').count()==1,'login saat offline -> pesan koneksi + banner'); pg.click('[data-sa=retry]'); pg.evaluate("__SB_MOCK__.fail=false")
    pg.click('[data-sa=login]'); pg.wait_for_timeout(400); chk(H()=='#staf','login ulang setelah pulih -> dashboard; banner %d'%pg.locator('#dbbar').count()); chk(pg.locator('#dbbar').count()==0,'banner hilang setelah pulih')
    # --- sesi 6 jam tanpa aktivitas, tetap hidup walau tab ditutup ---
    AK="saladina-staf-aktif"; H6=6*3600*1000
    def aktif(ms_lalu): pg.evaluate(f"localStorage.setItem('{AK}',String(Date.now()-{ms_lalu}))")
    def relogin():
        pg.fill('#sf-u','staf.saladina'); pg.fill('#sf-p','saladina123'); pg.click('[data-sa=login]'); pg.wait_for_timeout(400)
    chk(abs(pg.evaluate(f"Date.now()-(+localStorage.getItem('{AK}'))"))<60000,'login mencatat waktu aktivitas terakhir')
    go('staf/pengeluaran')
    aktif(5*3600*1000); pg.reload(); pg.wait_for_function("typeof DB!=='undefined'&&DB.ready",timeout=15000); pg.wait_for_timeout(250)
    chk(H()=='#staf/pengeluaran' and pg.locator('.sfs aside').count()==1,'5 jam tanpa aktivitas lalu buka lagi -> MASIH login')
    aktif(H6+60000); pg.reload(); pg.wait_for_function("typeof DB!=='undefined'&&DB.ready",timeout=15000); pg.wait_for_timeout(250)
    chk(H()=='#staf/login' and 'Sesi Berakhir' in toast() and pg.evaluate("localStorage.getItem('__mocksess')")is None and pg.evaluate('DB.c.exp.length')==0,'6 jam + 1 menit tanpa aktivitas lalu buka lagi -> sesi berakhir (toast, ke login, sesi dihapus)')
    chk(pg.evaluate("getComputedStyle(document.getElementById('toast')).backgroundColor")=='rgb(163, 38, 38)','toast Sesi Berakhir berwarna merah')
    relogin(); chk(H()=='#staf','login ulang setelah sesi berakhir')
    aktif(H6+60000); pg.click('.mi2[data-go="staf/produk"]'); pg.wait_for_timeout(400)
    chk(H()=='#staf/login' and 'Sesi Berakhir' in toast(),'tab terbuka lalu >6 jam diam, aktivitas pertama -> sesi berakhir (bukan diperpanjang)')
    relogin(); aktif(H6+60000); pg.evaluate('DB.idleCheck()'); pg.wait_for_timeout(400)
    chk(H()=='#staf/login','pemeriksaan berkala (timer/fokus tab) mengakhiri sesi idle'); relogin()
    aktif(3*3600*1000); pg.click('.mi2[data-go="staf/pengeluaran"]'); pg.wait_for_timeout(200)
    chk(pg.evaluate(f"Date.now()-(+localStorage.getItem('{AK}'))")<5000 and H()=='#staf/pengeluaran','aktivitas memperpanjang sesi (3 jam lalu -> baru saja)')
    # tab baru memakai sesi yang sama. Diletakkan TERAKHIR: di Chromium headless, reload tepat setelah tab kedua ditutup kadang menemukan localStorage kosong (keanehan lingkungan tes; dibuktikan dgn log: tak ada penghapusan oleh aplikasi)
    pg2=ctx.new_page(); pg2.goto(URL+'#staf/pengeluaran'); pg2.wait_for_function("typeof DB!=='undefined'&&DB.ready",timeout=15000); pg2.wait_for_timeout(300)
    chk(pg2.evaluate('location.hash')=='#staf/pengeluaran' and pg2.locator('.sfs aside').count()==1,'TAB BARU (tab lama ditinggal) -> tetap login, tidak diminta login ulang'); pg2.close()
    # keluar
    pg.click('.mi2[data-sa=out]'); pg.click('[data-sa=outyes]'); pg.wait_for_timeout(300)
    chk(H()=='#staf/login' and pg.evaluate("localStorage.getItem('__mocksess')")is None and pg.evaluate('DB.c.exp.length')==0 and pg.evaluate(f"localStorage.getItem('{AK}')")is None,'keluar -> login, sesi + cache + penanda aktivitas kosong')
    go('staf/produk'); chk(H()=='#staf/login','setelah keluar #staf/produk dialihkan ke login')
    chk(pg.evaluate("__SB_MOCK__.from('pengeluaran').select('*').then(r=>r.data.length)")==0,'anon: SELECT pengeluaran = 0 baris (RLS)')
    chk(pg.evaluate("__SB_MOCK__.from('pengeluaran').insert({tgl:'2026-11-01',kat:'kemasan',ket:'x',nominal:1}).select().then(r=>r.error&&r.error.code)")=='42501','anon: INSERT pengeluaran ditolak (42501)')
    # halaman pelanggan tidak terganggu
    for r in ['beranda','menu','menu/spesial','custom','keranjang','tentang']: go(r)
    chk(pg.locator('.nav').is_visible(),'halaman pelanggan normal')
    print('errors',errs); chk(not errs,'tanpa galat JS')
    b.close()
print('\nRINGKASAN:','SEMUA LULUS' if not FAILS else f'{len(FAILS)} GAGAL: {FAILS}')
raise SystemExit(1 if FAILS else 0)
