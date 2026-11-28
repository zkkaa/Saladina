/* ===== PANEL STAF langkah 7: Profil (desain bebas, bukan dari Figma S8). Akun statis dari konstanta SF (login demo); ringkasan dihitung dari pesanan dan pengeluaran bulan ini. ===== */
const sfProfil = () => {
  const W = sfWho();
  const now = Date.now(),
    mon = wib(now).slice(0, 7),
    O = allO(),
    E = getE().filter((e) => e && typeof e.tgl === "string" && e.nominal > 0);
  const w = O.filter((o) => o.status === "menunggu").length,
    dn = O.filter(
      (o) => o.status === "selesai" && wib(o.waktu).slice(0, 7) === mon,
    );
  const inc = dn.reduce((a, o) => a + o.total, 0),
    pen = E.filter((e) => e.tgl.slice(0, 7) === mon).reduce(
      (a, e) => a + e.nominal,
      0,
    );
  const hr = new Date(now + 7 * 36e5).getUTCHours(),
    sal =
      hr < 11
        ? "Selamat pagi"
        : hr < 15
          ? "Selamat siang"
          : hr < 18
            ? "Selamat sore"
            : "Selamat malam",
    bln = XBL[+mon.slice(5) - 1] + " " + mon.slice(0, 4);
  const st = (lb, ico, cl, v, sub) =>
    `<div class="pfst"><i class="xi ${cl}">${ic(ico, 20)}</i><div><span>${lb}</span><b>${v}</b><small>${sub}</small></div></div>`;
  const row = (ico, lb, v) =>
    `<div class="pfr"><i>${ic(ico, 18)}</i><span>${lb}</span><b>${v}</b></div>`;
  const tile = (go, ico, t, d) =>
    `<a class="pft" data-go="${go}"><i>${ic(ico, 22)}</i><div><b>${t}</b><small>${d}</small></div>${ic("cr", 18)}</a>`;
  return (
    spHd(
      "Profil",
      "Informasi akun, ringkasan bulan ini, dan pintasan kerja.",
      "",
    ) +
    `<section class="pfh"><div class="av3">${W.ini}</div><div class="pfi0"><small>${sal}</small><h2>${esc(W.nama)}</h2><div class="pfb"><span class="pfr0">${W.peran}</span><span class="pfon">Akun aktif</span></div></div></section>
 <div class="pfss">${st("Pesanan Menunggu", "clip", "c3", w, w ? "Perlu segera dikonfirmasi" : "Tidak ada antrean")}${st("Pesanan Selesai", "check", "c2", dn.length, bln)}${st("Pendapatan", "trend", "c4", rp(inc), bln)}${st("Pengeluaran", "wallet", "c1", rp(pen), bln)}</div>
 <div class="pfg2"><section class="pfk"><h2>Informasi Akun</h2>${row("user", "Nama lengkap", esc(W.nama))}${row("shield", "Peran", W.peran)}${row("lock", "Nama pengguna", esc(W.u))}${row("check", "Status akun", "Aktif")}</section>
 <section class="pfk"><h2>Informasi Toko</h2>${row("leaf", "Nama toko", "Saladina")}${row("pin", "Alamat", TOKO.alamat)}${row("clock", "Jam operasional", "Setiap hari, 09.00 – 20.00 WIB")}${row("phone", "WhatsApp", TOKO.tampil)}</section></div>
 <h2 class="pfsec">Pintasan</h2><div class="pft4">${tile("staf/pesanan", "clip", "Pesanan", w ? `${w} pesanan menunggu` : "Pantau pesanan masuk")}${tile("staf/produk", "box", "Kelola Produk", `${MENU.length} menu di katalog`)}${tile("staf/pengeluaran", "wallet", "Pengeluaran", "Catat dana keluar")}${tile("staf/laporan", "chart", "Laporan", "Rekap dan ekspor")}</div>
 <section class="pfx"><div><h2>Sesi Login</h2><p>Kamu masuk sebagai <b>${esc(W.nama)}</b> (${esc(W.u)}) di perangkat ini. ${DB.use("auth") ? "Sesi berakhir otomatis setelah 6 jam tanpa aktivitas." : "Sesi berakhir otomatis saat tab atau browser ditutup."}</p></div><a class="btn out l pfo" data-sa="out">${ic("out", 18)}Keluar</a></section>`
  );
};
const _scr7 = SCREEN.staf;
SCREEN.staf = (a) =>
  a === "profil" ? sfShell("profil", sfProfil()) : _scr7(a);
render();
