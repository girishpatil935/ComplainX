import { forwardRef } from "react";
import { LoadingSpinner } from "./LoadingSpinner.jsx";

export const GlassButton = forwardRef(function GlassButton(
  { as: Component = "button", type = "button", variant = "primary", size = "md", icon: Icon, iconPosition = "left", loading = false, disabled = false, className = "", children, ...props },
  ref,
) {
  const isDisabled = disabled || loading;
  return (
    <Component
      ref={ref}
      type={Component === "button" ? type : undefined}
      className={`glass-button glass-button--${variant} glass-button--${size} ${className}`.trim()}
      disabled={Component === "button" ? isDisabled : undefined}
      aria-disabled={Component !== "button" ? isDisabled : undefined}
      {...props}
    >
      {loading ? <LoadingSpinner size="sm" label="Loading" /> : Icon && iconPosition === "left" ? <Icon size={16} aria-hidden="true" /> : null}
      <span>{children}</span>
      {!loading && Icon && iconPosition === "right" ? <Icon size={16} aria-hidden="true" /> : null}
    </Component>
  );
});
