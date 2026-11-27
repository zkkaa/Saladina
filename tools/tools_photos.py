from PIL import Image,ImageDraw,ImageFilter,ImageChops
import os,numpy as np
SRC='/mnt/user-data/uploads'; OUT='saladina/assets/img'; os.makedirs(OUT,exist_ok=True)
def jpg(name,w,q=80):
    im=Image.open(f'{SRC}/{name}').convert('RGB')
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(f'{OUT}/{name}',quality=q,optimize=True,progressive=True)
def cutout(name,out,w):
    from collections import deque
    im=Image.open(f'{SRC}/{name}').convert('RGB'); a=np.array(im); h,wd,_=a.shape
    cand=(a.min(axis=2)==255)   # hanya putih mati 255 yang terhubung ke tepi = latar
    seen=np.zeros((h,wd),bool); q=deque()
    for x in range(wd):
        for y in (0,h-1):
            if cand[y,x] and not seen[y,x]: seen[y,x]=True;q.append((y,x))
    for y in range(h):
        for x in (0,wd-1):
            if cand[y,x] and not seen[y,x]: seen[y,x]=True;q.append((y,x))
    while q:
        y,x=q.popleft()
        for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
            ny,nx=y+dy,x+dx
            if 0<=ny<h and 0<=nx<wd and cand[ny,nx] and not seen[ny,nx]: seen[ny,nx]=True;q.append((ny,nx))
    mask=Image.fromarray(((~seen)*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.9))
    im.putalpha(mask)
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(f'{OUT}/{out}',quality=84,method=6)
    print(out,'transparan:',round(seen.mean()*100,1),'%')
jpg('beranda_1_hero.jpg',1600,78); jpg('beranda_2_rahasia-bulat.jpg',800); jpg('beranda_3_rahasia-latar-gelap.jpg',1400,72)
jpg('daftar-menu_piring.jpg',600,80); jpg('menu_custom-salad.jpg',500,88)
for n in ['menu_salad-buah-spesial','menu_salad-citrus-boost','menu_salad-hijau-fresh','menu_salad-semangka-mint','menu_salad-tropis-segar','menu_yogurt-granola-bowl']: jpg(n+'.jpg',800)
jpg('tentang_1_hero.jpg',1600,78)
cutout('beranda_pelanggan.jpg','beranda_pelanggan.webp',700); cutout('tentang_koki-kami.jpg','tentang_koki-kami.webp',700)
tot=0
for f in sorted(os.listdir(OUT)): s=os.path.getsize(f'{OUT}/{f}'); tot+=s; print(f"{f:38s}{s//1024:6d} KB")
print('TOTAL',round(tot/1024/1024,2),'MB')
# pratinjau cutout di atas hijau
for n in ['beranda_pelanggan','tentang_koki-kami']:
    im=Image.open(f'{OUT}/{n}.webp').convert('RGBA'); bg=Image.new('RGBA',im.size,(83,236,98,255)); bg.alpha_composite(im); bg.convert('RGB').save(f'/tmp/prev_{n}.png')
