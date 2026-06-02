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

const token = () => localStorage.getItem("token");

// ── Modal Form ─────────────────────────────────────────────────────────────────
function ProductModal({ product, onClose, onSaved }) {
  const isEdit = !!product?.id;
  const [form, setForm] = useState({
    name: product?.name || "",
    description: product?.description || "",
    capital_price: product?.capital_price || "",
    selling_price: product?.selling_price || "",
    stock: product?.stock ?? "",
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(product?.image || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (image) fd.append("image", image);

      const url = isEdit
        ? `${API}/products/${product.id}`
        : `${API}/products`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token()}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || "Gagal menyimpan produk"); return; }
      onSaved();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  const margin = form.selling_price && form.capital_price
    ? (((form.selling_price - form.capital_price) / form.capital_price) * 100).toFixed(1)
    : null;

  return (
    <>
      <div onClick={onClose} style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
        zIndex: 100, backdropFilter: "blur(4px)",
      }} />
      <div style={{
        position: "fixed", top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        background: "#fff", borderRadius: 18, width: "100%",
        maxWidth: 520, maxHeight: "90vh", overflowY: "auto",
        zIndex: 101, padding: "32px 32px 28px",
        boxShadow: "0 24px 60px rgba(0,0,0,0.18)",
        animation: "popIn 0.25s ease both",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 22, fontWeight: 700, color: "#1a1a1a" }}>
            {isEdit ? "Edit Produk" : "Tambah Produk"}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: "#bbb", lineHeight: 1 }}>✕</button>
        </div>

        {error && (
          <div style={{ background: "#fff4f4", border: "1px solid #ffd5d5", color: "#c0392b", padding: "10px 14px", borderRadius: 10, fontSize: 13, marginBottom: 18 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* image upload */}
          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle}>Foto Produk</label>
            <div
              onClick={() => document.getElementById("img-input").click()}
              style={{
                border: "2px dashed #e8e8e8", borderRadius: 12,
                height: 120, display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", overflow: "hidden", position: "relative",
                background: preview ? "none" : "#fafafa",
                transition: "border-color 0.2s",
              }}
            >
              {preview ? (
                <img src={preview} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <div style={{ textAlign: "center", color: "#ccc" }}>
                  <div style={{ fontSize: 28, marginBottom: 4 }}>📷</div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>Klik untuk upload</div>
                </div>
              )}
            </div>
            <input id="img-input" type="file" accept="image/*" onChange={handleImage} style={{ display: "none" }} />
          </div>

          {/* name */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Nama Produk *</label>
            <input name="name" value={form.name} onChange={handleChange} required placeholder="Contoh: Kopi Susu Gula Aren" style={inputStyle} />
          </div>

          {/* description */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Deskripsi</label>
            <textarea name="description" value={form.description} onChange={handleChange}
              placeholder="Deskripsi singkat produk..."
              rows={2}
              style={{ ...inputStyle, resize: "vertical", lineHeight: 1.5 }}
            />
          </div>

          {/* prices */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}>Harga Modal *</label>
              <input name="capital_price" type="number" value={form.capital_price} onChange={handleChange} required placeholder="0" min="0" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Harga Jual *</label>
              <input name="selling_price" type="number" value={form.selling_price} onChange={handleChange} required placeholder="0" min="0" style={inputStyle} />
            </div>
          </div>

          {/* margin preview */}
          {margin !== null && (
            <div style={{
              background: Number(margin) >= 0 ? "#f0faf5" : "#fff4f4",
              border: `1px solid ${Number(margin) >= 0 ? "#c3e9d7" : "#ffd5d5"}`,
              borderRadius: 10, padding: "10px 14px",
              fontSize: 13, color: Number(margin) >= 0 ? "#2a9d6f" : "#e05a5a",
              fontWeight: 600, marginBottom: 16,
            }}>
              Margin: {margin}% · Untung {fmt(form.selling_price - form.capital_price)} per unit
            </div>
          )}

          {/* stock */}
          <div style={{ marginBottom: 24 }}>
            <label style={labelStyle}>Stok Awal</label>
            <input name="stock" type="number" value={form.stock} onChange={handleChange} placeholder="0" min="0" style={inputStyle} />
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: "13px", background: "#f5f5f5", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", color: "#666" }}>
              Batal
            </button>
            <button type="submit" disabled={loading} style={{ flex: 2, padding: "13px", background: "#1a1a1a", color: "#fff", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.6 : 1, fontFamily: "'DM Sans',sans-serif" }}>
              {loading ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Tambah Produk"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

// ── Delete Confirm ─────────────────────────────────────────────────────────────
function DeleteConfirm({ product, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/products/${product.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token()}` },
      });
      if (res.ok) onDeleted();
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 100, backdropFilter: "blur(4px)" }} />
      <div style={{
        position: "fixed", top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        background: "#fff", borderRadius: 16, width: "100%", maxWidth: 380,
        zIndex: 101, padding: "28px 28px 24px",
        boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
        animation: "popIn 0.2s ease both",
      }}>
        <div style={{ fontSize: 36, marginBottom: 12, textAlign: "center" }}>🗑️</div>
        <h3 style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, fontWeight: 700, color: "#1a1a1a", textAlign: "center", marginBottom: 8 }}>Hapus Produk?</h3>
        <p style={{ fontSize: 13, color: "#999", textAlign: "center", marginBottom: 24 }}>
          <strong style={{ color: "#444" }}>{product.name}</strong> akan dihapus permanen beserta semua data penjualannya.
        </p>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "12px", background: "#f5f5f5", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", color: "#666" }}>Batal</button>
          <button onClick={handleDelete} disabled={loading} style={{ flex: 1, padding: "12px", background: "#e05a5a", color: "#fff", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", opacity: loading ? 0.6 : 1 }}>
            {loading ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </>
  );
}

// ── Product Card ───────────────────────────────────────────────────────────────
function ProductCard({ product, onEdit, onDelete, delay }) {
  const margin = product.capital_price > 0
    ? (((product.selling_price - product.capital_price) / product.capital_price) * 100).toFixed(1)
    : 0;
  const isProfit = Number(margin) >= 0;

  return (
    <div style={{
      background: "#fff", border: "1px solid #ebebeb", borderRadius: 14,
      overflow: "hidden", animation: "fadeUp 0.4s ease both",
      animationDelay: delay, transition: "box-shadow 0.2s, transform 0.2s",
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.08)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "translateY(0)"; }}
    >
      {/* image */}
      <div style={{ height: 160, background: "#f7f7f5", overflow: "hidden", position: "relative" }}>
        {product.image ? (
          <img src={product.image} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, color: "#ddd" }}>📦</div>
        )}
        {/* stock badge */}
        <div style={{
          position: "absolute", top: 10, right: 10,
          background: product.stock > 0 ? "#1a1a1a" : "#e05a5a",
          color: "#fff", fontSize: 11, fontWeight: 700,
          padding: "3px 10px", borderRadius: 20,
        }}>
          {product.stock > 0 ? `Stok: ${product.stock}` : "Habis"}
        </div>
      </div>

      {/* content */}
      <div style={{ padding: "16px 18px 14px" }}>
        <p style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 700, color: "#1a1a1a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{product.name}</p>
        {product.description && (
          <p style={{ margin: "0 0 14px", fontSize: 12, color: "#bbb", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{product.description}</p>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
          <div style={{ background: "#fafafa", borderRadius: 8, padding: "8px 10px" }}>
            <p style={{ margin: 0, fontSize: 10, color: "#bbb", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Modal</p>
            <p style={{ margin: "3px 0 0", fontSize: 13, fontWeight: 700, color: "#555" }}>{fmt(product.capital_price)}</p>
          </div>
          <div style={{ background: "#fafafa", borderRadius: 8, padding: "8px 10px" }}>
            <p style={{ margin: 0, fontSize: 10, color: "#bbb", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Harga Jual</p>
            <p style={{ margin: "3px 0 0", fontSize: 13, fontWeight: 700, color: "#1a1a1a" }}>{fmt(product.selling_price)}</p>
          </div>
        </div>

        {/* margin */}
        <div style={{
          background: isProfit ? "#f0faf5" : "#fff4f4",
          borderRadius: 8, padding: "7px 12px",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          marginBottom: 14,
        }}>
          <span style={{ fontSize: 11, color: "#bbb", fontWeight: 600 }}>Margin</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: isProfit ? "#2a9d6f" : "#e05a5a" }}>
            {isProfit ? "+" : ""}{margin}%
          </span>
        </div>

        {/* actions */}
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => onEdit(product)} style={{ flex: 1, padding: "9px", background: "#f5f5f5", border: "none", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer", color: "#555", fontFamily: "'DM Sans',sans-serif" }}>
            ✏️ Edit
          </button>
          <button onClick={() => onDelete(product)} style={{ flex: 1, padding: "9px", background: "#fff4f4", border: "none", borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: "pointer", color: "#e05a5a", fontFamily: "'DM Sans',sans-serif" }}>
            🗑️ Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

// ── label & input styles ───────────────────────────────────────────────────────
const labelStyle = {
  display: "block", fontSize: 11, fontWeight: 700,
  color: "#888", letterSpacing: "0.07em",
  textTransform: "uppercase", marginBottom: 7,
};
const inputStyle = {
  width: "100%", padding: "11px 14px",
  border: "1.5px solid #e8e8e8", borderRadius: 10,
  fontSize: 14, fontFamily: "'DM Sans',sans-serif",
  color: "#1a1a1a", background: "#fff", outline: "none",
  transition: "border-color 0.2s",
};

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);   // null | { type: "add"|"edit"|"delete", product? }
  const [error, setError] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("token")) router.push("/login");
  }, [router]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/products`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await res.json();
      if (res.status === 401) { localStorage.clear(); router.push("/login"); return; }
      if (data.success) setProducts(data.data);
    } catch {
      setError("Gagal memuat produk.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const closeModal = () => setModal(null);
  const afterSave = () => { closeModal(); fetchProducts(); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;600;700&display=swap');

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes popIn {
          from { opacity: 0; transform: translate(-50%,-48%) scale(0.96); }
          to   { opacity: 1; transform: translate(-50%,-50%) scale(1); }
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'DM Sans', sans-serif; }

        .prod-wrap { min-height: 100vh; background: #f7f7f5; font-family: 'DM Sans', sans-serif; }
        .prod-inner { max-width: 1080px; margin: 0 auto; padding: 36px 24px 60px; }

        .prod-header {
          display: flex; justify-content: space-between; align-items: flex-start;
          margin-bottom: 28px; animation: fadeUp 0.4s ease both;
        }
        .prod-title { font-family: 'Playfair Display', serif; font-size: 26px; font-weight: 700; color: #1a1a1a; }
        .prod-sub { font-size: 13px; color: #bbb; margin-top: 3px; }
        .btn-add {
          background: #1a1a1a; color: #fff; font-size: 13px; font-weight: 700;
          padding: 11px 22px; border-radius: 10px; border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif; white-space: nowrap;
          transition: background 0.15s;
        }
        .btn-add:hover { background: #333; }

        .search-bar {
          width: 100%; max-width: 360px;
          padding: 11px 16px; border: 1.5px solid #e8e8e8;
          border-radius: 10px; font-size: 14px;
          font-family: 'DM Sans', sans-serif; color: #1a1a1a;
          background: #fff; outline: none; margin-bottom: 24px;
          transition: border-color 0.2s;
          animation: fadeUp 0.4s ease 0.05s both;
        }
        .search-bar:focus { border-color: #1a1a1a; }

        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 18px;
        }

        .empty {
          grid-column: 1/-1; text-align: center;
          padding: 60px 20px; color: #ccc;
        }
        .empty-icon { font-size: 48px; margin-bottom: 12px; }
        .empty-text { font-size: 15px; font-weight: 600; color: #bbb; margin-bottom: 6px; }
        .empty-sub { font-size: 13px; color: #ddd; }

        .err-box {
          background: #fff4f4; border: 1px solid #ffd5d5;
          color: #c0392b; padding: 14px 18px; border-radius: 12px;
          font-size: 14px; margin-bottom: 20px;
          display: flex; justify-content: space-between; align-items: center;
        }
        .err-retry {
          background: none; border: 1px solid #e05a5a; color: #e05a5a;
          padding: 5px 14px; border-radius: 8px; font-size: 12px;
          font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif;
        }

        .skeleton-card {
          background: #fff; border: 1px solid #ebebeb;
          border-radius: 14px; overflow: hidden;
        }
        .shimmer {
          background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
          background-size: 400px 100%;
          animation: shimmer 1.4s infinite;
        }
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position:  400px 0; }
        }
      `}</style>

      <div className="prod-wrap">
        <div className="prod-inner">

          {/* header */}
          <div className="prod-header">
            <div>
              <h1 className="prod-title">Produk</h1>
              <p className="prod-sub">{products.length} produk terdaftar</p>
            </div>
            <button className="btn-add" onClick={() => setModal({ type: "add" })}>
              + Tambah Produk
            </button>
          </div>

          {/* search */}
          <input
            className="search-bar"
            placeholder="🔍  Cari nama produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {/* error */}
          {error && (
            <div className="err-box">
              <span>{error}</span>
              <button className="err-retry" onClick={fetchProducts}>Coba lagi</button>
            </div>
          )}

          {/* grid */}
          <div className="grid">
            {loading ? (
              [1, 2, 3, 4].map((i) => (
                <div className="skeleton-card" key={i}>
                  <div className="shimmer" style={{ height: 160 }} />
                  <div style={{ padding: "16px 18px" }}>
                    <div className="shimmer" style={{ height: 16, borderRadius: 6, marginBottom: 10 }} />
                    <div className="shimmer" style={{ height: 12, width: "70%", borderRadius: 6, marginBottom: 16 }} />
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      <div className="shimmer" style={{ height: 52, borderRadius: 8 }} />
                      <div className="shimmer" style={{ height: 52, borderRadius: 8 }} />
                    </div>
                  </div>
                </div>
              ))
            ) : filtered.length > 0 ? (
              filtered.map((p, i) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  delay={`${i * 0.05}s`}
                  onEdit={(prod) => setModal({ type: "edit", product: prod })}
                  onDelete={(prod) => setModal({ type: "delete", product: prod })}
                />
              ))
            ) : (
              <div className="empty">
                <div className="empty-icon">📦</div>
                <p className="empty-text">{search ? "Produk tidak ditemukan" : "Belum ada produk"}</p>
                <p className="empty-sub">{search ? `Tidak ada hasil untuk "${search}"` : "Klik '+ Tambah Produk' untuk mulai"}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* modals */}
      {modal?.type === "add" && (
        <ProductModal onClose={closeModal} onSaved={afterSave} />
      )}
      {modal?.type === "edit" && (
        <ProductModal product={modal.product} onClose={closeModal} onSaved={afterSave} />
      )}
      {modal?.type === "delete" && (
        <DeleteConfirm product={modal.product} onClose={closeModal} onDeleted={afterSave} />
      )}
    </>
  );
}