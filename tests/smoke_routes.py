from playwright.sync_api import sync_playwright
import os,pathlib
URL=os.environ.get('SALADINA_URL') or (pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri()
import sys
f=URL
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1512,'height':982})
    errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(f); pg.wait_for_timeout(300)
    def step(name,fn):
        n=len(errs)
        try: fn()
        except Exception as e: errs.append('STEP-EXC '+str(e)[:120])
        pg.wait_for_timeout(150)
        print(name,'->',errs[n:] or 'ok')
    for r in ['beranda','menu','menu/spesial','menu/semangka','custom','keranjang','pemesan','tentang','tentang/kenapa','konfirmasi/x','staf']:
        step('hash '+r,lambda r=r:pg.evaluate(f"location.hash='{r}'"))
    step('add from home',lambda:(pg.evaluate("location.hash='beranda'"),pg.click('[data-add]')))
    step('keranjang',lambda:pg.evaluate("location.hash='keranjang'"))
    step('tambah rek',lambda:pg.click('.kb [data-add]'))
    step('stepper',lambda:pg.click('[data-q]'))
    b.close()
