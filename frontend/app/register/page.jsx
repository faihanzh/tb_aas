"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirm) {
      setError("Password dan konfirmasi password tidak cocok.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: form.username,
          email: form.email,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Registrasi gagal, coba lagi.");
        return;
      }

router.push("/login?registered=true");
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=DM+Sans:wght@400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .reg-root {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
          font-family: 'DM Sans', sans-serif;
          background: #faf9f7;
        }

        /* ── left panel ── */
        .left-panel {
          background: #1a1a1a;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 52px 56px;
          position: relative;
          overflow: hidden;
        }
        .left-panel::before {
          content: '';
          position: absolute;
          top: -80px; right: -80px;
          width: 340px; height: 340px;
          border-radius: 50%;
          background: radial-gradient(circle, #c8a96e33 0%, transparent 70%);
        }
        .brand {
          display: flex; align-items: center; gap: 10px;
        }
        .brand-icon {
          width: 36px; height: 36px;
          background: #c8a96e;
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
        }
        .brand-name {
          font-family: 'Playfair Display', serif;
          font-size: 20px; font-weight: 700;
          color: #fff;
        }

        .steps {
          position: relative; z-index: 1;
        }
        .steps-title {
          font-family: 'Playfair Display', serif;
          font-size: 30px;
          color: #fff;
          font-weight: 700;
          margin-bottom: 32px;
          line-height: 1.25;
        }
        .steps-title span { color: #c8a96e; }
        .step-item {
          display: flex; gap: 16px; align-items: flex-start;
          margin-bottom: 24px;
        }
        .step-num {
          width: 32px; height: 32px;
          border-radius: 50%;
          background: #c8a96e;
          color: #1a1a1a;
          font-weight: 700; font-size: 13px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          margin-top: 1px;
        }
        .step-text strong {
          display: block;
          color: #fff;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 3px;
        }
        .step-text span {
          color: #666;
          font-size: 13px;
          line-height: 1.5;
        }

        .left-bottom {
          font-size: 12px;
          color: #444;
          position: relative; z-index: 1;
        }

        /* ── right panel ── */
        .right-panel {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px 40px;
        }
        .form-box {
          width: 100%;
          max-width: 400px;
          animation: fadeUp 0.5s ease both;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .form-title {
          font-family: 'Playfair Display', serif;
          font-size: 30px; font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 6px;
        }
        .form-sub {
          font-size: 14px; color: #999;
          margin-bottom: 32px;
        }
        .form-sub a { color: #c8a96e; font-weight: 600; text-decoration: none; }

        .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

        .field { margin-bottom: 18px; }
        .field label {
          display: block;
          font-size: 11px; font-weight: 600;
          color: #555;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          margin-bottom: 7px;
        }
        .field input {
          width: 100%;
          padding: 12px 15px;
          border: 1.5px solid #e8e8e8;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1a1a1a;
          background: #fff;
          outline: none;
          transition: border-color 0.2s;
        }
        .field input:focus { border-color: #1a1a1a; }
        .field input::placeholder { color: #ccc; }
        .field input.err { border-color: #e05a5a; }

        .error-box {
          background: #fff4f4;
          border: 1px solid #ffd5d5;
          color: #c0392b;
          font-size: 13px;
          padding: 12px 16px;
          border-radius: 10px;
          margin-bottom: 18px;
        }

        .btn-submit {
          width: 100%;
          padding: 14px;
          background: #1a1a1a;
          color: #fff;
          font-size: 14px; font-weight: 700;
          font-family: 'DM Sans', sans-serif;
          border: none; border-radius: 10px;
          cursor: pointer;
          letter-spacing: 0.04em;
          transition: background 0.2s, transform 0.1s;
          margin-top: 6px;
        }
        .btn-submit:hover:not(:disabled) { background: #333; }
        .btn-submit:active:not(:disabled) { transform: scale(0.99); }
        .btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }

        .terms {
          font-size: 12px;
          color: #bbb;
          text-align: center;
          margin-top: 16px;
          line-height: 1.6;
        }
        .terms a { color: #888; }

        .login-link {
          text-align: center;
          font-size: 13px;
          color: #999;
          margin-top: 20px;
        }
        .login-link a { color: #1a1a1a; font-weight: 700; text-decoration: none; }

        @media (max-width: 768px) {
          .reg-root { grid-template-columns: 1fr; }
          .left-panel { display: none; }
          .row-2 { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="reg-root">
        {/* ── Left Panel ── */}
        <div className="left-panel">
          <div className="brand">
            <div className="brand-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M3 3h18v4H3zM3 10h11v4H3zM3 17h7v4H3z" fill="#1a1a1a" />
              </svg>
            </div>
            <span className="brand-name">BizTrack</span>
          </div>

          <div className="steps">
            <h2 className="steps-title">Mulai <span>gratis,</span> langsung pakai.</h2>
            {[
              ["Daftar akun", "Isi data diri, selesai dalam 30 detik."],
              ["Tambah produk", "Masukkan produk jualanmu beserta modal & harga jual."],
              ["Catat penjualan", "Setiap transaksi otomatis menghitung untung & rugi."],
              ["Pantau laporan", "Dashboard ringkas untuk lihat performa bisnismu."],
            ].map(([title, desc], i) => (
              <div className="step-item" key={title}>
                <div className="step-num">{i + 1}</div>
                <div className="step-text">
                  <strong>{title}</strong>
                  <span>{desc}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="left-bottom">© 2025 BizTrack · Gratis untuk UMKM Indonesia</div>
        </div>

        {/* ── Right Panel ── */}
        <div className="right-panel">
          <div className="form-box">
            <h2 className="form-title">Buat akun baru</h2>
            <p className="form-sub">
              Sudah punya akun? <Link href="/login">Masuk di sini</Link>
            </p>

            {error && <div className="error-box">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label>Nama Usaha / Nama Kamu</label>
                <input
                  type="text"
                  name="username"
                  placeholder="Contoh: Toko Maju Jaya"
                  value={form.username}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                />
              </div>

              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="nama@email.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="row-2">
                <div className="field">
                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    placeholder="Min. 6 karakter"
                    value={form.password}
                    onChange={handleChange}
                    required
                    autoComplete="new-password"
                  />
                </div>
                <div className="field">
                  <label>Konfirmasi</label>
                  <input
                    type="password"
                    name="confirm"
                    placeholder="Ulangi password"
                    value={form.confirm}
                    onChange={handleChange}
                    className={form.confirm && form.confirm !== form.password ? "err" : ""}
                    required
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <button className="btn-submit" type="submit" disabled={loading}>
                {loading ? "Mendaftar..." : "Buat Akun Gratis"}
              </button>
            </form>

            <p className="terms">
              Dengan mendaftar, kamu menyetujui{" "}
              <a href="#">Syarat & Ketentuan</a> dan{" "}
              <a href="#">Kebijakan Privasi</a> kami.
            </p>

            <div className="login-link">
              Sudah punya akun? <Link href="/login">Masuk</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}