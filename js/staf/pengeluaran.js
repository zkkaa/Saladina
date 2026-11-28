/* ===== PANEL STAF langkah 5: Pengeluaran (S6, S6b, S6c, S6d). Data: localStorage 'saladina-expenses' ===== */
const XK = "saladina-expenses",
  XC = [
    ["bahan_baku", "Bahan Baku"],
    ["kemasan", "Kemasan"],
    ["operasional", "Operasional"],
    ["transport", "Transport"],
  ],
  XCL = Object.fromEntries(XC);
const XBL = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
Object.assign(P, {
  trend: '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
  dollar:
    '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 7v10M15 9.5c-.5-.9-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.6-3-1.5"/>',
});
(function () {
  if (DB.use("exp")) return;
  try {
    if (localStorage.getItem(XK) === null) {
      const s = [
        ["2026-11-06", "bahan_baku", "Stroberi dan blueberry 3 kg", 185000],
        ["2026-11-06", "bahan_baku", "Kiwi 2 kg", 70000],
        ["2026-11-05", "kemasan", "Cup 350 ml dan tutup (100 pcs)", 120000],
        ["2026-11-05", "operasional", "Gas dan listrik dapur", 60000],
        ["2026-11-04", "bahan_baku", "Yogurt plain 5 liter", 95000],
        ["2026-11-03", "transport", "Transportasi belanja pasar", 25000],
        ["2026-11-02", "bahan_baku", "Mangga, nanas, dan melon", 210000],
      ];
      localStorage.setItem(
        XK,
        JSON.stringify(
          s.map((r, i) => ({
            id: "seed" + i,
            ts: 1e12 + (7 - i),
            tgl: r[0],
            kat: r[1],
            ket: r[2],
            nominal: r[3],
          })),
        ),
      );
    }
  } catch (e) {}
})();
function saveE(a) {
  try {
    localStorage.setItem(XK, JSON.stringify(a));
    return true;
  } catch (e) {
    toast("Gagal Menyimpan");
    return false;
  }
}
/* simpan satu perubahan; op: 'add'|'upd'|'del'. Mengembalikan Promise<boolean>. Mode DB: lewat DB.expSave (Supabase); mode lokal: localStorage seperti dulu */
function xPersist(op, rec, id) {
  if (!DB.use("exp")) {
    const all = getE();
    if (op === "upd") {
      const r = all.find((y) => y.id === id);
      if (!r) return Promise.resolve(false);
      Object.assign(r, rec);
      return Promise.resolve(saveE(all));
    }
    if (op === "del")
      return Promise.resolve(saveE(all.filter((y) => y.id !== id)));
    all.push({
      id:
        "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      ts: Date.now(),
      ...rec,
    });
    return Promise.resolve(saveE(all));
  }
  return DB.expSave(op, rec, id).then(
    () => true,
    () => {
      if (DB.staf) toast("Gagal Menyimpan");
      return false;
    },
  );
}
const xAll = () =>
  getE()
    .filter((e) => e && /^\d{4}-\d{2}-\d{2}$/.test(e.tgl) && e.nominal > 0)
    .sort((a, b) => b.tgl.localeCompare(a.tgl) || (b.ts || 0) - (a.ts || 0));
const xDate = (d) => {
  const [y, m, dd] = d.split("-");
  return `${dd} ${BL[+m - 1]} ${y}`;
};
const xMon = (m) => {
  const [y, n] = m.split("-");
  return XBL[+n - 1] + " " + y;
};
const xNew = () => ({ tgl: "", kat: "", ket: "", nom: "", err: false });
Object.assign(S, {
  xp: { f: "semua", m: "", pg: 1, modal: "", eid: "", del: "", form: xNew() },
});
const xNum = (v) => parseInt(String(v).replace(/\D/g, ""), 10) || 0;
const xCek = () => {
  const f = S.xp.form;
  return {
    tgl: f.tgl ? "" : "Tanggal wajib diisi.",
    kat: f.kat ? "" : "Kategori wajib dipilih.",
    ket: f.ket.trim() ? "" : "Keterangan wajib diisi.",
    nom:
      xNum(f.nom) > 0 ? "" : "Nominal wajib diisi dengan angka lebih dari 0.",
  };
};
const xF = (k, lab, inp, help) => {
  const e = xCek()[k],
    bad = S.xp.form.err && e;
  return `<div class="fld${bad ? " bad" : ""}"><label for="xp-${k}">${lab}</label>${inp}<p class="hp">${help}</p><p class="em">${e}</p></div>`;
};
const xModal = () => {
  const f = S.xp.form,
    ed = S.xp.modal === "edit";
  return `<div class="ovl"><div class="mdl" style="max-width:520px"><div class="mh"><div><h3>${ed ? "Edit Pengeluaran" : "Tambah Pengeluaran"}</h3><p>Isi rincian dana keluar dengan lengkap.</p></div><a class="cx" data-xp="close" aria-label="Tutup">${ic("x", 18, 2.5)}</a></div>
 <div class="g2c">${xF("tgl", "Tanggal", `<input class="in" id="xp-tgl" type="date" value="${esc(f.tgl)}">`, "Tanggal transaksi.")}
 ${xF("kat", "Kategori", `<select class="in" id="xp-kat"><option value="">Pilih kategori</option>${XC.map((c) => `<option value="${c[0]}"${f.kat === c[0] ? " selected" : ""}>${c[1]}</option>`).join("")}</select>`, "Bahan baku, kemasan, dll.")}</div>
 ${xF("ket", "Keterangan", `<textarea class="in" id="xp-ket" rows="3" maxlength="120" placeholder="Contoh: Stroberi 3 kg">${esc(f.ket)}</textarea>`, "Jelaskan barang atau keperluan.")}
 ${xF("nom", "Nominal (Rp)", `${rpIn("xp-nom", f.nom, "Contoh: 185.000")}`, "Isi nominal pengeluaran (hanya angka)")}
 <div class="ft2"><a class="tx" data-xp="close">Batal</a><a class="btn pri l" data-xp="save">Simpan</a></div></div></div>`;
};
const sfPengeluaran = () => {
  const x = S.xp,
    now = wib(Date.now()),
    cur = now.slice(0, 7);
  if (!x.m) x.m = cur;
  const A = xAll(),
    M = A.filter((e) => e.tgl.slice(0, 7) === x.m),
    tot = M.reduce((a, e) => a + e.nominal, 0),
    td = A.filter((e) => e.tgl === now),
    tdt = td.reduce((a, e) => a + e.nominal, 0);
  const by = {};
  M.forEach((e) => (by[e.kat] = (by[e.kat] || 0) + e.nominal));
  const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
  const L = M.filter((e) => x.f === "semua" || e.kat === x.f),
    pages = Math.max(1, Math.ceil(L.length / 7));
  if (x.pg > pages) x.pg = pages;
  const V = L.slice((x.pg - 1) * 7, x.pg * 7);
  const months = [...new Set([...A.map((e) => e.tgl.slice(0, 7)), cur, x.m])]
    .sort()
    .reverse();
  const card = (l, ic1, cl, v, s) =>
    `<div class="sfc xc"><div class="xh"><span>${l}</span><i class="xi ${cl}">${ic(ic1, 18)}</i></div><b>${v}</b><small>${ic("trend", 14)}${s}</small></div>`;
  const dm =
    x.del && A.find((e) => e.id === x.del)
      ? `<div class="ovl"><div class="dlg"><div class="bani">${ic("trash", 26)}</div><h3>Hapus catatan pengeluaran?</h3><p>Catatan yang dihapus permanen dan tidak bisa dikembalikan.</p><div class="dr"><a class="btn out l" data-xp="dno">Batal</a><a class="btn red l" data-xp="dyes">Ya, Hapus</a></div></div></div>`
      : "";
  return (
    spHd(
      "Catatan Pengeluaran",
      "Catat dan pantau semua dana keluar untuk bahan baku dan operasional.",
      `<a class="btn pri l" style="font-size:14px;padding:11px 22px" data-xp="add">+ Tambah Pengeluaran</a>`,
    ) +
    `<div class="xg3">${card("Total Pengeluaran Bulan Ini", "wallet", "c1", rp(tot), `${M.length} catatan`)}${card("Pengeluaran Hari Ini", "dollar", "c2", rp(tdt), `${td.length} catatan baru`)}${card("Kategori Terbesar", "chart", "c3", top ? XCL[top[0]] : "—", top ? `${Math.round((top[1] / tot) * 100)}% dari total` : "Belum ada catatan")}</div>
 <div class="spc"><div class="cs">${[["semua", "Semua"], ...XC].map((c) => `<a class="pchip${x.f === c[0] ? " on" : ""}" data-xp="f|${c[0]}">${c[1]}</a>`).join("")}</div><label class="xsel"><select id="xp-m" aria-label="Bulan">${months.map((m) => `<option value="${m}"${m === x.m ? " selected" : ""}>${xMon(m)}</option>`).join("")}</select>${ic("chev", 18)}</label></div>
 <div class="xt"><div class="r h"><span>TANGGAL</span><span>KATEGORI</span><span>KETERANGAN</span><span>NOMINAL</span><span>AKSI</span></div>${V.map((e) => `<div class="r"><b>${xDate(e.tgl)}</b><span class="xk">${XCL[e.kat] || esc(e.kat)}</span><span>${esc(e.ket)}</span><b>${rp(e.nominal)}</b><div class="acb"><a class="ed" data-xp="ed|${esc(e.id)}" aria-label="Edit">${ic("pencil", 16)}</a><a class="rm" data-xp="rm|${esc(e.id)}" aria-label="Hapus">${ic("trash", 16)}</a></div></div>`).join("") || `<div class="em0">${A.length ? "Tidak ada catatan yang cocok." : "Belum ada catatan pengeluaran."}</div>`}</div>
 <div class="prf"><span>${L.length ? `Menampilkan ${(x.pg - 1) * 7 + 1}–${(x.pg - 1) * 7 + V.length} dari ${L.length} catatan` : "Menampilkan 0 dari 0 catatan"}</span><div class="pgs">${Array.from({ length: pages }, (_, i) => `<a class="pgb${i + 1 === x.pg ? " on" : ""}" data-xp="pg|${i + 1}">${i + 1}</a>`).join("")}</div></div>${x.modal ? xModal() : ""}${dm}`
  );
};
const _scr5 = SCREEN.staf;
SCREEN.staf = (a) =>
  a === "pengeluaran" ? sfShell("pengeluaran", sfPengeluaran()) : _scr5(a);
const _render6 = render;
render = function (keep) {
  const [r, a] = (location.hash || "#beranda").slice(1).split("/");
  if (r === "staf" && !keep && a === "pengeluaran") {
    S.xp.modal = "";
    S.xp.del = "";
  }
  _render6(keep);
};
function xPaint() {
  if (!S.xp.form.err) return;
  const c = xCek();
  ["tgl", "kat", "ket", "nom"].forEach((k) => {
    const f = document.getElementById("xp-" + k).closest(".fld");
    f.classList.toggle("bad", !!c[k]);
    f.querySelector(".em").textContent = c[k];
  });
}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target,
      x = S.xp,
      a = t.closest("[data-xp]");
    if ((x.modal || x.del) && t.classList && t.classList.contains("ovl")) {
      e.stopPropagation();
      if (x.del) x.del = "";
      else {
        x.modal = "";
        x.form = xNew();
      }
      return render(true);
    }
    if (!a) return;
    e.stopPropagation();
    const [k, v] = a.dataset.xp.split("|");
    if (k === "f") {
      x.f = v;
      x.pg = 1;
      render(true);
    } else if (k === "pg") {
      x.pg = +v;
      render(true);
    } else if (k === "add") {
      x.modal = "add";
      x.eid = "";
      x.form = xNew();
      render(true);
    } else if (k === "ed") {
      const r = xAll().find((y) => y.id === v);
      if (!r) return;
      x.modal = "edit";
      x.eid = v;
      x.form = {
        tgl: r.tgl,
        kat: r.kat,
        ket: r.ket,
        nom: rp(r.nominal),
        err: false,
      };
      render(true);
    } else if (k === "close") {
      x.modal = "";
      x.form = xNew();
      render(true);
    } else if (k === "save") {
      if (x.busy) return;
      const f = x.form;
      f.err = true;
      if (Object.values(xCek()).some(Boolean)) {
        render(true);
        return;
      }
      const rec = {
          tgl: f.tgl,
          kat: f.kat,
          ket: f.ket.trim(),
          nominal: xNum(f.nom),
        },
        ed = x.modal === "edit",
        eid = x.eid;
      x.busy = true;
      xPersist(ed ? "upd" : "add", rec, eid).then((ok) => {
        x.busy = false;
        if (!ok) return;
        x.m = f.tgl.slice(0, 7);
        x.f = "semua";
        if (!ed) x.pg = 1;
        x.modal = "";
        x.form = xNew();
        render(true);
        toast("Data Disimpan");
      });
    } else if (k === "rm") {
      x.del = v;
      render(true);
    } else if (k === "dno") {
      x.del = "";
      render(true);
    } else if (k === "dyes") {
      if (x.busy) return;
      const id = x.del;
      x.busy = true;
      xPersist("del", null, id).then((ok) => {
        x.busy = false;
        x.del = "";
        render(true);
        if (ok) toast("Data Dihapus");
      });
    }
  },
  true,
);
document.addEventListener("change", (e) => {
  const id = e.target.id;
  if (id === "xp-m") {
    S.xp.m = e.target.value;
    S.xp.pg = 1;
    render(true);
  } else if (id === "xp-tgl" || id === "xp-kat") {
    S.xp.form[id === "xp-tgl" ? "tgl" : "kat"] = e.target.value;
    xPaint();
  }
});
document.addEventListener("input", (e) => {
  const id = e.target.id,
    f = S.xp.form;
  if (id === "xp-ket") {
    f.ket = e.target.value;
    xPaint();
  } else if (id === "xp-nom") {
    f.nom = e.target.value;
    xPaint();
  }
});
addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const x = S.xp;
  if (x.del) {
    x.del = "";
    render(true);
  } else if (x.modal) {
    x.modal = "";
    x.form = xNew();
    render(true);
  }
});
render();
