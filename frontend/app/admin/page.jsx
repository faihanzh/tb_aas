"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const token = () => localStorage.getItem("token");

const fmt = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", maximumFractionDigits: 0,
  }).format(Number(n) || 0);

const fmtDate = (d) =>
  new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

// ── Role Badge ─────────────────────────────────────────────────────────────────
function RoleBadge({ role }) {
  const map = {
    user: { bg: "#f0f0f0", color: "#888", label: "User" },
    admin: { bg: "#fff8e6", color: "#c8960e", label: "Admin" },
    super_admin: { bg: "#f0faf5", color: "#2a9d6f", label: "Super Admin" },
  };
  const s = map[role] || map.user;
  return (
    <span style={{ background: s.bg, color: s.color, fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20 }}>
      {s.label}
    </span>
  );
}

// ── Change Role Modal ──────────────────────────────────────────────────────────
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
      if (!res.ok) { setError(data.message); return; }
      onChanged();
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 100, backdropFilter: "blur(4px)" }} />
      <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "#fff", borderRadius: 16, width: "100%", maxWidth: 380, zIndex: 101, padding: "28px", boxShadow: "0 24px 60px rgba(0,0,0,0.18)", animation: "popIn 0.2s ease both" }}>
        <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, marginBottom: 6, color: "#1a1a1a" }}>Ubah Role</h3>
        <p style={{ fontSize: 13, color: "#999", marginBottom: 20 }}>{user.username} · {user.email}</p>

        {error && <div style={{ background: "#fff4f4", border: "1px solid #ffd5d5", color: "#c0392b", padding: "10px 14px", borderRadius: 10, fontSize: 13, marginBottom: 16 }}>{error}</div>}

        {["user", "admin", "super_admin"].map((r) => (
          <div key={r} onClick={() => setRole(r)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", border: `1.5px solid ${role === r ? "#1a1a1a" : "#ebebeb"}`, borderRadius: 10, marginBottom: 8, cursor: "pointer", background: role === r ? "#fafafa" : "#fff", transition: "all 0.15s" }}>
            <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${role === r ? "#1a1a1a" : "#ddd"}`, background: role === r ? "#1a1a1a" : "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {role === r && <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#fff" }} />}
            </div>
            <RoleBadge role={r} />
            <span style={{ fontSize: 12, color: "#bbb", marginLeft: "auto" }}>
              {r === "user" ? "Akses normal" : r === "admin" ? "Lihat statistik" : "Akses penuh"}
            </span>
          </div>
        ))}

        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "12px", background: "#f5f5f5", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", color: "#666" }}>Batal</button>
          <button onClick={handleSave} disabled={loading} style={{ flex: 1, padding: "12px", background: "#1a1a1a", color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", opacity: loading ? 0.6 : 1 }}>
            {loading ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </div>
    </>
  );
}

// ── Delete User Modal ──────────────────────────────────────────────────────────
function DeleteUserModal({ user, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 100, backdropFilter: "blur(4px)" }} />
      <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "#fff", borderRadius: 16, width: "100%", maxWidth: 360, zIndex: 101, padding: "28px", boxShadow: "0 20px 50px rgba(0,0,0,0.15)", animation: "popIn 0.2s ease both" }}>
        <div style={{ fontSize: 36, textAlign: "center", marginBottom: 12 }}>🗑️</div>
        <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, textAlign: "center", marginBottom: 8, color: "#1a1a1a" }}>Hapus User?</h3>
        <p style={{ fontSize: 13, color: "#999", textAlign: "center", marginBottom: 6 }}>
          <strong style={{ color: "#444" }}>{user.username}</strong> beserta semua data produk dan transaksinya akan dihapus permanen.
        </p>
        {error && <div style={{ background: "#fff4f4", border: "1px solid #ffd5d5", color: "#c0392b", padding: "10px 14px", borderRadius: 10, fontSize: 13, margin: "12px 0" }}>{error}</div>}
        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "11px", background: "#f5f5f5", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", color: "#666" }}>Batal</button>
          <button onClick={handleDelete} disabled={loading} style={{ flex: 1, padding: "11px", background: "#e05a5a", color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", opacity: loading ? 0.6 : 1 }}>
            {loading ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </>
  );
}

// ── Stat Card ──────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, color = "#1a1a1a", delay }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #ebebeb", borderRadius: 14, padding: "20px 22px", flex: 1, minWidth: 150, animation: "fadeUp 0.4s ease both", animationDelay: delay }}>
      <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#bbb", textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</p>
      <p style={{ margin: "8px 0 3px", fontSize: 24, fontWeight: 700, color, letterSpacing: "-0.5px" }}>{value}</p>
      {sub && <p style={{ margin: 0, fontSize: 11, color: "#bbb" }}>{sub}</p>}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // { type: "role"|"delete", user }
  const [activeTab, setActiveTab] = useState("stats");

  // Auth guard — hanya admin & super_admin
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

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) setStats(data.data);
    } catch { /* silent */ }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (filterRole) params.set("role", filterRole);
      const res = await fetch(`${API}/admin/users?${params}`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await res.json();
      if (data.success) setUsers(data.data);
    } catch { /* silent */ }
  }, [search, filterRole]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([fetchStats(), fetchUsers()]);
      setLoading(false);
    };
    if (currentUser) init();
  }, [currentUser, fetchStats, fetchUsers]);

  const isSuperAdmin = currentUser?.role === "super_admin";
  const s = stats?.sales;
  const u = stats?.users;

  const closeModal = () => setModal(null);
  const afterAction = () => { closeModal(); fetchUsers(); fetchStats(); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)} }
        @keyframes popIn { from{opacity:0;transform:translate(-50%,-48%) scale(0.96)}to{opacity:1;transform:translate(-50%,-50%) scale(1)} }
        @keyframes shimmer { 0%{background-position:-400px 0}100%{background-position:400px 0} }
        *{box-sizing:border-box;margin:0;padding:0}
        body{font-family:'DM Sans',sans-serif}

        .page{min-height:100vh;background:#f7f7f5;font-family:'DM Sans',sans-serif}
        .inner{max-width:1100px;margin:0 auto;padding:36px 24px 60px}

        .hdr{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:28px;animation:fadeUp 0.4s ease both}
        .hdr-title{font-family:'Playfair Display',serif;font-size:26px;font-weight:700;color:#1a1a1a}
        .hdr-sub{font-size:13px;color:#bbb;margin-top:3px}
        .hdr-badge{padding:6px 14px;border-radius:20px;font-size:12px;font-weight:700;background:#1a1a1a;color:#c8a96e}

        .tabs{display:flex;gap:8px;margin-bottom:24px;animation:fadeUp 0.4s ease 0.05s both}
        .tab{padding:9px 18px;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer;border:1.5px solid #e8e8e8;background:#fff;color:#999;font-family:'DM Sans',sans-serif;transition:all 0.15s}
        .tab.active{background:#1a1a1a;color:#fff;border-color:#1a1a1a}

        .cards{display:flex;gap:14px;margin-bottom:20px;flex-wrap:wrap}

        .panel{background:#fff;border:1px solid #ebebeb;border-radius:14px;overflow:hidden;animation:fadeUp 0.4s ease 0.15s both;margin-bottom:20px}
        .panel-hdr{padding:16px 22px;border-bottom:1px solid #f4f4f4;display:flex;justify-content:space-between;align-items:center}
        .panel-title{font-size:14px;font-weight:700;color:#1a1a1a}
        .panel-sub{font-size:12px;color:#bbb}

        .toolbar{display:flex;gap:10px;padding:14px 22px;border-bottom:1px solid #f4f4f4;flex-wrap:wrap}
        .search-in{flex:1;min-width:180px;padding:9px 14px;border:1.5px solid #e8e8e8;border-radius:9px;font-size:13px;font-family:'DM Sans',sans-serif;color:#333;outline:none}
        .search-in:focus{border-color:#1a1a1a}
        .filter-sel{padding:9px 14px;border:1.5px solid #e8e8e8;border-radius:9px;font-size:13px;font-family:'DM Sans',sans-serif;color:#555;background:#fff;outline:none;cursor:pointer}

        table{width:100%;border-collapse:collapse}
        thead tr{background:#fafafa}
        th{padding:9px 20px;text-align:left;font-size:10px;font-weight:700;color:#bbb;letter-spacing:0.08em;text-transform:uppercase}
        td{padding:13px 20px;font-size:13px;color:#444;border-top:1px solid #f5f5f5}
        tbody tr:hover td{background:#fafafa}

        .btn-sm{padding:5px 12px;border-radius:7px;font-size:12px;font-weight:600;cursor:pointer;border:none;font-family:'DM Sans',sans-serif;transition:opacity 0.15s}
        .btn-sm:hover{opacity:0.8}

        .shimmer{background:linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%);background-size:400px 100%;animation:shimmer 1.4s infinite;border-radius:6px}

        .top-item{display:flex;justify-content:space-between;align-items:center;padding:12px 22px;border-top:1px solid #f5f5f5}
        .top-item:first-child{border-top:none}

        @media(max-width:640px){
          .cards{flex-direction:column}
          th:nth-child(4),td:nth-child(4),th:nth-child(5),td:nth-child(5){display:none}
        }
      `}</style>

      <div className="page">
        <div className="inner">

          {/* header */}
          <div className="hdr">
            <div>
              <h1 className="hdr-title">Admin Panel</h1>
              <p className="hdr-sub">Statistik & manajemen platform</p>
            </div>
            <span className="hdr-badge">{isSuperAdmin ? "⭐ Super Admin" : "🔧 Admin"}</span>
          </div>

          {/* tabs */}
          <div className="tabs">
            <button className={`tab${activeTab === "stats" ? " active" : ""}`} onClick={() => setActiveTab("stats")}>📊 Statistik</button>
            <button className={`tab${activeTab === "users" ? " active" : ""}`} onClick={() => setActiveTab("users")}>👥 Kelola User</button>
          </div>

          {/* ── TAB: STATISTIK ── */}
          {activeTab === "stats" && (
            <>
              {/* summary cards */}
              <div className="cards">
                {loading ? [1,2,3,4].map(i => (
                  <div key={i} style={{ background:"#fff", border:"1px solid #ebebeb", borderRadius:14, padding:"20px 22px", flex:1, minWidth:150 }}>
                    <div className="shimmer" style={{ height:10, width:70, marginBottom:10 }} />
                    <div className="shimmer" style={{ height:28, width:120 }} />
                  </div>
                )) : (<>
                  <StatCard label="Total User" value={u?.total_users || 0} sub={`${u?.total_admin || 0} admin`} delay="0.1s" />
                  <StatCard label="Total Transaksi" value={s?.total_transaksi || 0} sub="Semua user" delay="0.12s" />
                  <StatCard label="Total Pemasukan" value={fmt(s?.total_pemasukan)} color="#1a1a1a" delay="0.14s" />
                  <StatCard label="Total Profit" value={fmt(s?.total_profit)} color={Number(s?.total_profit) >= 0 ? "#2a9d6f" : "#e05a5a"} delay="0.16s" />
                </>)}
              </div>

              {/* top users + extra stats */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16 }}>
                {/* top users */}
                <div className="panel">
                  <div className="panel-hdr">
                    <div>
                      <p className="panel-title">User Paling Aktif</p>
                      <p className="panel-sub">Berdasarkan jumlah transaksi</p>
                    </div>
                  </div>
                  {loading ? (
                    <div style={{ padding: "16px 22px" }}>
                      {[1,2,3].map(i => <div key={i} className="shimmer" style={{ height:14, marginBottom:14, borderRadius:6 }} />)}
                    </div>
                  ) : stats?.top_users?.length > 0 ? (
                    stats.top_users.map((u, i) => (
                      <div className="top-item" key={u.id}>
                        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                          <div style={{ width:28, height:28, borderRadius:"50%", background:"#1a1a1a", color:"#c8a96e", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, flexShrink:0 }}>
                            {u.username?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p style={{ margin:0, fontSize:13, fontWeight:600, color:"#222" }}>{u.username}</p>
                            <p style={{ margin:0, fontSize:11, color:"#bbb" }}>{u.email}</p>
                          </div>
                        </div>
                        <div style={{ textAlign:"right" }}>
                          <p style={{ margin:0, fontSize:13, fontWeight:700, color:"#2a9d6f" }}>{fmt(u.total_profit)}</p>
                          <p style={{ margin:0, fontSize:11, color:"#bbb" }}>{u.total_transaksi} transaksi</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ padding:"32px 22px", textAlign:"center", color:"#ccc", fontSize:13 }}>Belum ada transaksi</div>
                  )}
                </div>

                {/* extra stats */}
                <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
                  {[
                    { label:"Total Produk", value: stats?.products?.total_products || 0, icon:"📦" },
                    { label:"Total Konsultasi", value: stats?.consultations?.total_consultations || 0, icon:"💬" },
                    { label:"Jumlah Admin", value: u?.total_admin || 0, icon:"🔧" },
                    { label:"Super Admin", value: u?.total_super_admin || 0, icon:"⭐" },
                  ].map(item => (
                    <div key={item.label} style={{ background:"#fff", border:"1px solid #ebebeb", borderRadius:12, padding:"16px 18px", display:"flex", alignItems:"center", gap:12, animation:"fadeUp 0.4s ease both" }}>
                      <span style={{ fontSize:24 }}>{item.icon}</span>
                      <div>
                        <p style={{ margin:0, fontSize:10, fontWeight:700, color:"#bbb", textTransform:"uppercase", letterSpacing:"0.07em" }}>{item.label}</p>
                        <p style={{ margin:"4px 0 0", fontSize:20, fontWeight:700, color:"#1a1a1a" }}>{loading ? "—" : item.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ── TAB: KELOLA USER ── */}
          {activeTab === "users" && (
            <div className="panel">
              <div className="panel-hdr">
                <div>
                  <p className="panel-title">Semua User</p>
                  <p className="panel-sub">{users.length} user terdaftar</p>
                </div>
              </div>

              <div className="toolbar">
                <input className="search-in" placeholder="🔍 Cari nama atau email..." value={search}
                  onChange={e => setSearch(e.target.value)} />
                <select className="filter-sel" value={filterRole} onChange={e => setFilterRole(e.target.value)}>
                  <option value="">Semua Role</option>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>

              {loading ? (
                <div style={{ padding:"16px 22px" }}>
                  {[1,2,3,4].map(i => (
                    <div key={i} style={{ display:"flex", gap:16, marginBottom:14 }}>
                      <div className="shimmer" style={{ width:120, height:14 }} />
                      <div className="shimmer" style={{ flex:1, height:14 }} />
                      <div className="shimmer" style={{ width:80, height:14 }} />
                    </div>
                  ))}
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>Transaksi</th>
                      <th>Total Profit</th>
                      <th>Bergabung</th>
                      {isSuperAdmin && <th>Aksi</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id}>
                        <td>
                          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                            <div style={{ width:30, height:30, borderRadius:"50%", background: u.role === "super_admin" ? "#c8a96e" : u.role === "admin" ? "#1a1a1a" : "#f0f0f0", color: u.role === "user" ? "#888" : "#fff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, flexShrink:0 }}>
                              {u.username?.[0]?.toUpperCase()}
                            </div>
                            <div>
                              <p style={{ margin:0, fontSize:13, fontWeight:600, color:"#222" }}>{u.username}</p>
                              <p style={{ margin:0, fontSize:11, color:"#bbb" }}>{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td><RoleBadge role={u.role} /></td>
                        <td style={{ color:"#888" }}>{u.total_transaksi} transaksi</td>
                        <td style={{ fontWeight:600, color: Number(u.total_profit) >= 0 ? "#2a9d6f" : "#e05a5a" }}>{fmt(u.total_profit)}</td>
                        <td style={{ color:"#bbb", whiteSpace:"nowrap" }}>{fmtDate(u.created_at)}</td>
                        {isSuperAdmin && (
                          <td>
                            <div style={{ display:"flex", gap:6 }}>
                              <button className="btn-sm" onClick={() => setModal({ type:"role", user: u })}
                                style={{ background:"#f0f0f0", color:"#555" }}>
                                Ubah Role
                              </button>
                              {u.role !== "super_admin" && (
                                <button className="btn-sm" onClick={() => setModal({ type:"delete", user: u })}
                                  style={{ background:"#fff4f4", color:"#e05a5a" }}>
                                  Hapus
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

        </div>
      </div>

      {/* modals */}
      {modal?.type === "role" && <ChangeRoleModal user={modal.user} onClose={closeModal} onChanged={afterAction} />}
      {modal?.type === "delete" && <DeleteUserModal user={modal.user} onClose={closeModal} onDeleted={afterAction} />}
    </>
  );
}