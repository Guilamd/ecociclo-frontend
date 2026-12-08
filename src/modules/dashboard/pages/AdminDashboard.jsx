import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ChevronRight,
  Gift,
  Package,
  Truck,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  AppLayout,
  Button,
  ConfirmDialog,
  EmptyState,
  Loading,
  PageHeader,
  StatCard,
} from '../../../shared/components';
import { useAdminDashboard } from '../hooks/useAdminDashboard';
import '../styles/AdminDashboard.css';

export default function AdminDashboard() {
  const {
    primeiroNome,
    totalAssociacoes,
    totalColetores,
    totalRecompensas,
    totalRetiradasPendentes,
    retiradasVisiveis,
    loading,
    error,
    paraConfirmar,
    confirmandoId,
    solicitarConfirmacao,
    cancelarConfirmacao,
    confirmarRetirada,
    recarregar,
  } = useAdminDashboard();

  const atalhos = [
    {
      id: 'associacoes',
      to: '/gerenciar-associacao',
      icon: <Users size={18} />,
      tone: 'blue',
      title: 'Associações',
      description: 'Cadastrar associações',
    },
    {
      id: 'recompensas',
      to: '/gerenciar-recompensa',
      icon: <Gift size={18} />,
      tone: 'green',
      title: 'Recompensas',
      description: 'Criar e manter os brindes',
    },
    {
      id: 'retiradas',
      to: '/gerenciar-recompensa?aba=retirada',
      icon: <Package size={18} />,
      tone: 'purple',
      title: 'Retiradas',
      description: 'Confirmar resgates',
      badge: totalRetiradasPendentes,
    },
    {
      id: 'validar-coletores',
      to: '/validar-coletores',
      icon: <UserCheck size={18} />,
      tone: 'green',
      title: 'Validar coletores',
      description: 'Aprovar ou recusar cadastros',
    },
  ];

  return (
    <AppLayout>
      <div className="admin-dashboard">
        <PageHeader
          eyebrow="Administrador"
          title={`Olá, ${primeiroNome}!`}
          subtitle="Acompanhe a plataforma e acesse os módulos de gestão."
        />

        {error && (
          <div className="ad-error-banner" role="alert">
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
            <section
              className="ad-stats-grid"
              aria-label="Resumo da plataforma"
            >
              <StatCard
                icon={<Users size={20} />}
                value={totalAssociacoes}
                label="Associações"
                tone="blue"
              />
              <StatCard
                icon={<Truck size={20} />}
                value={totalColetores}
                label="Coletores"
                tone="blue"
              />
              <StatCard
                icon={<Gift size={20} />}
                value={totalRecompensas}
                label="Recompensas"
                tone="green"
              />
              <StatCard
                icon={<Package size={20} />}
                value={totalRetiradasPendentes}
                label="Retiradas pendentes"
                tone="yellow"
                highlight
              />
            </section>

            <div className="ad-content-grid">
              <section
                className="ad-card ad-retiradas-card"
                aria-labelledby="ad-retiradas-title"
              >
                <header className="ad-card__header">
                  <h2 id="ad-retiradas-title" className="ad-card__title">
                    Retiradas aguardando confirmação
                  </h2>
                  <Link
                    to="/gerenciar-recompensa?aba=retirada"
                    className="ad-ver-todas"
                  >
                    Ver todas
                  </Link>
                </header>

                {retiradasVisiveis.length === 0 ? (
                  <div className="ad-retiradas-empty">
                    <EmptyState
                      icon={<Package size={24} />}
                      title="Nenhuma retirada aguardando confirmação"
                      description="Quando um doador resgatar uma recompensa, ela aparecerá aqui para confirmação."
                    />
                  </div>
                ) : (
                  <ul className="ad-retiradas-list">
                    {retiradasVisiveis.map((resgate) => (
                      <li key={resgate.id} className="ad-retirada-item">
                        <div className="ad-retirada-item__info">
                          <strong className="ad-retirada-item__recompensa">
                            {resgate.recompensaNome}
                          </strong>
                          <span className="ad-retirada-item__doador">
                            {resgate.doadorNome}
                          </span>
                        </div>

                        <span className="ad-retirada-item__data">
                          {resgate.dataFormatada}
                        </span>

                        <Button
                          variant="secondary"
                          className="ad-retirada-item__btn"
                          onClick={() => solicitarConfirmacao(resgate)}
                          disabled={confirmandoId === resgate.id}
                        >
                          Confirmar
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <aside
                className="ad-card ad-atalhos-card"
                aria-labelledby="ad-atalhos-title"
              >
                <header className="ad-card__header">
                  <h2 id="ad-atalhos-title" className="ad-card__title">
                    Atalhos
                  </h2>
                </header>

                <nav
                  className="ad-atalhos-list"
                  aria-label="Atalhos administrativos"
                >
                  {atalhos.map((atalho) => (
                    <Link
                      key={atalho.id}
                      to={atalho.to}
                      className="ad-atalho-item"
                    >
                      <span
                        className={`ad-atalho__icon ad-atalho__icon--${atalho.tone}`}
                        aria-hidden="true"
                      >
                        {atalho.icon}
                      </span>

                      <span className="ad-atalho__text">
                        <strong className="ad-atalho__title">
                          {atalho.title}
                        </strong>
                        <span className="ad-atalho__desc">
                          {atalho.description}
                        </span>
                      </span>

                      {atalho.badge !== undefined && (
                        <span
                          className="ad-atalho__badge"
                          aria-label={`${atalho.badge} retiradas pendentes`}
                        >
                          {atalho.badge}
                        </span>
                      )}

                      <ChevronRight
                        size={16}
                        className="ad-atalho__chevron"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </nav>
              </aside>
            </div>
          </>
        )}

        <ConfirmDialog
          open={!!paraConfirmar}
          title="Confirmar retirada"
          message={
            <>
              Confirmar que <strong>{paraConfirmar?.doadorNome}</strong> retirou{' '}
              <strong>{paraConfirmar?.recompensaNome}</strong>?
            </>
          }
          confirmLabel="Sim, confirmar"
          cancelLabel="Voltar"
          loading={confirmandoId === paraConfirmar?.id}
          onConfirm={confirmarRetirada}
          onCancel={cancelarConfirmacao}
        />
      </div>
    </AppLayout>
  );
}
