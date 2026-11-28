/* ===== D8 Custom Salad ===== */
const D8 = () => {
  const c = S.cu,
    u = uk(c.size),
    mx = u ? u.mx : 3,
    n = c.fr.length;
  const stat = c.warn
    ? `<div class="stat warn"><b>!</b>${c.warn}</div>`
    : `<div class="stat">${ic("check", 18, 3)}<span>${u ? `${n} dari ${u.mx} buah dipilih` : "Pilih ukuran terlebih dahulu"}</span><div class="bar"><i style="width:${u ? (n / mx) * 100 : 0}%"></i></div><div class="dtt">${Array.from({ length: mx }, (_, i) => `<s class="${i < n ? "f" : ""}"></s>`).join("")}</div></div>`;
  return `<section class="dh"><div class="wrap">${bc(["Beranda|beranda", "Daftar Menu|menu", "Custom Salad"])}<h1>Buat Salad Sesukamu</h1><p>Pilih ukuran, tentukan buah favoritmu, lalu tambahkan ke keranjang. Harga mengikuti ukuran, bukan jumlah buah</p></div></section>
<div class="wrap" style="padding-bottom:96px"><div class="cu"><div>
<div class="stp"><div class="shd"><i>1</i><div><h2>Pilih Ukuran</h2><p>Ukuran menentukan harga dan jumlah buah maksimal.</p></div></div><div class="szg">${UK.map((x) => `<button class="sz ${x.c === c.size ? "on" : ""}" data-usz="${x.c}"><div class="t"><b>${x.n}</b><i class="rd"></i></div><span>${x.ml} ml · Maks. ${x.mx} buah</span><strong>${rp(x.cp)}</strong></button>`).join("")}</div></div>
<div class="stp"><div class="shd"><i>2</i><div><h2>Pilih Buah</h2><p>Setiap buah hanya bisa dipilih satu kali.</p></div></div>${stat}
<div class="frg">${BUAH.map((b) => `<button class="fr ${c.fr.includes(b.n) ? "sel" : ""} ${b.habis ? "hb" : ""}" data-fr="${b.id}"><span class="ck">${ic("check", 16, 3)}</span><span class="e">${b.foto ? `<img src="${b.foto}" alt="">` : b.e}</span><b>${b.n}</b>${b.habis ? "<em>Stok habis</em>" : ""}</button>`).join("")}</div></div>
<div class="stp" style="margin-bottom:0"><div class="shd"><i>3</i><div><h2>Jumlah dan Catatan</h2><p>Tentukan berapa cup yang ingin dipesan.</p></div></div><div class="qrow" style="margin-top:0"><b>Jumlah</b>${stp("cu", c.qty)}</div>${nota("nt-cu", c.note, "Contoh: tanpa madu, yogurt dipisah")}</div></div>
<aside class="sum"><h2>Custom Salad Kamu</h2><div class="pv">${pvw(c.fr, 230)}</div>
<div class="rw"><span>Ukuran</span><b>${u ? `${u.n} (${u.ml} ml)` : "Belum dipilih"}</b></div><div class="rw" style="align-items:flex-start"><span>Buah pilihan</span></div>
${n ? `<div class="chs">${c.fr.map((f) => `<span class="chp"><i>${FE[f]}</i>${f}<a data-rm="${f}" aria-label="Hapus ${f}">${ic("x", 12, 3)}</a></span>`).join("")}</div>` : '<p style="font:400 14px var(--sans);color:var(--n400)">Belum Ada Buah</p>'}
<div class="hr1"></div><div class="rw"><span>Harga per cup</span><b>${rp(u ? u.cp : 0)}</b></div><div class="rw"><span>Jumlah</span><b>× ${c.qty}</b></div><div class="rw big"><span style="font:600 16px var(--sans)">Estimasi harga</span><b>${rp((u ? u.cp : 0) * c.qty)}</b></div>
<a class="btn pri l" id="addc">Tambah ke Keranjang</a><a class="btn out" id="rst">Atur Ulang Pilihan</a></aside></div></div>${footer()}`;
};
function pickFr(id) {
  const c = S.cu,
    b = BUAH.find((x) => x.id === id);
  if (!b || b.habis) return;
  if (!c.size) {
    c.warn = "Pilih ukuran terlebih dahulu.";
    return render(true);
  }
  const i = c.fr.indexOf(b.n);
  if (i > -1) {
    c.fr.splice(i, 1);
    c.warn = "";
  } else {
    const mx = uk(c.size).mx;
    if (c.fr.length >= mx) {
      c.warn = `Maksimal ${mx} buah untuk ukuran ${uk(c.size).n}.`;
      return render(true);
    }
    c.fr.push(b.n);
    c.warn = "";
  }
  render(true);
}
function addCustom() {
  const c = S.cu;
  if (!c.size) {
    c.warn = "Pilih ukuran terlebih dahulu.";
    return render(true);
  }
  if (!c.fr.length) {
    c.warn = "Pilih minimal 1 buah.";
    return render(true);
  }
  const fr = [...c.fr],
    note = c.note.trim(),
    l = S.cart.find(
      (x) =>
        x.k === "c" &&
        x.size === c.size &&
        (x.note || "") === note &&
        x.fr.join() === fr.join(),
    );
  l
    ? (l.qty = Math.min(99, l.qty + c.qty))
    : S.cart.push({ k: "c", id: "custom", size: c.size, qty: c.qty, note, fr });
  save();
  toast("Ditambahkan ke Keranjang", "Custom Salad");
  S.cu = { size: "", fr: [], qty: 1, note: "", warn: "" };
  render(true);
}
