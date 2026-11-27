import re,os,shutil,sys
SRC='app.html'; OUT='saladina'
h=open(SRC,encoding='utf-8',newline='').read()
styles=[m for m in re.finditer(r'<style>(.*?)</style>',h,re.S)]
scripts=[m for m in re.finditer(r'<script>(.*?)</script>',h,re.S)]
S=[m.group(1) for m in styles]; J=[m.group(1) for m in scripts]
assert len(S)==8 and len(J)==8
def cut(txt,marks):
    """marks: list of (filename, marker or None for start). Potong di posisi marker; marker harus unik."""
    pos=[]
    for fn,mk in marks:
        if mk is None: pos.append(0)
        else:
            assert txt.count(mk)==1,(fn,mk,txt.count(mk)); pos.append(txt.index(mk))
    assert pos==sorted(pos),pos
    pos.append(len(txt))
    return [(marks[i][0],txt[pos[i]:pos[i+1]]) for i in range(len(marks))]
# ---- CSS ----
css=[]  # (path,content) urutan asli
css+=cut(S[0],[('css/base.css',None),('css/customer.css','/* ornamen */')])
for i,n in enumerate(['staf-layout','staf-pesanan','staf-produk','staf-bahan','staf-pengeluaran','staf-laporan','staf-profil'],1): css.append((f'css/{n}.css',S[i]))
# ---- JS ----
js=cut(J[0],[('js/core/icons.js',None),('js/photos.js','/* foto: isi dengan'),('js/core/data.js','const ph=(k,c='),
 ('js/core/state.js','const by=id=>MENU.find'),('js/core/komponen.js','/* ===== komponen ===== */'),
 ('js/customer/beranda.js','/* ===== D1 Beranda ===== */'),('js/customer/menu.js','/* ===== D2 Daftar Menu ===== */'),
 ('js/core/util.js','/* ===== data & util tambahan ===== */'),('js/customer/detail.js','/* ===== D3 Detail Produk ===== */'),
 ('js/customer/custom.js','/* ===== D8 Custom Salad ===== */'),('js/customer/keranjang.js','/* ===== D7 Keranjang ===== */'),
 ('js/customer/pemesan.js','/* ===== D4 Data Pemesan ===== */'),('js/customer/tentang.js','/* ===== D6 Tentang Kami ===== */'),
 ('js/customer/router.js','const NAMA={'),('js/main.js',"addEventListener('hashchange'")])
for i,n in enumerate(['login-dashboard','pesanan','produk','bahan','pengeluaran','laporan','profil'],1): js.append((f'js/staf/{n}.js',J[i]))
# ---- tulis ----
if os.path.exists(OUT): shutil.rmtree(OUT)
for p,c in css+js:
    os.makedirs(os.path.dirname(f'{OUT}/{p}'),exist_ok=True)
    open(f'{OUT}/{p}','w',encoding='utf-8',newline='').write(c)
# index.html: kerangka dari body asli (antara <body> dan <script> pertama)
head_end=h.index('<style>'); head=h[:head_end]
body_start=h.index('<body>'); body_skel=h[body_start:scripts[0].start()]
assert '<style>' not in body_skel
links=''.join(f'<link rel="stylesheet" href="{p}">\n' for p,_ in css)
scr=''.join(f'<script src="{p}"></script>\n' for p,_ in js)
index=head+links+'</head>\n'+body_skel[body_skel.index('<body>'):]+scr+'</body>\n</html>\n'
# body_skel mulai dari <body> ; head sudah memuat sampai sebelum <style> (termasuk </head>? periksa)
open(f'{OUT}/index.html','w',encoding='utf-8',newline='').write(index)
print('css',len(css),'js',len(js))
