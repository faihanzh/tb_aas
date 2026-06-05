"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem("token");
  }
  return null;
};

const getUser = () => {
  if (typeof window !== 'undefined') {
    const userStr = localStorage.getItem("user");
    if (userStr && userStr !== "undefined") {
      try {
        return JSON.parse(userStr);
      } catch (e) {
        return null;
      }
    }
  }
  return null;
};

const fmt = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

const fmtDate = (d) =>
  new Date(d).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

function ClientOnly({ children }) {
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);
  if (!hasMounted) return null;
  return <>{children}</>;
}

export default function SuperAdminTransactions() {
  const router = useRouter();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      setCurrentDate(new Date().toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const token = getToken();
    const user = getUser();
    if (!token) {
      router.push("/login");
      return;
    }
    if (!user || user.role !== "super_admin") {
      router.push("/dashboard");
      return;
    }
  }, [router]);

  const fetchTransactions = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      const res = await fetch(`${API}/admin/transactions?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!res.ok) {
        if (res.status === 403) {
          setError("Akses ditolak. Pastikan Anda memiliki permission yang sesuai.");
        } else {
          throw new Error(`HTTP ${res.status}`);
        }
        setTransactions([]);
        return;
      }
      
      const data = await res.json();
      if (data.success) {
        setTransactions(data.data || []);
      } else {
        setError(data.message || "Gagal memuat transaksi");
      }
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
      setError("Gagal terhubung ke server. Pastikan backend berjalan.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const totalRevenue = transactions.reduce((sum, t) => sum + (t.total_sale || 0), 0);
  const totalProfit = transactions.reduce((sum, t) => sum + (t.total_profit || 0), 0);
  const totalItems = transactions.reduce((sum, t) => sum + (t.quantity || 0), 0);

  return (
    <div style={{ minHeight: "100vh", background: "#080808", color: "#e0e0e0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;700&family=Sora:wght@400;500;600;700;800&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
      `}</style>

      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 28px 80px" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 0 18px", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: 30 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: "#f0f0f0" }}>All Transactions</h1>
            <p style={{ fontSize: 12, color: "#666", marginTop: 4 }}>Monitor all sales across the platform</p>
          </div>
          <ClientOnly>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: "#555", textAlign: "right" }}>
              <span style={{ fontSize: 16, color: "#888", fontWeight: 700, display: "block" }}>
                {currentTime}
              </span>
              <span>{currentDate}</span>
            </div>
          </ClientOnly>
        </div>

        {/* Navigation */}
        <div style={{ display: "flex", gap: 4, marginBottom: 24, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <Link href="/superAdmin" style={{ padding: "12px 24px", color: "#666", textDecoration: "none", fontSize: 13, fontWeight: 600 }}>
            👥 Users
          </Link>
          <Link href="/superAdmin/products" style={{ padding: "12px 24px", color: "#666", textDecoration: "none", fontSize: 13, fontWeight: 600 }}>
            📦 Products
          </Link>
          <div style={{ padding: "12px 24px", color: "#34d399", borderBottom: "2px solid #34d399", fontSize: 13, fontWeight: 600 }}>
            💰 Transactions
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
          <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20 }}>
            <p style={{ fontSize: 11, color: "#666", marginBottom: 8 }}>Total Transactions</p>
            <p style={{ fontSize: 28, fontWeight: 700, color: "#60a5fa" }}>{transactions.length}</p>
          </div>
          <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20 }}>
            <p style={{ fontSize: 11, color: "#666", marginBottom: 8 }}>Total Revenue</p>
            <p style={{ fontSize: 28, fontWeight: 700, color: "#34d399" }}>{fmt(totalRevenue)}</p>
          </div>
          <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20 }}>
            <p style={{ fontSize: 11, color: "#666", marginBottom: 8 }}>Total Profit</p>
            <p style={{ fontSize: 28, fontWeight: 700, color: "#fbbf24" }}>{fmt(totalProfit)}</p>
          </div>
          <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20 }}>
            <p style={{ fontSize: 11, color: "#666", marginBottom: 8 }}>Items Sold</p>
            <p style={{ fontSize: 28, fontWeight: 700, color: "#a78bfa" }}>{totalItems}</p>
          </div>
        </div>

        {/* Search */}
        <div style={{ marginBottom: 24 }}>
          <input
            type="text"
            placeholder="🔍 Search transactions by product name or buyer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%",
              padding: "14px 20px",
              background: "#111",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 12,
              fontSize: 14,
              color: "#e0e0e0",
              outline: "none"
            }}
          />
        </div>

        {/* Error Display */}
        {error && (
          <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", padding: "12px 20px", borderRadius: 8, marginBottom: 20 }}>
            {error}
          </div>
        )}

        {/* Transactions Table */}
        {loading ? (
          <div style={{ textAlign: "center", padding: 60, color: "#666" }}>Loading transactions...</div>
        ) : (
          <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, overflow: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 800 }}>
              <thead>
                <tr style={{ background: "rgba(255,255,255,0.02)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <th style={{ padding: "16px 20px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#888", textTransform: "uppercase" }}>Date & Time</th>
                  <th style={{ padding: "16px 20px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#888", textTransform: "uppercase" }}>Product</th>
                  <th style={{ padding: "16px 20px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#888", textTransform: "uppercase" }}>Buyer</th>
                  <th style={{ padding: "16px 20px", textAlign: "center", fontSize: 11, fontWeight: 700, color: "#888", textTransform: "uppercase" }}>Quantity</th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 11, fontWeight: 700, color: "#888", textTransform: "uppercase" }}>Total</th>
                  <th style={{ padding: "16px 20px", textAlign: "right", fontSize: 11, fontWeight: 700, color: "#888", textTransform: "uppercase" }}>Profit</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(trans => (
                  <tr key={trans.id} style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                    <td style={{ padding: "16px 20px", fontSize: 12, color: "#666" }}>{fmtDate(trans.created_at)}</td>
                    <td style={{ padding: "16px 20px", fontSize: 13, fontWeight: 500, color: "#e0e0e0" }}>{trans.product_name}</td>
                    <td style={{ padding: "16px 20px" }}>
                      <div>
                        <p style={{ fontSize: 12, color: "#aaa", margin: 0 }}>{trans.user?.username || "Unknown"}</p>
                        <p style={{ fontSize: 10, color: "#555", margin: 0 }}>{trans.user?.email || ""}</p>
                      </div>
                    </td>
                    <td style={{ padding: "16px 20px", fontSize: 12, color: "#aaa", textAlign: "center" }}>{trans.quantity} pcs</td>
                    <td style={{ padding: "16px 20px", fontSize: 13, fontWeight: 600, color: "#34d399", textAlign: "right" }}>{fmt(trans.total_sale)}</td>
                    <td style={{ padding: "16px 20px", fontSize: 13, fontWeight: 600, color: trans.total_profit >= 0 ? "#34d399" : "#ef4444", textAlign: "right" }}>{fmt(trans.total_profit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && transactions.length === 0 && !error && (
          <div style={{ textAlign: "center", padding: 60, color: "#666" }}>
            No transactions found
          </div>
        )}
      </div>
    </div>
  );
}