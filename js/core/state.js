const by = (id) => MENU.find((m) => m.id === id);
const rp = (n) => "Rp" + n.toLocaleString("id-ID");
const S = { cart: [], cat: "Semua Menu", q: "", more: false, fav: {}, tgl: 0 };
const CK = "saladina-cart-v2";
try {
  const c = JSON.parse(localStorage.getItem(CK) || "[]");
  if (Array.isArray(c)) S.cart = c;
} catch (e) {}
const save = () => {
  try {
    localStorage.setItem(CK, JSON.stringify(S.cart));
  } catch (e) {}
  updBadge();
};
/* item keranjang: {k:'m'|'c', id, size, qty, note, fr:[nama buah]}; tombol cepat = ukuran Mantap, jumlah 1 */
function add(id, size = "mantap", qty = 1, note = "") {
  const m = by(id);
  if (!m || m.habis) return false;
  const l = S.cart.find(
    (x) =>
      x.k === "m" && x.id === id && x.size === size && (x.note || "") === note,
  );
  l
    ? (l.qty = Math.min(99, l.qty + qty))
    : S.cart.push({ k: "m", id, size, qty, note });
  save();
  if ((location.hash || "").startsWith("#keranjang")) render(true);
  toast("Ditambahkan ke Keranjang", m.n);
  return true;
}
let tT;
const toast = (a, b) => {
  const t = document.getElementById("toast"),
    er = /^(Gagal|Tidak Ada|Tidak Dapat|Sesi Berakhir)/.test(a);
  t.classList.toggle("err", er);
  t.firstChild.innerHTML = ic(er ? "x" : "check", 16, er ? 2.5 : 3);
  t.lastChild.textContent = b ? `${a}: ${b}` : a;
  t.classList.add("on");
  clearTimeout(tT);
  tT = setTimeout(() => t.classList.remove("on"), 2200);
};
