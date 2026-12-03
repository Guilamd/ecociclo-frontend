import {
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Search,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import {
  AppLayout,
  ConfirmDialog,
  DataTable,
  EmptyState,
  FormField,
  Input,
  PageHeader,
  StatCard,
  StatusBadge,
  Tabs,
  Textarea,
} from '../../../shared/components';
import { ColetorDetalhesModal } from '../components/ColetorDetalhesModal';
import { TransporteIcone } from '../components/TransporteIcone';
import { gerarIniciais, useValidarColetores } from '../hooks/useValidarColetores';
import '../styles/ValidarColetores.css';

function renderEmptyState(aba, busca) {
  const semBusca = !busca.trim();

  if (aba === 'pendentes' && semBusca) {
    return (
      <EmptyState
        icon={<CheckCircle2 size={24} />}
        title="Nenhum pedido pendente no momento."
        description="Todos os cadastros de coletores já foram analisados."
      />
    );
  }

  if (aba === 'processados' && semBusca) {
    return (
      <EmptyState
        icon={<Users size={24} />}
        title="Nenhum coletor processado ainda"
        description="Os coletores aprovados ou recusados aparecerão nesta aba."
      />
    );
  }

  return (
    <EmptyState
      icon={<Users size={24} />}
      title="Nenhum coletor encontrado"
      description="Tente outro termo de busca ou altere a aba selecionada."
    />
  );
}

export default function ValidarColetores() {
  const {
    coletoresFiltrados,
    aba,
    setAba,
    busca,
    setBusca,
    contagens,
    selecionado,
    paraAprovar,
    paraRecusar,
    motivoRecusa,
    setMotivoRecusa,
    abrirDetalhes,
    fecharDetalhes,
    solicitarAprovacao,
    cancelarAprovacao,
    confirmarAprovacao,
    solicitarRecusa,
    cancelarRecusa,
    confirmarRecusa,
  } = useValidarColetores();

  const abas = [
    { id: 'pendentes', label: 'Pendentes', count: contagens.pendentes },
    { id: 'processados', label: 'Processados', count: contagens.processados },
    { id: 'todos', label: 'Todos', count: contagens.total },
  ];

  const colunas = [
    {
      key: 'coletor',
      header: 'Coletor',
      render: (coletor) => (
        <div className="vc-coletor-celula">
          <span className="vc-avatar" aria-hidden="true">
            {gerarIniciais(coletor.nome)}
          </span>
          <div className="vc-coletor-info">
            <span className="vc-coletor-nome">{coletor.nome}</span>
            <span className="vc-coletor-email">{coletor.email}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'transporte',
      header: 'Transporte',
      render: (coletor) => (
        <span className="vc-transporte-celula">
          <TransporteIcone transporte={coletor.transporte} size={16} />
          <span>{coletor.transporte}</span>
        </span>
      ),
    },
    {
      key: 'regioes',
      header: 'Regiões',
      render: (coletor) => (
        <div className="vc-regioes-celula">
          {coletor.regioes.slice(0, 2).map((regiao) => (
            <span key={regiao} className="vc-tag">
              {regiao}
            </span>
          ))}
          {coletor.regioes.length > 2 && (
            <span className="vc-tag vc-tag--mais">
              +{coletor.regioes.length - 2}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'dataPedido',
      header: 'Pedido em',
    },
    {
      key: 'status',
      header: 'Status',
      render: (coletor) => <StatusBadge status={coletor.status} />,
    },
    {
      key: 'detalhes',
      header: 'Detalhes',
      render: (coletor) => (
        <button
          type="button"
          className="vc-icon-btn vc-icon-btn--details"
          aria-label={`Ver detalhes de ${coletor.nome}`}
          onClick={() => abrirDetalhes(coletor)}
        >
          <Eye size={16} aria-hidden="true" />
        </button>
      ),
    },
    {
      key: 'acoes',
      header: 'Ações',
      render: (coletor) =>
        coletor.status === 'pendente' ? (
          <div className="vc-acoes-celula">
            <button
              type="button"
              className="vc-icon-btn vc-icon-btn--approve"
              aria-label={`Aprovar ${coletor.nome}`}
              onClick={() => solicitarAprovacao(coletor)}
            >
              <Check size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="vc-icon-btn vc-icon-btn--reject"
              aria-label={`Recusar ${coletor.nome}`}
              onClick={() => solicitarRecusa(coletor)}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <span className="vc-processado-label">Processado</span>
        ),
    },
  ];

  return (
    <AppLayout>
      <div className="vc-screen">
        <PageHeader
          eyebrow="Administração"
          title="Validar coletores"
          subtitle="Analise e aprove os pedidos de cadastro de novos coletores."
        />

        <section
          className="vc-stats"
          aria-label="Indicadores de validação de coletores"
        >
          <StatCard
            icon={<Clock size={20} />}
            value={contagens.pendentes}
            label="Pendentes"
            tone="yellow"
            highlight={contagens.pendentes > 0}
          />
          <StatCard
            icon={<UserCheck size={20} />}
            value={contagens.aprovados}
            label="Aprovados"
            tone="green"
          />
          <StatCard
            icon={<UserX size={20} />}
            value={contagens.recusados}
            label="Recusados"
            tone="red"
          />
        </section>

        <section className="vc-controles">
          <Tabs tabs={abas} active={aba} onChange={setAba} />
          <div className="vc-busca">
            <Input
              icon={<Search size={16} />}
              placeholder="Buscar por nome, e-mail, CPF ou região"
              aria-label="Buscar coletores"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
        </section>

        {coletoresFiltrados.length === 0 ? (
          renderEmptyState(aba, busca)
        ) : (
          <DataTable
            columns={colunas}
            rows={coletoresFiltrados}
            total={coletoresFiltrados.length}
            itemLabel="coletores"
          />
        )}
      </div>

      <ColetorDetalhesModal
        open={!!selecionado}
        coletor={selecionado}
        onClose={fecharDetalhes}
        onAprovar={solicitarAprovacao}
        onRecusar={solicitarRecusa}
      />

      <ConfirmDialog
        open={!!paraAprovar}
        title="Aprovar coletor"
        message={
          <>
            Tem certeza que deseja aprovar{' '}
            <strong>{paraAprovar?.nome}</strong> como Coletor Licenciado?
          </>
        }
        confirmLabel="Sim, aprovar"
        cancelLabel="Voltar"
        confirmVariant="primary"
        onConfirm={confirmarAprovacao}
        onCancel={cancelarAprovacao}
      />

      <ConfirmDialog
        open={!!paraRecusar}
        title="Recusar coletor"
        message={
          <>
            Informe o motivo para recusar o pedido de{' '}
            <strong>{paraRecusar?.nome}</strong>.
          </>
        }
        confirmLabel="Sim, recusar"
        cancelLabel="Voltar"
        confirmVariant="danger"
        confirmDisabled={!motivoRecusa.trim()}
        onConfirm={confirmarRecusa}
        onCancel={cancelarRecusa}
      >
        <FormField label="Motivo da recusa" id="vc-motivo-recusa" required>
          <Textarea
            id="vc-motivo-recusa"
            placeholder="Ex: Foto do documento ilegível. Por favor, reenvie uma imagem mais nítida."
            value={motivoRecusa}
            onChange={(e) => setMotivoRecusa(e.target.value)}
            rows={3}
          />
        </FormField>
      </ConfirmDialog>
    </AppLayout>
  );
}
