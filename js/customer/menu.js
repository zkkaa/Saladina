/* ===== D2 Daftar Menu ===== */
const daftar = () => {
  const q = S.q.trim().toLowerCase();
  let l = MENU.filter(
    (m) =>
      (S.cat === "Semua Menu" || m.k === S.cat) &&
      (!q || (m.n + " " + m.d).toLowerCase().includes(q)),
  );
  const tot = l.length;
  if (!S.more && !q && S.cat === "Semua Menu") l = l.slice(0, 6);
  return {
    html: l.length
      ? `<div class="mgrid">${l.map(kartuD2).join("")}</div>` +
        (tot > l.length
          ? `<div class="more"><a class="btn out l" id="more">Muat Lebih Banyak</a></div>`
          : "")
      : `<div class="kosong"><h3>Menu tidak ditemukan</h3><p>Coba kata kunci atau kategori lain.</p><a class="btn out l" id="reset">Atur Ulang Filter</a></div>`,
  };
};
const D2 =
  () => `<section class="dh"><div class="wrap"><div class="bc"><a data-go="beranda">Beranda</a>${ic("cr", 14)}<b>Daftar Menu</b></div><h1>Daftar Menu Saladina</h1><p>Pilih salad favoritmu. Semua menu dibuat segar saat dipesan dan bisa kamu atur ukuran serta jumlahnya.</p></div>${ph("piring", "g4").replace('class="ph', 'class="ph piring')}</section>
<section class="wrap"><div class="frow"><div class="chips">${["Semua Menu", "Salad Buah", "Yogurt Bowl", "Paket Hemat"].map((c) => `<a class="chip ${c === S.cat ? "on" : ""}" data-cat="${c}">${c}</a>`).join("")}</div><label class="cari">${ic("search", 20)}<input id="q" type="search" placeholder="Cari menu salad…" value="${S.q.replace(/"/g, "&quot;")}" autocomplete="off"></label></div>
<div class="ban"><div><span class="tg">CUSTOM SALAD</span><h2>Buat salad sesukamu</h2><p>Pilih ukuran, lalu pilih buah yang kamu mau. Mantap maksimal 3 buah, Spesial 4 buah, Istimewa 5 buah. Harga mengikuti ukuran.</p><a class="btn dark l" data-go="custom">Buat Custom Salad</a></div>${ph("custom", "g3 ct")}</div>
<p class="lbl">Menu Utama</p><div id="grid">${daftar().html}</div></section>
<section class="bantu"><div class="wrap"><div class="bn"><div><h2>Bingung pilih menu?</h2><p>Tanyakan rekomendasi langsung lewat WhatsApp, kami siap membantu.</p></div><a class="btn dark l" href="https://wa.me/${TOKO.wa}" target="_blank" rel="noopener">Chat Penjual</a></div></div></section>${footer()}`;
