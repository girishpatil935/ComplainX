import { useRef, useState } from "react";
import { AudioLines, CheckCircle2, FileAudio2, Mic2, Sparkles, UploadCloud } from "lucide-react";
import { analyzeComplaint, getComplaint, getComplaintAudioUrl, uploadComplaint } from "../api/complaints.js";
import { GlassButton } from "../components/ui/GlassButton.jsx";
import { GlassCard } from "../components/ui/GlassCard.jsx";
import { PageContainer } from "../components/ui/PageContainer.jsx";
import { StatusBadge } from "../components/ui/StatusBadge.jsx";

const allowed = new Set([".wav", ".mp3", ".m4a", ".webm"]);
const maxBytes = 25 * 1024 * 1024;

export function AudioIntakePage() {
  const picker = useRef(null);
  const [file, setFile] = useState(null);
  const [complaint, setComplaint] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  function chooseFile(nextFile) {
    setComplaint(null); setError("");
    if (!nextFile) { setFile(null); return; }
    const extension = `.${nextFile.name.split(".").pop().toLowerCase()}`;
    if (!allowed.has(extension)) { setFile(null); setError("Choose a WAV, MP3, M4A or WebM audio file."); return; }
    if (nextFile.size > maxBytes) { setFile(null); setError("This file exceeds the 25 MB upload limit."); return; }
    if (!nextFile.size) { setFile(null); setError("The selected file is empty."); return; }
    setFile(nextFile);
  }

  async function submit(event) {
    event.preventDefault(); if (!file || uploading) return;
    setUploading(true); setError(""); setComplaint(null);
    try { setComplaint(await uploadComplaint(file)); }
    catch (err) { setError(err.message); }
    finally { setUploading(false); }
  }

  async function analyze() {
    if (!complaint || analyzing) return;
    setAnalyzing(true); setError("");
    try { setComplaint(await analyzeComplaint(complaint.id)); }
    catch (err) {
      setError(err.message);
      try { setComplaint(await getComplaint(complaint.id)); } catch { /* Keep the latest response visible if refresh fails. */ }
    }
    finally { setAnalyzing(false); }
  }

  return <PageContainer className="dashboard-page">
    <section className="page-intro"><div><div className="eyebrow"><span className="eyebrow-dot" /> AUDIO INTAKE</div><h1>New complaint</h1><p className="page-lede">Upload a customer recording to save, transcribe and analyze it through the backend.</p></div></section>
    <div className="intake-grid"><GlassCard className="intake-card" padding="lg"><div className="intake-heading"><span className="intake-icon"><Mic2 size={19} /></span><div><h2>Recording</h2><p>WAV, MP3, M4A or WebM · Up to 25 MB</p></div></div>
      <form onSubmit={submit}><button type="button" className={`file-drop ${file ? "file-drop--selected" : ""}`} onClick={() => picker.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); chooseFile(e.dataTransfer.files?.[0]); }}><input ref={picker} type="file" accept=".wav,.mp3,.m4a,.webm,audio/wav,audio/mpeg,audio/mp4,audio/webm" onChange={(e) => chooseFile(e.target.files?.[0])} aria-label="Choose audio recording" />{file ? <><FileAudio2 size={26} /><strong>{file.name}</strong><span>{(file.size / (1024 * 1024)).toFixed(2)} MB · Click to replace</span></> : <><UploadCloud size={26} /><strong>Choose or drop an audio recording</strong><span>Audio is sent directly to ComplainX for processing.</span></>}</button>
        {error && <p className="inline-error" role="alert">{error}</p>}
        <GlassButton type="submit" loading={uploading} disabled={!file || uploading} icon={UploadCloud}>{uploading ? "Uploading and transcribing" : "Upload recording"}</GlassButton>
      </form>
    </GlassCard>
    <GlassCard className="intake-side-note" padding="lg"><div className="eyebrow">PROCESSING FLOW</div><div className="intake-step"><span>01</span><div><strong>Stored securely</strong><small>Audio and complaint details are saved by the API.</small></div></div><div className="intake-step"><span>02</span><div><strong>Transcribed</strong><small>Actual speech recognition output is shown after processing.</small></div></div><div className="intake-step"><span>03</span><div><strong>Analyzed on request</strong><small>Gemini analysis runs only when you trigger it.</small></div></div></GlassCard></div>
    {complaint && <GlassCard className="intake-result" padding="lg"><div className="result-title"><div><div className="eyebrow"><span className="eyebrow-dot" /> PERSISTED COMPLAINT</div><h2>Processing result</h2></div><StatusBadge status={complaint.processing_status} /></div>
      <div className="result-meta"><span><b>Complaint ID</b>{complaint.id}</span><span><b>Original file</b>{complaint.original_filename}</span><span><b>Processing</b>{complaint.processing_status}</span></div>
      <section className="detail-section"><h3><AudioLines size={15} /> Transcript</h3>{complaint.transcript ? <p className="transcript-text">{complaint.transcript}</p> : <p className="muted-copy">{complaint.error_message || "Transcript is not available."}</p>}</section>
      <section className="detail-section"><h3><FileAudio2 size={15} /> Recording</h3><audio className="audio-player" controls preload="none" src={getComplaintAudioUrl(complaint.id)} /></section>
      <div className="analysis-action"><GlassButton icon={Sparkles} loading={analyzing} disabled={complaint.processing_status !== "completed" || complaint.analysis_status === "processing" || analyzing} onClick={analyze}>{complaint.analysis_status === "completed" ? "Analysis complete" : complaint.analysis_status === "processing" || analyzing ? "Analyzing" : "Run Gemini analysis"}</GlassButton><StatusBadge status={complaint.analysis_status} />{complaint.analysis_error && <span className="inline-error">{complaint.analysis_error}</span>}</div>
      {complaint.analysis_status === "completed" && <div className="analysis-result"><div><span>Product</span><strong>{complaint.product}</strong></div><div><span>Category</span><strong>{complaint.category}</strong></div><div className="analysis-summary"><span>Summary</span><strong>{complaint.summary}</strong></div><div><span>Priority</span><strong>{complaint.priority}</strong></div><div><span>Complaint status</span><strong>{complaint.status}</strong></div></div>}
      {complaint.analysis_status === "completed" && <p className="success-note"><CheckCircle2 size={15} /> Analysis result returned by the backend and saved.</p>}
    </GlassCard>}
  </PageContainer>;
}
