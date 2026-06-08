"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem("token");
  }
  return null;
};

const getUser = () => {
  if (typeof window !== 'undefined') {
    const userStr = localStorage.getItem("user");
    if (userStr && userStr !== "undefined") {
      try {
        return JSON.parse(userStr);
      } catch (e) {
        return null;
      }
    }
  }
  return null;
};

const fmt = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

const fmtDate = (d) =>
  new Date(d).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function ClientOnly({ children }) {
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);
  if (!hasMounted) return null;
  return <>{children}</>;
}

export default function SuperAdminProducts() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
      setCurrentDate(new Date().toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const token = getToken();
    const user = getUser();
    if (!token) {
      router.push("/login");
      return;
    }
    if (!user || user.role !== "super_admin") {
      router.push("/dashboard");
      return;
    }
  }, [router]);

  const fetchProducts = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      const res = await fetch(`${API}/admin/products?${params}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = await res.json();
      if (data.success) {
        setProducts(data.data || []);
      } else {
        setError(data.message || "Gagal memuat produk");
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
      setError("Gagal terhubung ke server. Pastikan backend berjalan.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const totalProducts = products.length;
  const activeProducts = products.filter(p => p.stock > 0).length;
  const outOfStock = products.filter(p => p.stock === 0).length;

  return (
    <div style={{ minHeight: "100vh", background: "#080808", color: "#e0e0e0", display: "flex" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;700&family=Sora:wght@400;500;600;700;800&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Sora', sans-serif; background: #080808; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Sidebar */}
      <div style={{
        width: sidebarOpen ? 260 : 70,
        background: "#0a0a0a",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        transition: "width 0.3s",
        overflow: "hidden",
        position: "fixed",
        height: "100vh",
        zIndex: 10
      }}>
        <div style={{ padding: "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 36,
              height: 36,
              background: "linear-gradient(135deg, #34d399, #10b981)",
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 11,
              fontWeight: 700,
              color: "#080808"
            }}>
              SA
            </div>
            {sidebarOpen && (
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: "#e0e0e0" }}>Super Admin</p>
                <p style={{ fontSize: 10, color: "#34d399" }}>Full Access</p>
              </div>
            )}
          </div>
        </div>

        <div style={{ padding: "20px" }}>
          {[
            { icon: "📊", label: "Dashboard", href: "/superAdmin" },
            { icon: "👥", label: "Kelola User", href: "/superAdmin" },
            { icon: "👑", label: "Kelola Admin", href: "/superAdmin" },
            { icon: "📦", label: "Produk", href: "/superAdmin/products", active: true },
            { icon: "💰", label: "Transaksi", href: "/superAdmin/transactions" },
            { icon: "📋", label: "Audit Log", href: "/superAdmin/logs" },
            { icon: "🖥️", label: "Server & DB", href: "/superAdmin/server" },
            { icon: "🔐", label: "Permissions", href: "/superAdmin/permissions" },
            { icon: "📢", label: "Broadcast", href: "/superAdmin/broadcast" },
            { icon: "💾", label: "Backup & Restore", href: "/superAdmin/backup" },
          ].map(item => (
            <Link
              key={item.label}
              href={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 16px",
                marginBottom: 4,
                background: item.active ? "rgba(52,211,153,0.1)" : "transparent",
                borderRadius: 8,
                textDecoration: "none",
                color: item.active ? "#34d399" : "#888",
                fontSize: 13,
                fontWeight: 500,
                transition: "all 0.2s"
              }}
            >
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </Link>
          ))}
        </div>

        <div style={{ position: "absolute", bottom: 20, left: 0, right: 0, padding: "0 20px" }}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              width: "100%",
              padding: "10px",
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 8,
              color: "#666",
              cursor: "pointer",
              fontSize: 12
            }}
          >
            {sidebarOpen ? "◀ Collapse" : "▶"}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ marginLeft: sidebarOpen ? 260 : 70, flex: 1, transition: "margin-left 0.3s" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 28px 80px" }}>

          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 0 18px", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: 30 }}>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 700, color: "#f0f0f0" }}>All Products</h1>
              <p style={{ fontSize: 12, color: "#666", marginTop: 4 }}>Manage all products across the platform</p>
            </div>
            <ClientOnly>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: "#555", textAlign: "right" }}>
                <span style={{ fontSize: 16, color: "#888", fontWeight: 700, display: "block" }}>
                  {currentTime}
                </span>
                <span>{currentDate}</span>
              </div>
            </ClientOnly>
          </div>

          {/* Navigation Tabs */}
          <div style={{ display: "flex", gap: 4, marginBottom: 24, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <Link href="/superAdmin" style={{ padding: "12px 24px", color: "#666", textDecoration: "none", fontSize: 13, fontWeight: 600 }}>
              👥 Users
            </Link>
            <div style={{ padding: "12px 24px", color: "#34d399", borderBottom: "2px solid #34d399", fontSize: 13, fontWeight: 600 }}>
              📦 Products
            </div>
            <Link href="/superAdmin/transactions" style={{ padding: "12px 24px", color: "#666", textDecoration: "none", fontSize: 13, fontWeight: 600 }}>
              💰 Transactions
            </Link>
          </div>

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
            <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20 }}>
              <p style={{ fontSize: 11, color: "#666", marginBottom: 8 }}>Total Products</p>
              <p style={{ fontSize: 28, fontWeight: 700, color: "#fbbf24" }}>{totalProducts}</p>
            </div>
            <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20 }}>
              <p style={{ fontSize: 11, color: "#666", marginBottom: 8 }}>Active Products</p>
              <p style={{ fontSize: 28, fontWeight: 700, color: "#34d399" }}>{activeProducts}</p>
            </div>
            <div style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 20 }}>
              <p style={{ fontSize: 11, color: "#666", marginBottom: 8 }}>Out of Stock</p>
              <p style={{ fontSize: 28, fontWeight: 700, color: "#ef4444" }}>{outOfStock}</p>
            </div>
          </div>

          {/* Search */}
          <div style={{ marginBottom: 24 }}>
            <input
              type="text"
              placeholder="🔍 Search products by name or owner..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                padding: "14px 20px",
                background: "#111",
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: 12,
                fontSize: 14,
                color: "#e0e0e0",
                outline: "none"
              }}
            />
          </div>

          {/* Error */}
          {error && (
            <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", padding: "12px 20px", borderRadius: 8, marginBottom: 20 }}>
              {error}
            </div>
          )}

          {/* Products Grid */}
          {loading ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 16 }}>
                  <div style={{ height: 180, background: "rgba(255,255,255,0.03)", borderRadius: 8, marginBottom: 12 }} />
                  <div style={{ height: 16, background: "rgba(255,255,255,0.03)", borderRadius: 4, marginBottom: 8, width: "70%" }} />
                  <div style={{ height: 12, background: "rgba(255,255,255,0.03)", borderRadius: 4, width: "40%" }} />
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
              {products.map(product => (
                <div key={product.id} style={{ background: "#111", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, overflow: "hidden" }}>
                  <div style={{ padding: 16 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                      <h3 style={{ fontSize: 16, fontWeight: 600, color: "#f0f0f0", margin: 0 }}>{product.name}</h3>
                      <span style={{
                        background: product.stock > 0 ? "rgba(52,211,153,0.1)" : "rgba(239,68,68,0.1)",
                        color: product.stock > 0 ? "#34d399" : "#ef4444",
                        padding: "4px 8px",
                        borderRadius: 4,
                        fontSize: 10,
                        fontWeight: 600
                      }}>
                        {product.stock > 0 ? `Stok: ${product.stock}` : "Habis"}
                      </span>
                    </div>

                    <div style={{ display: "flex", gap: 12, margin: "8px 0" }}>
                      <div>
                        <p style={{ fontSize: 10, color: "#666", marginBottom: 2 }}>Harga Jual</p>
                        <p style={{ fontSize: 16, fontWeight: 700, color: "#fbbf24" }}>{fmt(product.selling_price)}</p>
                      </div>
                      <div>
                        <p style={{ fontSize: 10, color: "#666", marginBottom: 2 }}>Harga Modal</p>
                        <p style={{ fontSize: 16, fontWeight: 700, color: "#888" }}>{fmt(product.capital_price)}</p>
                      </div>
                    </div>

                    <div style={{ margin: "12px 0", padding: "8px 0", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                      <p style={{ fontSize: 11, color: "#666", marginBottom: 4 }}>
                        👤 Owner: <span style={{ color: "#888" }}>{product.owner_username || "Unknown"}</span>
                      </p>
                      <p style={{ fontSize: 11, color: "#666" }}>
                        📧 Email: <span style={{ color: "#888" }}>{product.owner_email || "-"}</span>
                      </p>
                      <p style={{ fontSize: 11, color: "#666", marginTop: 4 }}>
                        📅 Created: {fmtDate(product.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && products.length === 0 && !error && (
            <div style={{ textAlign: "center", padding: 60, color: "#666" }}>
              No products found
            </div>
          )}
        </div>
      </div>
    </div>
  );
}