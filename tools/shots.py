import sys,os,json
from playwright.sync_api import sync_playwright
url,outdir=sys.argv[1],sys.argv[2]; os.makedirs(outdir,exist_ok=True)
F=1795000000000  # tetap: 2026-11-18 ~ (dibekukan)
INIT="""(()=>{const R=Date,F=%d;class D extends R{constructor(...a){a.length?super(...a):super(F)}static now(){return F}}window.Date=D;
const mk=(k,s,n,tot,w,it,b)=>({kode:k,status:s,sumber:'website',nama:n,wa:'0812 3456 7890',email:'a@b.c',alamat:'Jl Mawar 1',total:tot,porsi:1,waktu:w,items:[{nama:it,uk:'Spesial (350 ml)',ukode:'spesial',qty:1,harga:tot,note:'Tanpa madu',buah:b||[]}]});
localStorage.setItem('saladina-orders',JSON.stringify([mk('SLD-20261118-001','menunggu','Syifa Nurul',20000,F-3e5,'Salad Buah Spesial'),mk('SLD-20261118-002','diproses','Dedi K.',36000,F-2e5,'Custom Salad',['Stroberi','Kiwi']),mk('SLD-20261118-003','selesai','Sinta M.',54000,F-1e5,'Salad Hijau Fresh'),mk('SLD-20261117-001','selesai','Bima P.',41000,F-864e5,'Salad Citrus Boost')]));
localStorage.setItem('saladina-cart-v2',JSON.stringify([{k:'m',id:'spesial',size:'spesial',qty:2,note:'Tanpa madu'},{k:'c',id:'custom',size:'mantap',qty:1,note:'',fr:['Apel','Kiwi']}]));
const wib=ms=>new Date(ms+7*36e5).toISOString().slice(0,10);
localStorage.setItem('saladina-expenses',JSON.stringify([{id:'e1',ts:F-1,tgl:wib(F),kat:'bahan_baku',ket:'Stroberi 3 kg',nominal:185000},{id:'e2',ts:F-2,tgl:wib(F-864e5),kat:'kemasan',ket:'Cup 350 ml',nominal:120000}]));
})();"""%F
R=['beranda','menu','menu/spesial','menu/semangka','custom','keranjang','pemesan','konfirmasi/SLD-20261118-001','tentang','staf/login','staf','staf/pesanan','staf/tambah','staf/produk','staf/bahan','staf/pengeluaran','staf/laporan','staf/profil']
with sync_playwright() as p:
    b=p.chromium.launch()
    for r in R:
        ctx=b.new_context(viewport={'width':1512,'height':982}); pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script(INIT)
        if r!='staf/login': pg.add_init_script("sessionStorage.setItem('saladina-staf','1')")
        pg.goto(url,wait_until='domcontentloaded'); pg.wait_for_timeout(250)
        pg.evaluate(f"location.hash='{r}'"); pg.wait_for_timeout(500)
        pg.screenshot(path=f"{outdir}/{r.replace('/','_')}.png",full_page=True)
        if errs: print(r,'ERR',errs)
        ctx.close()
    b.close()
print('ok',len(R))
