"use client";

import { useState } from "react";

const fmt = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

const num = (v) => parseFloat(v) || 0;

// ── Tab 1: Harga Jual & Margin ─────────────────────────────────────────────────
function HargaJualCalc() {
  const [f, setF] = useState({ modal: "", margin: "", overhead: "" });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const modal = num(f.modal);
  const margin = num(f.margin);
  const overhead = num(f.overhead);

  const totalModal = modal + overhead;
  const hargaJual = totalModal > 0 && margin > 0
    ? totalModal / (1 - margin / 100)
    : 0;
  const keuntungan = hargaJual - totalModal;

  return (
    <div>
      <p style={descSt}>Hitung harga jual ideal berdasarkan modal, biaya overhead, dan target margin keuntungan.</p>

      <div style={gridSt}>
        <div style={fieldSt}>
          <label style={labelSt}>Harga Modal / HPP (Rp)</label>
          <input style={inputSt} type="number" placeholder="0" value={f.modal}
            onChange={e => set("modal", e.target.value)} />
          <span style={hintSt}>Biaya produksi per unit</span>
        </div>
        <div style={fieldSt}>
          <label style={labelSt}>Biaya Overhead per Unit (Rp)</label>
          <input style={inputSt} type="number" placeholder="0" value={f.overhead}
            onChange={e => set("overhead", e.target.value)} />
          <span style={hintSt}>Sewa, listrik, dll dibagi per produk</span>
        </div>
        <div style={fieldSt}>
          <label style={labelSt}>Target Margin (%)</label>
          <input style={inputSt} type="number" placeholder="30" min="1" max="99" value={f.margin}
            onChange={e => set("margin", e.target.value)} />
          <span style={hintSt}>Persentase keuntungan yang diinginkan</span>
        </div>
      </div>

      {hargaJual > 0 && (
        <div style={resultBox("#f0faf5", "#c3e9d7")}>
          <div style={resultGrid}>
            <ResultItem label="Total Modal" value={fmt(totalModal)} color="#666" />
            <ResultItem label="Harga Jual" value={fmt(hargaJual)} color="#1a1a1a" big />
            <ResultItem label="Keuntungan / Unit" value={fmt(keuntungan)} color="#2a9d6f" />
            <ResultItem label="Margin Aktual" value={`${margin}%`} color="#2a9d6f" />
          </div>
          <div style={{ marginTop: 16, padding: "12px 16px", background: "#fff", borderRadius: 10, fontSize: 13, color: "#555", lineHeight: 1.6 }}>
            💡 Untuk margin <strong>{margin}%</strong>, jual produk ini minimal <strong>{fmt(Math.ceil(hargaJual / 100) * 100)}</strong> per unit.
          </div>
        </div>
      )}
    </div>
  );
}

// ── Tab 2: BEP ────────────────────────────────────────────────────────────────
function BEPCalc() {
  const [f, setF] = useState({ biayaTetap: "", hargaJual: "", biayaVariabel: "" });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const biayaTetap = num(f.biayaTetap);
  const hargaJual = num(f.hargaJual);
  const biayaVariabel = num(f.biayaVariabel);

  const kontribusiMargin = hargaJual - biayaVariabel;
  const bepUnit = kontribusiMargin > 0 ? Math.ceil(biayaTetap / kontribusiMargin) : 0;
  const bepRupiah = bepUnit * hargaJual;
  const valid = hargaJual > biayaVariabel && biayaTetap > 0;

  return (
    <div>
      <p style={descSt}>Hitung titik impas (BEP) — berapa unit yang harus terjual agar bisnis tidak rugi.</p>

      <div style={gridSt}>
        <div style={fieldSt}>
          <label style={labelSt}>Biaya Tetap / Bulan (Rp)</label>
          <input style={inputSt} type="number" placeholder="0" value={f.biayaTetap}
            onChange={e => set("biayaTetap", e.target.value)} />
          <span style={hintSt}>Sewa, gaji, listrik, cicilan</span>
        </div>
        <div style={fieldSt}>
          <label style={labelSt}>Harga Jual per Unit (Rp)</label>
          <input style={inputSt} type="number" placeholder="0" value={f.hargaJual}
            onChange={e => set("hargaJual", e.target.value)} />
        </div>
        <div style={fieldSt}>
          <label style={labelSt}>Biaya Variabel per Unit (Rp)</label>
          <input style={inputSt} type="number" placeholder="0" value={f.biayaVariabel}
            onChange={e => set("biayaVariabel", e.target.value)} />
          <span style={hintSt}>Modal bahan baku per unit</span>
        </div>
      </div>

      {!valid && f.hargaJual && f.biayaVariabel && hargaJual <= biayaVariabel && (
        <div style={resultBox("#fff4f4", "#ffd5d5")}>
          <p style={{ fontSize: 14, color: "#e05a5a", fontWeight: 600 }}>
            ⚠️ Harga jual harus lebih besar dari biaya variabel per unit!
          </p>
        </div>
      )}

      {valid && bepUnit > 0 && (
        <div style={resultBox("#f0faf5", "#c3e9d7")}>
          <div style={resultGrid}>
            <ResultItem label="Kontribusi Margin" value={fmt(kontribusiMargin)} color="#555" />
            <ResultItem label="BEP (Unit)" value={`${bepUnit} unit`} color="#1a1a1a" big />
            <ResultItem label="BEP (Rupiah)" value={fmt(bepRupiah)} color="#2a9d6f" />
          </div>
          <div style={{ marginTop: 16, padding: "12px 16px", background: "#fff", borderRadius: 10, fontSize: 13, color: "#555", lineHeight: 1.6 }}>
            💡 Kamu harus menjual minimal <strong>{bepUnit} unit</strong> ({fmt(bepRupiah)}) per bulan agar tidak rugi.
            Setiap unit di atas itu adalah keuntungan murni <strong>{fmt(kontribusiMargin)}</strong>.
          </div>
        </div>
      )}
    </div>
  );
}

// ── Tab 3: Estimasi Keuntungan Bulanan ────────────────────────────────────────
function EstimasiCalc() {
  const [f, setF] = useState({ hargaJual: "", modal: "", unitPerHari: "", hariBuka: "26", overhead: "" });
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const hargaJual = num(f.hargaJual);
  const modal = num(f.modal);
  const unitPerHari = num(f.unitPerHari);
  const hariBuka = num(f.hariBuka);
  const overhead = num(f.overhead);

  const unitPerBulan = unitPerHari * hariBuka;
  const totalPemasukan = hargaJual * unitPerBulan;
  const totalModal = modal * unitPerBulan;
  const profitKotor = totalPemasukan - totalModal;
  const profitBersih = profitKotor - overhead;
  const marginBersih = totalPemasukan > 0 ? ((profitBersih / totalPemasukan) * 100).toFixed(1) : 0;
  const valid = hargaJual > 0 && modal > 0 && unitPerHari > 0;

  // proyeksi 3 skenario
  const skenario = valid ? [
    { label: "Pesimis (70%)", unit: Math.round(unitPerBulan * 0.7), color: "#e05a5a" },
    { label: "Normal (100%)", unit: unitPerBulan, color: "#2a9d6f" },
    { label: "Optimis (130%)", unit: Math.round(unitPerBulan * 1.3), color: "#1a1a1a" },
  ].map(s => ({
    ...s,
    profit: (hargaJual - modal) * s.unit - overhead,
  })) : [];

  return (
    <div>
      <p style={descSt}>Estimasi keuntungan per bulan berdasarkan target penjualan harian.</p>

      <div style={gridSt}>
        <div style={fieldSt}>
          <label style={labelSt}>Harga Jual per Unit (Rp)</label>
          <input style={inputSt} type="number" placeholder="0" value={f.hargaJual}
            onChange={e => set("hargaJual", e.target.value)} />
        </div>
        <div style={fieldSt}>
          <label style={labelSt}>Modal / HPP per Unit (Rp)</label>
          <input style={inputSt} type="number" placeholder="0" value={f.modal}
            onChange={e => set("modal", e.target.value)} />
        </div>
        <div style={fieldSt}>
          <label style={labelSt}>Target Jual per Hari (unit)</label>
          <input style={inputSt} type="number" placeholder="10" value={f.unitPerHari}
            onChange={e => set("unitPerHari", e.target.value)} />
        </div>
        <div style={fieldSt}>
          <label style={labelSt}>Hari Buka per Bulan</label>
          <input style={inputSt} type="number" placeholder="26" max="31" value={f.hariBuka}
            onChange={e => set("hariBuka", e.target.value)} />
        </div>
        <div style={{ ...fieldSt, gridColumn: "1 / -1" }}>
          <label style={labelSt}>Biaya Tetap / Bulan (Rp)</label>
          <input style={inputSt} type="number" placeholder="0" value={f.overhead}
            onChange={e => set("overhead", e.target.value)} />
          <span style={hintSt}>Sewa, gaji, listrik, dll.</span>
        </div>
      </div>

      {valid && (
        <>
          <div style={resultBox("#f0faf5", "#c3e9d7")}>
            <div style={resultGrid}>
              <ResultItem label="Total Unit/Bulan" value={`${unitPerBulan} unit`} color="#555" />
              <ResultItem label="Total Pemasukan" value={fmt(totalPemasukan)} color="#1a1a1a" />
              <ResultItem label="Total Modal" value={fmt(totalModal)} color="#e05a5a" />
              <ResultItem label="Profit Kotor" value={fmt(profitKotor)} color="#555" />
              <ResultItem label="Profit Bersih" value={fmt(profitBersih)} color={profitBersih >= 0 ? "#2a9d6f" : "#e05a5a"} big />
              <ResultItem label="Margin Bersih" value={`${marginBersih}%`} color={profitBersih >= 0 ? "#2a9d6f" : "#e05a5a"} />
            </div>
          </div>

          {/* proyeksi skenario */}
          <p style={{ fontSize: 12, fontWeight: 700, color: "#bbb", textTransform: "uppercase", letterSpacing: "0.08em", margin: "20px 0 10px" }}>Proyeksi 3 Skenario</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
            {skenario.map(s => (
              <div key={s.label} style={{ background: "#fff", border: "1px solid #ebebeb", borderRadius: 12, padding: "16px 14px", textAlign: "center" }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: "#bbb", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>{s.label}</p>
                <p style={{ fontSize: 12, color: "#aaa", marginBottom: 8 }}>{s.unit} unit</p>
                <p style={{ fontSize: 16, fontWeight: 700, color: s.profit >= 0 ? s.color : "#e05a5a" }}>{fmt(s.profit)}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ── shared components ──────────────────────────────────────────────────────────
function ResultItem({ label, value, color, big }) {
  return (
    <div style={{ background: "#fff", borderRadius: 10, padding: "12px 14px" }}>
      <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#bbb", textTransform: "uppercase", letterSpacing: "0.07em" }}>{label}</p>
      <p style={{ margin: "6px 0 0", fontSize: big ? 20 : 15, fontWeight: 700, color }}>{value}</p>
    </div>
  );
}

// ── styles ─────────────────────────────────────────────────────────────────────
const descSt = { fontSize: 13, color: "#999", marginBottom: 24, lineHeight: 1.6 };
const gridSt = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14, marginBottom: 20 };
const fieldSt = {};
const labelSt = { display: "block", fontSize: 11, fontWeight: 700, color: "#888", letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 7 };
const inputSt = { width: "100%", padding: "11px 14px", border: "1.5px solid #e8e8e8", borderRadius: 10, fontSize: 14, fontFamily: "'DM Sans',sans-serif", color: "#1a1a1a", background: "#fff", outline: "none" };
const hintSt = { display: "block", fontSize: 11, color: "#ccc", marginTop: 5 };
const resultGrid = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10 };
const resultBox = (bg, border) => ({ background: bg, border: `1px solid ${border}`, borderRadius: 14, padding: "20px 18px", marginTop: 4 });

// ── Main Page ──────────────────────────────────────────────────────────────────
const TABS = [
  { id: "harga", label: "💰 Harga Jual", component: HargaJualCalc },
  { id: "bep", label: "⚖️ BEP", component: BEPCalc },
  { id: "estimasi", label: "📈 Estimasi Bulanan", component: EstimasiCalc },
];

export default function CalculatorPage() {
  const [activeTab, setActiveTab] = useState("harga");
  const ActiveComp = TABS.find(t => t.id === activeTab)?.component;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        * { box-sizing:border-box; margin:0; padding:0; }
        body { font-family:'DM Sans',sans-serif; }
        input:focus { border-color: #1a1a1a !important; }
        input[type=number]::-webkit-inner-spin-button { opacity: 0.4; }

        .page { min-height:100vh; background:#f7f7f5; font-family:'DM Sans',sans-serif; }
        .inner { max-width:760px; margin:0 auto; padding:36px 24px 60px; }

        .hdr { margin-bottom:28px; animation:fadeUp 0.4s ease both; }
        .title { font-family:'Playfair Display',serif; font-size:26px; font-weight:700; color:#1a1a1a; }
        .sub { font-size:13px; color:#bbb; margin-top:4px; }

        .tabs { display:flex; gap:8px; margin-bottom:24px; animation:fadeUp 0.4s ease 0.05s both; flex-wrap:wrap; }
        .tab { padding:9px 18px; border-radius:10px; font-size:13px; font-weight:600; cursor:pointer; border:1.5px solid #e8e8e8; background:#fff; color:#999; font-family:'DM Sans',sans-serif; transition:all 0.15s; }
        .tab.active { background:#1a1a1a; color:#fff; border-color:#1a1a1a; }

        .card { background:#fff; border:1px solid #ebebeb; border-radius:16px; padding:28px 26px; animation:fadeUp 0.4s ease 0.1s both; }

        @media (max-width:480px) {
          .inner { padding:24px 16px 40px; }
          .card { padding:20px 16px; }
        }
      `}</style>

      <div className="page">
        <div className="inner">
          <div className="hdr">
            <h1 className="title">Kalkulator Bisnis</h1>
            <p className="sub">Hitung harga jual, BEP, dan estimasi keuntungan bisnismu</p>
          </div>

          <div className="tabs">
            {TABS.map(t => (
              <button key={t.id} className={`tab${activeTab === t.id ? " active" : ""}`} onClick={() => setActiveTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>

          <div className="card">
            {ActiveComp && <ActiveComp />}
          </div>
        </div>
      </div>
    </>
  );
}