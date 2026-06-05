"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const token = () => localStorage.getItem("token");

function stripMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/#{1,6}\s/g, "")
    .replace(/`{1,3}[^`]*`{1,3}/g, "")
    .trim();
}

function formatRupiah(num) {
  if (!num) return null;
  return "Rp " + Number(num).toLocaleString("id-ID");
}

function formatDate(str) {
  return new Date(str).toLocaleDateString("id-ID", {
    day: "numeric", month: "long", year: "numeric",
  });
}

function EmptyState() {
  const router = useRouter();
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", textAlign: "center",
      padding: "80px 24px", animation: "fu 0.4s ease both",
    }}>
      <div style={{
        width: 72, height: 72, borderRadius: 20,
        background: "#fff", border: "0.5px solid #e8e8e4",
        boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 32, marginBottom: 24,
      }}>💡</div>
      <h3 style={{
        fontFamily: "'Instrument Serif', serif",
        fontSize: 24, fontWeight: 400, color: "#1a1a1a", margin: "0 0 10px",
      }}>Belum ada ide tersimpan</h3>
      <p style={{ fontSize: 13.5, color: "#999", lineHeight: 1.7, maxWidth: 320, margin: "0 0 28px" }}>
        Simpan ide bisnis dari hasil konsultasi dengan BizBot untuk ditinjau nanti.
      </p>
      <button onClick={() => router.push("/consultation")} style={{
        padding: "11px 28px", borderRadius: 10,
        background: "#1a1a1a", border: "none",
        fontSize: 13.5, fontWeight: 500, color: "#fff",
        cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
        transition: "opacity 0.15s",
      }}
        onMouseEnter={e => e.currentTarget.style.opacity = "0.8"}
        onMouseLeave={e => e.currentTarget.style.opacity = "1"}
      >
        Mulai Konsultasi →
      </button>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div style={{
      background: "#fff", border: "0.5px solid #e8e8e4",
      borderRadius: 16, padding: "22px 24px",
      display: "flex", flexDirection: "column", gap: 12,
    }}>
      <div className="shimmer" style={{ height: 18, width: "50%", borderRadius: 6 }} />
      <div className="shimmer" style={{ height: 12, width: "90%", borderRadius: 6 }} />
      <div className="shimmer" style={{ height: 12, width: "75%", borderRadius: 6 }} />
      <div className="shimmer" style={{ height: 12, width: "60%", borderRadius: 6 }} />
      <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
        <div className="shimmer" style={{ height: 28, width: 110, borderRadius: 20 }} />
      </div>
    </div>
  );
}

function IdeaCard({ idea, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    await onDelete(idea.id);
    setDeleting(false);
    setConfirmDelete(false);
  };

  const cleaned = idea.description ? stripMarkdown(idea.description) : "";
  const isLong = cleaned.length > 200;
  const displayDesc = isLong && !expanded ? cleaned.slice(0, 200) + "..." : cleaned;

  return (
    <div style={{
      background: "#fff", border: "0.5px solid #e8e8e4",
      borderRadius: 16, padding: "22px 24px",
      display: "flex", flexDirection: "column", gap: 12,
      animation: "fu 0.3s ease both",
      transition: "box-shadow 0.2s, border-color 0.2s",
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 6px 24px rgba(0,0,0,0.07)"; e.currentTarget.style.borderColor = "#d0d0cc"; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.borderColor = "#e8e8e4"; }}
    >
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <h3 style={{
          fontFamily: "'Instrument Serif', serif",
          fontSize: 18, fontWeight: 400, color: "#1a1a1a",
          margin: 0, lineHeight: 1.35, flex: 1,
        }}>{idea.title}</h3>
        <button
          onClick={() => setConfirmDelete(true)}
          style={{
            width: 30, height: 30, borderRadius: 8,
            border: "0.5px solid #e8e8e4", background: "none",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", color: "#ccc", flexShrink: 0,
            transition: "all 0.15s",
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#e05a5a"; e.currentTarget.style.color = "#e05a5a"; e.currentTarget.style.background = "#fff5f5"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#e8e8e4"; e.currentTarget.style.color = "#ccc"; e.currentTarget.style.background = "none"; }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
          </svg>
        </button>
      </div>

      {/* Description */}
      {cleaned && (
        <div>
          <p style={{ fontSize: 13, color: "#666", lineHeight: 1.75, margin: 0 }}>
            {displayDesc}
          </p>
          {isLong && (
            <button onClick={() => setExpanded(!expanded)} style={{
              background: "none", border: "none", padding: 0,
              fontSize: 12, color: "#aaa", cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif", marginTop: 6,
              textDecoration: "underline",
            }}>
              {expanded ? "Tampilkan lebih sedikit" : "Selengkapnya"}
            </button>
          )}
        </div>
      )}

      {/* Footer */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: "auto", paddingTop: 4 }}>
        {idea.estimated_capital && (
          <span style={{
            fontSize: 12, fontWeight: 500, color: "#2a9d6f",
            background: "#f0faf5", border: "0.5px solid #b8ebd7",
            borderRadius: 20, padding: "4px 12px",
          }}>
            💰 {formatRupiah(idea.estimated_capital)}
          </span>
        )}
        <span style={{ fontSize: 11.5, color: "#ccc", marginLeft: "auto" }}>
          {formatDate(idea.created_at)}
        </span>
      </div>

      {/* Confirm delete */}
      {confirmDelete && (
        <div style={{
          padding: "12px 14px", background: "#fff5f5", borderRadius: 10,
          border: "0.5px solid #fcc", display: "flex",
          alignItems: "center", justifyContent: "space-between", gap: 12,
          animation: "fu 0.2s ease both",
        }}>
          <p style={{ fontSize: 12.5, color: "#c0392b", margin: 0 }}>Hapus ide ini?</p>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => setConfirmDelete(false)} style={{
              padding: "5px 12px", borderRadius: 7,
              border: "0.5px solid #e8e8e4", background: "#fff",
              fontSize: 12, color: "#888", cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif",
            }}>Batal</button>
            <button onClick={handleDelete} disabled={deleting} style={{
              padding: "5px 14px", borderRadius: 7, border: "none",
              background: "#e05a5a", fontSize: 12, fontWeight: 500,
              color: "#fff", cursor: deleting ? "not-allowed" : "pointer",
              fontFamily: "'DM Sans', sans-serif", opacity: deleting ? 0.6 : 1,
            }}>
              {deleting ? "Menghapus..." : "Hapus"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function IdeasPage() {
  const router = useRouter();
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("token")) router.push("/login");
  }, [router]);

  const fetchIdeas = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/chat/ideas`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      if (data.success) setIdeas(data.data);
    } catch { }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchIdeas(); }, [fetchIdeas]);

  const handleDelete = async (id) => {
    try {
      await fetch(`${API}/chat/ideas/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token()}` },
      });
      setIdeas(prev => prev.filter(i => i.id !== id));
    } catch { }
  };

  const filtered = ideas.filter(i =>
    i.title.toLowerCase().includes(search.toLowerCase()) ||
    (i.description || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@400;500;600&display=swap');
        @keyframes fu { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
        * { box-sizing:border-box; margin:0; padding:0; }
        .shimmer { background:linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%); background-size:400px 100%; animation:shimmer 1.4s infinite; }
        .ideas-topbar { background:#fff; border-bottom:0.5px solid #ebebeb; padding:18px 32px; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; z-index:10; }
        .ideas-body { padding:28px 32px; }
        .stats-row { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-bottom:28px; }
        .stat-card { background:#fff; border:0.5px solid #e8e8e4; border-radius:14px; padding:18px 22px; }
        .stat-num { font-family:'Instrument Serif',serif; font-size:30px; color:#1a1a1a; line-height:1; }
        .stat-label { font-size:11.5px; color:#aaa; margin-top:5px; }
        .search-bar { display:flex; align-items:center; gap:10px; background:#fff; border:0.5px solid #e8e8e4; border-radius:12px; padding:10px 16px; margin-bottom:24px; transition:border-color .15s; }
        .search-bar:focus-within { border-color:#1a1a1a; }
        .search-inp { flex:1; border:none; background:transparent; font-size:13.5px; font-family:'DM Sans',sans-serif; color:#1a1a1a; outline:none; }
        .search-inp::placeholder { color:#bbb; }
        .grid { display:grid; grid-template-columns:repeat(2,1fr); gap:16px; }
        @media(max-width:860px){ .grid{grid-template-columns:1fr;} .stats-row{grid-template-columns:1fr 1fr;} }
        @media(max-width:600px){ .ideas-topbar,.ideas-body{padding-left:16px;padding-right:16px;} .stats-row{grid-template-columns:1fr;} }
      `}</style>

      {/* Topbar */}
      <div className="ideas-topbar">
        <div>
          <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, color: "#1a1a1a" }}>
            Ide Bisnis
          </div>
          <div style={{ fontSize: 12, color: "#bbb", marginTop: 2 }}>
            Semua ide yang kamu simpan dari konsultasi
          </div>
        </div>
        <button onClick={() => router.push("/consultation")} style={{
          padding: "9px 20px", borderRadius: 10,
          background: "#1a1a1a", border: "none",
          fontSize: 13, fontWeight: 500, color: "#fff",
          cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
          display: "flex", alignItems: "center", gap: 7,
          transition: "opacity 0.15s",
        }}
          onMouseEnter={e => e.currentTarget.style.opacity = "0.8"}
          onMouseLeave={e => e.currentTarget.style.opacity = "1"}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          Konsultasi Baru
        </button>
      </div>

      {/* Body */}
      <div className="ideas-body">
        {/* Stats */}
        {!loading && ideas.length > 0 && (
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-num">{ideas.length}</div>
              <div className="stat-label">Total Ide Tersimpan</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">{ideas.filter(i => i.estimated_capital).length}</div>
              <div className="stat-label">Ada Estimasi Modal</div>
            </div>
            <div className="stat-card">
              <div className="stat-num">{formatDate(ideas[ideas.length - 1].created_at).split(" ")[2]}</div>
              <div className="stat-label">Tahun Pertama Simpan</div>
            </div>
          </div>
        )}

        {/* Search */}
        {!loading && ideas.length > 0 && (
          <div className="search-bar">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#bbb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              className="search-inp"
              placeholder="Cari judul atau isi ide..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch("")} style={{ background:"none", border:"none", cursor:"pointer", color:"#bbb", fontSize:16, lineHeight:1 }}>✕</button>
            )}
          </div>
        )}

        {/* Cards */}
        {loading ? (
          <div className="grid">
            {[1,2,3,4].map(i => <SkeletonCard key={i}/>)}
          </div>
        ) : ideas.length === 0 ? (
          <EmptyState />
        ) : filtered.length === 0 ? (
          <div style={{ textAlign:"center", padding:"60px 24px", color:"#bbb", fontSize:13.5 }}>
            Tidak ada ide yang cocok dengan &quot;{search}&quot;
          </div>
        ) : (
          <div className="grid">
            {filtered.map(idea => (
              <IdeaCard key={idea.id} idea={idea} onDelete={handleDelete}/>
            ))}
          </div>
        )}
      </div>
    </>
  );
}