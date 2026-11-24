import './FormField.css';

export function FormField({ label, id, required = false, hint, error, children }) {
  return (
    <div className="form-field">
      <label htmlFor={id} className="form-field__label">
        {label}
        {required && <span className="form-field__required"> *</span>}
      </label>
      {children}
      {error ? (
        <p className="form-field__error" role="alert">{error}</p>
      ) : (
        hint && <p className="form-field__hint">{hint}</p>
      )}
    </div>
  );
}
