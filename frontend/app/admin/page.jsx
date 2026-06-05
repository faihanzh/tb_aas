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
    <span style={{
      background: s.bg, color: s.color,
      border: `1px solid ${s.border}`,
      fontSize: 10, fontWeight: 700,
      padding: "3px 9px", borderRadius: 4,
      letterSpacing: "0.07em", textTransform: "uppercase",
      fontFamily: "'IBM Plex Mono', monospace",
    }}>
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
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" /></svg>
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
            value={confirm} onChange={e => setConfirm(e.target.value)}
            placeholder={user.username}
            style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, fontSize: 12, color: "#f0f0f0", fontFamily: "'IBM Plex Mono', monospace", outline: "none" }}
          />
        </div>

        {error && <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", padding: "10px 14px", borderRadius: 8, fontSize: 12, marginBottom: 12 }}>{error}</div>}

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

// ── Activity Log Item ─────────────────────────────────────────────────────────
function ActivityItem({ icon, text, time, type = "neutral" }) {
  const colors = { danger: "#f87171", success: "#34d399", neutral: "#555", warning: "#fbbf24" };
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
      <div style={{ width: 28, height: 28, borderRadius: 6, background: `${colors[type]}18`, border: `1px solid ${colors[type]}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, flexShrink: 0, marginTop: 1 }}>
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <p style={{ fontSize: 12, color: "#888", margin: 0, lineHeight: 1.5 }}>{text}</p>
        <p style={{ fontSize: 10, color: "#333", margin: 0, marginTop: 3, fontFamily: "'IBM Plex Mono', monospace" }}>{time}</p>
      </div>
    </div>
  );
}

// ── Shimmer ───────────────────────────────────────────────────────────────────
function Shimmer({ w, h, radius = 5 }) {
  return <div className="adm-shimmer" style={{ width: w, height: h, borderRadius: radius }} />;
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [sortCol, setSortCol] = useState("created_at");
  const [sortDir, setSortDir] = useState("desc");
  const [activityLog, setActivityLog] = useState([]);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const t = token();
    const u = localStorage.getItem("user");
    if (!t) { router.push("/login"); return; }
    const parsed = u ? JSON.parse(u) : null;
    if (!parsed || !["admin", "super_admin"].includes(parsed.role)) {
      router.push("/dashboard"); return;
    }
    setCurrentUser(parsed);
  }, [router]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) setStats(data.data);
    } catch {}
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (filterRole) params.set("role", filterRole);
      const res = await fetch(`${API}/admin/users?${params}`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) setUsers(data.data);
    } catch {}
  }, [search, filterRole]);

  useEffect(() => {
    if (!currentUser) return;
    const init = async () => {
      setLoading(true);
      await Promise.all([fetchStats(), fetchUsers()]);
      setLoading(false);
    };
    init();
  }, [currentUser, fetchStats, fetchUsers]);

  const isSuperAdmin = currentUser?.role === "super_admin";
  const u = stats?.users;

  const closeModal = () => setModal(null);
  const afterAction = (actionLabel) => {
    closeModal();
    setActivityLog(prev => [{
      icon: "✓",
      text: actionLabel,
      time: new Date().toLocaleTimeString("id-ID"),
      type: "success",
    }, ...prev.slice(0, 9)]);
    fetchUsers();
    fetchStats();
  };

  const sortedUsers = [...users].sort((a, b) => {
    const va = sortCol === "created_at" ? new Date(a[sortCol]) : Number(a[sortCol]) || 0;
    const vb = sortCol === "created_at" ? new Date(b[sortCol]) : Number(b[sortCol]) || 0;
    return sortDir === "desc" ? (vb > va ? 1 : -1) : (va > vb ? 1 : -1);
  });

  const handleSort = (col) => {
    if (sortCol === col) setSortDir(d => d === "desc" ? "asc" : "desc");
    else { setSortCol(col); setSortDir("desc"); }
  };

  const roleCounts = { user: 0, admin: 0, super_admin: 0 };
  users.forEach(u => { if (roleCounts[u.role] !== undefined) roleCounts[u.role]++; });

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
        @keyframes modalIn {
          from { opacity: 0; transform: translate(-50%,-46%) scale(0.97); }
          to   { opacity: 1; transform: translate(-50%,-50%) scale(1); }
        }
        @keyframes shimmer {
          0%   { background-position: -600px 0; }
          100% { background-position:  600px 0; }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        .adm-root {
          min-height: 100vh;
          background: #080808;
          color: #e0e0e0;
          font-family: 'Sora', sans-serif;
        }
        .adm-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 28px 80px;
        }

        /* ── Topbar ── */
        .adm-topbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 0 18px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          margin-bottom: 30px;
          animation: fadeUp 0.4s ease both;
        }
        .adm-logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .adm-logo-icon {
          width: 36px; height: 36px;
          background: #f0f0f0;
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 11px; font-weight: 700;
          color: #080808;
        }
        .adm-logo-text h1 {
          font-size: 14px;
          font-weight: 700;
          color: #e0e0e0;
          letter-spacing: -0.3px;
        }
        .adm-logo-text p {
          font-size: 10px;
          color: #333;
          font-family: 'IBM Plex Mono', monospace;
          margin-top: 1px;
          letter-spacing: 0.06em;
        }
        .adm-topbar-right {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .adm-clock {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 12px;
          color: #555;
          text-align: right;
        }
        .adm-clock .time {
          font-size: 16px;
          color: #888;
          font-weight: 700;
          letter-spacing: 1px;
          display: block;
        }
        .adm-badge-role {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 7px 14px;
          border: 1px solid rgba(52,211,153,0.2);
          background: rgba(52,211,153,0.06);
          border-radius: 6px;
          font-size: 10px;
          font-family: 'IBM Plex Mono', monospace;
          color: #34d399;
          letter-spacing: 0.07em;
        }
        .adm-badge-role .dot {
          width: 6px; height: 6px;
          background: #34d399;
          border-radius: 50%;
          animation: blink 2s ease infinite;
        }

        /* ── Layout ── */
        .adm-layout {
          display: grid;
          grid-template-columns: 260px 1fr;
          gap: 16px;
          margin-bottom: 16px;
        }
        @media (max-width: 900px) { .adm-layout { grid-template-columns: 1fr; } }

        /* ── Sidebar ── */
        .adm-sidebar {
          display: flex;
          flex-direction: column;
          gap: 12px;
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
          padding: 14px 18px;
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

        /* ── Session info ── */
        .session-card {
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .session-avatar {
          width: 44px; height: 44px;
          border-radius: 10px;
          background: rgba(52,211,153,0.1);
          border: 1px solid rgba(52,211,153,0.2);
          display: flex; align-items: center; justify-content: center;
          font-size: 18px; font-weight: 800;
          color: #34d399;
          font-family: 'IBM Plex Mono', monospace;
          margin-bottom: 12px;
        }
        .session-name {
          font-size: 14px;
          font-weight: 700;
          color: #e0e0e0;
          letter-spacing: -0.3px;
        }
        .session-email {
          font-size: 10px;
          color: #333;
          font-family: 'IBM Plex Mono', monospace;
          margin-top: 2px;
          word-break: break-all;
        }
        .session-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: "6px 0";
          margin-top: 14px;
          padding-top: 14px;
          border-top: 1px solid rgba(255,255,255,0.05);
        }
        .session-row-label {
          font-size: 10px;
          color: #333;
          font-family: 'IBM Plex Mono', monospace;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .session-row-value {
          font-size: 11px;
          color: #666;
          font-family: 'IBM Plex Mono', monospace;
          font-weight: 700;
        }

        /* ── Quick actions ── */
        .qa-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 13px 18px;
          border-top: 1px solid rgba(255,255,255,0.04);
          cursor: pointer;
          border: none;
          background: transparent;
          width: 100%;
          text-align: left;
          transition: background 0.12s;
          font-family: 'Sora', sans-serif;
        }
        .qa-btn:first-child { border-top: none; }
        .qa-btn:hover { background: rgba(255,255,255,0.03); }
        .qa-icon {
          width: 28px; height: 28px;
          border-radius: 6px;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px;
          flex-shrink: 0;
        }
        .qa-label {
          font-size: 12px;
          font-weight: 600;
          color: #aaa;
          transition: color 0.12s;
        }
        .qa-btn:hover .qa-label { color: #e0e0e0; }
        .qa-arrow {
          margin-left: auto;
          color: #333;
          font-size: 14px;
          transition: transform 0.12s, color 0.12s;
        }
        .qa-btn:hover .qa-arrow { transform: translateX(2px); color: #666; }

        /* ── User count tiles ── */
        .count-tiles {
          padding: 14px;
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 8px;
        }
        .count-tile {
          padding: 12px 10px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 8px;
          text-align: center;
        }
        .count-tile-val {
          font-size: 20px;
          font-weight: 800;
          letter-spacing: -0.5px;
          line-height: 1;
          font-family: 'IBM Plex Mono', monospace;
        }
        .count-tile-lbl {
          font-size: 9px;
          color: #333;
          margin-top: 5px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          font-family: 'IBM Plex Mono', monospace;
        }

        /* ── Toolbar ── */
        .toolbar {
          display: flex;
          gap: 8px;
          padding: 14px 18px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          flex-wrap: wrap;
          align-items: center;
        }
        .toolbar-input {
          flex: 1;
          min-width: 180px;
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
        .toolbar-select {
          padding: 9px 12px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 6px;
          font-size: 11px;
          font-family: 'IBM Plex Mono', monospace;
          color: #555;
          outline: none;
          cursor: pointer;
        }
        .toolbar-select option { background: #111; }
        .toolbar-count {
          font-size: 10px;
          color: #333;
          font-family: 'IBM Plex Mono', monospace;
          white-space: nowrap;
          margin-left: 4px;
        }

        /* ── Table ── */
        .adm-table { width: 100%; border-collapse: collapse; }
        .adm-table thead tr { background: rgba(255,255,255,0.02); }
        .adm-table th {
          padding: 10px 18px;
          text-align: left;
          font-size: 9px;
          font-weight: 700;
          color: #2a2a2a;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          font-family: 'IBM Plex Mono', monospace;
          cursor: pointer;
          user-select: none;
          white-space: nowrap;
        }
        .adm-table th:hover { color: #555; }
        .adm-table td {
          padding: 13px 18px;
          font-size: 12px;
          color: #666;
          border-top: 1px solid rgba(255,255,255,0.04);
          transition: background 0.1s;
        }
        .adm-table tbody tr:hover td { background: rgba(255,255,255,0.02); }

        /* ── Shimmer ── */
        .adm-shimmer {
          background: linear-gradient(90deg,rgba(255,255,255,0.04) 25%,rgba(255,255,255,0.08) 50%,rgba(255,255,255,0.04) 75%);
          background-size: 600px 100%;
          animation: shimmer 1.6s infinite;
          border-radius: 4px;
        }

        /* ── Action buttons ── */
        .act-btn {
          padding: 4px 10px;
          border-radius: 4px;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
          border: 1px solid;
          font-family: 'IBM Plex Mono', monospace;
          letter-spacing: 0.07em;
          transition: all 0.12s;
          text-transform: uppercase;
        }

        /* ── Activity log ── */
        .log-empty {
          padding: 28px 18px;
          text-align: center;
          font-size: 10px;
          color: #222;
          font-family: 'IBM Plex Mono', monospace;
          letter-spacing: 0.08em;
        }
      `}</style>

      <div className="adm-root">
        <div className="adm-inner">

          {/* ── Topbar ── */}
          <div className="adm-topbar">
            <div className="adm-logo">
              <div className="adm-logo-icon">CP</div>
              <div className="adm-logo-text">
                <h1>Admin Dashboard</h1>
                <p>CONTROL PANEL · USER MANAGEMENT</p>
              </div>
            </div>
            <div className="adm-topbar-right">
              <div className="adm-clock">
                <span className="time">
                  {now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                </span>
                <span>{now.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
              </div>
              <div className="adm-badge-role">
                <span className="dot" />
                {isSuperAdmin ? "SUPER ADMIN" : "ADMIN"}
              </div>
            </div>
          </div>

          {/* ── Main layout: sidebar + content ── */}
          <div className="adm-layout">

            {/* Sidebar */}
            <div className="adm-sidebar">

              {/* Session info */}
              <div className="panel" style={{ animationDelay: "0.05s" }}>
                <div className="panel-hdr">
                  <div>
                    <p className="panel-title">Session</p>
                    <p className="panel-sub">Current admin</p>
                  </div>
                </div>
                <div className="session-card">
                  <div className="session-avatar">
                    {currentUser?.username?.[0]?.toUpperCase() || "A"}
                  </div>
                  <p className="session-name">{currentUser?.username || "—"}</p>
                  <p className="session-email">{currentUser?.email || "—"}</p>
                  <div className="session-row">
                    <span className="session-row-label">Role</span>
                    <RoleBadge role={currentUser?.role || "admin"} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                    <span className="session-row-label">Permissions</span>
                    <span className="session-row-value" style={{ color: isSuperAdmin ? "#34d399" : "#fbbf24" }}>
                      {isSuperAdmin ? "FULL ACCESS" : "READ + VIEW"}
                    </span>
                  </div>
                </div>
              </div>

              {/* User count tiles */}
              <div className="panel" style={{ animationDelay: "0.1s" }}>
                <div className="panel-hdr">
                  <div>
                    <p className="panel-title">User Summary</p>
                    <p className="panel-sub">Komposisi akun</p>
                  </div>
                </div>
                {loading ? (
                  <div style={{ padding: 14, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                    {[1, 2, 3].map(i => <Shimmer key={i} w="100%" h={56} radius={8} />)}
                  </div>
                ) : (
                  <div className="count-tiles">
                    {[
                      { val: roleCounts.user, label: "Users", color: "#60a5fa" },
                      { val: roleCounts.admin, label: "Admin", color: "#fbbf24" },
                      { val: roleCounts.super_admin, label: "Super", color: "#34d399" },
                    ].map(item => (
                      <div className="count-tile" key={item.label}>
                        <p className="count-tile-val" style={{ color: item.color }}>{item.val}</p>
                        <p className="count-tile-lbl">{item.label}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick actions */}
              <div className="panel" style={{ animationDelay: "0.15s" }}>
                <div className="panel-hdr">
                  <p className="panel-title">Quick Actions</p>
                </div>
                {[
                  { icon: "↺", bg: "rgba(96,165,250,0.1)", label: "Refresh Data", action: () => { fetchUsers(); fetchStats(); } },
                  { icon: "📊", bg: "rgba(167,139,250,0.1)", label: "Lihat Statistik", action: () => router.push("/admin/stats") },
                  { icon: "📋", bg: "rgba(251,191,36,0.1)", label: "Export User List", action: () => {} },
                ].map(item => (
                  <button key={item.label} className="qa-btn" onClick={item.action}>
                    <span className="qa-icon" style={{ background: item.bg }}>{item.icon}</span>
                    <span className="qa-label">{item.label}</span>
                    <span className="qa-arrow">›</span>
                  </button>
                ))}
              </div>

              {/* Activity log */}
              <div className="panel" style={{ animationDelay: "0.2s" }}>
                <div className="panel-hdr">
                  <div>
                    <p className="panel-title">Activity Log</p>
                    <p className="panel-sub">Aksi dalam sesi ini</p>
                  </div>
                </div>
                <div style={{ padding: "6px 18px 14px" }}>
                  {activityLog.length === 0 ? (
                    <p className="log-empty">— NO ACTIVITY YET —</p>
                  ) : (
                    activityLog.map((log, i) => (
                      <div key={i} style={{ animation: "slideIn 0.2s ease both" }}>
                        <ActivityItem {...log} />
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Main content: User registry */}
            <div>
              <div className="panel" style={{ animationDelay: "0.1s" }}>
                <div className="panel-hdr">
                  <div>
                    <p className="panel-title">User Registry</p>
                    <p className="panel-sub">{sortedUsers.length} akun ditemukan</p>
                  </div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    {isSuperAdmin && (
                      <div style={{ fontSize: 9, fontFamily: "'IBM Plex Mono',monospace", color: "#2a2a2a", padding: "4px 8px", border: "1px solid rgba(52,211,153,0.15)", borderRadius: 4, background: "rgba(52,211,153,0.04)", color: "#34d399" }}>
                        EDIT ENABLED
                      </div>
                    )}
                  </div>
                </div>

                <div className="toolbar">
                  <input
                    className="toolbar-input"
                    placeholder="⌕  Cari username atau email..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                  <select className="toolbar-select" value={filterRole} onChange={e => setFilterRole(e.target.value)}>
                    <option value="">SEMUA ROLE</option>
                    <option value="user">USER</option>
                    <option value="admin">ADMIN</option>
                    <option value="super_admin">SUPER ADMIN</option>
                  </select>
                  <span className="toolbar-count">{sortedUsers.length} results</span>
                </div>

                {loading ? (
                  <div style={{ padding: "16px 18px" }}>
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
                        <Shimmer w={32} h={32} radius={7} />
                        <div style={{ flex: 1 }}>
                          <Shimmer w="45%" h={11} />
                          <div style={{ marginTop: 6 }}><Shimmer w="30%" h={9} /></div>
                        </div>
                        <Shimmer w={65} h={20} radius={4} />
                        <Shimmer w={80} h={11} />
                        <Shimmer w={70} h={11} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Akun</th>
                        <th>Role</th>
                        <th
                          onClick={() => handleSort("total_transaksi")}
                          style={{ color: sortCol === "total_transaksi" ? "#888" : "" }}
                        >
                          Transaksi {sortCol === "total_transaksi" ? (sortDir === "desc" ? "↓" : "↑") : ""}
                        </th>
                        <th
                          onClick={() => handleSort("total_profit")}
                          style={{ color: sortCol === "total_profit" ? "#888" : "" }}
                        >
                          Profit {sortCol === "total_profit" ? (sortDir === "desc" ? "↓" : "↑") : ""}
                        </th>
                        <th
                          onClick={() => handleSort("created_at")}
                          style={{ color: sortCol === "created_at" ? "#888" : "" }}
                        >
                          Bergabung {sortCol === "created_at" ? (sortDir === "desc" ? "↓" : "↑") : ""}
                        </th>
                        {isSuperAdmin && <th>Aksi</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {sortedUsers.map(usr => (
                        <tr key={usr.id}>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div style={{
                                width: 32, height: 32, borderRadius: 7, flexShrink: 0,
                                background: usr.role === "super_admin" ? "rgba(52,211,153,0.1)" : usr.role === "admin" ? "rgba(251,191,36,0.08)" : "rgba(255,255,255,0.04)",
                                color: usr.role === "super_admin" ? "#34d399" : usr.role === "admin" ? "#fbbf24" : "#444",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: 12, fontWeight: 800,
                                fontFamily: "'IBM Plex Mono', monospace",
                              }}>
                                {usr.username?.[0]?.toUpperCase()}
                              </div>
                              <div>
                                <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: "#ccc" }}>{usr.username}</p>
                                <p style={{ margin: 0, fontSize: 10, color: "#2a2a2a", fontFamily: "'IBM Plex Mono',monospace", marginTop: 2 }}>{usr.email}</p>
                              </div>
                            </div>
                          </td>
                          <td><RoleBadge role={usr.role} /></td>
                          <td style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11, color: "#555" }}>
                            {usr.total_transaksi ?? 0}
                          </td>
                          <td style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 11, fontWeight: 700, color: Number(usr.total_profit) >= 0 ? "#34d399" : "#f87171" }}>
                            {fmt(usr.total_profit)}
                          </td>
                          <td style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: 10, color: "#2a2a2a", whiteSpace: "nowrap" }}>
                            {fmtDate(usr.created_at)}
                          </td>
                          {isSuperAdmin && (
                            <td>
                              <div style={{ display: "flex", gap: 6 }}>
                                <button
                                  className="act-btn"
                                  onClick={() => setModal({ type: "role", user: usr })}
                                  style={{ background: "rgba(255,255,255,0.04)", color: "#555", borderColor: "rgba(255,255,255,0.08)" }}
                                >
                                  ROLE
                                </button>
                                {usr.role !== "super_admin" && (
                                  <button
                                    className="act-btn"
                                    onClick={() => setModal({ type: "delete", user: usr })}
                                    style={{ background: "rgba(239,68,68,0.07)", color: "#ef4444", borderColor: "rgba(239,68,68,0.18)" }}
                                  >
                                    DEL
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                      {sortedUsers.length === 0 && (
                        <tr>
                          <td colSpan={isSuperAdmin ? 6 : 5} style={{ textAlign: "center", padding: "48px 18px", fontFamily: "'IBM Plex Mono',monospace", fontSize: 11, color: "#222", letterSpacing: "0.1em" }}>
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

        </div>
      </div>

      {modal?.type === "role" && (
        <ChangeRoleModal
          user={modal.user}
          onClose={closeModal}
          onChanged={() => afterAction(`Role ${modal.user.username} diubah`)}
        />
      )}
      {modal?.type === "delete" && (
        <DeleteUserModal
          user={modal.user}
          onClose={closeModal}
          onDeleted={() => afterAction(`User ${modal.user.username} dihapus`)}
        />
      )}
    </>
  );
}