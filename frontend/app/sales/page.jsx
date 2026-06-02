"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const fmt = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

const fmtDate = (d) =>
  new Date(d).toLocaleDateString("id-ID", {
    day: "numeric", month: "short", year: "numeric",
  });

const token = () => localStorage.getItem("token");

// ── New Sale Modal ─────────────────────────────────────────────────────────────
function NewSaleModal({ products, onClose, onSaved }) {
  const [form, setForm] = useState({ product_id: "", quantity: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const selected = products.find((p) => p.id === Number(form.product_id));
  const totalSale = selected ? selected.selling_price * form.quantity : 0;
  const totalCapital = selected ? selected.capital_price * form.quantity : 0;
  const totalProfit = totalSale - totalCapital;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/sales`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({ product_id: Number(form.product_id), quantity: Number(form.quantity) }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || "Gagal mencatat penjualan"); return; }
      onSaved();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 100, backdropFilter: "blur(4px)" }} />
      <div style={{
        position: "fixed", top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        background: "#fff", borderRadius: 18, width: "100%", maxWidth: 460,
        zIndex: 101, padding: "30px 30px 26px",
        boxShadow: "0 24px 60px rgba(0,0,0,0.18)",
        animation: "popIn 0.25s ease both",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, fontWeight: 700, color: "#1a1a1a" }}>Catat Penjualan</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: "#bbb" }}>✕</button>
        </div>

        {error && (
          <div style={{ background: "#fff4f4", border: "1px solid #ffd5d5", color: "#c0392b", padding: "10px 14px", borderRadius: 10, fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* product select */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelSt}>Pilih Produk *</label>
            <select
              value={form.product_id}
              onChange={(e) => setForm({ ...form, product_id: e.target.value, quantity: 1 })}
              required
              style={{ ...inputSt, appearance: "none", cursor: "pointer" }}
            >
              <option value="">-- Pilih produk --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id} disabled={p.stock === 0}>
                  {p.name} {p.stock === 0 ? "(Stok habis)" : `(Stok: ${p.stock})`}
                </option>
              ))}
            </select>
          </div>

          {/* product info */}
          {selected && (
            <div style={{ background: "#fafafa", borderRadius: 10, padding: "12px 14px", marginBottom: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div>
                <p style={{ margin: 0, fontSize: 10, color: "#bbb", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Harga Modal</p>
                <p style={{ margin: "3px 0 0", fontSize: 13, fontWeight: 700, color: "#666" }}>{fmt(selected.capital_price)}</p>
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 10, color: "#bbb", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Harga Jual</p>
                <p style={{ margin: "3px 0 0", fontSize: 13, fontWeight: 700, color: "#1a1a1a" }}>{fmt(selected.selling_price)}</p>
              </div>
            </div>
          )}

          {/* quantity */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelSt}>Jumlah *</label>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button type="button"
                onClick={() => setForm((f) => ({ ...f, quantity: Math.max(1, f.quantity - 1) }))}
                style={{ width: 38, height: 38, border: "1.5px solid #e8e8e8", borderRadius: 8, background: "#fff", fontSize: 18, cursor: "pointer", fontWeight: 700, color: "#555", display: "flex", alignItems: "center", justifyContent: "center" }}>−</button>
              <input
                type="number" min="1"
                max={selected?.stock || 9999}
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: Math.max(1, Number(e.target.value)) })}
                required
                style={{ ...inputSt, textAlign: "center", width: 80, flex: "none" }}
              />
              <button type="button"
                onClick={() => setForm((f) => ({ ...f, quantity: Math.min(selected?.stock || 9999, f.quantity + 1) }))}
                style={{ width: 38, height: 38, border: "1.5px solid #e8e8e8", borderRadius: 8, background: "#fff", fontSize: 18, cursor: "pointer", fontWeight: 700, color: "#555", display: "flex", alignItems: "center", justifyContent: "center" }}>+</button>
              {selected && <span style={{ fontSize: 12, color: "#bbb" }}>maks. {selected.stock}</span>}
            </div>
          </div>

          {/* summary */}
          {selected && (
            <div style={{ background: "#f7f7f5", borderRadius: 12, padding: "14px 16px", marginBottom: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: "#999" }}>Total Pemasukan</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a" }}>{fmt(totalSale)}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: "#999" }}>Total Modal</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#666" }}>{fmt(totalCapital)}</span>
              </div>
              <div style={{ borderTop: "1px solid #e8e8e8", paddingTop: 8, marginTop: 4, display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#555" }}>Profit</span>
                <span style={{ fontSize: 15, fontWeight: 700, color: totalProfit >= 0 ? "#2a9d6f" : "#e05a5a" }}>
                  {totalProfit >= 0 ? "+" : ""}{fmt(totalProfit)}
                </span>
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: "12px", background: "#f5f5f5", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", color: "#666" }}>Batal</button>
            <button type="submit" disabled={loading || !form.product_id} style={{ flex: 2, padding: "12px", background: "#1a1a1a", color: "#fff", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", opacity: (loading || !form.product_id) ? 0.5 : 1 }}>
              {loading ? "Menyimpan..." : "Catat Penjualan"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

// ── Delete Confirm ─────────────────────────────────────────────────────────────
function DeleteConfirm({ sale, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false);
  const handleDelete = async () => {
    setLoading(true);
    const res = await fetch(`${API}/sales/${sale.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token()}` },
    });
    if (res.ok) onDeleted();
    else setLoading(false);
  };
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 100, backdropFilter: "blur(4px)" }} />
      <div style={{
        position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
        background: "#fff", borderRadius: 16, width: "100%", maxWidth: 360,
        zIndex: 101, padding: "26px 26px 22px",
        boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
        animation: "popIn 0.2s ease both",
      }}>
        <div style={{ fontSize: 32, textAlign: "center", marginBottom: 10 }}>🗑️</div>
        <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, fontWeight: 700, color: "#1a1a1a", textAlign: "center", marginBottom: 8 }}>Hapus Transaksi?</h3>
        <p style={{ fontSize: 13, color: "#999", textAlign: "center", marginBottom: 6 }}>
          Transaksi <strong style={{ color: "#444" }}>{sale.product_name}</strong> ({sale.quantity} pcs) akan dihapus.
        </p>
        <p style={{ fontSize: 12, color: "#bbb", textAlign: "center", marginBottom: 22 }}>Stok produk akan dikembalikan otomatis.</p>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "11px", background: "#f5f5f5", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", color: "#666" }}>Batal</button>
          <button onClick={handleDelete} disabled={loading} style={{ flex: 1, padding: "11px", background: "#e05a5a", color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", opacity: loading ? 0.6 : 1 }}>
            {loading ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </>
  );
}

// ── styles ─────────────────────────────────────────────────────────────────────
const labelSt = {
  display: "block", fontSize: 11, fontWeight: 700,
  color: "#888", letterSpacing: "0.07em",
  textTransform: "uppercase", marginBottom: 7,
};
const inputSt = {
  width: "100%", padding: "11px 14px",
  border: "1.5px solid #e8e8e8", borderRadius: 10,
  fontSize: 14, fontFamily: "'DM Sans',sans-serif",
  color: "#1a1a1a", background: "#fff", outline: "none",
};

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function SalesPage() {
  const router = useRouter();
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [deleteSale, setDeleteSale] = useState(null);
  const [error, setError] = useState("");
  const [filterProduct, setFilterProduct] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("token")) router.push("/login");
  }, [router]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = filterProduct ? `?product_id=${filterProduct}&limit=50` : "?limit=50";
      const [salesRes, prodRes] = await Promise.all([
        fetch(`${API}/sales${params}`, { headers: { Authorization: `Bearer ${token()}` } }),
        fetch(`${API}/products`, { headers: { Authorization: `Bearer ${token()}` } }),
      ]);
      if (salesRes.status === 401) { localStorage.clear(); router.push("/login"); return; }
      const s = await salesRes.json();
      const p = await prodRes.json();
      if (s.success) setSales(s.data);
      if (p.success) setProducts(p.data);
    } catch {
      setError("Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  }, [filterProduct, router]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // summary dari data yang sudah di-fetch
  const totalPemasukan = sales.reduce((a, s) => a + Number(s.total_sale), 0);
  const totalModal = sales.reduce((a, s) => a + Number(s.total_capital), 0);
  const totalProfit = sales.reduce((a, s) => a + Number(s.total_profit), 0);

  const closeModal = () => setModal(null);
  const afterSave = () => { closeModal(); fetchAll(); };
  const afterDelete = () => { setDeleteSale(null); fetchAll(); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        @keyframes popIn { from { opacity:0; transform:translate(-50%,-48%) scale(0.96); } to { opacity:1; transform:translate(-50%,-50%) scale(1); } }
        @keyframes shimmer { 0% { background-position:-400px 0; } 100% { background-position:400px 0; } }
        * { box-sizing:border-box; margin:0; padding:0; }
        body { font-family:'DM Sans',sans-serif; }

        .page { min-height:100vh; background:#f7f7f5; font-family:'DM Sans',sans-serif; }
        .inner { max-width:1080px; margin:0 auto; padding:36px 24px 60px; }

        .hdr { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:28px; animation:fadeUp 0.4s ease both; }
        .hdr-title { font-family:'Playfair Display',serif; font-size:26px; font-weight:700; color:#1a1a1a; }
        .hdr-sub { font-size:13px; color:#bbb; margin-top:3px; }
        .btn-primary { background:#1a1a1a; color:#fff; font-size:13px; font-weight:700; padding:11px 22px; border-radius:10px; border:none; cursor:pointer; font-family:'DM Sans',sans-serif; white-space:nowrap; transition:background 0.15s; }
        .btn-primary:hover { background:#333; }

        .cards { display:flex; gap:14px; margin-bottom:24px; flex-wrap:wrap; animation:fadeUp 0.4s ease 0.05s both; }
        .card { background:#fff; border:1px solid #ebebeb; border-radius:14px; padding:18px 22px; flex:1; min-width:150px; }
        .card-label { font-size:10px; font-weight:700; color:#bbb; text-transform:uppercase; letter-spacing:0.08em; }
        .card-val { font-size:22px; font-weight:700; margin-top:8px; letter-spacing:-0.5px; }
        .card-sub { font-size:11px; color:#bbb; margin-top:3px; }

        .toolbar { display:flex; gap:10px; margin-bottom:20px; flex-wrap:wrap; animation:fadeUp 0.4s ease 0.1s both; }
        .filter-select { padding:10px 14px; border:1.5px solid #e8e8e8; border-radius:10px; font-size:13px; font-family:'DM Sans',sans-serif; color:#555; background:#fff; outline:none; cursor:pointer; }

        .table-wrap { background:#fff; border:1px solid #ebebeb; border-radius:14px; overflow:hidden; animation:fadeUp 0.4s ease 0.15s both; }
        .table-hdr { padding:16px 22px 14px; border-bottom:1px solid #f4f4f4; display:flex; justify-content:space-between; align-items:center; }
        .table-title { font-size:14px; font-weight:700; color:#1a1a1a; }
        .table-count { font-size:12px; color:#bbb; }
        table { width:100%; border-collapse:collapse; }
        thead tr { background:#fafafa; }
        th { padding:9px 20px; text-align:left; font-size:10px; font-weight:700; color:#bbb; letter-spacing:0.08em; text-transform:uppercase; }
        th:last-child { text-align:right; }
        td { padding:13px 20px; font-size:13px; color:#444; border-top:1px solid #f5f5f5; }
        td:last-child { text-align:right; }
        tbody tr:hover td { background:#fafafa; }

        .badge { display:inline-block; padding:2px 10px; border-radius:20px; font-size:11px; font-weight:700; }
        .badge-g { background:#f0faf5; color:#2a9d6f; }
        .badge-r { background:#fff4f4; color:#e05a5a; }

        .btn-del { background:none; border:none; cursor:pointer; color:#e05a5a; font-size:13px; font-weight:600; padding:4px 8px; border-radius:6px; font-family:'DM Sans',sans-serif; }
        .btn-del:hover { background:#fff4f4; }

        .empty { padding:52px 20px; text-align:center; color:#ccc; }
        .empty-icon { font-size:44px; margin-bottom:12px; }
        .empty-text { font-size:14px; font-weight:600; color:#bbb; margin-bottom:4px; }
        .empty-sub { font-size:12px; color:#ddd; }

        .shimmer { background:linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%); background-size:400px 100%; animation:shimmer 1.4s infinite; border-radius:6px; }
        .err-box { background:#fff4f4; border:1px solid #ffd5d5; color:#c0392b; padding:14px 18px; border-radius:12px; font-size:14px; margin-bottom:20px; display:flex; justify-content:space-between; align-items:center; }
        .err-retry { background:none; border:1px solid #e05a5a; color:#e05a5a; padding:5px 14px; border-radius:8px; font-size:12px; font-weight:600; cursor:pointer; font-family:'DM Sans',sans-serif; }

        @media (max-width:640px) {
          .cards { flex-direction:column; }
          th:nth-child(3), td:nth-child(3),
          th:nth-child(4), td:nth-child(4) { display:none; }
        }
      `}</style>

      <div className="page">
        <div className="inner">

          {/* header */}
          <div className="hdr">
            <div>
              <h1 className="hdr-title">Penjualan</h1>
              <p className="hdr-sub">Riwayat & laporan transaksi</p>
            </div>
            <button className="btn-primary" onClick={() => setModal(true)}>+ Catat Penjualan</button>
          </div>

          {/* summary cards */}
          <div className="cards">
            {loading ? [1,2,3].map(i => (
              <div className="card" key={i}>
                <div className="shimmer" style={{ height:11, width:70, marginBottom:10 }} />
                <div className="shimmer" style={{ height:26, width:130 }} />
              </div>
            )) : (<>
              <div className="card">
                <p className="card-label">Total Pemasukan</p>
                <p className="card-val" style={{ color:"#1a1a1a" }}>{fmt(totalPemasukan)}</p>
                <p className="card-sub">{sales.length} transaksi</p>
              </div>
              <div className="card">
                <p className="card-label">Total Modal</p>
                <p className="card-val" style={{ color:"#e05a5a" }}>{fmt(totalModal)}</p>
                <p className="card-sub">Biaya produksi</p>
              </div>
              <div className="card">
                <p className="card-label">Total Profit</p>
                <p className="card-val" style={{ color: totalProfit >= 0 ? "#2a9d6f" : "#e05a5a" }}>{fmt(totalProfit)}</p>
                <p className="card-sub">{totalProfit >= 0 ? "Untung 🎉" : "Rugi"}</p>
              </div>
            </>)}
          </div>

          {/* toolbar */}
          <div className="toolbar">
            <select
              className="filter-select"
              value={filterProduct}
              onChange={(e) => setFilterProduct(e.target.value)}
            >
              <option value="">Semua Produk</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {error && (
            <div className="err-box">
              <span>{error}</span>
              <button className="err-retry" onClick={fetchAll}>Coba lagi</button>
            </div>
          )}

          {/* table */}
          <div className="table-wrap">
            <div className="table-hdr">
              <span className="table-title">Riwayat Transaksi</span>
              <span className="table-count">{sales.length} transaksi</span>
            </div>
            {loading ? (
              <div style={{ padding: "16px 22px" }}>
                {[1,2,3,4].map(i => (
                  <div key={i} style={{ display:"flex", gap:16, marginBottom:14 }}>
                    <div className="shimmer" style={{ width:80, height:14 }} />
                    <div className="shimmer" style={{ flex:1, height:14 }} />
                    <div className="shimmer" style={{ width:100, height:14 }} />
                    <div className="shimmer" style={{ width:80, height:14 }} />
                  </div>
                ))}
              </div>
            ) : sales.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Produk</th>
                    <th>Qty</th>
                    <th>Pemasukan</th>
                    <th>Modal</th>
                    <th>Profit</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((s) => {
                    const isProfit = Number(s.total_profit) >= 0;
                    return (
                      <tr key={s.id}>
                        <td style={{ color:"#bbb", whiteSpace:"nowrap" }}>{fmtDate(s.created_at)}</td>
                        <td style={{ fontWeight:600, color:"#222" }}>{s.product_name}</td>
                        <td>{s.quantity} pcs</td>
                        <td style={{ fontWeight:600 }}>{fmt(s.total_sale)}</td>
                        <td style={{ color:"#999" }}>{fmt(s.total_capital)}</td>
                        <td>
                          <span className={`badge ${isProfit ? "badge-g" : "badge-r"}`}>
                            {isProfit ? "+" : ""}{fmt(s.total_profit)}
                          </span>
                        </td>
                        <td>
                          <button className="btn-del" onClick={() => setDeleteSale(s)}>Hapus</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="empty">
                <div className="empty-icon">📋</div>
                <p className="empty-text">Belum ada transaksi</p>
                <p className="empty-sub">Klik '+ Catat Penjualan' untuk mulai</p>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* modals */}
      {modal && (
        <NewSaleModal products={products.filter(p => p.stock > 0)} onClose={closeModal} onSaved={afterSave} />
      )}
      {deleteSale && (
        <DeleteConfirm sale={deleteSale} onClose={() => setDeleteSale(null)} onDeleted={afterDelete} />
      )}
    </>
  );
}