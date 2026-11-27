-- Saladina TAHAP C2: tambahan skema. Jalankan berkas ini SAJA di SQL Editor bila schema.sql (C1) sudah pernah dijalankan.
-- (schema.sql versi terbaru sudah memuat isi berkas ini untuk pemasangan baru.) Aman dijalankan ulang.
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
