"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

// ─────────────────────────────────────────────────────────────────
// ICONS
// ─────────────────────────────────────────────────────────────────
const Icon = {
  Dashboard: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5"/>
      <rect x="14" y="3" width="7" height="7" rx="1.5"/>
      <rect x="3" y="14" width="7" height="7" rx="1.5"/>
      <rect x="14" y="14" width="7" height="7" rx="1.5"/>
    </svg>
  ),
  Sales: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
      <polyline points="16 7 22 7 22 13"/>
    </svg>
  ),
  Products: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
      <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
      <line x1="12" y1="22.08" x2="12" y2="12"/>
    </svg>
  ),
  Calculator: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2"/>
      <line x1="8" y1="6" x2="16" y2="6"/>
      <line x1="8" y1="10" x2="10" y2="10"/>
      <line x1="14" y1="10" x2="16" y2="10"/>
      <line x1="8" y1="14" x2="10" y2="14"/>
      <line x1="14" y1="14" x2="16" y2="14"/>
      <line x1="8" y1="18" x2="10" y2="18"/>
      <line x1="14" y1="18" x2="16" y2="18"/>
    </svg>
  ),
  Consultation: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  Ideas: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="2" x2="12" y2="6"/>
      <line x1="12" y1="18" x2="12" y2="22"/>
      <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/>
      <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
      <line x1="2" y1="12" x2="6" y2="12"/>
      <line x1="18" y1="12" x2="22" y2="12"/>
      <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/>
      <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
    </svg>
  ),
  Chart: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"/>
      <line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/>
      <line x1="2" y1="20" x2="22" y2="20"/>
    </svg>
  ),
  Users: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  Receipt: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
      <polyline points="10 9 9 9 8 9"/>
    </svg>
  ),
  Shield: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
  Activity: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
  ),
  Server: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="8" rx="2"/>
      <rect x="2" y="14" width="20" height="8" rx="2"/>
      <line x1="6" y1="6" x2="6.01" y2="6"/>
      <line x1="6" y1="18" x2="6.01" y2="18"/>
    </svg>
  ),
  Key: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
    </svg>
  ),
  Announce: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
    </svg>
  ),
  Backup: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="17 8 12 3 7 8"/>
      <line x1="12" y1="3" x2="12" y2="15"/>
    </svg>
  ),
  Settings: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  ),
  Logout: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
      <polyline points="16 17 21 12 16 7"/>
      <line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
  Menu: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="6" x2="21" y2="6"/>
      <line x1="3" y1="12" x2="21" y2="12"/>
      <line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  ),
  Chevron: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6"/>
    </svg>
  ),
};

// ─────────────────────────────────────────────────────────────────
// NAV CONFIG — 3 ROLE
// ─────────────────────────────────────────────────────────────────

/** USER: akses standar toko */
const USER_NAV = [
  {
    group: "Utama",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: "Dashboard" },
      {
        label: "Penjualan",
        href: "/sales",
        icon: "Sales",
        children: [
          { label: "Semua Penjualan", href: "/sales" },
          { label: "Catat Penjualan", href: "/sales/new" },
        ],
      },
      {
        label: "Produk",
        href: "/products",
        icon: "Products",
        children: [
          { label: "Daftar Produk", href: "/products" },
          { label: "Tambah Produk", href: "/products/new" },
        ],
      },
      { label: "Ide Bisnis", href: "/ideas", icon: "Ideas" },
    ],
  },
  {
    group: "Alat",
    items: [
      { label: "Kalkulator",  href: "/calculator",   icon: "Calculator"   },
      { label: "Konsultasi",  href: "/consultation", icon: "Consultation" },
    ],
  },
];

/** ADMIN: lihat statistik & kelola konten */
const ADMIN_NAV = [
  {
    group: "Overview",
    items: [
      { label: "Dashboard",    href: "/admin",                icon: "Dashboard" },
    ],
  },
  {
    group: "Manajemen",
    items: [
      { label: "Statistik",    href: "/admin/stats",          icon: "Chart"    },
      { label: "Kelola User",  href: "/admin/users",          icon: "Users"    },
      { label: "Transaksi",    href: "/admin/transactions",   icon: "Receipt"  },
    ],
  },
];

/** SUPER ADMIN: full access — tambahan sistem & konfigurasi */
const SUPER_ADMIN_NAV = [
  {
    group: "Overview",
    items: [
      { label: "Dashboard",        href: "/superAdmin",                    icon: "Dashboard" },
    ],
  },
  {
    group: "Manajemen",
    items: [
      { label: "Statistik",        href: "/admin/stats",              icon: "Chart"     },
      { label: "Kelola User",      href: "/admin/users",              icon: "Users"     },
      { label: "Kelola Admin",     href: "/admin/admins",             icon: "Shield"    },
      { label: "Transaksi",        href: "/admin/transactions",       icon: "Receipt"   },
      { label: "Audit Log",        href: "/admin/audit",              icon: "Activity"  },
    ],
  },
  {
    group: "Sistem",
    items: [
      { label: "Server & DB",      href: "/admin/system",             icon: "Server"    },
      { label: "Permissions",      href: "/admin/permissions",        icon: "Key"       },
      { label: "Broadcast",        href: "/admin/broadcast",          icon: "Announce"  },
      { label: "Backup & Restore", href: "/admin/backup",             icon: "Backup"    },
    ],
  },
  {
    group: "Konfigurasi",
    items: [
      { label: "Settings",         href: "/admin/settings",           icon: "Settings"  },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────
// HELPER — pilih nav berdasarkan role
// ─────────────────────────────────────────────────────────────────
function getNav(role) {
  const r = role?.toLowerCase();

  if (
    r === "super_admin" ||
    r === "superadmin"
  ) {
    return SUPER_ADMIN_NAV;
  }

  if (r === "admin") {
    return ADMIN_NAV;
  }

  return USER_NAV;
}

// ─────────────────────────────────────────────────────────────────
// THEME CONFIG per role
// ─────────────────────────────────────────────────────────────────
const THEME = {
  user: {
    accent:     "#f5c842",
    activeBg:   "rgba(245,200,66,0.12)",
    avatarBg:   "rgba(245,200,66,0.18)",
    logoBg:     "#f5c842",
    logoColor:  "#111",
    roleColor:  "rgba(255,255,255,0.35)",
    tagline:    "Manajemen Toko",
    logoText:   "BT",
    brandName:  "BizzTrack",
    rolePill:   null, // tidak perlu pill khusus
  },
  admin: {
    accent:     "#fbbf24",
    activeBg:   "rgba(251,191,36,0.12)",
    avatarBg:   "rgba(251,191,36,0.18)",
    logoBg:     "#fbbf24",
    logoColor:  "#111",
    roleColor:  "#fbbf24",
    tagline:    "Panel Admin",
    logoText:   "BT",
    brandName:  "BizzTrack",
    rolePill:   { label: "ADMIN", color: "#fbbf24", bg: "rgba(251,191,36,0.1)", border: "rgba(251,191,36,0.2)" },
  },
  super_admin: {
    accent:     "#a78bfa",
    activeBg:   "rgba(167,139,250,0.13)",
    avatarBg:   "rgba(167,139,250,0.2)",
    logoBg:     "linear-gradient(135deg,#a78bfa,#7c3aed)",
    logoColor:  "#fff",
    roleColor:  "#a78bfa",
    tagline:    "Super Admin Panel",
    logoText:   "SA",
    brandName:  "BizzTrack",
    rolePill:   { label: "SUPER ADMIN", color: "#a78bfa", bg: "rgba(167,139,250,0.1)", border: "rgba(167,139,250,0.2)" },
  },
};

// ─────────────────────────────────────────────────────────────────
// SIDEBAR COMPONENT
// ─────────────────────────────────────────────────────────────────
export default function Sidebar({ children }) {
  const pathname   = usePathname();
  const router     = useRouter();

  const [user,        setUser]        = useState(null);
  const [collapsed,   setCollapsed]   = useState(false);
  const [mobileOpen,  setMobileOpen]  = useState(false);
  const [openGroups,  setOpenGroups]  = useState({});

  // ── load user dari localStorage ──────────────────────────────
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored && stored !== "undefined") {
      try { setUser(JSON.parse(stored)); } catch {}
    }
  }, []);

  const role  = user?.role || "user";
  const NAV   = getNav(role);
  const theme = THEME[role] || THEME.user;

  // ── auto-open submenu aktif ───────────────────────────────────
  useEffect(() => {
    NAV.forEach((group) => {
      group.items.forEach((item) => {
        if (item.children?.some((c) => pathname.startsWith(c.href))) {
          setOpenGroups((prev) => ({ ...prev, [item.href]: true }));
        }
      });
    });
    setMobileOpen(false);
  }, [pathname, role]);

  // ── helpers ───────────────────────────────────────────────────
  const handleLogout = () => {
    localStorage.clear();
    router.push("/login");
  };

  const toggleGroup = (href) =>
    setOpenGroups((prev) => ({ ...prev, [href]: !prev[href] }));

  const isActive = (href) => {
    const base = href.split("?")[0];
    if (base === "/dashboard" || base === "/admin") return pathname === base;
    return pathname === base || pathname.startsWith(base + "/");
  };

  // ── sidebar contents (shared desktop & mobile) ────────────────
  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="sb-logo">
        <div
          className="sb-logo-mark"
          style={{ background: theme.logoBg }}
        >
          <span style={{ color: theme.logoColor }}>{theme.logoText}</span>
        </div>
        {!collapsed && (
          <div className="sb-logo-text">
            <span className="sb-brand">{theme.brandName}</span>
            <span className="sb-tagline">{theme.tagline}</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="sb-nav">
        {NAV.map((group) => (
          <div key={group.group} className="sb-group">
            {!collapsed && (
              <p className="sb-group-label">{group.group}</p>
            )}
            {group.items.map((item) => {
              const active      = isActive(item.href);
              const hasChildren = item.children?.length > 0;
              const groupOpen   = openGroups[item.href];
              const IconComp    = Icon[item.icon];

              return (
                <div key={item.href}>
                  {hasChildren ? (
                    <button
                      className={`sb-item${active ? " sb-active" : ""}`}
                      style={active ? { background: theme.activeBg, color: theme.accent } : {}}
                      onClick={() => toggleGroup(item.href)}
                      title={collapsed ? item.label : undefined}
                    >
                      <span className="sb-item-icon">
                        {IconComp && <IconComp />}
                      </span>
                      {!collapsed && (
                        <>
                          <span className="sb-item-label">{item.label}</span>
                          <span className={`sb-chevron${groupOpen ? " open" : ""}`}>
                            <Icon.Chevron />
                          </span>
                        </>
                      )}
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      className={`sb-item${active ? " sb-active" : ""}`}
                      style={active ? { background: theme.activeBg, color: theme.accent } : {}}
                      title={collapsed ? item.label : undefined}
                    >
                      <span className="sb-item-icon">
                        {IconComp && <IconComp />}
                      </span>
                      {!collapsed && (
                        <span className="sb-item-label">{item.label}</span>
                      )}
                    </Link>
                  )}

                  {/* Submenu */}
                  {hasChildren && !collapsed && (
                    <div className={`sb-sub${groupOpen ? " open" : ""}`}>
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={`sb-sub-item${pathname === child.href ? " sb-sub-active" : ""}`}
                          style={pathname === child.href ? { color: theme.accent } : {}}
                        >
                          <span className="sb-sub-dot" />
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="sb-footer">
        {!collapsed && (
          <div className="sb-user">
            <div
              className="sb-avatar"
              style={{
                background: theme.avatarBg,
                color: theme.accent,
              }}
            >
              {(user?.username?.[0] || "U").toUpperCase()}
            </div>
            <div className="sb-user-info">
              <span className="sb-username">
                {user?.username || "Pengguna"}
              </span>
              <span className="sb-role" style={{ color: theme.roleColor }}>
                {role === "super_admin"
                  ? "Super Admin"
                  : role === "admin"
                  ? "Admin"
                  : "User"}
              </span>
            </div>
            {/* Role pill — hanya untuk admin & super_admin */}
            {theme.rolePill && (
              <span
                className="sb-role-pill"
                style={{
                  color:       theme.rolePill.color,
                  background:  theme.rolePill.bg,
                  borderColor: theme.rolePill.border,
                }}
              >
                {theme.rolePill.label}
              </span>
            )}
          </div>
        )}
        <button className="sb-logout" onClick={handleLogout} title="Keluar">
          <Icon.Logout />
          {!collapsed && <span>Keluar</span>}
        </button>
      </div>
    </>
  );

  // ─────────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --sb-width:           230px;
          --sb-width-collapsed: 64px;
          --sb-bg:              #111110;
          --sb-border:          rgba(255,255,255,0.06);
          --sb-text:            rgba(255,255,255,0.5);
          --sb-hover-bg:        rgba(255,255,255,0.04);
          --sb-radius:          10px;
          --transition:         0.22s cubic-bezier(0.4,0,0.2,1);
        }

        /* ── layout shell ── */
        .layout-shell {
          display: flex; min-height: 100vh;
          background: #f7f7f5;
          font-family: 'DM Sans', sans-serif;
        }

        /* ── sidebar ── */
        .sidebar {
          position: fixed; top: 0; left: 0; bottom: 0;
          width: var(--sb-width);
          background: var(--sb-bg);
          display: flex; flex-direction: column;
          z-index: 100;
          transition: width var(--transition);
          overflow: hidden;
          border-right: 1px solid var(--sb-border);
        }
        .sidebar.collapsed { width: var(--sb-width-collapsed); }

        /* main */
        .main-content {
          margin-left: var(--sb-width);
          flex: 1; min-width: 0;
          transition: margin-left var(--transition);
        }
        .main-content.collapsed { margin-left: var(--sb-width-collapsed); }

        /* collapse toggle */
        .sb-collapse-btn {
          position: absolute; top: 20px; right: -11px;
          width: 22px; height: 22px;
          border: none; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; z-index: 101;
          font-size: 12px; font-weight: 700; line-height: 1;
          box-shadow: 0 2px 8px rgba(0,0,0,0.35);
          transition: transform 0.18s;
        }
        .sb-collapse-btn:hover { transform: scale(1.12); }

        /* logo */
        .sb-logo {
          display: flex; align-items: center; gap: 11px;
          padding: 20px 16px 16px;
          border-bottom: 1px solid var(--sb-border);
          flex-shrink: 0;
        }
        .sb-logo-mark {
          width: 34px; height: 34px; border-radius: 9px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .sb-logo-mark span {
          font-family: 'Playfair Display', serif;
          font-size: 13px; font-weight: 700;
        }
        .sb-logo-text { overflow: hidden; white-space: nowrap; }
        .sb-brand {
          display: block;
          font-family: 'Playfair Display', serif;
          font-size: 15px; font-weight: 700; color: #fff;
          line-height: 1.1; letter-spacing: -0.3px;
        }
        .sb-tagline {
          display: block; font-size: 9.5px;
          color: rgba(255,255,255,0.3); font-weight: 500;
          letter-spacing: 0.04em; margin-top: 2px;
        }

        /* nav */
        .sb-nav {
          flex: 1; overflow-y: auto; overflow-x: hidden;
          padding: 10px 8px; scrollbar-width: none;
        }
        .sb-nav::-webkit-scrollbar { display: none; }
        .sb-group { margin-bottom: 4px; }
        .sb-group-label {
          font-size: 9px; font-weight: 700;
          letter-spacing: 0.11em; text-transform: uppercase;
          color: rgba(255,255,255,0.18);
          padding: 10px 10px 4px; white-space: nowrap;
          font-family: 'DM Sans', sans-serif;
        }

        /* nav item */
        .sb-item {
          display: flex; align-items: center; gap: 10px;
          width: 100%; padding: 9px 10px;
          border-radius: var(--sb-radius);
          color: var(--sb-text); text-decoration: none;
          font-size: 13px; font-weight: 500;
          font-family: 'DM Sans', sans-serif;
          background: none; border: none; cursor: pointer;
          transition: background var(--transition), color var(--transition);
          white-space: nowrap; position: relative;
        }
        .sb-item:hover:not(.sb-active) {
          background: var(--sb-hover-bg);
          color: rgba(255,255,255,0.8);
        }
        /* active indicator bar — inline style handles color */
        .sb-item.sb-active { font-weight: 600; }
        .sb-item.sb-active::before {
          content: '';
          position: absolute; left: 0; top: 22%; bottom: 22%;
          width: 3px; border-radius: 0 3px 3px 0;
          background: currentColor; opacity: 0.9;
        }

        .sb-item-icon {
          width: 20px; display: flex;
          align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .sb-item-label { flex: 1; text-align: left; }
        .sb-chevron {
          display: flex; align-items: center;
          transition: transform var(--transition);
          color: rgba(255,255,255,0.2);
        }
        .sb-chevron.open { transform: rotate(90deg); }

        /* submenu */
        .sb-sub {
          max-height: 0; overflow: hidden;
          transition: max-height 0.28s cubic-bezier(0.4,0,0.2,1);
        }
        .sb-sub.open { max-height: 200px; }
        .sb-sub-item {
          display: flex; align-items: center; gap: 10px;
          padding: 7px 10px 7px 40px;
          border-radius: var(--sb-radius);
          color: rgba(255,255,255,0.35); text-decoration: none;
          font-size: 12.5px; font-weight: 500;
          transition: color var(--transition), background var(--transition);
          white-space: nowrap;
        }
        .sb-sub-item:hover { color: rgba(255,255,255,0.7); background: var(--sb-hover-bg); }
        .sb-sub-dot {
          width: 5px; height: 5px; border-radius: 50%;
          background: currentColor; flex-shrink: 0; opacity: 0.55;
        }
        .sb-sub-item.sb-sub-active .sb-sub-dot { opacity: 1; }

        /* footer */
        .sb-footer {
          padding: 12px 8px;
          border-top: 1px solid var(--sb-border);
          flex-shrink: 0;
          display: flex; flex-direction: column; gap: 4px;
        }
        .sb-user {
          display: flex; align-items: center; gap: 9px;
          padding: 7px 10px; overflow: hidden;
        }
        .sb-avatar {
          width: 30px; height: 30px; border-radius: 8px;
          font-size: 12px; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .sb-user-info { flex: 1; overflow: hidden; min-width: 0; }
        .sb-username {
          display: block; font-size: 12.5px; font-weight: 600; color: #fff;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .sb-role { display: block; font-size: 10px; text-transform: capitalize; }

        /* role pill — admin / super_admin */
        .sb-role-pill {
          flex-shrink: 0;
          font-size: 8px; font-weight: 800;
          letter-spacing: 0.08em; text-transform: uppercase;
          padding: 2px 7px; border-radius: 4px;
          border: 1px solid;
          font-family: 'DM Sans', sans-serif;
          white-space: nowrap;
        }

        .sb-logout {
          display: flex; align-items: center; gap: 10px;
          width: 100%; padding: 8px 10px;
          border-radius: var(--sb-radius);
          color: rgba(255,100,80,0.6); font-size: 13px; font-weight: 500;
          font-family: 'DM Sans', sans-serif;
          background: none; border: none; cursor: pointer;
          transition: background 0.14s, color 0.14s;
          text-align: left; white-space: nowrap;
        }
        .sb-logout:hover { background: rgba(255,80,60,0.09); color: #ff6450; }

        /* ── mobile ── */
        .mobile-topbar {
          display: none;
          position: fixed; top: 0; left: 0; right: 0; height: 54px;
          background: var(--sb-bg);
          border-bottom: 1px solid var(--sb-border);
          align-items: center; padding: 0 16px; gap: 14px; z-index: 200;
        }
        .mobile-menu-btn {
          background: none; border: none; color: #fff;
          cursor: pointer; display: flex; align-items: center; padding: 4px;
        }
        .mobile-brand {
          font-family: 'Playfair Display', serif;
          font-size: 15px; font-weight: 700; color: #fff;
        }
        .mobile-overlay {
          display: none;
          position: fixed; inset: 0;
          background: rgba(0,0,0,0.65); z-index: 150;
          backdrop-filter: blur(3px);
        }
        .mobile-drawer {
          position: fixed; top: 0; left: 0; bottom: 0; width: 256px;
          background: var(--sb-bg); z-index: 160;
          display: flex; flex-direction: column;
          transform: translateX(-100%);
          transition: transform 0.28s cubic-bezier(0.4,0,0.2,1);
          overflow-y: auto;
          border-right: 1px solid var(--sb-border);
        }
        .mobile-drawer.open { transform: translateX(0); }

        @media (max-width: 768px) {
          .sidebar        { display: none; }
          .main-content   { margin-left: 0 !important; padding-top: 54px; }
          .mobile-topbar  { display: flex; }
          .mobile-overlay { display: block; }
        }
      `}</style>

      <div className="layout-shell">

        {/* ── Desktop Sidebar ── */}
        <aside className={`sidebar${collapsed ? " collapsed" : ""}`}>
          {/* collapse toggle */}
          <button
            className="sb-collapse-btn"
            onClick={() => setCollapsed((v) => !v)}
            title={collapsed ? "Perluas" : "Ciutkan"}
            style={{
              background: theme.accent,
              color: theme.logoColor,
            }}
          >
            {collapsed ? "›" : "‹"}
          </button>
          <SidebarContent />
        </aside>

        {/* ── Mobile Topbar ── */}
        <header className="mobile-topbar">
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileOpen(true)}
          >
            <Icon.Menu />
          </button>
          <span className="mobile-brand">
            {theme.brandName}
          </span>
        </header>

        {/* ── Mobile Drawer ── */}
        {mobileOpen && (
          <div
            className="mobile-overlay"
            onClick={() => setMobileOpen(false)}
          >
            <div
              className="mobile-drawer open"
              onClick={(e) => e.stopPropagation()}
            >
              <SidebarContent />
            </div>
          </div>
        )}

        {/* ── Main Content ── */}
        <main className={`main-content${collapsed ? " collapsed" : ""}`}>
          {children}
        </main>

      </div>
    </>
  );
}