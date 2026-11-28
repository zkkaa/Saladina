/* ===== D4 Data Pemesan ===== */
Object.assign(S, { sending: false, sendErr: "" });
const okWa = (v) => /^\d{9,15}$/.test(v.replace(/[\s\-+()]/g, ""));
const cek = () => {
  const f = S.f;
  return {
    nama: !f.nama.trim(),
    wa: !okWa(f.wa),
    email: !!f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim()),
    alamat: !f.alamat.trim(),
    ok: !f.ok,
  };
};
const fld = (k, lab, inp, help, msg) =>
  `<div class="fld${S.err && cek()[k] ? " bad" : ""}" data-f="${k}"><label for="f-${k}">${lab}</label>${inp}<p class="hp">${help}</p><p class="em">${msg}</p></div>`;
const mi = (x) =>
  `<div class="mi"><div class="th">${x.k === "c" ? pvw(x.fr, 64) : ph(x.id, by(x.id).g, "width:64px;height:64px")}</div><div><b>${nm(x)}</b><small>${ukl(x)} × ${x.qty}${x.k === "c" ? " · " + x.fr.join(", ") : ""}</small></div><em>${rp(ln(x) * x.qty)}</em></div>`;
const D4 = () => {
  const f = S.f,
    bad = S.err && Object.values(cek()).some(Boolean);
  return `<div class="pg"><div class="wrap">${bc(["Beranda|beranda", "Keranjang|keranjang", "Data Pemesan"])}<div class="pt"><h1>Lengkapi Data Pemesan</h1><p>Data ini dipakai untuk menyusun pesananmu sebelum dikirim ke WhatsApp penjual.</p></div>${prog(2)}
<div class="fm"><div class="fcard"><h2>Identitas Pemesan</h2><div class="fg2">
${fld("nama", "Nama Lengkap", `<input class="in" id="f-nama" value="${esc(f.nama)}" placeholder="Syifa Nurul" autocomplete="name">`, "Sesuai identitas pemesan.", "Nama lengkap wajib diisi.")}
${fld("wa", "Nomor WhatsApp / Telepon", `<input class="in" id="f-wa" inputmode="tel" value="${esc(f.wa)}" placeholder="0812 3456 7890" autocomplete="tel">`, "Pastikan nomor aktif untuk konfirmasi.", "Nomor WhatsApp / telepon wajib diisi dengan benar.")}</div>
${fld("email", "Email", `<input class="in" id="f-email" type="email" value="${esc(f.email)}" placeholder="nama@email.com" autocomplete="email">`, "Kode transaksi dikirim ke email ini.", "Format email belum benar.")}
${fld("alamat", "Alamat Lengkap", `<textarea class="in" id="f-alamat" rows="4" placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan" autocomplete="street-address">${esc(f.alamat)}</textarea>`, "Dipakai penjual untuk menentukan pengantaran saat konfirmasi di WhatsApp.", "Alamat lengkap wajib diisi.")}
<div class="fld${S.err && cek().ok ? " bad" : ""}" data-f="ok"><label class="ckb"><input type="checkbox" id="f-ok" ${f.ok ? "checked" : ""}><span class="bx">${ic("check", 14, 3)}</span>Saya setuju pesanan ini diteruskan ke WhatsApp penjual untuk dikonfirmasi.</label><p class="em">Centang persetujuan untuk melanjutkan.</p></div>
<div class="bnr" id="bn" style="display:${bad ? "flex" : "none"}">${ic("x", 16, 3)}Mohon lengkapi seluruh data dengan benar.</div>
<div class="bnr" id="bn2" role="alert" style="display:${S.sendErr ? "flex" : "none"}">${ic("x", 16, 3)}<span>${esc(S.sendErr)}</span></div></div>
<aside class="rng"><h2>Ringkasan Pesanan</h2>${S.cart.map(mi).join("")}<div class="hr1"></div><div class="rw"><span>Subtotal (${por()} porsi)</span><b>${rp(tot())}</b></div><div class="rw big"><span style="font:700 18px var(--sans);color:var(--n900)">Total</span><b>${rp(tot())}</b></div>
<div class="acx"><a class="btn pri l${S.sending ? " off" : ""}" id="kirim">${S.sending ? "Mengirim…" : "Kirim Pesanan via WhatsApp"}</a><a class="btn out l" data-go="keranjang">Kembali ke Keranjang</a></div><div class="shield">${ic("shield", 18)}Datamu hanya dipakai untuk memproses pesanan ini.</div></aside></div></div></div>${footer()}`;
};
function paint() {
  if (!S.err) return;
  const e = cek();
  document
    .querySelectorAll(".fld[data-f]")
    .forEach((d) => d.classList.toggle("bad", !!e[d.dataset.f]));
  const b = document.getElementById("bn");
  if (b) b.style.display = Object.values(e).some(Boolean) ? "flex" : "none";
}
const sendMsg = (e) => {
  const m = String((e && e.message) || e);
  if (DB.isNet(e))
    return "Tidak dapat terhubung ke server. Keranjangmu tetap aman, coba kirim lagi.";
  if (/tidak tersedia|tidak valid|duplikat|jumlah/i.test(m))
    return "Ada menu atau buah di keranjang yang sudah tidak tersedia atau berubah. Periksa kembali keranjangmu, lalu kirim lagi.";
  return "Pesanan belum bisa dikirim. Coba lagi sebentar lagi.";
};
/* mode DB: server menghitung harga, total, dan kode. Keranjang baru dikosongkan SETELAH server menerima; gagal = keranjang utuh + pesan merah.
   PENTING: handler sukses dan gagal DIPISAH (then(ok,err)). Error di handler sukses tidak boleh dianggap "gagal kirim",
   karena pesanan sudah tersimpan di server; tombol tidak boleh macet, dan pelanggan tetap dibawa ke halaman Konfirmasi. */
function kirimDb() {
  const f = S.f,
    cart = S.cart.map((x) => ({ ...x })),
    items = cart.map((x) => ({
      pid: x.k === "c" ? "custom" : x.id,
      ukode: x.size,
      qty: x.qty,
      note: x.note || "",
      buah: x.fr || [],
    })),
    fb = cart.map((x) => ({
      nama: nm(x),
      uk: ukl(x),
      ukode: x.size,
      qty: x.qty,
      harga: ln(x),
      note: x.note || "",
      buah: x.fr || [],
    })),
    tot0 = tot(),
    form = {
      nama: f.nama.trim(),
      wa: f.wa.trim(),
      email: f.email.trim(),
      alamat: f.alamat.trim(),
    };
  S.sending = true;
  S.sendErr = "";
  render(true);
  DB.ordCreate({ ...form, items }, "website").then(
    (r) => {
      /* server SUDAH menerima pesanan. Apa pun yang terjadi di bawah, tombol harus lepas dan pelanggan harus sampai ke Konfirmasi. */
      S.sending = false;
      S.sendErr = "";
      let kode = r && r.kode;
      try {
        const o = DB.ordFromRpc(r, form, fb, "website");
        o.beda = r.total !== tot0;
        kode = o.kode;
        S.mem.push(o);
        try {
          saveMine(o);
        } catch (_) {}
      } catch (x) {
        console.error(
          "Pesanan tersimpan di server, tetapi gagal menyusun salinan lokal:",
          x,
        );
      }
      try {
        S.cart = [];
        save();
      } catch (_) {
        S.cart = [];
      }
      S.f = { nama: "", wa: "", email: "", alamat: "", ok: false };
      S.err = false;
      location.hash = "konfirmasi/" + kode;
    },
    (e) => {
      S.sending = false;
      S.sendErr = sendMsg(e);
      render(true);
      toast("Gagal Mengirim", "Pesanan belum terkirim");
      if (
        !DB.isNet(e) &&
        /tidak tersedia|tidak valid/i.test(String((e && e.message) || e))
      )
        sesuaikan(cart);
    },
  );
}
/* setelah server menolak karena menu/buah tak tersedia: segarkan katalog, buang item yang kini habis, lalu BERITAHU item mana yang berubah (jangan diam-diam) */
function sesuaikan(before) {
  const key = (x) =>
      [x.k, x.id, x.size, x.note || "", (x.fr || []).join()].join("|"),
    nama = (x) => (x.k === "c" ? "Custom Salad" : by(x.id) ? by(x.id).n : x.id);
  DB.catLoad()
    .catch(() => {})
    .then(() => {
      S.cart = S.cart.filter(
        (x) => x.k === "c" || (by(x.id) && !by(x.id).habis),
      );
      save();
      const left = new Set(S.cart.map(key)),
        lost = [...new Set(before.filter((x) => !left.has(key(x))).map(nama))];
      if (!lost.length) return render(true);
      if (!S.cart.length) {
        toast("Tidak Dapat Dipesan", lost.join(", "));
        return render(true);
      }
      S.sendErr =
        "Keranjang disesuaikan karena ada yang tidak tersedia: " +
        lost.join(", ") +
        ". Periksa keranjangmu, lalu kirim lagi.";
      render(true);
    });
}
function kirim() {
  const f = S.f;
  if (S.sending) return;
  S.err = true;
  if (Object.values(cek()).some(Boolean)) {
    render(true);
    const b = document.getElementById("bn");
    b && b.scrollIntoView({ block: "center", behavior: "smooth" });
    return;
  }
  if (DB.use("ord")) return kirimDb();
  const d = new Date(Date.now() + 7 * 36e5)
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, ""),
    n = allO().filter((o) => o.kode.startsWith("SLD-" + d)).length + 1,
    kode = `SLD-${d}-${String(n).padStart(3, "0")}`;
  const o = {
    kode,
    status: "menunggu",
    sumber: "website",
    nama: f.nama.trim(),
    wa: f.wa.trim(),
    email: f.email.trim(),
    alamat: f.alamat.trim(),
    total: tot(),
    porsi: por(),
    waktu: Date.now(),
    items: S.cart.map((x) => ({
      nama: nm(x),
      uk: ukl(x),
      ukode: x.size,
      qty: x.qty,
      harga: ln(x),
      note: x.note || "",
      buah: x.fr || [],
    })),
  };
  S.mem.push(o);
  try {
    localStorage.setItem(OK, JSON.stringify([...getO(), o]));
  } catch (e) {}
  S.cart = [];
  save();
  S.f = { nama: "", wa: "", email: "", alamat: "", ok: false };
  S.err = false;
  location.hash = "konfirmasi/" + kode;
}
/* ===== D5 Konfirmasi ===== */
const waLink = (o) => {
  const L = o.items.map(
    (i) =>
      `${i.qty} × ${i.nama} — ${i.uk}${i.buah.length ? " — " + i.buah.join(", ") : ""}${i.note ? " — Catatan: " + i.note : ""}`,
  );
  return (
    "https://wa.me/" +
    TOKO.wa +
    "?text=" +
    encodeURIComponent(
      `PESANAN BARU · SALADINA\nKode pesanan: ${o.kode}\n\nData Pemesan\nNama: ${o.nama}\nWhatsApp: ${o.wa}\nAlamat: ${o.alamat}\n\nRincian Pesanan\n${L.join("\n")}\n\nTotal (${o.porsi} porsi): ${rp(o.total)}`,
    )
  );
};
const D5 = (kode) => {
  const o = findO(kode);
  if (!o)
    return `<div class="stub"><h2>Pesanan tidak ditemukan</h2><p>Kode pesanan tidak cocok dengan data di perangkat ini.</p><a class="btn pri l" data-go="beranda">Kembali ke Beranda</a></div>${footer()}`;
  return `<div class="cfb"><div class="cf"><div class="ok">${ic("check", 46, 3)}</div><h1>Pesanan Berhasil Dibuat!</h1><p>Terima kasih, ${esc(o.nama.split(" ")[0])}. Pesananmu sudah tersimpan. Satu langkah lagi: kirim ke WhatsApp penjual untuk konfirmasi dan pengantaran.</p>
<div class="kd">${ic("receipt", 20)}Kode transaksi <b>${o.kode}</b></div>${o.beda ? `<div class="info2" style="text-align:left;margin:20px 0 0">${ic("shield", 18)}<span>Harga menu berubah sejak keranjangmu dibuat, jadi total mengikuti harga terbaru dari penjual.</span></div>` : ""}
<div class="rcp"><div class="rw"><span><b>Pemesan</b></span><span>${esc(o.nama)} · ${esc(o.wa)}</span></div>${o.items.map((i) => `<div class="rw"><span>${i.qty} × ${esc(i.nama)}${i.buah.length ? " (" + i.buah.join(", ") + ")" : ""}</span><b>${rp(i.harga * i.qty)}</b></div>`).join("")}<div class="rw tt"><span>Total (${o.porsi} porsi)</span><b>${rp(o.total)}</b></div></div>
<div class="wab">${ic("chat", 24)}<div><b>Yang akan dikirim ke WhatsApp</b><p>Seluruh isi pesananmu akan dikirim otomatis dalam satu pesan ke WhatsApp Saladina: data pemesan, daftar menu, ukuran, jumlah, catatan, dan total harga.</p></div></div>
<div class="acts"><a class="btn out l" data-go="beranda">Kembali ke Beranda</a><a class="btn pri l" href="${waLink(o)}" target="_blank" rel="noopener">Buka WhatsApp</a></div></div></div>${footer()}`;
};
