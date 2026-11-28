/* ===== PANEL STAF langkah 3: Pesanan (S3, S3c) + Tambah Pesanan (S3b) ===== */
Object.assign(P, {
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  cal: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
});
const ST = ["menunggu", "diproses", "selesai", "dibatalkan"];
const FC = {
  Apel: "#e5484d",
  Stroberi: "#ef4a5a",
  Kiwi: "#7ac143",
  Mangga: "#ffa930",
  Anggur: "#8e5bd1",
  Pepaya: "#ff8a5c",
  Melon: "#b6e36b",
  Pir: "#c9d85a",
};
const taNew = () => ({
  nama: "",
  wa: "",
  alamat: "",
  menu: "spesial",
  size: "spesial",
  qty: 1,
  note: "",
  fr: [],
  warn: "",
  cart: [],
  err: false,
  busy: false,
  srv: "",
});
Object.assign(S, {
  sp: {
    f: "semua",
    q: "",
    sel: "",
    pick: "",
    pickFor: "",
    menu: false,
    cancel: false,
  },
  ta: taNew(),
});
const waNum = (v) => {
  const d = String(v).replace(/\D/g, "");
  return d.startsWith("0")
    ? "62" + d.slice(1)
    : d.startsWith("62")
      ? d
      : "62" + d;
};
const kodeBaru = () => {
  const d = wib(Date.now()).replace(/-/g, ""),
    n = allO().filter((o) => o.kode.startsWith("SLD-" + d)).length + 1;
  return `SLD-${d}-${String(n).padStart(3, "0")}`;
};
function saveOrder(o) {
  S.mem.push(o);
  try {
    localStorage.setItem(OK, JSON.stringify([...getO(), o]));
  } catch (e) {}
}
/* Promise<boolean>. Mode DB: server dulu, memori (cache) diubah hanya bila server menerima. Mode lokal: seperti dulu. */
function setStatus(kode, st) {
  if (DB.use("ord"))
    return DB.ordStatus(kode, st).then(
      () => true,
      () => {
        if (DB.staf) toast("Gagal Menyimpan");
        return false;
      },
    );
  const a = getO();
  a.forEach((o) => {
    if (o.kode === kode) o.status = st;
  });
  try {
    localStorage.setItem(OK, JSON.stringify(a));
  } catch (e) {}
  S.mem.forEach((o) => {
    if (o.kode === kode) o.status = st;
  });
  return Promise.resolve(true);
}
/* lencana "Pesanan" di sidebar diperbarui di tempat (tanpa render ulang halaman) */
function sfBadge() {
  const a = document.querySelector('.sfs .mi2[data-go="staf/pesanan"]');
  if (!a) return;
  const w = allO().filter((o) => o.status === "menunggu").length;
  let b = a.querySelector("b");
  if (!w) {
    if (b) b.remove();
    return;
  }
  if (!b) {
    b = document.createElement("b");
    a.appendChild(b);
  }
  b.textContent = w;
}
const bs = (st) => `<span class="bs ${st}">${STL[st]}</span>`;
const fchips = (a) =>
  a && a.length
    ? `<div class="fcs">${a.map((f) => `<span class="fc2"><i style="background:${FC[f] || "#8de79a"}"></i>${esc(f)}</span>`).join("")}</div>`
    : "";
const spHd = (t, d, right) =>
  `<div class="hd"><div><h1>${t}</h1><p class="ds">${d}</p></div><div class="sprow">${right}<span class="dt3">${ic("cal", 18)}${tglL(wib(Date.now()))}</span></div></div>`;
const spDetail = (o, s) => {
  const pick = s.pickFor === o.kode && s.pick ? s.pick : o.status;
  const it = o.items
    .map(
      (i) =>
        `<div class="spi"><div class="rr"><span>${i.qty} × ${esc(i.nama)}</span><em>${rp(i.harga * i.qty)}</em></div><small>${esc(i.uk)}</small>${fchips(i.buah)}${i.note ? `<small class="nt">Catatan: ${esc(i.note)}</small>` : ""}</div>`,
    )
    .join("");
  const dd = `<div class="dd">${s.menu ? `<div class="ddm">${ST.map((k) => `<a class="ddo" data-sp="pk|${k}"><i class="dot ${k}"></i>${STL[k]}${k === o.status ? '<span class="akt">Aktif</span>' : ""}</a>`).join("")}</div>` : ""}<a class="ddb${s.menu ? " open" : ""}" data-sp="dd">${STL[pick]}${ic("chev", 18)}</a></div>`;
  return `<div class="spd" data-kode="${esc(o.kode)}"><div class="top"><div><h2>${esc(o.kode)}</h2><small>Masuk pukul ${jam(o.waktu)} · ${tglL(wib(o.waktu))}</small></div>${bs(o.status)}</div>
 <div class="pm"><span class="lb3">DATA PEMESAN</span><div>${ic("user", 16)}${esc(o.nama)}</div><div>${ic("phone", 16)}${esc(o.wa)}</div>${o.email ? `<div>${ic("chat", 16)}${esc(o.email)}</div>` : ""}<div>${ic("pin", 16)}${esc(o.alamat)}</div></div>
 <span class="lb3">RINCIAN PESANAN</span><div>${it}</div><div class="tt"><span>Total (${o.porsi} porsi)</span><b>${rp(o.total)}</b></div>
 <span class="lb3">UBAH STATUS PESANAN</span>${dd}<a class="btn pri l${pick === o.status ? " off" : ""}" data-sp="sv">Simpan Status</a><a class="btn out l" href="https://wa.me/${waNum(o.wa)}" target="_blank" rel="noopener">${ic("chat", 18)}Hubungi via WhatsApp</a></div>`;
};
const sfPesanan = () => {
  const s = S.sp,
    q = s.q.trim().toLowerCase(),
    A = [...allO()].sort((a, b) => b.waktu - a.waktu),
    L = A.filter(
      (o) =>
        (s.f === "semua" || o.status === s.f) &&
        (!q || (o.kode + " " + o.nama).toLowerCase().includes(q)),
    );
  const cur = L.find((o) => o.kode === s.sel) || L[0] || null,
    n = (k) =>
      k === "semua" ? A.length : A.filter((o) => o.status === k).length;
  const chips = ["semua", ...ST]
    .map(
      (k) =>
        `<a class="pchip${s.f === k ? " on" : ""}" data-sp="f|${k}">${k === "semua" ? "Semua" : STL[k]} (${n(k)})</a>`,
    )
    .join("");
  const rows = L.map(
    (o) =>
      `<div class="r${cur && o.kode === cur.kode ? " sel" : ""}" data-sp="sel|${esc(o.kode)}"><b>SLD-…${esc(o.kode.slice(-6))}</b><span>${esc(o.nama)}</span><span>${rp(o.total)}</span>${bs(o.status)}</div>`,
  ).join("");
  const dlg =
    s.cancel && cur
      ? `<div class="ovl"><div class="dlg"><div class="bani">${ic("ban", 28)}</div><h3>Batalkan pesanan ini?</h3><p>Pesanan akan ditandai Dibatalkan karena pemesan tidak jadi memesan.</p><div class="dr"><a class="btn out l" data-sp="cno">Kembali</a><a class="btn red l" data-sp="cyes">Ya, Batalkan</a></div></div></div>`
      : "";
  return (
    spHd(
      "Pesanan",
      "Pantau pesanan masuk dan perbarui statusnya.",
      `${DB.use("ord") ? '<a class="btn out" data-sp="refresh">Muat Ulang</a>' : ""}<a class="btn pri l" style="font-size:14px;padding:11px 22px" data-go="staf/tambah">+ Tambah Pesanan</a>`,
    ) +
    `<div class="spc"><div class="cs">${chips}</div><label class="spq">${ic("search", 18)}<input id="sp-q" type="search" placeholder="Cari kode atau nama…" value="${esc(s.q)}" autocomplete="off"></label></div>
 <div class="spg"><div class="spt"><div class="r h"><span>KODE</span><span>PELANGGAN</span><span>TOTAL</span><span>STATUS</span></div>${rows || `<div class="em0">${A.length ? "Tidak ada pesanan yang cocok." : "Belum ada pesanan masuk."}</div>`}</div>
 ${cur ? spDetail(cur, s) : `<div class="spd"><p class="kos">Pilih pesanan untuk melihat rinciannya.</p></div>`}</div>${dlg}`
  );
};
const TAM = ["spesial", "tropis", "hijau", "citrus", "yogurt", "custom"];
const taCek = () => {
  const t = S.ta;
  return { nama: !t.nama.trim(), wa: !okWa(t.wa), alamat: !t.alamat.trim() };
};
const taPrice = (t) =>
  t.menu === "custom" ? uk(t.size).cp : hrg(t.menu, t.size);
const tf = (k, lab, inp, help, msg) =>
  `<div class="fld${S.ta.err && taCek()[k] ? " bad" : ""}" data-tf="${k}"><label for="ta-${k}">${lab}</label>${inp}<p class="hp">${help}</p><p class="em">${msg}</p></div>`;
const sfTambah = () => {
  const t = S.ta,
    u = uk(t.size),
    cu = t.menu === "custom",
    tot2 = t.cart.reduce((a, x) => a + x.harga * x.qty, 0),
    por2 = t.cart.reduce((a, x) => a + x.qty, 0);
  const cps = (arr, on, key, lab) =>
    arr
      .map(
        (x) =>
          `<a class="pchip${x.id === on ? " on" : ""}${x.hb ? " hb" : ""}" data-sp="${key}|${x.id}">${lab(x)}</a>`,
      )
      .join("");
  const ids = [...MENU.filter((m) => !m.habis).map((m) => m.id), "custom"];
  if (!ids.includes(t.menu)) t.menu = ids[0];
  const mn = ids.map((id) => ({
    id,
    n: id === "custom" ? "Custom Salad" : by(id).n,
  }));
  const items = t.cart
    .map(
      (x, i) =>
        `<div class="ci"><div class="rr"><span>${x.qty} × ${esc(x.nama)}</span><span>${rp(x.harga * x.qty)}</span></div><small>${esc(x.uk)}</small>${fchips(x.buah)}${x.note ? `<small>Catatan: ${esc(x.note)}</small>` : ""}<a class="x" data-sp="rm|${i}">${ic("trash", 14)}Hapus</a></div>`,
    )
    .join("");
  return (
    spHd(
      "Tambah Pesanan",
      "Catat pesanan yang masuk lewat WhatsApp ke dalam sistem.",
      `<a class="btn out" data-go="staf/pesanan">Kembali ke Pesanan</a>`,
    ) +
    `<div class="spg" style="grid-template-columns:minmax(0,700fr) minmax(0,372fr)"><div class="tform"><h2>Formulir Pesanan</h2>
 <div class="tsec"><span class="sl">Sumber Pesanan</span><span class="src">WhatsApp</span></div>
 <div class="tsec" style="gap:14px"><span class="sl">Data Pemesan</span><div class="fg2">
 ${tf("nama", "Nama Lengkap", `<input class="in" id="ta-nama" value="${esc(t.nama)}" placeholder="Contoh: Syifa Nurul">`, "Sesuai identitas pemesan.", "Nama lengkap wajib diisi.")}
 ${tf("wa", "Nomor WhatsApp", `<input class="in" id="ta-wa" inputmode="tel" value="${esc(t.wa)}" placeholder="Contoh: 0812 3456 7890">`, "Dipakai untuk konfirmasi.", "Nomor WhatsApp wajib diisi dengan benar.")}</div>
 ${tf("alamat", "Alamat Lengkap", `<input class="in" id="ta-alamat" value="${esc(t.alamat)}" placeholder="Contoh: Jl. Mawar No. 12, RT 02/RW 05">`, "Dipakai penjual untuk menentukan ongkir.", "Alamat lengkap wajib diisi.")}</div>
 <div class="tsec"><span class="sl" style="margin-bottom:16px">Item Pesanan</span><p class="tlab">Pilih menu</p><div class="cps">${cps(mn, t.menu, "m", (x) => x.n)}</div>
 <p class="tlab" style="margin-top:22px">Ukuran</p><div class="cps">${UK.map((x) => `<a class="pchip${x.c === t.size ? " on" : ""}" data-sp="u|${x.c}">${x.n} · ${x.ml} ml</a>`).join("")}</div>
 <p class="tlab" style="margin-top:22px">Jumlah</p>${stp("ta", t.qty)}
 ${cu ? `<p class="tlab" style="margin-top:22px">Pilih buah (${t.fr.length} dari ${u.mx})</p><div class="cps">${BUAH.map((b) => `<a class="pchip${t.fr.includes(b.n) ? " on" : ""}${b.habis ? " hb" : ""}" data-sp="fr|${b.id}">${b.e} ${b.n}${b.habis ? " · Habis" : ""}</a>`).join("")}</div>${t.warn ? `<p class="wrn">${t.warn}</p>` : ""}` : ""}
 <div class="fld" style="margin-top:22px"><label for="ta-nt">Catatan Item</label><input class="in" id="ta-nt" maxlength="120" value="${esc(t.note)}" placeholder="Contoh: tanpa madu, yogurt dipisah"><p class="hp">Opsional, maksimal 120 karakter.</p></div>
 <a class="btn out l" style="margin-top:22px;width:max-content" data-sp="add">Tambah ke Keranjang</a></div></div>
 <aside class="tsum"><h2>Ringkasan Pesanan</h2><div class="rw2"><span>Kode pesanan</span><b>${DB.use("ord") ? "Dibuat otomatis" : kodeBaru()}</b></div><div class="rw2"><span>Sumber</span><b>WhatsApp</b></div><hr><span class="sl">Keranjang Pesanan</span>
 ${t.cart.length ? items : `<p class="ki">Keranjang masih kosong. Pilih menu di sebelah kiri, lalu masukkan ke keranjang.</p>`}${t.err && !t.cart.length ? '<p class="cerr">Tambahkan minimal satu item ke keranjang.</p>' : ""}${t.srv ? `<p class="cerr">${esc(t.srv)}</p>` : ""}
 <hr><div class="rw2"><span>Total (${por2} porsi)</span><b>${rp(tot2)}</b></div><a class="btn pri l${t.busy ? " off" : ""}" data-sp="save">${t.busy ? "Menyimpan…" : "Simpan Pesanan"}</a><a class="btn out l" data-sp="tcancel">Batal</a></aside></div>`
  );
};
const _scr = SCREEN.staf;
SCREEN.staf = (a) =>
  a === "pesanan"
    ? sfShell("pesanan", sfPesanan())
    : a === "tambah"
      ? sfShell("pesanan", sfTambah())
      : _scr(a);
const _render2 = render;
render = function (keep) {
  const h = (location.hash || "#beranda").slice(1),
    [r, a] = h.split("/");
  if (r === "staf" && !keep) {
    if (a === "tambah") S.ta.err = false;
    if (a === "pesanan") {
      S.sp.menu = false;
      S.sp.cancel = false;
      S.sp.pick = "";
    }
  }
  _render2(keep);
};
function taPaint() {
  const t = S.ta;
  if (!t.err) return;
  const e = taCek();
  document
    .querySelectorAll(".fld[data-tf]")
    .forEach((d) => d.classList.toggle("bad", !!e[d.dataset.tf]));
}
function taAdd() {
  const t = S.ta,
    cu = t.menu === "custom";
  if (cu && !t.fr.length) {
    t.warn = "Pilih minimal 1 buah.";
    return render(true);
  }
  const u = uk(t.size),
    nama = cu ? "Custom Salad" : by(t.menu).n,
    buah = cu ? [...t.fr] : [],
    note = t.note.trim(),
    l = t.cart.find(
      (x) =>
        x.nama === nama &&
        x.ukode === t.size &&
        x.note === note &&
        x.buah.join() === buah.join(),
    );
  if (l) l.qty = Math.min(99, l.qty + t.qty);
  else
    t.cart.push({
      pid: cu ? "custom" : t.menu,
      nama,
      uk: `${u.n} (${u.ml} ml)`,
      ukode: t.size,
      qty: t.qty,
      harga: taPrice(t),
      note,
      buah,
    });
  t.qty = 1;
  t.note = "";
  t.fr = [];
  t.warn = "";
  render(true);
  toast("Ditambahkan ke Keranjang", nama);
}
function taSave() {
  const t = S.ta;
  if (t.busy) return;
  t.err = true;
  t.srv = "";
  if (Object.values(taCek()).some(Boolean) || !t.cart.length) {
    render(true);
    const b = document.querySelector(".fld.bad");
    b && b.scrollIntoView({ block: "center", behavior: "smooth" });
    return;
  }
  if (DB.use("ord")) {
    const form = {
        nama: t.nama.trim(),
        wa: t.wa.trim(),
        email: "",
        alamat: t.alamat.trim(),
      },
      fb = t.cart.map(({ pid, ...x }) => x);
    t.busy = true;
    render(true);
    DB.ordCreate(
      {
        ...form,
        items: t.cart.map((x) => ({
          pid: x.pid,
          ukode: x.ukode,
          qty: x.qty,
          note: x.note || "",
          buah: x.buah || [],
        })),
      },
      "whatsapp",
    ).then(
      (r) => {
        const o = DB.ordFromRpc(r, form, fb, "whatsapp");
        DB.ordPush(o);
        t.busy = false;
        S.ta = taNew();
        S.sp.f = "semua";
        S.sp.q = "";
        S.sp.sel = o.kode;
        S.sp.pickFor = "";
        toast("Pesanan Tersimpan", o.kode);
        location.hash = "staf/pesanan";
      },
      (e) => {
        t.busy = false;
        if (DB.staf) {
          t.srv = DB.isNet(e)
            ? "Tidak dapat terhubung ke server. Pesanan belum tersimpan."
            : "Server menolak pesanan ini. Periksa menu atau buah yang masih tersedia, lalu coba lagi.";
          render(true);
          toast("Gagal Menyimpan");
        }
      },
    );
    return;
  }
  const o = {
    kode: kodeBaru(),
    status: "menunggu",
    sumber: "whatsapp",
    nama: t.nama.trim(),
    wa: t.wa.trim(),
    email: "",
    alamat: t.alamat.trim(),
    total: t.cart.reduce((a, x) => a + x.harga * x.qty, 0),
    porsi: t.cart.reduce((a, x) => a + x.qty, 0),
    waktu: Date.now(),
    items: t.cart.map((x) => ({ ...x })),
  };
  saveOrder(o);
  S.ta = taNew();
  S.sp.f = "semua";
  S.sp.q = "";
  S.sp.sel = o.kode;
  S.sp.pickFor = "";
  toast("Pesanan Tersimpan", o.kode);
  location.hash = "staf/pesanan";
}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target,
      s = S.sp,
      x = t.closest("[data-sp]");
    if (s.menu && !t.closest(".dd")) {
      s.menu = false;
      const m = document.querySelector(".ddm");
      if (m) m.remove();
      const b = document.querySelector(".ddb");
      if (b) b.classList.remove("open");
    }
    if (s.cancel && t.classList && t.classList.contains("ovl")) {
      s.cancel = false;
      e.stopPropagation();
      return render(true);
    }
    const q = t.closest('[data-q^="ta|"]');
    if (q) {
      e.stopPropagation();
      S.ta.qty = Math.max(
        1,
        Math.min(99, S.ta.qty + +q.dataset.q.split("|")[1]),
      );
      return render(true);
    }
    if (!x) return;
    e.stopPropagation();
    const [k, v] = x.dataset.sp.split("|"),
      ta = S.ta,
      d = document.querySelector(".spd");
    if (k === "f") {
      s.f = v;
      render(true);
    } else if (k === "sel") {
      s.sel = v;
      s.menu = false;
      render(true);
    } else if (k === "dd") {
      s.menu = !s.menu;
      render(true);
    } else if (k === "pk") {
      s.pick = v;
      s.pickFor = d ? d.dataset.kode : "";
      s.menu = false;
      render(true);
    } else if (k === "sv") {
      const o = d && allO().find((y) => y.kode === d.dataset.kode);
      if (!o || !s.pick || s.pickFor !== o.kode || s.pick === o.status) return;
      if (s.busy) return;
      if (s.pick === "dibatalkan") {
        s.cancel = true;
        render(true);
      } else {
        s.busy = true;
        const kd = o.kode,
          pk = s.pick;
        setStatus(kd, pk).then((ok) => {
          s.busy = false;
          if (!ok) return;
          s.pick = "";
          s.sel = kd;
          render(true);
          toast("Status Pesanan Diperbarui");
        });
      }
    } else if (k === "cno") {
      s.cancel = false;
      render(true);
    } else if (k === "cyes") {
      const o = d && allO().find((y) => y.kode === d.dataset.kode);
      if (!o) {
        s.cancel = false;
        return render(true);
      }
      if (s.busy) return;
      s.busy = true;
      setStatus(o.kode, "dibatalkan").then((ok) => {
        s.busy = false;
        if (ok) {
          s.cancel = false;
          s.pick = "";
          s.sel = o.kode;
          render(true);
          toast("Status Pesanan Diperbarui");
        } else render(true);
      });
    } else if (k === "refresh") {
      DB.ordManual().then((r) => {
        if (r === false) {
          toast("Gagal Memuat Ulang");
          return;
        }
        render(true);
        r.added.length
          ? toast("Pesanan Baru", r.added.length + " pesanan masuk")
          : toast("Data Diperbarui");
      });
    } else if (k === "m") {
      ta.menu = v;
      ta.fr = [];
      ta.warn = "";
      render(true);
    } else if (k === "u") {
      ta.size = v;
      ta.fr = ta.fr.slice(0, uk(v).mx);
      ta.warn = "";
      render(true);
    } else if (k === "fr") {
      const b = BUAH.find((y) => y.id === v);
      if (!b || b.habis) return;
      const i = ta.fr.indexOf(b.n);
      ta.warn = "";
      if (i > -1) ta.fr.splice(i, 1);
      else if (ta.fr.length >= uk(ta.size).mx)
        ta.warn = `Maksimal ${uk(ta.size).mx} buah untuk ukuran ${uk(ta.size).n}.`;
      else ta.fr.push(b.n);
      render(true);
    } else if (k === "add") taAdd();
    else if (k === "rm") {
      ta.cart.splice(+v, 1);
      render(true);
    } else if (k === "save") taSave();
    else if (k === "tcancel") {
      S.ta = taNew();
      location.hash = "staf/pesanan";
    }
  },
  true,
);
document.addEventListener("input", (e) => {
  const el = e.target,
    id = el.id || "";
  if (id === "sp-q") {
    S.sp.q = el.value;
    const p = el.selectionStart;
    render(true);
    const n = document.getElementById("sp-q");
    if (n) {
      n.focus();
      n.setSelectionRange(p, p);
    }
  } else if (/^ta-(nama|wa|alamat|nt)$/.test(id)) {
    S.ta[
      { nama: "nama", wa: "wa", alamat: "alamat", nt: "note" }[id.slice(3)]
    ] = el.value;
    taPaint();
  }
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && S.sp.cancel) {
    S.sp.cancel = false;
    render(true);
  }
});
/* polling pesanan masuk (db.js memanggil DB.ordChanged): lencana diperbarui di tempat; halaman dirender ulang hanya di rute baca-saja dan bila tidak sedang mengetik/ada popup/dropdown */
DB.ordChanged = (r) => {
  if (!DB.staf || !r || r.skipped || !r.changed) return;
  if (r.added.length) toast("Pesanan Baru", r.added.length + " pesanan masuk");
  sfBadge();
  const [h, a] = (location.hash || "").slice(1).split("/");
  if (
    h !== "staf" ||
    !["", "pesanan", "laporan", "profil", undefined].includes(a)
  )
    return;
  const ae = document.activeElement,
    typing = ae && ["INPUT", "TEXTAREA", "SELECT"].includes(ae.tagName);
  if (typing || document.querySelector(".ovl,.lpv") || S.sp.menu || S.sp.busy)
    return;
  render(true);
};
render();
