"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const fmt = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

const CATEGORIES = [
  "Makanan & Minuman",
  "Fashion",
  "Elektronik",
  "Kecantikan",
  "Peralatan Rumah",
  "Lainnya",
];

export default function NewProductPage() {
  const router = useRouter();
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    modal: "",
    price: "",
    stock: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const modal = parseFloat(form.modal) || 0;
  const price = parseFloat(form.price) || 0;
  const marginPct =
    price > 0 && modal > 0 ? ((price - modal) / price) * 100 : null;
  const profitPerUnit = price - modal;
  const marginValid = price > modal;

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    setError("");
    if (!form.name.trim()) return setError("Nama produk wajib diisi.");
    if (!form.modal || modal <= 0) return setError("Harga modal wajib diisi.");
    if (!form.price || price <= 0) return setError("Harga jual wajib diisi.");
    if (price <= modal) return setError("Harga jual harus lebih besar dari harga modal.");

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const body = new FormData();
      body.append("name", form.name.trim());
      body.append("description", form.description.trim());
      body.append("category", form.category);
      body.append("capital_price", modal);
      body.append("selling_price", price);
      body.append("stock", parseInt(form.stock) || 0);
      if (imageFile) body.append("image", imageFile);

      const res = await fetch(`${API}/products`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body,
      });

      if (res.status === 401) {
        localStorage.clear();
        router.push("/login");
        return;
      }

      const data = await res.json();
      if (data.success) {
        router.push("/products");
      } else {
        setError(data.message || "Gagal menyimpan produk.");
      }
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksi kamu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@300;400;500;600;700&display=swap');

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'DM Sans', sans-serif; }

        .pg { min-height: 100vh; background: #f7f7f5; font-family: 'DM Sans', sans-serif; }
        .inner { max-width: 720px; margin: 0 auto; padding: 36px 24px 60px; }

        .back-link {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 13px; color: #bbb; text-decoration: none;
          margin-bottom: 10px; transition: color 0.15s;
        }
        .back-link:hover { color: #1a1a1a; }

        .page-title {
          font-family: 'Playfair Display', serif;
          font-size: 26px; font-weight: 700;
          color: #1a1a1a; margin-bottom: 28px;
          animation: fadeUp 0.4s ease both;
        }

        .card {
          background: #fff; border: 1px solid #ebebeb;
          border-radius: 16px; padding: 28px 26px;
          margin-bottom: 16px; animation: fadeUp 0.4s ease both;
        }
        .card:nth-child(2) { animation-delay: 0.05s; }
        .card:nth-child(3) { animation-delay: 0.1s; }
        .card:nth-child(4) { animation-delay: 0.15s; }

        .card-title {
          font-size: 11px; font-weight: 700; color: #ccc;
          letter-spacing: 0.1em; text-transform: uppercase;
          margin-bottom: 20px;
        }

        .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .full { grid-column: 1 / -1; }

        .field { display: flex; flex-direction: column; gap: 7px; }
        label { font-size: 11px; font-weight: 700; color: #888; letter-spacing: 0.07em; text-transform: uppercase; }

        input[type="text"],
        input[type="number"],
        textarea,
        select {
          width: 100%; padding: 11px 14px;
          border: 1.5px solid #e8e8e8; border-radius: 10px;
          font-size: 14px; font-family: 'DM Sans', sans-serif;
          color: #1a1a1a; background: #fff;
          outline: none; transition: border-color 0.15s;
          appearance: none;
        }
        input:focus, textarea:focus, select:focus { border-color: #1a1a1a; }
        textarea { resize: vertical; min-height: 80px; }
        .hint { font-size: 11px; color: #ccc; }

        .margin-box {
          padding: 10px 14px; border-radius: 10px;
          font-size: 13px; font-weight: 600;
          display: flex; align-items: center; gap: 8px;
          margin-top: 4px;
        }
        .margin-ok  { background: #f0faf5; color: #2a9d6f; }
        .margin-err { background: #fff4f4; color: #e05a5a; }
        .margin-nil { background: #f7f7f5; color: #ccc; }

        .upload-zone {
          border: 2px dashed #e8e8e8; border-radius: 12px;
          padding: 32px 20px; text-align: center; cursor: pointer;
          transition: border-color 0.2s, background 0.2s;
        }
        .upload-zone:hover { border-color: #1a1a1a; background: #fafafa; }
        .upload-icon { font-size: 28px; margin-bottom: 8px; }
        .upload-label { font-size: 13px; color: #888; font-weight: 500; }
        .upload-sub { font-size: 11px; color: #ccc; margin-top: 4px; }

        .img-preview {
          width: 100%; max-height: 220px;
          object-fit: cover; border-radius: 10px;
          margin-top: 14px; display: block;
        }
        .img-remove {
          margin-top: 10px; font-size: 12px; color: #e05a5a;
          background: none; border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif; font-weight: 600;
          padding: 0;
        }

        .err-box {
          background: #fff4f4; border: 1px solid #ffd5d5;
          color: #c0392b; padding: 13px 18px; border-radius: 12px;
          font-size: 14px; margin-bottom: 16px;
          animation: fadeUp 0.3s ease both;
        }

        .actions { display: flex; gap: 12px; margin-top: 8px; animation: fadeUp 0.4s ease 0.2s both; }
        .btn-submit {
          background: #1a1a1a; color: #fff;
          padding: 14px 28px; border-radius: 10px;
          font-size: 14px; font-weight: 600; font-family: 'DM Sans', sans-serif;
          border: none; cursor: pointer; flex: 1;
          transition: background 0.15s, opacity 0.15s;
        }
        .btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-submit:not(:disabled):hover { background: #333; }
        .btn-cancel {
          background: transparent; border: 1.5px solid #e8e8e8;
          color: #888; padding: 14px 28px; border-radius: 10px;
          font-size: 14px; font-weight: 500; font-family: 'DM Sans', sans-serif;
          cursor: pointer; transition: border-color 0.15s;
        }
        .btn-cancel:hover { border-color: #999; color: #555; }

        @media (max-width: 520px) {
          .grid2 { grid-template-columns: 1fr; }
          .full { grid-column: 1; }
          .inner { padding: 24px 16px 40px; }
          .card { padding: 20px 16px; }
        }
      `}</style>

      <div className="pg">
        <div className="inner">

          <Link href="/products" className="back-link">← Kembali ke Produk</Link>
          <h1 className="page-title">Tambah Produk Baru</h1>

          {/* Informasi Produk */}
          <div className="card">
            <p className="card-title">Informasi Produk</p>
            <div className="grid2">
              <div className="field full">
                <label>Nama Produk *</label>
                <input
                  type="text"
                  placeholder="Contoh: Nasi Goreng Spesial"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                />
              </div>
              <div className="field full">
                <label>Deskripsi</label>
                <textarea
                  placeholder="Deskripsi singkat produk (opsional)..."
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                />
              </div>
              <div className="field full">
                <label>Kategori</label>
                <select value={form.category} onChange={(e) => set("category", e.target.value)}>
                  <option value="">— Pilih Kategori —</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Harga & Stok */}
          <div className="card">
            <p className="card-title">Harga & Stok</p>
            <div className="grid2">
              <div className="field">
                <label>Harga Modal / HPP (Rp) *</label>
                <input
                  type="number"
                  placeholder="0"
                  min="0"
                  value={form.modal}
                  onChange={(e) => set("modal", e.target.value)}
                />
                <span className="hint">Biaya produksi atau beli per unit</span>
              </div>
              <div className="field">
                <label>Harga Jual (Rp) *</label>
                <input
                  type="number"
                  placeholder="0"
                  min="0"
                  value={form.price}
                  onChange={(e) => set("price", e.target.value)}
                />
                <span className="hint">Harga yang ditampilkan ke pembeli</span>
              </div>

              <div className="field">
                <label>Stok Awal</label>
                <input
                  type="number"
                  placeholder="0"
                  min="0"
                  value={form.stock}
                  onChange={(e) => set("stock", e.target.value)}
                />
                <span className="hint">Jumlah stok tersedia saat ini</span>
              </div>

              <div className="field" style={{ justifyContent: "flex-end" }}>
                <label>Estimasi Margin</label>
                {modal > 0 && price > 0 ? (
                  <div className={`margin-box ${marginValid ? "margin-ok" : "margin-err"}`}>
                    {marginValid
                      ? `✓ ${marginPct.toFixed(1)}% margin · ${fmt(profitPerUnit)}/unit`
                      : "⚠ Harga jual lebih rendah dari modal!"}
                  </div>
                ) : (
                  <div className="margin-box margin-nil">Isi harga modal & jual</div>
                )}
              </div>
            </div>
          </div>

          {/* Foto Produk */}
          <div className="card">
            <p className="card-title">Foto Produk</p>
            {!imagePreview ? (
              <div className="upload-zone" onClick={() => fileRef.current?.click()}>
                <div className="upload-icon">📷</div>
                <p className="upload-label">Klik untuk upload foto produk</p>
                <p className="upload-sub">JPG, PNG, WebP · Maks 5MB</p>
              </div>
            ) : (
              <div>
                <img src={imagePreview} alt="Preview produk" className="img-preview" />
                <button
                  className="img-remove"
                  onClick={() => { setImageFile(null); setImagePreview(null); }}
                >
                  × Hapus foto
                </button>
              </div>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleImage}
            />
          </div>

          {/* Error */}
          {error && <div className="err-box">⚠ {error}</div>}

          {/* Actions */}
          <div className="actions">
            <button className="btn-cancel" onClick={() => router.back()}>
              Batal
            </button>
            <button
              className="btn-submit"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? "Menyimpan..." : "Simpan Produk →"}
            </button>
          </div>

        </div>
      </div>
    </>
  );
}