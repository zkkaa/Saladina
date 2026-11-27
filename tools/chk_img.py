import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]; bad=[];ok=set()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1512,'height':982})
    pg.on('response',lambda r:(ok.add(r.url.split('/')[-1]) if '/assets/img/' in r.url and r.status<400 else (bad.append((r.url,r.status)) if '/assets/img/' in r.url else None)))
    pg.on('requestfailed',lambda r:bad.append((r.url,'GAGAL')) if 'assets/img' in r.url else None)
    pg.goto(url,wait_until='domcontentloaded')
    for r in ['beranda','menu','menu/spesial','custom','tentang','keranjang']:
        pg.evaluate(f"location.hash='{r}'"); pg.wait_for_timeout(400)
        if r=='beranda': pg.evaluate("document.getElementById('trk').scrollLeft=0")
    b.close()
print('termuat:',len(ok)); print('\n'.join(sorted(ok))); print('GAGAL:',bad)
