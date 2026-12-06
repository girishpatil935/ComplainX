import { API_BASE_URL, request } from "./client.js";

export const listComplaints = () => request("/complaints");
export const getComplaint = (id) => request(`/complaints/${encodeURIComponent(id)}`);
export const getComplaintTranscript = (id) => request(`/complaints/${encodeURIComponent(id)}/transcript`);
export const getComplaintAudioUrl = (id) => `${API_BASE_URL}/complaints/${encodeURIComponent(id)}/audio`;

export function updateComplaintStatus(id, status) {
  return request(`/complaints/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
}

export function uploadComplaint(file) {
  const form = new FormData();
  form.append("file", file);
  return request("/complaints/upload", { method: "POST", body: form });
}

export const analyzeComplaint = (id) => request(`/complaints/${encodeURIComponent(id)}/analyze`, { method: "POST" });
