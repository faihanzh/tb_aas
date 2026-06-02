"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// ── helpers ────────────────────────────────────────────────────────────────────
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const fmt = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

const pct = (val, total) =>
  total > 0 ? Math.round((val / total) * 100) : 0;

// ── sub-components ─────────────────────────────────────────────────────────────
function SummaryCard({ label, value, color, sub, delay }) {
  return (
    <div style={{
      background: "#fff",
      border: "1px solid #ebebeb",
      borderRadius: 14,
      padding: "22px 26px",
      flex: 1,
      minWidth: 160,
      animation: `fadeUp 0.45s ease both`,
      animationDelay: delay,
    }}>
      <p style={{ margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#bbb" }}>{label}</p>
      <p style={{ margin: "10px 0 4px", fontSize: 24, fontWeight: 700, color, letterSpacing: "-0.5px", lineHeight: 1 }}>{fmt(value)}</p>
      {sub && <p style={{ margin: 0, fontSize: 12, color: "#bbb" }}>{sub}</p>}
    </div>
  );
}

function BarChart({ data }) {
  const max = Math.max(...data.flatMap((d) => [Number(d.pemasukan), Number(d.pengeluaran)]), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 130, paddingBottom: 2 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div style={{ width: "100%", display: "flex", gap: 3, alignItems: "flex-end", height: 108 }}>
            <div style={{
              flex: 1,
              height: `${pct(Number(d.pemasukan), max)}%`,
              background: "#1a1a1a",
              borderRadius: "4px 4px 0 0",
              minHeight: 4,
              transition: "height 0.6s ease",
            }} title={`Pemasukan: ${fmt(d.pemasukan)}`} />
            <div style={{
              flex: 1,
              height: `${pct(Number(d.pengeluaran), max)}%`,
              background: "#e8e8e8",
              borderRadius: "4px 4px 0 0",
              minHeight: 4,
              transition: "height 0.6s ease",
            }} title={`Pengeluaran: ${fmt(d.pengeluaran)}`} />
          </div>
          <span style={{ fontSize: 10, color: "#bbb", fontWeight: 600, whiteSpace: "nowrap" }}>{d.bulan}</span>
        </div>
      ))}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div style={{ background: "#fff", border: "1px solid #ebebeb", borderRadius: 14, padding: "22px 26px", flex: 1, minWidth: 160 }}>
      <div style={{ height: 11, width: 80, background: "#f0f0f0", borderRadius: 4, marginBottom: 12 }} />
      <div style={{ height: 28, width: 140, background: "#f0f0f0", borderRadius: 6 }} />
    </div>
  );
}

// ── main page ──────────────────────────────────────────────────────────────────
const PERIODS = [
  { label: "Hari ini", value: "today" },
  { label: "7 Hari", value: "week" },
  { label: "Bulan ini", value: "month" },
  { label: "Tahun ini", value: "year" },
];

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [period, setPeriod] = useState("month");
  const [data, setData] = useState(null);
  const [recentSales, setRecentSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Auth guard
  useEffect(() => {
    const token = localStorage.getItem("token");
    const stored = localStorage.getItem("user");
    if (!token) { router.push("/login"); return; }
 if (stored && stored !== "undefined") setUser(JSON.parse(stored));
  }, [router]);

  const fetchData = useCallback(async () => {
    const token = localStorage.getItem("token");
    setLoading(true);
    setError("");
    try {
      const [summaryRes, salesRes] = await Promise.all([
        fetch(`${API}/sales/summary?period=${period}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API}/sales?limit=5`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (summaryRes.status === 401 || salesRes.status === 401) {
        localStorage.clear();
        router.push("/login");
        return;
      }

      const summaryJson = await summaryRes.json();
      const salesJson = await salesRes.json();

      if (summaryJson.success) setData(summaryJson.data);
      if (salesJson.success) setRecentSales(salesJson.data);
    } catch {
      setError("Gagal memuat data. Periksa koneksi atau server.");
    } finally {
      setLoading(false);
    }
  }, [period, router]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const summary = data?.summary;
  const monthly = data?.monthly_trend || [];
  const topProducts = data?.top_products || [];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;600;700&display=swap');

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        .shimmer {
          background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
          background-size: 400px 100%;
          animation: shimmer 1.4s infinite;
          border-radius: 6px;
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'DM Sans', sans-serif; }

        .dash-wrap {
          min-height: 100vh;
          background: #f7f7f5;
          font-family: 'DM Sans', sans-serif;
        }
        .dash-inner {
          max-width: 1080px;
          margin: 0 auto;
          padding: 36px 24px 60px;
        }

        /* header */
        .dash-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 28px;
          animation: fadeUp 0.4s ease both;
        }
        .dash-greeting {
          font-size: 13px;
          color: #bbb;
          font-weight: 500;
          margin-bottom: 4px;
        }
        .dash-title {
          font-family: 'Playfair Display', serif;
          font-size: 26px;
          font-weight: 700;
          color: #1a1a1a;
          letter-spacing: -0.3px;
        }
        .btn-new {
          background: #1a1a1a;
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          padding: 10px 20px;
          border-radius: 10px;
          text-decoration: none;
          font-family: 'DM Sans', sans-serif;
          letter-spacing: 0.02em;
          white-space: nowrap;
        }

        /* period tabs */
        .period-tabs {
          display: flex;
          gap: 6px;
          margin-bottom: 20px;
          animation: fadeUp 0.4s ease 0.05s both;
        }
        .tab {
          padding: 7px 16px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
          font-family: 'DM Sans', sans-serif;
          cursor: pointer;
          border: 1.5px solid transparent;
          transition: all 0.15s;
          background: #fff;
          color: #999;
          border-color: #ebebeb;
        }
        .tab.active {
          background: #1a1a1a;
          color: #fff;
          border-color: #1a1a1a;
        }

        /* summary cards */
        .cards-row {
          display: flex;
          gap: 14px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        /* error */
        .err-box {
          background: #fff4f4;
          border: 1px solid #ffd5d5;
          color: #c0392b;
          padding: 14px 18px;
          border-radius: 12px;
          font-size: 14px;
          margin-bottom: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .err-retry {
          background: none;
          border: 1px solid #e05a5a;
          color: #e05a5a;
          padding: 5px 14px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
        }

        /* chart + top products row */
        .mid-row {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 16px;
          margin-bottom: 20px;
        }
        @media (max-width: 760px) { .mid-row { grid-template-columns: 1fr; } }

        .panel {
          background: #fff;
          border: 1px solid #ebebeb;
          border-radius: 14px;
          padding: 22px 24px;
        }
        .panel-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 20px;
        }
        .panel-title {
          font-size: 14px;
          font-weight: 700;
          color: #1a1a1a;
        }
        .panel-sub {
          font-size: 12px;
          color: #bbb;
          margin-top: 2px;
        }
        .legend {
          display: flex;
          gap: 14px;
        }
        .legend-item {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 11px;
          color: #999;
          font-weight: 600;
        }
        .legend-dot {
          width: 9px; height: 9px;
          border-radius: 2px;
        }

        /* top products */
        .top-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 0;
          border-bottom: 1px solid #f5f5f5;
        }
        .top-item:last-child { border-bottom: none; }
        .top-rank {
          font-size: 11px;
          font-weight: 700;
          color: #ddd;
          width: 20px;
        }
        .top-name {
          font-size: 13px;
          color: #333;
          font-weight: 500;
          flex: 1;
          margin: 0 10px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .top-qty {
          font-size: 12px;
          color: #bbb;
          white-space: nowrap;
        }
        .top-profit {
          font-size: 13px;
          font-weight: 700;
          color: #2a9d6f;
          white-space: nowrap;
          margin-left: 10px;
        }

        /* recent sales table */
        .table-wrap {
          background: #fff;
          border: 1px solid #ebebeb;
          border-radius: 14px;
          overflow: hidden;
          animation: fadeUp 0.45s ease 0.2s both;
        }
        .table-head {
          padding: 18px 24px 14px;
          border-bottom: 1px solid #f4f4f4;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        table { width: 100%; border-collapse: collapse; }
        thead tr { background: #fafafa; }
        th {
          padding: 9px 22px;
          text-align: left;
          font-size: 10px;
          font-weight: 700;
          color: #bbb;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }
        th:last-child { text-align: right; }
        td {
          padding: 13px 22px;
          font-size: 13px;
          color: #444;
          border-top: 1px solid #f5f5f5;
        }
        td:last-child { text-align: right; }
        tbody tr:hover td { background: #fafafa; }

        .badge {
          display: inline-block;
          padding: 2px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
        }
        .badge-profit { background: #f0faf5; color: #2a9d6f; }
        .badge-loss   { background: #fff4f4; color: #e05a5a; }

        .empty-state {
          padding: 40px 24px;
          text-align: center;
          color: #ccc;
          font-size: 14px;
        }
        .empty-state a {
          color: #1a1a1a;
          font-weight: 600;
          text-decoration: none;
        }
      `}</style>

      <div className="dash-wrap">
        <div className="dash-inner">

          {/* header */}
          <div className="dash-header">
            <div>
              <p className="dash-greeting">Halo, {user?.username || "Pengguna"} 👋</p>
              <h1 className="dash-title">Dashboard</h1>
            </div>
            <Link href="/sales/new" className="btn-new">+ Catat Penjualan</Link>
          </div>

          {/* period tabs */}
          <div className="period-tabs">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                className={`tab${period === p.value ? " active" : ""}`}
                onClick={() => setPeriod(p.value)}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* error */}
          {error && (
            <div className="err-box">
              <span>{error}</span>
              <button className="err-retry" onClick={fetchData}>Coba lagi</button>
            </div>
          )}

          {/* summary cards */}
          <div className="cards-row">
            {loading ? (
              [1, 2, 3].map((i) => <SkeletonCard key={i} />)
            ) : (
              <>
                <SummaryCard label="Total Pemasukan" value={summary?.total_pemasukan} color="#1a1a1a" sub={`${summary?.total_transaksi || 0} transaksi`} delay="0.1s" />
                <SummaryCard label="Total Pengeluaran" value={summary?.total_pengeluaran} color="#e05a5a" sub="Modal terkumpul" delay="0.15s" />
                <SummaryCard label="Profit Bersih" value={summary?.total_profit} color="#2a9d6f" sub={Number(summary?.total_profit) >= 0 ? "Untung 🎉" : "Rugi"} delay="0.2s" />
              </>
            )}
          </div>

          {/* chart + top products */}
          <div className="mid-row">
            {/* bar chart */}
            <div className="panel" style={{ animation: "fadeUp 0.45s ease 0.15s both" }}>
              <div className="panel-head">
                <div>
                  <p className="panel-title">Tren 6 Bulan</p>
                  <p className="panel-sub">Pemasukan vs Pengeluaran</p>
                </div>
                <div className="legend">
                  <div className="legend-item"><div className="legend-dot" style={{ background: "#1a1a1a" }} />Masuk</div>
                  <div className="legend-item"><div className="legend-dot" style={{ background: "#e8e8e8", border: "1px solid #ddd" }} />Keluar</div>
                </div>
              </div>
              {loading ? (
                <div className="shimmer" style={{ height: 130 }} />
              ) : monthly.length > 0 ? (
                <BarChart data={monthly} />
              ) : (
                <div style={{ height: 130, display: "flex", alignItems: "center", justifyContent: "center", color: "#ddd", fontSize: 13 }}>
                  Belum ada data transaksi
                </div>
              )}
            </div>

            {/* top products */}
            <div className="panel" style={{ animation: "fadeUp 0.45s ease 0.2s both" }}>
              <div className="panel-head">
                <div>
                  <p className="panel-title">Produk Terlaris</p>
                  <p className="panel-sub">Berdasarkan jumlah terjual</p>
                </div>
              </div>
              {loading ? (
                [1, 2, 3].map((i) => (
                  <div key={i} style={{ display: "flex", gap: 10, marginBottom: 14, alignItems: "center" }}>
                    <div className="shimmer" style={{ width: 20, height: 14 }} />
                    <div className="shimmer" style={{ flex: 1, height: 14 }} />
                    <div className="shimmer" style={{ width: 60, height: 14 }} />
                  </div>
                ))
              ) : topProducts.length > 0 ? (
                topProducts.map((p, i) => (
                  <div className="top-item" key={i}>
                    <span className="top-rank">#{i + 1}</span>
                    <span className="top-name">{p.name}</span>
                    <span className="top-qty">{p.total_terjual} terjual</span>
                    <span className="top-profit">{fmt(p.total_profit)}</span>
                  </div>
                ))
              ) : (
                <div style={{ color: "#ccc", fontSize: 13, textAlign: "center", paddingTop: 20 }}>Belum ada penjualan</div>
              )}
            </div>
          </div>

          {/* recent sales */}
          <div className="table-wrap">
            <div className="table-head">
              <div>
                <p className="panel-title">Transaksi Terbaru</p>
                <p className="panel-sub" style={{ marginTop: 2 }}>5 transaksi terakhir</p>
              </div>
              <Link href="/sales" style={{ fontSize: 12, color: "#999", textDecoration: "none", fontWeight: 600 }}>
                Lihat semua →
              </Link>
            </div>

            {loading ? (
              <div style={{ padding: "16px 24px" }}>
                {[1, 2, 3].map((i) => (
                  <div key={i} style={{ display: "flex", gap: 16, marginBottom: 14 }}>
                    <div className="shimmer" style={{ width: 80, height: 14 }} />
                    <div className="shimmer" style={{ flex: 1, height: 14 }} />
                    <div className="shimmer" style={{ width: 100, height: 14 }} />
                  </div>
                ))}
              </div>
            ) : recentSales.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Produk</th>
                    <th>Qty</th>
                    <th>Pemasukan</th>
                    <th>Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {recentSales.map((s) => {
                    const isProfit = Number(s.total_profit) >= 0;
                    return (
                      <tr key={s.id}>
                        <td style={{ color: "#bbb" }}>
                          {new Date(s.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                        </td>
                        <td style={{ fontWeight: 500, color: "#222" }}>{s.product_name}</td>
                        <td>{s.quantity} pcs</td>
                        <td style={{ fontWeight: 600 }}>{fmt(s.total_sale)}</td>
                        <td>
                          <span className={`badge ${isProfit ? "badge-profit" : "badge-loss"}`}>
                            {isProfit ? "+" : ""}{fmt(s.total_profit)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="empty-state">
                Belum ada transaksi. <Link href="/sales/new">Catat penjualan pertama →</Link>
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
}