import { useEffect } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { Button } from '../Button/Button';
import './ConfirmDialog.css';

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Sim, confirmar',
  cancelLabel = 'Voltar',
  onConfirm,
  onCancel,
  loading = false,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onCancel();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-overlay">
      <div className="confirm" role="alertdialog" aria-modal="true" aria-label={title}>
        <button type="button" className="confirm__close" onClick={onCancel} aria-label="Fechar">
          <X size={18} />
        </button>
        <span className="confirm__icon" aria-hidden="true">
          <AlertCircle size={28} />
        </span>
        <h2 className="confirm__title">{title}</h2>
        <p className="confirm__message">{message}</p>
        <div className="confirm__actions">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
