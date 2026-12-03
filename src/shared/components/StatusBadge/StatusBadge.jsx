import './StatusBadge.css';

const STATUS = {
  PENDENTE: { label: 'Pendente', tone: 'info' },
  CONFIRMADO: { label: 'Em andamento', tone: 'warning' },
  CONCLUIDO: { label: 'Coletada', tone: 'success' },
  CANCELADO: { label: 'Cancelada', tone: 'danger' },
  DISPONIVEL: { label: 'Disponível', tone: 'success' },
  SEM_ESTOQUE: { label: 'Sem estoque', tone: 'warning' },
  HOJE: { label: 'Hoje', tone: 'warning' },
  EM_BREVE: { label: 'Em breve', tone: 'neutral' },
  ATIVA: { label: 'Ativa', tone: 'success' },
  INATIVA: { label: 'Inativa', tone: 'neutral' },
  APROVADO: { label: 'Aprovado', tone: 'success' },
  RECUSADO: { label: 'Recusado', tone: 'danger' },
};

export function StatusBadge({ status, children }) {
  if (!status && !children) return null;
  const config = STATUS[String(status).toUpperCase()] ?? { label: status, tone: 'neutral' };
  return <span className={`badge badge--${config.tone}`}>{children ?? config.label}</span>;
}
