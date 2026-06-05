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
        console.error("Failed to parse user:", e);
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
  });

function ClientOnly({ children }) {
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);
  if (!hasMounted) return null;
  return <>{children}</>;
}

function RoleBadge({ role }) {
  const map = {
    user:        { color: "#6b7280", label: "User",        bg: "rgba(107,114,128,0.1)",  border: "rgba(107,114,128,0.2)" },
    admin:       { color: "#fbbf24", label: "Admin",       bg: "rgba(251,191,36,0.1)",   border: "rgba(251,191,36,0.2)" },
    super_admin: { color: "#34d399", label: "Super Admin", bg: "rgba(52,211,153,0.1)",   border: "rgba(52,211,153,0.2)" },
  };
  const s = map[role] || map.user;
  return (
    <span style={{
      background: s.bg,
      color: s.color,
      border: `1px solid ${s.border}`,
      fontSize: 10,
      fontWeight: 700,
      padding: "3px 9px",
      borderRadius: 4,
      letterSpacing: "0.07em",
      textTransform: "uppercase",
      fontFamily: "'IBM Plex Mono', monospace",
    }}>
      {s.label}
    </span>
  );
}

export default function SuperAdminDashboard() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const [sortCol, setSortCol] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");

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
    const tokenStr = getToken();
    const parsed = getUser();
    
    if (!tokenStr) { 
      router.push("/login"); 
      return; 
    }
    
    if (!parsed || parsed.role !== "super_admin") {
      router.push("/dashboard"); 
      return;
    }
    setCurrentUser(parsed);
  }, [router]);

  const fetchUsers = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (filterRole) params.set("role", filterRole);
      
      const res = await fetch(`${API}/admin/users?${params}`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      
      const data = await res.json();
      
      if (data.success) {
        setUsers(data.data || []);
        setError("");
      } else {
        setError(data.message || "Gagal memuat users");
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError("Gagal terhubung ke server. Pastikan backend berjalan.");
    }
  }, [search, filterRole]);

  useEffect(() => {
    if (!currentUser) return;
    const init = async () => {
      setLoading(true);
      setError("");
      await fetchUsers();
      setLoading(false);
    };
    init();
  }, [currentUser, fetchUsers]);

  const handleSort = (col) => {
    if (sortCol === col) {
      setSortDir(d => d === "desc" ? "asc" : "desc");
    } else {
      setSortCol(col);
      setSortDir("desc");
    }
  };

  const sortedUsers = [...users].sort((a, b) => {
    let va, vb;
    if (sortCol === "created_at") {
      va = new Date(a[sortCol]).getTime();
      vb = new Date(b[sortCol]).getTime();
    } else if (sortCol === "total_transaksi" || sortCol === "total_profit") {
      va = Number(a[sortCol]) || 0;
      vb = Number(b[sortCol]) || 0;
    } else {
      va = String(a[sortCol] || "").toLowerCase();
      vb = String(b[sortCol] || "").toLowerCase();
      return sortDir === "desc" ? (vb > va ? 1 : -1) : (va > vb ? 1 : -1);
    }
    return sortDir === "desc" ? vb - va : va - vb;
  });

  const roleCounts = { user: 0, admin: 0, super_admin: 0 };
  users.forEach(u => {
    if (roleCounts[u.role] !== undefined) roleCounts[u.role]++;
  });

  const systemStats = {
    total_users: users.length,
    total_products: users.reduce((sum, u) => sum + (u.total_products || 0), 0),
    total_transactions: users.reduce((sum, u) => sum + (u.total_transaksi || 0), 0),
    total_revenue: users.reduce((sum, u) => sum + (u.total_profit || 0), 0),
  };

  return (
    <div style={{ minHeight: "100vh", background: "#080808", color: "#e0e0e0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;700&family=Sora:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Sora', sans-serif; background: #080808; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>

      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 28px 80px" }}>
        {/* Topbar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 0 18px", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: 30 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 36, height: 36, background: "linear-gradient(135deg, #34d399, #10b981)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, fontWeight: 700, color: "#080808" }}>
              SA
            </div>
            <div>
              <h1 style={{ fontSize: 14, fontWeight: 700, color: "#e0e0e0", letterSpacing: "-0.3px" }}>Super Admin Panel</h1>
              <p style={{ fontSize: 10, color: "#34d399", fontFamily: "'IBM Plex Mono', monospace", marginTop: 1 }}>FULL CONTROL · USER MANAGEMENT</p>
            </div>
          </div>
          <ClientOnly>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: "#555", textAlign: "right" }}>
                <span style={{ fontSize: 16, color: "#888", fontWeight: 700, letterSpacing: 1, display: "block" }}>
                  {currentTime}
                </span>
                <span>{currentDate}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "7px 14px", border: "1px solid rgba(52,211,153,0.3)", background: "rgba(52,211,153,0.1)", borderRadius: 6, fontSize: 10, fontFamily: "'IBM Plex Mono', monospace", color: "#34d399" }}>
                <span style={{ width: 6, height: 6, background: "#34d399", borderRadius: "50%", animation: "blink 2s ease infinite" }} />
                {currentUser?.username || "SUPER ADMIN"}
              </div>
            </div>
          </ClientOnly>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 24, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ padding: "12px 24px", color: "#34d399", borderBottom: "2px solid #34d399", fontSize: 13, fontWeight: 600 }}>
            👥 User Management
          </div>
          <Link href="/superAdmin/products" style={{ padding: "12px 24px", color: "#666", textDecoration: "none", fontSize: 13, fontWeight: 600 }}>
            📦 All Products
          </Link>
          <Link href="/superAdmin/transactions" style={{ padding: "12px 24px", color: "#666", textDecoration: "none", fontSize: 13, fontWeight: 600 }}>
            💰 All Transactions
          </Link>
        </div>

        {/* System Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
          <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20 }}>
            <p style={{ fontSize: 10, color: "#555", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Total Users</p>
            <p style={{ fontSize: 28, fontWeight: 800, color: "#34d399", fontFamily: "'IBM Plex Mono', monospace" }}>{systemStats.total_users}</p>
          </div>
          <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20 }}>
            <p style={{ fontSize: 10, color: "#555", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Total Products</p>
            <p style={{ fontSize: 28, fontWeight: 800, color: "#fbbf24", fontFamily: "'IBM Plex Mono', monospace" }}>{systemStats.total_products}</p>
          </div>
          <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20 }}>
            <p style={{ fontSize: 10, color: "#555", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Total Transactions</p>
            <p style={{ fontSize: 28, fontWeight: 800, color: "#60a5fa", fontFamily: "'IBM Plex Mono', monospace" }}>{systemStats.total_transactions}</p>
          </div>
          <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20 }}>
            <p style={{ fontSize: 10, color: "#555", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>Total Revenue</p>
            <p style={{ fontSize: 28, fontWeight: 800, color: "#34d399", fontFamily: "'IBM Plex Mono', monospace" }}>{fmt(systemStats.total_revenue)}</p>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", padding: "12px 20px", borderRadius: 8, marginBottom: 20 }}>
            {error}
          </div>
        )}

        {/* User Registry */}
        <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, overflow: "hidden" }}>
          <div style={{ padding: "18px 24px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <div>
              <p style={{ fontSize: 12, fontWeight: 700, color: "#e0e0e0", textTransform: "uppercase", letterSpacing: "0.1em" }}>User Registry</p>
              <p style={{ fontSize: 11, color: "#555", marginTop: 4 }}>{sortedUsers.length} akun ditemukan</p>
            </div>
            <div style={{ display: "flex", gap: 16 }}>
              <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#6b7280" }} />
                <span style={{ fontSize: 9, color: "#6b7280" }}>User: {roleCounts.user}</span>
              </div>
              <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#fbbf24" }} />
                <span style={{ fontSize: 9, color: "#fbbf24" }}>Admin: {roleCounts.admin}</span>
              </div>
              <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#34d399" }} />
                <span style={{ fontSize: 9, color: "#34d399" }}>Super: {roleCounts.super_admin}</span>
              </div>
            </div>
          </div>

          <div style={{ padding: "16px 24px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <input
              placeholder="🔍 Cari username atau email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ flex: 1, minWidth: 200, padding: "10px 16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 8, fontSize: 12, color: "#e0e0e0", fontFamily: "'IBM Plex Mono', monospace" }}
            />
            <select 
              value={filterRole} 
              onChange={e => setFilterRole(e.target.value)}
              style={{ padding: "10px 16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 8, fontSize: 12, color: "#e0e0e0", cursor: "pointer" }}
            >
              <option value="">SEMUA ROLE</option>
              <option value="user">USER</option>
              <option value="admin">ADMIN</option>
              <option value="super_admin">SUPER ADMIN</option>
            </select>
            <button 
              onClick={() => { setSearch(""); setFilterRole(""); }}
              style={{ padding: "10px 20px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 8, fontSize: 12, cursor: "pointer", color: "#aaa" }}
            >
              Reset
            </button>
          </div>

          {loading ? (
            <div style={{ padding: "60px", textAlign: "center", color: "#555" }}>
              <div style={{ fontSize: 14 }}>Loading users...</div>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 800 }}>
                <thead>
                  <tr style={{ background: "rgba(255,255,255,0.02)" }}>
                    <th style={{ padding: "14px 24px", textAlign: "left", fontSize: 10, fontWeight: 700, color: "#888", textTransform: "uppercase", cursor: "pointer" }} onClick={() => handleSort("username")}>
                      User {sortCol === "username" && (sortDir === "desc" ? "↓" : "↑")}
                    </th>
                    <th style={{ padding: "14px 24px", textAlign: "left", fontSize: 10, fontWeight: 700, color: "#888", textTransform: "uppercase" }}>Role</th>
                    <th style={{ padding: "14px 24px", textAlign: "right", fontSize: 10, fontWeight: 700, color: "#888", textTransform: "uppercase", cursor: "pointer" }} onClick={() => handleSort("total_transaksi")}>
                      Transaksi {sortCol === "total_transaksi" && (sortDir === "desc" ? "↓" : "↑")}
                    </th>
                    <th style={{ padding: "14px 24px", textAlign: "right", fontSize: 10, fontWeight: 700, color: "#888", textTransform: "uppercase", cursor: "pointer" }} onClick={() => handleSort("total_profit")}>
                      Profit {sortCol === "total_profit" && (sortDir === "desc" ? "↓" : "↑")}
                    </th>
                    <th style={{ padding: "14px 24px", textAlign: "left", fontSize: 10, fontWeight: 700, color: "#888", textTransform: "uppercase", cursor: "pointer" }} onClick={() => handleSort("created_at")}>
                      Bergabung {sortCol === "created_at" && (sortDir === "desc" ? "↓" : "↑")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedUsers.map(usr => (
                    <tr key={usr.id} style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                      <td style={{ padding: "16px 24px" }}>
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 600, color: "#e0e0e0", margin: 0 }}>{usr.username || "-"}</p>
                          <p style={{ fontSize: 10, color: "#555", marginTop: 2 }}>{usr.email || "-"}</p>
                        </div>
                      </td>
                      <td style={{ padding: "16px 24px" }}><RoleBadge role={usr.role} /></td>
                      <td style={{ padding: "16px 24px", fontSize: 12, color: "#aaa", textAlign: "right" }}>{usr.total_transaksi || 0}</td>
                      <td style={{ padding: "16px 24px", fontSize: 12, fontWeight: 700, color: Number(usr.total_profit) >= 0 ? "#34d399" : "#f87171", textAlign: "right" }}>{fmt(usr.total_profit)}</td>
                      <td style={{ padding: "16px 24px", fontSize: 11, color: "#555" }}>{fmtDate(usr.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          {!loading && sortedUsers.length === 0 && (
            <div style={{ padding: "60px", textAlign: "center", color: "#555" }}>
              Tidak ada user ditemukan
            </div>
          )}
        </div>
      </div>
    </div>
  );
}