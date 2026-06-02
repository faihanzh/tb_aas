"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const token = () => localStorage.getItem("token");

function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div style={{
      display: "flex",
      justifyContent: isUser ? "flex-end" : "flex-start",
      marginBottom: 14,
      animation: "fadeUp 0.3s ease both",
    }}>
      {!isUser && (
        <div style={{
          width: 32, height: 32, borderRadius: "50%",
          background: "#1a1a1a", color: "#c8a96e",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 14, fontWeight: 700, flexShrink: 0,
          marginRight: 10, marginTop: 2,
        }}>B</div>
      )}
      <div style={{
        maxWidth: "72%",
        background: isUser ? "#1a1a1a" : "#fff",
        color: isUser ? "#fff" : "#1a1a1a",
        border: isUser ? "none" : "1px solid #ebebeb",
        borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
        padding: "12px 16px",
        fontSize: 14,
        lineHeight: 1.65,
        whiteSpace: "pre-wrap",
        boxShadow: isUser ? "none" : "0 2px 8px rgba(0,0,0,0.05)",
      }}>
        {msg.content}
      </div>
      {isUser && (
        <div style={{
          width: 32, height: 32, borderRadius: "50%",
          background: "#f0f0f0", color: "#888",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 14, fontWeight: 700, flexShrink: 0,
          marginLeft: 10, marginTop: 2,
        }}>K</div>
      )}
    </div>
  );
}

function TypingIndicator() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
      <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#1a1a1a", color: "#c8a96e", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, flexShrink: 0 }}>B</div>
      <div style={{ background: "#fff", border: "1px solid #ebebeb", borderRadius: "18px 18px 18px 4px", padding: "14px 18px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
        <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: 7, height: 7, borderRadius: "50%", background: "#ccc",
              animation: `bounce 1.2s ease infinite`,
              animationDelay: `${i * 0.2}s`,
            }} />
          ))}
        </div>
      </div>
    </div>
  );
}

const SUGGESTIONS = [
  "Bagaimana cara meningkatkan penjualan produk saya?",
  "Strategi marketing yang efektif untuk UMKM?",
  "Cara menghitung harga jual yang tepat?",
  "Tips mengelola stok agar tidak rugi?",
];

export default function ConsultationPage() {
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [user, setUser] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const t = localStorage.getItem("token");
    const u = localStorage.getItem("user");
    if (!t) { router.push("/login"); return; }
    if (u) setUser(JSON.parse(u));
  }, [router]);

  // fetch riwayat konsultasi dari DB
  const fetchHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch(`${API}/chat/consultations`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      if (data.success && data.data?.length) {
        // Ubah format riwayat jadi messages
        const msgs = [];
        data.data.reverse().forEach((c) => {
          msgs.push({ role: "user", content: c.message });
          msgs.push({ role: "assistant", content: c.response });
        });
        setMessages(msgs);
        // Kirim history ke API untuk konteks (ambil 10 terakhir)
        setHistory(msgs.slice(-10).map(m => ({ role: m.role, content: m.content })));
      }
    } catch {
      // history gagal dimuat, mulai sesi baru
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput("");

    const userMsg = { role: "user", content: msg };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch(`${API}/chat/consultation`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({ message: msg, history }),
      });

      if (res.status === 401) { localStorage.clear(); router.push("/login"); return; }

      const data = await res.json();
      const reply = data.response || data.message || "Maaf, terjadi kesalahan.";

      const assistantMsg = { role: "assistant", content: reply };
      setMessages((prev) => [...prev, assistantMsg]);
      setHistory((prev) => [...prev.slice(-18), userMsg, assistantMsg]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Maaf, tidak dapat terhubung ke server. Coba lagi." }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const isEmpty = messages.length === 0 && !loadingHistory;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;600;700&display=swap');

        @keyframes fadeUp { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        @keyframes bounce { 0%,80%,100% { transform:translateY(0); } 40% { transform:translateY(-6px); } }
        @keyframes shimmer { 0% { background-position:-400px 0; } 100% { background-position:400px 0; } }

        * { box-sizing:border-box; margin:0; padding:0; }
        body { font-family:'DM Sans',sans-serif; }

        .chat-root {
          display: grid;
          grid-template-columns: 280px 1fr;
          min-height: 100vh;
          background: #f7f7f5;
          font-family: 'DM Sans', sans-serif;
        }

        /* sidebar */
        .sidebar {
          background: #fff;
          border-right: 1px solid #ebebeb;
          display: flex;
          flex-direction: column;
          padding: 28px 20px;
        }
        .sidebar-title {
          font-family: 'Playfair Display', serif;
          font-size: 18px; font-weight: 700;
          color: #1a1a1a; margin-bottom: 4px;
        }
        .sidebar-sub { font-size: 12px; color: #bbb; margin-bottom: 24px; }

        .sidebar-section { font-size: 10px; font-weight: 700; color: #ccc; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 10px; }

        .tip-card {
          background: #f7f7f5; border-radius: 10px;
          padding: 12px 14px; margin-bottom: 8px;
          cursor: pointer; transition: background 0.15s;
          border: 1px solid transparent;
        }
        .tip-card:hover { background: #f0f0ec; border-color: #e8e8e4; }
        .tip-card p { font-size: 12px; color: #666; line-height: 1.5; }

        .sidebar-footer {
          margin-top: auto;
          padding-top: 20px;
          border-top: 1px solid #f0f0f0;
        }
        .user-pill {
          display: flex; align-items: center; gap: 10px;
        }
        .user-avatar {
          width: 34px; height: 34px; border-radius: "50%";
          background: #1a1a1a; color: #c8a96e;
          display: flex; align-items: center; justify-content: center;
          font-size: 13px; font-weight: 700; border-radius: 50%; flex-shrink: 0;
        }
        .user-name { font-size: 13px; font-weight: 600; color: #333; }
        .user-role { font-size: 11px; color: #bbb; }

        /* main chat */
        .chat-main {
          display: flex; flex-direction: column;
          height: 100vh; overflow: hidden;
        }

        /* chat header */
        .chat-header {
          background: #fff; border-bottom: 1px solid #ebebeb;
          padding: 16px 28px;
          display: flex; align-items: center; gap: 12;
          flex-shrink: 0;
        }
        .chat-header-avatar {
          width: 36px; height: 36px; border-radius: 50%;
          background: #1a1a1a;
          display: flex; align-items: center; justify-content: center;
          color: #c8a96e; font-size: 16px; font-weight: 700; flex-shrink: 0;
          margin-right: 12px;
        }
        .chat-header-name { font-size: 15px; font-weight: 700; color: #1a1a1a; }
        .chat-header-status { font-size: 12px; color: #2a9d6f; margin-top: 1px; }
        .online-dot { display:inline-block; width:7px; height:7px; border-radius:50%; background:#2a9d6f; margin-right:5px; }

        /* messages area */
        .messages-area {
          flex: 1; overflow-y: auto;
          padding: 28px 28px 12px;
          scroll-behavior: smooth;
        }
        .messages-area::-webkit-scrollbar { width: 5px; }
        .messages-area::-webkit-scrollbar-track { background: transparent; }
        .messages-area::-webkit-scrollbar-thumb { background: #e8e8e8; border-radius: 10px; }

        /* empty state */
        .empty-chat {
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          height: 100%; text-align: center; padding: 40px;
          animation: fadeUp 0.4s ease both;
        }
        .empty-emoji { font-size: 52px; margin-bottom: 16px; }
        .empty-title { font-family:'Playfair Display',serif; font-size:22px; font-weight:700; color:#1a1a1a; margin-bottom:8px; }
        .empty-sub { font-size:14px; color:#bbb; margin-bottom:32px; max-width:340px; line-height:1.6; }
        .suggestions { display:flex; flex-direction:column; gap:8px; width:100%; max-width:400px; }
        .suggestion-btn {
          background:#fff; border:1.5px solid #ebebeb; border-radius:12px;
          padding:12px 16px; font-size:13px; color:#555; text-align:left;
          cursor:pointer; font-family:'DM Sans',sans-serif; font-weight:500;
          transition:all 0.15s; line-height:1.4;
        }
        .suggestion-btn:hover { border-color:#1a1a1a; color:#1a1a1a; background:#fafafa; }

        /* input area */
        .input-area {
          background: #fff; border-top: 1px solid #ebebeb;
          padding: 16px 28px 20px; flex-shrink: 0;
        }
        .input-row {
          display: flex; gap: 10px; align-items: flex-end;
          background: #f7f7f5; border: 1.5px solid #e8e8e8;
          border-radius: 14px; padding: 10px 12px;
          transition: border-color 0.2s;
        }
        .input-row:focus-within { border-color: #1a1a1a; background: #fff; }
        .chat-input {
          flex: 1; border: none; background: transparent;
          font-size: 14px; font-family:'DM Sans',sans-serif;
          color: #1a1a1a; resize: none; outline: none;
          line-height: 1.5; max-height: 120px; min-height: 22px;
        }
        .chat-input::placeholder { color: #bbb; }
        .send-btn {
          width: 36px; height: 36px; border-radius: 10px;
          background: #1a1a1a; border: none; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0; transition: background 0.15s, opacity 0.15s;
        }
        .send-btn:hover:not(:disabled) { background: #333; }
        .send-btn:disabled { opacity: 0.35; cursor: not-allowed; }
        .input-hint { font-size:11px; color:#ccc; margin-top:8px; text-align:center; }

        .shimmer { background:linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%); background-size:400px 100%; animation:shimmer 1.4s infinite; border-radius:8px; }

        @media (max-width: 700px) {
          .chat-root { grid-template-columns: 1fr; }
          .sidebar { display: none; }
        }
      `}</style>

      <div className="chat-root">
        {/* ── Sidebar ── */}
        <div className="sidebar">
          <h2 className="sidebar-title">Konsultasi Bisnis</h2>
          <p className="sidebar-sub">Tanya apapun soal bisnismu</p>

          <p className="sidebar-section">Topik Populer</p>
          {SUGGESTIONS.map((s) => (
            <div key={s} className="tip-card" onClick={() => sendMessage(s)}>
              <p>{s}</p>
            </div>
          ))}

          <div className="sidebar-footer">
            <div className="user-pill">
              <div className="user-avatar">{user?.username?.[0]?.toUpperCase() || "U"}</div>
              <div>
                <p className="user-name">{user?.username || "Pengguna"}</p>
                <p className="user-role">Akun Bisnis</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Main Chat ── */}
        <div className="chat-main">
          {/* header */}
          <div className="chat-header">
            <div className="chat-header-avatar">B</div>
            <div>
              <p className="chat-header-name">BizBot</p>
              <p className="chat-header-status"><span className="online-dot" />Siap membantu</p>
            </div>
          </div>

          {/* messages */}
          <div className="messages-area">
            {loadingHistory ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 14, paddingTop: 10 }}>
                {[1,2,3].map(i => (
                  <div key={i} style={{ display: "flex", gap: 10, justifyContent: i % 2 === 0 ? "flex-end" : "flex-start" }}>
                    {i % 2 !== 0 && <div style={{ width:32, height:32, borderRadius:"50%", flexShrink:0 }} className="shimmer" />}
                    <div className="shimmer" style={{ height: 48, width: `${40 + i * 15}%`, borderRadius: 14 }} />
                  </div>
                ))}
              </div>
            ) : isEmpty ? (
              <div className="empty-chat">
                <div className="empty-emoji">💬</div>
                <h3 className="empty-title">Halo! Ada yang bisa dibantu?</h3>
                <p className="empty-sub">Tanyakan apapun tentang strategi bisnis, perhitungan harga, tips penjualan, dan lainnya.</p>
                <div className="suggestions">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} className="suggestion-btn" onClick={() => sendMessage(s)}>
                      💡 {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((m, i) => <Message key={i} msg={m} />)}
                {loading && <TypingIndicator />}
                <div ref={bottomRef} />
              </>
            )}
            {!isEmpty && <div ref={bottomRef} />}
          </div>

          {/* input */}
          <div className="input-area">
            <div className="input-row">
              <textarea
                ref={inputRef}
                className="chat-input"
                rows={1}
                placeholder="Ketik pertanyaan bisnis kamu..."
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                }}
                onKeyDown={handleKey}
                disabled={loading}
              />
              <button
                className="send-btn"
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
            <p className="input-hint">Enter untuk kirim · Shift+Enter untuk baris baru</p>
          </div>
        </div>
      </div>
    </>
  );
}