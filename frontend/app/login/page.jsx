"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export default function LoginForm() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const searchParams = useSearchParams();
const justRegistered = searchParams.get("registered") === "true";

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Login gagal, coba lagi.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      router.push("/dashboard");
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

        .login-root {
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
        .left-panel::after {
          content: '';
          position: absolute;
          bottom: -60px; left: -60px;
          width: 260px; height: 260px;
          border-radius: 50%;
          background: radial-gradient(circle, #c8a96e22 0%, transparent 70%);
        }
        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .brand-icon {
          width: 36px; height: 36px;
          background: #c8a96e;
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
        }
        .brand-name {
          font-family: 'Playfair Display', serif;
          font-size: 20px;
          font-weight: 700;
          color: #fff;
          letter-spacing: 0.01em;
        }
        .left-copy {
          position: relative; z-index: 1;
        }
        .left-tagline {
          font-family: 'Playfair Display', serif;
          font-size: 38px;
          line-height: 1.2;
          color: #fff;
          font-weight: 700;
          margin-bottom: 20px;
        }
        .left-tagline span { color: #c8a96e; }
        .left-desc {
          font-size: 15px;
          color: #888;
          line-height: 1.7;
          max-width: 340px;
        }
        .stats-row {
          display: flex;
          gap: 32px;
          position: relative; z-index: 1;
        }
        .stat {
          border-top: 1px solid #2e2e2e;
          padding-top: 16px;
        }
        .stat-num {
          font-family: 'Playfair Display', serif;
          font-size: 26px;
          color: #c8a96e;
          font-weight: 700;
        }
        .stat-label {
          font-size: 12px;
          color: #555;
          margin-top: 2px;
          font-weight: 500;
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
          max-width: 380px;
          animation: fadeUp 0.5s ease both;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .form-title {
          font-family: 'Playfair Display', serif;
          font-size: 30px;
          font-weight: 700;
          color: #1a1a1a;
          margin-bottom: 6px;
        }
        .form-sub {
          font-size: 14px;
          color: #999;
          margin-bottom: 36px;
        }
        .form-sub a {
          color: #c8a96e;
          font-weight: 600;
          text-decoration: none;
        }

        .field {
          margin-bottom: 20px;
        }
        .field label {
          display: block;
          font-size: 12px;
          font-weight: 600;
          color: #555;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          margin-bottom: 8px;
        }
        .field input {
          width: 100%;
          padding: 13px 16px;
          border: 1.5px solid #e8e8e8;
          border-radius: 10px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          color: #1a1a1a;
          background: #fff;
          transition: border-color 0.2s;
          outline: none;
        }
        .field input:focus {
          border-color: #1a1a1a;
        }
        .field input::placeholder { color: #ccc; }

        .error-box {
          background: #fff4f4;
          border: 1px solid #ffd5d5;
          color: #c0392b;
          font-size: 13px;
          padding: 12px 16px;
          border-radius: 10px;
          margin-bottom: 20px;
        }

        .btn-submit {
          width: 100%;
          padding: 14px;
          background: #1a1a1a;
          color: #fff;
          font-size: 14px;
          font-weight: 700;
          font-family: 'DM Sans', sans-serif;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          letter-spacing: 0.04em;
          transition: background 0.2s, transform 0.1s;
          margin-top: 4px;
        }
        .btn-submit:hover:not(:disabled) { background: #333; }
        .btn-submit:active:not(:disabled) { transform: scale(0.99); }
        .btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }

        .divider {
          display: flex; align-items: center; gap: 12px;
          margin: 24px 0;
          color: #ccc; font-size: 12px;
        }
        .divider::before, .divider::after {
          content: ''; flex: 1; height: 1px; background: #ebebeb;
        }

        .register-link {
          text-align: center;
          font-size: 13px;
          color: #999;
        }
        .register-link a {
          color: #1a1a1a;
          font-weight: 700;
          text-decoration: none;
        }

        @media (max-width: 768px) {
          .login-root { grid-template-columns: 1fr; }
          .left-panel { display: none; }
        }
      `}</style>

      <div className="login-root">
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

          <div className="left-copy">
            <h1 className="left-tagline">
              Catat setiap <span>rupiah,</span> tumbuhkan bisnismu.
            </h1>
            <p className="left-desc">
              Platform pencatatan penjualan & laporan keuangan yang simpel untuk UMKM Indonesia. Pantau untung rugi, konsultasi bisnis, semua dalam satu tempat.
            </p>
          </div>

          <div className="stats-row">
            {[["500+", "Pengguna aktif"], ["Rp 2M+", "Transaksi tercatat"], ["98%", "Kepuasan pengguna"]].map(([num, label]) => (
              <div className="stat" key={label}>
                <div className="stat-num">{num}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right Panel ── */}
        <div className="right-panel">
          <div className="form-box">
            <h2 className="form-title">Selamat datang</h2>
            <p className="form-sub">
              Belum punya akun?{" "}
              <Link href="/register">Daftar gratis</Link>
            </p>

            {error && <div className="error-box">{error}</div>}
            {justRegistered && (
  <div className="success-box">
    Akun berhasil dibuat! Silakan masuk dengan email dan password kamu.
  </div>
)}

            <form onSubmit={handleSubmit}>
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

              <div className="field">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  required
                  autoComplete="current-password"
                />
              </div>

              <button className="btn-submit" type="submit" disabled={loading}>
                {loading ? "Masuk..." : "Masuk"}
              </button>
            </form>

            <div className="divider">atau</div>

            <div className="register-link">
              Belum punya akun?{" "}
              <Link href="/register">Daftar sekarang</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}