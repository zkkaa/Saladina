/* ===== DB: lapisan akses data Supabase (TAHAP C). Dimuat SETELAH photos.js dan SEBELUM core/data.js.
   Mode lokal: bila SUPA_URL/SUPA_KEY kosong (dan tidak ada mock), DB.on=false dan aplikasi memakai localStorage seperti sebelumnya.
   Modul dipindah ke Supabase bertahap lewat saklar USE (false = masih localStorage). ===== */
const SUPA_URL =
  "https://esyfamzgxvnrsifhvbme.supabase.co"; /* isi: Project URL, mis. https://abcdefgh.supabase.co */
const SUPA_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVzeWZhbXpneHZucnNpZmh2Ym1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU2NDEyODQsImV4cCI6MjExMTIxNzI4NH0.EvVjImAliXJQ9uZD-ngpvwJCParlImSQkUkVsdzKrdY"; /* isi: anon public key. JANGAN PERNAH service_role */
const SUPA_DOMAIN =
  "example.com"; /* username tanpa '@' dipetakan ke username@SUPA_DOMAIN (akun staf dibuat dengan email itu) */
const USE = { auth: true, exp: true, cat: true, ord: true };
const SESI_MS = 6 * 36e5; /* sesi staf berakhir setelah 6 jam tanpa aktivitas */
const SESI_KEY =
  "saladina-staf-aktif"; /* waktu aktivitas terakhir (ms), dibagi antar tab */
const DB = (() => {
  const mock = window.__SB_MOCK__ || null,
    lib = window.supabase && window.supabase.createClient,
    conf = !!(SUPA_URL && SUPA_KEY);
  const D = {
    on: !!(mock || conf),
    ready: false,
    online: true,
    staf: false,
    err: "",
    warn: "",
    c: { exp: [], ord: [] },
    ordV: 0,
    pollMs: 30000,
    lastPoll: 0,
    refreshing: false,
  };
  D.ready = !D.on;
  D.use = (m) => D.on && !!USE[m];
  /* sesi login disimpan di localStorage (bertahan walau tab/browser ditutup); berakhir otomatis setelah SESI_MS tanpa aktivitas (lihat idle/touch di bawah) */
  const sb =
    mock ||
    (conf && lib
      ? lib(SUPA_URL, SUPA_KEY, {
          auth: {
            storage: window.localStorage,
            persistSession: true,
            autoRefreshToken: true,
          },
        })
      : null);
  const lsGet = (k) => {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    lsSet = (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch (e) {}
    },
    lsDel = (k) => {
      try {
        localStorage.removeItem(k);
      } catch (e) {}
    };
  const isNet = (e) =>
    /fetch|network|load failed|timeout/i.test(String((e && e.message) || e));
  D.bar = () => {
    let b = document.getElementById("dbbar");
    const msg = D.online
      ? D.warn
      : "Tidak dapat terhubung ke database. Perubahan tidak tersimpan. Periksa koneksi internet, lalu coba lagi.";
    if (!msg) {
      if (b) b.remove();
      return;
    }
    if (!b) {
      b = document.createElement("div");
      b.id = "dbbar";
      b.setAttribute("role", "alert");
      b.style.cssText =
        "position:fixed;left:0;right:0;bottom:0;z-index:120;background:#a32626;color:#fff;font:700 14px/20px Nunito,system-ui,sans-serif;padding:12px 16px;text-align:center";
      document.body.appendChild(b);
    }
    b.textContent = msg;
  };
  D.expired = () => {
    if (!D.staf) return;
    D.staf = false;
    D.c.exp = [];
    D.c.ord = [];
    toast("Sesi Berakhir");
    if (
      (location.hash || "").startsWith("#staf") &&
      location.hash !== "#staf/login"
    )
      location.hash = "staf/login";
  };
  /* q: tunggu hasil {data,error}; galat dilempar. Galat jaringan -> banner; JWT kedaluwarsa -> sesi berakhir. */
  const q = async (p) => {
    let r;
    try {
      r = await p;
    } catch (e) {
      r = { error: e };
    }
    if (r.error) {
      const e = r.error;
      if (isNet(e)) {
        D.online = false;
        D.bar();
      } else if (e.status === 401 || /JWT/i.test(e.message || "")) D.expired();
      throw e;
    }
    if (!D.online) {
      D.online = true;
      D.bar();
    }
    return r.data;
  };
  /* ---------- auth ---------- */
  D.checkStaf = async () => {
    D.staf = !!(await q(sb.rpc("is_staf")));
    return D.staf;
  };
  /* hasil: 'ok' | 'cred' (username/password salah) | 'bukan' (login benar tetapi bukan staf); galat jaringan dilempar */
  D.login = async (u, p) => {
    if (!sb) throw new Error("Failed to fetch: pustaka Supabase tidak termuat");
    const email = u.includes("@") ? u : u + "@" + SUPA_DOMAIN;
    let r;
    try {
      r = await sb.auth.signInWithPassword({ email, password: p });
    } catch (e) {
      r = { error: e };
    }
    if (r.error) {
      const e = r.error;
      if (isNet(e)) {
        D.online = false;
        D.bar();
        throw e;
      }
      if (e.status === 400 || /invalid login/i.test(e.message || ""))
        return "cred";
      throw e;
    }
    if (!(await D.checkStaf())) {
      await sb.auth.signOut();
      return "bukan";
    }
    try {
      await D.loadAll();
    } catch (e) {
      D.staf = false;
      throw e;
    }
    D.user = email.split("@")[0];
    D.touch(true);
    return "ok";
  };
  D.logout = async () => {
    D.staf = false;
    D.user = "";
    D.c.exp = [];
    D.c.ord = [];
    lsDel(SESI_KEY);
    try {
      if (sb) await sb.auth.signOut();
    } catch (e) {}
  };
  /* ---------- sesi 6 jam tanpa aktivitas ---------- */
  const idle = () => {
    const t = +lsGet(SESI_KEY) || 0;
    return !t || Date.now() - t > SESI_MS;
  };
  /* dipanggil tiap aktivitas pengguna: bila sudah lewat batas -> akhiri sesi; bila belum -> perbarui penanda (maks 1x/10 dtk) */
  D.touch = (force) => {
    if (!D.staf && !force) return;
    const n = Date.now(),
      t = +lsGet(SESI_KEY) || 0;
    if (!force && n - t > SESI_MS) {
      D.idleOut();
      return;
    }
    if (force || n - t > 10000) lsSet(SESI_KEY, String(n));
  };
  D.idleOut = async () => {
    if (!D.staf) return;
    await D.logout();
    toast("Sesi Berakhir", "Tidak ada aktivitas selama 6 jam");
    if (
      (location.hash || "").startsWith("#staf") &&
      location.hash !== "#staf/login"
    )
      location.hash = "staf/login";
  };
  D.idleCheck = () => {
    if (D.staf && idle()) D.idleOut();
  };
  /* ---------- pengeluaran ---------- */
  const mapE = (r) => ({
    id: r.id,
    ts: Date.parse(r.created_at) || 0,
    tgl: r.tgl,
    kat: r.kat,
    ket: r.ket,
    nominal: r.nominal,
  });
  D.expLoad = async () => {
    D.c.exp = (
      await q(
        sb.from("pengeluaran").select("*").order("tgl", { ascending: false }),
      )
    ).map(mapE);
  };
  /* op: 'add' | 'upd' | 'del'. Update/delete yang ditolak RLS tidak memberi galat (0 baris), jadi dicek lewat .select(). */
  D.expSave = async (op, rec, id) => {
    if (op === "del") {
      const d = await q(sb.from("pengeluaran").delete().eq("id", id).select());
      if (!d.length) throw new Error("ditolak");
      D.c.exp = D.c.exp.filter((e) => e.id !== id);
      return;
    }
    if (op === "upd") {
      const d = await q(
        sb.from("pengeluaran").update(rec).eq("id", id).select(),
      );
      if (!d.length) throw new Error("ditolak");
      const n = mapE(d[0]);
      D.c.exp = D.c.exp.map((e) => (e.id === id ? n : e));
      return;
    }
    const d = await q(sb.from("pengeluaran").insert(rec).select());
    if (!d.length) throw new Error("ditolak");
    D.c.exp.push(mapE(d[0]));
  };

  /* ---------- katalog: produk, harga, aturan ukuran, bahan custom (C2) ---------- */
  const CATK =
    "saladina-katalog-cache"; /* salinan katalog terakhir yang berhasil dimuat; dipakai bila database tak terjangkau */
  const UKS = ["mantap", "spesial", "istimewa"];
  /* terapkan di TEMPAT ke MENU/PRC/UK/BUAH/PHOTO (kode lain memegang rujukan array/objek yang sama), lalu rapikan keranjang */
  const catSet = (menu, prc, uk, buah) => {
    MENU.length = 0;
    menu.forEach((m) => {
      MENU.push(m);
      if (m.foto) PHOTO[m.id] = m.foto;
    });
    Object.keys(PRC).forEach((k) => delete PRC[k]);
    Object.keys(prc).forEach((k) => (PRC[k] = prc[k]));
    UK.length = 0;
    uk.forEach((u) => UK.push(u));
    BUAH.length = 0;
    buah.forEach((b) => BUAH.push(b));
    S.cart = S.cart.filter((x) => x && (x.k === "c" || by(x.id)));
    if (typeof bhSync === "function") bhSync();
  };
  D.catLoad = async () => {
    const [P, H, A, B] = await Promise.all([
      q(sb.from("produk").select("*").order("urutan", { ascending: true })),
      q(sb.from("harga_produk").select("*")),
      q(sb.from("aturan_ukuran").select("*")),
      q(sb.from("bahan_buah").select("*").order("urutan", { ascending: true })),
    ]);
    if (UKS.some((c) => !A.find((a) => a.ukuran === c)))
      throw new Error("katalog tidak lengkap (aturan ukuran)");
    const hp = {};
    H.forEach((h) => {
      (hp[h.produk_id] = hp[h.produk_id] || {})[h.ukuran] = h.harga;
    });
    const prc = {},
      menu = P.filter((p) => hp[p.id] && UKS.every((c) => hp[p.id][c] > 0)).map(
        (p) => {
          prc[p.id] = UKS.map((c) => hp[p.id][c]);
          const m = {
            id: p.id,
            n: p.nama,
            d: p.deskripsi,
            h: hp[p.id].mantap,
            k: p.kategori,
            g: p.gradien,
          };
          if (p.habis) m.habis = 1;
          if (p.foto) m.foto = p.foto;
          return m;
        },
      );
    const uk = UKS.map((c) => {
      const a = A.find((x) => x.ukuran === c);
      return { c, n: a.nama, ml: a.ml, mx: a.maks_buah, cp: a.harga_custom };
    });
    const buah = B.map((b) => {
      const x = { id: b.id, n: b.nama, e: b.emoji, u: b.urutan };
      if (b.habis) x.habis = 1;
      if (b.foto) x.foto = b.foto;
      return x;
    });
    catSet(menu, prc, uk, buah);
  };
  D.catCache = () => {
    try {
      localStorage.setItem(
        CATK,
        JSON.stringify({ menu: MENU, prc: PRC, uk: UK, buah: BUAH }),
      );
    } catch (e) {}
  };
  D.catFromCache = () => {
    try {
      const c = JSON.parse(lsGet(CATK));
      if (
        !c ||
        !Array.isArray(c.menu) ||
        !c.prc ||
        !Array.isArray(c.uk) ||
        c.uk.length !== 3 ||
        !Array.isArray(c.buah)
      )
        return false;
      catSet(
        c.menu.filter(
          (m) =>
            m && m.id && Array.isArray(c.prc[m.id]) && c.prc[m.id].length === 3,
        ),
        c.prc,
        c.uk,
        c.buah,
      );
      return true;
    } catch (e) {
      return false;
    }
  };
  /* perubahan oleh staf: update/delete yang ditolak RLS = 0 baris tanpa galat, jadi wajib .select() dan cek hasilnya */
  const one = async (p) => {
    const d = await q(p);
    if (!d.length) throw new Error("ditolak");
  };
  D.prodToggle = (id, habis) =>
    one(sb.from("produk").update({ habis }).eq("id", id).select());
  D.prodDel = (id) => one(sb.from("produk").delete().eq("id", id).select());
  D.prodSave = (r) =>
    q(
      sb.rpc("simpan_produk", {
        p_id: r.id,
        p_nama: r.n,
        p_deskripsi: r.d,
        p_kategori: r.k,
        p_gradien: r.g,
        p_foto: r.foto || null,
        p_foto_ubah: !!r.ubah,
        p_harga: r.p,
        p_baru: !!r.baru,
      }),
    );
  D.buahToggle = (id, habis) =>
    one(sb.from("bahan_buah").update({ habis }).eq("id", id).select());
  D.buahAdd = (b) =>
    one(
      sb
        .from("bahan_buah")
        .insert({
          id: b.id,
          nama: b.n,
          emoji: b.e,
          foto: b.foto || null,
          habis: false,
          urutan: b.u,
        })
        .select(),
    );
  D.buahDel = (id) => one(sb.from("bahan_buah").delete().eq("id", id).select());
  D.ukSave = (c, mx, cp) =>
    one(
      sb
        .from("aturan_ukuran")
        .update({ maks_buah: mx, harga_custom: cp })
        .eq("ukuran", c)
        .select(),
    );
  /* ---------- pesanan (C3) ----------
    Staf: cache D.c.ord (dimuat saat login/boot, disegarkan berkala). Pelanggan (anon) TIDAK punya hak baca: mereka hanya memanggil buat_pesanan.
    D.ordV = versi tulis: dinaikkan sebelum dan sesudah tiap penulisan; hasil muat/segar yang dimulai sebelum penulisan selesai DIBUANG (cegah data basi menimpa perubahan lokal). */
  D.isNet = isNet;
  const mapO = (r) => ({
    kode: r.kode,
    status: r.status,
    sumber: r.sumber,
    nama: r.nama,
    wa: r.wa,
    email: r.email || "",
    alamat: r.alamat,
    total: r.total,
    porsi: r.porsi,
    waktu: Date.parse(r.waktu) || 0,
    items: (r.pesanan_item || [])
      .slice()
      .sort((a, b) => a.id - b.id)
      .map((i) => ({
        nama: i.nama,
        uk: i.uk,
        ukode: i.ukode,
        qty: i.qty,
        harga: i.harga,
        note: i.note || "",
        buah: Array.isArray(i.buah) ? i.buah : [],
      })),
  });
  D.ordLoad = async () => {
    const v = D.ordV,
      d = (
        await q(
          sb
            .from("pesanan")
            .select("*,pesanan_item(*)")
            .order("waktu", { ascending: false }),
        )
      ).map(mapO);
    if (v !== D.ordV) return false;
    D.c.ord = d;
    return true;
  };
  D.loadAll = async () => {
    await Promise.all([D.expLoad(), D.use("ord") ? D.ordLoad() : 0]);
    D.lastPoll = Date.now();
  };
  /* segarkan dari server. Hasil: {added:[order],changed,skipped} atau false bila gagal. */
  D.ordRefresh = async () => {
    if (!D.staf || !D.use("ord")) return false;
    if (D.refreshing) return { added: [], changed: false, skipped: true };
    D.refreshing = true;
    try {
      const old = new Map(D.c.ord.map((o) => [o.kode, o.status])),
        ok = await D.ordLoad();
      if (!ok) return { added: [], changed: false, skipped: true };
      const added = D.c.ord.filter((o) => !old.has(o.kode)),
        chg = D.c.ord.some(
          (o) => old.has(o.kode) && old.get(o.kode) !== o.status,
        );
      return { added, changed: added.length > 0 || chg, skipped: false };
    } catch (e) {
      return false;
    } finally {
      D.refreshing = false;
    }
  };
  D.ordTick = async () => {
    if (
      !D.staf ||
      !D.use("ord") ||
      document.hidden ||
      Date.now() - D.lastPoll < D.pollMs
    )
      return;
    D.lastPoll = Date.now();
    const r = await D.ordRefresh();
    if (r && D.ordChanged) D.ordChanged(r);
  };
  D.ordManual = async () => {
    D.lastPoll = Date.now();
    return D.ordRefresh();
  };
  /* buat pesanan lewat RPC (pelanggan: sumber 'website'; staf Tambah Pesanan: 'whatsapp'). Galat dilempar. */
  D.ordCreate = async (p, sumber) => {
    const r = await q(
      sb.rpc("buat_pesanan", {
        p_nama: p.nama,
        p_wa: p.wa,
        p_email: p.email || "",
        p_alamat: p.alamat,
        p_items: p.items,
        p_sumber: sumber || "website",
      }),
    );
    if (!r || !r.kode) throw new Error("respons tidak valid");
    return r;
  };
  /* susun objek pesanan dari hasil RPC; item memakai rincian SERVER bila ada, kalau tidak: cadangan dari keranjang (fb) */
  D.ordFromRpc = (r, f, fb, sumber) => ({
    kode: r.kode,
    status: "menunggu",
    sumber,
    nama: f.nama,
    wa: f.wa,
    email: f.email || "",
    alamat: f.alamat,
    total: r.total,
    porsi: r.porsi,
    waktu: +r.waktu || Date.now(),
    items:
      Array.isArray(r.items) && r.items.length
        ? r.items.map((i) => ({
            nama: i.nama,
            uk: i.uk,
            ukode: i.ukode,
            qty: i.qty,
            harga: i.harga,
            note: i.note || "",
            buah: Array.isArray(i.buah) ? i.buah : [],
          }))
        : fb,
  });
  D.ordPush = (o) => {
    D.ordV++;
    D.c.ord = [o, ...D.c.ord.filter((x) => x.kode !== o.kode)];
  };
  /* ubah status: server DULU; memori diubah hanya bila server menerima (RLS menolak = 0 baris tanpa galat, jadi .select() + cek) */
  D.ordStatus = async (kode, st) => {
    D.ordV++;
    try {
      await one(
        sb.from("pesanan").update({ status: st }).eq("kode", kode).select(),
      );
      const o = D.c.ord.find((x) => x.kode === kode);
      if (o) o.status = st;
    } finally {
      D.ordV++;
    }
  };
  const tmo = (p, ms) =>
    Promise.race([
      p,
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms)),
    ]);
  /* ---------- awal ---------- */
  D.init = async () => {
    if (!D.on) {
      D.ready = true;
      return;
    }
    /* katalog dimuat untuk SEMUA pengunjung (anon boleh baca). Gagal/lambat >8 dtk -> pakai salinan terakhir (atau data bawaan) + banner */
    if (D.use("cat")) {
      try {
        await tmo(D.catLoad(), 8000);
        D.catCache();
      } catch (e) {
        D.err = String((e && e.message) || e);
        if (isNet(e)) D.online = false;
        D.catFromCache();
        D.warn =
          "Katalog dari database belum termuat. Menampilkan data cadangan; muat ulang halaman untuk mencoba lagi.";
      }
    }
    if (!sb) {
      D.online = false;
      D.err = "Pustaka Supabase tidak termuat";
      D.ready = true;
      D.bar();
      return;
    }
    try {
      sb.auth.onAuthStateChange((ev) => {
        if (ev === "SIGNED_OUT" && D.staf) D.expired();
      });
      const r = await sb.auth.getSession();
      if (r.error) throw r.error;
      if (r.data.session) {
        if (idle()) {
          await sb.auth.signOut();
          lsDel(SESI_KEY);
          D.timeout = true;
        } else
          await tmo(
            (async () => {
              if (await D.checkStaf()) {
                D.user = ((r.data.session.user || {}).email || "").split(
                  "@",
                )[0];
                await D.loadAll();
              } else await sb.auth.signOut();
            })(),
            8000,
          );
      }
    } catch (e) {
      D.err = String((e && e.message) || e);
      D.staf = false;
      D.c.exp = [];
      D.c.ord = [];
      if (isNet(e)) D.online = false;
    }
    D.ready = true;
    D.bar();
  };
  return D;
})();
/* mulai setelah SEMUA skrip dimuat (skrip ada di akhir <body>), lalu gambar ulang halaman */
addEventListener("DOMContentLoaded", () => {
  DB.init().then(() => {
    if (DB.on && typeof render === "function") render();
    if (DB.timeout && (location.hash || "").startsWith("#staf"))
      toast("Sesi Berakhir", "Tidak ada aktivitas selama 6 jam");
  });
});
/* penanda aktivitas + pemeriksaan berkala (juga saat tab kembali aktif, mis. laptop bangun dari tidur) */
if (DB.on) {
  [
    "pointerdown",
    "click",
    "keydown",
    "input",
    "wheel",
    "touchstart",
    "scroll",
  ].forEach((ev) =>
    addEventListener(ev, () => DB.touch(), { capture: true, passive: true }),
  );
  addEventListener("focus", DB.idleCheck);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) DB.idleCheck();
  });
  setInterval(DB.idleCheck, 60000);
  /* pesanan masuk: segarkan tiap DB.pollMs (30 dtk) selama staf login dan tab terlihat; juga saat tab kembali terlihat. Polling BUKAN aktivitas pengguna (tidak memperpanjang sesi 6 jam). */
  setInterval(DB.ordTick, 5000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      DB.lastPoll = 0;
      DB.ordTick();
    }
  });
}
