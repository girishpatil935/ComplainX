export function GlassCard({ as: Component = "div", className = "", padding = "md", children, ...props }) {
  return (
    <Component className={`glass-card glass-card--${padding} ${className}`.trim()} {...props}>
      {children}
    </Component>
  );
}
