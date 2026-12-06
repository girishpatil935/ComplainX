import { useEffect, useState } from "react";
import { AudioLines, CalendarDays, CircleX, FileAudio2, LoaderCircle, Save } from "lucide-react";
import { getComplaint, getComplaintAudioUrl, getComplaintTranscript, updateComplaintStatus } from "../../api/complaints.js";
import { GlassButton } from "../ui/GlassButton.jsx";
import { GlassCard } from "../ui/GlassCard.jsx";
import { LoadingSpinner } from "../ui/LoadingSpinner.jsx";
import { StatusBadge } from "../ui/StatusBadge.jsx";

const statuses = ["Pending", "In Progress", "Resolved"];

export function ComplaintDetails({ complaintId, onClose, onUpdated }) {
  const [complaint, setComplaint] = useState(null);
  const [transcript, setTranscript] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    Promise.all([getComplaint(complaintId), getComplaintTranscript(complaintId)])
      .then(([detail, transcriptData]) => {
        if (active) { setComplaint(detail); setTranscript(transcriptData); }
      })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [complaintId]);

  async function changeStatus(event) {
    const nextStatus = event.target.value;
    setSaving(true);
    setError("");
    try {
      const updated = await updateComplaintStatus(complaintId, nextStatus);
      setComplaint(updated);
      onUpdated(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="detail-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="complaint-detail" role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <header className="detail-header">
          <div><span className="eyebrow"><span className="eyebrow-dot" /> COMPLAINT RECORD</span><h2 id="detail-title">Complaint details</h2></div>
          <button className="icon-close" type="button" aria-label="Close details" onClick={onClose}><CircleX size={20} /></button>
        </header>
        {loading ? <div className="detail-loading"><LoadingSpinner label="Loading complaint" /></div> : error && !complaint ? <p className="inline-error">{error}</p> : complaint && <>
          <div className="detail-scroll">
            <div className="detail-meta"><span className="record-id">ID {complaint.id}</span><span className="detail-date"><CalendarDays size={14} />{new Date(complaint.created_at).toLocaleString()}</span></div>
            <div className="detail-facts">
              <GlassCard padding="sm"><span>Product</span><strong>{complaint.product || "Not analyzed"}</strong></GlassCard>
              <GlassCard padding="sm"><span>Category</span><strong>{complaint.category || "Not analyzed"}</strong></GlassCard>
              <GlassCard padding="sm"><span>Priority</span><strong>{complaint.priority || "Not analyzed"}</strong></GlassCard>
              <GlassCard padding="sm"><span>Status</span><StatusBadge status={complaint.status} /></GlassCard>
            </div>
            <section className="detail-section"><h3>Summary</h3><p>{complaint.summary || "No analysis summary is available for this complaint."}</p></section>
            <section className="detail-section"><h3><AudioLines size={15} /> Full transcript</h3>
              {transcript?.transcript ? <p className="transcript-text">{transcript.transcript}</p> : <p className="muted-copy">{transcript?.processing_status === "failed" ? (transcript.error_message || "Transcription failed.") : "No transcript is available yet."}</p>}
            </section>
            <section className="detail-section"><h3><FileAudio2 size={15} /> Original recording</h3>
              <audio className="audio-player" controls preload="none" src={getComplaintAudioUrl(complaint.id)}>Audio playback is not supported by this browser.</audio>
            </section>
            <section className="detail-section status-editor"><label htmlFor="complaint-status">Update status</label>
              <select id="complaint-status" value={complaint.status} disabled={saving} onChange={changeStatus}>{statuses.map((status) => <option key={status}>{status}</option>)}</select>
              {saving && <span className="muted-copy"><LoaderCircle size={14} className="spin-icon" /> Saving status</span>}
              {error && <p className="inline-error">{error}</p>}
            </section>
          </div>
          <footer className="detail-footer"><span>Saved status reflects the backend record.</span><GlassButton variant="ghost" icon={Save} onClick={onClose}>Done</GlassButton></footer>
        </>}
      </section>
    </div>
  );
}
