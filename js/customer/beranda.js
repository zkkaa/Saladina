/* ===== D1 Beranda ===== */
const D1 = () => {
  const urut = ["hijau", "spesial", "tropis", "citrus", "yogurt", "semangka"]
      .map(by)
      .filter(Boolean),
    ekstra = MENU.filter((m) => !urut.includes(m));
  const cust = `<article class="kc"><div class="ph g3 ct" style="${PHOTO.custom ? `background-image:url('${PHOTO.custom}')` : ""}"></div><h3>Custom Salad</h3><p class="pr">Sesuai ukuran</p><a class="btn pri" data-go="custom">Racik</a></article>`;
  return `<section class="hero">${ph("hero")}<div class="hin"><h1>Segar di setiap suapan,<br>manis di setiap hari.</h1><a class="btn pri l" data-go="menu" style="border-radius:43px;padding:15px 25px;font:700 22px var(--sans);box-shadow:none">Lihat Menu</a></div>
<svg class="wave" viewBox="0 0 1512 120" preserveAspectRatio="none"><path d="M0 40C260 110 520 120 800 70S1330 0 1512 60V120H0Z" fill="#fcfcfc"/></svg>
<svg class="orange" viewBox="0 0 110 110"><circle cx="62" cy="52" r="44" fill="#ff9f2e"/><circle cx="62" cy="52" r="36" fill="none" stroke="#fff" stroke-width="3"/><path d="M62 16v72M26 52h72M36 26l52 52M88 26 36 78" stroke="#fff" stroke-width="2.5"/><path d="M6 92C6 62 24 50 42 56 40 78 26 94 6 92Z" fill="#39db4a"/></svg></section>
<section class="sec-menu"><div class="wrap"><div class="sec-head"><h2>Menu Saladina Kami</h2><p>Pilihan salad buah segar yang bisa kamu pesan hari ini, dari yang manis berry sampai yang segar citrus.</p></div></div>
<div class="car"><button class="arr l" data-sc="-1" aria-label="Sebelumnya">${ic("cl", 24)}</button><div class="track" id="trk">${[...urut.map(kartuD1), cust, ...ekstra.map(kartuD1)].join("")}</div><button class="arr r" data-sc="1" aria-label="Berikutnya">${ic("cr", 24)}</button></div>
<div class="dots" id="dots">${[0, 1, 2, 3, 4].map((i) => `<i class="${i === 2 ? "on" : ""}"></i>`).join("")}</div></section>
<section class="rahasia"><div class="wrap"><div class="grid"><div class="foto"><div class="ph gelap" style="${PHOTO.gelap ? `background-image:url('${PHOTO.gelap}')` : ""}"></div>${ph("bulat", "g2 bulat", "left:40px;top:0")}</div>
<div class="tx"><h2>Rahasia salad yang enak: pilih buah yang kamu suka, biarkan kesegarannya yang bekerja.</h2><p>Setiap cup Saladina dibuat dari buah segar yang dipotong pagi itu juga, dipadukan dengan saus buatan sendiri yang tidak berlebihan manis. Kamu bebas memilih ukuran, jumlah, dan catatan khusus sebelum pesanan dikirim ke WhatsApp.</p><a class="btn pri l" data-go="tentang">Pelajari Lebih Lanjut</a></div></div></div></section>
<section class="fav"><div class="wrap"><div class="top"><div><span class="eyebrow">Menu Spesial</span><h2>Menu Favorit di Bulan ini</h2></div><a class="btn pri l" data-go="menu">Lihat Semua Menu</a></div><div class="fgrid">${["citrus", "yogurt", "hijau"].filter(by).map(fk).join("")}</div></div></section>
<section class="testi"><div class="wrap"><div class="grid"><div class="arch">${ph("pelanggan", "")}<s style="left:-4px;bottom:150px;transform:rotate(-17deg)">😋</s><s style="right:6%;bottom:80px;transform:rotate(81deg);font-size:40px">🍕</s></div>
<div><span class="eyebrow">Testimoni</span><h2>Kata Pelanggan Tentang Kami</h2><p class="q">“Buahnya selalu segar dan sausnya pas, tidak bikin enek. Pesannya juga gampang sekali. tinggal pilih menu, isi data, lalu lanjut chat penjual. Sudah beberapa kali pesan untuk acara kampus dan semuanya datang sesuai harapan dan tepat waktu.”</p>
<div class="who"><div class="av"><i>${ic("user", 36, 1.8)}</i><i style="background:linear-gradient(135deg,#f7a8b8,#ffd27a)">${ic("user", 36, 1.8)}</i><i style="background:linear-gradient(135deg,#a9d99b,#7a9af0)">${ic("user", 36, 1.8)}</i></div><div><b>Tanggapan Pelanggan</b><span>${ic("star", 24)}4.9 <em>(500+ Ulasan)</em></span></div></div></div></div></div></section>${footer()}`;
};
