from playwright.sync_api import sync_playwright
import os,pathlib,urllib.parse
URL=os.environ.get('SALADINA_URL') or (pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
FAILS=[]
def chk(c,msg):
    print('OK    ' if c else 'GAGAL ',msg)
    if not c: FAILS.append(msg)
SEED="""()=>{const t=Date.now(),mk=(k,s,n,tot)=>({kode:k,status:s,sumber:'website',nama:n,wa:'0812 3456 7890',email:'',alamat:'Jl Mawar 1',total:tot,porsi:1,waktu:t-1e4,items:[{nama:'Salad Buah Spesial',uk:'Spesial (350 ml)',ukode:'spesial',qty:1,harga:tot,note:'',buah:[]}]});
localStorage.setItem('saladina-orders',JSON.stringify([mk('SLD-20261124-001','menunggu','Syifa Nurul',20000),mk('SLD-20261124-002','diproses','Dedi K.',36000),mk('SLD-20261124-003','selesai','Sinta M.',54000)]))}"""
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1512,'height':982})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(300)
    def go(h): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(250)
    def val(s): return pg.input_value(s)
    bg=lambda s:pg.evaluate("s=>getComputedStyle(document.querySelector(s)).backgroundColor",s)
    # ===== 1. merah untuk galat =====
    pg.evaluate("toast('Gagal Menyimpan')"); pg.wait_for_timeout(450); chk(pg.locator('#toast.err').count()==1 and bg('#toast')=='rgb(163, 38, 38)','toast galat (Gagal Menyimpan) merah')
    pg.evaluate("toast('Sesi Berakhir')"); chk(pg.locator('#toast.err').count()==1,'toast Sesi Berakhir merah')
    pg.evaluate("toast('Tidak Ada Data untuk Diekspor')"); chk(pg.locator('#toast.err').count()==1,'toast Tidak Ada Data merah')
    pg.evaluate("toast('Data Disimpan')"); pg.wait_for_timeout(450); chk(pg.locator('#toast.err').count()==0 and bg('#toast')=='rgb(11, 47, 22)','toast sukses tetap hijau gelap (tanpa kelas err)')
    pg.evaluate("sessionStorage.removeItem('saladina-staf')"); go('staf/login'); pg.fill('#sf-u','staf.saladina'); pg.fill('#sf-p','salah12345'); pg.click('[data-sa=login]'); pg.wait_for_timeout(200)
    chk(pg.locator('.dlg .bani').count()==1 and bg('.dlg [data-sa=retry]')=='rgb(220, 63, 63)','popup Login Gagal: ikon merah + tombol Coba Lagi MERAH (%s)'%bg('.dlg [data-sa=retry]'))
    pg.screenshot(path='rev_login_gagal.png')
    pg.click('[data-sa=retry]'); pg.fill('#sf-p','saladina123'); pg.click('[data-sa=login]'); pg.wait_for_timeout(250)
    pg.evaluate(SEED); pg.reload(); pg.wait_for_timeout(300)
    # ===== 2. input rupiah =====
    go('staf/pengeluaran'); pg.click('[data-xp=add]'); pg.wait_for_timeout(100)
    chk(pg.inner_text('.mdl .rpx')=='Rp','"Rp" tampil di kiri kolom nominal (tambah)')
    pg.click('#xp-nom'); pg.keyboard.type('20000'); chk(val('#xp-nom')=='20.000','ketik 20000 -> 20.000 (%s)'%val('#xp-nom'))
    pg.fill('#xp-nom',''); pg.keyboard.type('1234567'); chk(val('#xp-nom')=='1.234.567','ketik 1234567 -> 1.234.567 (%s)'%val('#xp-nom'))
    pg.fill('#xp-nom',''); pg.keyboard.type('1234567890123'); chk(val('#xp-nom')=='123.456.789','dibatasi 9 digit (%s)'%val('#xp-nom'))
    pg.fill('#xp-nom','Rp 1.500.000'); chk(val('#xp-nom')=='1.500.000','tempel "Rp 1.500.000" -> 1.500.000')
    pg.fill('#xp-nom',''); pg.keyboard.type('55000'); pg.fill('#xp-tgl','2026-11-20'); pg.select_option('#xp-kat','kemasan'); pg.fill('#xp-ket','Uji rupiah'); pg.click('[data-xp=save]'); pg.wait_for_timeout(200)
    r=pg.evaluate("JSON.parse(localStorage.getItem('saladina-expenses')).find(e=>e.ket==='Uji rupiah')"); chk(r and r['nominal']==55000,'nilai tersimpan = 55000 (angka murni)')
    # kasus EDIT: 85.000 + ketik 0 -> 850.000 (bukan 85.0000)
    pg.fill('#xp-m','') if False else None
    pg.click('.xt .r:not(.h):has-text("Uji rupiah") .ed'); pg.wait_for_timeout(100)
    chk(val('#xp-nom')=='55.000' and pg.inner_text('.mdl .rpx')=='Rp','edit: terisi 55.000 (tanpa "Rp" di dalam nilai) + Rp di kiri')
    pg.fill('#xp-nom','85.000'); pg.click('#xp-nom'); pg.keyboard.press('End'); pg.keyboard.type('0'); chk(val('#xp-nom')=='850.000','edit: 85.000 + ketik 0 -> 850.000 (%s) [bug lama: 85.0000]'%val('#xp-nom'))
    pg.screenshot(path='rev_rupiah_edit.png')
    pg.click('[data-xp=save]'); pg.wait_for_timeout(200)
    r=pg.evaluate("JSON.parse(localStorage.getItem('saladina-expenses')).find(e=>e.ket==='Uji rupiah')"); chk(r['nominal']==850000,'edit tersimpan = 850000')
    # produk: tiga kolom harga
    go('staf/produk'); pg.click('[data-pr=add]'); pg.wait_for_timeout(100)
    chk(pg.locator('.mdl .rpx').count()==3,'Tambah Produk: 3 kolom harga masing-masing ber-"Rp"')
    pg.click('#pr-p0'); pg.keyboard.type('15000'); pg.click('#pr-p1'); pg.keyboard.type('21000'); pg.click('#pr-p2'); pg.keyboard.type('280000')
    chk([val('#pr-p0'),val('#pr-p1'),val('#pr-p2')]==['15.000','21.000','280.000'],'harga produk otomatis bertitik: %s'%[val('#pr-p0'),val('#pr-p1'),val('#pr-p2')])
    pg.click('[data-pr=close]'); pg.click('[data-pr="ed|spesial"]'); pg.wait_for_timeout(100)
    chk([val('#pr-p0'),val('#pr-p1'),val('#pr-p2')]==['15.000','20.000','28.000'],'Edit Produk: harga terisi berformat %s'%[val('#pr-p0'),val('#pr-p1'),val('#pr-p2')])
    pg.click('#pr-p2'); pg.keyboard.press('End'); pg.keyboard.type('0'); chk(val('#pr-p2')=='280.000','edit harga produk +0 -> 280.000'); pg.click('[data-pr=close]')
    # bahan: nominal aturan ukuran
    go('staf/bahan'); pg.click('[data-bh="es|mantap"]'); pg.wait_for_timeout(100)
    chk(val('#bh-cp')=='15.000' and pg.locator('.mdl .rpx').count()==1,'Edit Aturan Ukuran: nominal 15.000 + Rp di kiri'); pg.fill('#bh-cp','21500'); chk(val('#bh-cp')=='21.500','nominal aturan ukuran -> 21.500'); pg.click('[data-bh=close]')
    # ===== 3. filter/draf bertahan saat pindah halaman =====
    go('staf/laporan'); pg.fill('#lp-s','2026-11-10'); pg.fill('#lp-e','2026-11-20'); pg.click('[data-lp="seg|pengeluaran"]'); pg.click('[data-lp=apply]'); pg.wait_for_timeout(150)
    ket=pg.inner_text('.lps').split('\n')[0]
    go('staf/pengeluaran'); go('staf/laporan')
    chk(val('#lp-s')=='2026-11-10' and val('#lp-e')=='2026-11-20' and pg.inner_text('.seg a.on')=='Pengeluaran','LAPORAN: tanggal 10-20 Nov + jenis tetap setelah pindah halaman (%s..%s, %s)'%(val('#lp-s'),val('#lp-e'),pg.inner_text('.seg a.on')))
    chk(pg.inner_text('.lps').split('\n')[0]==ket,'LAPORAN: hasil (judul grafik) sama: '+ket)
    pg.fill('#lp-s','2026-11-12'); go('staf'); go('staf/laporan'); chk(val('#lp-s')=='2026-11-12','LAPORAN: draf yang belum diterapkan juga tidak hilang')
    go('staf/pengeluaran'); pg.click('[data-xp="f|kemasan"]'); go('staf/produk'); go('staf/pengeluaran'); chk(pg.locator('.pchip.on').inner_text()=='Kemasan','PENGELUARAN: filter kategori tetap')
    go('staf/pesanan'); pg.click('.pchip:has-text("Diproses")'); pg.fill('#sp-q','ded'); go('staf'); go('staf/pesanan')
    chk('Diproses' in pg.locator('.pchip.on').inner_text() and val('#sp-q')=='ded','PESANAN: filter status + pencarian tetap')
    go('staf/produk'); pg.click('[data-pr="f|nonaktif"]'); pg.fill('#pr-q','sem'); go('staf'); go('staf/produk')
    chk('Nonaktif' in pg.locator('.pchip.on').inner_text() and val('#pr-q')=='sem','PRODUK: filter + pencarian tetap')
    go('staf/tambah'); pg.fill('#ta-nama','Rina Wulandari'); pg.fill('#ta-wa','0856 9012 3456'); pg.fill('#ta-alamat','Jl Flamboyan 18'); pg.click('[data-sp=add]'); pg.wait_for_timeout(100)
    go('staf/pesanan'); go('staf/tambah')
    chk(val('#ta-nama')=='Rina Wulandari' and val('#ta-alamat')=='Jl Flamboyan 18' and pg.locator('.tsum .ci').count()==1,'TAMBAH PESANAN: draf (nama, alamat, 1 item keranjang) tetap setelah pindah halaman')
    pg.click('[data-sp=tcancel]'); pg.wait_for_timeout(200); go('staf/tambah'); chk(val('#ta-nama')=='' and pg.locator('.tsum .ci').count()==0,'TAMBAH PESANAN: tombol Batal mengosongkan draf')
    pg.fill('#ta-nama','Rina'); pg.fill('#ta-wa','0856 9012 3456'); pg.fill('#ta-alamat','Jl X'); pg.click('[data-sp=add]'); pg.click('[data-sp=save]'); pg.wait_for_timeout(250)
    go('staf/tambah'); chk(val('#ta-nama')=='' and pg.locator('.tsum .ci').count()==0,'TAMBAH PESANAN: setelah Simpan Pesanan, formulir kosong lagi')
    # pelanggan: kategori/cari menu tetap
    go('menu'); pg.click('.chip:has-text("Yogurt Bowl")'); go('keranjang'); go('menu'); chk('Yogurt' in pg.locator('.chip.on').inner_text(),'MENU pelanggan: kategori tetap setelah pindah halaman')
    # ===== 4. jarak tombol Data Pemesan =====
    go('menu/spesial'); pg.click('#addd'); go('pemesan'); pg.wait_for_timeout(150)
    a=pg.locator('#kirim').bounding_box(); c=pg.locator('.acx [data-go=keranjang]').bounding_box(); gap=c['y']-(a['y']+a['height'])
    chk(gap>=12 and abs(a['height']-c['height'])<2 and abs(a['width']-c['width'])<2,'DATA PEMESAN: jarak antar tombol %.0fpx, tinggi/lebar sama (%.0f vs %.0f)'%(gap,a['height'],c['height']))
    pg.screenshot(path='rev_pemesan.png',clip={'x':880,'y':80,'width':520,'height':680})
    # ===== 5. nomor WhatsApp toko =====
    pg.fill('#f-nama','Muhammad Azka'); pg.fill('#f-wa','+6287872033433'); pg.fill('#f-alamat','Jalan Raya Agung'); pg.click('.ckb'); pg.click('#kirim'); pg.wait_for_timeout(300)
    href=pg.get_attribute('.acts a.pri','href'); q=urllib.parse.urlparse(href); txt=urllib.parse.parse_qs(q.query)['text'][0]
    chk(q.netloc=='wa.me' and q.path=='/6287873291759','tujuan pesan = 6287873291759 (087873291759): '+href[:48])
    chk('Muhammad Azka' in txt and 'SLD-' in txt and 'Salad Buah Spesial' in txt,'isi pesan memuat nama, kode pesanan, item'); print('   isi pesan:',txt.replace('\n',' | ')[:150])
    go('menu'); chk(pg.get_attribute('.bantu a.btn','href')=='https://wa.me/6287873291759','menu: tombol Chat Penjual -> nomor baru')
    chk('+62 878-7329-1759' in pg.inner_text('.foot'),'footer menampilkan +62 878-7329-1759'); go('tentang'); chk('+62 878-7329-1759' in pg.inner_text('.kc2:nth-of-type(3)'),'Tentang Kami: nomor baru')
    go('staf/profil'); chk('+62 878-7329-1759' in pg.inner_text('.pfk:nth-of-type(2)'),'Profil staf: nomor toko baru')
    chk('812-3456' not in pg.evaluate("[...document.scripts].map(s=>s.text).join('')+document.documentElement.innerHTML"),'nomor lama tidak tersisa di halaman')
    print('errors',errs); chk(not errs,'tanpa galat JS'); b.close()
print('\nRINGKASAN:','SEMUA LULUS' if not FAILS else f'{len(FAILS)} GAGAL: {FAILS}')
raise SystemExit(1 if FAILS else 0)
