/* ===== PANEL STAF langkah 4b: Bahan Custom (S5, S5b, S5c, S5d). UK dan BUAH disimpan di localStorage 'saladina-bahan' ===== */
const BK = "saladina-bahan";
function bhSync() {
  const ok = (n) => {
    const b = BUAH.find((y) => y.n === n);
    return b && !b.habis;
  };
  Object.keys(FE).forEach((k) => delete FE[k]);
  BUAH.forEach((b) => (FE[b.n] = b.e));
  S.cart = S.cart
    .map((x) =>
      x.k === "c" ? { ...x, fr: x.fr.filter(ok).slice(0, uk(x.size).mx) } : x,
    )
    .filter((x) => x.k !== "c" || x.fr.length);
  S.cu.fr = S.cu.fr.filter(ok).slice(0, S.cu.size ? uk(S.cu.size).mx : 99);
  try {
    localStorage.setItem(CK, JSON.stringify(S.cart));
  } catch (e) {}
  updBadge();
}
function saveBahan() {
  try {
    localStorage.setItem(BK, JSON.stringify({ uk: UK, buah: BUAH }));
    return true;
  } catch (e) {
    toast("Gagal Menyimpan");
    return false;
  }
}
/* sama seperti pDo (produk.js): mode DB = server dulu baru memori; mode lokal = memori lalu localStorage. Promise<boolean> */
function bDo(dbFn, apply) {
  if (!DB.use("cat")) {
    apply();
    return Promise.resolve(saveBahan());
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
(function () {
  let d = null;
  if (!DB.use("cat")) {
    try {
      d = JSON.parse(localStorage.getItem(BK) || "null");
    } catch (e) {}
  }
  const okU = (u) =>
      u &&
      uk &&
      ["mantap", "spesial", "istimewa"].includes(u.c) &&
      u.mx >= 1 &&
      u.cp > 0,
    okB = (b) => b && typeof b.id === "string" && b.n && b.e;
  if (
    d &&
    Array.isArray(d.uk) &&
    d.uk.length === 3 &&
    d.uk.every(okU) &&
    Array.isArray(d.buah) &&
    d.buah.every(okB)
  ) {
    UK.length = 0;
    d.uk.forEach((u) => UK.push(u));
    BUAH.length = 0;
    d.buah.forEach((b) => BUAH.push(b));
  } else
    BUAH.forEach((b) => {
      if (b.id === "mangga") b.habis = 1;
      else delete b.habis;
    });
  bhSync();
})();
const bhNew = () => ({ n: "", foto: "", fname: "", err: false, ferr: "" });
Object.assign(S, {
  bh: {
    modal: "",
    eid: "",
    del: "",
    f: bhNew(),
    z: { mx: "", cp: "", err: false },
  },
});
const bhCek = () => {
  const f = S.bh.f,
    n = f.n.trim();
  return {
    n: !n
      ? "Nama buah wajib diisi."
      : BUAH.some((b) => b.n.toLowerCase() === n.toLowerCase())
        ? "Nama buah sudah ada."
        : "",
    foto: f.foto ? "" : "Foto buah wajib diunggah (JPG/PNG, maksimal 2MB).",
  };
};
const bhZCek = () => {
  const z = S.bh.z,
    mx = parseInt(z.mx, 10),
    cp = parseInt(String(z.cp).replace(/\D/g, ""), 10);
  return {
    mx: !(mx >= 1 && mx <= 20) ? "Isi 1 sampai 20 buah." : "",
    cp: !(cp > 0) ? "Isi nominal lebih dari 0." : "",
  };
};
const bhIc = (b) => (b.foto ? `<img src="${b.foto}" alt="">` : b.e);
const bhHead = (t, sub, x) =>
  `<div class="mh"><div><h3>${t}</h3><p>${sub}</p></div><a class="cx" data-bh="close" aria-label="Tutup">${ic("x", 18, 2.5)}</a></div>`;
const bhModal = () => {
  const h = S.bh,
    f = h.f,
    z = h.z;
  if (h.modal === "size") {
    const u = uk(h.eid),
      e = bhZCek(),
      bd = (k) => (z.err && e[k] ? " bad" : "");
    return `<div class="ovl"><div class="mdl" style="max-width:544px">${bhHead("Edit Aturan Ukuran", "Ubah batas buah dan harga untuk ukuran ini.")}
  <div class="g2c"><div class="fld"><label>Kategori</label><input class="in" disabled value="${u.n}"></div><div class="fld"><label>Besaran</label><input class="in" disabled value="${u.ml} ml"></div>
  <div class="fld${bd("mx")}"><label for="bh-mx">Maksimal Buah</label><input class="in" id="bh-mx" inputmode="numeric" value="${esc(z.mx)}"><p class="em">${e.mx}</p></div>
  <div class="fld${bd("cp")}"><label for="bh-cp">Nominal (Rp.)</label>${rpIn("bh-cp", z.cp, "")}<p class="em">${e.cp}</p></div></div>
  <div class="ft2"><a class="tx" data-bh="close">Batal</a><a class="btn pri l" data-bh="zsave">Simpan</a></div></div></div>`;
  }
  const e = bhCek();
  return `<div class="ovl"><div class="mdl" style="max-width:584px">${bhHead("Tambah Buah Baru", "Buah akan tampil di daftar bahan custom setelah disimpan.")}
 <div class="fld${f.err && e.n ? " bad" : ""}"><label for="bh-n">Nama Buah</label><input class="in" id="bh-n" maxlength="40" value="${esc(f.n)}" placeholder="Contoh: Nanas"><p class="hp">Nama yang tampil di daftar bahan custom.</p><p class="em">${e.n}</p></div>
 <h4>Foto Buah</h4><div class="dz" data-bh="pick">${f.foto ? `<img src="${f.foto}" alt="Pratinjau"><b>${esc(f.fname)}</b><small>Klik untuk mengganti foto</small>` : `<span class="ub">${ic("upload", 18)}</span><b>Klik untuk memilih foto atau seret ke sini</b><small>Format JPG/PNG, ukuran maksimal 2MB</small>`}</div><input type="file" id="bh-file" accept="image/png,image/jpeg" hidden>
 ${f.ferr ? `<p class="ferr">${f.ferr}</p>` : f.err && e.foto ? `<p class="ferr">${e.foto}</p>` : ""}
 <div class="ft2"><a class="tx" data-bh="close">Batal</a><a class="btn pri l" data-bh="save">Simpan Buah</a></div></div></div>`;
};
const sfBahan = () => {
  const h = S.bh,
    nA = BUAH.filter((b) => !b.habis).length,
    d = BUAH.find((b) => b.id === h.del);
  const dm = d
    ? `<div class="ovl"><div class="dlg"><div class="bani">${ic("trash", 26)}</div><h3>Hapus buah ini?</h3><p>Buah yang dihapus permanen dan tidak bisa dikembalikan.</p><div class="dr"><a class="btn out l" data-bh="dno">Batal</a><a class="btn red l" data-bh="dyes">Ya, Hapus</a></div></div></div>`
    : "";
  return `<div class="pnote">${ic("leaf", 18)}Buah yang dinonaktifkan akan tampil abu-abu dengan label "Habis" dan tidak bisa dipilih customer.</div>
 <div class="bhg"><div class="bhp"><div class="top"><div><h2>Daftar Buah</h2><p class="sb2">${nA} tersedia · ${BUAH.length - nA} habis</p></div><a class="btn out" data-bh="add">+ Tambah Buah</a></div>
 <div class="bhgrid">${BUAH.length ? BUAH.map((b) => `<div class="bhk"><div class="bhi">${bhIc(b)}</div><div class="bhn"><small>${b.habis ? "Habis" : "Tersedia"}</small><b>${esc(b.n)}</b></div><a class="tgw${b.habis ? " off" : ""}" data-bh="tg|${esc(b.id)}"><i class="tgs"></i>${b.habis ? "nonaktif" : "aktif"}</a><a class="bhx" data-bh="rm|${esc(b.id)}" aria-label="Hapus ${esc(b.n)}">${ic("trash", 13)}</a></div>`).join("") : '<p class="kos">Belum ada buah.</p>'}</div></div>
 <div class="bhp"><h2>Aturan Ukuran</h2><p class="sb2" style="margin-bottom:6px">Berlaku untuk semua pesanan Custom Salad. Harga mengikuti ukuran, bukan jumlah buah.</p>
 ${UK.map((u) => `<div class="bhz"><div><b>${u.n} · ${u.ml} ml</b><small>Maks. ${u.mx} buah · ${rp(u.cp)}</small></div><a class="bhe" data-bh="es|${u.c}" aria-label="Edit ${u.n}">${ic("pencil", 16)}</a></div>`).join("")}</div></div>${h.modal ? bhModal() : ""}${dm}`;
};
const _scr4 = SCREEN.staf;
SCREEN.staf = (a) =>
  a === "bahan"
    ? sfShell(
        "produk",
        spHd(
          "Kelola Produk",
          "Atur buah yang bisa dipilih customer di halaman Custom Salad.",
          "",
        ) +
          prTabs("bahan") +
          sfBahan(),
      )
    : _scr4(a);
const _render5 = render;
render = function (keep) {
  const [r, a] = (location.hash || "#beranda").slice(1).split("/");
  if (r === "staf" && !keep && a === "bahan") {
    S.bh.modal = "";
    S.bh.del = "";
  }
  _render5(keep);
};
function bhFile(file) {
  const f = S.bh.f;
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
      const s = Math.min(1, 320 / Math.max(im.width, im.height)),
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
document.addEventListener(
  "click",
  (e) => {
    const t = e.target,
      h = S.bh,
      x = t.closest("[data-bh]");
    if ((h.modal || h.del) && t.classList && t.classList.contains("ovl")) {
      e.stopPropagation();
      if (h.del) h.del = "";
      else {
        h.modal = "";
        h.f = bhNew();
      }
      return render(true);
    }
    if (!x) return;
    e.stopPropagation();
    const [k, v] = x.dataset.bh.split("|");
    if (k === "tg") {
      const b = BUAH.find((y) => y.id === v);
      if (!b || h.busy) return;
      const nv = !b.habis;
      h.busy = true;
      bDo(
        () => DB.buahToggle(v, nv),
        () => {
          if (nv) b.habis = 1;
          else delete b.habis;
          bhSync();
        },
      ).then((ok) => {
        h.busy = false;
        if (ok) {
          render(true);
          toast("Status Bahan Custom Diperbarui");
        }
      });
    } else if (k === "add") {
      h.modal = "add";
      h.f = bhNew();
      render(true);
      const n = document.getElementById("bh-n");
      n && n.focus();
    } else if (k === "es") {
      const u = uk(v);
      h.modal = "size";
      h.eid = v;
      h.z = { mx: String(u.mx), cp: String(u.cp), err: false };
      render(true);
    } else if (k === "close") {
      h.modal = "";
      h.f = bhNew();
      render(true);
    } else if (k === "pick") {
      const i = document.getElementById("bh-file");
      i && i.click();
    } else if (k === "save") {
      const f = h.f,
        c = bhCek();
      f.err = true;
      if (c.n || c.foto) {
        render(true);
        return;
      }
      let id =
          f.n
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "") || "buah",
        b0 = id,
        i = 2;
      while (BUAH.some((y) => y.id === id)) id = b0 + i++;
      if (h.busy) return;
      const nb = {
        id,
        n: f.n.trim(),
        e: "🍒",
        foto: f.foto,
        u: Math.max(-1, ...BUAH.map((y) => (y.u == null ? -1 : y.u))) + 1,
      };
      h.busy = true;
      bDo(
        () => DB.buahAdd(nb),
        () => {
          BUAH.push(nb);
          bhSync();
        },
      ).then((ok) => {
        h.busy = false;
        if (!ok) return;
        h.modal = "";
        h.f = bhNew();
        render(true);
        toast("Data Disimpan");
      });
    } else if (k === "zsave") {
      const z = h.z,
        c = bhZCek();
      z.err = true;
      if (c.mx || c.cp) {
        render(true);
        return;
      }
      if (h.busy) return;
      const u = uk(h.eid),
        mx = parseInt(z.mx, 10),
        cp = parseInt(String(z.cp).replace(/\D/g, ""), 10),
        c0 = h.eid;
      h.busy = true;
      bDo(
        () => DB.ukSave(c0, mx, cp),
        () => {
          u.mx = mx;
          u.cp = cp;
          bhSync();
        },
      ).then((ok) => {
        h.busy = false;
        if (!ok) return;
        h.modal = "";
        render(true);
        toast("Data Disimpan");
      });
    } else if (k === "rm") {
      h.del = v;
      render(true);
    } else if (k === "dno") {
      h.del = "";
      render(true);
    } else if (k === "dyes") {
      if (h.busy) return;
      const id = h.del;
      h.busy = true;
      bDo(
        () => DB.buahDel(id),
        () => {
          const i = BUAH.findIndex((y) => y.id === id);
          if (i > -1) BUAH.splice(i, 1);
          bhSync();
        },
      ).then((ok) => {
        h.busy = false;
        h.del = "";
        render(true);
        if (ok) toast("Data Dihapus");
      });
    }
  },
  true,
);
document.addEventListener("input", (e) => {
  const id = e.target.id || "",
    h = S.bh;
  if (id === "bh-n") {
    h.f.n = e.target.value;
    if (h.f.err) {
      const c = bhCek();
      e.target.closest(".fld").classList.toggle("bad", !!c.n);
      e.target.closest(".fld").querySelector(".em").textContent = c.n;
    }
  } else if (id === "bh-mx" || id === "bh-cp") {
    h.z[id === "bh-mx" ? "mx" : "cp"] = e.target.value;
    if (h.z.err) {
      const c = bhZCek();
      ["mx", "cp"].forEach((k) => {
        const f = document.getElementById("bh-" + k).closest(".fld");
        f.classList.toggle("bad", !!c[k]);
        f.querySelector(".em").textContent = c[k];
      });
    }
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "bh-file") bhFile(e.target.files[0]);
});
document.addEventListener(
  "drop",
  (e) => {
    const z = e.target.closest && e.target.closest(".dz[data-bh]");
    if (z) {
      e.preventDefault();
      e.stopPropagation();
      bhFile(e.dataTransfer.files[0]);
    }
  },
  true,
);
addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const h = S.bh;
  if (h.del) {
    h.del = "";
    render(true);
  } else if (h.modal) {
    h.modal = "";
    h.f = bhNew();
    render(true);
  }
});
render();
