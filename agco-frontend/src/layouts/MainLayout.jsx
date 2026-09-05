import React, { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const MAIN_NAV_ITEMS = [
  { path: "/dashboard", label: "Dashboard", icon: "📊" },
  { path: "/members", label: "Members", icon: "👥" },
  { path: "/procurement", label: "Procurement", icon: "🌾" },
  { path: "/warehouse", label: "Warehouse", icon: "🏭" },
  { path: "/sales", label: "Sales Orders", icon: "📈" },
  { path: "/finance", label: "Finance & Loans", icon: "💰" },
  { path: "/market", label: "Market Prices", icon: "🌱" },
  { path: "/collection-centres", label: "Collection Centres", icon: "🏢" },
  { path: "/dashboard?module=reports", label: "Reports", icon: "📑" },
  { path: "/dashboard?module=board", label: "Board Meetings", icon: "🤝" },
  { path: "/dashboard?module=compliance", label: "Compliance", icon: "⚖️" },
];

const SETTINGS_NAV_ITEM = {
  path: "/dashboard?module=settings",
  label: "Settings",
  icon: "⚙️",
};

const MainLayout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const getCurrentBreadcrumb = () => {
    if (location.pathname === "/members") return "Members";
    if (location.pathname === "/procurement") return "Procurement";
    if (location.pathname === "/warehouse") return "Warehouse";
    if (location.pathname === "/sales") return "Sales Orders";
    if (location.pathname === "/finance") return "Finance & Loans";
    if (location.pathname === "/market") return "Market Prices";
    if (location.pathname === "/collection-centres") return "Collection Centres";
    if (location.pathname === "/dashboard") {
      const module = new URLSearchParams(location.search).get("module");
      if (module === "reports") return "Reports";
      if (module === "board") return "Board Meetings";
      if (module === "compliance") return "Compliance";
      if (module === "settings") return "Settings";
      return "Dashboard";
    }
    return "Dashboard";
  };

  const isItemActive = (itemPath) => {
    const currentFullPath = location.pathname + location.search;
    if (itemPath === currentFullPath) return true;
    if (itemPath === "/dashboard" && location.pathname === "/dashboard" && !location.search) return true;
    if (itemPath === location.pathname && !itemPath.includes("?")) return true;
    return false;
  };

  return (
    <div className="dashboard-container">
      {/* ================= LEFT SIDEBAR ================= */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="brand-logo">◈</div>
          <div className="brand-info">
            <span className="brand-title">AgroCoopMS</span>
            <span className="brand-badge">FPO Portal</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {MAIN_NAV_ITEMS.map((item) => {
            const isActive = isItemActive(item.path);

            return (
              <button
                key={item.label}
                className={`nav-item ${isActive ? "active" : ""}`}
                onClick={() => navigate(item.path)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* BOTTOM SYSTEM NAVIGATION */}
        <div className="sidebar-system-nav">
          <button
            key={SETTINGS_NAV_ITEM.label}
            className={`nav-item ${isItemActive(SETTINGS_NAV_ITEM.path) ? "active" : ""}`}
            onClick={() => navigate(SETTINGS_NAV_ITEM.path)}
          >
            <span className="nav-icon">{SETTINGS_NAV_ITEM.icon}</span>
            <span>{SETTINGS_NAV_ITEM.label}</span>
          </button>
        </div>

        <div className="sidebar-footer">
          <div className="user-profile-card">
            <div className="user-avatar">👤</div>
            <div className="user-details">
              <span className="user-name">FPO Manager</span>
              <span className="user-role">Administrator</span>
            </div>
          </div>
          <button className="logout-button" onClick={handleLogout} title="Sign Out">
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* ================= MAIN CONTENT BODY ================= */}
      <div className="dashboard-main">
        {/* TOP HEADER */}
        <header className="dashboard-header">
          <div className="header-left">
            <div className="breadcrumb">
              <span>Home</span> / <span className="current">{getCurrentBreadcrumb()}</span>
            </div>
          </div>

          <div className="header-right">
            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search members, procurements, stock..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button className="icon-btn" title="Notifications">
              🔔
              <span className="notification-dot"></span>
            </button>

            <div className="user-dropdown">
              <div className="user-badge">FPO Admin</div>
              <div className="online-indicator" title="System Connected"></div>
            </div>
          </div>
        </header>

        {/* OUTLET PAGE CONTAINER */}
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
