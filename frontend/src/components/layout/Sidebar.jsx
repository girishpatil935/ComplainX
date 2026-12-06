import { AudioLines, BarChart3, ChevronDown, CircleHelp, Headphones, Home, Inbox, Layers3, Settings2, Sparkles } from "lucide-react";
import { GlassButton } from "../ui/GlassButton.jsx";

const items = [
  { label: "Overview", icon: Home },
  { label: "Complaints", icon: Inbox },
  { label: "Audio intake", icon: Headphones },
  { label: "Insights", icon: BarChart3, disabled: true, badge: "Soon" },
];

export function Sidebar({ open, onClose, activeItem, onNavigate }) {
  return (
    <>
      <button className={`sidebar-scrim ${open ? "is-visible" : ""}`} type="button" aria-label="Close navigation" onClick={onClose} tabIndex={open ? 0 : -1} />
      <aside className={`sidebar ${open ? "sidebar--open" : ""}`} aria-label="Main navigation">
        <a className="brand-lockup" href="/" aria-label="ComplainX home" onClick={onClose}>
          <span className="brand-mark"><AudioLines size={19} strokeWidth={2.1} /></span>
          <span className="brand-wordmark">complain<span>x</span></span>
          <span className="brand-version">WORKSPACE</span>
        </a>

        <button className="workspace-switcher" type="button" aria-label="Workspace selector">
          <span className="workspace-avatar"><Layers3 size={16} /></span>
          <span className="workspace-label"><b>Customer care</b><small>Personal workspace</small></span>
          <ChevronDown size={15} className="workspace-chevron" />
        </button>

        <div className="nav-label">WORKSPACE</div>
        <nav className="sidebar-nav">
          {items.map(({ label, icon: Icon, disabled, badge }) => (
            <button key={label} className={`nav-item ${activeItem === label ? "nav-item--active" : "nav-item--upcoming"}`} type="button" disabled={disabled} aria-current={activeItem === label ? "page" : undefined} onClick={() => { onNavigate(label); onClose(); }}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>{activeItem === label ? <span className="nav-active-mark" /> : badge ? <span className="nav-soon">{badge}</span> : null}
            </button>
          ))}
        </nav>

        <div className="nav-label nav-label--lower">PREFERENCES</div>
        <nav className="sidebar-nav" aria-label="Preferences">
          <button className="nav-item nav-item--upcoming" type="button" disabled aria-label="Settings, available in a later milestone">
            <Settings2 size={17} strokeWidth={1.8} /><span>Settings</span><span className="nav-soon">Soon</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-prompt-icon"><Sparkles size={15} /></div>
          <p>Thoughtful support begins with listening.</p>
          <span>Built for better conversations</span>
          <div className="sidebar-footer">
            <GlassButton variant="sidebar" size="sm" icon={CircleHelp}>Help center</GlassButton>
            <span className="sidebar-footer-mark">CX</span>
          </div>
        </div>
      </aside>
    </>
  );
}
