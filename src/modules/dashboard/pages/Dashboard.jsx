import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Leaf,
  Package,
  Plus,
  RefreshCw,
  Truck,
} from 'lucide-react';
import {
  AppLayout,
  Button,
  DataTable,
  EmptyState,
  Loading,
  PageHeader,
  StatCard,
  StatusBadge,
} from '../../../shared/components';
import { useDashboard } from '../hooks/useDashboard.js';
import '../styles/Dashboard.css';

const COLUNAS_COLETAS_RECENTES = [
  {
    key: 'material',
    header: 'Material',
    render: (row) => <span className="dd-table-material">{row.material}</span>,
  },
  {
    key: 'dataFormatada',
    header: 'Data',
    render: (row) => <span className="dd-table-date">{row.dataFormatada}</span>,
  },
  {
    key: 'pontosTexto',
    header: 'Pontos',
    render: (row) => (
      <span
        className={
          row.pontosGerados
            ? 'dd-table-points dd-table-points--positive'
            : 'dd-table-points dd-table-points--empty'
        }
      >
        {row.pontosTexto}
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    render: (row) => <StatusBadge status={row.status} />,
  },
];

export function Dashboard() {
  const navigate = useNavigate();
  const {
    primeiroNome,
    pontos,
    concluidas,
    emAndamento,
    coletasRecentes,
    totalColetas,
    loading,
    error,
    recarregar,
  } = useDashboard();

  return (
    <AppLayout>
      <div className="doador-dashboard">
        <PageHeader
          eyebrow="Doador"
          title={`Olá, ${primeiroNome}!`}
          subtitle="Quanto mais você recicla, mais pontos acumula e mais recompensas conquista!"
          actions={
            <div className="dd-header-actions">
              <Button
                variant="secondary"
                icon={<RefreshCw size={16} aria-hidden="true" />}
                onClick={recarregar}
                disabled={loading}
              >
                Atualizar
              </Button>
              <Button
                variant="primary"
                onClick={() => navigate('/agendar-doacao')}
              >
                + Nova coleta
              </Button>
            </div>
          }
        />

        {error && (
          <div className="dd-error-banner" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{error}</span>
            <Button variant="secondary" onClick={recarregar}>
              Tentar novamente
            </Button>
          </div>
        )}

        {loading ? (
          <Loading what="painel" />
        ) : (
          <>
            <section className="dd-stats-grid" aria-label="Resumo do doador">
              <div className="dd-stat-item dd-stat-item--pontos">
                <StatCard
                  icon={<Leaf size={20} />}
                  label="Pontos"
                  value={String(pontos)}
                  tone="purple"
                />
              </div>
              <div className="dd-stat-item dd-stat-item--concluidas">
                <StatCard
                  icon={<Package size={20} />}
                  label="Concluídas"
                  value={String(concluidas)}
                  tone="green"
                />
              </div>
              <div className="dd-stat-item dd-stat-item--andamento">
                <StatCard
                  icon={<Truck size={20} />}
                  label="Em andamento"
                  value={String(emAndamento)}
                  tone="yellow"
                />
              </div>
            </section>

            <section className="dd-recent-section" aria-labelledby="dd-recent-title">
              <div className="dd-recent-header">
                <h2 id="dd-recent-title" className="dd-recent-title">
                  Minhas coletas recentes
                </h2>
              </div>

              {coletasRecentes.length === 0 ? (
                <EmptyState
                  icon={<Package size={28} />}
                  title="Cadastre a primeira coleta e ganhe pontos."
                  action={
                    <Button
                      variant="primary"
                      icon={<Plus size={16} aria-hidden="true" />}
                      onClick={() => navigate('/agendar-doacao')}
                    >
                      Agendar coleta
                    </Button>
                  }
                />
              ) : (
                <DataTable
                  columns={COLUNAS_COLETAS_RECENTES}
                  rows={coletasRecentes}
                  rowKey="id"
                  total={totalColetas}
                  itemLabel="doações"
                />
              )}
            </section>
          </>
        )}
      </div>
    </AppLayout>
  );
}
