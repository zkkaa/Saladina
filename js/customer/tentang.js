/* ===== D6 Tentang Kami ===== */
const D6 = () => {
  const ft = [
    [
      "leaf",
      "Buah Segar Setiap Hari",
      "Buah dibeli dan dipotong setiap pagi, tanpa pengawet dan tanpa pemanis buatan.",
    ],
    [
      "chat",
      "Pemesanan Praktis",
      "Pilih menu di website, isi data, lalu lanjut ke WhatsApp untuk konfirmasi.",
    ],
    [
      "shield",
      "Higienis dan Rapi",
      "Diolah di dapur yang bersih dan dikemas dalam cup tertutup yang aman.",
    ],
    [
      "wallet",
      "Harga Bersahabat",
      "Porsi pas dengan harga yang ramah untuk mahasiswa, pekerja, dan keluarga.",
    ],
  ];
  const kt = [
    ["pin", "Alamat", TOKO.alamat],
    ["clock", "Jam Operasional", "Setiap hari, 09.00 – 20.00 WIB"],
    ["phone", "WhatsApp &amp; Instagram", TOKO.tampil + " · @saladina"],
  ];
  return `<div class="wrap"><section class="thero">${ph("tentang")}<h1>Salad Buah Segar yang Dibuat dengan Sepenuh Hati</h1><p>Saladina menyajikan salad buah pilihan setiap hari, dari dapur rumahan kami langsung ke mejamu.</p></section></div>
<section class="band"><div class="wrap"><div class="tg2"><div class="chef">${ph("chef")}<s style="left:-6px;bottom:42%;transform:rotate(-17deg)">😋</s><s style="right:-4px;bottom:62%;transform:rotate(81deg);font-size:40px">🍕</s><span class="lbl2">Koki Terbaik Kami 😁</span></div>
<div><h2>Apa yang Kami Yakini</h2><p class="q">“Kami percaya makanan sehat tidak harus mahal dan rumit. Sejak awal berdiri, Saladina tumbuh dari dapur rumahan yang menyajikan salad buah segar setiap hari, dengan satu tujuan: membuat siapa pun lebih mudah makan sehat. Setiap cup kami siapkan dengan teliti, seperti untuk keluarga sendiri.”</p><div class="ttd"><div><b>Ina Santina</b><span>Pemilik Saladina</span></div><div class="sep"></div><div class="logo"><i>${ic("leaf", 22)}</i>Saladina</div></div></div></div></div></section>
<section id="pendekatan" style="padding:100px 0"><div class="wrap"><h2 class="sh2" style="margin-top:0">Cara Kami Menyajikan Salad Terbaik</h2><div class="pk">
<article class="pc">${ph("buahq", "g3")}<div><h3>Buah yang Berkualitas</h3><p>Dari mangga, kiwi, stroberi, hingga semangka, semuanya dipilih langsung dan dipotong pada hari yang sama agar manis alaminya terjaga.</p><a class="btn pri" data-go="menu">Lihat Menu</a></div></article>
<article class="pc">${ph("sajian", "g4")}<div><h3>Dibuat Segar, Disajikan Rapi</h3><p>Pesananmu disiapkan setelah dikonfirmasi, dikemas dalam cup tertutup yang bersih, lalu siap dinikmati atau diantar.</p><a class="btn pri" data-go="menu">Lihat Menu</a></div></article></div></div></section>
<section id="kenapa"><div class="wrap"><div class="kn"><div><h2>Kenapa Memilih Saladina: Segar, Mudah, dan Terpercaya</h2><p class="p0">Kami menggabungkan bahan pilihan, proses yang bersih, dan pemesanan online yang praktis supaya kamu bisa menikmati salad buah tanpa repot.</p><div class="ft">${ft.map((f) => `<div><div class="ic">${ic(f[0], 26)}</div><h4>${f[1]}</h4><p>${f[2]}</p></div>`).join("")}</div></div>${ph("fitur", "g3")}</div></div></section>
<section class="lok" id="kontak"><div class="wrap"><div class="hd"><h2>Kunjungi dan Hubungi Kami</h2><p>Punya pertanyaan atau ingin pesan dalam jumlah besar? Hubungi kami lewat WhatsApp atau datang langsung ke lokasi.</p></div>
<div class="lg"><div class="map"><svg viewBox="0 0 700 400"><rect width="700" height="400" fill="#e9f3ea"/><g fill="#fff"><rect y="90" width="700" height="30"/><rect y="300" width="700" height="30"/><rect x="210" width="40" height="400"/><rect x="470" width="50" height="400"/></g><rect x="290" y="150" width="150" height="120" rx="14" fill="#c9e8cc"/><rect x="40" y="170" width="120" height="90" rx="14" fill="#c9e8cc"/><g transform="translate(307 130)"><circle cx="42" cy="32" r="32" fill="#39db4a"/><g transform="translate(27 17) scale(1.25)" fill="none" stroke="#0b2f16" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P.pin}</g><rect y="72" width="85" height="32" rx="16" fill="#fff"/><text x="42" y="93" text-anchor="middle" font-family="Nunito" font-weight="700" font-size="14" fill="#0b2f16">Saladina</text></g></svg></div>
<div>${kt.map((k) => `<div class="kc2"><div class="ic">${ic(k[0], 24)}</div><div><b>${k[1]}</b><span>${k[2]}</span></div></div>`).join("")}</div></div></div></section>${footer()}`;
};
