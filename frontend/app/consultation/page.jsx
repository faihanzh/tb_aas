"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const token = () => localStorage.getItem("token");

const SUGGESTIONS = [
  { icon: "📈", label: "Cara meningkatkan penjualan produk", text: "Bagaimana cara meningkatkan penjualan produk saya?" },
  { icon: "📣", label: "Strategi marketing efektif UMKM", text: "Strategi marketing yang efektif untuk UMKM?" },
  { icon: "🧮", label: "Menghitung harga jual yang tepat", text: "Cara menghitung harga jual yang tepat?" },
  { icon: "📦", label: "Tips kelola stok agar tidak rugi", text: "Tips mengelola stok agar tidak rugi?" },
  { icon: "🔍", label: "Cara analisis kompetitor pasar", text: "Bagaimana cara menganalisis kompetitor di pasar?" },
];

function now() {
  return new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

// ── Modal Simpan Ide ──────────────────────────────────────────────────────────
function SaveIdeaModal({ content, onClose, onSave }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState(content.slice(0, 300));
  const [capital, setCapital] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!title.trim()) { setError("Judul wajib diisi."); return; }
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`${API}/chat/ideas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          estimated_capital: capital ? Number(capital.replace(/\D/g, "")) : null,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onSave();
      } else {
        setError(data.message || "Gagal menyimpan.");
      }
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{
      position: "fixed", inset: 0,
      background: "rgba(0,0,0,0.45)",
      zIndex: 999,
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 16,
      animation: "fu 0.2s ease both",
    }} onClick={onClose}>
      <div style={{
        background: "#fff",
        borderRadius: 16,
        padding: "28px 28px 24px",
        width: "100%", maxWidth: 460,
        boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
      }} onClick={e => e.stopPropagation()}>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: "#1a1a1a", margin: 0 }}>Simpan Ide Bisnis</h3>
            <p style={{ fontSize: 12, color: "#bbb", margin: "3px 0 0" }}>Ide ini akan disimpan ke koleksimu</p>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#bbb", fontSize: 18, lineHeight: 1, padding: 2 }}>✕</button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 6 }}>
              Judul Ide <span style={{ color: "#e05a5a" }}>*</span>
            </label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Contoh: Jualan Kopi Susu Kekinian"
              style={{
                width: "100%", padding: "10px 12px",
                border: `1px solid ${error && !title ? "#e05a5a" : "#e8e8e4"}`,
                borderRadius: 10, fontSize: 13.5,
                fontFamily: "'DM Sans', sans-serif",
                color: "#1a1a1a", outline: "none",
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 6 }}>Deskripsi</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4}
              style={{
                width: "100%", padding: "10px 12px",
                border: "1px solid #e8e8e4",
                borderRadius: 10, fontSize: 13,
                fontFamily: "'DM Sans', sans-serif",
                color: "#1a1a1a", outline: "none",
                resize: "vertical", lineHeight: 1.6,
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#555", display: "block", marginBottom: 6 }}>
              Estimasi Modal (opsional)
            </label>
            <input
              value={capital}
              onChange={e => {
                const num = e.target.value.replace(/\D/g, "");
                setCapital(num ? Number(num).toLocaleString("id-ID") : "");
              }}
              placeholder="Contoh: 5.000.000"
              style={{
                width: "100%", padding: "10px 12px",
                border: "1px solid #e8e8e4",
                borderRadius: 10, fontSize: 13.5,
                fontFamily: "'DM Sans', sans-serif",
                color: "#1a1a1a", outline: "none",
              }}
            />
          </div>

          {error && <p style={{ fontSize: 12, color: "#e05a5a", margin: 0 }}>{error}</p>}
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button onClick={onClose} style={{
            flex: 1, padding: "11px 0",
            border: "1px solid #e8e8e4", borderRadius: 10,
            background: "none", fontSize: 13.5, fontWeight: 500,
            color: "#888", cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
          }}>Batal</button>
          <button onClick={handleSave} disabled={saving} style={{
            flex: 2, padding: "11px 0",
            border: "none", borderRadius: 10,
            background: saving ? "#ccc" : "#1a1a1a",
            fontSize: 13.5, fontWeight: 600,
            color: "#fff", cursor: saving ? "not-allowed" : "pointer",
            fontFamily: "'DM Sans', sans-serif",
          }}>
            {saving ? "Menyimpan..." : "💾 Simpan Ide"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function Toast({ message, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2500);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div style={{
      position: "fixed", bottom: 28, right: 28,
      background: "#1a1a1a", color: "#fff",
      padding: "12px 20px", borderRadius: 12,
      fontSize: 13.5, fontWeight: 500,
      zIndex: 1000,
      display: "flex", alignItems: "center", gap: 10,
      animation: "fu 0.25s ease both",
      boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
    }}>
      <span style={{ fontSize: 16 }}>✅</span>
      {message}
    </div>
  );
}

// ── Pesan ─────────────────────────────────────────────────────────────────────
function Message({ msg, onSaveIdea }) {
  const isUser = msg.role === "user";
  const [hovered, setHovered] = useState(false);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: isUser ? "flex-end" : "flex-start" }}>
      <div
        style={{ display: "flex", gap: 10, flexDirection: isUser ? "row-reverse" : "row", animation: "fu 0.25s ease both" }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div style={{
          width: 28, height: 28, borderRadius: "50%",
          background: isUser ? "#f0f0f0" : "#1a1a1a",
          color: isUser ? "#888" : "#c8a96e",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: isUser ? 11 : 13, fontWeight: 500,
          fontFamily: isUser ? "'DM Sans', sans-serif" : "'Instrument Serif', serif",
          flexShrink: 0, marginTop: 2,
          border: "0.5px solid rgba(0,0,0,0.08)",
        }}>
          {isUser ? (msg.avatar || "K") : "B"}
        </div>

        <div style={{
          maxWidth: "68%", padding: "10px 14px",
          borderRadius: 16,
          borderBottomRightRadius: isUser ? 4 : 16,
          borderBottomLeftRadius: isUser ? 16 : 4,
          fontSize: 13.5, lineHeight: 1.65, whiteSpace: "pre-wrap",
          background: isUser ? "#1a1a1a" : "#f7f7f5",
          color: isUser ? "#fff" : "#1a1a1a",
          border: isUser ? "none" : "0.5px solid #e8e8e4",
        }}>
          {msg.content}
        </div>

        <div style={{ fontSize: 10, color: "#bbb", alignSelf: "flex-end", paddingBottom: 2, flexShrink: 0 }}>
          {msg.time || ""}
        </div>
      </div>

      {/* Tombol Simpan Ide — hanya muncul di pesan AI saat hover */}
      {!isUser && (
        <div style={{
  marginLeft: 38, marginTop: 5,
  opacity: 1,
  pointerEvents: "auto",
}}>
          <button
            onClick={() => onSaveIdea(msg.content)}
            style={{
              display: "flex", alignItems: "center", gap: 5,
              padding: "5px 12px",
              border: "0.5px solid #e8e8e4", borderRadius: 20,
              background: "#fff", fontSize: 11.5, fontWeight: 500,
              color: "#888", cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#1a1a1a"; e.currentTarget.style.color = "#1a1a1a"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "#e8e8e4"; e.currentTarget.style.color = "#888"; }}
          >
            💾 Simpan ide ini
          </button>
        </div>
      )}
    </div>
  );
}

function TypingIndicator() {
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
      <div style={{
        width: 28, height: 28, borderRadius: "50%",
        background: "#1a1a1a", color: "#c8a96e",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'Instrument Serif', serif", fontSize: 13, flexShrink: 0,
      }}>B</div>
      <div style={{
        background: "#f7f7f5", border: "0.5px solid #e8e8e4",
        borderRadius: 16, borderBottomLeftRadius: 4,
        padding: "12px 16px", display: "flex", gap: 5, alignItems: "center",
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 6, height: 6, borderRadius: "50%", background: "#bbb",
            animation: "bounce 1.2s ease infinite",
            animationDelay: `${i * 0.2}s`,
          }} />
        ))}
      </div>
    </div>
  );
}

function EmptyState({ onSuggest }) {
  return (
    <div style={{
      flex: 1, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      textAlign: "center", padding: "32px 24px",
      animation: "fu 0.35s ease both",
    }}>
      <div style={{
        width: 52, height: 52, borderRadius: 14,
        background: "#f7f7f5", border: "0.5px solid #e8e8e4",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: "'Instrument Serif', serif",
        fontSize: 24, color: "#1a1a1a", marginBottom: 16,
      }}>B</div>
      <h3 style={{ fontFamily: "'Instrument Serif', serif", fontSize: 20, fontWeight: 400, color: "#1a1a1a", margin: "0 0 8px" }}>
        Halo! Ada yang bisa dibantu?
      </h3>
      <p style={{ fontSize: 13, color: "#999", lineHeight: 1.6, maxWidth: 300, margin: "0 0 24px" }}>
        Tanyakan strategi bisnis, perhitungan harga, tips penjualan, atau apapun tentang usahamu.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%", maxWidth: 360 }}>
        {SUGGESTIONS.map((s) => (
          <button key={s.text} onClick={() => onSuggest(s.text)} style={{
            background: "#f7f7f5", border: "0.5px solid #e8e8e4",
            borderRadius: 10, padding: "10px 14px",
            fontSize: 12.5, color: "#555", textAlign: "left",
            cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
            display: "flex", alignItems: "center", gap: 10, transition: "all 0.15s",
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.borderColor = "#ccc"; e.currentTarget.style.color = "#1a1a1a"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "#f7f7f5"; e.currentTarget.style.borderColor = "#e8e8e4"; e.currentTarget.style.color = "#555"; }}
          >
            <span style={{ fontSize: 15 }}>{s.icon}</span>{s.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function ConsultationPage() {
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [user, setUser] = useState(null);
  const [modalContent, setModalContent] = useState(null);
  const [toast, setToast] = useState("");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    const t = localStorage.getItem("token");
    const u = localStorage.getItem("user");
    if (!t) { router.push("/login"); return; }
    if (u && u !== "undefined") setUser(JSON.parse(u));
  }, [router]);

  const fetchHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch(`${API}/chat/consultations`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      if (data.success && data.data?.length) {
        const msgs = [];
        data.data.reverse().forEach((c) => {
          msgs.push({ role: "user", content: c.message, time: now() });
          msgs.push({ role: "assistant", content: c.response, time: now() });
        });
        setMessages(msgs);
        setHistory(msgs.slice(-10).map(m => ({ role: m.role, content: m.content })));
      }
    } catch { /* mulai sesi baru */ }
    finally { setLoadingHistory(false); }
  }, []);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    const userMsg = { role: "user", content: msg, time: now() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch(`${API}/chat/consultation`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ message: msg, history }),
      });
      if (res.status === 401) { localStorage.clear(); router.push("/login"); return; }

      const data = await res.json();
      const reply = data.response || data.message || "Maaf, terjadi kesalahan.";
      const assistantMsg = { role: "assistant", content: reply, time: now() };

      setMessages(prev => [...prev, assistantMsg]);
      setHistory(prev => [...prev.slice(-18), userMsg, assistantMsg]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Maaf, tidak dapat terhubung ke server. Coba lagi.", time: now() }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const handleInput = (e) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
  };

  const userInitial = (user?.username?.[0] || "K").toUpperCase();
  const isEmpty = messages.length === 0 && !loadingHistory;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@400;500;600&display=swap');
        @keyframes fu { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes bounce { 0%,80%,100% { transform:translateY(0); opacity:.4; } 40% { transform:translateY(-5px); opacity:1; } }
        @keyframes shimmer { 0% { background-position:-400px 0; } 100% { background-position:400px 0; } }
        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
        body { font-family:'DM Sans',sans-serif; }
        .cr { display:grid; grid-template-columns:260px 1fr; min-height:100vh; background:#f7f7f5; }
        .csb { background:#fff; border-right:0.5px solid #ebebeb; display:flex; flex-direction:column; padding:24px 16px; gap:2px; position:sticky; top:0; height:100vh; overflow-y:auto; }
        .csb-head { padding:0 8px 18px; border-bottom:0.5px solid #f0f0f0; margin-bottom:10px; }
        .csb-brand { font-family:'Instrument Serif',serif; font-size:20px; color:#1a1a1a; line-height:1.25; }
        .csb-sub { font-size:12px; color:#bbb; margin-top:3px; }
        .csb-label { font-size:10px; font-weight:600; color:#ccc; letter-spacing:.1em; text-transform:uppercase; padding:8px 8px 6px; }
        .tip { padding:10px 12px; border-radius:10px; cursor:pointer; font-size:12.5px; color:#666; line-height:1.5; border:0.5px solid transparent; transition:all .15s; background:none; text-align:left; font-family:'DM Sans',sans-serif; display:flex; align-items:flex-start; gap:8px; }
        .tip:hover { background:#f7f7f5; border-color:#e8e8e4; color:#1a1a1a; }
        .csb-foot { margin-top:auto; padding-top:16px; border-top:0.5px solid #f0f0f0; display:flex; align-items:center; gap:10px; padding-left:8px; }
        .u-av { width:32px; height:32px; border-radius:50%; background:#f0f0ec; color:#888; display:flex; align-items:center; justify-content:center; font-size:13px; font-weight:500; flex-shrink:0; border:0.5px solid #e8e8e4; }
        .u-name { font-size:13px; font-weight:500; color:#1a1a1a; }
        .u-role { font-size:11px; color:#bbb; margin-top:1px; }
        .chat-main { display:flex; flex-direction:column; height:100vh; overflow:hidden; }
        .chat-hd { background:#fff; border-bottom:0.5px solid #ebebeb; padding:14px 24px; display:flex; align-items:center; gap:12px; flex-shrink:0; }
        .hd-av { width:36px; height:36px; border-radius:50%; background:#1a1a1a; display:flex; align-items:center; justify-content:center; font-family:'Instrument Serif',serif; font-size:16px; color:#c8a96e; flex-shrink:0; }
        .hd-name { font-size:14px; font-weight:500; color:#1a1a1a; }
        .hd-status { font-size:11px; color:#2a9d6f; display:flex; align-items:center; gap:5px; margin-top:2px; }
        .online-dot { width:6px; height:6px; border-radius:50%; background:#2a9d6f; }
        .hd-actions { margin-left:auto; display:flex; gap:6px; }
        .hd-btn { width:30px; height:30px; border-radius:8px; border:0.5px solid #ebebeb; background:transparent; display:flex; align-items:center; justify-content:center; cursor:pointer; color:#999; transition:all .15s; }
        .hd-btn:hover { background:#f7f7f5; color:#1a1a1a; border-color:#ddd; }
        .msgs-area { flex:1; overflow-y:auto; padding:24px 24px 12px; display:flex; flex-direction:column; gap:12px; scroll-behavior:smooth; }
        .msgs-area::-webkit-scrollbar { width:4px; }
        .msgs-area::-webkit-scrollbar-thumb { background:#e8e8e4; border-radius:4px; }
        .date-divider { text-align:center; font-size:11px; color:#ccc; padding:4px 0 8px; font-weight:500; }
        .shimmer { background:linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%); background-size:400px 100%; animation:shimmer 1.4s infinite; border-radius:10px; }
        .inp-area { background:#fff; border-top:0.5px solid #ebebeb; padding:14px 24px 18px; flex-shrink:0; }
        .inp-row { display:flex; gap:8px; align-items:flex-end; background:#f7f7f5; border:0.5px solid #e8e8e0; border-radius:14px; padding:9px 10px; transition:border-color .15s, background .15s; }
        .inp-row:focus-within { border-color:#1a1a1a; background:#fff; }
        .chat-inp { flex:1; border:none; background:transparent; font-size:13.5px; font-family:'DM Sans',sans-serif; color:#1a1a1a; resize:none; outline:none; line-height:1.5; max-height:120px; min-height:22px; }
        .chat-inp::placeholder { color:#bbb; }
        .send-btn { width:34px; height:34px; border-radius:9px; background:#1a1a1a; border:none; cursor:pointer; display:flex; align-items:center; justify-content:center; flex-shrink:0; transition:opacity .15s, transform .1s; }
        .send-btn:hover:not(:disabled) { opacity:.85; }
        .send-btn:active:not(:disabled) { transform:scale(0.95); }
        .send-btn:disabled { opacity:.28; cursor:not-allowed; }
        .inp-hint { font-size:11px; color:#ccc; text-align:center; margin-top:8px; }
        @media (max-width:700px) { .cr { grid-template-columns:1fr; } .csb { display:none; } .msgs-area { padding:16px 16px 8px; } .chat-hd,.inp-area { padding-left:16px; padding-right:16px; } }
      `}</style>

      {modalContent && (
        <SaveIdeaModal
          content={modalContent}
          onClose={() => setModalContent(null)}
          onSave={() => { setModalContent(null); setToast("Ide bisnis berhasil disimpan! 🎉"); }}
        />
      )}
      {toast && <Toast message={toast} onDone={() => setToast("")} />}

      <div className="cr">
        <aside className="csb">
          <div className="csb-head">
            <div className="csb-brand">Konsultasi<br /><em>Bisnis</em></div>
            <div className="csb-sub">Tanya apapun soal usahamu</div>
          </div>
          <p className="csb-label">Topik Populer</p>
          {SUGGESTIONS.map((s) => (
            <button key={s.text} className="tip" onClick={() => sendMessage(s.text)}>
              <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }}>{s.icon}</span>
              {s.label}
            </button>
          ))}
          <div className="csb-foot">
            <div className="u-av">{userInitial}</div>
            <div>
              <div className="u-name">{user?.username || "Pengguna"}</div>
              <div className="u-role">Akun Bisnis</div>
            </div>
          </div>
        </aside>

        <div className="chat-main">
          <div className="chat-hd">
            <div className="hd-av">B</div>
            <div>
              <div className="hd-name">BizBot</div>
              <div className="hd-status"><span className="online-dot" />Siap membantu</div>
            </div>
            <div className="hd-actions">
              <button className="hd-btn" title="Hapus sesi" onClick={() => { setMessages([]); setHistory([]); }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
                </svg>
              </button>
            </div>
          </div>

          <div className="msgs-area">
            {loadingHistory ? (
              [1, 2, 3].map(i => (
                <div key={i} style={{ display: "flex", gap: 10, justifyContent: i % 2 === 0 ? "flex-end" : "flex-start" }}>
                  {i % 2 !== 0 && <div style={{ width: 28, height: 28, borderRadius: "50%", flexShrink: 0 }} className="shimmer" />}
                  <div className="shimmer" style={{ height: 48, width: `${35 + i * 15}%` }} />
                </div>
              ))
            ) : isEmpty ? (
              <EmptyState onSuggest={sendMessage} />
            ) : (
              <>
                <div className="date-divider">Hari ini</div>
                {messages.map((m, i) => (
                  <Message
                    key={i}
                    msg={{ ...m, avatar: userInitial }}
                    onSaveIdea={(content) => setModalContent(content)}
                  />
                ))}
                {loading && <TypingIndicator />}
              </>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="inp-area">
            <div className="inp-row">
              <textarea
                ref={el => { inputRef.current = el; textareaRef.current = el; }}
                className="chat-inp"
                rows={1}
                placeholder="Ketik pertanyaan bisnismu..."
                value={input}
                onChange={handleInput}
                onKeyDown={handleKey}
                disabled={loading}
              />
              <button className="send-btn" onClick={() => sendMessage()} disabled={!input.trim() || loading}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
            <p className="inp-hint">Enter untuk kirim &nbsp;·&nbsp; Shift+Enter untuk baris baru</p>
          </div>
        </div>
      </div>
    </>
  );
}