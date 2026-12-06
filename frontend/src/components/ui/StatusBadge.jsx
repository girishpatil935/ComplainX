const defaultTones = {
  completed: "success",
  resolved: "success",
  failed: "danger",
  processing: "lavender",
  pending: "neutral",
  foundation: "lavender",
};

export function StatusBadge({ status, tone, icon: Icon, className = "" }) {
  const label = String(status ?? "Unknown");
  const variant = tone ?? defaultTones[label.toLowerCase()] ?? "neutral";
  return (
    <span className={`status-badge status-badge--${variant} ${className}`.trim()}>
      {Icon ? <Icon size={13} aria-hidden="true" /> : <span className="status-badge__dot" aria-hidden="true" />}
      {label}
    </span>
  );
}
