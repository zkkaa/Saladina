/* ===== PANEL STAF langkah 6: Laporan (Figma S7, S7b-S7h). Pemasukan = pesanan berstatus Selesai; pengeluaran = 'saladina-expenses'. Ekspor PDF/XLSX ditulis langsung di browser (tanpa library). ===== */
Object.assign(P, {
  download:
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  trendd: '<path d="M16 17h6v-6"/><path d="m22 17-8.5-8.5-5 5L2 7"/>',
});
const JL = {
  keseluruhan: "Keseluruhan",
  pesanan: "Pesanan",
  pengeluaran: "Pengeluaran",
};
const LNM = {
  bahan_baku: "Bahan baku",
  kemasan: "Kemasan",
  operasional: "Operasional",
  transport: "Transport",
};
const LCOL = {
  bahan_baku: "#39db4a",
  kemasan: "#fbc531",
  operasional: "#ff7a59",
  transport: "#2f6fd0",
};
const dAdd = (d, n) =>
  new Date(new Date(d + "T00:00:00Z").getTime() + n * 864e5)
    .toISOString()
    .slice(0, 10);
const dDiff = (a, b) =>
  Math.round((new Date(b + "T00:00:00Z") - new Date(a + "T00:00:00Z")) / 864e5);
const lpDef = () => {
  const e = wib(Date.now());
  return { s: dAdd(e, -6), e, j: "keseluruhan" };
};
const lpNew = () => ({
  d: lpDef(),
  a: lpDef(),
  pg: 1,
  err: "",
  exp: "",
  done: "",
  view: "",
  snap: null,
});
S.lp = lpNew();
const lpRp = (n) => (n < 0 ? "−" + rp(-n) : rp(n)),
  lpTx = (n) => (n < 0 ? "− " + rp(-n) : "+ " + rp(n));
const lpPer = (a) => `${xDate(a.s)} – ${xDate(a.e)}`;
const lpRangeL = (s, e) => {
  const [y1, m1, d1] = s.split("-"),
    [y2, m2, d2] = e.split("-");
  if (s === e) return `${+d1} ${XBL[+m1 - 1]} ${y1}`;
  if (y1 === y2 && m1 === m2) return `${+d1}–${+d2} ${XBL[+m1 - 1]} ${y1}`;
  return `${+d1} ${BL[+m1 - 1]}${y1 === y2 ? "" : " " + y1} – ${+d2} ${BL[+m2 - 1]} ${y2}`;
};
function lpName(a, kind) {
  const [y1, m1, d1] = a.s.split("-"),
    [y2, m2, d2] = a.e.split("-"),
    M1 = BL[+m1 - 1],
    M2 = BL[+m2 - 1];
  const per =
    a.s === a.e
      ? `${d1}-${M1}-${y1}`
      : y1 === y2 && m1 === m2
        ? `${d1}-${d2}-${M1}-${y1}`
        : `${d1}-${M1}-${y1}-${d2}-${M2}-${y2}`;
  return `Laporan-Saladina-${per}${a.j === "keseluruhan" ? "" : "-" + JL[a.j]}.${kind === "pdf" ? "pdf" : "xlsx"}`;
}
function lpCalc(a) {
  const O =
      a.j === "pengeluaran" ? [] : allO().filter((o) => o.status === "selesai"),
    E = a.j === "pesanan" ? [] : xAll(),
    inR = (d, s, e) => d >= s && d <= e,
    n = dDiff(a.s, a.e) + 1;
  const ord = O.filter((o) => inR(wib(o.waktu), a.s, a.e)),
    exp = E.filter((e) => inR(e.tgl, a.s, a.e)),
    pS = dAdd(a.s, -n),
    pE = dAdd(a.s, -1);
  const prev = O.filter((o) => inR(wib(o.waktu), pS, pE)).reduce(
      (x, o) => x + o.total,
      0,
    ),
    pem = ord.reduce((x, o) => x + o.total, 0),
    pen = exp.reduce((x, e) => x + e.nominal, 0);
  const days = Array.from({ length: n }, (_, i) => dAdd(a.s, i)),
    inc = {},
    ex = {},
    cat = {};
  ord.forEach((o) => {
    const d = wib(o.waktu);
    inc[d] = (inc[d] || 0) + o.total;
  });
  exp.forEach((e) => {
    ex[e.tgl] = (ex[e.tgl] || 0) + e.nominal;
    cat[e.kat] = (cat[e.kat] || 0) + e.nominal;
  });
  const comp = Object.entries(cat)
    .sort((x, y) => y[1] - x[1])
    .map(([k, v]) => ({
      k,
      n: LNM[k] || XCL[k] || k,
      v,
      p: Math.round((v / pen) * 100),
    }));
  const rows = [
    ...ord.map((o) => ({
      tgl: wib(o.waktu),
      ts: o.waktu,
      j: "Pesanan",
      ket: `${o.kode} · ${o.nama}`,
      nom: o.total,
    })),
    ...exp.map((e) => ({
      tgl: e.tgl,
      ts: e.ts || 0,
      j: "Pengeluaran",
      ket: e.ket,
      nom: -e.nominal,
    })),
  ].sort((x, y) => y.tgl.localeCompare(x.tgl) || y.ts - x.ts);
  return {
    a,
    n,
    pem,
    pen,
    laba: pem - pen,
    jml: ord.length,
    ne: exp.length,
    prev,
    days,
    inc,
    ex,
    comp,
    rows,
  };
}
const lpModel = (c) => ({
  per: lpPer(c.a),
  jen: JL[c.a.j],
  pem: c.pem,
  pen: c.pen,
  laba: c.laba,
  jml: c.jml,
  comp: c.comp.map((x) => ({ n: x.n, v: x.v, p: x.p })),
  rows: c.rows.map((r) => ({
    tgl: xDate(r.tgl),
    j: r.j,
    ket: r.ket,
    nom: r.nom,
  })),
});
/* ---------- tata letak halaman (A4 794x1123 px) dipakai bersama oleh pratinjau HTML dan berkas PDF ---------- */
const LW = 794,
  LH = 1123,
  LM = 56,
  LCW = 682,
  LRH = 37,
  LHH = 30;
function lpLayout(m) {
  const pages = [];
  let P2 = [];
  const T = (x, y, s, t, o = {}) =>
      P2.push({
        k: "t",
        x,
        y,
        s,
        t,
        b: o.b,
        c: o.c || "#11211a",
        a: o.a,
        f: o.f,
      }),
    R = (x, y, w, h, f, r = 0) => P2.push({ k: "r", x, y, w, h, f, r });
  const head = (y, cols) => {
    R(LM, y, LCW, LHH, "#f0fdf2", 8);
    cols.forEach((c) =>
      T(c[1], y + 9, 11, c[0], { b: 1, c: "#56675d", a: c[2] }),
    );
  };
  const next = () => {
    pages.push(P2);
    P2 = [];
  };
  R(LM, LM, 40, 40, "#39db4a", 20);
  T(LM + 52, LM + 4, 26, "Saladina", { b: 1, f: "serif", c: "#0b2f16" });
  T(LM + LCW, LM + 2, 11, "LAPORAN KEUANGAN", { b: 1, a: "r", c: "#56675d" });
  T(LM + LCW, LM + 22, 14, m.per, { b: 1, a: "r" });
  R(LM, LM + 62, LCW, 1, "#e7eee9");
  T(LM, LM + 85, 14, "Jenis laporan: " + m.jen, { c: "#56675d" });
  const cw = (LCW - 36) / 4;
  [
    ["Total pemasukan", lpRp(m.pem)],
    ["Total pengeluaran", lpRp(m.pen)],
    ["Laba bersih", lpRp(m.laba)],
    ["Jumlah pesanan", String(m.jml)],
  ].forEach((c, i) => {
    const x = LM + i * (cw + 12),
      y = LM + 124;
    R(x, y, cw, 72, "#f0fdf2", 18);
    T(x + 14, y + 14, 13, c[0], { c: "#56675d" });
    T(x + 14, y + 36, 18, c[1], { b: 1 });
  });
  let y = LM + 124 + 72 + 30;
  if (m.comp.length) {
    T(LM, y, 14, "Komposisi Pengeluaran", { b: 1, c: "#0b2f16" });
    head(y + 23, [
      ["KATEGORI", LM + 10],
      ["NOMINAL", LM + 282],
      ["PERSEN", LM + 464],
    ]);
    let ry = y + 23 + LHH;
    m.comp.forEach((c) => {
      T(LM + 10, ry + 11, 13, c.n);
      T(LM + 282, ry + 11, 13, rp(c.v));
      T(LM + 464, ry + 11, 13, c.p + "%");
      R(LM, ry + LRH - 1, LCW, 1, "#e7eee9");
      ry += LRH;
    });
    y = ry + 30;
  }
  const rowHead = (yy) =>
    head(yy, [
      ["TANGGAL", LM + 10],
      ["JENIS", LM + 100],
      ["KETERANGAN", LM + 188],
      ["NOMINAL", LM + LCW - 10, "r"],
    ]);
  const mw = LCW - 188 - 10 - 130,
    rest = m.rows.slice();
  let first = true,
    cap = Math.floor((LH - LM - (y + 23 + LHH)) / LRH);
  if (cap < 3) {
    next();
    y = LM;
    cap = Math.floor((LH - LM - (y + 23 + LHH)) / LRH);
  }
  T(LM, y, 14, "Riwayat Transaksi", { b: 1, c: "#0b2f16" });
  rowHead(y + 23);
  let ry = y + 23 + LHH;
  while (true) {
    const chunk = rest.splice(0, cap);
    chunk.forEach((r) => {
      T(LM + 10, ry + 11, 13, r.tgl);
      T(LM + 100, ry + 11, 13, r.j);
      T(LM + 188, ry + 11, 13, lpFit(r.ket, mw, 13));
      T(LM + LCW - 10, ry + 11, 13, lpTx(r.nom), {
        a: "r",
        c: r.nom < 0 ? "#dc3f3f" : "#11211a",
      });
      R(LM, ry + LRH - 1, LCW, 1, "#e7eee9");
      ry += LRH;
    });
    if (!rest.length) break;
    next();
    rowHead(LM);
    ry = LM + LHH;
    cap = Math.floor((LH - LM - ry) / LRH);
  }
  next();
  return pages;
}
/* ---------- PDF ---------- */
const HW = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278,
  278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584,
  584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556,
  833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278,
  278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222,
  500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500,
  500, 334, 260, 334, 584,
];
const BW = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278,
  278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584,
  584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611,
  833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333,
  278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278,
  556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556,
  500, 389, 280, 389, 584,
];
const lpW = (t, b, s) => {
  let w = 0;
  for (const ch of String(t)) {
    const c = ch.charCodeAt(0);
    w += c >= 32 && c <= 126 ? (b ? BW : HW)[c - 32] : c === 0xb7 ? 278 : 556;
  }
  return (w * s) / 1000;
};
function lpFit(t, mw, s) {
  if (lpW(t, 0, s) <= mw) return t;
  while (t.length && lpW(t + "...", 0, s) > mw) t = t.slice(0, -1);
  return t + "...";
}
const lpEnc = (t) =>
  String(t)
    .replace(/\u2013/g, "\x96")
    .replace(/\u00B7/g, "\xB7")
    .replace(/\u2212/g, "-")
    .replace(/[^\x00-\xFF]/g, "?")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
function lpPdf(pages) {
  const s = 0.75,
    Hp = LH * s,
    Wp = LW * s,
    f3 = (n) => (+n).toFixed(3),
    col = (h) =>
      [1, 3, 5].map((i) => f3(parseInt(h.slice(i, i + 2), 16) / 255)).join(" ");
  const rr = (x, y, w, h, r) => {
    const x0 = x * s,
      y0 = Hp - (y + h) * s,
      w0 = w * s,
      h0 = h * s,
      r0 = Math.min(r * s, w0 / 2, h0 / 2),
      k = 0.5523 * r0,
      p = [];
    if (r0 <= 0) return `${f3(x0)} ${f3(y0)} ${f3(w0)} ${f3(h0)} re f\n`;
    p.push(
      `${f3(x0 + r0)} ${f3(y0)} m`,
      `${f3(x0 + w0 - r0)} ${f3(y0)} l`,
      `${f3(x0 + w0 - r0 + k)} ${f3(y0)} ${f3(x0 + w0)} ${f3(y0 + r0 - k)} ${f3(x0 + w0)} ${f3(y0 + r0)} c`,
      `${f3(x0 + w0)} ${f3(y0 + h0 - r0)} l`,
      `${f3(x0 + w0)} ${f3(y0 + h0 - r0 + k)} ${f3(x0 + w0 - r0 + k)} ${f3(y0 + h0)} ${f3(x0 + w0 - r0)} ${f3(y0 + h0)} c`,
      `${f3(x0 + r0)} ${f3(y0 + h0)} l`,
      `${f3(x0 + r0 - k)} ${f3(y0 + h0)} ${f3(x0)} ${f3(y0 + h0 - r0 + k)} ${f3(x0)} ${f3(y0 + h0 - r0)} c`,
      `${f3(x0)} ${f3(y0 + r0)} l`,
      `${f3(x0)} ${f3(y0 + r0 - k)} ${f3(x0 + r0 - k)} ${f3(y0)} ${f3(x0 + r0)} ${f3(y0)} c h f`,
    );
    return p.join("\n") + "\n";
  };
  const objs = [];
  const n = pages.length;
  objs[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objs[2] = `<< /Type /Pages /Kids [${pages.map((_, i) => `${6 + 2 * i} 0 R`).join(" ")}] /Count ${n} >>`;
  objs[3] =
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  objs[4] =
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
  objs[5] =
    "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>";
  pages.forEach((pg, i) => {
    let c = "";
    pg.forEach((p) => {
      if (p.k === "r") c += `${col(p.f)} rg\n` + rr(p.x, p.y, p.w, p.h, p.r);
      else {
        const fn = p.f === "serif" ? "/F3" : p.b ? "/F2" : "/F1",
          w = p.a === "r" ? lpW(p.t, p.b, p.s) : 0,
          X = (p.x - w) * s,
          Y = Hp - (p.y + p.s * 0.93) * s;
        c += `${col(p.c)} rg\nBT ${fn} ${f3(p.s * s)} Tf ${f3(X)} ${f3(Y)} Td (${lpEnc(p.t)}) Tj ET\n`;
      }
    });
    objs[6 + 2 * i] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f3(Wp)} ${f3(Hp)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${7 + 2 * i} 0 R >>`;
    objs[7 + 2 * i] = `<< /Length ${c.length} >>\nstream\n${c}endstream`;
  });
  let out = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
  const off = [];
  for (let i = 1; i < objs.length; i++) {
    off[i] = out.length;
    out += `${i} 0 obj\n${objs[i]}\nendobj\n`;
  }
  const xr = out.length;
  out +=
    `xref\n0 ${objs.length}\n0000000000 65535 f \n` +
    off
      .slice(1)
      .map((o) => String(o).padStart(10, "0") + " 00000 n \n")
      .join("") +
    `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`;
  const u = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255;
  return u;
}
/* ---------- XLSX (zip tanpa kompresi) ---------- */
function lpSheet(m) {
  const n = 11 + m.rows.length,
    rg = (c) => `${c}12:${c}${n}`,
    rows = [];
  rows.push([["Laporan Keuangan Saladina", "b"]]);
  rows.push([["Periode"], [m.per]]);
  rows.push([["Jenis laporan"], [m.jen]]);
  rows.push([]);
  rows.push([
    ["RINGKASAN", "h"],
    ["", "h"],
    ["", "h"],
    ["", "h"],
  ]);
  rows.push([
    ["Total pemasukan"],
    [m.pem, "rp", `SUMIF(${rg("B")},"Pesanan",${rg("D")})`],
  ]);
  rows.push([
    ["Total pengeluaran"],
    [m.pen, "rp", `-SUMIF(${rg("B")},"Pengeluaran",${rg("D")})`],
  ]);
  rows.push([["Laba bersih"], [m.laba, "rp", "B6-B7"]]);
  rows.push([
    ["Jumlah pesanan"],
    [m.jml, "int", `COUNTIF(${rg("B")},"Pesanan")`],
  ]);
  rows.push([]);
  rows.push([
    ["TANGGAL", "h"],
    ["JENIS", "h"],
    ["KETERANGAN", "h"],
    ["NOMINAL", "hr"],
  ]);
  m.rows.forEach((r) => rows.push([[r.tgl], [r.j], [r.ket], [r.nom, "tx"]]));
  return rows;
}
const lpCrcT = (() => {
  const t = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
const lpCrc = (b) => {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = lpCrcT[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function lpZip(files) {
  const te = new TextEncoder(),
    parts = [],
    cen = [];
  let off = 0;
  files.forEach(([name, txt]) => {
    const nb = te.encode(name),
      d = te.encode(txt),
      crc = lpCrc(d),
      h = new Uint8Array(30 + nb.length),
      v = new DataView(h.buffer);
    v.setUint32(0, 0x04034b50, true);
    v.setUint16(4, 20, true);
    v.setUint16(6, 0x0800, true);
    v.setUint16(8, 0, true);
    v.setUint16(10, 0, true);
    v.setUint16(12, 0x21, true);
    v.setUint32(14, crc, true);
    v.setUint32(18, d.length, true);
    v.setUint32(22, d.length, true);
    v.setUint16(26, nb.length, true);
    v.setUint16(28, 0, true);
    h.set(nb, 30);
    const c = new Uint8Array(46 + nb.length),
      w = new DataView(c.buffer);
    w.setUint32(0, 0x02014b50, true);
    w.setUint16(4, 20, true);
    w.setUint16(6, 20, true);
    w.setUint16(8, 0x0800, true);
    w.setUint16(10, 0, true);
    w.setUint16(12, 0, true);
    w.setUint16(14, 0x21, true);
    w.setUint32(16, crc, true);
    w.setUint32(20, d.length, true);
    w.setUint32(24, d.length, true);
    w.setUint16(28, nb.length, true);
    w.setUint32(42, off, true);
    c.set(nb, 46);
    parts.push(h, d);
    cen.push(c);
    off += h.length + d.length;
  });
  const cs = cen.reduce((a, c) => a + c.length, 0),
    e = new Uint8Array(22),
    ev = new DataView(e.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cs, true);
  ev.setUint32(16, off, true);
  const all = [...parts, ...cen, e],
    u = new Uint8Array(all.reduce((a, p) => a + p.length, 0));
  let o = 0;
  all.forEach((p) => {
    u.set(p, o);
    o += p.length;
  });
  return u;
}
const lpX = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
function lpXlsx(rows) {
  const ST = { b: 1, h: 2, hr: 3, rp: 4, tx: 5, int: 6 },
    L = "ABCD";
  const sd = rows
    .map(
      (r, i) =>
        `<row r="${i + 1}">${r
          .map((c, j) => {
            const ref = L[j] + (i + 1),
              s = ST[c[1]] ? ` s="${ST[c[1]]}"` : "",
              v = c[0];
            if (typeof v === "number")
              return `<c r="${ref}"${s}>${c[2] ? `<f>${lpX(c[2])}</f>` : ""}<v>${v}</v></c>`;
            if (v === "") return `<c r="${ref}"${s}/>`;
            return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${lpX(v)}</t></is></c>`;
          })
          .join("")}</row>`,
    )
    .join("");
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',
    NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    RL = "http://schemas.openxmlformats.org/package/2006/relationships";
  return lpZip([
    [
      "[Content_Types].xml",
      X +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
    ],
    [
      "_rels/.rels",
      X +
        `<Relationships xmlns="${RL}"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    ],
    [
      "xl/workbook.xml",
      X +
        `<workbook xmlns="${NS}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Laporan" sheetId="1" r:id="rId1"/></sheets><calcPr fullCalcOnLoad="1"/></workbook>`,
    ],
    [
      "xl/_rels/workbook.xml.rels",
      X +
        `<Relationships xmlns="${RL}"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    ],
    [
      "xl/styles.xml",
      X +
        `<styleSheet xmlns="${NS}"><numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;Rp&quot;#,##0"/><numFmt numFmtId="165" formatCode="&quot;+ Rp&quot;#,##0;[Red]&quot;− Rp&quot;#,##0"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font><font><b/><sz val="9"/><color rgb="FF56675D"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF0FDF2"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="right"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="right"/></xf><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="right"/></xf><xf numFmtId="1" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="right"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    ],
    [
      "xl/worksheets/sheet1.xml",
      X +
        `<worksheet xmlns="${NS}"><cols><col min="1" max="1" width="24" customWidth="1"/><col min="2" max="2" width="26" customWidth="1"/><col min="3" max="3" width="52" customWidth="1"/><col min="4" max="4" width="20" customWidth="1"/></cols><sheetData>${sd}</sheetData></worksheet>`,
    ],
  ]);
}
/* ---------- tampilan ---------- */
const lpPrim = (p) =>
  p.k === "r"
    ? `<i style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;background:${p.f};border-radius:${p.r}px"></i>`
    : `<span style="left:${p.x}px;top:${p.y}px;font-size:${p.s}px;font-weight:${p.b ? 800 : 600};color:${p.c};${p.a === "r" ? "transform:translateX(-100%);" : ""}${p.f === "serif" ? "font-family:var(--serif);" : ""}">${esc(p.t)}</span>`;
const lpFmt = (c) =>
  c[1] === "rp"
    ? lpRp(c[0])
    : c[1] === "tx"
      ? lpTx(c[0])
      : c[1] === "int"
        ? String(c[0])
        : String(c[0]);
const lpViewer = (sn) => {
  const bar = (mid) =>
    `<div class="lpb2"><b>${esc(sn.name)}</b>${mid}<a class="btn pri" data-lp="back">Kembali ke Laporan</a></div>`;
  if (sn.kind === "pdf") {
    const pg = lpLayout(sn.m);
    return `<div class="lpv">${bar(`<span id="lp-pg">Halaman 1 / ${pg.length}</span>`)}<div class="lpsc" id="lp-sc">${pg.map((P2) => `<div class="lpa">${P2.map(lpPrim).join("")}</div>`).join("")}</div></div>`;
  }
  const rows = lpSheet(sn.m);
  return `<div class="lpv">${bar("")}<div class="lpg2"><table><colgroup><col style="width:50px"><col style="width:17%"><col style="width:14%"><col style="width:44%"><col></colgroup><thead><tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody>${rows
    .map(
      (r, i) =>
        `<tr><td class="rn">${i + 1}</td>${[0, 1, 2, 3]
          .map((j) => {
            const c = r[j] || [""],
              st = c[1] || "",
              cl =
                (st === "b"
                  ? "b"
                  : st === "h" || st === "hr"
                    ? "h" + (st === "hr" ? " r" : "")
                    : st
                      ? "r"
                      : "") + (st === "tx" && c[0] < 0 ? " m" : "");
            return `<td class="${cl}">${esc(typeof c[0] === "number" ? lpFmt(c) : c[0])}</td>`;
          })
          .join("")}</tr>`,
    )
    .join(
      "",
    )}</tbody></table></div><div class="lptb"><span>Laporan</span></div></div>`;
};
const sfLaporan = () => {
  const l = S.lp,
    d = l.d,
    a = l.a,
    c = lpCalc(a),
    empty = !c.rows.length;
  const PS = 10,
    pages = Math.max(1, Math.ceil(c.rows.length / PS));
  if (l.pg > pages) l.pg = pages;
  const V = c.rows.slice((l.pg - 1) * PS, l.pg * PS);
  const pct = c.prev > 0 ? Math.round(((c.pem - c.prev) / c.prev) * 100) : null;
  const s1 =
    (!c.pem && !c.rows.length) || !c.pem
      ? "Belum ada transaksi"
      : pct === null
        ? "Belum ada pembanding"
        : `${pct >= 0 ? "+" : "−"}${Math.abs(pct)}% dari periode lalu`;
  const card = (lb, ic1, cl, v, sub, ico, cls) =>
    `<div class="sfc xc"><div class="xh"><span>${lb}</span><i class="xi ${cl}">${ic(ic1, 20)}</i></div><b>${v}</b><small class="${cls}">${ic(ico, 16)}${sub}</small></div>`;
  const dBox = (id, v) =>
    `<label class="lpd">${ic("cal", 18)}<span>${v ? xDate(v) : "Pilih tanggal"}</span><input type="date" id="${id}" value="${v}"></label>`;
  const filter = `<div class="lpf"><div class="gs"><div class="lpg"><span>Tanggal mulai</span>${dBox("lp-s", d.s)}</div><div class="lpg"><span>Tanggal selesai</span>${dBox("lp-e", d.e)}</div><div class="lpg"><span>Jenis laporan</span><div class="seg">${Object.keys(
    JL,
  )
    .map(
      (k) =>
        `<a class="${d.j === k ? "on" : ""}" data-lp="seg|${k}">${JL[k]}</a>`,
    )
    .join(
      "",
    )}</div></div></div><a class="btn dark" data-lp="apply">Terapkan Filter</a></div>${l.err ? `<p class="lperr">${l.err}</p>` : ""}`;
  const cards = `<div class="xg3">${card("Total Pemasukan", "trend", "c2", rp(c.pem), s1, pct !== null && pct < 0 && c.pem ? "trendd" : "trend", "")}${card("Total Pengeluaran", "wallet", "c1", rp(c.pen), `${c.ne} catatan`, "trend", "rd")}${card("Jumlah Pesanan", "clip", "c4", c.jml, `Rata-rata ${Math.round(c.jml / c.n)} per hari`, "trend", "")}</div>`;
  let body;
  if (empty)
    body = `<div class="lpe"><div class="ei2">${ic("clip", 40)}</div><h3>Tidak ada data transaksi pada rentang tanggal yang dipilih.</h3><p>Ubah rentang tanggal atau jenis laporan, lalu terapkan filter lagi.</p><a class="btn out l" data-lp="reset">Atur Ulang Filter</a></div>`;
  else {
    const vals = c.days.map((x) => [c.inc[x] || 0, c.ex[x] || 0]),
      mx = Math.max(1, ...vals.flat()) * 1.15,
      st = Math.ceil(c.n / 12);
    const chart = `<div class="sfc"><div class="lph"><div><h2>Pemasukan vs Pengeluaran</h2><p class="lps">Per hari, ${lpRangeL(a.s, a.e)} (dalam ribu rupiah)</p></div><div class="lpl"><span><i style="background:#39db4a"></i>Pemasukan</span><span><i style="background:#ff7a59"></i>Pengeluaran</span></div></div><div class="lpp">${[0, 25, 50, 75, 100].map((p) => `<u style="bottom:${p}%"></u>`).join("")}<div class="lpbs">${c.days.map((x, i) => `<div class="lpdy" title="${+x.slice(8)} ${BL[+x.slice(5, 7) - 1]}: pemasukan ${rp(vals[i][0])} · pengeluaran ${rp(vals[i][1])}"><i style="height:${(vals[i][0] / mx) * 100}%;background:#39db4a"></i><i style="height:${(vals[i][1] / mx) * 100}%;background:#ff7a59"></i></div>`).join("")}</div></div><div class="lpx">${c.days.map((x, i) => `<span>${i % st === 0 ? `${+x.slice(8)} ${BL[+x.slice(5, 7) - 1]}` : ""}</span>`).join("")}</div></div>`;
    const comp = `<div class="sfc"><h2>Komposisi Pengeluaran</h2>${c.comp.length ? `<div class="lpk">${c.comp.map((k) => `<div><div class="t"><b>${k.n}</b><em>${rp(k.v)} · ${k.p}%</em></div><div class="tr"><i style="width:${k.p}%;background:${LCOL[k.k] || "#39db4a"}"></i></div></div>`).join("")}</div>` : `<p class="lps" style="margin-top:20px;font-size:12px">${a.j === "pesanan" ? "Tidak ada pengeluaran pada jenis laporan ini." : "Tidak ada pengeluaran pada periode ini."}</p>`}</div>`;
    const tbl = `<div class="lpsh"><h2>Riwayat Transaksi</h2><span>Mengikuti filter di atas · siap diekspor</span></div><div class="lpt"><div class="r h"><span>TANGGAL</span><span>JENIS</span><span>KETERANGAN</span><span>NOMINAL</span></div>${V.map((r) => `<div class="r"><span>${xDate(r.tgl)}</span><span><i class="lpj ${r.nom < 0 ? "out" : "in"}">${r.j}</i></span><span>${esc(r.ket)}</span><b class="lpn${r.nom < 0 ? " m" : ""}">${lpTx(r.nom)}</b></div>`).join("")}</div><div class="prf"><span>Menampilkan ${(l.pg - 1) * PS + 1}–${(l.pg - 1) * PS + V.length} dari ${c.rows.length} transaksi</span><div class="pgs">${Array.from({ length: pages }, (_, i) => `<a class="pgb${i + 1 === l.pg ? " on" : ""}" data-lp="pg|${i + 1}">${i + 1}</a>`).join("")}</div></div>`;
    body = `<div class="lpc">${chart}${comp}</div>${tbl}`;
  }
  let ov = "";
  if (l.exp) {
    const k = l.exp,
      m = lpModel(c),
      R = [
        ["Nama file", lpName(a, k)],
        ["Format", k === "pdf" ? "PDF (.pdf)" : "Excel (.xlsx)"],
        ["Periode", m.per],
        ["Jenis laporan", m.jen],
        ["Total pemasukan", lpRp(m.pem)],
        ["Total pengeluaran", lpRp(m.pen)],
        ["Laba bersih", lpRp(m.laba)],
        ["Jumlah pesanan", `${m.jml} pesanan`],
      ];
    if (k !== "pdf") R.push(["Isi file", "Ringkasan dan riwayat transaksi"]);
    ov = `<div class="ovl"><div class="xdl"><div class="xhd"><span class="xic">${ic("download", 24)}</span><div><h3>Ekspor Laporan ${k === "pdf" ? "PDF" : "Excel"}</h3><p>Periksa ringkasan sebelum mengunduh.</p></div></div><div class="xrs">${R.map((r) => `<div><span>${r[0]}</span><b>${esc(r[1])}</b></div>`).join("")}</div><div class="xft"><a class="btn out l" data-lp="xno">Batal</a><a class="btn pri l" data-lp="dl">Unduh ${k === "pdf" ? "PDF" : "Excel"}</a></div></div></div>`;
  }
  if (l.done && l.snap)
    ov += `<div class="ovl"><div class="dlg"><div class="okc">${ic("check", 30, 3)}</div><h3>Unduhan ${l.done === "pdf" ? "PDF" : "Excel"} Berhasil</h3><p>${esc(l.snap.name)} sudah tersimpan di perangkatmu. Mau melihat hasilnya?</p><div class="dr"><a class="btn out l" data-lp="tutup">Tutup</a><a class="btn pri l" data-lp="lihat">Lihat Hasil</a></div></div></div>`;
  if (l.view && l.snap) ov += lpViewer(l.snap);
  return (
    spHd(
      "Laporan",
      "Rekap pemasukan, pengeluaran, dan riwayat transaksi berdasarkan periode.",
      `<a class="btn out" data-lp="ex|pdf">Ekspor PDF</a><a class="btn pri" data-lp="ex|xlsx">Ekspor Excel</a>`,
    ) +
    filter +
    cards +
    body +
    ov
  );
};
const _scr6 = SCREEN.staf;
SCREEN.staf = (a) =>
  a === "laporan" ? sfShell("laporan", sfLaporan()) : _scr6(a);
function lpAfter() {
  const sc = document.getElementById("lp-sc"),
    lb = document.getElementById("lp-pg");
  if (!sc || !lb) return;
  const f = () => {
    const ps = [...sc.querySelectorAll(".lpa")];
    let cur = 1;
    ps.forEach((p, i) => {
      if (p.offsetTop - sc.offsetTop - sc.scrollTop < sc.clientHeight / 2)
        cur = i + 1;
    });
    lb.textContent = `Halaman ${cur} / ${ps.length}`;
  };
  sc.onscroll = f;
}
const _render7 = render;
render = function (keep) {
  const [r, a] = (location.hash || "#beranda").slice(1).split("/");
  if (r === "staf" && !keep && a === "laporan")
    Object.assign(S.lp, { err: "", exp: "", done: "", view: "", snap: null });
  _render7(keep);
  lpAfter();
};
function lpDownload(kind) {
  const l = S.lp,
    c = lpCalc(l.a),
    m = lpModel(c),
    name = lpName(l.a, kind);
  try {
    const bytes = kind === "pdf" ? lpPdf(lpLayout(m)) : lpXlsx(lpSheet(m)),
      blob = new Blob([bytes], {
        type:
          kind === "pdf"
            ? "application/pdf"
            : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      u = URL.createObjectURL(blob),
      el = document.createElement("a");
    el.href = u;
    el.download = name;
    document.body.appendChild(el);
    el.click();
    el.remove();
    setTimeout(() => URL.revokeObjectURL(u), 5000);
    l.snap = { kind, name, m };
    l.exp = "";
    l.done = kind;
    render(true);
  } catch (err) {
    l.exp = "";
    render(true);
    toast("Gagal Mengunduh");
  }
}
document.addEventListener(
  "click",
  (e) => {
    const t = e.target,
      di = t.closest && t.closest(".lpd input");
    if (di && di.showPicker) {
      try {
        di.showPicker();
      } catch (_) {}
    }
    const l = S.lp,
      x = t.closest("[data-lp]");
    if ((l.exp || l.done) && t.classList && t.classList.contains("ovl")) {
      e.stopPropagation();
      l.exp = "";
      l.done = "";
      return render(true);
    }
    if (!x) return;
    e.stopPropagation();
    const [k, v] = x.dataset.lp.split("|");
    if (k === "seg") {
      l.d.j = v;
      render(true);
    } else if (k === "apply") {
      const d = l.d;
      if (!d.s || !d.e) l.err = "Tanggal mulai dan selesai wajib diisi.";
      else if (d.s > d.e)
        l.err = "Tanggal mulai tidak boleh setelah tanggal selesai.";
      else if (dDiff(d.s, d.e) > 365)
        l.err = "Rentang tanggal maksimal 366 hari.";
      else {
        l.a = { ...d };
        l.pg = 1;
        l.err = "";
      }
      render(true);
    } else if (k === "reset") {
      l.d = lpDef();
      l.a = lpDef();
      l.pg = 1;
      l.err = "";
      render(true);
    } else if (k === "pg") {
      l.pg = +v;
      render(true);
    } else if (k === "ex") {
      if (!lpCalc(l.a).rows.length) {
        toast("Tidak Ada Data untuk Diekspor");
        return;
      }
      l.exp = v;
      render(true);
    } else if (k === "xno") {
      l.exp = "";
      render(true);
    } else if (k === "dl") lpDownload(l.exp);
    else if (k === "tutup") {
      l.done = "";
      render(true);
    } else if (k === "lihat") {
      l.view = l.done;
      l.done = "";
      render(true);
    } else if (k === "back") {
      l.view = "";
      render(true);
    }
  },
  true,
);
document.addEventListener("change", (e) => {
  const id = e.target.id;
  if (id === "lp-s" || id === "lp-e") {
    S.lp.d[id === "lp-s" ? "s" : "e"] = e.target.value;
    S.lp.err = "";
    render(true);
  }
});
addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const l = S.lp;
  if (l.view) {
    l.view = "";
    render(true);
  } else if (l.done || l.exp) {
    l.done = "";
    l.exp = "";
    render(true);
  }
});
render();
