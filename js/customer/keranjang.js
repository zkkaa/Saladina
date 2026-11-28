/* ===== D7 Keranjang ===== */
const D7 = () => {
  const c = S.cart;
  if (!c.length)
    return `<div class="pg"><div class="wrap">${bc(["Beranda|beranda", "Keranjang"])}<div class="emp"><div class="ei">${ic("bag", 44)}</div><h2>Keranjangmu masih kosong</h2><p>Yuk, pilih salad favoritmu dulu lalu tambahkan ke keranjang.</p><a class="btn pri l" data-go="menu">Lihat Menu</a></div>${rek()}</div></div>${footer()}`;
  const it = c
    .map((x, i) => {
      const cu = x.k === "c",
        m = cu ? null : by(x.id),
        th = cu
          ? pvw(x.fr, 112)
          : ph(x.id, m.g, "width:104px;height:104px;border-radius:50%");
      const note =
        S.edn === i
          ? `<div class="ne"><div class="nf"><input id="en" class="in" maxlength="120" value="${esc(x.note || "")}" placeholder="Contoh: tanpa madu"><a class="hc" data-clr="1" aria-label="Hapus catatan">${ic("trash", 18)}</a></div><a class="btn pri" data-sv="${i}">Simpan</a><a class="btn out" data-bt="1">Batal</a></div>`
          : `<a class="cnote" data-pen="${i}">${ic("pencil", 16)}<span>${x.note ? "Catatan: " + esc(x.note) : "Tambah catatan"}</span></a>`;
      return `<article class="it"><div class="th">${th}</div><div class="md"><div class="nm"><h3>${nm(x)}</h3>${cu ? '<span class="bdg">Custom</span>' : ""}</div><p class="sb">Ukuran ${uk(x.size).n} · ${uk(x.size).ml} ml${cu ? ` · ${x.fr.length} dari ${uk(x.size).mx} buah` : ""}</p>${cu ? `<div class="chs">${x.fr.map((n) => `<span class="chp"><i>${FE[n]}</i>${n}</span>`).join("")}</div>` : ""}${note}</div>
<div class="rt"><b>${rp(ln(x) * x.qty)}</b><small>${x.qty > 1 ? "@ " + rp(ln(x)) : ""}</small><div class="ctl">${stp(i, x.qty)}<a class="trs" data-del="${i}" aria-label="Hapus item">${ic("trash", 20)}</a></div></div></article>`;
    })
    .join("");
  const dlg =
    S.del > -1 && c[S.del]
      ? `<div class="ovl"><div class="dlg"><h3>Hapus item ini?</h3><p>${esc(nm(c[S.del]))} akan dihapus dari keranjangmu.</p><div class="dr"><a class="btn out l" data-dn="1">Batal</a><a class="btn dark l" data-dy="1">Ya, Hapus</a></div></div></div>`
      : "";
  return `<div class="pg"><div class="wrap">${bc(["Beranda|beranda", "Keranjang"])}<div class="pt"><h1>Keranjang</h1><p>Periksa kembali sebelum lanjut.</p></div>${prog(1)}
<div class="cl"><div class="its">${it}<a class="addm" data-go="menu">${ic("plus", 20)}Tambah menu lain</a></div>
<aside class="rng"><h2>Ringkasan Pesanan</h2>${c.map((x) => `<div class="rw"><span>${nm(x)} × ${x.qty}</span><b>${rp(ln(x) * x.qty)}</b></div>`).join("")}<div class="hr1"></div><div class="rw"><span>Subtotal (${por()} porsi)</span><b>${rp(tot())}</b></div><div class="rw big"><span style="font:700 18px var(--sans);color:var(--n900)">Total</span><b>${rp(tot())}</b></div>
<div class="info2">${ic("truck", 18)}<span>Biaya dan metode pengantaran dikonfirmasi penjual lewat WhatsApp.</span></div><a class="btn pri l" data-go="pemesan">Lanjut ke Data Pemesan</a></aside></div>${rek()}</div></div>${dlg}${footer()}`;
};
