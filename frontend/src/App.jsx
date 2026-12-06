import { useEffect, useState } from "react";
import { AppShell } from "./components/layout/AppShell.jsx";
import { AudioIntakePage } from "./pages/AudioIntakePage.jsx";
import { ComplaintsPage } from "./pages/ComplaintsPage.jsx";
import { OverviewPage } from "./pages/OverviewPage.jsx";
import "./dashboard.css";

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState("Overview");
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);

  useEffect(() => {
    const closeOnEscape = (event) => { if (event.key === "Escape") setSidebarOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  function navigate(next, complaintId = null) {
    setPage(next);
    setSelectedComplaintId(complaintId);
  }

  let content;
  if (page === "Complaints") content = <ComplaintsPage key={selectedComplaintId || "all"} initialSelectedComplaintId={selectedComplaintId} onDetailClose={() => setSelectedComplaintId(null)} />;
  else if (page === "Audio intake") content = <AudioIntakePage />;
  else content = <OverviewPage onNavigate={navigate} />;

  return <AppShell sidebarOpen={sidebarOpen} onSidebarOpen={() => setSidebarOpen(true)} onSidebarClose={() => setSidebarOpen(false)} activeItem={page} currentPage={page} onNavigate={navigate}>{content}</AppShell>;
}
