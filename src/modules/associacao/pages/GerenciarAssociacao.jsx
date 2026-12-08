import {
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import {
  AppLayout,
  Button,
  ConfirmDialog,
  DataTable,
  EmptyState,
  Input,
  Loading,
  PageHeader,
  Select,
  StatCard,
} from '../../../shared/components';
import { AssociacaoDetalhesModal } from '../components/AssociacaoDetalhesModal';
import { AssociacaoFormModal } from '../components/AssociacaoFormModal';
import {
  formatarCidadeUf,
  formatarCnpjExibicao,
  useGerenciarAssociacao,
} from '../hooks/useGerenciarAssociacao';
import '../styles/gerenciar-associacao.css';

export default function GerenciarAssociacao() {
  const {
    associacoes,
    associacoesFiltradas,
    associacoesPaginadas,
    coletoresDisponiveis,
    membros,
    associacaoDetalhes,
    modalAberto,
    detalhesAberto,
    form,
    erros,
    editandoId,
    carregando,
    carregandoDetalhes,
    salvando,
    removendoId,
    paraExcluir,
    atribuindo,
    coletorSelecionadoId,
    setColetorSelecionadoId,
    erro,
    busca,
    setBusca,
    situacao,
    setSituacao,
    pagina,
    totalPaginas,
    setPagina,
    stats,
    alterarCampo,
    alterarEndereco,
    abrirModal,
    fecharModal,
    abrirDetalhes,
    fecharDetalhes,
    handleSalvar,
    handleAtribuirColetor,
    solicitarExclusao,
    cancelarExclusao,
    confirmarExclusao,
    recarregar,
  } = useGerenciarAssociacao();

  const colunas = [
    {
      key: 'nome',
      header: 'Nome',
      render: (associacao) => <span className="ga-nome-celula">{associacao.nome}</span>,
    },
    {
      key: 'cnpj',
      header: 'CNPJ',
      render: (associacao) => formatarCnpjExibicao(associacao.cnpj),
    },
    {
      key: 'endereco',
      header: 'Endereço',
      render: (associacao) => {
        const ruaBairro = [associacao.endereco?.logradouro, associacao.endereco?.bairro]
          .filter(Boolean)
          .join(', ');
        return (
          <div className="ga-endereco-celula">
            {ruaBairro && <span className="ga-endereco-rua">{ruaBairro}</span>}
            <span className="ga-endereco-cidade">{formatarCidadeUf(associacao.endereco)}</span>
          </div>
        );
      },
    },
    {
      key: 'totalColetores',
      header: 'Coletores',
      render: (associacao) => (
        <span className="ga-coletores-celula">{associacao.totalColetores}</span>
      ),
    },
    {
      key: 'detalhes',
      header: 'Detalhes',
      render: (associacao) => (
        <button
          type="button"
          className="ga-icon-btn ga-icon-btn--details"
          aria-label={`Ver detalhes de ${associacao.nome}`}
          onClick={() => abrirDetalhes(associacao)}
        >
          <MoreHorizontal size={16} aria-hidden="true" />
        </button>
      ),
    },
    {
      key: 'acoes',
      header: 'Ações',
      render: (associacao) => (
        <div className="ga-acoes-celula">
          <button
            type="button"
            className="ga-icon-btn ga-icon-btn--delete"
            aria-label={`Excluir ${associacao.nome}`}
            onClick={() => solicitarExclusao(associacao)}
          >
            <Trash2 size={15} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ga-icon-btn ga-icon-btn--edit"
            aria-label={`Editar ${associacao.nome}`}
            onClick={() => abrirModal(associacao)}
          >
            <Pencil size={15} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  const totalColetoresEdicao = Math.max(
    Number(associacaoDetalhes?.totalColetores ?? 0),
    membros.length
  );

  return (
    <AppLayout>
      <div className="ga-screen">
        <PageHeader
          eyebrow="Associações"
          title="Gerenciar associações"
          subtitle="Crie, atualize e acompanhe as cooperativas e seus membros em um único lugar."
          actions={
            <>
              <Button
                variant="secondary"
                icon={<RefreshCw size={16} />}
                onClick={recarregar}
                disabled={carregando}
              >
                Atualizar
              </Button>
              <Button icon={<Plus size={16} />} onClick={() => abrirModal()}>
                Cadastrar associação
              </Button>
            </>
          }
        />

        <section className="ga-stats" aria-label="Indicadores de associações">
          <StatCard
            icon={<Building2 size={20} />}
            value={stats.totalAssociacoes}
            label="Associações"
            tone="green"
          />
          <StatCard
            icon={<Users size={20} />}
            value={stats.totalColetores}
            label="Coletores cadastrados"
            tone="blue"
          />
          <StatCard
            icon={<CheckCircle2 size={20} />}
            value={stats.associacoesAtivas}
            label="Associações ativas"
            tone="yellow"
          />
        </section>

        <section className="ga-filtros" aria-label="Filtros de busca">
          <Input
            icon={<Search size={16} />}
            placeholder="Buscar por nome, CNPJ ou endereço"
            aria-label="Buscar por nome, CNPJ ou endereço"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          <Select
            aria-label="Filtrar por situação"
            value={situacao}
            onChange={(e) => setSituacao(e.target.value)}
          >
            <option value="todas">Todas as situações</option>
            <option value="ativas">Ativas</option>
            <option value="inativas">Inativas</option>
          </Select>
        </section>

        {carregando ? (
          <Loading what="associações" />
        ) : erro && associacoes.length === 0 ? (
          <EmptyState
            icon={<Building2 size={24} />}
            title="Não foi possível carregar as associações"
            description={erro}
            action={
              <Button variant="secondary" onClick={recarregar}>
                Tentar novamente
              </Button>
            }
          />
        ) : associacoes.length === 0 ? (
          <EmptyState
            icon={<Building2 size={24} />}
            title="Nenhuma associação cadastrada"
            description="Cadastre a primeira associação para acompanhar cooperativas e seus coletores aqui."
            action={
              <Button icon={<Plus size={16} />} onClick={() => abrirModal()}>
                Cadastrar associação
              </Button>
            }
          />
        ) : associacoesFiltradas.length === 0 ? (
          <EmptyState
            icon={<Building2 size={24} />}
            title="Nenhuma associação encontrada"
            description="Tente outro termo de busca ou altere o filtro de situação."
          />
        ) : (
          <div className="ga-table-wrap">
            <DataTable
              columns={colunas}
              rows={associacoesPaginadas}
              total={associacoesFiltradas.length}
              itemLabel="associações"
            />

            {totalPaginas > 1 && (
              <nav className="ga-paginacao" aria-label="Paginação de associações">
                <button
                  type="button"
                  className="ga-paginacao__btn"
                  aria-label="Página anterior"
                  disabled={pagina <= 1}
                  onClick={() => setPagina(pagina - 1)}
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                <span className="ga-paginacao__info">
                  {pagina} de {totalPaginas}
                </span>
                <button
                  type="button"
                  className="ga-paginacao__btn"
                  aria-label="Próxima página"
                  disabled={pagina >= totalPaginas}
                  onClick={() => setPagina(pagina + 1)}
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </nav>
            )}
          </div>
        )}

        <AssociacaoFormModal
          open={modalAberto}
          editando={!!editandoId}
          form={form}
          erros={erros}
          salvando={salvando}
          onClose={fecharModal}
          onSalvar={handleSalvar}
          onChangeCampo={alterarCampo}
          onChangeEndereco={alterarEndereco}
          totalColetores={totalColetoresEdicao}
          totalMembros={membros.length}
          coletoresDisponiveis={coletoresDisponiveis}
          coletorSelecionadoId={coletorSelecionadoId}
          onSelectColetor={setColetorSelecionadoId}
          onVincularColetor={handleAtribuirColetor}
          atribuindo={atribuindo}
        />

        <AssociacaoDetalhesModal
          open={detalhesAberto}
          associacao={associacaoDetalhes}
          membros={membros}
          carregando={carregandoDetalhes}
          onClose={fecharDetalhes}
        />

        <ConfirmDialog
          open={!!paraExcluir}
          title="Excluir Associação"
          message={
            <>
              Tem certeza que deseja excluir a associação <strong>{paraExcluir?.nome}</strong>?
            </>
          }
          confirmLabel="Sim, excluir"
          cancelLabel="Voltar"
          loading={removendoId === paraExcluir?.id}
          onConfirm={confirmarExclusao}
          onCancel={cancelarExclusao}
        />
      </div>
    </AppLayout>
  );
}
