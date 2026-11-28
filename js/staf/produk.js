/* ===== PANEL STAF langkah 4a: Kelola Produk - Menu Salad (S4, S4b, S4c, S4d). Data produk dipindah ke localStorage 'saladina-products' ===== */
Object.assign(P, {
  eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
  upload:
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
});
const PK = "saladina-products";
(function () {
  try {
    const d = DB.use("cat")
      ? null
      : JSON.parse(localStorage.getItem(PK) || "null");
    if (d && Array.isArray(d.menu) && d.prc) {
      const ok = d.menu.filter(
        (m) =>
          m &&
          typeof m.id === "string" &&
          m.n &&
          Array.isArray(d.prc[m.id]) &&
          d.prc[m.id].length === 3,
      );
      MENU.length = 0;
      ok.forEach((m) => MENU.push(m));
      Object.keys(PRC).forEach((k) => delete PRC[k]);
      ok.forEach((m) => (PRC[m.id] = d.prc[m.id]));
    }
  } catch (e) {}
  MENU.forEach((m) => {
    if (m.foto) PHOTO[m.id] = m.foto;
  });
  S.cart = S.cart.filter((x) => x.k === "c" || by(x.id));
})();
function saveProducts() {
  try {
    localStorage.setItem(PK, JSON.stringify({ menu: MENU, prc: PRC }));
    return true;
  } catch (e) {
    toast("Gagal Menyimpan");
    return false;
  }
}
/* satu perubahan katalog. Mode DB: kirim ke Supabase DULU, memori (apply) diubah hanya bila server menerima. Mode lokal: ubah memori lalu simpan ke localStorage. Promise<boolean> */
function pDo(dbFn, apply) {
  if (!DB.use("cat")) {
    apply();
    return Promise.resolve(saveProducts());
  }
  return dbFn().then(
    () => {
      apply();
      DB.catCache();
      return true;
    },
    () => {
      if (DB.staf) toast("Gagal Menyimpan");
      return false;
    },
  );
}
const prNew = () => ({
  n: "",
  d: "",
  p: ["", "", ""],
  foto: "",
  fname: "",
  err: false,
  ferr: "",
});
Object.assign(S, {
  pr: { f: "semua", q: "", pg: 1, modal: "", eid: "", del: "", form: prNew() },
});
const PS = 6;
const prCek = () => {
  const f = S.pr.form,
    pv = f.p.map((v) => parseInt(String(v).replace(/\D/g, ""), 10) || 0);
  return { n: !f.n.trim(), p0: pv[0] <= 0, p1: pv[1] <= 0, p2: pv[2] <= 0 };
};
const prTabs = (a) =>
  `<div class="tabs"><a class="${a === "menu" ? "on" : ""}" data-go="staf/produk">Menu Salad</a><a class="${a === "bahan" ? "on" : ""}" data-go="staf/bahan">Bahan Custom</a></div>`;
const prF = (k, lab, inp, help, msg) =>
  `<div class="fld${S.pr.form.err && prCek()[k] ? " bad" : ""}" data-pf="${k}"><label for="pr-${k}">${lab}</label>${inp}<p class="hp">${help}</p><p class="em">${msg}</p></div>`;
const prModal = () => {
  const p = S.pr,
    f = p.form,
    ed = p.modal === "edit",
    ph0 = ["15000", "20000", "28000"];
  return `<div class="ovl"><div class="mdl"><div class="mh"><div><h3>${ed ? "Edit Produk" : "Tambah Produk Baru"}</h3><p>${ed ? "Perubahan akan tampil di katalog setelah disimpan." : "Produk akan tampil di katalog setelah disimpan."}</p></div><a class="cx" data-pr="close" aria-label="Tutup">${ic("x", 18, 2.5)}</a></div>
 ${prF("n", "Nama Produk", `<input class="in" id="pr-n" maxlength="40" value="${esc(f.n)}" placeholder="Contoh: Salad Mangga Madu">`, "Nama yang tampil di website.", "Nama produk wajib diisi.")}
 <div class="fld"><label for="pr-d">Deskripsi Singkat</label><textarea class="in" id="pr-d" rows="3" maxlength="100" placeholder="Tuliskan bahan dan keunggulan produk">${esc(f.d)}</textarea><p class="hp">Maksimal 100 karakter.</p></div>
 <h4>Harga per Ukuran</h4><div class="g3">${UK.map((u, i) => prF("p" + i, `${u.n} · ${u.ml} ml`, `${rpIn("pr-p" + i, f.p[i], fmtD(ph0[i]))}`, "Rupiah", "Isi harga lebih dari 0.")).join("")}</div>
 <h4>Foto Produk</h4><div class="dz" data-pr="pick">${f.foto ? `<img src="${f.foto}" alt="Pratinjau"><b>${esc(f.fname || "Foto produk")}</b><small>Klik untuk mengganti foto</small>` : `<span class="ub">${ic("upload", 18)}</span><b>Klik untuk memilih foto atau seret ke sini</b><small>Format JPG/PNG, ukuran maksimal 2MB</small>`}</div><input type="file" id="pr-file" accept="image/png,image/jpeg" hidden>${f.ferr ? `<p class="ferr">${f.ferr}</p>` : ""}
 <div class="ft2"><a class="tx" data-pr="close">Batal</a><a class="btn pri l" data-pr="save">Simpan Produk</a></div></div></div>`;
};
const sfProduk = () => {
  const p = S.pr,
    q = p.q.trim().toLowerCase(),
    act = (m) => !m.habis,
    n = (k) =>
      k === "semua"
        ? MENU.length
        : MENU.filter((m) => (k === "aktif" ? act(m) : !act(m))).length;
  const L = MENU.filter(
      (m) =>
        (p.f === "semua" || (p.f === "aktif") === act(m)) &&
        (!q || m.n.toLowerCase().includes(q)),
    ),
    pages = Math.max(1, Math.ceil(L.length / PS));
  if (p.pg > pages) p.pg = pages;
  const V = L.slice((p.pg - 1) * PS, p.pg * PS);
  const chips = [
    ["semua", "Semua"],
    ["aktif", "Aktif"],
    ["nonaktif", "Nonaktif"],
  ]
    .map(
      ([k, l]) =>
        `<a class="pchip${p.f === k ? " on" : ""}" data-pr="f|${k}">${l} (${n(k)})</a>`,
    )
    .join("");
  const rows = V.map(
    (m) =>
      `<div class="r"><div class="pn">${ph(m.id, m.g)}<div><b>${esc(m.n)}</b><small>${esc(m.d || "")}</small></div></div><span>${PRC[m.id].map(rp).join(" · ")}</span><a class="tgw${act(m) ? "" : " off"}" data-pr="tg|${esc(m.id)}"><i class="tgs"></i>${act(m) ? "Aktif" : "Nonaktif"}</a><div class="acb"><a class="ed" data-pr="ed|${esc(m.id)}" aria-label="Edit ${esc(m.n)}">${ic("pencil", 16)}</a><a class="rm" data-pr="rm|${esc(m.id)}" aria-label="Hapus ${esc(m.n)}">${ic("trash", 16)}</a></div></div>`,
  ).join("");
  const dm =
    p.del && by(p.del)
      ? `<div class="ovl"><div class="dlg"><div class="bani">${ic("trash", 26)}</div><h3>Hapus produk ini?</h3><p>Produk yang dihapus permanen dan tidak bisa dikembalikan.</p><div class="dr"><a class="btn out l" data-pr="dno">Batal</a><a class="btn red l" data-pr="dyes">Ya, Hapus</a></div></div></div>`
      : "";
  return (
    spHd(
      "Kelola Produk",
      "Atur menu yang tampil di website, harga, foto, dan statusnya.",
      `<a class="btn pri l" style="font-size:14px;padding:11px 22px" data-pr="add">+ Tambah Produk</a>`,
    ) +
    prTabs("menu") +
    `<div class="spc"><div class="cs">${chips}</div><label class="spq">${ic("search", 18)}<input id="pr-q" type="search" placeholder="Cari nama produk…" value="${esc(p.q)}" autocomplete="off"></label></div>
 <div class="prt"><div class="r h"><span>PRODUK</span><span>HARGA (MANTAP · SPESIAL · ISTIMEWA)</span><span>TAMPIL DI WEBSITE</span><span>AKSI</span></div>${rows || '<div class="em0">Tidak ada produk yang cocok.</div>'}</div>
 <div class="prf"><span>Menampilkan ${V.length} dari ${L.length} produk</span><div class="pgs">${Array.from({ length: pages }, (_, i) => `<a class="pgb${i + 1 === p.pg ? " on" : ""}" data-pr="pg|${i + 1}">${i + 1}</a>`).join("")}</div></div>
 <div class="pnote">${ic("eye", 18)}Produk nonaktif tidak dapat dipesan dan ditandai "Stok habis" di katalog customer.</div>${p.modal ? prModal() : ""}${dm}`
  );
};
const _scr2 = SCREEN.staf;
SCREEN.staf = (a) =>
  a === "produk"
    ? sfShell("produk", sfProduk())
    : a === "bahan"
      ? sfShell(
          "produk",
          spHd(
            "Kelola Produk",
            "Atur menu yang tampil di website, harga, foto, dan statusnya.",
            "",
          ) +
            prTabs("bahan") +
            '<p class="ds">Halaman Bahan Custom dibangun di langkah berikutnya.</p>',
        )
      : _scr2(a);
const _render3 = render;
render = function (keep) {
  const h = (location.hash || "#beranda").slice(1),
    [r, a] = h.split("/");
  if (r === "staf" && !keep && a === "produk") {
    S.pr.modal = "";
    S.pr.del = "";
  }
  _render3(keep);
};
function prFile(file) {
  const f = S.pr.form;
  f.ferr = "";
  if (!file) return;
  if (!/^image\/(png|jpeg)$/.test(file.type)) {
    f.ferr = "Format foto harus JPG atau PNG.";
    return render(true);
  }
  if (file.size > 2 * 1024 * 1024) {
    f.ferr = "Ukuran foto maksimal 2MB.";
    return render(true);
  }
  const r = new FileReader();
  r.onload = () => {
    const im = new Image();
    im.onload = () => {
      const s = Math.min(1, 640 / Math.max(im.width, im.height)),
        c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(im.width * s));
      c.height = Math.max(1, Math.round(im.height * s));
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      f.foto = c.toDataURL("image/jpeg", 0.82);
      f.fname = file.name;
      render(true);
    };
    im.onerror = () => {
      f.ferr = "Foto tidak dapat dibaca.";
      render(true);
    };
    im.src = r.result;
  };
  r.readAsDataURL(file);
}
function prSave() {
  const p = S.pr,
    f = p.form;
  f.err = true;
  const e = prCek();
  if (Object.values(e).some(Boolean)) {
    render(true);
    const b = document.querySelector(".mdl .fld.bad input");
    b && b.focus();
    return;
  }
  const pr = f.p.map((v) => parseInt(String(v).replace(/\D/g, ""), 10)),
    d = f.d.trim().slice(0, 100);
  if (p.busy) return;
  if (f.foto && f.foto.length > 400000) {
    f.ferr = "Foto terlalu besar setelah diperkecil. Pilih foto lain.";
    return render(true);
  }
  const ed = p.modal === "edit",
    old = ed ? by(p.eid) : null;
  if (ed && !old) return;
  let id = ed
    ? p.eid
    : f.n
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "")
        .slice(0, 20) || "produk";
  if (!ed) {
    let i = 2,
      b = id;
    while (by(id) || id === "custom") id = b + i++;
  }
  const rec = {
    id,
    n: f.n.trim(),
    d,
    k: ed ? old.k : "Salad Buah",
    g: ed ? old.g : "g" + (2 + (MENU.length % 4)),
    foto: f.foto,
    ubah: !!f.foto && (!ed || f.foto !== old.foto),
    p: pr,
    baru: !ed,
  };
  const apply = () => {
    if (ed) {
      const m = by(id);
      m.n = rec.n;
      m.d = d;
      m.h = pr[0];
      PRC[id] = pr;
      if (f.foto) {
        m.foto = f.foto;
        PHOTO[id] = f.foto;
      }
    } else {
      const m = { id, n: rec.n, d, h: pr[0], k: rec.k, g: rec.g };
      if (f.foto) {
        m.foto = f.foto;
        PHOTO[id] = f.foto;
      }
      MENU.push(m);
      PRC[id] = pr;
      p.f = "semua";
      p.q = "";
      p.pg = Math.ceil(MENU.length / PS);
    }
  };
  p.busy = true;
  pDo(() => DB.prodSave(rec), apply).then((ok) => {
    p.busy = false;
    if (!ok) return;
    p.modal = "";
    p.form = prNew();
    render(true);
    toast("Data Disimpan");
  });
}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target,
      p = S.pr,
      x = t.closest("[data-pr]");
    if ((p.modal || p.del) && t.classList && t.classList.contains("ovl")) {
      e.stopPropagation();
      if (p.del) {
        p.del = "";
        render(true);
      }
      return;
    }
    if (!x) return;
    e.stopPropagation();
    const [k, v] = x.dataset.pr.split("|");
    if (k === "f") {
      p.f = v;
      p.pg = 1;
      render(true);
    } else if (k === "pg") {
      p.pg = +v;
      render(true);
    } else if (k === "tg") {
      const m = by(v);
      if (!m || p.busy) return;
      const nv = !m.habis;
      p.busy = true;
      pDo(
        () => DB.prodToggle(v, nv),
        () => {
          if (nv) m.habis = 1;
          else delete m.habis;
        },
      ).then((ok) => {
        p.busy = false;
        if (ok) {
          render(true);
          toast("Status Produk Diperbarui");
        }
      });
    } else if (k === "add") {
      p.modal = "add";
      p.eid = "";
      p.form = prNew();
      render(true);
      const n = document.getElementById("pr-n");
      n && n.focus();
    } else if (k === "ed") {
      const m = by(v);
      if (!m) return;
      p.modal = "edit";
      p.eid = v;
      p.form = {
        n: m.n,
        d: m.d || "",
        p: PRC[v].map(String),
        foto: m.foto || "",
        fname: m.foto ? "Foto saat ini" : "",
        err: false,
        ferr: "",
      };
      render(true);
    } else if (k === "close") {
      p.modal = "";
      p.form = prNew();
      render(true);
    } else if (k === "pick") {
      const i = document.getElementById("pr-file");
      i && i.click();
    } else if (k === "save") prSave();
    else if (k === "rm") {
      p.del = v;
      render(true);
    } else if (k === "dno") {
      p.del = "";
      render(true);
    } else if (k === "dyes") {
      if (p.busy) return;
      const id = p.del;
      p.busy = true;
      pDo(
        () => DB.prodDel(id),
        () => {
          const i = MENU.findIndex((m) => m.id === id);
          if (i > -1) {
            delete PRC[id];
            delete PHOTO[id];
            MENU.splice(i, 1);
            S.cart = S.cart.filter((c) => c.k === "c" || by(c.id));
            try {
              localStorage.setItem(CK, JSON.stringify(S.cart));
            } catch (_) {}
            updBadge();
          }
        },
      ).then((ok) => {
        p.busy = false;
        p.del = "";
        render(true);
        if (ok) toast("Data Dihapus");
      });
    }
  },
  true,
);
document.addEventListener("input", (e) => {
  const el = e.target,
    id = el.id || "",
    f = S.pr.form;
  if (id === "pr-q") {
    S.pr.q = el.value;
    S.pr.pg = 1;
    const c = el.selectionStart;
    render(true);
    const n = document.getElementById("pr-q");
    if (n) {
      n.focus();
      n.setSelectionRange(c, c);
    }
  } else if (id === "pr-n") {
    f.n = el.value;
    prPaint();
  } else if (id === "pr-d") f.d = el.value;
  else if (/^pr-p[0-2]$/.test(id)) {
    f.p[+id.slice(4)] = el.value;
    prPaint();
  }
});
function prPaint() {
  if (!S.pr.form.err) return;
  const e = prCek();
  document
    .querySelectorAll(".mdl .fld[data-pf]")
    .forEach((d) => d.classList.toggle("bad", !!e[d.dataset.pf]));
}
document.addEventListener("change", (e) => {
  if (e.target.id === "pr-file") {
    prFile(e.target.files[0]);
  }
});
document.addEventListener("dragover", (e) => {
  if (e.target.closest && e.target.closest(".dz")) {
    e.preventDefault();
    e.target.closest(".dz").classList.add("drag");
  }
});
document.addEventListener("dragleave", (e) => {
  const z = e.target.closest && e.target.closest(".dz");
  if (z) z.classList.remove("drag");
});
document.addEventListener("drop", (e) => {
  if (e.target.closest && e.target.closest(".dz")) {
    e.preventDefault();
    prFile(e.dataTransfer.files[0]);
  }
});
addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const p = S.pr;
  if (p.del) {
    p.del = "";
    render(true);
  } else if (p.modal) {
    p.modal = "";
    p.form = prNew();
    render(true);
  }
});
render();
