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

const fmtDate = (d) =>
  new Date(d).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// ── Role Badge ────────────────────────────────────────────────────────────────
function RoleBadge({ role }) {
  const map = {
    user:        { color: "#6b7280", label: "User",        bg: "rgba(107,114,128,0.1)",  border: "rgba(107,114,128,0.2)" },
    admin:       { color: "#fbbf24", label: "Admin",       bg: "rgba(251,191,36,0.1)",   border: "rgba(251,191,36,0.2)" },
    super_admin: { color: "#34d399", label: "Super Admin", bg: "rgba(52,211,153,0.1)",   border: "rgba(52,211,153,0.2)" },
  };
  const s = map[role] || map.user;
  return (
    <span
      style={{
        background: s.bg, color: s.color,
        border: `1px solid ${s.border}`,
        fontSize: 10, fontWeight: 700,
        padding: "3px 9px", borderRadius: 4,
        letterSpacing: "0.07em", textTransform: "uppercase",
        fontFamily: "'IBM Plex Mono', monospace",
      }}
    >
      {s.label}
    </span>
  );
}

// ── Change Role Modal ─────────────────────────────────────────────────────────
function ChangeRoleModal({ user, onClose, onChanged }) {
  const [role, setRole] = useState(user.role);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (role === user.role) { onClose(); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API}/admin/users/${user.id}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message); setLoading(false); return; }
      onChanged();
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
    }
  };

  const roleOptions = [
    { value: "user",        label: "User",        desc: "Akses standar platform",           color: "#6b7280" },
    { value: "admin",       label: "Admin",        desc: "Lihat statistik & kelola konten", color: "#fbbf24" },
    { value: "super_admin", label: "Super Admin",  desc: "Akses penuh termasuk hapus user", color: "#34d399" },
  ];

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 200, backdropFilter: "blur(8px)" }} />
      <div style={{
        position: "fixed", top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        background: "#0f0f0f", border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 12, width: "100%", maxWidth: 420, zIndex: 201,
        padding: "28px", boxShadow: "0 50px 100px rgba(0,0,0,0.7)",
        animation: "modalIn 0.2s ease both",
        fontFamily: "'Sora', sans-serif",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 22 }}>
          <div>
            <p style={{ fontSize: 15, fontWeight: 700, color: "#f0f0f0" }}>Ubah Akses Role</p>
            <p style={{ fontSize: 11, color: "#444", marginTop: 4, fontFamily: "'IBM Plex Mono', monospace" }}>
              {user.username} · {user.email}
            </p>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#444", fontSize: 22, cursor: "pointer", lineHeight: 1 }}>×</button>
        </div>

        {error && (
          <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", padding: "10px 14px", borderRadius: 8, fontSize: 12, marginBottom: 16 }}>
            {error}
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {roleOptions.map((r) => (
            <div key={r.value} onClick={() => setRole(r.value)} style={{
              display: "flex", alignItems: "center", gap: 14, padding: "14px 16px",
              border: `1px solid ${role === r.value ? r.color + "55" : "rgba(255,255,255,0.06)"}`,
              borderRadius: 8, cursor: "pointer",
              background: role === r.value ? r.color + "0e" : "rgba(255,255,255,0.02)",
              transition: "all 0.15s",
            }}>
              <div style={{
                width: 16, height: 16, borderRadius: "50%", flexShrink: 0,
                border: `2px solid ${role === r.value ? r.color : "rgba(255,255,255,0.12)"}`,
                background: role === r.value ? r.color : "transparent",
                transition: "all 0.15s",
              }} />
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: role === r.value ? r.color : "#aaa", margin: 0 }}>{r.label}</p>
                <p style={{ fontSize: 11, color: "#444", margin: 0, marginTop: 2 }}>{r.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 22 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "11px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'Sora',sans-serif", color: "#555" }}>
            Batal
          </button>
          <button onClick={handleSave} disabled={loading} style={{ flex: 1, padding: "11px", background: "#f0f0f0", color: "#0a0a0a", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'Sora',sans-serif", opacity: loading ? 0.6 : 1 }}>
            {loading ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </div>
    </>
  );
}

// ── Delete User Modal ─────────────────────────────────────────────────────────
function DeleteUserModal({ user, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState("");

  const handleDelete = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/admin/users/${user.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message); setLoading(false); return; }
      onDeleted();
    } catch {
      setError("Gagal terhubung ke server.");
      setLoading(false);
    }
  };

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 200, backdropFilter: "blur(8px)" }} />
      <div style={{
        position: "fixed", top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        background: "#0f0f0f", border: "1px solid rgba(239,68,68,0.2)",
        borderRadius: 12, width: "100%", maxWidth: 380, zIndex: 201,
        padding: "28px", boxShadow: "0 50px 100px rgba(0,0,0,0.7), 0 0 0 1px rgba(239,68,68,0.08)",
        animation: "modalIn 0.2s ease both",
        fontFamily: "'Sora', sans-serif",
      }}>
        <div style={{ width: 42, height: 42, borderRadius: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
            <path d="M10 11v6M14 11v6M9 6V4h6v2" />
          </svg>
        </div>
        <p style={{ fontSize: 15, fontWeight: 700, color: "#f0f0f0", marginBottom: 8 }}>Hapus Akun?</p>
        <p style={{ fontSize: 13, color: "#555", marginBottom: 18, lineHeight: 1.7 }}>
          <span style={{ color: "#ccc", fontWeight: 600 }}>{user.username}</span> beserta semua data produk dan transaksinya akan dihapus permanen.
        </p>

        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 11, color: "#444", marginBottom: 8, fontFamily: "'IBM Plex Mono', monospace" }}>
            Ketik <span style={{ color: "#f87171" }}>{user.username}</span> untuk konfirmasi
          </p>
          <input
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder={user.username}
            style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, fontSize: 12, color: "#f0f0f0", fontFamily: "'IBM Plex Mono', monospace", outline: "none" }}
          />
        </div>

        {error && (
          <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", padding: "10px 14px", borderRadius: 8, fontSize: 12, marginBottom: 12 }}>
            {error}
          </div>
        )}

        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "11px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'Sora',sans-serif", color: "#555" }}>Batal</button>
          <button onClick={handleDelete} disabled={loading || confirm !== user.username} style={{ flex: 1, padding: "11px", background: confirm === user.username ? "#ef4444" : "rgba(239,68,68,0.1)", color: confirm === user.username ? "#fff" : "#555", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: confirm === user.username ? "pointer" : "not-allowed", fontFamily: "'Sora',sans-serif", transition: "all 0.15s", opacity: loading ? 0.6 : 1 }}>
            {loading ? "Menghapus..." : "Hapus Permanen"}
          </button>
        </div>
      </div>
    </>
  );
}

// ── User Detail Drawer ────────────────────────────────────────────────────────
function UserDetailDrawer({ userId, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API}/admin/users/${userId}`, {
          headers: { Authorization: `Bearer ${token()}` },
        });
        const data = await res.json();
        if (data.success) setDetail(data.data);
      } catch {}
      setLoading(false);
    };
    load();
  }, [userId]);

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 200, backdropFilter: "blur(6px)" }} />
      <div style={{
        position: "fixed", top: 0, right: 0, bottom: 0,
        width: "100%", maxWidth: 420,
        background: "#0d0d0d",
        borderLeft: "1px solid rgba(255,255,255,0.07)",
        overflowY: "auto", zIndex: 201,
        padding: 28,
        boxShadow: "-20px 0 60px rgba(0,0,0,0.5)",
        animation: "drawerIn 0.25s ease both",
        fontFamily: "'Sora', sans-serif",
      }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <p style={{ fontSize: 10, fontWeight: 700, color: "#e0e0e0", textTransform: "uppercase", letterSpacing: "0.12em", fontFamily: "'IBM Plex Mono', monospace" }}>
              Detail User
            </p>
            <div style={{ width: 28, height: 2, background: "#34d399", borderRadius: 1, marginTop: 5 }} />
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", width: 32, height: 32, borderRadius: 6, color: "#555", fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}>×</button>
        </div>

        {loading ? (
          <div style={{ padding: "32px 0", textAlign: "center", color: "#2a2a2a", fontSize: 11, fontFamily: "'IBM Plex Mono', monospace", letterSpacing: "0.1em" }}>
            LOADING...
          </div>
        ) : detail ? (
          <>
            {/* Profile */}
            <div style={{ display: "flex", alignItems: "center", gap: 16, paddingBottom: 20, borderBottom: "1px solid rgba(255,255,255,0.05)", marginBottom: 16 }}>
              <div style={{
                width: 52, height: 52, borderRadius: 12, flexShrink: 0,
                background: detail.user.role === "super_admin" ? "rgba(52,211,153,0.1)" : detail.user.role === "admin" ? "rgba(251,191,36,0.08)" : "rgba(255,255,255,0.04)",
                color: detail.user.role === "super_admin" ? "#34d399" : detail.user.role === "admin" ? "#fbbf24" : "#444",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 20, fontWeight: 800, fontFamily: "'IBM Plex Mono', monospace",
                border: `1px solid ${detail.user.role === "super_admin" ? "rgba(52,211,153,0.2)" : detail.user.role === "admin" ? "rgba(251,191,36,0.15)" : "rgba(255,255,255,0.07)"}`,
              }}>
                {detail.user.username?.[0]?.toUpperCase()}
              </div>
              <div>
                <p style={{ fontSize: 15, fontWeight: 700, color: "#e0e0e0", margin: 0 }}>{detail.user.username}</p>
                <p style={{ fontSize: 10, color: "#333", margin: "3px 0 8px", fontFamily: "'IBM Plex Mono', monospace" }}>{detail.user.email}</p>
                <RoleBadge role={detail.user.role} />
              </div>
            </div>

            {/* Summary tiles */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 20 }}>
              {[
                { label: "Transaksi", value: detail.summary.total_transaksi, color: "#60a5fa" },
                { label: "Pemasukan", value: fmt(detail.summary.total_pemasukan), color: "#fbbf24" },
                {
                  label: "Profit",
                  value: fmt(detail.summary.total_profit),
                  color: Number(detail.summary.total_profit) >= 0 ? "#34d399" : "#f87171",
                },
              ].map((s) => (
                <div key={s.label} style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: 8, padding: "12px 10px", textAlign: "center",
                }}>
                  <p style={{ fontSize: 9, color: "#333", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "'IBM Plex Mono', monospace", margin: 0 }}>
                    {s.label}
                  </p>
                  <p style={{ fontSize: 13, fontWeight: 800, color: s.color, margin: "6px 0 0", fontFamily: "'IBM Plex Mono', monospace" }}>
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Recent sales */}
            <p style={{ fontSize: 9, fontWeight: 700, color: "#2a2a2a", textTransform: "uppercase", letterSpacing: "0.12em", fontFamily: "'IBM Plex Mono', monospace", marginBottom: 10 }}>
              10 Transaksi Terakhir
            </p>
            {detail.recent_sales.length === 0 ? (
              <p style={{ fontSize: 11, color: "#222", textAlign: "center", padding: "24px 0", fontFamily: "'IBM Plex Mono', monospace", letterSpacing: "0.1em" }}>
                NO TRANSACTIONS YET
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {detail.recent_sales.map((s) => (
                  <div key={s.id} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "10px 14px",
                    background: "rgba(255,255,255,0.02)",
                    border: "1px solid rgba(255,255,255,0.05)",
                    borderRadius: 8,
                    transition: "background 0.1s",
                  }}>
                    <div>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "#ccc", margin: 0 }}>{s.product_name}</p>
                      <p style={{ fontSize: 10, color: "#333", margin: 0, marginTop: 2, fontFamily: "'IBM Plex Mono', monospace" }}>
                        {fmtDate(s.created_at)} · {s.quantity} pcs
                      </p>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: Number(s.total_profit) >= 0 ? "#34d399" : "#f87171", fontFamily: "'IBM Plex Mono', monospace" }}>
                      {Number(s.total_profit) >= 0 ? "+" : ""}{fmt(s.total_profit)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <p style={{ color: "#222", fontSize: 11, textAlign: "center", padding: "32px 0", fontFamily: "'IBM Plex Mono', monospace", letterSpacing: "0.1em" }}>
            FAILED TO LOAD DATA
          </p>
        )}
      </div>
    </>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function AdminUsersPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [detailUserId, setDetailUserId] = useState(null);
  const [sortCol, setSortCol] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");

  useEffect(() => {
    const t = token();
    const u = localStorage.getItem("user");
    if (!t) { router.push("/login"); return; }
    const parsed = u ? JSON.parse(u) : null;
    if (!parsed || !["admin", "super_admin"].includes(parsed.role)) {
      router.push("/dashboard");
      return;
    }
    setCurrentUser(parsed);
  }, [router]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (filterRole) params.set("role", filterRole);
      const res = await fetch(`${API}/admin/users?${params}`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      if (data.success) setUsers(data.data);
    } catch {}
    setLoading(false);
  }, [search, filterRole]);

  useEffect(() => {
    if (currentUser) fetchUsers();
  }, [currentUser, fetchUsers]);

  const isSuperAdmin = currentUser?.role === "super_admin";
  const closeModal = () => setModal(null);
  const afterAction = () => { closeModal(); fetchUsers(); };

  const handleSort = (col) => {
    if (sortCol === col) setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    else { setSortCol(col); setSortDir("desc"); }
  };

  const sortedUsers = [...users].sort((a, b) => {
    const va = isNaN(Number(a[sortCol])) ? String(a[sortCol]) : Number(a[sortCol]);
    const vb = isNaN(Number(b[sortCol])) ? String(b[sortCol]) : Number(b[sortCol]);
    if (va < vb) return sortDir === "desc" ? 1 : -1;
    if (va > vb) return sortDir === "desc" ? -1 : 1;
    return 0;
  });

  const totalAdmin     = users.filter((u) => u.role === "admin").length;
  const totalSuperAdmin = users.filter((u) => u.role === "super_admin").length;
  const totalRegular   = users.length - totalAdmin - totalSuperAdmin;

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
        @keyframes modalIn {
          from { opacity: 0; transform: translate(-50%,-46%) scale(0.97); }
          to   { opacity: 1; transform: translate(-50%,-50%) scale(1); }
        }
        @keyframes drawerIn {
          from { opacity: 0; transform: translateX(20px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }

        .usr-root {
          min-height: 100vh;
          background: #080808;
          color: #e0e0e0;
          font-family: 'Sora', sans-serif;
        }
        .usr-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 28px 80px;
        }

        /* Topbar */
        .usr-topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 0 18px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          margin-bottom: 30px;
          animation: fadeUp 0.4s ease both;
        }
        .usr-logo { display: flex; align-items: center; gap: 12px; }
        .usr-logo-icon {
          width: 36px; height: 36px;
          background: #f0f0f0; border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 11px; font-weight: 700; color: #080808;
        }
        .usr-logo-text h1 { font-size: 14px; font-weight: 700; color: #e0e0e0; letter-spacing: -0.3px; }
        .usr-logo-text p { font-size: 10px; color: #333; font-family: 'IBM Plex Mono', monospace; margin-top: 1px; letter-spacing: 0.06em; }

        /* KPI row */
        .kpi-row { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
        .kpi-tile {
          background: #111;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 10px;
          padding: 18px 20px;
          flex: 1; min-width: 140px;
          animation: fadeUp 0.5s ease both;
          position: relative; overflow: hidden;
        }
        .kpi-tile-accent {
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
        }

        /* Panel */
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
          display: flex; justify-content: space-between; align-items: center;
        }
        .panel-title {
          font-size: 10px; font-weight: 700; color: #e0e0e0;
          text-transform: uppercase; letter-spacing: 0.12em;
          font-family: 'IBM Plex Mono', monospace;
        }
        .panel-sub { font-size: 10px; color: #333; margin-top: 3px; font-family: 'IBM Plex Mono', monospace; }

        /* Toolbar */
        .toolbar { display: flex; gap: 8px; padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.05); flex-wrap: wrap; align-items: center; }
        .toolbar-input {
          flex: 1; min-width: 180px;
          padding: 9px 14px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 6px; font-size: 12px;
          font-family: 'IBM Plex Mono', monospace;
          color: #e0e0e0; outline: none; transition: border-color 0.15s;
        }
        .toolbar-input::placeholder { color: #2a2a2a; }
        .toolbar-input:focus { border-color: rgba(255,255,255,0.18); }
        .toolbar-select {
          padding: 9px 12px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 6px; font-size: 11px;
          font-family: 'IBM Plex Mono', monospace;
          color: #555; outline: none; cursor: pointer;
        }
        .toolbar-select option { background: #111; }

        /* Table */
        .usr-table { width: 100%; border-collapse: collapse; }
        .usr-table thead tr { background: rgba(255,255,255,0.02); }
        .usr-table th {
          padding: 10px 20px; text-align: left;
          font-size: 9px; font-weight: 700; color: #2a2a2a;
          letter-spacing: 0.12em; text-transform: uppercase;
          font-family: 'IBM Plex Mono', monospace;
          white-space: nowrap; cursor: pointer; user-select: none;
          transition: color 0.15s;
        }
        .usr-table th:hover { color: #555; }
        .usr-table th:last-child { text-align: right; }
        .usr-table td {
          padding: 13px 20px; font-size: 12px; color: #666;
          border-top: 1px solid rgba(255,255,255,0.04);
          transition: background 0.1s;
        }
        .usr-table tbody tr:hover td { background: rgba(255,255,255,0.02); }

        /* Action buttons */
        .act-btn {
          padding: 4px 10px; border-radius: 4px;
          font-size: 9px; font-weight: 700; cursor: pointer; border: 1px solid;
          font-family: 'IBM Plex Mono', monospace;
          letter-spacing: 0.07em; transition: all 0.12s; text-transform: uppercase;
        }

        /* Shimmer */
        .adm-shimmer {
          background: linear-gradient(90deg,rgba(255,255,255,0.04) 25%,rgba(255,255,255,0.08) 50%,rgba(255,255,255,0.04) 75%);
          background-size: 600px 100%;
          animation: shimmer-anim 1.6s infinite; border-radius: 4px;
        }

        .refresh-btn {
          padding: 8px 16px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 6px; font-size: 11px; font-weight: 700; color: #555;
          cursor: pointer; font-family: 'IBM Plex Mono', monospace;
          letter-spacing: 0.05em; transition: all 0.15s;
        }
        .refresh-btn:hover { color: #e0e0e0; border-color: rgba(255,255,255,0.18); }
      `}</style>

      <div className="usr-root">
        <div className="usr-inner">

          {/* Topbar */}
          <div className="usr-topbar">
            <div className="usr-logo">
              <div className="usr-logo-icon">UM</div>
              <div className="usr-logo-text">
                <h1>Kelola User</h1>
                <p>USER MANAGEMENT · ACCESS CONTROL</p>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {isSuperAdmin && (
                <div style={{ fontSize: 9, fontFamily: "'IBM Plex Mono',monospace", padding: "5px 10px", border: "1px solid rgba(52,211,153,0.2)", borderRadius: 4, background: "rgba(52,211,153,0.06)", color: "#34d399", letterSpacing: "0.07em" }}>
                  <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#34d399", marginRight: 6, animation: "blink 2s ease infinite" }} />
                  EDIT ENABLED
                </div>
              )}
              <button className="refresh-btn" onClick={fetchUsers}>↺ REFRESH</button>
            </div>
          </div>

          {/* KPI tiles */}
          <div className="kpi-row">
            {[
              { label: "Total User",   value: users.length,    accent: "#a78bfa", delay: "0.05s" },
              { label: "Regular",      value: totalRegular,    accent: "#60a5fa", delay: "0.1s" },
              { label: "Admin",        value: totalAdmin,      accent: "#fbbf24", delay: "0.15s" },
              { label: "Super Admin",  value: totalSuperAdmin, accent: "#34d399", delay: "0.2s" },
            ].map((s) => (
              <div key={s.label} className="kpi-tile" style={{ animationDelay: s.delay }}>
                <div className="kpi-tile-accent" style={{ background: `linear-gradient(90deg, ${s.accent}, transparent)` }} />
                <p style={{ fontSize: 9, fontWeight: 700, color: "#2a2a2a", textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "'IBM Plex Mono', monospace", marginBottom: 10 }}>
                  {s.label}
                </p>
                <p style={{ fontSize: 28, fontWeight: 800, color: s.accent, letterSpacing: "-1px", lineHeight: 1, fontFamily: "'IBM Plex Mono', monospace" }}>
                  {loading ? "—" : s.value}
                </p>
              </div>
            ))}
          </div>

          {/* Table panel */}
          <div className="panel" style={{ animationDelay: "0.25s" }}>
            <div className="panel-hdr">
              <div>
                <p className="panel-title">User Registry</p>
                <p className="panel-sub">{sortedUsers.length} akun ditemukan</p>
              </div>
            </div>

            <div className="toolbar">
              <input
                className="toolbar-input"
                placeholder="⌕  Cari username atau email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                className="toolbar-select"
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
              >
                <option value="">SEMUA ROLE</option>
                <option value="user">USER</option>
                <option value="admin">ADMIN</option>
                <option value="super_admin">SUPER ADMIN</option>
              </select>
              <span style={{ fontSize: 10, color: "#2a2a2a", fontFamily: "'IBM Plex Mono', monospace", whiteSpace: "nowrap" }}>
                {sortedUsers.length} results
              </span>
            </div>

            {loading ? (
              <div style={{ padding: "16px 20px" }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
                    <div className="adm-shimmer" style={{ width: 32, height: 32, borderRadius: 7, flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div className="adm-shimmer" style={{ height: 11, width: "40%", marginBottom: 6 }} />
                      <div className="adm-shimmer" style={{ height: 9, width: "25%" }} />
                    </div>
                    <div className="adm-shimmer" style={{ width: 70, height: 20, borderRadius: 4 }} />
                    <div className="adm-shimmer" style={{ width: 60, height: 11 }} />
                    <div className="adm-shimmer" style={{ width: 90, height: 11 }} />
                  </div>
                ))}
              </div>
            ) : (
              <table className="usr-table">
                <thead>
                  <tr>
                    <th>Akun</th>
                    <th>Role</th>
                    <th
                      onClick={() => handleSort("total_transaksi")}
                      style={{ color: sortCol === "total_transaksi" ? "#888" : "" }}
                    >
                      Transaksi {sortCol === "total_transaksi" ? <span style={{ color: "#34d399" }}>{sortDir === "desc" ? "↓" : "↑"}</span> : ""}
                    </th>
                    <th
                      onClick={() => handleSort("total_profit")}
                      style={{ color: sortCol === "total_profit" ? "#888" : "" }}
                    >
                      Profit {sortCol === "total_profit" ? <span style={{ color: "#34d399" }}>{sortDir === "desc" ? "↓" : "↑"}</span> : ""}
                    </th>
                    <th
                      onClick={() => handleSort("created_at")}
                      style={{ color: sortCol === "created_at" ? "#888" : "" }}
                    >
                      Bergabung {sortCol === "created_at" ? <span style={{ color: "#34d399" }}>{sortDir === "desc" ? "↓" : "↑"}</span> : ""}
                    </th>
                    <th style={{ textAlign: "right" }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedUsers.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{
                            width: 32, height: 32, borderRadius: 7, flexShrink: 0,
                            background: u.role === "super_admin" ? "rgba(52,211,153,0.1)" : u.role === "admin" ? "rgba(251,191,36,0.08)" : "rgba(255,255,255,0.04)",
                            color: u.role === "super_admin" ? "#34d399" : u.role === "admin" ? "#fbbf24" : "#444",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 12, fontWeight: 800, fontFamily: "'IBM Plex Mono', monospace",
                          }}>
                            {u.username?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: "#ccc" }}>{u.username}</p>
                            <p style={{ margin: 0, fontSize: 10, color: "#2a2a2a", fontFamily: "'IBM Plex Mono',monospace", marginTop: 2 }}>{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td><RoleBadge role={u.role} /></td>
                      <td style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11, color: "#555" }}>
                        {u.total_transaksi ?? 0}
                      </td>
                      <td style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11, fontWeight: 800, color: Number(u.total_profit) >= 0 ? "#34d399" : "#f87171" }}>
                        {Number(u.total_profit) >= 0 ? "+" : ""}{fmt(u.total_profit)}
                      </td>
                      <td style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 10, color: "#2a2a2a", whiteSpace: "nowrap" }}>
                        {fmtDate(u.created_at)}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                          <button
                            className="act-btn"
                            onClick={() => setDetailUserId(u.id)}
                            style={{ background: "rgba(255,255,255,0.04)", color: "#555", borderColor: "rgba(255,255,255,0.08)" }}
                          >
                            INFO
                          </button>
                          {isSuperAdmin && (
                            <>
                              <button
                                className="act-btn"
                                onClick={() => setModal({ type: "role", user: u })}
                                style={{ background: "rgba(251,191,36,0.07)", color: "#fbbf24", borderColor: "rgba(251,191,36,0.18)" }}
                              >
                                ROLE
                              </button>
                              {u.role !== "super_admin" && (
                                <button
                                  className="act-btn"
                                  onClick={() => setModal({ type: "delete", user: u })}
                                  style={{ background: "rgba(239,68,68,0.07)", color: "#ef4444", borderColor: "rgba(239,68,68,0.18)" }}
                                >
                                  DEL
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {sortedUsers.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", padding: "48px 20px", fontFamily: "'IBM Plex Mono',monospace", fontSize: 11, color: "#222", letterSpacing: "0.1em" }}>
                        NO RECORDS FOUND
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

        </div>
      </div>

      {modal?.type === "role"   && <ChangeRoleModal user={modal.user} onClose={closeModal} onChanged={afterAction} />}
      {modal?.type === "delete" && <DeleteUserModal user={modal.user} onClose={closeModal} onDeleted={afterAction} />}
      {detailUserId             && <UserDetailDrawer userId={detailUserId} onClose={() => setDetailUserId(null)} />}
    </>
  );
}