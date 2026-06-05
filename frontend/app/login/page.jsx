  "use client";

  import { useState } from "react";
  import { useRouter } from "next/navigation";
  import Link from "next/link";

  const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  export default function LoginPage() {
    const router = useRouter();
    const [form, setForm] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) =>
      setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
      e.preventDefault();
      setError("");
      setLoading(true);

      try {
        const res = await fetch(`${API}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.message || "Email atau password salah.");
          setLoading(false);
          return;
        }

        // Simpan token & user
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        // ── REDIRECT BERDASARKAN ROLE ──────────────────────────────────────────
        const role = data.user?.role;

if (role === "super_admin") {
  router.push("/superAdmin");
} else if (role === "admin") {
  router.push("/admin");
} else {
  router.push("/dashboard");
}
      } catch {
        setError("Gagal terhubung ke server. Coba lagi.");
        setLoading(false);
      }
    };

    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;600;700&display=swap');
          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: 'DM Sans', sans-serif; }

          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(16px); }
            to   { opacity: 1; transform: translateY(0); }
          }
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            20%, 60% { transform: translateX(-6px); }
            40%, 80% { transform: translateX(6px); }
          }

          .login-root {
            min-height: 100vh;
            background: #f7f7f5;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px;
            font-family: 'DM Sans', sans-serif;
          }

          .login-card {
            background: #fff;
            border: 1px solid #ebebeb;
            border-radius: 20px;
            padding: 40px 36px;
            width: 100%;
            max-width: 400px;
            animation: fadeUp 0.45s ease both;
          }

          .logo-mark {
            width: 42px;
            height: 42px;
            background: #1a1a1a;
            border-radius: 11px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 20px;
          }

          .logo-mark span {
            font-family: 'Playfair Display', serif;
            font-size: 14px;
            font-weight: 700;
            color: #f5c842;
            letter-spacing: -0.5px;
          }

          h1 {
            font-size: 22px;
            font-weight: 700;
            color: #1a1a1a;
            letter-spacing: -0.4px;
            margin-bottom: 4px;
          }

          .subtitle {
            font-size: 13px;
            color: #bbb;
            margin-bottom: 28px;
          }

          .field {
            margin-bottom: 14px;
          }

          label {
            display: block;
            font-size: 12px;
            font-weight: 600;
            color: #555;
            margin-bottom: 6px;
            letter-spacing: 0.02em;
          }

          .input-wrap {
            position: relative;
          }

          input {
            width: 100%;
            padding: 11px 14px;
            background: #fafaf9;
            border: 1.5px solid #ebebeb;
            border-radius: 10px;
            font-size: 14px;
            font-family: 'DM Sans', sans-serif;
            color: #1a1a1a;
            outline: none;
            transition: border-color 0.15s, box-shadow 0.15s;
          }

          input:focus {
            border-color: #1a1a1a;
            box-shadow: 0 0 0 3px rgba(26,26,26,0.06);
            background: #fff;
          }

          input::placeholder { color: #ccc; }

          .toggle-pw {
            position: absolute;
            right: 12px;
            top: 50%;
            transform: translateY(-50%);
            background: none;
            border: none;
            cursor: pointer;
            font-size: 16px;
            color: #bbb;
            padding: 2px;
            line-height: 1;
          }

          .alert-error {
            background: #fff4f4;
            border: 1px solid #fdd;
            color: #dc2626;
            padding: 11px 14px;
            border-radius: 9px;
            font-size: 13px;
            margin-bottom: 16px;
            animation: shake 0.4s ease;
          }

          .btn-submit {
            width: 100%;
            padding: 12px;
            background: #1a1a1a;
            color: #fff;
            border: none;
            border-radius: 10px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            font-family: 'DM Sans', sans-serif;
            transition: opacity 0.15s, transform 0.1s;
            margin-top: 6px;
          }

          .btn-submit:hover:not(:disabled) { opacity: 0.88; }
          .btn-submit:active:not(:disabled) { transform: scale(0.98); }
          .btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }

          .footer-link {
            text-align: center;
            margin-top: 20px;
            font-size: 13px;
            color: #bbb;
          }

          .footer-link a {
            color: #1a1a1a;
            font-weight: 600;
            text-decoration: none;
          }

          .footer-link a:hover { text-decoration: underline; }

          .divider {
            border: none;
            border-top: 1px solid #f0f0f0;
            margin: 24px 0;
          }
        `}</style>

        <div className="login-root">
          <div className="login-card">
            <div className="logo-mark">
              <span>TB</span>
            </div>

            <h1>Selamat Datang</h1>
            <p className="subtitle">Masuk ke akun TB_AAS kamu</p>

            {error && <div className="alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="nama@email.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                />
              </div>

              <div className="field">
                <label htmlFor="password">Password</label>
                <div className="input-wrap">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={handleChange}
                    required
                    autoComplete="current-password"
                    style={{ paddingRight: 42 }}
                  />
                  <button
                    type="button"
                    className="toggle-pw"
                    onClick={() => setShowPassword((v) => !v)}
                    tabIndex={-1}
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  >
                    {showPassword ? "🙈" : "👁"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn-submit"
                disabled={loading}
              >
                {loading ? "Masuk..." : "Masuk"}
              </button>
            </form>

            <hr className="divider" />

            <p className="footer-link">
              Belum punya akun?{" "}
              <Link href="/register">Daftar sekarang</Link>
            </p>
          </div>
        </div>
      </>
    );
  }