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

// ── Animated Number ───────────────────────────────────────────────────────────
function AnimatedNumber({ value, duration = 1000 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const target = Number(value) || 0;
    const steps = 50;
    const step = target / steps;
    let current = 0; let count = 0;
    const timer = setInterval(() => {
      count++;
      current = count >= steps ? target : current + step;
      setDisplay(Math.round(current));
      if (count >= steps) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value, duration]);
  return <>{display.toLocaleString("id-ID")}</>;
}

// ── Bar Chart ────────────────────────────────────────────────────────────────
function BarChart({ data, valueKey, labelKey, colorFn, height = 160, formatValue }) {
  const [hovered, setHovered] = useState(null);
  if (!data || data.length === 0) return <div style={{ height, display: "flex", alignItems: "center", justifyContent: "center", color: "#222", fontSize: 11, fontFamily: "'IBM Plex Mono',monospace" }}>NO DATA</div>;

  const values = data.map(d => Number(d[valueKey]) || 0);
  const max = Math.max(...values, 1);

  return (
    <div style={{ height, display: "flex", alignItems: "flex-end", gap: 6, padding: "0 4px" }}>
      {data.map((item, i) => {
        const val = Number(item[valueKey]) || 0;
        const pct = (val / max) * 100;
        const color = colorFn ? colorFn(val, i) : "#34d399";
        const isHov = hovered === i;
        return (
          <div
            key={i}
            style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5, cursor: "default" }}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          >
            {isHov && (
              <div style={{
                background: "#1c1c1c", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 5, padding: "4px 8px", whiteSpace: "nowrap",
                fontSize: 10, color: "#e0e0e0", fontFamily: "'IBM Plex Mono',monospace",
                position: "absolute", marginBottom: 4, zIndex: 10,
                transform: "translateY(-32px)",
              }}>
                {formatValue ? formatValue(val) : val.toLocaleString("id-ID")}
              </div>
            )}
            <div style={{ position: "relative", width: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", height: height - 24 }}>
              <div style={{
                width: "100%",
                height: `${pct}%`,
                minHeight: val > 0 ? 3 : 0,
                background: isHov ? color : color + "99",
                borderRadius: "3px 3px 0 0",
                transition: "height 1s cubic-bezier(0.25,1,0.5,1), background 0.15s",
              }} />
            </div>
            <p style={{ fontSize: 9, color: "#2a2a2a", fontFamily: "'IBM Plex Mono',monospace", textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", width: "100%", letterSpacing: "0.04em" }}>
              {item[labelKey]}
            </p>
          </div>
        );
      })}
    </div>
  );
}

// ── Donut Chart ───────────────────────────────────────────────────────────────
function DonutChart({ segments, size = 120 }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  const r = 44; const cx = 60; const cy = 60;
  const circumference = 2 * Math.PI * r;
  let accumulated = 0;
  const gap = 2;

  return (
    <svg width={size} height={size} viewBox="0 0 120 120">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="12" />
      {segments.map((seg, i) => {
        const ratio = seg.value / total;
        const len = circumference * ratio - gap;
        const offset = -circumference * (accumulated) - circumference * 0.25;
        accumulated += ratio;
        return (
          <circle key={i} cx={cx} cy={cy} r={r}
            fill="none"
            stroke={seg.color}
            strokeWidth="12"
            strokeDasharray={`${len} ${circumference - len}`}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dasharray 1s ease" }}
          />
        );
      })}
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize="16" fontWeight="800" fill="#e0e0e0" fontFamily="'IBM Plex Mono',monospace">
        {total.toLocaleString("id-ID")}
      </text>
      <text x={cx} y={cy + 10} textAnchor="middle" fontSize="8" fill="#333" fontFamily="'IBM Plex Mono',monospace" letterSpacing="0.5">
        TOTAL
      </text>
    </svg>
  );
}

// ── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({ icon, label, value, sub, accent, isFormatted, delay, delta }) {
  return (
    <div style={{
      background: "#111",
      border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 10,
      padding: "20px 22px",
      flex: 1, minWidth: 160,
      animation: "fadeUp 0.5s ease both",
      animationDelay: delay || "0s",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* accent line top */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${accent}, transparent)` }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 7,
          background: accent + "18", border: `1px solid ${accent}30`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 16,
        }}>
          {icon}
        </div>
        {delta !== undefined && (
          <span style={{ fontSize: 10, fontWeight: 700, fontFamily: "'IBM Plex Mono',monospace", color: delta >= 0 ? "#34d399" : "#f87171", background: delta >= 0 ? "rgba(52,211,153,0.1)" : "rgba(248,113,113,0.1)", padding: "3px 7px", borderRadius: 4 }}>
            {delta >= 0 ? "+" : ""}{delta}%
          </span>
        )}
      </div>
      <p style={{ fontSize: 10, fontWeight: 700, color: "#2a2a2a", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'IBM Plex Mono',monospace", marginBottom: 10 }}>
        {label}
      </p>
      <p style={{
        fontSize: isFormatted ? 17 : 28,
        fontWeight: 800,
        color: accent,
        letterSpacing: isFormatted ? "-0.3px" : "-1px",
        lineHeight: 1,
        fontFamily: "'IBM Plex Mono',monospace",
      }}>
        {isFormatted ? value : <AnimatedNumber value={value} />}
      </p>
      {sub && <p style={{ fontSize: 10, color: "#2a2a2a", marginTop: 8, fontFamily: "'IBM Plex Mono',monospace" }}>{sub}</p>}
    </div>
  );
}

// ── Shimmer ───────────────────────────────────────────────────────────────────
function Shimmer({ w, h, radius = 5 }) {
  return <div className="shimmer" style={{ width: w, height: h, borderRadius: radius }} />;
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function AdminStatsPage() {
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [activeMetric, setActiveMetric] = useState("profit");

  useEffect(() => {
    const t = token();
    const u = localStorage.getItem("user");
    if (!t) { router.push("/login"); return; }
    const parsed = u ? JSON.parse(u) : null;
    if (!parsed || !["admin", "super_admin"].includes(parsed.role)) router.push("/dashboard");
  }, [router]);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/admin/stats`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      if (data.success) { setStats(data.data); setLastUpdated(new Date()); }
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const s = stats?.sales;
  const u = stats?.users;
  const p = stats?.products;
  const c = stats?.consultations;
  const topUsers = stats?.top_users || [];

  const totalNonAdmin = (u?.total_users || 0) - (u?.total_admin || 0) - (u?.total_super_admin || 0);

  /* Derived metrics */
  const avgProfitPerTxn = s?.total_transaksi
    ? Math.round(Number(s.total_profit) / s.total_transaksi) : 0;
  const avgTxnPerUser = u?.total_users
    ? Math.round((s?.total_transaksi || 0) / u.total_users) : 0;
  const revenueMargin = s?.total_pemasukan && Number(s.total_pemasukan) > 0
    ? Math.round((Number(s.total_profit) / Number(s.total_pemasukan)) * 100) : 0;

  /* Top users chart data */
  const chartData = topUsers.slice(0, 8).map(u => ({
    label: u.username?.slice(0, 6),
    profit: Number(u.total_profit) || 0,
    pemasukan: Number(u.total_pemasukan) || 0,
    transaksi: Number(u.total_transaksi) || 0,
  }));

  const metricOptions = [
    { key: "profit", label: "Profit", color: "#34d399" },
    { key: "pemasukan", label: "Pemasukan", color: "#60a5fa" },
    { key: "transaksi", label: "Transaksi", color: "#fbbf24" },
  ];

  const activeColor = metricOptions.find(m => m.key === activeMetric)?.color || "#34d399";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;700&family=Sora:wght@400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Sora', sans-serif; background: #080808; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer-anim {
          0%   { background-position: -600px 0; }
          100% { background-position:  600px 0; }
        }

        .shimmer {
          background: linear-gradient(90deg,rgba(255,255,255,0.04) 25%,rgba(255,255,255,0.08) 50%,rgba(255,255,255,0.04) 75%);
          background-size: 600px 100%;
          animation: shimmer-anim 1.6s infinite;
          border-radius: 4px;
        }

        .stats-root {
          min-height: 100vh;
          background: #080808;
          color: #e0e0e0;
          font-family: 'Sora', sans-serif;
        }
        .stats-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 28px 80px;
        }

        /* ── Topbar ── */
        .stats-topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 0 18px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          margin-bottom: 30px;
          animation: fadeUp 0.4s ease both;
        }
        .stats-logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .stats-logo-icon {
          width: 36px; height: 36px;
          background: #f0f0f0;
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 11px; font-weight: 700;
          color: #080808;
        }
        .stats-logo-text h1 {
          font-size: 14px;
          font-weight: 700;
          color: #e0e0e0;
          letter-spacing: -0.3px;
        }
        .stats-logo-text p {
          font-size: 10px;
          color: #333;
          font-family: 'IBM Plex Mono', monospace;
          margin-top: 1px;
          letter-spacing: 0.06em;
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
          font-size: 10px;
          font-weight: 700;
          color: #e0e0e0;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          font-family: 'IBM Plex Mono', monospace;
        }
        .panel-sub {
          font-size: 10px;
          color: #333;
          margin-top: 3px;
          font-family: 'IBM Plex Mono', monospace;
        }

        /* ── KPI Row ── */
        .kpi-row {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 14px;
        }

        /* ── Grid ── */
        .main-grid {
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 14px;
          margin-bottom: 14px;
        }
        @media (max-width: 960px) { .main-grid { grid-template-columns: 1fr; } }

        .bottom-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 14px;
          margin-bottom: 14px;
        }
        @media (max-width: 960px) { .bottom-grid { grid-template-columns: 1fr; } }

        /* ── Leaderboard row ── */
        .lb-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 20px;
          border-top: 1px solid rgba(255,255,255,0.04);
          transition: background 0.1s;
        }
        .lb-row:first-child { border-top: none; }
        .lb-row:hover { background: rgba(255,255,255,0.02); }
        .lb-rank {
          width: 20px;
          text-align: center;
          font-size: 10px;
          font-weight: 700;
          color: #2a2a2a;
          font-family: 'IBM Plex Mono', monospace;
          flex-shrink: 0;
        }
        .lb-rank.top { color: #fbbf24; }
        .lb-avatar {
          width: 30px; height: 30px;
          border-radius: 6px;
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; font-weight: 800;
          flex-shrink: 0;
          font-family: 'IBM Plex Mono', monospace;
        }
        .lb-bar-wrap {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .lb-bar-track {
          height: 3px;
          background: rgba(255,255,255,0.06);
          border-radius: 2px;
          overflow: hidden;
        }
        .lb-bar-fill {
          height: 100%;
          border-radius: 2px;
          transition: width 1.2s cubic-bezier(0.25,1,0.5,1);
        }

        /* ── Metric tabs ── */
        .metric-tabs {
          display: flex;
          gap: 4px;
          padding: 12px 20px 0;
        }
        .metric-tab {
          padding: 6px 14px;
          font-size: 10px;
          font-weight: 700;
          font-family: 'IBM Plex Mono', monospace;
          letter-spacing: 0.06em;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 5px;
          cursor: pointer;
          background: transparent;
          color: #333;
          transition: all 0.15s;
          text-transform: uppercase;
        }
        .metric-tab.active {
          color: #080808;
        }
        .metric-tab:hover:not(.active) { color: #666; border-color: rgba(255,255,255,0.12); }

        /* ── Stat row ── */
        .stat-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 20px;
          border-bottom: 1px solid rgba(255,255,255,0.04);
        }
        .stat-row:last-child { border-bottom: none; }
        .stat-row-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: #555;
        }
        .stat-row-value {
          font-size: 13px;
          font-weight: 700;
          font-family: 'IBM Plex Mono', monospace;
        }

        /* ── Donut legend ── */
        .donut-legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: "4px 0";
          font-size: 11px;
          color: #555;
          font-family: 'IBM Plex Mono', monospace;
        }

        /* ── Margin gauge ── */
        .gauge-wrap {
          padding: 16px 20px 20px;
          text-align: center;
        }
        .gauge-svg { overflow: visible; }
        .gauge-big {
          font-size: 22px;
          font-weight: 800;
          font-family: 'IBM Plex Mono', monospace;
          fill: #e0e0e0;
        }
        .gauge-label {
          font-size: 9px;
          font-family: 'IBM Plex Mono', monospace;
          fill: #333;
          letter-spacing: 0.1em;
        }

        /* ── Table ── */
        .adm-table { width: 100%; border-collapse: collapse; }
        .adm-table thead tr { background: rgba(255,255,255,0.02); }
        .adm-table th {
          padding: 10px 20px;
          text-align: left;
          font-size: 9px;
          font-weight: 700;
          color: #2a2a2a;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          font-family: 'IBM Plex Mono', monospace;
          white-space: nowrap;
        }
        .adm-table td {
          padding: 12px 20px;
          font-size: 11px;
          color: #555;
          border-top: 1px solid rgba(255,255,255,0.04);
        }
        .adm-table tbody tr:hover td { background: rgba(255,255,255,0.02); }
      `}</style>

      <div className="stats-root">
        <div className="stats-inner">

          {/* ── Topbar ── */}
          <div className="stats-topbar">
            <div className="stats-logo">
              <div className="stats-logo-icon">ST</div>
              <div className="stats-logo-text">
                <h1>Statistik Platform</h1>
                <p>ANALYTICS · REVENUE · PERFORMANCE METRICS</p>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {lastUpdated && (
                <span style={{ fontSize: 10, color: "#2a2a2a", fontFamily: "'IBM Plex Mono',monospace" }}>
                  Updated {lastUpdated.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                </span>
              )}
              <button onClick={fetchStats} style={{
                padding: "8px 16px", background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6,
                fontSize: 11, fontWeight: 700, color: "#555", cursor: "pointer",
                fontFamily: "'IBM Plex Mono',monospace", letterSpacing: "0.05em",
                transition: "all 0.15s",
              }}>
                ↺ REFRESH
              </button>
              <button onClick={() => router.push("/admin")} style={{
                padding: "8px 16px", background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6,
                fontSize: 11, fontWeight: 700, color: "#555", cursor: "pointer",
                fontFamily: "'IBM Plex Mono',monospace", letterSpacing: "0.05em",
              }}>
                ← DASHBOARD
              </button>
            </div>
          </div>

          {/* ── KPI Row 1 ── */}
          <div className="kpi-row">
            {loading ? [1, 2, 3, 4].map(i => (
              <div key={i} style={{ flex: 1, minWidth: 160, background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "20px 22px" }}>
                <Shimmer w="50%" h={9} />
                <div style={{ marginTop: 14 }}><Shimmer w="70%" h={26} /></div>
                <div style={{ marginTop: 8 }}><Shimmer w="40%" h={9} /></div>
              </div>
            )) : <>
              <KpiCard icon="💰" label="Total Pemasukan" value={fmt(s?.total_pemasukan)} sub="Gross revenue keseluruhan" accent="#60a5fa" isFormatted delay="0.05s" />
              <KpiCard icon="📈" label="Total Profit" value={fmt(s?.total_profit)} sub={`Margin ${revenueMargin}% dari pemasukan`} accent={Number(s?.total_profit) >= 0 ? "#34d399" : "#f87171"} isFormatted delay="0.1s" delta={revenueMargin} />
              <KpiCard icon="🔁" label="Total Transaksi" value={s?.total_transaksi || 0} sub="Seluruh pengguna" accent="#fbbf24" delay="0.15s" />
              <KpiCard icon="👤" label="Total Pengguna" value={u?.total_users || 0} sub={`${u?.total_admin || 0} admin · ${u?.total_super_admin || 0} super`} accent="#a78bfa" delay="0.2s" />
            </>}
          </div>

          {/* ── KPI Row 2 — derived ── */}
          <div className="kpi-row" style={{ marginBottom: 14 }}>
            {loading ? [1, 2, 3, 4].map(i => (
              <div key={i} style={{ flex: 1, minWidth: 140, background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "20px 22px" }}>
                <Shimmer w="50%" h={9} />
                <div style={{ marginTop: 14 }}><Shimmer w="60%" h={20} /></div>
              </div>
            )) : <>
              <KpiCard icon="💸" label="Avg Profit / Transaksi" value={fmt(avgProfitPerTxn)} sub="Per transaksi" accent="#f472b6" isFormatted delay="0.25s" />
              <KpiCard icon="🛒" label="Avg Transaksi / User" value={avgTxnPerUser} sub="Rata-rata per pengguna" accent="#2dd4bf" delay="0.3s" />
              <KpiCard icon="📦" label="Total Produk" value={p?.total_products || 0} sub="Terdaftar di platform" accent="#fb923c" delay="0.35s" />
              <KpiCard icon="💬" label="Sesi Konsultasi" value={c?.total_consultations || 0} sub="Konsultasi AI aktif" accent="#818cf8" delay="0.4s" />
            </>}
          </div>

          {/* ── Main grid ── */}
          <div className="main-grid">

            {/* Bar chart: top users */}
            <div className="panel" style={{ animationDelay: "0.2s" }}>
              <div className="panel-hdr">
                <div>
                  <p className="panel-title">Perbandingan Performa User</p>
                  <p className="panel-sub">Top 8 user berdasarkan metrik terpilih</p>
                </div>
              </div>

              <div className="metric-tabs">
                {metricOptions.map(m => (
                  <button key={m.key} className={`metric-tab${activeMetric === m.key ? " active" : ""}`}
                    onClick={() => setActiveMetric(m.key)}
                    style={activeMetric === m.key ? { background: m.color, borderColor: m.color, color: "#080808" } : {}}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div style={{ padding: "20px 20px 16px" }}>
                {loading ? (
                  <Shimmer w="100%" h={160} />
                ) : (
                  <BarChart
                    data={chartData}
                    valueKey={activeMetric}
                    labelKey="label"
                    height={180}
                    colorFn={(val, i) => {
                      const opacity = 0.5 + 0.5 * (1 - i / (chartData.length - 1));
                      return activeColor + Math.round(opacity * 255).toString(16).padStart(2, "0");
                    }}
                    formatValue={(val) =>
                      activeMetric === "transaksi"
                        ? val.toLocaleString("id-ID")
                        : fmt(val)
                    }
                  />
                )}
              </div>
            </div>

            {/* Right col */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

              {/* Donut: role distribution */}
              <div className="panel" style={{ animationDelay: "0.25s" }}>
                <div className="panel-hdr">
                  <div>
                    <p className="panel-title">Distribusi Role</p>
                    <p className="panel-sub">Komposisi pengguna platform</p>
                  </div>
                </div>
                {loading ? (
                  <div style={{ padding: "20px", display: "flex", gap: 16, alignItems: "center" }}>
                    <Shimmer w={120} h={120} radius={60} />
                    <div style={{ flex: 1 }}>
                      {[1, 2, 3].map(i => <div key={i} style={{ marginBottom: 10 }}><Shimmer w="80%" h={11} /></div>)}
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: "18px 20px", display: "flex", gap: 20, alignItems: "center" }}>
                    <DonutChart segments={[
                      { value: totalNonAdmin, color: "#60a5fa" },
                      { value: u?.total_admin || 0, color: "#fbbf24" },
                      { value: u?.total_super_admin || 0, color: "#34d399" },
                    ]} />
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                      {[
                        { label: "User Reguler", value: totalNonAdmin, color: "#60a5fa" },
                        { label: "Admin", value: u?.total_admin || 0, color: "#fbbf24" },
                        { label: "Super Admin", value: u?.total_super_admin || 0, color: "#34d399" },
                      ].map(item => {
                        const total = u?.total_users || 1;
                        return (
                          <div key={item.label} className="donut-legend-item">
                            <div style={{ width: 8, height: 8, borderRadius: 2, background: item.color, flexShrink: 0 }} />
                            <span style={{ flex: 1 }}>{item.label}</span>
                            <span style={{ color: item.color, fontWeight: 700 }}>{item.value}</span>
                            <span style={{ color: "#222" }}>({Math.round((item.value / total) * 100)}%)</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Revenue health */}
              <div className="panel" style={{ animationDelay: "0.3s" }}>
                <div className="panel-hdr">
                  <p className="panel-title">Revenue Health</p>
                </div>
                {[
                  { icon: "📥", label: "Gross Revenue", value: fmt(s?.total_pemasukan), color: "#60a5fa" },
                  { icon: "📤", label: "Total Biaya", value: fmt(Number(s?.total_pemasukan || 0) - Number(s?.total_profit || 0)), color: "#f87171" },
                  { icon: "✅", label: "Net Profit", value: fmt(s?.total_profit), color: "#34d399" },
                  { icon: "📊", label: "Profit Margin", value: `${revenueMargin}%`, color: revenueMargin >= 0 ? "#34d399" : "#f87171" },
                ].map(item => (
                  <div className="stat-row" key={item.label}>
                    <span className="stat-row-label">
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    {loading ? <Shimmer w={90} h={13} /> : (
                      <span className="stat-row-value" style={{ color: item.color }}>{item.value}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Bottom grid: 3 columns ── */}
          <div className="bottom-grid">

            {/* Platform summary */}
            <div className="panel" style={{ animationDelay: "0.3s" }}>
              <div className="panel-hdr">
                <div>
                  <p className="panel-title">Platform Summary</p>
                  <p className="panel-sub">Ringkasan keseluruhan</p>
                </div>
              </div>
              {[
                { icon: "👥", label: "Total Pengguna", value: u?.total_users || 0, color: "#a78bfa" },
                { icon: "🔁", label: "Total Transaksi", value: s?.total_transaksi || 0, color: "#fbbf24" },
                { icon: "📦", label: "Total Produk", value: p?.total_products || 0, color: "#fb923c" },
                { icon: "💬", label: "Sesi Konsultasi", value: c?.total_consultations || 0, color: "#818cf8" },
                { icon: "💸", label: "Avg Profit/Txn", value: fmt(avgProfitPerTxn), color: "#f472b6", isStr: true },
              ].map(item => (
                <div className="stat-row" key={item.label}>
                  <span className="stat-row-label">
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  {loading ? <Shimmer w={70} h={13} /> : (
                    <span className="stat-row-value" style={{ color: item.color }}>
                      {item.isStr ? item.value : item.value.toLocaleString("id-ID")}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Top 5 by profit */}
            <div className="panel" style={{ animationDelay: "0.35s" }}>
              <div className="panel-hdr">
                <div>
                  <p className="panel-title">Top 5 — Profit</p>
                  <p className="panel-sub">Peringkat berdasarkan net profit</p>
                </div>
              </div>
              {loading ? (
                <div style={{ padding: "12px 20px" }}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} style={{ display: "flex", gap: 10, marginBottom: 14, alignItems: "center" }}>
                      <Shimmer w={20} h={14} /><Shimmer w={30} h={30} radius={6} />
                      <div style={{ flex: 1 }}><Shimmer w="60%" h={11} /></div>
                      <Shimmer w={80} h={11} />
                    </div>
                  ))}
                </div>
              ) : (
                topUsers.slice(0, 5).map((usr, i) => {
                  const colors = ["#f0f0f0", "#fbbf24", "#60a5fa", "#f472b6", "#a78bfa"];
                  const bgs = ["rgba(240,240,240,0.08)", "rgba(251,191,36,0.08)", "rgba(96,165,250,0.08)", "rgba(244,114,182,0.08)", "rgba(167,139,250,0.08)"];
                  const maxProfit = Number(topUsers[0]?.total_profit) || 1;
                  const pct = Math.max(0, (Number(usr.total_profit) / maxProfit) * 100);
                  return (
                    <div className="lb-row" key={usr.id}>
                      <span className={`lb-rank${i < 3 ? " top" : ""}`}>{i + 1}</span>
                      <div className="lb-avatar" style={{ background: bgs[i], color: colors[i] }}>
                        {usr.username?.[0]?.toUpperCase()}
                      </div>
                      <div className="lb-bar-wrap">
                        <p style={{ fontSize: 12, fontWeight: 600, color: "#ccc", margin: 0 }}>{usr.username}</p>
                        <div className="lb-bar-track">
                          <div className="lb-bar-fill" style={{ width: `${pct}%`, background: colors[i] }} />
                        </div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <p style={{ margin: 0, fontSize: 11, fontWeight: 800, color: Number(usr.total_profit) >= 0 ? "#34d399" : "#f87171", fontFamily: "'IBM Plex Mono',monospace" }}>
                          {fmtShort(usr.total_profit)}
                        </p>
                        <p style={{ margin: 0, fontSize: 9, color: "#2a2a2a", fontFamily: "'IBM Plex Mono',monospace" }}>{usr.total_transaksi} txn</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Top 5 by transactions */}
            <div className="panel" style={{ animationDelay: "0.4s" }}>
              <div className="panel-hdr">
                <div>
                  <p className="panel-title">Top 5 — Transaksi</p>
                  <p className="panel-sub">Peringkat berdasarkan volume</p>
                </div>
              </div>
              {loading ? (
                <div style={{ padding: "12px 20px" }}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} style={{ display: "flex", gap: 10, marginBottom: 14, alignItems: "center" }}>
                      <Shimmer w={20} h={14} /><Shimmer w={30} h={30} radius={6} />
                      <div style={{ flex: 1 }}><Shimmer w="60%" h={11} /></div>
                      <Shimmer w={60} h={11} />
                    </div>
                  ))}
                </div>
              ) : (
                [...topUsers]
                  .sort((a, b) => Number(b.total_transaksi) - Number(a.total_transaksi))
                  .slice(0, 5)
                  .map((usr, i) => {
                    const colors = ["#2dd4bf", "#60a5fa", "#fbbf24", "#fb923c", "#818cf8"];
                    const bgs = ["rgba(45,212,191,0.08)", "rgba(96,165,250,0.08)", "rgba(251,191,36,0.08)", "rgba(251,146,60,0.08)", "rgba(129,140,248,0.08)"];
                    const maxTxn = Number([...topUsers].sort((a, b) => b.total_transaksi - a.total_transaksi)[0]?.total_transaksi) || 1;
                    const pct = (Number(usr.total_transaksi) / maxTxn) * 100;
                    return (
                      <div className="lb-row" key={usr.id}>
                        <span className={`lb-rank${i < 3 ? " top" : ""}`} style={{ color: i < 3 ? "#2dd4bf" : "#2a2a2a" }}>{i + 1}</span>
                        <div className="lb-avatar" style={{ background: bgs[i], color: colors[i] }}>
                          {usr.username?.[0]?.toUpperCase()}
                        </div>
                        <div className="lb-bar-wrap">
                          <p style={{ fontSize: 12, fontWeight: 600, color: "#ccc", margin: 0 }}>{usr.username}</p>
                          <div className="lb-bar-track">
                            <div className="lb-bar-fill" style={{ width: `${pct}%`, background: colors[i] }} />
                          </div>
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: colors[i], fontFamily: "'IBM Plex Mono',monospace" }}>
                            {Number(usr.total_transaksi).toLocaleString("id-ID")}
                          </p>
                          <p style={{ margin: 0, fontSize: 9, color: "#2a2a2a", fontFamily: "'IBM Plex Mono',monospace" }}>transaksi</p>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </div>

          {/* ── Full leaderboard table ── */}
          <div className="panel" style={{ animationDelay: "0.45s" }}>
            <div className="panel-hdr">
              <div>
                <p className="panel-title">Leaderboard Lengkap</p>
                <p className="panel-sub">Semua pengguna diurutkan berdasarkan profit</p>
              </div>
              <div style={{ fontSize: 10, color: "#2a2a2a", fontFamily: "'IBM Plex Mono',monospace" }}>
                {topUsers.length} users
              </div>
            </div>
            {loading ? (
              <div style={{ padding: "16px 20px" }}>
                {[1, 2, 3].map(i => (
                  <div key={i} style={{ display: "flex", gap: 12, marginBottom: 14, alignItems: "center" }}>
                    <Shimmer w={28} h={28} radius={6} />
                    <div style={{ flex: 1 }}><Shimmer w="40%" h={11} /><div style={{ marginTop: 6 }}><Shimmer w="25%" h={9} /></div></div>
                    <Shimmer w={80} h={11} />
                    <Shimmer w={100} h={11} />
                    <Shimmer w={100} h={11} />
                  </div>
                ))}
              </div>
            ) : (
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Pengguna</th>
                    <th>Role</th>
                    <th>Transaksi</th>
                    <th>Pemasukan</th>
                    <th>Profit</th>
                    <th>Margin</th>
                  </tr>
                </thead>
                <tbody>
                  {topUsers.map((usr, i) => {
                    const margin = Number(usr.total_pemasukan) > 0
                      ? Math.round((Number(usr.total_profit) / Number(usr.total_pemasukan)) * 100)
                      : 0;
                    const roleColors = { user: "#555", admin: "#fbbf24", super_admin: "#34d399" };
                    return (
                      <tr key={usr.id}>
                        <td style={{ fontFamily: "'IBM Plex Mono',monospace", color: i < 3 ? "#fbbf24" : "#2a2a2a", fontWeight: 700 }}>{i + 1}</td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{
                              width: 28, height: 28, borderRadius: 6, flexShrink: 0,
                              background: "rgba(255,255,255,0.04)",
                              color: roleColors[usr.role] || "#555",
                              display: "flex", alignItems: "center", justifyContent: "center",
                              fontSize: 11, fontWeight: 800, fontFamily: "'IBM Plex Mono',monospace",
                            }}>
                              {usr.username?.[0]?.toUpperCase()}
                            </div>
                            <div>
                              <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: "#ccc" }}>{usr.username}</p>
                              <p style={{ margin: 0, fontSize: 10, color: "#2a2a2a", fontFamily: "'IBM Plex Mono',monospace", marginTop: 2 }}>{usr.email}</p>
                            </div>
                          </div>
                        </td>
                        <td style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 10, color: roleColors[usr.role] || "#555", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                          {usr.role?.replace("_", " ")}
                        </td>
                        <td style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11 }}>{Number(usr.total_transaksi).toLocaleString("id-ID")}</td>
                        <td style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11 }}>{fmt(usr.total_pemasukan)}</td>
                        <td style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11, fontWeight: 800, color: Number(usr.total_profit) >= 0 ? "#34d399" : "#f87171" }}>
                          {Number(usr.total_profit) >= 0 ? "+" : ""}{fmt(usr.total_profit)}
                        </td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ flex: 1, height: 4, background: "rgba(255,255,255,0.06)", borderRadius: 2, overflow: "hidden" }}>
                              <div style={{ height: "100%", width: `${Math.max(0, Math.min(100, margin))}%`, background: margin >= 0 ? "#34d399" : "#f87171", borderRadius: 2, transition: "width 1s ease" }} />
                            </div>
                            <span style={{ fontSize: 10, fontFamily: "'IBM Plex Mono',monospace", color: margin >= 0 ? "#34d399" : "#f87171", fontWeight: 700, minWidth: 36, textAlign: "right" }}>
                              {margin}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {topUsers.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "48px 20px", fontFamily: "'IBM Plex Mono',monospace", fontSize: 11, color: "#222", letterSpacing: "0.1em" }}>
                        NO DATA AVAILABLE
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

        </div>
      </div>
    </>
  );
}