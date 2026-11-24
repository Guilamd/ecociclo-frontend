import { Loader2 } from 'lucide-react';
import './Button.css';

export function Button({
  variant = 'primary',
  icon,
  loading = false,
  disabled,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`btn btn--${variant} ${className}`.trim()}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader2 size={16} className="btn__spinner" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}
