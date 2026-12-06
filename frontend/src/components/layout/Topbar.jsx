import { Bell, Menu, Search } from "lucide-react";
import { GlassButton } from "../ui/GlassButton.jsx";
import { StatusBadge } from "../ui/StatusBadge.jsx";

export function Topbar({ onMenuClick, currentPage = "Overview" }) {
  return (
    <header className="topbar">
      <div className="topbar-leading">
        <button className="mobile-menu-button" type="button" aria-label="Open navigation" onClick={onMenuClick}>
          <Menu size={19} />
        </button>
        <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><b>{currentPage}</b></div>
      </div>
      <div className="topbar-actions">
        <span className="topbar-phase"><span className="topbar-phase-dot" /> FOUNDATION <span>01A</span></span>
        <span className="topbar-divider" />
        <GlassButton variant="icon" size="sm" icon={Search} aria-label="Search is available after API integration" disabled />
        <GlassButton variant="icon" size="sm" icon={Bell} aria-label="Notifications are not connected yet" disabled />
        <div className="topbar-avatar" aria-label="ComplainX workspace"><span>C</span></div>
      </div>
    </header>
  );
}
