/* ===== data & util tambahan ===== */
Object.assign(P, {
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  shield:
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  wallet:
    '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  receipt:
    '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
  pencil:
    '<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/>',
  trash:
    '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  truck:
    '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
});
const UK = [
  { c: "mantap", n: "Mantap", ml: 250, mx: 3, cp: 15000 },
  { c: "spesial", n: "Spesial", ml: 350, mx: 4, cp: 20000 },
  { c: "istimewa", n: "Istimewa", ml: 500, mx: 5, cp: 28000 },
];
const uk = (c) => UK.find((u) => u.c === c);
const PRC = {
  yogurt: [18000, 23000, 32000],
  spesial: [15000, 20000, 28000],
  tropis: [17000, 22000, 30000],
  hijau: [16000, 21000, 29000],
  citrus: [14000, 19000, 27000],
  semangka: [13000, 18000, 26000],
};
const hrg = (id, s) => PRC[id][UK.findIndex((u) => u.c === s)];
const BUAH = [
  { id: "apel", n: "Apel", e: "🍎" },
  { id: "stroberi", n: "Stroberi", e: "🍓" },
  { id: "kiwi", n: "Kiwi", e: "🥝" },
  { id: "mangga", n: "Mangga", e: "🥭" },
  { id: "pepaya", n: "Pepaya", e: "🍑", habis: 1 },
  { id: "anggur", n: "Anggur", e: "🍇" },
  { id: "melon", n: "Melon", e: "🍈" },
  { id: "pir", n: "Pir", e: "🍐" },
];
const FE = Object.fromEntries(BUAH.map((b) => [b.n, b.e]));
const TOP = ["spesial", "citrus", "yogurt", "hijau"];
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
Object.assign(S, {
  dt: {},
  cu: { size: "", fr: [], qty: 1, note: "", warn: "" },
  rec: false,
  edn: -1,
  del: -1,
  f: { nama: "", wa: "", email: "", alamat: "", ok: false },
  err: false,
  mem: [],
});
S.cart = S.cart.filter(
  (x) => x && uk(x.size) && (x.k === "c" ? Array.isArray(x.fr) : by(x.id)),
);
const ln = (x) => (x.k === "c" ? uk(x.size).cp : hrg(x.id, x.size));
const nm = (x) => (x.k === "c" ? "Custom Salad" : by(x.id).n);
const ukl = (x) => `${uk(x.size).n} (${uk(x.size).ml} ml)`;
const tot = () => S.cart.reduce((a, x) => a + ln(x) * x.qty, 0),
  por = () => S.cart.reduce((a, x) => a + x.qty, 0);
/* lencana keranjang = jumlah PRODUK BERBEDA (semua Custom dihitung satu); kosong = tanpa lencana */
const badgeN = () =>
  new Set(S.cart.map((x) => (x.k === "c" ? "custom" : x.id))).size;
function updBadge() {
  const b = document.getElementById("bd");
  if (!b) return;
  const n = badgeN();
  b.textContent = n;
  b.style.display = n ? "grid" : "none";
}
const OK = "saladina-orders";
const getO = () => {
  if (DB.use("ord")) return DB.c.ord.slice();
  try {
    const o = JSON.parse(localStorage.getItem(OK) || "[]");
    return Array.isArray(o) ? o : [];
  } catch (e) {
    return [];
  }
};
const allO = () => {
  if (DB.use("ord")) return DB.c.ord;
  const a = getO();
  S.mem.forEach((o) => {
    if (!a.some((y) => y.kode === o.kode)) a.push(o);
  });
  return a;
};
/* salinan pesanan di perangkat pelanggan (pelanggan tidak boleh membaca tabel pesanan) */
const MK = "saladina-pesanan-saya";
const getMine = () => {
  try {
    const a = JSON.parse(localStorage.getItem(MK) || "[]");
    return Array.isArray(a) ? a : [];
  } catch (e) {
    return [];
  }
};
const saveMine = (o) => {
  try {
    localStorage.setItem(
      MK,
      JSON.stringify(
        [o, ...getMine().filter((x) => x.kode !== o.kode)].slice(0, 20),
      ),
    );
  } catch (e) {}
};
const findO = (k) =>
  S.mem.find((o) => o.kode === k) ||
  getMine().find((o) => o.kode === k) ||
  allO().find((o) => o.kode === k);
const bc = (a) =>
  `<nav class="bc">${a
    .map((x, i) => {
      const [t, g] = x.split("|");
      return (
        (i ? ic("cr", 14) : "") +
        (g ? `<a data-go="${g}">${t}</a>` : `<b>${t}</b>`)
      );
    })
    .join("")}</nav>`;
const stp = (k, q) =>
  `<div class="step"><button data-q="${k}|-1" aria-label="Kurangi">${ic("minus", 18)}</button><b>${q}</b><button data-q="${k}|1" aria-label="Tambah">${ic("plus", 18)}</button></div>`;
const pvw = (fr, s) =>
  `<div class="pvw" style="width:${s}px;height:${s}px;font-size:${Math.round(s / (fr.length > 2 ? 3.4 : 2.4))}px">${fr.length ? fr.map((n) => FE[n]).join("") : "🥗"}</div>`;
const prog = (n) => {
  const L = ["Keranjang", "Data Pemesan", "Kirim via WhatsApp"];
  return `<div class="prog">${L.map((t, i) => `${i ? `<u class="${i < n ? "ok" : ""}"></u>` : ""}<div class="s ${i + 1 < n ? "ok" : i + 1 === n ? "on" : ""}"><i>${i + 1 < n ? ic("check", 18, 3) : i + 1}</i>${t}</div>`).join("")}</div>`;
};
const nota = (id, val, pl) =>
  `<div class="fld"><label for="${id}">Catatan Khusus (opsional)</label><textarea class="in" id="${id}" maxlength="120" rows="3" placeholder="${pl}">${esc(val)}</textarea><div class="cn"><span id="${id}c">${val.length}</span>/120</div></div>`;
const bulat = (m) =>
  `<article class="kb" data-go="menu/${m.id}">${ph(m.id, m.g)}<h4>${m.n}</h4><div class="row"><b>${rp(m.h)}</b><a class="btn pri" data-add="${m.id}">Tambah</a></div></article>`;
const rek = (ex) => {
  const p = MENU.filter((m) => !m.habis && m.id !== ex),
    l = S.rec ? p : p.slice(0, 4);
  return `<section class="rek"><h2>Menu Lain yang Mungkin Kamu Suka</h2><div class="kbg">${l.map(bulat).join("")}</div>${p.length > 4 && !S.rec ? '<div class="more"><a class="btn out l" id="rec">Muat Lebih Banyak</a></div>' : ""}</section>`;
};

/* ===== input rupiah: "Rp" tetap di kiri kolom, titik ribuan otomatis saat mengetik (kelas .rpi; nilai di state tetap boleh berformat, parser memakai digit saja) ===== */
const fmtD = (v) =>
  String(v == null ? "" : v)
    .replace(/\D/g, "")
    .replace(/^0+(?=\d)/, "")
    .slice(0, 9)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const rpIn = (id, v, ph) =>
  `<div class="rpf"><span class="rpx">Rp</span><input class="in rpi" id="${id}" inputmode="numeric" autocomplete="off" value="${fmtD(v)}" placeholder="${ph || ""}"></div>`;
document.addEventListener("input", (e) => {
  const el = e.target;
  if (!el.classList || !el.classList.contains("rpi")) return;
  const n0 = el.value.slice(0, el.selectionStart).replace(/\D/g, "").length,
    v = fmtD(el.value);
  if (v !== el.value) {
    el.value = v;
    let n = 0,
      i = 0;
    for (; i < v.length && n < n0; i++) if (/\d/.test(v[i])) n++;
    el.setSelectionRange(i, i);
  }
});
