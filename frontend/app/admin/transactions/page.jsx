"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const token = () => localStorage.getItem("token");

const fmt = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

const fmtShort = (n) => {
  const num = Number(n) || 0;
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}M`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}jt`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(0)}rb`;
  return num.toString();
};

const fmtDate = (d) =>
  new Date(d).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function Shimmer({ w, h, radius = 5 }) {
  return (
    <div
      className="adm-shimmer"
      style={{ width: w, height: h, borderRadius: radius, flexShrink: 0 }}
    />
  );
}

// ── KPI Card ──────────────────────────────────────────────────────────────────
function KpiCard({ icon, label, value, accent, delay }) {
  return (
    <div
      style={{
        background: "#111",
        border: "1px solid rgba(255,255,255,0.07)",
        borderRadius: 10,
        padding: "20px 22px",
        flex: 1,
        minWidth: 160,
        animation: "fadeUp 0.5s ease both",
        animationDelay: delay || "0s",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          background: `linear-gradient(90deg, ${accent}, transparent)`,
        }}
      />
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 7,
          background: accent + "18",
          border: `1px solid ${accent}30`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 16,
          marginBottom: 16,
        }}
      >
        {icon}
      </div>
      <p
        style={{
          fontSize: 10,
          fontWeight: 700,
          color: "#2a2a2a",
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          fontFamily: "'IBM Plex Mono', monospace",
          marginBottom: 8,
        }}
      >
        {label}
      </p>
      <p
        style={{
          fontSize: 15,
          fontWeight: 800,
          color: accent,
          letterSpacing: "-0.3px",
          lineHeight: 1,
          fontFamily: "'IBM Plex Mono', monospace",
        }}
      >
        {value}
      </p>
    </div>
  );
}

export default function AdminTransactionsPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [summary, setSummary] = useState(null);
  const [sortCol, setSortCol] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");
  const LIMIT = 20;

  useEffect(() => {
    const t = token();
    const u = localStorage.getItem("user");
    if (!t) { router.push("/login"); return; }
    const parsed = u ? JSON.parse(u) : null;
    if (!parsed || !["admin", "super_admin"].includes(parsed.role)) {
      router.push("/dashboard");
    }
  }, [router]);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: LIMIT,
        ...(search && { search }),
        sort: sortCol,
        order: sortDir,
      });
      const res = await fetch(`${API}/admin/transactions?${params}`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      if (data.success) {
        setTransactions(data.data || []);
        setTotalPages(data.pagination?.total_pages || 1);
        setSummary(data.summary || null);
      }
    } catch {}
    setLoading(false);
  }, [page, search, sortCol, sortDir]);

  useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

  const handleSort = (col) => {
    if (sortCol === col) setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    else { setSortCol(col); setSortDir("desc"); }
  };

  const SortTh = ({ col, label, right }) => (
    <th
      onClick={() => handleSort(col)}
      style={{
        textAlign: right ? "right" : "left",
        color: sortCol === col ? "#e0e0e0" : "",
        cursor: "pointer",
        userSelect: "none",
        transition: "color 0.15s",
      }}
    >
      {label}{" "}
      {sortCol === col ? (
        <span style={{ color: "#34d399" }}>{sortDir === "desc" ? "↓" : "↑"}</span>
      ) : ""}
    </th>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;700&family=Sora:wght@400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Sora', sans-serif; background: #080808; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer-anim {
          0%   { background-position: -600px 0; }
          100% { background-position:  600px 0; }
        }

        .adm-shimmer {
          background: linear-gradient(90deg,rgba(255,255,255,0.04) 25%,rgba(255,255,255,0.08) 50%,rgba(255,255,255,0.04) 75%);
          background-size: 600px 100%;
          animation: shimmer-anim 1.6s infinite;
        }

        .tx-root {
          min-height: 100vh;
          background: #080808;
          color: #e0e0e0;
          font-family: 'Sora', sans-serif;
        }
        .tx-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 28px 80px;
        }

        /* ── Topbar ── */
        .tx-topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 0 18px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          margin-bottom: 30px;
          animation: fadeUp 0.4s ease both;
        }
        .tx-logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .tx-logo-icon {
          width: 36px; height: 36px;
          background: #f0f0f0;
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 11px; font-weight: 700;
          color: #080808;
        }
        .tx-logo-text h1 {
          font-size: 14px; font-weight: 700; color: #e0e0e0; letter-spacing: -0.3px;
        }
        .tx-logo-text p {
          font-size: 10px; color: #333;
          font-family: 'IBM Plex Mono', monospace;
          margin-top: 1px; letter-spacing: 0.06em;
        }

        /* ── Panel ── */
        .panel {
          background: #111;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 10px;
          overflow: hidden;
          animation: fadeUp 0.5s ease both;
        }
        .panel-hdr {
          padding: 14px 20px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .panel-title {
          font-size: 10px; font-weight: 700; color: #e0e0e0;
          text-transform: uppercase; letter-spacing: 0.12em;
          font-family: 'IBM Plex Mono', monospace;
        }
        .panel-sub {
          font-size: 10px; color: #333; margin-top: 3px;
          font-family: 'IBM Plex Mono', monospace;
        }

        /* ── KPI row ── */
        .kpi-row {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 14px;
        }

        /* ── Toolbar ── */
        .toolbar {
          display: flex;
          gap: 8px;
          padding: 14px 20px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }
        .toolbar-input {
          flex: 1;
          padding: 9px 14px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 6px;
          font-size: 12px;
          font-family: 'IBM Plex Mono', monospace;
          color: #e0e0e0;
          outline: none;
          transition: border-color 0.15s;
        }
        .toolbar-input::placeholder { color: #2a2a2a; }
        .toolbar-input:focus { border-color: rgba(255,255,255,0.18); }

        /* ── Table ── */
        .tx-table { width: 100%; border-collapse: collapse; }
        .tx-table thead tr { background: rgba(255,255,255,0.02); }
        .tx-table th {
          padding: 10px 20px;
          text-align: left;
          font-size: 9px; font-weight: 700; color: #2a2a2a;
          letter-spacing: 0.12em; text-transform: uppercase;
          font-family: 'IBM Plex Mono', monospace;
          white-space: nowrap;
        }
        .tx-table th:hover { color: #555; }
        .tx-table td {
          padding: 13px 20px;
          font-size: 12px; color: #666;
          border-top: 1px solid rgba(255,255,255,0.04);
          transition: background 0.1s;
        }
        .tx-table tbody tr:hover td { background: rgba(255,255,255,0.02); }

        /* ── Pagination ── */
        .page-btn {
          padding: 5px 11px;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 5px;
          background: rgba(255,255,255,0.03);
          font-size: 10px; font-weight: 700;
          cursor: pointer; color: #444;
          font-family: 'IBM Plex Mono', monospace;
          transition: all 0.12s;
        }
        .page-btn:hover:not(:disabled) { background: rgba(255,255,255,0.07); color: #e0e0e0; }
        .page-btn:disabled { opacity: 0.3; cursor: not-allowed; }
        .page-btn.active {
          background: #f0f0f0; color: #080808;
          border-color: #f0f0f0;
        }

        .refresh-btn {
          padding: 8px 16px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 6px;
          font-size: 11px; font-weight: 700; color: #555;
          cursor: pointer;
          font-family: 'IBM Plex Mono', monospace;
          letter-spacing: 0.05em;
          transition: all 0.15s;
        }
        .refresh-btn:hover { color: #e0e0e0; border-color: rgba(255,255,255,0.18); }
      `}</style>

      <div className="tx-root">
        <div className="tx-inner">

          {/* Topbar */}
          <div className="tx-topbar">
            <div className="tx-logo">
              <div className="tx-logo-icon">TX</div>
              <div className="tx-logo-text">
                <h1>Transaksi</h1>
                <p>SALES LEDGER · REVENUE TRACKING</p>
              </div>
            </div>
            <button className="refresh-btn" onClick={fetchTransactions}>
              ↺ REFRESH
            </button>
          </div>

          {/* KPI tiles */}
          <div className="kpi-row">
            <KpiCard
              icon="🔁"
              label="Total Transaksi"
              value={loading ? "—" : (summary?.total_transaksi || 0).toLocaleString("id-ID")}
              accent="#60a5fa"
              delay="0.05s"
            />
            <KpiCard
              icon="💰"
              label="Total Pemasukan"
              value={loading ? "—" : fmt(summary?.total_pemasukan)}
              accent="#34d399"
              delay="0.1s"
            />
            <KpiCard
              icon="📤"
              label="Total Modal"
              value={loading ? "—" : fmt(summary?.total_modal)}
              accent="#fbbf24"
              delay="0.15s"
            />
            <KpiCard
              icon="📈"
              label="Total Profit"
              value={loading ? "—" : fmt(summary?.total_profit)}
              accent={Number(summary?.total_profit) >= 0 ? "#34d399" : "#f87171"}
              delay="0.2s"
            />
          </div>

          {/* Table panel */}
          <div className="panel" style={{ animationDelay: "0.25s" }}>
            <div className="panel-hdr">
              <div>
                <p className="panel-title">Sales Ledger</p>
                <p className="panel-sub">Semua transaksi penjualan di platform</p>
              </div>
              <span
                style={{
                  fontSize: 10,
                  color: "#2a2a2a",
                  fontFamily: "'IBM Plex Mono', monospace",
                }}
              >
                {transactions.length} records
              </span>
            </div>

            {/* Toolbar */}
            <div className="toolbar">
              <input
                className="toolbar-input"
                placeholder="⌕  Cari produk atau username..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>

            {/* Table */}
            {loading ? (
              <div style={{ padding: "16px 20px" }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}
                  >
                    <Shimmer w={32} h={32} radius={7} />
                    <div style={{ flex: 1 }}>
                      <Shimmer w="40%" h={11} />
                      <div style={{ marginTop: 6 }}><Shimmer w="25%" h={9} /></div>
                    </div>
                    <Shimmer w={55} h={20} radius={4} />
                    <Shimmer w={90} h={11} />
                    <Shimmer w={90} h={11} />
                    <Shimmer w={80} h={11} />
                  </div>
                ))}
              </div>
            ) : (
              <table className="tx-table">
                <thead>
                  <tr>
                    <th>Pengguna</th>
                    <th>Produk</th>
                    <SortTh col="quantity" label="Qty" />
                    <SortTh col="total_harga" label="Pemasukan" right />
                    <SortTh col="total_modal" label="Modal" right />
                    <SortTh col="total_profit" label="Profit" right />
                    <SortTh col="created_at" label="Tanggal" />
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div
                            style={{
                              width: 32, height: 32, borderRadius: 7, flexShrink: 0,
                              background: "rgba(52,211,153,0.08)",
                              color: "#34d399",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              fontSize: 12, fontWeight: 800,
                              fontFamily: "'IBM Plex Mono', monospace",
                            }}
                          >
                            {tx.username?.[0]?.toUpperCase()}
                          </div>
                          <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: "#ccc" }}>
                            {tx.username}
                          </p>
                        </div>
                      </td>
                      <td>
                        <p style={{ margin: 0, fontSize: 12, fontWeight: 500, color: "#888" }}>
                          {tx.product_name}
                        </p>
                      </td>
                      <td style={{ textAlign: "left" }}>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "3px 9px",
                            borderRadius: 4,
                            fontSize: 10, fontWeight: 700,
                            fontFamily: "'IBM Plex Mono', monospace",
                            background: "rgba(96,165,250,0.1)",
                            color: "#60a5fa",
                            border: "1px solid rgba(96,165,250,0.2)",
                            letterSpacing: "0.05em",
                          }}
                        >
                          {tx.quantity} pcs
                        </span>
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          fontFamily: "'IBM Plex Mono', monospace",
                          fontSize: 11, fontWeight: 700, color: "#888",
                        }}
                      >
                        {fmt(tx.total_harga)}
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          fontFamily: "'IBM Plex Mono', monospace",
                          fontSize: 11, color: "#444",
                        }}
                      >
                        {fmt(tx.total_modal)}
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          fontFamily: "'IBM Plex Mono', monospace",
                          fontSize: 11, fontWeight: 800,
                          color: Number(tx.total_profit) >= 0 ? "#34d399" : "#f87171",
                        }}
                      >
                        {Number(tx.total_profit) >= 0 ? "+" : ""}
                        {fmt(tx.total_profit)}
                      </td>
                      <td
                        style={{
                          fontSize: 10, color: "#2a2a2a", whiteSpace: "nowrap",
                          fontFamily: "'IBM Plex Mono', monospace",
                        }}
                      >
                        {fmtDate(tx.created_at)}
                      </td>
                    </tr>
                  ))}
                  {transactions.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        style={{
                          padding: "48px 20px",
                          textAlign: "center",
                          color: "#222",
                          fontSize: 11,
                          fontFamily: "'IBM Plex Mono', monospace",
                          letterSpacing: "0.1em",
                        }}
                      >
                        {search ? "NO MATCHING RECORDS" : "NO TRANSACTIONS YET"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div
                style={{
                  padding: "14px 20px",
                  borderTop: "1px solid rgba(255,255,255,0.04)",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  flexWrap: "wrap",
                }}
              >
                <button
                  className="page-btn"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ← PREV
                </button>
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  const p = i + 1;
                  return (
                    <button
                      key={p}
                      className={`page-btn${page === p ? " active" : ""}`}
                      onClick={() => setPage(p)}
                    >
                      {p}
                    </button>
                  );
                })}
                {totalPages > 7 && (
                  <span
                    style={{
                      fontSize: 10, color: "#2a2a2a",
                      fontFamily: "'IBM Plex Mono', monospace",
                    }}
                  >
                    ... {totalPages}
                  </span>
                )}
                <button
                  className="page-btn"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  NEXT →
                </button>
                <span
                  style={{
                    fontSize: 10, color: "#2a2a2a", marginLeft: 8,
                    fontFamily: "'IBM Plex Mono', monospace",
                  }}
                >
                  PAGE {page} / {totalPages}
                </span>
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
}