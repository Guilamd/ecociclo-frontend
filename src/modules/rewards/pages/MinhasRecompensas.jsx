import { useNavigate } from "react-router-dom";
import { ChevronRight, Gift, RefreshCw, Search } from "lucide-react";
import {
  AppLayout,
  Button,
  EmptyState,
  Input,
  Loading,
  PageHeader,
  Select,
  StatusBadge,
  Tabs,
} from "../../../shared/components";
import { useMinhasRecompensas } from "../hooks/useMinhasRecompensas";
import "../styles/MinhasRecompensas.css";

export default function MinhasRecompensas() {
  const navigate = useNavigate();
  const {
    resgates,
    resgatesFiltrados,
    contagens,
    abaAtiva,
    setAbaAtiva,
    busca,
    setBusca,
    ordenacao,
    setOrdenacao,
    loading,
    error,
    recarregar,
    limparFiltros,
    formatarPontos,
  } = useMinhasRecompensas();

  const abrirDetalhes = (resgate) => {
    const params = new URLSearchParams();
    if (resgate.recompensaId) params.set("id", String(resgate.recompensaId));
    if (resgate.id) params.set("resgateId", String(resgate.id));
    const query = params.toString();

    navigate(query ? `/detalhes-recompensas?${query}` : "/detalhes-recompensas", {
      state: { resgate },
    });
  };

  const handleCardKeyDown = (event, resgate) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      abrirDetalhes(resgate);
    }
  };

  let conteudo;
  if (loading) {
    conteudo = <Loading what="resgates" />;
  } else if (error) {
    conteudo = (
      <EmptyState
        icon={<Gift size={24} />}
        title="Não foi possível carregar suas recompensas"
        description={error}
        action={
          <Button variant="secondary" onClick={recarregar}>
            Tentar novamente
          </Button>
        }
      />
    );
  } else if (resgates.length === 0) {
    conteudo = (
      <EmptyState
        icon={<Gift size={24} />}
        title="Você ainda não resgatou nenhuma recompensa"
        description="Troque seus pontos no catálogo de recompensas e acompanhe suas retiradas por aqui."
        action={
          <Button onClick={() => navigate("/recompensas")}>
            Ver recompensas
          </Button>
        }
      />
    );
  } else if (resgatesFiltrados.length === 0) {
    conteudo = (
      <EmptyState
        icon={<Gift size={24} />}
        title="Nenhum resgate encontrado"
        description="Tente limpar a busca ou selecionar outra aba de status."
        action={
          <Button variant="secondary" onClick={limparFiltros}>
            Limpar filtros
          </Button>
        }
      />
    );
  } else {
    conteudo = (
      <div className="mr-lista">
        {resgatesFiltrados.map((resgate) => {
          const pendente = resgate.status === "PENDENTE";
          return (
            <article
              key={resgate.id || `${resgate.recompensaId}-${resgate.dataRaw}`}
              className="mr-card"
              role="button"
              tabIndex={0}
              aria-label={`Ver detalhes de ${resgate.recompensaNome}`}
              onClick={() => abrirDetalhes(resgate)}
              onKeyDown={(event) => handleCardKeyDown(event, resgate)}
            >
              <span
                className={`mr-card__icone ${pendente ? "mr-card__icone--pendente" : "mr-card__icone--neutro"}`}
                aria-hidden="true"
              >
                <Gift size={20} />
              </span>

              <div className="mr-card__info">
                <h2 className="mr-card__nome">{resgate.recompensaNome}</h2>
                <p className="mr-card__meta">
                  Resgatada em {resgate.data} · {formatarPontos(resgate.pontosGastos)} pontos
                </p>
              </div>

              <div className="mr-card__acoes">
                <StatusBadge status={resgate.status}>{resgate.statusLabel}</StatusBadge>
                {pendente ? (
                  <span className="mr-card__cta" aria-hidden="true">
                    Ver como usar
                  </span>
                ) : (
                  <ChevronRight size={18} className="mr-card__chevron" aria-hidden="true" />
                )}
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Recompensas / Minhas recompensas"
        title="Minhas recompensas"
        subtitle="Veja o que você já resgatou e o que ainda pode usar."
        actions={
          <Button variant="secondary" icon={<RefreshCw size={16} />} onClick={recarregar}>
            Atualizar
          </Button>
        }
      />

      {!loading && !error && resgates.length > 0 && (
        <div className="mr-filtros">
          <Tabs
            tabs={[
              { id: "todas", label: "Todas", count: contagens.todas },
              { id: "PENDENTE", label: "Aguardando retirada", count: contagens.PENDENTE },
              { id: "CONCLUIDO", label: "Retiradas", count: contagens.CONCLUIDO },
              { id: "CANCELADO", label: "Canceladas", count: contagens.CANCELADO },
            ]}
            active={abaAtiva}
            onChange={setAbaAtiva}
          />

          <div className="mr-controles">
            <Input
              id="mr-busca"
              icon={<Search size={16} />}
              placeholder="Buscar nas minhas recompensas"
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
              aria-label="Buscar nas minhas recompensas"
            />
            <Select
              id="mr-ordenacao"
              value={ordenacao}
              onChange={(event) => setOrdenacao(event.target.value)}
              aria-label="Ordenar resgates"
            >
              <option value="recentes">Mais recentes</option>
              <option value="antigas">Mais antigas</option>
            </Select>
          </div>
        </div>
      )}

      {conteudo}
    </AppLayout>
  );
}
