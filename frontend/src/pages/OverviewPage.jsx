import { useEffect, useState } from "react";
import { Activity, ArrowRight, CircleAlert, Inbox, RefreshCw, TriangleAlert } from "lucide-react";
import { listComplaints } from "../api/complaints.js";
import { GlassButton } from "../components/ui/GlassButton.jsx";
import { GlassCard } from "../components/ui/GlassCard.jsx";
import { LoadingSpinner } from "../components/ui/LoadingSpinner.jsx";
import { PageContainer } from "../components/ui/PageContainer.jsx";
import { StatusBadge } from "../components/ui/StatusBadge.jsx";

export function OverviewPage({ onNavigate }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  async function load() { setLoading(true); setError(""); try { setRows(await listComplaints()); } catch (err) { setError(err.message); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);
  const pending = rows.filter((row) => row.status === "Pending").length;
  const highPriority = rows.filter((row) => row.priority === "High").length;
  const inProgress = rows.filter((row) => row.status === "In Progress").length;
  return <PageContainer className="dashboard-page">
    <section className="page-intro"><div><div className="eyebrow"><span className="eyebrow-dot" /> COMPLAINT WORKSPACE</div><h1>Overview</h1><p className="page-lede">A live snapshot of persisted customer complaints and their current follow-up.</p></div><GlassButton variant="secondary" icon={RefreshCw} onClick={load} loading={loading}>Refresh</GlassButton></section>
    {error ? <GlassCard className="state-card" padding="lg"><CircleAlert size={20} /><h2>Couldn’t load overview</h2><p>{error}</p><GlassButton onClick={load}>Try again</GlassButton></GlassCard> : loading ? <GlassCard className="state-card" padding="lg"><LoadingSpinner label="Loading overview" /><p>Loading complaint information…</p></GlassCard> : <>
      <div className="metric-grid"><Metric icon={Inbox} label="Total complaints" value={rows.length} /><Metric icon={Activity} label="In progress" value={inProgress} /><Metric icon={TriangleAlert} label="High priority" value={highPriority} /><Metric icon={CircleAlert} label="Pending" value={pending} /></div>
      <GlassCard className="overview-recent" padding="none"><div className="table-heading"><div><h2>Recent complaints</h2><span>Latest persisted submissions</span></div><GlassButton variant="ghost" icon={ArrowRight} iconPosition="right" onClick={() => onNavigate("Complaints")}>View all</GlassButton></div>
        {rows.length === 0 ? <div className="empty-results"><Inbox size={24} /><h3>No complaint records yet</h3><p>Upload a recording through Audio Intake to create the first record.</p></div> : <div className="recent-list">{[...rows].sort((a,b) => new Date(b.created_at)-new Date(a.created_at)).slice(0,6).map((row) => <button type="button" key={row.id} className="recent-row" onClick={() => onNavigate("Complaints", row.id)}><span className="recent-main"><strong>{row.product || row.original_filename || "Unanalyzed complaint"}</strong><small>{row.summary || row.category || "Analysis pending"}</small></span><span className="recent-priority">{row.priority || "—"}</span><StatusBadge status={row.status} /><time>{new Date(row.created_at).toLocaleDateString()}</time></button>)}</div>}
      </GlassCard>
    </>}
  </PageContainer>;
}

function Metric({ icon: Icon, label, value }) { return <GlassCard className="metric-card" padding="md"><span className="metric-icon"><Icon size={17} /></span><span className="metric-label">{label}</span><strong>{value}</strong></GlassCard>; }
