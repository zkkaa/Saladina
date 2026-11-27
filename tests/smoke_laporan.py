from playwright.sync_api import sync_playwright
import os,pathlib
URL=os.environ.get('SALADINA_URL') or (pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
import json,time,os
os.makedirs('dl',exist_ok=True)
SEED="""()=>{const now=Date.now(),D=864e5,names=['Syifa Nurul','Dedi Kurniawan','Sinta Maharani','Bima Pratama','Ahmad Fauzi'];const O=[];let n=0;
for(let d=0;d<7;d++)for(let i=0;i<4;i++){n++;const st=i===3?'menunggu':(i===2&&d===1?'dibatalkan':'selesai');O.push({kode:'SLD-T'+String(n).padStart(3,'0'),status:st,sumber:'website',nama:names[(d+i)%5],wa:'0812',email:'',alamat:'x',total:20000+i*8000+d*1000,porsi:1,waktu:now-d*D-i*36e5,items:[{nama:'Salad Buah Spesial',uk:'Spesial',ukode:'spesial',qty:1,harga:20000,note:'',buah:[]}]})}
localStorage.setItem('saladina-orders',JSON.stringify(O));
const wib=ms=>new Date(ms+7*36e5).toISOString().slice(0,10),K=['bahan_baku','kemasan','operasional','transport'];
const E=[];for(let d=0;d<7;d++)for(let j=0;j<2;j++)E.push({id:'t'+d+j,ts:now-d*D-j,tgl:wib(now-d*D),kat:K[(d+j)%4],ket:'Belanja contoh '+d+'-'+j+' (stroberi) & kiwi',nominal:30000+d*7000+j*15000});
localStorage.setItem('saladina-expenses',JSON.stringify(E))}"""
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1512,'height':982},accept_downloads=True); pg=ctx.new_page()
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(200)
    pg.evaluate("sessionStorage.setItem('saladina-staf','1')"); pg.evaluate(SEED); pg.reload(); pg.wait_for_timeout(300)
    pg.evaluate("location.hash='staf/laporan'"); pg.wait_for_timeout(300)
    print('judul',pg.inner_text('.sfm h1'),'| sidebar aktif',pg.inner_text('.mi2.on'))
    print('kartu',[x.replace('\n',' | ') for x in pg.locator('.xc').all_inner_texts()])
    print('tgl',pg.inner_text('.lpd >> nth=0'),pg.inner_text('.lpd >> nth=1'),'| seg aktif',pg.inner_text('.seg a.on'))
    print('chart sub',pg.inner_text('.lps').split('\n')[0],'| batang',pg.locator('.lpdy').count(),'| komposisi',pg.locator('.lpk .t').all_inner_texts())
    print('baris',pg.locator('.lpt .r:not(.h)').count(),'|',pg.inner_text('.prf span'),'| hal',pg.locator('.pgb').count())
    print('baris1',pg.locator('.lpt .r:not(.h)').first.inner_text().replace('\n',' | '))
    pg.screenshot(path='laporan.png')
    # filter jenis
    pg.click('[data-lp="seg|pesanan"]'); print('draft belum diterapkan',pg.locator('.lpdy').count(),pg.inner_text('.xc >> nth=1').replace('\n',' | '))
    pg.click('[data-lp=apply]'); print('pesanan',[x.replace('\n',' | ') for x in pg.locator('.xc').all_inner_texts()],'|',pg.inner_text('.lpk,.lpc .sfc:nth-child(2)').replace('\n',' | ')[:90])
    pg.click('[data-lp="seg|pengeluaran"]'); pg.click('[data-lp=apply]'); print('pengeluaran',[x.split('\n')[1] for x in pg.locator('.xc').all_inner_texts()])
    pg.click('[data-lp="seg|keseluruhan"]'); pg.click('[data-lp=apply]')
    # validasi tanggal
    pg.fill('#lp-s','2999-01-01'); pg.wait_for_timeout(100); pg.click('[data-lp=apply]'); print('galat tgl',pg.inner_text('.lperr'))
    pg.click('[data-lp=apply]') if False else None
    # kosong
    pg.fill('#lp-s','2020-01-01'); pg.fill('#lp-e','2020-01-07'); pg.click('[data-lp=apply]'); pg.wait_for_timeout(100)
    print('kosong',pg.inner_text('.lpe h3'),'| kartu',[x.split('\n')[1] for x in pg.locator('.xc').all_inner_texts()],'|',pg.locator('.xc small').all_inner_texts())
    pg.screenshot(path='laporan_kosong.png')
    pg.click('[data-lp="ex|pdf"]'); print('ekspor kosong -> toast',pg.inner_text('#toast span'),'| dialog',pg.locator('.xdl').count())
    pg.click('[data-lp=reset]'); print('reset',pg.inner_text('.lpd >> nth=1'),pg.locator('.lpe').count())
    # ekspor PDF
    pg.click('[data-lp="ex|pdf"]'); print('dlg',pg.inner_text('.xhd h3'),'|',pg.locator('.xrs div').all_inner_texts()); pg.screenshot(path='laporan_dlg_pdf.png')
    pg.click('[data-lp=xno]'); print('batal',pg.locator('.xdl').count())
    pg.click('[data-lp="ex|pdf"]')
    with pg.expect_download() as di: pg.click('[data-lp=dl]')
    d=di.value; d.save_as('dl/'+d.suggested_filename); print('PDF unduh',d.suggested_filename,os.path.getsize('dl/'+d.suggested_filename),'B')
    print('sukses',pg.inner_text('.dlg h3'),'|',pg.inner_text('.dlg p')); pg.screenshot(path='laporan_sukses.png')
    pg.click('[data-lp=lihat]'); pg.wait_for_timeout(200); print('viewer',pg.inner_text('.lpb2'),'| halaman',pg.locator('.lpa').count()); pg.screenshot(path='laporan_viewer_pdf.png')
    pg.click('[data-lp=back]'); print('kembali',pg.locator('.lpv').count())
    # ekspor Excel
    pg.click('[data-lp="ex|xlsx"]'); print('dlg xlsx',pg.inner_text('.xhd h3'),'|',pg.locator('.xrs div').last.inner_text().replace('\n',' | ')); pg.screenshot(path='laporan_dlg_xlsx.png')
    with pg.expect_download() as di: pg.click('[data-lp=dl]')
    d=di.value; d.save_as('dl/'+d.suggested_filename); print('XLSX unduh',d.suggested_filename,os.path.getsize('dl/'+d.suggested_filename),'B')
    print('sukses',pg.inner_text('.dlg h3')); pg.click('[data-lp=lihat]'); pg.wait_for_timeout(200); print('sheet baris',pg.locator('.lpg2 tbody tr').count()); pg.screenshot(path='laporan_viewer_xlsx.png')
    pg.keyboard.press('Escape'); print('esc tutup viewer',pg.locator('.lpv').count())
    # banyak data -> PDF multi halaman
    pg.evaluate("""()=>{const now=Date.now(),D=864e5,wib=ms=>new Date(ms+7*36e5).toISOString().slice(0,10);const E=JSON.parse(localStorage.getItem('saladina-expenses'));for(let i=0;i<70;i++)E.push({id:'m'+i,ts:now-i,tgl:wib(now-(i%7)*D),kat:'kemasan',ket:'Catatan panjang '+i+' '.repeat(1)+'untuk uji pemotongan teks keterangan yang sangat panjang sekali agar terpotong',nominal:10000+i});localStorage.setItem('saladina-expenses',JSON.stringify(E))}""")
    pg.reload(); pg.wait_for_timeout(300); pg.evaluate("location.hash='staf/laporan'"); pg.wait_for_timeout(300)
    print('banyak',pg.inner_text('.prf span'),'| hal',pg.locator('.pgb').count()); pg.click('[data-lp="pg|3"]'); print('hal3',pg.inner_text('.prf span'))
    pg.click('[data-lp="ex|pdf"]')
    with pg.expect_download() as di: pg.click('[data-lp=dl]')
    d=di.value; d.save_as('dl/multi.pdf'); pg.click('[data-lp=lihat]'); pg.wait_for_timeout(200); print('viewer multi',pg.inner_text('#lp-pg'),pg.locator('.lpa').count())
    pg.evaluate("document.getElementById('lp-sc').scrollTop=1300"); pg.wait_for_timeout(100); print('scroll ->',pg.inner_text('#lp-pg'))
    pg.click('[data-lp=back]')
    # navigasi lain tidak rusak
    for r in ['staf','staf/pesanan','staf/pengeluaran','staf/bahan','staf/produk','beranda','menu','keranjang']:
        pg.evaluate(f"location.hash='{r}'"); pg.wait_for_timeout(120)
    print('errors',errs); b.close()
