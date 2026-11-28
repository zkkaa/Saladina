"""Uji mutasi C3: salin folder saladina ke temp, matikan SATU guard, jalankan tests/smoke_db_ord.py; tes HARUS gagal (exit != 0).
Pemakaian: python3 tools/mutasi_ord.py [nomor ...]   (tanpa argumen = semua). Folder sumber = induk dari tools/."""
import shutil,subprocess,sys,tempfile,pathlib,os
ROOT=pathlib.Path(__file__).resolve().parent.parent
M=[
('klik ganda Kirim (guard S.sending)','js/customer/pemesan.js',"function kirim(){const f=S.f;if(S.sending)return;","function kirim(){const f=S.f;"),
('keranjang dikosongkan sebelum server menjawab','js/customer/pemesan.js',"S.sending=true;S.sendErr='';render(true);","S.cart=[];save();S.sending=true;S.sendErr='';render(true);"),
('status diubah di memori SEBELUM server','js/db.js',"await one(sb.from('pesanan').update({status:st}).eq('kode',kode).select());const o=D.c.ord.find(x=>x.kode===kode);if(o)o.status=st","const o=D.c.ord.find(x=>x.kode===kode);if(o)o.status=st;await one(sb.from('pesanan').update({status:st}).eq('kode',kode).select())"),
('penjaga versi muat/segar dihapus','js/db.js',"if(v!==D.ordV)return false;D.c.ord=d;return true","D.c.ord=d;return true"),
('total keranjang dipakai, bukan total server','js/customer/pemesan.js',"o.beda=r.total!==tot0;","o.beda=false;o.total=tot0;"),
('cek jumlah baris update/delete dihapus (RLS 0 baris)','js/db.js',"const one=async p=>{const d=await q(p);if(!d.length)throw new Error('ditolak')};","const one=async p=>{await q(p)};"),
('render ulang saat staf mengetik','js/staf/pesanan.js',"if(typing||document.querySelector('.ovl,.lpv')","if(document.querySelector('.ovl,.lpv')"),
('polling memperpanjang sesi','js/db.js',"D.lastPoll=Date.now();const r=await D.ordRefresh();if(r&&D.ordChanged)","D.lastPoll=Date.now();D.touch(true);const r=await D.ordRefresh();if(r&&D.ordChanged)"),
('salinan lokal pesanan pelanggan tidak disimpan','js/customer/pemesan.js',"S.mem.push(o);saveMine(o);","S.mem.push(o);"),
]
sel=[int(a) for a in sys.argv[1:]] or range(1,len(M)+1)
bad=0
for n in sel:
    nm,f,old,new=M[n-1];tmp=pathlib.Path(tempfile.mkdtemp())/'s';shutil.copytree(ROOT,tmp)
    p=tmp/f;s=p.read_text(encoding='utf-8')
    if s.count(old)!=1: print(f'#{n} {nm}: POLA TIDAK DITEMUKAN (mutasi usang)');bad+=1;continue
    p.write_text(s.replace(old,new),encoding='utf-8')
    r=subprocess.run([sys.executable,str(tmp/'tests/smoke_db_ord.py')],capture_output=True,text=True,timeout=240,cwd=tempfile.gettempdir())
    g=[l[7:].strip() for l in r.stdout.splitlines() if l.startswith('GAGAL')]
    ok=r.returncode!=0
    print(f"#{n} {nm}: {'TERTANGKAP' if ok else '!! LOLOS (tes tidak sahih)'}"+(f" -> {len(g)} gagal, mis.: {g[0][:90]}" if g else (' -> '+r.stderr.strip().splitlines()[-1][:100] if r.stderr.strip() else '')))
    bad+=0 if ok else 1; shutil.rmtree(tmp.parent,ignore_errors=True)
sys.exit(1 if bad else 0)
