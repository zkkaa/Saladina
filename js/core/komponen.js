/* ===== komponen ===== */
const footer =
  () => `<footer class="foot"><div class="wrap"><div class="fcol"><div class="fb"><div class="logo"><i>${ic("leaf", 22)}</i>Saladina</div><p>Salad buah segar yang dibuat setiap hari dari buah pilihan. Sehat, manis alami, dan siap diantar.</p><div class="soc"><a aria-label="Instagram">${ic("ig", 20)}</a><a aria-label="WhatsApp">${ic("chat", 20)}</a><a aria-label="Telepon">${ic("phone", 20)}</a></div></div>
<div class="fc"><h4>Menu</h4><a data-go="beranda">Beranda</a><a data-go="menu">Daftar Menu</a><a data-go="tentang/pendekatan">Cara Pemesanan</a><a data-go="tentang">Tentang Kami</a></div>
<div class="fc"><h4>Informasi</h4><a data-go="tentang/pendekatan">Bahan &amp; Kualitas</a><a data-go="tentang/kenapa">Pertanyaan Umum</a><a data-go="tentang/kontak">Kebijakan Pesanan</a><a data-go="staf">Masuk Staf</a></div>
<div class="fc"><h4>Kontak</h4><div>${ic("phone", 18)}${TOKO.tampil}</div><div>${ic("pin", 18)}${TOKO.alamat}</div><div>${ic("clock", 18)}Setiap hari, 09.00 – 20.00 WIB</div></div></div>
<hr><div class="cp"><span>© 2026 Saladina. Semua hak dilindungi.</span><span>Rancangan UAS Interaksi Manusia dan Komputer</span></div></div></footer>`;
const kartuD1 = (m) =>
  `<article class="kc ${m.habis ? "hb" : ""}" data-go="menu/${m.id}">${ph(m.id, m.g)}<h3>${m.n}</h3><p class="pr">${rp(m.h)}</p>${m.habis ? '<span class="btn">Habis</span>' : `<a class="btn pri" data-add="${m.id}">Pesan</a>`}</article>`;
const kartuD2 = (m, i) =>
  `<article class="mk ${m.habis ? "hb" : ""}" data-go="menu/${m.id}">${ph(m.id, m.g)}<span class="tag ${m.habis ? "hb" : ""}">${m.habis ? "Stok habis" : "Menu Pilihan"}</span><div class="isi"><h3>${m.n}</h3><p>${m.d}</p><div class="row"><b>${rp(m.h)}</b>${m.habis ? '<span class="btn ghost">Habis</span>' : `<a class="btn pri" data-add="${m.id}">Pesan</a>`}</div></div></article>`;
const fk = (id) => {
  const m = by(id);
  return `<article class="fk" data-go="menu/${id}"><div class="corner" data-fav="${id}">${ic("heart", 24, 2, S.fav[id] ? "#fff" : "none")}</div>${ph(id, m.g)}<h3>${m.n}</h3><p>${m.d}</p><div class="row"><b>${rp(m.h)}</b><a class="btn pri" data-add="${id}">Pesan</a></div></article>`;
};
