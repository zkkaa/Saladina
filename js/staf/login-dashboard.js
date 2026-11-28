/* ===== PANEL STAF (desktop) — langkah 2: layout, login, dashboard, keluar ===== */
const SF = { u: "staf.saladina", p: "saladina123" };
/* nama lengkap per akun: [nama lengkap, peran, nama singkat] */
const AKUN = {
  "staf.azka": ["Muhammad Azka Fakhri Fairuz", "Pengelola Toko", "Azka"],
  "staf.rafli": ["Rafli Adriana Saputra", "Pengelola Toko", "Rafli"],
  "staf.ihsan": ["Muhammad Ihsan Farhan Maulana", "Pengelola Toko", "Ihsan"],
  "staf.shofa": ["Shofa Nurjanah", "Pengelola Toko", "Shofa"],
  "staf.kevin": ["Kevin Pratama Putra Hamdani", "Pengelola Toko", "Kevin"],
  "admin.saladina": ["Ina Santina", "Pemilik Usaha", "Ina"],
};
const sfWho = () => {
  const u = (DB.use("auth") ? DB.user : SF.u) || SF.u,
    a = AKUN[u],
    nama = a ? a[0] : "Staf Saladina";
  return {
    u,
    nama,
    peran: a ? a[1] : "Pengelola Toko",
    pendek: a ? a[2] : "Staf Saladina",
    ini: nama
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase(),
  };
};
const sfOn = () =>
  DB.use("auth")
    ? DB.staf
    : (() => {
        try {
          return sessionStorage.getItem("saladina-staf") === "1";
        } catch (e) {
          return false;
        }
      })();
const wib = (ms) => new Date(ms + 7 * 36e5).toISOString().slice(0, 10);
const HR = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"],
  BL = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
const tglL = (d) => {
  const t = new Date(d + "T00:00:00Z");
  return `${HR[t.getUTCDay()]}, ${t.getUTCDate()} ${BL[t.getUTCMonth()]} ${t.getUTCFullYear()}`;
};
const getE = () => {
  if (DB.use("exp")) return DB.c.exp;
  try {
    const e = JSON.parse(localStorage.getItem("saladina-expenses") || "[]");
    return Array.isArray(e) ? e : [];
  } catch (e) {
    return [];
  }
};
const jam = (ms) =>
  new Date(ms + 7 * 36e5).toISOString().slice(11, 16).replace(":", ".") +
  " WIB";
Object.assign(S, {
  sf: { err: "", pop: "", out: false, ue: false, pe: false, u: "", p: "" },
});
const STL = {
  menunggu: "Menunggu",
  diproses: "Diproses",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
};
const sfLogin = () => {
  const s = S.sf;
  return `<div class="sfl"><div class="card"><div class="logo" style="font-size:24px"><i>${ic("leaf", 22)}</i>Saladina</div><span class="tag">Khusus staf Saladina</span><div><h1>Masuk ke Panel Staf</h1><p class="sub" style="margin-top:8px">Gunakan username dan password yang diberikan pemilik usaha.</p></div>
<div class="fld${s.ue ? " bad" : ""}" id="sf-fu"><label for="sf-u">Username</label><input class="in" id="sf-u" value="${esc(s.u)}" placeholder="staf.saladina" autocomplete="username"><p class="em">Username wajib diisi.</p></div>
<div class="fld${s.pe ? " bad" : ""}" id="sf-fp"><label for="sf-p">Password</label><input class="in" id="sf-p" type="password" value="${esc(s.p)}" placeholder="••••••••" autocomplete="current-password"><p class="hp">Minimal 8 karakter.</p><p class="em">Password wajib diisi.</p></div>
<p class="em2${s.err ? " on" : ""}" id="sf-err">${s.err}</p>
<a class="btn pri l" data-sa="login">Login</a><a class="btn ghost" data-go="beranda" style="cursor:pointer;color:var(--f700)">Kembali ke Website</a></div></div>${s.pop ? `<div class="ovl"><div class="dlg"><div class="bani">${ic("x", 28, 2.5)}</div><h3>Login Gagal</h3><p>${s.pop}</p><div class="dr"><a class="btn red l" data-sa="retry">Coba Lagi</a></div></div></div>` : ""}`;
};
const sfShell = (act, body) => {
  const w = allO().filter((o) => o.status === "menunggu").length;
  const M = [
    ["dashboard", "Dashboard", "layout", ""],
    ["pesanan", "Pesanan", "clip", w],
    ["produk", "Kelola Produk", "box", ""],
    ["pengeluaran", "Pengeluaran", "wallet", ""],
    ["laporan", "Laporan", "chart", ""],
  ];
  return `<div class="sfs"><aside><div class="logo"><i>${ic("leaf", 22)}</i>Saladina</div><div class="mn"><div class="ov" style="margin-bottom:8px">MENU UTAMA</div>${M.map((m) => `<a class="mi2${act === m[0] ? " on" : ""}" data-go="staf${m[0] === "dashboard" ? "" : "/" + m[0]}">${ic(m[2], 20)}${m[1]}${m[3] ? `<b>${m[3]}</b>` : ""}</a>`).join("")}</div>
<div class="usr"><a class="uc${act === "profil" ? " on" : ""}" data-go="staf/profil"><div class="av2">${sfWho().ini}</div><div><b>${esc(sfWho().pendek)}</b><span>${sfWho().peran}</span></div></a><a class="mi2" data-sa="out">${ic("out", 20)}Keluar</a></div></aside>
<main class="sfm">${body}</main></div>${S.sf.out ? `<div class="ovl"><div class="dlg"><h3>Keluar dari panel staf?</h3><p>Kamu perlu login lagi untuk membuka panel staf.</p><div class="dr"><a class="btn out l" data-sa="outno">Batal</a><a class="btn dark l" data-sa="outyes">Ya, Keluar</a></div></div></div>` : ""}`;
};
Object.assign(P, {
  layout:
    '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  clip: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
  box: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/>',
  chart:
    '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
});
const sfDash = () => {
  const O = allO(),
    now = Date.now(),
    td = wib(now),
    yd = wib(now - 864e5),
    sum = (a) => a.reduce((x, o) => x + o.total, 0),
    inc = (d) =>
      sum(O.filter((o) => o.status === "selesai" && wib(o.waktu) === d));
  const ex = (d) =>
      getE()
        .filter((e) => e.tgl === d)
        .reduce((x, e) => x + e.nominal, 0),
    n = (d) => O.filter((o) => wib(o.waktu) === d).length,
    w = O.filter((o) => o.status === "menunggu").length;
  const pi = inc(td),
    py = inc(yd),
    pct = py ? Math.round(((pi - py) / py) * 100) : null,
    dn = n(td) - n(yd);
  const days = Array.from({ length: 7 }, (_, i) => wib(now - (6 - i) * 864e5)),
    vals = days.map(inc),
    mx = Math.max(1, ...vals),
    wk = vals.reduce((a, b) => a + b, 0);
  const cnt = {};
  O.filter((o) => o.status !== "dibatalkan").forEach((o) =>
    o.items.forEach((i) => (cnt[i.nama] = (cnt[i.nama] || 0) + i.qty)),
  );
  const top = Object.entries(cnt)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4);
  const rec = [...O].sort((a, b) => b.waktu - a.waktu).slice(0, 5);
  return `<div class="hd"><div><h1>Dashboard</h1><p class="ds">Ringkasan penjualan dan pesanan hari ini.</p></div><span class="dt2">${tglL(td)}</span></div>
<div class="sfg4"><div class="sfc dk"><span>Pendapatan Hari Ini</span><b>${rp(pi)}</b><small>${pct === null ? "—" : (pct >= 0 ? "+" : "−") + Math.abs(pct) + "% dari kemarin"}</small></div><div class="sfc"><span>Pengeluaran Hari Ini</span><b>${rp(ex(td))}</b><small>Bahan baku &amp; kemasan</small></div><div class="sfc"><span>Pesanan Hari Ini</span><b>${n(td)}</b><small>${dn >= 0 ? "+" : "−"}${Math.abs(dn)} dari kemarin</small></div><div class="sfc"><span>Pesanan Menunggu</span><b>${w}</b><small>Perlu segera dikonfirmasi</small></div></div>
<div class="sfg2"><div class="sfc"><h2>Pendapatan 7 Hari Terakhir</h2><p class="ds">Total minggu ini ${rp(wk)}</p><div class="bars">${days.map((d, i) => `<div><i style="height:${Math.round((vals[i] / mx) * 100)}%" title="${rp(vals[i])}"></i><em>${HR[new Date(d + "T00:00:00Z").getUTCDay()]}</em></div>`).join("")}</div></div>
<div class="sfc"><h2>Menu Terlaris</h2>${top.length ? `<div class="tl">${top.map((t) => `<div><span>${esc(t[0])}</span><em>${t[1]} terjual</em></div>`).join("")}</div>` : '<p class="kos">Belum ada pesanan.</p>'}</div></div>
<div class="sfc"><div class="hd"><h2>Pesanan Terbaru</h2><a class="btn out" data-go="staf/pesanan">Lihat Semua Pesanan</a></div>${rec.length ? `<table class="sft"><thead><tr><th>KODE</th><th>PELANGGAN</th><th>ITEM</th><th>TOTAL</th><th>STATUS</th><th>WAKTU</th></tr></thead><tbody>${rec.map((o) => `<tr><td>${esc(o.kode)}</td><td>${esc(o.nama)}</td><td>${o.porsi} porsi</td><td>${rp(o.total)}</td><td><span class="bd2 ${o.status}">${STL[o.status]}</span></td><td>${jam(o.waktu)}</td></tr>`).join("")}</tbody></table>` : '<p class="kos">Belum ada pesanan masuk.</p>'}</div>`;
};
const sfStub = (a, t) =>
  sfShell(
    a,
    `<div><h1>${t}</h1><p class="ds">Halaman ini dibangun di langkah berikutnya.</p></div>`,
  );
SCREEN.staf = (a) => {
  if (a === "login") return sfLogin();
  if (!a) return sfShell("dashboard", sfDash());
  const T = {
    pesanan: "Pesanan",
    produk: "Kelola Produk",
    pengeluaran: "Catatan Pengeluaran",
    laporan: "Laporan",
    profil: "Profil",
  };
  return sfStub(a, T[a] || "Halaman");
};
const _render = render;
render = function (keep) {
  const h = (location.hash || "#beranda").slice(1),
    [r, a] = h.split("/");
  document.body.classList.toggle("insf", r === "staf");
  if (DB.on && !DB.ready) {
    document.getElementById("view").innerHTML =
      '<div class="stub"><h2>Memuat…</h2></div>';
    return;
  }
  if (r === "staf") {
    if (a !== "login" && !sfOn()) {
      location.hash = "staf/login";
      return;
    }
    if (a === "login" && sfOn()) {
      location.hash = "staf";
      return;
    }
  }
  _render(keep);
  if (r === "staf" && a === "login") {
    const u = document.getElementById("sf-u");
    if (u && !keep) u.focus();
  }
};
/* login lewat Supabase Auth (asinkron); hasil DB.login: 'ok' | 'cred' | 'bukan'; galat jaringan -> catch */
function sfDbLogin(s) {
  s.busy = true;
  DB.login(s.u.trim(), s.p)
    .then((r) => {
      if (r === "ok") {
        s.u = s.p = "";
        toast("Login Berhasil");
        location.hash = "staf";
        return;
      }
      const nb = r === "bukan";
      s.err = nb
        ? "Akun ini bukan akun staf."
        : "Username atau password salah.";
      s.pop = nb
        ? "Akun ini tidak terdaftar sebagai staf Saladina."
        : "Username atau password salah. Periksa lagi lalu coba kembali.";
      render(true);
    })
    .catch(() => {
      s.err = "Tidak dapat terhubung ke server.";
      s.pop =
        "Tidak dapat terhubung ke server. Periksa koneksi internet, lalu coba lagi.";
      render(true);
    })
    .finally(() => {
      s.busy = false;
    });
}
document.addEventListener(
  "click",
  (e) => {
    const x = e.target.closest("[data-sa]");
    if (!x) return;
    const s = S.sf,
      k = x.dataset.sa;
    e.stopPropagation();
    if (k === "login") {
      if (s.busy) return;
      s.u = document.getElementById("sf-u").value;
      s.p = document.getElementById("sf-p").value;
      s.ue = !s.u.trim();
      s.pe = !s.p;
      s.err = "";
      s.pop = "";
      if (!s.ue && !s.pe) {
        if (DB.use("auth")) {
          sfDbLogin(s);
          return;
        }
        if (s.u.trim() === SF.u && s.p === SF.p) {
          try {
            sessionStorage.setItem("saladina-staf", "1");
          } catch (_) {}
          s.u = s.p = "";
          toast("Login Berhasil");
          location.hash = "staf";
          return;
        }
        s.err = "Username atau password salah.";
        s.pop = "Username atau password salah. Periksa lagi lalu coba kembali.";
      }
      render(true);
    } else if (k === "retry") {
      s.pop = "";
      render(true);
    } else if (k === "out") {
      s.out = true;
      render(true);
    } else if (k === "outno") {
      s.out = false;
      render(true);
    } else if (k === "outyes") {
      try {
        sessionStorage.removeItem("saladina-staf");
      } catch (_) {}
      s.out = false;
      (DB.use("auth") ? DB.logout() : Promise.resolve()).then(() => {
        location.hash = "staf/login";
      });
    }
  },
  true,
);
document.addEventListener("focusin", (e) => {
  if (e.target.id === "sf-u") {
    S.sf.ue = false;
    S.sf.pe = false;
    S.sf.err = "";
    document
      .querySelectorAll(".sfl .fld")
      .forEach((f) => f.classList.remove("bad"));
    const m = document.getElementById("sf-err");
    if (m) m.classList.remove("on");
  }
});
render();
