-- Saladina TAHAP C3: jalankan berkas ini SAJA di SQL Editor bila schema.sql (C1/C2) sudah pernah dijalankan.
-- (schema.sql versi terbaru sudah memuat isi berkas ini untuk pemasangan baru.) Aman dijalankan ulang.
-- Perubahan: buat_pesanan() kini juga mengembalikan 'items' (rincian item dengan harga dari SERVER) agar halaman
-- Konfirmasi pelanggan menampilkan harga server. Tanda tangan fungsi tidak berubah; data tidak tersentuh.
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
  v_buah text[]; v_maks int; v_ml int; v_unama text; v_items jsonb;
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

  -- rincian item sebagaimana TERSIMPAN di server (nama, label ukuran, harga satuan dari server)
  select coalesce(jsonb_agg(jsonb_build_object('nama', i.nama, 'uk', i.uk, 'ukode', i.ukode, 'qty', i.qty,
                                               'harga', i.harga, 'note', i.note, 'buah', to_jsonb(i.buah)) order by i.id), '[]'::jsonb)
    into v_items from pesanan_item i where i.kode = v_kode;

  return jsonb_build_object('kode', v_kode, 'total', v_total, 'porsi', v_porsi,
                            'waktu', (extract(epoch from v_waktu) * 1000)::bigint, 'items', v_items);
end;
$$;
revoke all on function public.buat_pesanan(text,text,text,text,jsonb,text) from public;
grant execute on function public.buat_pesanan(text,text,text,text,jsonb,text) to anon, authenticated;
