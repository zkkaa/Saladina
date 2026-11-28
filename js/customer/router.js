const NAMA = {
  tentang: "Tentang Kami",
  custom: "Custom Salad",
  keranjang: "Keranjang",
  staf: "Masuk Staf",
};
const stub = (r) =>
  `<div class="stub"><h2>${NAMA[r] || "Halaman"}</h2><p>Halaman ini dibangun di langkah berikutnya.</p><a class="btn pri l" data-go="beranda">Kembali ke Beranda</a></div>${footer()}`;
const SCREEN = {
  beranda: D1,
  menu: (a) => (a ? D3(a) : D2()),
  custom: D8,
  keranjang: D7,
  pemesan: D4,
  konfirmasi: D5,
  tentang: D6,
};
/* aksi halaman dalam: didaftarkan SEBELUM handler lama agar menang; yang tak dikenali diteruskan ke handler lama */
document.addEventListener("click", (e) => {
  const t = e.target,
    $ = (s) => t.closest(s);
  let x;
  const done = (f) => {
    f();
    e.stopImmediatePropagation();
  };
  if ((x = $("[data-q]")))
    return done(() => {
      const [k, d] = x.dataset.q.split("|"),
        cl = (v) => Math.max(1, Math.min(99, v));
      if (k === "dt") S.dt.qty = cl(S.dt.qty + +d);
      else if (k === "cu") S.cu.qty = cl(S.cu.qty + +d);
      else {
        const l = S.cart[+k];
        if (l) {
          l.qty = cl(l.qty + +d);
          save();
        }
      }
      render(true);
    });
  if ((x = $("[data-sz]")))
    return done(() => {
      S.dt.size = x.dataset.sz;
      render(true);
    });
  if ((x = $("[data-usz]")))
    return done(() => {
      const c = S.cu;
      c.size = x.dataset.usz;
      c.fr = c.fr.slice(0, uk(c.size).mx);
      c.warn = "";
      render(true);
    });
  if ((x = $("[data-fr]"))) return done(() => pickFr(x.dataset.fr));
  if ((x = $("[data-rm]")))
    return done(() => {
      S.cu.fr = S.cu.fr.filter((f) => f !== x.dataset.rm);
      S.cu.warn = "";
      render(true);
    });
  if ($("#rst"))
    return done(() => {
      S.cu = { size: "", fr: [], qty: 1, note: "", warn: "" };
      render(true);
    });
  if ($("#addc")) return done(addCustom);
  if ($("#addd"))
    return done(() => {
      const d = S.dt;
      add(d.id, d.size, d.qty, d.note.trim());
    });
  if ($("#buy"))
    return done(() => {
      const d = S.dt;
      if (add(d.id, d.size, d.qty, d.note.trim())) location.hash = "keranjang";
    });
  if ($("#rec"))
    return done(() => {
      S.rec = true;
      render(true);
    });
  if ((x = $("[data-pen]")))
    return done(() => {
      S.edn = +x.dataset.pen;
      render(true);
    });
  if ((x = $("[data-sv]")))
    return done(() => {
      const l = S.cart[+x.dataset.sv],
        v = document.getElementById("en");
      if (l && v) l.note = v.value.trim().slice(0, 120);
      S.edn = -1;
      save();
      render(true);
    });
  if ($("[data-bt]"))
    return done(() => {
      S.edn = -1;
      render(true);
    });
  if ($("[data-clr]"))
    return done(() => {
      const v = document.getElementById("en");
      if (v) {
        v.value = "";
        v.focus();
      }
    });
  if ((x = $("[data-del]")))
    return done(() => {
      S.del = +x.dataset.del;
      render(true);
    });
  if ($("[data-dn]") || t.classList.contains("ovl"))
    return done(() => {
      S.del = -1;
      render(true);
    });
  if ($("[data-dy]"))
    return done(() => {
      S.cart.splice(S.del, 1);
      S.del = -1;
      S.edn = -1;
      save();
      render(true);
    });
  if ($("#kirim")) return done(kirim);
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && S.del > -1) {
    S.del = -1;
    render(true);
  }
});
document.addEventListener("input", (e) => {
  const el = e.target,
    id = el.id || "";
  if (id === "nt-dt") {
    S.dt.note = el.value;
    document.getElementById("nt-dtc").textContent = el.value.length;
  } else if (id === "nt-cu") {
    S.cu.note = el.value;
    document.getElementById("nt-cuc").textContent = el.value.length;
  } else if (/^f-(nama|wa|email|alamat)$/.test(id)) {
    S.f[id.slice(2)] = el.value;
    paint();
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "f-ok") {
    S.f.ok = e.target.checked;
    paint();
  }
});
function render(keep) {
  const h = (location.hash || "#beranda").slice(1) || "beranda",
    [r, a] = h.split("/");
  if (r === "pemesan" && !S.cart.length) {
    location.hash = "keranjang";
    return;
  }
  if (!keep) {
    S.rec = false;
    S.edn = -1;
    S.del = -1;
    S.sendErr = "";
  }
  document.getElementById("view").innerHTML = (SCREEN[r] || (() => stub(r)))(a);
  document
    .querySelectorAll("#links a")
    .forEach((l) =>
      l.classList.toggle(
        "on",
        l.dataset.go === r || (r === "custom" && l.dataset.go === "menu"),
      ),
    );
  if (!keep) {
    if (r === "tentang" && a) {
      const el = document.getElementById(a);
      el ? el.scrollIntoView() : scrollTo(0, 0);
    } else scrollTo(0, 0);
  }
  dots();
  updBadge();
  const en = document.getElementById("en");
  if (en && keep) en.focus();
}
function grid() {
  const g = document.getElementById("grid");
  if (g) g.innerHTML = daftar().html;
  document
    .querySelectorAll(".chip")
    .forEach((c) => c.classList.toggle("on", c.dataset.cat === S.cat));
}
function dots() {
  const t = document.getElementById("trk");
  if (!t) return;
  t.onscroll = () => {
    const p = t.scrollLeft / Math.max(1, t.scrollWidth - t.clientWidth);
    const i = Math.min(4, Math.round(p * 4));
    document
      .querySelectorAll("#dots i")
      .forEach((d, k) => d.classList.toggle("on", k === i));
  };
}
document.addEventListener("click", (e) => {
  const t = e.target,
    g = t.closest("[data-go]"),
    a = t.closest("[data-add]"),
    c = t.closest("[data-cat]"),
    s = t.closest("[data-sc]"),
    f = t.closest("[data-fav]");
  if (a) {
    add(a.dataset.add);
    return;
  }
  if (f) {
    S.fav[f.dataset.fav] = !S.fav[f.dataset.fav];
    f.innerHTML = ic("heart", 24, 2, S.fav[f.dataset.fav] ? "#fff" : "none");
    return;
  }
  if (s) {
    const tr = document.getElementById("trk");
    tr.scrollBy({ left: s.dataset.sc * 398, behavior: "smooth" });
    return;
  }
  if (c) {
    S.cat = c.dataset.cat;
    S.more = false;
    grid();
    return;
  }
  if (t.closest("#more")) {
    S.more = true;
    grid();
    return;
  }
  if (t.closest("#reset")) {
    S.cat = "Semua Menu";
    S.q = "";
    const q = document.getElementById("q");
    if (q) q.value = "";
    grid();
    return;
  }
  if (g) {
    const x = g.dataset.go;
    location.hash === "#" + x ? render() : (location.hash = x);
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "q") {
    S.q = e.target.value;
    S.more = false;
    grid();
  }
});
