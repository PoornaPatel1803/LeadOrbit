import {
  Bell,
  BarChart3,
  LogOut,
  MapPin,
  MessageSquare,
  Plus,
  RadioTower,
  Settings,
  Target,
  Users,
  Search,
  ChevronDown,
} from "lucide-react";
import { initials, planRadius, title } from "../utils/format.js";

const navItems = [
  ["dashboard", BarChart3, "Dashboard", "Overview"],
  ["discovery", MapPin, "Discovery", "Find leads"],
  ["crm", Target, "CRM", "Pipeline"],
  ["campaigns", RadioTower, "Campaigns", "Outreach"],
  ["messages", MessageSquare, "Messages", "Team chat"],
];

const orgItems = [
  ["team", Users, "Team", "Roles"],
  ["settings", Settings, "Settings", "Config"],
];

const pageMeta = {
  dashboard: { title: "Dashboard", icon: null },
  discovery: { title: "Discovery", icon: null },
  crm: { title: "Sales Pipeline", icon: null },
  campaigns: { title: "Campaigns", icon: null },
  messages: { title: "Messages", icon: null },
  team: { title: "Team", icon: null },
  settings: { title: "Settings", icon: null },
};

export function Layout({ active, onNavigate, user, onLogout, children }) {
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">LO</div>
          <div className="brand-text">
            <strong>LeadOrbit</strong>
            <span>v1.0</span>
          </div>
        </div>

        <div className="workspace-switch">
          <div className="ws-avatar">{initials(user?.name)}</div>
          <div className="ws-meta">
            <strong>{user?.name || "Workspace"}</strong>
            <span>{title(user?.subscriptionPlan || "basic")} plan</span>
          </div>
          <ChevronDown size={15} />
        </div>

        <nav className="nav">
          <p className="nav-group">Workspace</p>
          {navItems.map(([id, Icon, label, sub]) => (
            <button
              key={id}
              className={`nav-item ${active === id ? "active" : ""}`}
              onClick={() => onNavigate(id)}
              title={label}
            >
              <Icon size={18} className="nav-item-icon" />
              <span className="nav-item-text">
                <strong>{label}</strong>
                <span>{sub}</span>
              </span>
            </button>
          ))}

          <p className="nav-group">Organization</p>
          {orgItems.map(([id, Icon, label, sub]) => (
            <button
              key={id}
              className={`nav-item ${active === id ? "active" : ""}`}
              onClick={() => onNavigate(id)}
              title={label}
            >
              <Icon size={18} className="nav-item-icon" />
              <span className="nav-item-text">
                <strong>{label}</strong>
                <span>{sub}</span>
              </span>
            </button>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="usage-card">
            <p>Discovery radius</p>
            <strong>{planRadius[user?.subscriptionPlan || "basic"]}</strong>
          </div>
          <button className="logout" onClick={onLogout}>
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="topbar-title">
            <p className="crumb">{user?.role || "owner"}</p>
            <h1>{pageMeta[active]?.title || "Dashboard"}</h1>
          </div>
          <div className="topbar-actions">
            <div className="search-box">
              <Search size={16} />
              <input type="text" placeholder="Search leads, campaigns..." />
              <kbd>⌘K</kbd>
            </div>
            <div className="status-pill">
              <span className="dot" />
              All systems normal
            </div>
            <button className="btn-icon" title="Notifications">
              <Bell size={18} />
            </button>
            <button
              className="btn-primary"
              onClick={() => onNavigate("discovery")}
            >
              <Plus size={17} />
              New lead
            </button>
            <div className="profile-chip">
              <div className="avatar">{initials(user?.name)}</div>
              <div className="profile-meta">
                <strong>{user?.name || "User"}</strong>
                <span>{title(user?.role || "owner")}</span>
              </div>
            </div>
          </div>
        </header>

        <div className="page">{children}</div>
      </main>
    </div>
  );
}
