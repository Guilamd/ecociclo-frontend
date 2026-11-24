import { Loader2 } from 'lucide-react';
import './Loading.css';

export function Loading({ what }) {
  return (
    <div className="loading" role="status">
      <Loader2 size={28} className="loading__icon" aria-hidden="true" />
      <span>{what ? `Carregando ${what}...` : 'Carregando...'}</span>
    </div>
  );
}
