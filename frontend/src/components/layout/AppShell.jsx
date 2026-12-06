import { AmbientBackground } from "./AmbientBackground.jsx";
import { Sidebar } from "./Sidebar.jsx";
import { Topbar } from "./Topbar.jsx";

export function AppShell({ sidebarOpen, onSidebarOpen, onSidebarClose, activeItem, onNavigate, currentPage, children }) {
  return (
    <div className="app-shell">
      <AmbientBackground />
      <Sidebar open={sidebarOpen} onClose={onSidebarClose} activeItem={activeItem} onNavigate={onNavigate} />
      <div className="app-main">
        <Topbar onMenuClick={onSidebarOpen} currentPage={currentPage} />
        <main id="main-content">{children}</main>
      </div>
    </div>
  );
}
