import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { Button } from '../Button/Button';
import './ConfirmDialog.css';

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Sim, confirmar',
  cancelLabel = 'Voltar',
  confirmVariant = 'danger',
  confirmDisabled = false,
  onConfirm,
  onCancel,
  loading = false,
  children,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onCancel();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  const isPrimary = confirmVariant === 'primary';

  return (
    <div className="modal-overlay">
      <div className="confirm" role="alertdialog" aria-modal="true" aria-label={title}>
        <button type="button" className="confirm__close" onClick={onCancel} aria-label="Fechar">
          <X size={18} />
        </button>
        <span
          className={isPrimary ? 'confirm__icon confirm__icon--primary' : 'confirm__icon'}
          aria-hidden="true"
        >
          {isPrimary ? <CheckCircle2 size={28} /> : <AlertCircle size={28} />}
        </span>
        <h2 className="confirm__title">{title}</h2>
        <p className="confirm__message">{message}</p>
        {children && <div className="confirm__body">{children}</div>}
        <div className="confirm__actions">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={confirmVariant}
            onClick={onConfirm}
            loading={loading}
            disabled={confirmDisabled}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
