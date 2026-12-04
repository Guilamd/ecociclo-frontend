import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, ClipboardList, MoreHorizontal, Navigation, Package, Phone, RefreshCw, Search, Star, Truck, X } from "lucide-react";
import {
  AppLayout,
  Button,
  ConfirmDialog,
  DataTable,
  EmptyState,
  Input,
  Loading,
  Modal,
  PageHeader,
  Select,
  StatCard,
  StatusBadge,
} from "../../../shared/components";
import { useHistoricoColetor } from "../hooks/useHistoricoColetor";
import { FILTROS_PERIODO, FILTROS_STATUS, podeCancelar } from "../utils/historico";
import "../styles/MinhasColetas.css";

const formatarPeso = (peso) =>
  peso != null ? `${Number(peso).toLocaleString("pt-BR")} kg` : "Não informado";

export default function MinhasColetas() {
  const navigate = useNavigate();
  const [detalhe, setDetalhe] = useState(null);
  const [paraCancelar, setParaCancelar] = useState(null);
  const {
    coletas,
    coletasFiltradas,
    contagens,
    avaliacao,
    filtros,
    setFiltros,
    carregando,
    erro,
    acaoEmAndamentoId,
    cancelar,
    recarregar,
  } = useHistoricoColetor();

  const alterarFiltro = (campo) => (e) => setFiltros((f) => ({ ...f, [campo]: e.target.value }));
  const verDisponiveis = () => navigate("/coletas-disponiveis");

  const confirmarCancelamento = async () => {
    if (await cancelar(paraCancelar.id)) setParaCancelar(null);
  };

  const colunas = [
    {
      key: "material",
      header: "Material",
      render: (c) => (
        <div className="hc-celula">
          <strong>{c.doacao.nome}</strong>
          {c.doador?.nome && <span>Doador: {c.doador.nome}</span>}
        </div>
      ),
    },
    {
      key: "data",
      header: "Data",
      render: (c) => (
        <div className="hc-celula">
          <strong>{c.data}</strong>
          <span>{c.horario}</span>
        </div>
      ),
    },
    { key: "endereco", header: "Endereço", render: (c) => <span className="hc-endereco">{c.endereco.completo}</span> },
    { key: "status", header: "Status", render: (c) => <StatusBadge status={c.status} /> },
    {
      key: "detalhes",
      header: "Detalhes",
      render: (c) => (
        <Button variant="ghost" className="hc-detalhes" aria-label={`Detalhes de ${c.doacao.nome}`} onClick={() => setDetalhe(c)}>
          <MoreHorizontal size={18} />
        </Button>
      ),
    },
    {
      key: "acoes",
      header: "Ações",
      render: (c) => (
        <Button
          variant="ghost"
          className="hc-cancelar"
          icon={<X size={16} />}
          disabled={!podeCancelar(c.status)}
          onClick={() => setParaCancelar(c)}
        >
          Cancelar
        </Button>
      ),
    },
  ];

  let conteudo;
  if (carregando) {
    conteudo = <Loading what="histórico" />;
  } else if (erro) {
    conteudo = (
      <EmptyState
        icon={<ClipboardList size={24} />}
        title="Não foi possível carregar o histórico"
        description={erro}
        action={<Button variant="secondary" onClick={recarregar}>Tentar novamente</Button>}
      />
    );
  } else if (coletas.length === 0) {
    conteudo = (
      <EmptyState
        icon={<Package size={24} />}
        title="Você ainda não aceitou nenhuma coleta"
        description="Veja os pedidos abertos na sua região e aceite o primeiro."
        action={<Button onClick={verDisponiveis}>Ver coletas disponíveis</Button>}
      />
    );
  } else {
    conteudo = (
      <DataTable
        columns={colunas}
        rows={coletasFiltradas}
        total={coletas.length}
        itemLabel="coletas"
        emptyMessage="Nenhuma coleta encontrada com esses filtros."
      />
    );
  }

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Coletas"
        title="Histórico de coletas"
        subtitle="Acompanhe o que já foi aceito, concluído ou cancelado no seu perfil."
        actions={
          <>
            <Button variant="secondary" icon={<RefreshCw size={16} />} onClick={recarregar}>
              Atualizar
            </Button>
            <Button onClick={verDisponiveis}>
              Ver coletas disponíveis <ChevronRight size={16} />
            </Button>
          </>
        }
      />

      <div className="hc-stats">
        <StatCard icon={<ClipboardList size={20} />} value={contagens.total} label="Total" tone="purple" />
        <StatCard icon={<Truck size={20} />} value={contagens.emAndamento} label="Em andamento" tone="yellow" />
        <StatCard icon={<Package size={20} />} value={contagens.coletadas} label="Coletadas" tone="green" />
        <StatCard icon={<X size={20} />} value={contagens.canceladas} label="Canceladas" tone="red" />
        <StatCard
          icon={<Star size={20} />}
          value={avaliacao != null ? avaliacao.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : "—"}
          label="Avaliação"
          tone="teal"
        />
      </div>

      <div className="hc-filtros">
        <Input
          icon={<Search size={16} />}
          placeholder="Buscar por material, doador ou endereço"
          value={filtros.busca}
          onChange={alterarFiltro("busca")}
          aria-label="Buscar por material, doador ou endereço"
        />
        <Select value={filtros.status} onChange={alterarFiltro("status")} aria-label="Status">
          {FILTROS_STATUS.filter((s) => s.valor !== "PENDENTE").map((s) => (
            <option key={s.valor} value={s.valor}>{s.label}</option>
          ))}
        </Select>
        <Select value={filtros.periodo} onChange={alterarFiltro("periodo")} aria-label="Período">
          {FILTROS_PERIODO.map((p) => (
            <option key={p.valor} value={p.valor}>{p.label}</option>
          ))}
        </Select>
      </div>

      {conteudo}

      <Modal
        open={!!detalhe}
        onClose={() => setDetalhe(null)}
        title={detalhe?.doacao.nome}
        subtitle={detalhe && `${detalhe.data} às ${detalhe.horario}`}
        size="sm"
        footer={
          detalhe && (
            <>
              <Button variant="secondary" onClick={() => setDetalhe(null)}>
                Fechar
              </Button>
              <Button
                icon={<Navigation size={16} />}
                onClick={() => {
                  const rua =
                    [detalhe.endereco.logradouro, detalhe.endereco.numero].filter(Boolean).join(", ") ||
                    detalhe.endereco.completo;
                  const bairro = [detalhe.endereco.bairro, detalhe.endereco.cidade].filter(Boolean).join(", ");
                  navigate("/visualizar-rota", {
                    state: {
                      destino: { rua, bairro },
                      contato: {
                        nome: detalhe.doador?.nome || "Doador",
                        telefone: detalhe.doador?.telefone || "",
                      },
                    },
                  });
                }}
              >
                Visualizar rota
              </Button>
            </>
          )
        }
      >
        {detalhe && (
          <dl className="hc-detalhe">
            <div>
              <dt>Status</dt>
              <dd><StatusBadge status={detalhe.status} /></dd>
            </div>
            <div>
              <dt>Endereço</dt>
              <dd>{detalhe.endereco.completo}</dd>
            </div>
            <div>
              <dt>Peso estimado</dt>
              <dd>{formatarPeso(detalhe.doacao.peso)}</dd>
            </div>
            <div>
              <dt>Doador</dt>
              <dd>
                {detalhe.doador?.nome || "Não informado"}
                {detalhe.doador?.telefone && (
                  <span className="hc-detalhe__telefone">
                    <Phone size={14} aria-hidden="true" /> {detalhe.doador.telefone}
                  </span>
                )}
              </dd>
            </div>
            {detalhe.observacoes && (
              <div>
                <dt>Observações</dt>
                <dd>{detalhe.observacoes}</dd>
              </div>
            )}
          </dl>
        )}
      </Modal>

      <ConfirmDialog
        open={!!paraCancelar}
        title="Cancelar coleta"
        message={
          <>
            Tem certeza que deseja cancelar a coleta de <strong>{paraCancelar?.doacao.nome}</strong> do dia{" "}
            {paraCancelar?.data}? Ela também será cancelada para o doador.
          </>
        }
        confirmLabel="Sim, cancelar"
        loading={acaoEmAndamentoId === paraCancelar?.id}
        onConfirm={confirmarCancelamento}
        onCancel={() => setParaCancelar(null)}
      />
    </AppLayout>
  );
}
