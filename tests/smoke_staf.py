from playwright.sync_api import sync_playwright
import os,pathlib
URL=os.environ.get('SALADINA_URL') or (pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1512,'height':982})
    errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(200)
    pg.click('#stf'); pg.wait_for_timeout(150); print('hash',pg.evaluate('location.hash'))
    pg.click('[data-sa=login]'); print('kosong:',pg.locator('.fld.bad').count())
    pg.fill('#sf-u','staf.saladina'); pg.fill('#sf-p','salah123'); pg.click('[data-sa=login]'); print('popup',pg.is_visible('.dlg'),pg.inner_text('#sf-err'))
    pg.click('[data-sa=retry]'); print('popup after',pg.locator('.dlg').count())
    pg.click('#sf-u'); print('bad cleared',pg.locator('.fld.bad').count())
    pg.fill('#sf-p','saladina123'); pg.click('[data-sa=login]'); pg.wait_for_timeout(200)
    print('hash',pg.evaluate('location.hash'),'| sidebar',pg.locator('.sfs aside').count(),'| nav hidden',not pg.is_visible('.nav'))
    pg.screenshot(path='staf_dash_kosong.png')
    # buat pesanan dari customer lalu cek dashboard
    pg.evaluate("""()=>{const o={kode:'SLD-X-001',status:'menunggu',sumber:'website',nama:'Syifa Nurul',wa:'0812',email:'',alamat:'x',total:40000,porsi:2,waktu:Date.now(),items:[{nama:'Salad Buah Spesial',uk:'Spesial',ukode:'spesial',qty:2,harga:20000,note:'',buah:[]}]};
    const o2=Object.assign({},o,{kode:'SLD-X-002',status:'selesai',total:60000,porsi:3,items:[{nama:'Salad Citrus Boost',uk:'x',ukode:'mantap',qty:3,harga:20000,note:'',buah:[]}]});
    localStorage.setItem('saladina-orders',JSON.stringify([o,o2]));}""")
    pg.reload(); pg.wait_for_timeout(300)
    print('kartu:',[x.replace('\n',' | ') for x in pg.locator('.sfg4 .sfc').all_inner_texts()])
    print('badge sidebar',pg.inner_text('.mi2 b'),'| baris tabel',pg.locator('.sft tbody tr').count())
    pg.screenshot(path='staf_dash.png')
    pg.click('.mi2[data-go="staf/pesanan"]'); pg.wait_for_timeout(150); print('stub',pg.inner_text('.sfm h1'))
    pg.click('[data-sa=out]'); print('popup keluar',pg.is_visible('.dlg')); pg.click('[data-sa=outno]'); print('masih di',pg.evaluate('location.hash'))
    pg.click('[data-sa=out]'); pg.click('[data-sa=outyes]'); pg.wait_for_timeout(150); print('setelah keluar',pg.evaluate('location.hash'))
    pg.evaluate("location.hash='staf/produk'"); pg.wait_for_timeout(100); print('guard',pg.evaluate('location.hash'))
    pg.evaluate("location.hash='menu'"); pg.wait_for_timeout(150); print('nav kembali',pg.is_visible('.nav'))
    print('errors',errs); b.close()
