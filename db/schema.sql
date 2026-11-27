-- =====================================================================
-- Saladina: skema database Supabase (TAHAP C)
-- Jalankan SELURUH isi berkas ini di Supabase > SQL Editor > New query > Run.
-- Boleh dijalankan ulang (create if not exists / drop policy if exists / on conflict do nothing).
-- Keamanan: RLS aktif di semua tabel. Peran:
--   anon          = pelanggan (tanpa login): baca katalog, buat pesanan LEWAT fungsi buat_pesanan().
--   authenticated = akun login. Dianggap STAF hanya jika ada barisnya di tabel public.staf (is_staf()).
-- =====================================================================

-- ---------- staf ----------
create table if not exists public.staf (
  user_id uuid primary key references auth.users(id) on delete cascade,
  dibuat  timestamptz not null default now()
);
alter table public.staf enable row level security;   -- tanpa policy: tak bisa diakses langsung dari browser

create or replace function public.is_staf() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staf where user_id = auth.uid());
$$;
revoke all on function public.is_staf() from public;
grant execute on function public.is_staf() to anon, authenticated;

-- ---------- katalog ----------
create table if not exists public.produk (
  id        text primary key check (id ~ '^[a-z0-9]{1,20}$' and id <> 'custom'),
  nama      text not null check (char_length(btrim(nama)) between 1 and 40),
  deskripsi text not null default '' check (char_length(deskripsi) <= 100),
  kategori  text not null default 'Salad Buah',
  gradien   text not null default 'g2' check (gradien ~ '^g[2-5]$'),
  foto      text check (foto is null or char_length(foto) <= 400000),   -- data-URI JPEG kecil (sementara)
  habis     boolean not null default false,
  urutan    int not null default 0,
  dibuat    timestamptz not null default now()
);

create table if not exists public.harga_produk (
  produk_id text not null references public.produk(id) on delete cascade on update cascade,
  ukuran    text not null check (ukuran in ('mantap','spesial','istimewa')),
  harga     int  not null check (harga > 0),
  primary key (produk_id, ukuran)
);

create table if not exists public.aturan_ukuran (
  ukuran       text primary key check (ukuran in ('mantap','spesial','istimewa')),
  nama         text not null,
  ml           int  not null check (ml > 0),
  maks_buah    int  not null check (maks_buah between 1 and 20),
  harga_custom int  not null check (harga_custom > 0)
);

create table if not exists public.bahan_buah (
  id     text primary key check (id ~ '^[a-z0-9]{1,40}$'),
  nama   text not null check (char_length(btrim(nama)) between 1 and 40),
  emoji  text not null default '🍒',
  foto   text check (foto is null or char_length(foto) <= 200000),
  habis  boolean not null default false,
  urutan int not null default 0
);
create unique index if not exists bahan_buah_nama_uq on public.bahan_buah (lower(nama));

-- ---------- pesanan ----------
create table if not exists public.pesanan (
  kode   text primary key,
  status text not null default 'menunggu' check (status in ('menunggu','diproses','selesai','dibatalkan')),
  sumber text not null default 'website' check (sumber in ('website','whatsapp')),
  nama   text not null check (char_length(nama) between 1 and 100),
  wa     text not null check (char_length(wa) between 1 and 30),
  email  text not null default '' check (char_length(email) <= 120),
  alamat text not null check (char_length(alamat) between 1 and 300),
  total  int not null default 0 check (total >= 0),
  porsi  int not null default 0 check (porsi >= 0),
  waktu  timestamptz not null default now()
);
create index if not exists pesanan_waktu_idx on public.pesanan (waktu desc);

create table if not exists public.pesanan_item (
  id    bigint generated always as identity primary key,
  kode  text not null references public.pesanan(kode) on delete cascade on update cascade,
  nama  text not null,
  uk    text not null,                                             -- label, mis. 'Spesial (350 ml)'
  ukode text not null check (ukode in ('mantap','spesial','istimewa')),
  qty   int  not null check (qty between 1 and 99),
  harga int  not null check (harga > 0),                           -- harga satuan
  note  text not null default '' check (char_length(note) <= 120),
  buah  text[] not null default '{}'
);
create index if not exists pesanan_item_kode_idx on public.pesanan_item (kode);

-- pencacah kode harian (hanya disentuh fungsi buat_pesanan)
create table if not exists public.pesanan_counter (
  tgl date primary key,
  n   int not null
);
alter table public.pesanan_counter enable row level security;    -- tanpa policy

-- ---------- pengeluaran ----------
create table if not exists public.pengeluaran (
  id         uuid primary key default gen_random_uuid(),
  tgl        date not null,
  kat        text not null check (kat in ('bahan_baku','kemasan','operasional','transport')),
  ket        text not null check (char_length(ket) between 1 and 120),
  nominal    int  not null check (nominal > 0),
  created_at timestamptz not null default now()
);
create index if not exists pengeluaran_tgl_idx on public.pengeluaran (tgl desc);

-- =====================================================================
-- RLS
-- =====================================================================
alter table public.produk        enable row level security;
alter table public.harga_produk  enable row level security;
alter table public.aturan_ukuran enable row level security;
alter table public.bahan_buah    enable row level security;
alter table public.pesanan       enable row level security;
alter table public.pesanan_item  enable row level security;
alter table public.pengeluaran   enable row level security;

-- katalog: siapa pun boleh BACA; hanya staf boleh tulis
drop policy if exists produk_baca on public.produk;
create policy produk_baca on public.produk for select to anon, authenticated using (true);
drop policy if exists produk_tulis on public.produk;
create policy produk_tulis on public.produk for all to authenticated using (public.is_staf()) with check (public.is_staf());

drop policy if exists harga_baca on public.harga_produk;
create policy harga_baca on public.harga_produk for select to anon, authenticated using (true);
drop policy if exists harga_tulis on public.harga_produk;
create policy harga_tulis on public.harga_produk for all to authenticated using (public.is_staf()) with check (public.is_staf());

drop policy if exists aturan_baca on public.aturan_ukuran;
create policy aturan_baca on public.aturan_ukuran for select to anon, authenticated using (true);
drop policy if exists aturan_tulis on public.aturan_ukuran;
create policy aturan_tulis on public.aturan_ukuran for all to authenticated using (public.is_staf()) with check (public.is_staf());

drop policy if exists buah_baca on public.bahan_buah;
create policy buah_baca on public.bahan_buah for select to anon, authenticated using (true);
drop policy if exists buah_tulis on public.bahan_buah;
create policy buah_tulis on public.bahan_buah for all to authenticated using (public.is_staf()) with check (public.is_staf());

-- pesanan, item, pengeluaran: HANYA staf. Pelanggan tidak punya policy apa pun di sini;
-- pelanggan membuat pesanan lewat fungsi buat_pesanan() (security definer) di bawah.
drop policy if exists pesanan_staf on public.pesanan;
create policy pesanan_staf on public.pesanan for all to authenticated using (public.is_staf()) with check (public.is_staf());
drop policy if exists item_staf on public.pesanan_item;
create policy item_staf on public.pesanan_item for all to authenticated using (public.is_staf()) with check (public.is_staf());
drop policy if exists pengeluaran_staf on public.pengeluaran;
create policy pengeluaran_staf on public.pengeluaran for all to authenticated using (public.is_staf()) with check (public.is_staf());

-- =====================================================================
-- buat_pesanan: satu-satunya jalan pelanggan membuat pesanan.
-- Harga, nama menu, total, dan kode dihitung di SERVER (data dari browser tidak dipercaya).
-- p_items: [{"pid":"spesial"|"custom","ukode":"mantap|spesial|istimewa","qty":1,"note":"","buah":["Apel",...]}]
-- p_sumber='whatsapp' hanya boleh dipakai staf (Tambah Pesanan).
-- =====================================================================
create or replace function public.buat_pesanan(
  p_nama text, p_wa text, p_email text, p_alamat text, p_items jsonb, p_sumber text default 'website'
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_tgl   date := (now() at time zone 'Asia/Jakarta')::date;
  v_waktu timestamptz := now();
  v_n int; v_kode text; v_total int := 0; v_porsi int := 0;
  it jsonb;
  v_pid text; v_uk text; v_qty int; v_harga int; v_nama text; v_ukl text; v_note text;
  v_buah text[]; v_maks int; v_ml int; v_unama text;
begin
  if p_sumber not in ('website','whatsapp') then raise exception 'sumber tidak valid'; end if;
  if p_sumber = 'whatsapp' and not public.is_staf() then raise exception 'hanya staf'; end if;
  if coalesce(btrim(p_nama),'') = '' or coalesce(btrim(p_wa),'') = '' or coalesce(btrim(p_alamat),'') = '' then
    raise exception 'data pemesan tidak lengkap';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 50 then
    raise exception 'item pesanan tidak valid';
  end if;

  insert into pesanan_counter (tgl, n) values (v_tgl, 1)
    on conflict (tgl) do update set n = pesanan_counter.n + 1
    returning n into v_n;
  v_kode := 'SLD-' || to_char(v_tgl, 'YYYYMMDD') || '-' || lpad(v_n::text, 3, '0');

  insert into pesanan (kode, status, sumber, nama, wa, email, alamat, total, porsi, waktu)
  values (v_kode, 'menunggu', p_sumber, left(btrim(p_nama),100), left(btrim(p_wa),30),
          left(coalesce(btrim(p_email),''),120), left(btrim(p_alamat),300), 0, 0, v_waktu);

  for it in select value from jsonb_array_elements(p_items) loop
    v_pid  := it->>'pid';
    v_uk   := it->>'ukode';
    v_qty  := (it->>'qty')::int;
    v_note := left(coalesce(it->>'note',''), 120);
    if v_qty is null or v_qty < 1 or v_qty > 99 then raise exception 'jumlah tidak valid'; end if;

    select a.nama, a.ml, a.maks_buah, a.harga_custom into v_unama, v_ml, v_maks, v_harga
      from aturan_ukuran a where a.ukuran = v_uk;
    if not found then raise exception 'ukuran tidak valid'; end if;
    v_ukl := v_unama || ' (' || v_ml || ' ml)';

    if v_pid = 'custom' then
      v_nama := 'Custom Salad';
      select coalesce(array_agg(t.v), '{}'::text[]) into v_buah
        from jsonb_array_elements_text(coalesce(it->'buah','[]'::jsonb)) as t(v);
      if coalesce(array_length(v_buah,1),0) < 1 or array_length(v_buah,1) > v_maks then
        raise exception 'jumlah buah tidak valid';
      end if;
      if (select count(distinct b) from unnest(v_buah) b) <> array_length(v_buah,1) then
        raise exception 'buah duplikat';
      end if;
      if exists (select 1 from unnest(v_buah) b
                 where not exists (select 1 from bahan_buah f where f.nama = b and not f.habis)) then
        raise exception 'buah tidak tersedia';
      end if;
    else
      select p.nama, h.harga into v_nama, v_harga
        from produk p join harga_produk h on h.produk_id = p.id and h.ukuran = v_uk
        where p.id = v_pid and not p.habis;
      if not found then raise exception 'produk tidak tersedia'; end if;
      v_buah := '{}'::text[];
    end if;

    insert into pesanan_item (kode, nama, uk, ukode, qty, harga, note, buah)
    values (v_kode, v_nama, v_ukl, v_uk, v_qty, v_harga, v_note, v_buah);
    v_total := v_total + v_harga * v_qty;
    v_porsi := v_porsi + v_qty;
  end loop;

  update pesanan set total = v_total, porsi = v_porsi where kode = v_kode;

  return jsonb_build_object('kode', v_kode, 'total', v_total, 'porsi', v_porsi,
                            'waktu', (extract(epoch from v_waktu) * 1000)::bigint);
end;
$$;
revoke all on function public.buat_pesanan(text,text,text,text,jsonb,text) from public;
grant execute on function public.buat_pesanan(text,text,text,text,jsonb,text) to anon, authenticated;

-- =====================================================================
-- simpan_produk (TAHAP C2): tambah/ubah SATU produk + 3 harganya dalam SATU transaksi.
-- SECURITY INVOKER: RLS tetap berlaku, jadi hanya staf yang berhasil (akun lain mendapat galat).
-- p_foto_ubah=false -> foto lama dibiarkan (tidak perlu kirim ulang foto).
-- =====================================================================
create or replace function public.simpan_produk(
  p_id text, p_nama text, p_deskripsi text, p_kategori text, p_gradien text,
  p_foto text, p_foto_ubah boolean, p_harga int[], p_baru boolean
) returns void
language plpgsql set search_path = public as $$
declare
  v_uk text[] := array['mantap','spesial','istimewa'];
  i int;
begin
  if p_harga is null or array_length(p_harga, 1) is distinct from 3 then
    raise exception 'harga harus untuk 3 ukuran';
  end if;
  if p_baru then
    insert into produk (id, nama, deskripsi, kategori, gradien, foto, habis, urutan)
    values (p_id, btrim(p_nama), coalesce(p_deskripsi, ''), coalesce(p_kategori, 'Salad Buah'), coalesce(p_gradien, 'g2'),
            case when p_foto_ubah then p_foto else null end, false,
            coalesce((select max(urutan) + 1 from produk), 0));
  else
    update produk
       set nama = btrim(p_nama), deskripsi = coalesce(p_deskripsi, ''),
           foto = case when p_foto_ubah then p_foto else foto end
     where id = p_id;
    if not found then raise exception 'produk tidak ditemukan atau tidak diizinkan'; end if;
  end if;
  for i in 1..3 loop
    insert into harga_produk (produk_id, ukuran, harga) values (p_id, v_uk[i], p_harga[i])
    on conflict (produk_id, ukuran) do update set harga = excluded.harga;
  end loop;
end;
$$;
revoke all on function public.simpan_produk(text,text,text,text,text,text,boolean,int[],boolean) from public;
grant execute on function public.simpan_produk(text,text,text,text,text,text,boolean,int[],boolean) to authenticated;

-- =====================================================================
-- SEED (dari data aplikasi saat ini)
-- =====================================================================
insert into public.produk (id, nama, deskripsi, kategori, gradien, habis, urutan) values
 ('yogurt',  'Yogurt Granola Bowl', 'Yogurt dengan granola renyah, pisang, dan buah beri segar.', 'Yogurt Bowl', 'g2', false, 0),
 ('spesial', 'Salad Buah Spesial',  'Potongan buah segar pilihan dengan yogurt dan madu.',        'Salad Buah',  'g5', false, 1),
 ('tropis',  'Salad Tropis Segar',  'Mangga, nanas, dan kiwi dengan saus lemon madu.',            'Salad Buah',  'g4', false, 2),
 ('hijau',   'Salad Hijau Fresh',   'Kiwi, melon, dan anggur hijau dengan saus yogurt.',          'Salad Buah',  'g3', false, 3),
 ('citrus',  'Salad Citrus Boost',  'Jeruk, grapefruit, dan lemon yang menyegarkan.',             'Salad Buah',  'g4', false, 4),
 ('semangka','Salad Semangka Mint', 'Semangka, melon, dan mint dengan perasan jeruk nipis.',      'Salad Buah',  'g5', true,  5)
on conflict (id) do nothing;

insert into public.harga_produk (produk_id, ukuran, harga) values
 ('yogurt','mantap',18000),('yogurt','spesial',23000),('yogurt','istimewa',32000),
 ('spesial','mantap',15000),('spesial','spesial',20000),('spesial','istimewa',28000),
 ('tropis','mantap',17000),('tropis','spesial',22000),('tropis','istimewa',30000),
 ('hijau','mantap',16000),('hijau','spesial',21000),('hijau','istimewa',29000),
 ('citrus','mantap',14000),('citrus','spesial',19000),('citrus','istimewa',27000),
 ('semangka','mantap',13000),('semangka','spesial',18000),('semangka','istimewa',26000)
on conflict (produk_id, ukuran) do nothing;

insert into public.aturan_ukuran (ukuran, nama, ml, maks_buah, harga_custom) values
 ('mantap','Mantap',250,3,15000),('spesial','Spesial',350,4,20000),('istimewa','Istimewa',500,5,28000)
on conflict (ukuran) do nothing;

-- keadaan awal bawaan aplikasi (bahan.js): Mangga habis, lainnya tersedia
insert into public.bahan_buah (id, nama, emoji, habis, urutan) values
 ('apel','Apel','🍎',false,0),('stroberi','Stroberi','🍓',false,1),('kiwi','Kiwi','🥝',false,2),
 ('mangga','Mangga','🥭',true,3),('pepaya','Pepaya','🍑',false,4),('anggur','Anggur','🍇',false,5),
 ('melon','Melon','🍈',false,6),('pir','Pir','🍐',false,7)
on conflict (id) do nothing;

-- contoh pengeluaran (sama dengan data contoh aplikasi); hapus bila tidak diperlukan
insert into public.pengeluaran (tgl, kat, ket, nominal, created_at)
select * from (values
 ('2026-11-06'::date,'bahan_baku','Stroberi dan blueberry 3 kg',185000, now() - interval '1 second'),
 ('2026-11-06'::date,'bahan_baku','Kiwi 2 kg',70000,                    now() - interval '2 second'),
 ('2026-11-05'::date,'kemasan','Cup 350 ml dan tutup (100 pcs)',120000, now() - interval '3 second'),
 ('2026-11-05'::date,'operasional','Gas dan listrik dapur',60000,       now() - interval '4 second'),
 ('2026-11-04'::date,'bahan_baku','Yogurt plain 5 liter',95000,         now() - interval '5 second'),
 ('2026-11-03'::date,'transport','Transportasi belanja pasar',25000,    now() - interval '6 second'),
 ('2026-11-02'::date,'bahan_baku','Mangga, nanas, dan melon',210000,    now() - interval '7 second')
) as v(tgl, kat, ket, nominal, created_at)
where not exists (select 1 from public.pengeluaran);

-- =====================================================================
-- LANGKAH MANUAL SETELAH membuat user staf di Authentication > Users:
-- (ganti email sesuai user yang dibuat), jalankan sebagai query terpisah:
--
--   insert into public.staf (user_id)
--   select id from auth.users where email = 'staf.saladina@example.com'
--   on conflict do nothing;
-- =====================================================================
