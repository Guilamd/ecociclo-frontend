import './FormField.css';

export function Input({ icon, suffix, invalid = false, className = '', ...props }) {
  return (
    <div className={`input-wrap ${invalid ? 'input-wrap--invalid' : ''} ${className}`.trim()}>
      {icon && <span className="input-wrap__icon" aria-hidden="true">{icon}</span>}
      <input className="input-wrap__control" aria-invalid={invalid || undefined} {...props} />
      {suffix && <span className="input-wrap__suffix">{suffix}</span>}
    </div>
  );
}

export function Select({ invalid = false, className = '', children, ...props }) {
  return (
    <div className={`input-wrap ${invalid ? 'input-wrap--invalid' : ''} ${className}`.trim()}>
      <select className="input-wrap__control" aria-invalid={invalid || undefined} {...props}>
        {children}
      </select>
    </div>
  );
}

export function Textarea({ invalid = false, className = '', ...props }) {
  return (
    <div className={`input-wrap ${invalid ? 'input-wrap--invalid' : ''} ${className}`.trim()}>
      <textarea className="input-wrap__control" rows={3} aria-invalid={invalid || undefined} {...props} />
    </div>
  );
}
