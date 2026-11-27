import os,pathlib
URL=os.environ.get('SALADINA_URL') or (pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1512,'height':982})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(200)
    pg.evaluate("location.hash='staf/profil'"); print('guard belum login',pg.evaluate('location.hash'))
    # data: 1 menunggu, 2 selesai bulan ini (20.000 + 30.000), 1 pengeluaran bulan ini 45.000
    pg.evaluate("""()=>{const t=Date.now(),mk=(k,s,tot)=>({kode:k,status:s,sumber:'website',nama:'Uji',wa:'0812',email:'',alamat:'x',total:tot,porsi:1,waktu:t-1e4,items:[{nama:'Salad Buah Spesial',uk:'x',ukode:'spesial',qty:1,harga:tot,note:'',buah:[]}]});
    localStorage.setItem('saladina-orders',JSON.stringify([mk('SLD-U-1','menunggu',15000),mk('SLD-U-2','selesai',20000),mk('SLD-U-3','selesai',30000)]));
    const d=new Date(t+7*36e5).toISOString().slice(0,10);localStorage.setItem('saladina-expenses',JSON.stringify([{id:'u1',ts:t,tgl:d,kat:'kemasan',ket:'Cup',nominal:45000}]));sessionStorage.setItem('saladina-staf','1')}""")
    pg.reload(); pg.wait_for_timeout(300); pg.evaluate("location.hash='staf/profil'"); pg.wait_for_timeout(250)
    print('judul',pg.inner_text('.sfm h1'),'| hero',pg.inner_text('.pfh').replace('\n',' | '))
    st=[x.replace('\n',' | ') for x in pg.locator('.pfst').all_inner_texts()]; print('statistik',st)
    ok=('1' in st[0].split(' | ')[1]) and ('2' in st[1].split(' | ')[1]) and ('Rp50.000' in st[2]) and ('Rp45.000' in st[3]); print('angka cocok data:',ok)
    print('akun',pg.locator('.pfk').nth(0).inner_text().replace('\n',' | ')); print('toko',pg.locator('.pfk').nth(1).inner_text().replace('\n',' | '))
    print('kartu sidebar aktif',pg.locator('.uc.on').count(),'| menu aktif',pg.locator('.mi2.on').count(),'| pintasan',pg.locator('.pft').count())
    pg.screenshot(path='profil.png',full_page=True)
    pg.click('.pft >> nth=0'); pg.wait_for_timeout(150); print('pintasan pesanan ->',pg.evaluate('location.hash'))
    pg.evaluate("location.hash='staf/profil'"); pg.wait_for_timeout(150)
    pg.click('.pfx [data-sa=out]'); print('popup keluar',pg.inner_text('.dlg h3')); pg.click('[data-sa=outno]'); print('masih',pg.evaluate('location.hash'))
    pg.click('.pfx [data-sa=out]'); pg.click('[data-sa=outyes]'); pg.wait_for_timeout(150); print('setelah keluar',pg.evaluate('location.hash'))
    pg.evaluate("sessionStorage.setItem('saladina-staf','1')"); pg.evaluate("location.hash='staf'"); pg.wait_for_timeout(150); pg.click('.uc'); pg.wait_for_timeout(150); print('klik kartu sidebar ->',pg.evaluate('location.hash'))
    print('errors',errs); b.close()
