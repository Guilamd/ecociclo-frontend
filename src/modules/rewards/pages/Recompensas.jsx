import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Gift, RefreshCw, Search } from "lucide-react";
import {
  AppLayout,
  Button,
  ConfirmDialog,
  EmptyState,
  Input,
  Loading,
  PageHeader,
  Tabs,
} from "../../../shared/components";
import { CardPontos } from "../components/CardPontos";
import { CardRecompensa } from "../components/CardRecompensa";
import { useRecompensas } from "../hooks/useRecompensas";
import "../styles/Recompensas.css";

export default function Recompensas() {
  const navigate = useNavigate();
  const [paraResgatar, setParaResgatar] = useState(null);
  const {
    pontosAtuais,
    recompensas,
    recompensasFiltradas,
    contagens,
    proximaRecompensa,
    busca,
    setBusca,
    filtro,
    setFiltro,
    loading,
    error,
    resgatandoId,
    favoritas,
    alternarFavorita,
    resgatar,
    recarregar,
    formatarNumero,
  } = useRecompensas();

  const confirmarResgate = async () => {
    const sucesso = await resgatar(paraResgatar);
    if (sucesso) setParaResgatar(null);
  };

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Recompensas / Disponíveis"
        title="Benefícios Eco"
        actions={
          <Button
            variant="secondary"
            icon={<RefreshCw size={16} />}
            onClick={recarregar}
          >
            Atualizar
          </Button>
        }
      />

      <CardPontos
        pontosAtuais={pontosAtuais}
        proximaRecompensa={proximaRecompensa}
        temRecompensas={recompensas.length > 0}
        formatarNumero={formatarNumero}
        aoReciclar={() => navigate("/agendar-doacao")}
      />

      <div className="recompensas-conteudo">
        <div className="recompensas-filtros">
          <Tabs
            tabs={[
              { id: "todas", label: "Todas", count: contagens.todas },
              { id: "disponiveis", label: "Disponíveis", count: contagens.disponiveis },
              { id: "favoritas", label: "Favoritas", count: contagens.favoritas },
            ]}
            active={filtro}
            onChange={setFiltro}
          />
          <Input
            id="recompensas-busca"
            name="buscaRecompensas"
            icon={<Search size={16} />}
            placeholder="Buscar recompensas"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            aria-label="Buscar recompensas"
          />
        </div>

        {loading ? (
          <Loading what="recompensas" />
        ) : error && recompensas.length === 0 ? (
          <EmptyState
            icon={<Gift size={24} />}
            title="Não foi possível carregar as recompensas"
            description={error}
            action={
              <Button variant="secondary" onClick={recarregar}>
                Tentar novamente
              </Button>
            }
          />
        ) : recompensasFiltradas.length === 0 ? (
          <EmptyState
            icon={<Gift size={24} />}
            title={
              recompensas.length === 0
                ? "Nenhuma recompensa disponível"
                : "Nenhum resultado para a busca ou filtro"
            }
            description={
              recompensas.length === 0
                ? "Novas recompensas aparecerão aqui quando forem cadastradas."
                : "Tente outro nome ou selecione outro filtro."
            }
          />
        ) : (
          <div className="recompensas-grid">
            {recompensasFiltradas.map((recompensa) => (
              <CardRecompensa
                key={recompensa.id}
                recompensa={recompensa}
                pontosAtuais={pontosAtuais}
                favorita={favoritas.has(String(recompensa.id))}
                resgatando={resgatandoId === String(recompensa.id)}
                formatarNumero={formatarNumero}
                aoFavoritar={alternarFavorita}
                aoSolicitarResgate={setParaResgatar}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!paraResgatar}
        title="Confirmar resgate"
        message={`Resgatar ${paraResgatar?.nome} por ${formatarNumero(paraResgatar?.custoPontos)} pontos?`}
        confirmLabel="Sim, resgatar"
        cancelLabel="Cancelar"
        loading={!!resgatandoId}
        onConfirm={confirmarResgate}
        onCancel={() => {
          if (!resgatandoId) setParaResgatar(null);
        }}
      />
    </AppLayout>
  );
}
