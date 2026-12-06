import { useEffect, useMemo, useState } from "react";
import { ArrowDownWideNarrow, CalendarDays, ChevronDown, CircleAlert, RefreshCw, Search } from "lucide-react";
import { filterAndSortComplaints } from "../api/complaintFilters.js";
import { listComplaints } from "../api/complaints.js";
import { ComplaintDetails } from "../components/dashboard/ComplaintDetails.jsx";
import { GlassButton } from "../components/ui/GlassButton.jsx";
import { GlassCard } from "../components/ui/GlassCard.jsx";
import { LoadingSpinner } from "../components/ui/LoadingSpinner.jsx";
import { PageContainer } from "../components/ui/PageContainer.jsx";
import { StatusBadge } from "../components/ui/StatusBadge.jsx";

export function useComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const refresh = async () => {
    setLoading(true); setError("");
    try { setComplaints(await listComplaints()); } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { refresh(); }, []);
  return { complaints, setComplaints, loading, error, refresh };
}

export function ComplaintsPage({ initialSelectedComplaintId = null, onDetailClose = () => {} }) {
  const { complaints, setComplaints, loading, error, refresh } = useComplaints();
  const [priority, setPriority] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("product-category");
  const [selectedId, setSelectedId] = useState(initialSelectedComplaintId);

  const filtered = useMemo(() => {
    return filterAndSortComplaints(complaints, { priority, fromDate, toDate, query, sortBy });
  }, [complaints, priority, fromDate, toDate, query, sortBy]);

  function updateRow(updated) { setComplaints((rows) => rows.map((row) => row.id === updated.id ? updated : row)); }

  return <PageContainer className="dashboard-page">
    <section className="page-intro"><div><div className="eyebrow"><span className="eyebrow-dot" /> ADMIN WORKSPACE</div><h1>Complaints</h1><p className="page-lede">Review customer concerns, recordings, transcripts and follow-up status.</p></div><GlassButton variant="secondary" icon={RefreshCw} onClick={refresh} loading={loading}>Refresh</GlassButton></section>
    <GlassCard className="filter-panel" padding="md">
      <label className="search-field"><Search size={16} /><span className="sr-only">Search complaints</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search product or complaint details" /></label>
      <label className="filter-field"><span>Priority</span><select value={priority} onChange={(e) => setPriority(e.target.value)}><option value="all">All priorities</option>{["Low", "Medium", "High"].map((value) => <option key={value}>{value}</option>)}</select><ChevronDown size={13} /></label>
      <label className="filter-field"><span>From</span><CalendarDays size={14} /><input aria-label="Start date" type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} /></label>
      <label className="filter-field"><span>To</span><CalendarDays size={14} /><input aria-label="End date" type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} /></label>
      <label className="filter-field sort-field"><span>Sort by</span><ArrowDownWideNarrow size={14} /><select value={sortBy} onChange={(e) => setSortBy(e.target.value)}><option value="product-category">Product, then category</option><option value="category-product">Category, then product</option><option value="newest">Newest first</option></select></label>
    </GlassCard>
    {error ? <GlassCard className="state-card" padding="lg"><CircleAlert size={20} /><h2>Couldn’t load complaints</h2><p>{error}</p><GlassButton onClick={refresh} icon={RefreshCw}>Try again</GlassButton></GlassCard> : loading ? <GlassCard className="state-card" padding="lg"><LoadingSpinner label="Loading complaints" /><p>Loading persisted complaint records…</p></GlassCard> : <GlassCard className="table-card" padding="none">
      <div className="table-heading"><div><h2>All complaints</h2><span>{filtered.length} of {complaints.length} records</span></div><span className="grouping-note">Sorted by {sortBy === "product-category" ? "product and category" : sortBy === "category-product" ? "category and product" : "submission date"}</span></div>
      {filtered.length === 0 ? <div className="empty-results"><Search size={23} /><h3>{complaints.length ? "No matching complaints" : "No complaints have been submitted"}</h3><p>{complaints.length ? "Try changing the search or filters." : "New records will appear here after audio intake."}</p></div> : <div className="table-scroll"><table className="complaints-table"><thead><tr><th>Complaint ID</th><th>Product</th><th>Category</th><th>Summary</th><th>Priority</th><th>Status</th><th>Submitted</th><th>Actions</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><button className="id-link" onClick={() => setSelectedId(item.id)} title={item.id}>{item.id.slice(0, 8)}…</button></td><td>{item.product || <span className="muted-copy">—</span>}</td><td>{item.category || <span className="muted-copy">—</span>}</td><td className="summary-cell">{item.summary || <span className="muted-copy">Analysis pending</span>}</td><td>{item.priority ? <StatusBadge status={item.priority} tone={item.priority === "High" ? "danger" : item.priority === "Medium" ? "lavender" : "success"} /> : <span className="muted-copy">—</span>}</td><td><StatusBadge status={item.status} /></td><td>{new Date(item.created_at).toLocaleDateString()}</td><td><button className="view-action" onClick={() => setSelectedId(item.id)}>View</button></td></tr>)}</tbody></table></div>}
    </GlassCard>}
    {selectedId && <ComplaintDetails complaintId={selectedId} onClose={() => { setSelectedId(null); onDetailClose(); }} onUpdated={updateRow} />}
  </PageContainer>;
}
