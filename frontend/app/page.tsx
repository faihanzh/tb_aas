import Link from "next/link";

export default function Home() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700&family=DM+Sans:wght@300;400;500;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --black: #111010;
          --gold: #c8a96e;
          --gold-light: #e8d4a8;
          --cream: #faf8f3;
          --warm-gray: #f2ede4;
          --text-muted: #9a9080;
          --border: #e8e0d0;
        }

        html { scroll-behavior: smooth; }
        body { font-family: 'DM Sans', sans-serif; background: var(--cream); color: var(--black); overflow-x: hidden; }

        body::before {
          content: '';
          position: fixed; inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
          pointer-events: none; z-index: 0; opacity: 0.6;
        }

        nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          display: flex; justify-content: space-between; align-items: center;
          padding: 20px 60px;
          background: rgba(250,248,243,0.88); backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border);
        }
        .nav-brand { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .nav-logo { width: 32px; height: 32px; border-radius: 8px; background: var(--black); display: flex; align-items: center; justify-content: center; }
        .nav-name { font-family: 'Playfair Display', serif; font-size: 18px; font-weight: 700; color: var(--black); }
        .nav-links { display: flex; align-items: center; gap: 32px; }
        .nav-link { font-size: 13px; font-weight: 500; color: var(--text-muted); text-decoration: none; transition: color 0.2s; }
        .nav-link:hover { color: var(--black); }
        .nav-cta { background: var(--black); color: #fff; padding: 10px 22px; border-radius: 8px; font-size: 13px; font-weight: 600; text-decoration: none; transition: background 0.2s; }
        .nav-cta:hover { background: #333; }

        .hero { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 120px 24px 80px; }
        .hero-eyebrow { display: inline-flex; align-items: center; gap: 8px; background: var(--warm-gray); border: 1px solid var(--border); padding: 6px 16px; border-radius: 20px; font-size: 12px; font-weight: 600; color: var(--text-muted); letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 32px; animation: fadeDown 0.6s ease both; }
        .hero-eyebrow::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: var(--gold); }
        .hero-title { font-family: 'Playfair Display', serif; font-size: clamp(48px, 8vw, 88px); font-weight: 900; line-height: 1.05; letter-spacing: -0.02em; max-width: 900px; animation: fadeUp 0.7s ease 0.1s both; }
        .hero-title em { font-style: italic; color: var(--gold); }
        .hero-sub { margin-top: 28px; font-size: 18px; font-weight: 300; color: var(--text-muted); line-height: 1.7; max-width: 520px; animation: fadeUp 0.7s ease 0.2s both; }
        .hero-actions { display: flex; gap: 14px; margin-top: 44px; flex-wrap: wrap; justify-content: center; animation: fadeUp 0.7s ease 0.3s both; }
        .btn-hero-primary { background: var(--black); color: #fff; padding: 16px 36px; border-radius: 10px; font-size: 15px; font-weight: 600; text-decoration: none; transition: transform 0.2s, box-shadow 0.2s; box-shadow: 0 4px 20px rgba(17,16,16,0.2); }
        .btn-hero-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(17,16,16,0.3); }
        .btn-hero-secondary { background: transparent; border: 1.5px solid var(--border); color: var(--black); padding: 16px 36px; border-radius: 10px; font-size: 15px; font-weight: 500; text-decoration: none; transition: border-color 0.2s, background 0.2s; }
        .btn-hero-secondary:hover { border-color: var(--black); background: var(--warm-gray); }

        .hero-stats { display: flex; gap: 40px; margin-top: 72px; animation: fadeUp 0.7s ease 0.45s both; }
        .stat { text-align: center; }
        .stat-num { font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 700; color: var(--black); }
        .stat-num span { color: var(--gold); }
        .stat-label { font-size: 12px; color: var(--text-muted); margin-top: 4px; font-weight: 500; letter-spacing: 0.05em; }
        .stat-divider { width: 1px; background: var(--border); align-self: stretch; }

        .marquee-wrap { overflow: hidden; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); background: var(--warm-gray); padding: 14px 0; }
        .marquee-track { display: flex; gap: 48px; animation: marquee 20s linear infinite; white-space: nowrap; }
        .marquee-item { font-size: 12px; font-weight: 600; color: var(--text-muted); letter-spacing: 0.1em; text-transform: uppercase; display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
        .marquee-dot { color: var(--gold); font-size: 18px; }
        @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }

        .section { padding: 100px 60px; max-width: 1200px; margin: 0 auto; }
        .section-label { font-size: 11px; font-weight: 700; color: var(--gold); letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 16px; }
        .section-title { font-family: 'Playfair Display', serif; font-size: clamp(32px, 4vw, 48px); font-weight: 700; line-height: 1.15; letter-spacing: -0.01em; max-width: 560px; }

        .features-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; margin-top: 60px; border: 1px solid var(--border); border-radius: 20px; overflow: hidden; background: var(--border); }
        .feature-card { background: var(--cream); padding: 44px 40px; transition: background 0.25s; }
        .feature-card:hover { background: var(--warm-gray); }
        .feature-icon { width: 48px; height: 48px; border-radius: 12px; background: var(--black); display: flex; align-items: center; justify-content: center; font-size: 22px; margin-bottom: 24px; }
        .feature-title { font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; margin-bottom: 12px; }
        .feature-desc { font-size: 14px; color: var(--text-muted); line-height: 1.7; font-weight: 300; }

        .how-section { background: var(--black); padding: 100px 60px; }
        .how-inner { max-width: 1100px; margin: 0 auto; }
        .how-section .section-label { color: var(--gold); }
        .how-section .section-title { color: #fff; }
        .steps-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; margin-top: 64px; position: relative; }
        .steps-row::before { content: ''; position: absolute; top: 28px; left: 10%; right: 10%; height: 1px; background: linear-gradient(90deg, transparent, var(--gold), transparent); }
        .step { padding: 0 20px; text-align: center; }
        .step-num { width: 56px; height: 56px; border-radius: 50%; background: var(--gold); display: flex; align-items: center; justify-content: center; font-family: 'Playfair Display', serif; font-size: 20px; font-weight: 700; color: var(--black); margin: 0 auto 24px; position: relative; z-index: 1; }
        .step-title { font-size: 15px; font-weight: 600; color: #fff; margin-bottom: 10px; }
        .step-desc { font-size: 13px; color: #888; line-height: 1.6; font-weight: 300; }

        .proof-section { padding: 100px 60px; max-width: 1200px; margin: 0 auto; }
        .proof-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 60px; }
        .proof-card { background: #fff; border: 1px solid var(--border); border-radius: 16px; padding: 32px 28px; transition: transform 0.2s, box-shadow 0.2s; }
        .proof-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.08); }
        .proof-stars { color: var(--gold); font-size: 14px; letter-spacing: 2px; margin-bottom: 16px; }
        .proof-text { font-size: 14px; color: #555; line-height: 1.7; font-style: italic; margin-bottom: 24px; }
        .proof-author { display: flex; align-items: center; gap: 10px; }
        .proof-avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--warm-gray); display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; color: var(--gold); font-family: 'Playfair Display', serif; }
        .proof-name { font-size: 13px; font-weight: 600; color: var(--black); }
        .proof-role { font-size: 11px; color: var(--text-muted); margin-top: 1px; }

        .cta-section { margin: 0 60px 100px; background: var(--black); border-radius: 24px; padding: 80px 60px; text-align: center; position: relative; overflow: hidden; }
        .cta-section::before { content: ''; position: absolute; top: -100px; left: 50%; transform: translateX(-50%); width: 500px; height: 300px; background: radial-gradient(ellipse, rgba(200,169,110,0.25) 0%, transparent 70%); }
        .cta-title { font-family: 'Playfair Display', serif; font-size: clamp(32px, 4vw, 52px); font-weight: 700; color: #fff; line-height: 1.15; letter-spacing: -0.01em; margin-bottom: 20px; position: relative; }
        .cta-title em { color: var(--gold); font-style: italic; }
        .cta-sub { font-size: 16px; color: #888; font-weight: 300; margin-bottom: 40px; line-height: 1.6; position: relative; }
        .cta-actions { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; position: relative; }
        .btn-cta-gold { background: var(--gold); color: var(--black); padding: 16px 36px; border-radius: 10px; font-size: 15px; font-weight: 700; text-decoration: none; transition: transform 0.2s, box-shadow 0.2s; }
        .btn-cta-gold:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(200,169,110,0.4); }
        .btn-cta-outline { background: transparent; color: #fff; border: 1.5px solid rgba(255,255,255,0.2); padding: 16px 36px; border-radius: 10px; font-size: 15px; font-weight: 500; text-decoration: none; transition: border-color 0.2s; }
        .btn-cta-outline:hover { border-color: rgba(255,255,255,0.5); }

        footer { border-top: 1px solid var(--border); padding: 40px 60px; display: flex; justify-content: space-between; align-items: center; }
        .footer-brand { font-family: 'Playfair Display', serif; font-size: 16px; font-weight: 700; color: var(--black); }
        .footer-copy { font-size: 12px; color: var(--text-muted); }
        .footer-links { display: flex; gap: 24px; }
        .footer-link { font-size: 12px; color: var(--text-muted); text-decoration: none; transition: color 0.2s; }
        .footer-link:hover { color: var(--black); }

        @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeDown { from { opacity:0; transform:translateY(-10px); } to { opacity:1; transform:translateY(0); } }

        @media (max-width: 900px) {
          nav { padding: 16px 24px; }
          .nav-links { display: none; }
          .section, .proof-section { padding: 60px 24px; }
          .features-grid { grid-template-columns: 1fr; }
          .steps-row { grid-template-columns: 1fr 1fr; gap: 32px; }
          .steps-row::before { display: none; }
          .proof-grid { grid-template-columns: 1fr; }
          .how-section { padding: 60px 24px; }
          .cta-section { margin: 0 24px 60px; padding: 52px 28px; }
          footer { flex-direction: column; gap: 16px; text-align: center; padding: 32px 24px; }
          .hero-stats { gap: 20px; }
          .stat-divider { display: none; }
        }
      `}</style>

      <nav>
        <a href="/" className="nav-brand">
          <div className="nav-logo">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M3 3h18v4H3zM3 10h11v4H3zM3 17h7v4H3z" fill="#c8a96e" />
            </svg>
          </div>
          <span className="nav-name">BizTrack</span>
        </a>
        <div className="nav-links">
          <a href="#fitur" className="nav-link">Fitur</a>
          <a href="#cara-kerja" className="nav-link">Cara Kerja</a>
          <a href="#testimoni" className="nav-link">Testimoni</a>
          <Link href="/login" className="nav-link">Masuk</Link>
          <Link href="/register" className="nav-cta">Mulai Gratis</Link>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-eyebrow">Platform UMKM Indonesia</div>
        <h1 className="hero-title">
          Catat, pantau, dan<br />kembangkan <em>bisnismu</em>
        </h1>
        <p className="hero-sub">
          Dari warung kecil hingga usaha berkembang — BizTrack membantu kamu mencatat penjualan, memantau keuntungan, dan berkonsultasi langsung dengan AI bisnis.
        </p>
        <div className="hero-actions">
          <Link href="/register" className="btn-hero-primary">Daftar Gratis Sekarang →</Link>
          <Link href="/login" className="btn-hero-secondary">Sudah punya akun</Link>
        </div>
        <div className="hero-stats">
          <div className="stat"><div className="stat-num">500<span>+</span></div><div className="stat-label">Pengguna Aktif</div></div>
          <div className="stat-divider" />
          <div className="stat"><div className="stat-num">Rp 2<span>M+</span></div><div className="stat-label">Transaksi Tercatat</div></div>
          <div className="stat-divider" />
          <div className="stat"><div className="stat-num">98<span>%</span></div><div className="stat-label">Kepuasan Pengguna</div></div>
          <div className="stat-divider" />
          <div className="stat"><div className="stat-num">24<span>/7</span></div><div className="stat-label">AI Siap Membantu</div></div>
        </div>
      </section>

      <div className="marquee-wrap">
        <div className="marquee-track">
          {["Laporan Penjualan","Kalkulasi Profit","Konsultasi AI","Manajemen Stok","Dashboard Real-time","Gratis untuk UMKM","Laporan Penjualan","Kalkulasi Profit","Konsultasi AI","Manajemen Stok","Dashboard Real-time","Gratis untuk UMKM"].map((item, i) => (
            <div className="marquee-item" key={i}><span className="marquee-dot">✦</span>{item}</div>
          ))}
        </div>
      </div>

      <section className="section" id="fitur">
        <div className="section-label">Fitur Unggulan</div>
        <h2 className="section-title">Semua yang kamu butuhkan untuk kelola bisnis</h2>
        <div className="features-grid">
          {[
            { icon:"📊", title:"Dashboard Real-time", desc:"Pantau total pemasukan, pengeluaran, dan profit bersih dalam satu tampilan yang bersih dan mudah dipahami." },
            { icon:"📦", title:"Manajemen Produk", desc:"Tambah produk dengan foto, atur harga modal & jual, pantau stok, dan lihat margin keuntungan per produk secara otomatis." },
            { icon:"🧾", title:"Catatan Penjualan", desc:"Catat transaksi dalam hitungan detik. Stok berkurang otomatis, profit dihitung langsung — tanpa perlu kalkulator." },
            { icon:"🤖", title:"Konsultasi AI Bisnis", desc:"Tanya strategi penjualan, cara hitung harga jual, atau tips marketing UMKM kapan saja. AI kami siap 24/7 memberikan saran terbaik." },
            { icon:"🧮", title:"Kalkulator Bisnis", desc:"Hitung harga jual ideal, BEP (titik impas), dan estimasi keuntungan bulanan dengan 3 skenario: pesimis, normal, dan optimis." },
            { icon:"📈", title:"Laporan & Tren", desc:"Lihat tren transaksi 6 bulan terakhir, produk terlaris, dan ringkasan keuangan per periode — harian, mingguan, atau bulanan." },
          ].map((f) => (
            <div className="feature-card" key={f.title}>
              <div className="feature-icon">{f.icon}</div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="how-section" id="cara-kerja">
        <div className="how-inner">
          <div className="section-label">Cara Kerja</div>
          <h2 className="section-title">Mulai dalam 4 langkah mudah</h2>
          <div className="steps-row">
            {[
              { n:"1", title:"Buat Akun Gratis", desc:"Daftar dengan email, selesai dalam 30 detik. Tidak perlu kartu kredit." },
              { n:"2", title:"Tambah Produk", desc:"Input produk jualanmu: nama, modal, harga jual, dan stok awal." },
              { n:"3", title:"Catat Penjualan", desc:"Setiap transaksi otomatis menghitung profit dan mengurangi stok." },
              { n:"4", title:"Pantau & Konsultasi", desc:"Lihat laporan di dashboard dan tanya AI untuk saran pengembangan bisnis." },
            ].map((s) => (
              <div className="step" key={s.n}>
                <div className="step-num">{s.n}</div>
                <p className="step-title">{s.title}</p>
                <p className="step-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="proof-section" id="testimoni">
        <div className="section-label">Testimoni</div>
        <h2 className="section-title">Dipercaya pelaku UMKM Indonesia</h2>
        <div className="proof-grid">
          {[
            { stars:"★★★★★", text:"Sebelumnya saya hitung untung rugi pakai buku tulis, sekarang semua otomatis. BizTrack benar-benar mengubah cara saya kelola warung.", name:"Siti Rahayu", role:"Pemilik Warung Makan, Yogyakarta", avatar:"S" },
            { stars:"★★★★★", text:"Fitur konsultasi AI-nya luar biasa! Saya tanya soal strategi marketing untuk jualan online, jawabannya langsung praktis dan bisa diterapkan.", name:"Budi Santoso", role:"Reseller Fashion, Surabaya", avatar:"B" },
            { stars:"★★★★☆", text:"Dashboard-nya simpel dan nggak bikin pusing. Dalam seminggu sudah tahu produk mana yang paling menguntungkan. Recommended banget!", name:"Dewi Anggraini", role:"Pengusaha Kuliner, Jakarta", avatar:"D" },
          ].map((t) => (
            <div className="proof-card" key={t.name}>
              <div className="proof-stars">{t.stars}</div>
              <p className="proof-text">"{t.text}"</p>
              <div className="proof-author">
                <div className="proof-avatar">{t.avatar}</div>
                <div>
                  <p className="proof-name">{t.name}</p>
                  <p className="proof-role">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="cta-section">
        <h2 className="cta-title">Siap kelola bisnis<br />dengan lebih <em>cerdas?</em></h2>
        <p className="cta-sub">Bergabung dengan ratusan pelaku UMKM yang sudah merasakan manfaatnya.<br />Gratis selamanya untuk fitur dasar.</p>
        <div className="cta-actions">
          <Link href="/register" className="btn-cta-gold">Mulai Gratis Sekarang</Link>
          <Link href="/login" className="btn-cta-outline">Masuk ke Akun</Link>
        </div>
      </div>

      <footer>
        <span className="footer-brand">BizTrack</span>
        <p className="footer-copy">© 2025 BizTrack · Dibuat untuk UMKM Indonesia 🇮🇩</p>
        <div className="footer-links">
          <a href="#" className="footer-link">Syarat & Ketentuan</a>
          <a href="#" className="footer-link">Privasi</a>
          <a href="#" className="footer-link">Kontak</a>
        </div>
      </footer>
    </>
  );
}