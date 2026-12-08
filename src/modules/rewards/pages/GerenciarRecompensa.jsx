import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CircleCheck, Gift, Package, Pencil, Plus, RefreshCw, Search, Star, Trash2 } from "lucide-react";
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
  Tabs,
} from "../../../shared/components";
import { RecompensaFormModal } from "../components/RecompensaFormModal";
import { useGerenciarRecompensa } from "../hooks/useGerenciarRecompensa";
import { useRecompensasRetirada } from "../hooks/useRecompensasRetirada";
import "../styles/GerenciarRecompensa.css";

const ABAS = ["catalogo", "retirada", "retiradas"];

const colunasResgate = [
  { key: "doadorNome", header: "Doador" },
  { key: "recompensaNome", header: "Recompensa" },
  { key: "data", header: "Data" },
  { key: "pontosGastos", header: "Pontos", render: (r) => `${r.pontosGastos} pontos` },
];

export default function GerenciarRecompensa() {
  const [searchParams, setSearchParams] = useSearchParams();
  const abaParam = searchParams.get("aba");
  const aba = ABAS.includes(abaParam) ? abaParam : "catalogo";

  const [busca, setBusca] = useState("");
  const [situacao, setSituacao] = useState("todas");
  const [paraExcluir, setParaExcluir] = useState(null);
  const [paraConfirmar, setParaConfirmar] = useState(null);

  const {
    recompensas,
    modalAberto,
    form,
    setForm,
    erros,
    editandoId,
    abrirModal,
    fecharModal,
    handleSalvar,
    handleDeletar,
    handleFoto,
    removerFoto,
    recarregar,
    carregando,
    salvando,
    removendoId,
    erro,
  } = useGerenciarRecompensa();

  const {
    pendentes,
    retiradas,
    contagens,
    loading: carregandoResgates,
    confirmandoId,
    confirmarRetirada,
    recarregar: recarregarResgates,
  } = useRecompensasRetirada();

  const disponiveis = recompensas.filter((r) => r.estoque > 0).length;

  const catalogo = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return recompensas.filter((r) => {
      if (termo && !r.nome.toLowerCase().includes(termo)) return false;
      if (situacao === "disponiveis") return r.estoque > 0;
      if (situacao === "sem-estoque") return r.estoque <= 0;
      return true;
    });
  }, [recompensas, busca, situacao]);

  const trocarAba = (id) => setSearchParams(id === "catalogo" ? {} : { aba: id }, { replace: true });

  const atualizar = () => {
    recarregar();
    recarregarResgates();
  };

  const excluir = async () => {
    const ok = await handleDeletar(paraExcluir.id);
    if (ok) setParaExcluir(null);
  };

  const confirmar = async () => {
    const ok = await confirmarRetirada(paraConfirmar.id);
    if (ok) setParaConfirmar(null);
  };

  const colunasPendentes = [
    ...colunasResgate,
    {
      key: "acao",
      header: "",
      render: (r) => (
        <Button variant="secondary" onClick={() => setParaConfirmar(r)}>
          Confirmar retirada
        </Button>
      ),
    },
  ];

  const colunasRetiradas = [
    ...colunasResgate,
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status}>Retirada</StatusBadge> },
  ];

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Recompensas"
        title="Gerenciar recompensas"
        subtitle="Cadastre os brindes e confirme as retiradas dos doadores."
        actions={
          <>
            <Button variant="secondary" icon={<RefreshCw size={16} />} onClick={atualizar}>
              Atualizar
            </Button>
            <Button icon={<Plus size={16} />} onClick={() => abrirModal()}>
              Nova recompensa
            </Button>
          </>
        }
      />

      <div className="gr-stats">
        <StatCard icon={<Gift size={20} />} value={recompensas.length} label="Recompensas" tone="green" />
        <StatCard icon={<CircleCheck size={20} />} value={disponiveis} label="Disponíveis" tone="blue" />
        <StatCard icon={<Package size={20} />} value={contagens.total} label="Resgates pendentes" tone="green" />
        <StatCard icon={<Star size={20} />} value={contagens.pontos} label="Pontos bloqueados" tone="yellow" />
      </div>

      <Tabs
        tabs={[
          { id: "catalogo", label: "Catálogo", count: recompensas.length },
          { id: "retirada", label: "Para retirada", count: pendentes.length },
          { id: "retiradas", label: "Já retiradas", count: retiradas.length },
        ]}
        active={aba}
        onChange={trocarAba}
      />

      <div className="gr-conteudo">
        {aba === "catalogo" && (
          <>
            <div className="gr-filtros">
              <Input
                icon={<Search size={16} />}
                placeholder="Buscar recompensas"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                aria-label="Buscar recompensas"
              />
              <Select value={situacao} onChange={(e) => setSituacao(e.target.value)} aria-label="Situação">
                <option value="todas">Todas as situações</option>
                <option value="disponiveis">Disponíveis</option>
                <option value="sem-estoque">Sem estoque</option>
              </Select>
            </div>

            {carregando ? (
              <Loading what="recompensas" />
            ) : erro && recompensas.length === 0 ? (
              <EmptyState
                icon={<Gift size={24} />}
                title="Não foi possível carregar as recompensas"
                description={erro}
                action={<Button variant="secondary" onClick={recarregar}>Tentar novamente</Button>}
              />
            ) : catalogo.length === 0 ? (
              <EmptyState
                icon={<Gift size={24} />}
                title={recompensas.length === 0 ? "Nenhuma recompensa cadastrada" : "Nenhuma recompensa encontrada"}
                description={
                  recompensas.length === 0
                    ? "Cadastre o primeiro brinde para os doadores trocarem por pontos."
                    : "Tente outra busca ou situação."
                }
                action={
                  recompensas.length === 0 && (
                    <Button icon={<Plus size={16} />} onClick={() => abrirModal()}>
                      Nova recompensa
                    </Button>
                  )
                }
              />
            ) : (
              <div className="gr-grid">
                {catalogo.map((r) => (
                  <article key={r.id} className="gr-card">
                    <div className="gr-card__topo">
                      {r.foto ? (
                        <img src={r.foto} alt="" className="gr-card__foto" />
                      ) : (
                        <span className="gr-card__icone" aria-hidden="true">
                          <Gift size={20} />
                        </span>
                      )}
                      <StatusBadge status={r.estoque > 0 ? "DISPONIVEL" : "SEM_ESTOQUE"} />
                    </div>
                    <h3 className="gr-card__nome">{r.nome}</h3>
                    <p className="gr-card__descricao">{r.descricao}</p>
                    <p className="gr-card__info">
                      <strong>{r.pontos} pontos</strong> · {r.estoque} em estoque
                    </p>
                    <div className="gr-card__acoes">
                      <Button variant="secondary" icon={<Pencil size={16} />} onClick={() => abrirModal(r)}>
                        Editar
                      </Button>
                      <Button
                        variant="ghost"
                        className="gr-card__excluir"
                        icon={<Trash2 size={16} />}
                        onClick={() => setParaExcluir(r)}
                      >
                        Excluir
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {aba === "retirada" &&
          (carregandoResgates ? (
            <Loading what="retiradas" />
          ) : (
            <DataTable
              columns={colunasPendentes}
              rows={pendentes}
              itemLabel="retiradas"
              emptyMessage="Nenhuma retirada aguardando confirmação."
            />
          ))}

        {aba === "retiradas" &&
          (carregandoResgates ? (
            <Loading what="retiradas" />
          ) : (
            <DataTable
              columns={colunasRetiradas}
              rows={retiradas}
              itemLabel="retiradas"
              emptyMessage="Nenhuma recompensa retirada ainda."
            />
          ))}
      </div>

      <RecompensaFormModal
        open={modalAberto}
        editando={!!editandoId}
        form={form}
        setForm={setForm}
        erros={erros}
        salvando={salvando}
        onClose={fecharModal}
        onSalvar={handleSalvar}
        onFoto={handleFoto}
        onRemoverFoto={removerFoto}
      />

      <ConfirmDialog
        open={!!paraExcluir}
        title="Excluir recompensa"
        message={
          <>
            Tem certeza que deseja excluir a recompensa <strong>{paraExcluir?.nome}</strong>?
          </>
        }
        confirmLabel="Sim, excluir"
        loading={removendoId === paraExcluir?.id}
        onConfirm={excluir}
        onCancel={() => setParaExcluir(null)}
      />

      <ConfirmDialog
        open={!!paraConfirmar}
        title="Confirmar retirada"
        message={
          <>
            Confirmar que <strong>{paraConfirmar?.doadorNome}</strong> retirou{" "}
            <strong>{paraConfirmar?.recompensaNome}</strong>?
          </>
        }
        confirmLabel="Sim, confirmar"
        loading={confirmandoId === paraConfirmar?.id}
        onConfirm={confirmar}
        onCancel={() => setParaConfirmar(null)}
      />
    </AppLayout>
  );
}
