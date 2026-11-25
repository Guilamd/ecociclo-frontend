import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, Eye, Package, Plus, RefreshCw, Search, Truck, X } from "lucide-react";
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
  StatusBadge,
} from "../../../shared/components";
import { useHistoricoDoador } from "../hooks/useHistoricoDoador";
import { FILTROS_PERIODO, FILTROS_STATUS, podeCancelar } from "../utils/historico";
import "../styles/Historico.css";

export default function Historico() {
  const navigate = useNavigate();
  const [paraCancelar, setParaCancelar] = useState(null);
  const {
    coletas,
    coletasFiltradas,
    contagens,
    filtros,
    setFiltros,
    carregando,
    erro,
    acaoEmAndamentoId,
    cancelar,
    recarregar,
  } = useHistoricoDoador();

  const alterarFiltro = (campo) => (e) => setFiltros((f) => ({ ...f, [campo]: e.target.value }));

  const confirmarCancelamento = async () => {
    const ok = await cancelar(paraCancelar.id);
    if (ok) setParaCancelar(null);
  };

  const colunas = [
    {
      key: "material",
      header: "Material",
      render: (c) => (
        <div className="hist-celula">
          <strong>{c.doacao.nome}</strong>
          {c.doacao.peso != null && <span>{Number(c.doacao.peso).toLocaleString("pt-BR")} kg</span>}
        </div>
      ),
    },
    {
      key: "data",
      header: "Data",
      render: (c) => (
        <div className="hist-celula">
          <strong>{c.data}</strong>
          <span>{c.horario}</span>
        </div>
      ),
    },
    { key: "pontos", header: "Pontos", render: (c) => (c.pontosGerados > 0 ? `+${c.pontosGerados}` : "—") },
    { key: "status", header: "Status", render: (c) => <StatusBadge status={c.status} /> },
    {
      key: "acoes",
      header: "Ações",
      render: (c) => (
        <div className="hist-acoes">
          <Button
            variant="ghost"
            icon={<Eye size={16} />}
            onClick={() => navigate(`/detalhes-coleta?id=${c.id}`)}
          >
            Detalhes
          </Button>
          <Button
            variant="ghost"
            className="hist-cancelar"
            icon={<X size={16} />}
            disabled={!podeCancelar(c.status)}
            onClick={() => setParaCancelar(c)}
          >
            Cancelar
          </Button>
        </div>
      ),
    },
  ];

  const novaColeta = (
    <Button icon={<Plus size={16} />} onClick={() => navigate("/agendar-doacao")}>
      Nova coleta
    </Button>
  );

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
        title="Você ainda não agendou nenhuma coleta"
        description="Agende a primeira coleta e ganhe pontos para trocar por recompensas."
        action={
          <Button icon={<Plus size={16} />} onClick={() => navigate("/agendar-doacao")}>
            Agendar coleta
          </Button>
        }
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
        subtitle="Acompanhe suas coletas agendadas, concluídas e canceladas."
        actions={
          <>
            <Button variant="secondary" icon={<RefreshCw size={16} />} onClick={recarregar}>
              Atualizar
            </Button>
            {novaColeta}
          </>
        }
      />

      <div className="hist-stats">
        <StatCard icon={<ClipboardList size={20} />} value={contagens.total} label="Total" tone="purple" />
        <StatCard icon={<Truck size={20} />} value={contagens.emAndamento} label="Em andamento" tone="yellow" />
        <StatCard icon={<Package size={20} />} value={contagens.coletadas} label="Coletadas" tone="green" />
        <StatCard icon={<X size={20} />} value={contagens.canceladas} label="Canceladas" tone="red" />
      </div>

      <div className="hist-filtros">
        <Input
          icon={<Search size={16} />}
          placeholder="Buscar por material ou endereço"
          value={filtros.busca}
          onChange={alterarFiltro("busca")}
          aria-label="Buscar por material ou endereço"
        />
        <Select value={filtros.status} onChange={alterarFiltro("status")} aria-label="Status">
          {FILTROS_STATUS.map((s) => (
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

      <ConfirmDialog
        open={!!paraCancelar}
        title="Cancelar coleta"
        message={
          <>
            Tem certeza que deseja cancelar a coleta de <strong>{paraCancelar?.doacao.nome}</strong> do dia{" "}
            {paraCancelar?.data}?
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
