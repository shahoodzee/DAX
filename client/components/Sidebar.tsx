import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, ShoppingBag, List, Users, User, Settings, LogOut } from "lucide-react";
import { useUser } from "@/lib/auth";
import { supabase } from "@/lib/supabaseClient";

export interface SidebarStats {
  totalListings: number;
  averagePrice: number;
  featuredCount: number;
}

const NAV_MAIN = [
  { to: "/dashboard",   label: "Dashboard",   icon: LayoutDashboard },
  { to: "/marketplace", label: "Marketplace", icon: ShoppingBag },
  { to: "/my-listings", label: "My Listings", icon: List },
  { to: "/community",   label: "Community",   icon: Users },
];

const NAV_BOTTOM = [
  { to: "/profile",  label: "Profile",  icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
];

const linkBase: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 10,
  padding: "9px 12px", borderRadius: 8,
  fontSize: 13, fontWeight: 400, textDecoration: "none",
  color: "#7889aa", transition: "background 0.1s, color 0.1s",
};

const linkActive: React.CSSProperties = {
  background: "#001f24", color: "#00e5ff", fontWeight: 500,
};

function NavItem({ to, label, icon: Icon }: { to: string; label: string; icon: React.ElementType }) {
  return (
    <NavLink to={to} style={{ textDecoration: "none", display: "block" }}>
      {({ isActive }) => (
        <div style={{ ...linkBase, ...(isActive ? linkActive : {}) }}>
          <Icon size={18} strokeWidth={1.5} />
          {label}
        </div>
      )}
    </NavLink>
  );
}

export default function Sidebar({ stats: _stats, filterPanel }: { stats: SidebarStats; filterPanel?: React.ReactNode }) {
  const user = useUser();
  const navigate = useNavigate();
  const username = user?.user_metadata?.username ?? user?.email?.split("@")[0] ?? "User";
  const initial = username[0]?.toUpperCase() ?? "U";

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  return (
    <nav style={{
      width: 256, minWidth: 256, height: "100vh",
      position: "sticky", top: 0,
      background: "#141c24",
      borderRight: "1px solid rgba(255,255,255,0.08)",
      display: "flex", flexDirection: "column",
      overflowY: "auto", flexShrink: 0,
      fontFamily: "'Inter', system-ui, sans-serif",
    }}>
      {/* Logo */}
      <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, background: "#00e5ff",
            borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <span style={{ color: "#0d1117", fontWeight: 900, fontSize: 15, letterSpacing: "-0.04em" }}>D</span>
          </div>
          <span style={{ fontWeight: 800, fontSize: 17, color: "#e8edf5", letterSpacing: "-0.03em" }}>DAX</span>
        </div>
      </div>

      {/* Main nav */}
      <div style={{ flex: 1, padding: 8, display: "flex", flexDirection: "column", gap: 1 }}>
        {NAV_MAIN.map((item) => <NavItem key={item.to} {...item} />)}

        <div style={{ height: 1, background: "rgba(255,255,255,0.08)", margin: "6px 0" }} />

        {NAV_BOTTOM.map((item) => <NavItem key={item.to} {...item} />)}
      </div>

      {/* Filter panel (injected by parent, e.g. Marketplace) */}
      {filterPanel}

      {/* Account card */}
      <div style={{ padding: 8, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: 8 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 999,
            background: "#1e3a5f", display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0, fontSize: 13, fontWeight: 700, color: "#00e5ff",
          }}>
            {initial}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#e8edf5", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {username}
            </div>
            <div style={{ fontSize: 11, color: "#7889aa" }}>Verified seller</div>
          </div>
          <button
            onClick={handleLogout}
            style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "#7889aa", display: "flex" }}
            aria-label="Sign out"
          >
            <LogOut size={15} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </nav>
  );
}
