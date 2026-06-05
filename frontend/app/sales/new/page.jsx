"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const fmt = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

const token = () => localStorage.getItem("token");

// ── Step Indicator ─────────────────────────────────────────────────────────────
function StepIndicator({ current }) {
  const steps = ["Pilih Produk", "Atur Jumlah", "Konfirmasi"];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 36 }}>
      {steps.map((label, i) => {
        const idx = i + 1;
        const done = idx < current;
        const active = idx === current;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : "none" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <div style={{
                width: 34, height: 34,
                borderRadius: "50%",
                background: done ? "#1a1a1a" : active ? "#1a1a1a" : "#f0f0f0",
                color: done || active ? "#fff" : "#bbb",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: done ? 14 : 13,
                fontWeight: 700,
                fontFamily: "'DM Sans', sans-serif",
                transition: "all 0.3s ease",
                boxShadow: active ? "0 0 0 4px rgba(26,26,26,0.12)" : "none",
              }}>
                {done ? "✓" : idx}
              </div>
              <span style={{
                fontSize: 11, fontWeight: active ? 700 : 500,
                color: active ? "#1a1a1a" : done ? "#888" : "#ccc",
                whiteSpace: "nowrap",
                transition: "all 0.3s ease",
              }}>{label}</span>
            </div>
            {i < steps.length - 1 && (
              <div style={{
                flex: 1, height: 1.5,
                background: done ? "#1a1a1a" : "#e8e8e8",
                margin: "0 10px",
                marginBottom: 22,
                transition: "background 0.3s ease",
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Product Card ───────────────────────────────────────────────────────────────
function ProductCard({ product, selected, onSelect }) {
  const margin = product.selling_price - product.capital_price;
  const marginPct = product.capital_price > 0
    ? Math.round((margin / product.capital_price) * 100)
    : 0;
  const outOfStock = product.stock === 0;

  return (
    <div
      onClick={() => !outOfStock && onSelect(product)}
      style={{
        border: selected ? "2px solid #1a1a1a" : "1.5px solid #ebebeb",
        borderRadius: 14,
        padding: "18px 20px",
        cursor: outOfStock ? "not-allowed" : "pointer",
        background: selected ? "#1a1a1a" : outOfStock ? "#fafafa" : "#fff",
        transition: "all 0.2s ease",
        opacity: outOfStock ? 0.5 : 1,
        transform: selected ? "scale(1.01)" : "scale(1)",
        boxShadow: selected ? "0 8px 28px rgba(26,26,26,0.18)" : "0 1px 4px rgba(0,0,0,0.04)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {selected && (
        <div style={{
          position: "absolute", top: 12, right: 12,
          width: 22, height: 22, borderRadius: "50%",
          background: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 11, fontWeight: 700, color: "#1a1a1a",
        }}>✓</div>
      )}

      {/* product image placeholder */}
      {product.image_url ? (
        <img
          src={product.image_url}
          alt={product.name}
          style={{ width: "100%", height: 100, objectFit: "cover", borderRadius: 8, marginBottom: 14 }}
        />
      ) : (
        <div style={{
          width: "100%", height: 80, borderRadius: 8, marginBottom: 14,
          background: selected ? "rgba(255,255,255,0.1)" : "#f7f7f5",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 28,
        }}>
          📦
        </div>
      )}

      <p style={{
        margin: 0, fontSize: 14, fontWeight: 700,
        color: selected ? "#fff" : "#1a1a1a",
        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        fontFamily: "'Playfair Display', serif",
      }}>{product.name}</p>

      <p style={{
        margin: "4px 0 12px", fontSize: 12,
        color: selected ? "rgba(255,255,255,0.6)" : "#bbb",
      }}>
        Stok: {product.stock} pcs
      </p>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <p style={{ margin: 0, fontSize: 10, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: selected ? "rgba(255,255,255,0.5)" : "#bbb" }}>Harga Jual</p>
          <p style={{ margin: "2px 0 0", fontSize: 15, fontWeight: 700, color: selected ? "#fff" : "#1a1a1a" }}>{fmt(product.selling_price)}</p>
        </div>
        <div style={{
          background: selected ? "rgba(255,255,255,0.15)" : marginPct >= 0 ? "#f0faf5" : "#fff4f4",
          padding: "3px 8px", borderRadius: 20,
          fontSize: 11, fontWeight: 700,
          color: selected ? "rgba(255,255,255,0.85)" : marginPct >= 0 ? "#2a9d6f" : "#e05a5a",
        }}>
          {marginPct >= 0 ? "+" : ""}{marginPct}%
        </div>
      </div>

      {outOfStock && (
        <div style={{
          position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(255,255,255,0.7)", borderRadius: 14,
        }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#e05a5a", letterSpacing: "0.08em", textTransform: "uppercase" }}>Stok Habis</span>
        </div>
      )}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function NewSalePage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("token")) router.push("/login");
  }, [router]);

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const res = await fetch(`${API}/products`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      if (res.status === 401) { localStorage.clear(); router.push("/login"); return; }
      const data = await res.json();
      if (data.success) setProducts(data.data);
    } catch {
      setError("Gagal memuat produk.");
    } finally {
      setLoadingProducts(false);
    }
  }, [router]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalSale = selected ? selected.selling_price * quantity : 0;
  const totalCapital = selected ? selected.capital_price * quantity : 0;
  const totalProfit = totalSale - totalCapital;
  const marginPct = totalCapital > 0 ? Math.round((totalProfit / totalCapital) * 100) : 0;

  const handleSelectProduct = (p) => {
    setSelected(p);
    setQuantity(1);
  };

  const handleSubmit = async () => {
    if (!selected || quantity < 1) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`${API}/sales`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token()}`,
        },
        body: JSON.stringify({ product_id: selected.id, quantity }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.message || "Gagal mencatat penjualan"); setStep(3); return; }
      setSuccess(true);
      setTimeout(() => router.push("/sales"), 2000);
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setSubmitting(false);
    }
  };

  // ── Success State ────────────────────────────────────────────────────────────
  if (success) {
    return (
      <>
        <GlobalStyles />
        <div className="page">
          <div className="inner" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "70vh" }}>
            <div style={{ textAlign: "center", animation: "fadeUp 0.5s ease both" }}>
              <div style={{ fontSize: 64, marginBottom: 20, animation: "popBounce 0.6s ease both" }}>🎉</div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, color: "#1a1a1a", marginBottom: 10 }}>
                Penjualan Tercatat!
              </h2>
              <p style={{ color: "#bbb", fontSize: 15, marginBottom: 6 }}>
                {selected?.name} × {quantity} pcs
              </p>
              <p style={{ fontSize: 22, fontWeight: 700, color: "#2a9d6f", marginBottom: 24 }}>
                +{fmt(totalProfit)} profit
              </p>
              <p style={{ fontSize: 13, color: "#ccc" }}>Mengalihkan ke halaman penjualan...</p>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <GlobalStyles />
      <div className="page">
        <div className="inner">

          {/* header */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 32, animation: "fadeUp 0.4s ease both" }}>
            <Link href="/sales" style={{
              width: 38, height: 38, borderRadius: 10,
              background: "#fff", border: "1.5px solid #ebebeb",
              display: "flex", alignItems: "center", justifyContent: "center",
              textDecoration: "none", fontSize: 16, color: "#555",
              transition: "background 0.15s",
            }}>←</Link>
            <div>
              <p style={{ margin: 0, fontSize: 12, color: "#bbb", fontWeight: 500 }}>Penjualan</p>
              <h1 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 700, color: "#1a1a1a" }}>
                Catat Penjualan Baru
              </h1>
            </div>
          </div>

          {/* step indicator */}
          <div style={{ animation: "fadeUp 0.4s ease 0.05s both" }}>
            <StepIndicator current={step} />
          </div>

          {/* ── STEP 1: Pilih Produk ── */}
          {step === 1 && (
            <div style={{ animation: "fadeUp 0.4s ease 0.1s both" }}>
              <div style={{ marginBottom: 20 }}>
                <input
                  type="text"
                  placeholder="Cari produk..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    width: "100%", padding: "12px 16px",
                    border: "1.5px solid #e8e8e8", borderRadius: 12,
                    fontSize: 14, fontFamily: "'DM Sans', sans-serif",
                    color: "#1a1a1a", background: "#fff", outline: "none",
                  }}
                />
              </div>

              {loadingProducts ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14 }}>
                  {[1,2,3,4].map(i => (
                    <div key={i} style={{ border: "1.5px solid #ebebeb", borderRadius: 14, padding: 20 }}>
                      <div className="shimmer" style={{ height: 80, borderRadius: 8, marginBottom: 14 }} />
                      <div className="shimmer" style={{ height: 16, width: "70%", marginBottom: 8 }} />
                      <div className="shimmer" style={{ height: 12, width: "50%", marginBottom: 14 }} />
                      <div className="shimmer" style={{ height: 20, width: "60%" }} />
                    </div>
                  ))}
                </div>
              ) : filteredProducts.length > 0 ? (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14 }}>
                  {filteredProducts.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      selected={selected?.id === p.id}
                      onSelect={handleSelectProduct}
                    />
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "52px 20px", color: "#ccc" }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>📦</div>
                  <p style={{ fontSize: 14, fontWeight: 600, color: "#bbb" }}>
                    {search ? "Produk tidak ditemukan" : "Belum ada produk"}
                  </p>
                  {!search && (
                    <Link href="/products/new" style={{ fontSize: 13, color: "#1a1a1a", fontWeight: 600, textDecoration: "none" }}>
                      + Tambah produk baru →
                    </Link>
                  )}
                </div>
              )}

              <div style={{ marginTop: 28, display: "flex", justifyContent: "flex-end" }}>
                <button
                  onClick={() => { if (selected) setStep(2); }}
                  disabled={!selected}
                  style={{
                    background: selected ? "#1a1a1a" : "#e8e8e8",
                    color: selected ? "#fff" : "#bbb",
                    border: "none", borderRadius: 12,
                    padding: "13px 32px",
                    fontSize: 14, fontWeight: 700,
                    cursor: selected ? "pointer" : "not-allowed",
                    fontFamily: "'DM Sans', sans-serif",
                    transition: "all 0.2s ease",
                  }}
                >
                  Lanjut →
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 2: Atur Jumlah ── */}
          {step === 2 && selected && (
            <div style={{ animation: "fadeUp 0.4s ease 0.1s both", maxWidth: 540, margin: "0 auto" }}>

              {/* selected product info */}
              <div style={{
                background: "#fff", border: "1.5px solid #ebebeb",
                borderRadius: 16, padding: "20px 22px", marginBottom: 24,
                display: "flex", alignItems: "center", gap: 16,
              }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 10,
                  background: "#f7f7f5",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 24, flexShrink: 0,
                }}>
                  {selected.image_url ? (
                    <img src={selected.image_url} alt="" style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 10 }} />
                  ) : "📦"}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: 16, fontWeight: 700, color: "#1a1a1a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {selected.name}
                  </p>
                  <p style={{ margin: "3px 0 0", fontSize: 12, color: "#bbb" }}>Stok tersedia: {selected.stock} pcs</p>
                </div>
                <button
                  onClick={() => setStep(1)}
                  style={{ background: "#f5f5f5", border: "none", borderRadius: 8, padding: "6px 12px", fontSize: 12, fontWeight: 600, color: "#666", cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}
                >
                  Ganti
                </button>
              </div>

              {/* price info */}
              <div style={{
                display: "grid", gridTemplateColumns: "1fr 1fr",
                gap: 12, marginBottom: 28,
              }}>
                <div style={{ background: "#fafafa", borderRadius: 12, padding: "16px 18px" }}>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#bbb", textTransform: "uppercase", letterSpacing: "0.08em" }}>Harga Modal</p>
                  <p style={{ margin: "6px 0 0", fontSize: 18, fontWeight: 700, color: "#666" }}>{fmt(selected.capital_price)}</p>
                  <p style={{ margin: "2px 0 0", fontSize: 11, color: "#ccc" }}>per satuan</p>
                </div>
                <div style={{ background: "#1a1a1a", borderRadius: 12, padding: "16px 18px" }}>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Harga Jual</p>
                  <p style={{ margin: "6px 0 0", fontSize: 18, fontWeight: 700, color: "#fff" }}>{fmt(selected.selling_price)}</p>
                  <p style={{ margin: "2px 0 0", fontSize: 11, color: "rgba(255,255,255,0.4)" }}>per satuan</p>
                </div>
              </div>

              {/* quantity input */}
              <div style={{ marginBottom: 28 }}>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#888", letterSpacing: "0.07em", textTransform: "uppercase", marginBottom: 12 }}>
                  Jumlah Penjualan
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: 0, background: "#fff", border: "1.5px solid #e8e8e8", borderRadius: 14, overflow: "hidden" }}>
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    style={{ width: 52, height: 54, background: "none", border: "none", fontSize: 22, cursor: quantity <= 1 ? "not-allowed" : "pointer", color: quantity <= 1 ? "#ddd" : "#555", fontWeight: 700, transition: "color 0.15s" }}
                  >−</button>
                  <input
                    type="number"
                    min={1}
                    max={selected.stock}
                    value={quantity}
                    onChange={(e) => {
                      const v = Math.min(selected.stock, Math.max(1, Number(e.target.value) || 1));
                      setQuantity(v);
                    }}
                    style={{
                      flex: 1, height: 54, border: "none", outline: "none",
                      textAlign: "center", fontSize: 22, fontWeight: 700,
                      fontFamily: "'DM Sans', sans-serif", color: "#1a1a1a",
                      background: "transparent",
                    }}
                  />
                  <button
                    onClick={() => setQuantity((q) => Math.min(selected.stock, q + 1))}
                    style={{ width: 52, height: 54, background: "none", border: "none", fontSize: 22, cursor: quantity >= selected.stock ? "not-allowed" : "pointer", color: quantity >= selected.stock ? "#ddd" : "#555", fontWeight: 700, transition: "color 0.15s" }}
                  >+</button>
                </div>
                <p style={{ margin: "8px 0 0", fontSize: 12, color: "#bbb", textAlign: "center" }}>
                  Maksimum {selected.stock} pcs
                </p>
              </div>

              {/* quick quantity buttons */}
              <div style={{ display: "flex", gap: 8, marginBottom: 28, flexWrap: "wrap" }}>
                {[1, 2, 5, 10].filter(v => v <= selected.stock).map(v => (
                  <button
                    key={v}
                    onClick={() => setQuantity(v)}
                    style={{
                      padding: "7px 16px", borderRadius: 8,
                      border: quantity === v ? "1.5px solid #1a1a1a" : "1.5px solid #e8e8e8",
                      background: quantity === v ? "#1a1a1a" : "#fff",
                      color: quantity === v ? "#fff" : "#666",
                      fontSize: 13, fontWeight: 600, cursor: "pointer",
                      fontFamily: "'DM Sans', sans-serif",
                      transition: "all 0.15s",
                    }}
                  >{v} pcs</button>
                ))}
              </div>

              {/* realtime summary */}
              <div style={{ background: "#f7f7f5", borderRadius: 14, padding: "18px 20px", marginBottom: 28 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ fontSize: 13, color: "#999" }}>Total Pemasukan</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a" }}>{fmt(totalSale)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <span style={{ fontSize: 13, color: "#999" }}>Total Modal</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#666" }}>{fmt(totalCapital)}</span>
                </div>
                <div style={{ borderTop: "1px solid #e8e8e8", paddingTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: "#333" }}>Estimasi Profit</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{
                      background: totalProfit >= 0 ? "#f0faf5" : "#fff4f4",
                      color: totalProfit >= 0 ? "#2a9d6f" : "#e05a5a",
                      fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 20,
                    }}>{marginPct >= 0 ? "+" : ""}{marginPct}%</span>
                    <span style={{ fontSize: 18, fontWeight: 700, color: totalProfit >= 0 ? "#2a9d6f" : "#e05a5a" }}>
                      {totalProfit >= 0 ? "+" : ""}{fmt(totalProfit)}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <button
                  onClick={() => setStep(1)}
                  style={{ flex: 1, padding: "13px", background: "#f5f5f5", border: "none", borderRadius: 12, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", color: "#666" }}
                >
                  ← Kembali
                </button>
                <button
                  onClick={() => setStep(3)}
                  style={{ flex: 2, padding: "13px", background: "#1a1a1a", color: "#fff", border: "none", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}
                >
                  Lanjut →
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 3: Konfirmasi ── */}
          {step === 3 && selected && (
            <div style={{ animation: "fadeUp 0.4s ease 0.1s both", maxWidth: 480, margin: "0 auto" }}>

              <div style={{
                background: "#fff", border: "1.5px solid #ebebeb",
                borderRadius: 20, overflow: "hidden", marginBottom: 20,
              }}>
                {/* confirmation header */}
                <div style={{ background: "#1a1a1a", padding: "24px 26px" }}>
                  <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>
                    Ringkasan Penjualan
                  </p>
                  <p style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: "#fff" }}>
                    {selected.name}
                  </p>
                  <p style={{ margin: "4px 0 0", fontSize: 13, color: "rgba(255,255,255,0.5)" }}>
                    {quantity} pcs × {fmt(selected.selling_price)}
                  </p>
                </div>

                {/* detail rows */}
                <div style={{ padding: "6px 0" }}>
                  {[
                    { label: "Produk", value: selected.name },
                    { label: "Jumlah", value: `${quantity} pcs` },
                    { label: "Harga Satuan", value: fmt(selected.selling_price) },
                    { label: "Total Pemasukan", value: fmt(totalSale), bold: true },
                    { label: "Total Modal", value: fmt(totalCapital) },
                  ].map((row, i) => (
                    <div key={i} style={{
                      display: "flex", justifyContent: "space-between",
                      padding: "13px 26px",
                      borderBottom: i < 4 ? "1px solid #f5f5f5" : "none",
                    }}>
                      <span style={{ fontSize: 13, color: "#999" }}>{row.label}</span>
                      <span style={{ fontSize: 13, fontWeight: row.bold ? 700 : 600, color: row.bold ? "#1a1a1a" : "#444" }}>{row.value}</span>
                    </div>
                  ))}

                  {/* profit highlight */}
                  <div style={{
                    margin: "0 16px 16px",
                    background: totalProfit >= 0 ? "#f0faf5" : "#fff4f4",
                    borderRadius: 12, padding: "16px 18px",
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                  }}>
                    <div>
                      <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: totalProfit >= 0 ? "#2a9d6f" : "#e05a5a", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                        Profit Bersih
                      </p>
                      <p style={{ margin: "2px 0 0", fontSize: 12, color: totalProfit >= 0 ? "#7dcbad" : "#e8a0a0" }}>
                        Margin {marginPct >= 0 ? "+" : ""}{marginPct}%
                      </p>
                    </div>
                    <span style={{ fontSize: 24, fontWeight: 700, color: totalProfit >= 0 ? "#2a9d6f" : "#e05a5a" }}>
                      {totalProfit >= 0 ? "+" : ""}{fmt(totalProfit)}
                    </span>
                  </div>
                </div>
              </div>

              {error && (
                <div style={{
                  background: "#fff4f4", border: "1px solid #ffd5d5",
                  color: "#c0392b", padding: "12px 16px", borderRadius: 12,
                  fontSize: 13, marginBottom: 16,
                }}>
                  ⚠️ {error}
                </div>
              )}

              <div style={{ display: "flex", gap: 12 }}>
                <button
                  onClick={() => { setError(""); setStep(2); }}
                  style={{ flex: 1, padding: "14px", background: "#f5f5f5", border: "none", borderRadius: 12, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", color: "#666" }}
                >
                  ← Edit
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  style={{
                    flex: 2, padding: "14px",
                    background: submitting ? "#888" : "#1a1a1a",
                    color: "#fff", border: "none", borderRadius: 12,
                    fontSize: 14, fontWeight: 700, cursor: submitting ? "not-allowed" : "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                    transition: "background 0.2s",
                  }}
                >
                  {submitting ? "Menyimpan..." : "✓ Konfirmasi & Simpan"}
                </button>
              </div>

              <p style={{ textAlign: "center", fontSize: 12, color: "#ccc", marginTop: 14 }}>
                Stok akan berkurang otomatis setelah disimpan
              </p>
            </div>
          )}

        </div>
      </div>
    </>
  );
}

// ── Global Styles ──────────────────────────────────────────────────────────────
function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;600;700&display=swap');

      @keyframes fadeUp {
        from { opacity: 0; transform: translateY(14px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes popBounce {
        0%   { transform: scale(0.5); opacity: 0; }
        70%  { transform: scale(1.15); }
        100% { transform: scale(1); opacity: 1; }
      }
      @keyframes shimmer {
        0%   { background-position: -400px 0; }
        100% { background-position: 400px 0; }
      }

      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: 'DM Sans', sans-serif; }

      .page {
        min-height: 100vh;
        background: #f7f7f5;
        font-family: 'DM Sans', sans-serif;
      }
      .inner {
        max-width: 860px;
        margin: 0 auto;
        padding: 36px 24px 80px;
      }
      .shimmer {
        background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
        background-size: 400px 100%;
        animation: shimmer 1.4s infinite;
      }

      input[type=number]::-webkit-inner-spin-button,
      input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
      input[type=number] { -moz-appearance: textfield; }

      @media (max-width: 600px) {
        .inner { padding: 24px 16px 60px; }
      }
    `}</style>
  );
}