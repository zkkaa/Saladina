/* ===== D3 Detail Produk ===== */
const D3 = (id) => {
  const m = by(id);
  if (!m) return stub("menu");
  if (S.dt.id !== id) S.dt = { id, size: "spesial", qty: 1, note: "" };
  const d = S.dt,
    hb = !!m.habis,
    p = hrg(id, d.size);
  const desc =
    id === "spesial"
      ? "Potongan stroberi, blueberry, raspberry, dan kiwi segar dengan siraman yogurt dan madu, ditutup daun mint. Dibuat saat dipesan supaya rasanya selalu segar."
      : m.d;
  return `<div class="pg"><div class="wrap">${bc(["Beranda|beranda", "Daftar Menu|menu", m.n])}
<div class="dt"><div class="vis"><div class="lat"></div>${ph(id, m.g, "").replace('class="ph ', 'class="ph big ')}${ph(id, "g5").replace('class="ph ', 'class="ph sm ')}<div class="lc">${ic("leaf", 20)}Tanpa pengawet</div></div>
<div class="info"><span class="badge ${hb ? "hb" : ""}">${hb ? "Stok habis" : TOP.includes(id) ? "Menu Terlaris" : "Menu Pilihan"}</span><h1>${m.n}</h1><div class="hg" id="hg">${rp(p)}</div><p class="ds">${desc}</p>
<h4>Pilih Ukuran</h4><div class="szg">${UK.map((u) => `<button class="sz ${u.c === d.size ? "on" : ""}" data-sz="${u.c}"><div class="t"><b>${u.n}</b><i class="rd"></i></div><span>${u.ml} ml</span><strong>${rp(hrg(id, u.c))}</strong></button>`).join("")}</div>
<div class="qrow"><b>Jumlah</b>${stp("dt", d.qty)}</div>${nota("nt-dt", d.note, "Contoh: tanpa madu, yogurt dipisah")}
<div class="totb"><span>Total sementara</span><b>${rp(p * d.qty)}</b></div>
<div class="acts"><a class="btn out l ${hb ? "off" : ""}" ${hb ? "" : 'id="addd"'}>Tambah ke Keranjang</a><a class="btn pri l ${hb ? "off" : ""}" ${hb ? "" : 'id="buy"'}>Pesan Langsung</a></div></div></div>${rek(id)}</div></div>${footer()}`;
};
