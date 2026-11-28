const ph = (k, c = "", x = "") =>
  `<div class="ph ${c}" style="${PHOTO[k] ? `background-image:url('${PHOTO[k]}');` : ""}${x}"></div>`;
/* data (tanpa database) */
const MENU = [
  {
    id: "yogurt",
    n: "Yogurt Granola Bowl",
    d: "Yogurt dengan granola renyah, pisang, dan buah beri segar.",
    h: 18000,
    k: "Yogurt Bowl",
    g: "g2",
  },
  {
    id: "spesial",
    n: "Salad Buah Spesial",
    d: "Potongan buah segar pilihan dengan yogurt dan madu.",
    h: 15000,
    k: "Salad Buah",
    g: "g5",
  },
  {
    id: "tropis",
    n: "Salad Tropis Segar",
    d: "Mangga, nanas, dan kiwi dengan saus lemon madu.",
    h: 17000,
    k: "Salad Buah",
    g: "g4",
  },
  {
    id: "hijau",
    n: "Salad Hijau Fresh",
    d: "Kiwi, melon, dan anggur hijau dengan saus yogurt.",
    h: 16000,
    k: "Salad Buah",
    g: "g3",
  },
  {
    id: "citrus",
    n: "Salad Citrus Boost",
    d: "Jeruk, grapefruit, dan lemon yang menyegarkan.",
    h: 14000,
    k: "Salad Buah",
    g: "g4",
  },
  {
    id: "semangka",
    n: "Salad Semangka Mint",
    d: "Semangka, melon, dan mint dengan perasan jeruk nipis.",
    h: 13000,
    k: "Salad Buah",
    g: "g5",
    habis: 1,
  },
];

/* kontak toko (mitra Saladina): wa = format wa.me tanpa +, tampil = untuk ditampilkan */
const TOKO = {
  wa: "6282127183949",
  tampil: "+62 821-2718-3949",
  alamat:
    "Lingkungan Pasirangin RT002/RW009, Kertasari, Kec. Ciamis, Kab. Ciamis, Jawa Barat 45377",
};
