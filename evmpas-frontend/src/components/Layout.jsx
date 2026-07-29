import { NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Building2, ClipboardList, FileText,
  Receipt, ScrollText, LogOut,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/vendors", label: "Vendors", icon: Building2 },
  { to: "/requests", label: "Purchase Requests", icon: ClipboardList },
  { to: "/orders", label: "Purchase Orders", icon: FileText },
  { to: "/invoices", label: "Invoices", icon: Receipt },
  { to: "/audit-logs", label: "Audit Logs", icon: ScrollText },
];

const PAGE_TITLES = {
  "/dashboard": ["Dashboard", "Procurement overview & KPIs"],
  "/vendors": ["Vendor Management", "Onboard, approve and rate vendors"],
  "/requests": ["Purchase Requests", "Employee requisitions & approvals"],
  "/orders": ["Purchase Orders", "Vendor purchase order lifecycle"],
  "/invoices": ["Invoice & Payments", "Finance verification and payment status"],
  "/audit-logs": ["Audit Logs", "System activity trail"],
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const [title, sub] = PAGE_TITLES[location.pathname] || ["EVMPAS", ""];
  const initials = (user?.name || "U").split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">EV</div>
          <div className="sidebar-brand-text">
            <div className="name">EVMPAS</div>
            <div className="sub">Procurement ERP</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Main</div>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">{initials}</div>
            <div className="user-chip-info">
              <div className="uname">{user?.name}</div>
              <div className="urole">{user?.role?.toLowerCase()}</div>
            </div>
            <button className="logout-btn" onClick={handleLogout} title="Logout">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div>
            <h1>{title}</h1>
            <div className="page-sub">{sub}</div>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
