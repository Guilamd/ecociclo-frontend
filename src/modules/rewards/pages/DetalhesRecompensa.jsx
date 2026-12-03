import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, Gift, Info, Star } from "lucide-react";
import {
  AppLayout,
  Button,
  EmptyState,
  Loading,
  PageHeader,
  StatusBadge,
} from "../../../shared/components";
import { useDetalhesRecompensa } from "../hooks/useDetalhesRecompensa";
import "../styles/DetalhesRecompensa.css";

function descreverSituacao(status) {
  if (status === "CONCLUIDO") return "Retirada confirmada pela equipe.";
  if (status === "CANCELADO") return "Este resgate foi cancelado.";
  return "Aguardando retirada física e validação da equipe.";
}

export default function DetalhesRecompensa() {
  const navigate = useNavigate();
  const {
    recompensa,
    resgate,
    loading,
    error,
    naoEncontrada,
    recarregar,
    formatarPontos,
  } = useDetalhesRecompensa();
  const [imagemQuebradaUrl, setImagemQuebradaUrl] = useState("");
  const imagemQuebrada = Boolean(recompensa?.imagem) && imagemQuebradaUrl === recompensa.imagem;

  const voltar = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/minhas-recompensas");
  };

  if (loading) {
    return (
      <AppLayout>
        <Loading what="recompensa" />
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <EmptyState
          icon={<Gift size={24} />}
          title="Não foi possível carregar a recompensa"
          description={error}
          action={
            <div className="dr-empty-acoes">
              <Button variant="secondary" onClick={recarregar}>
                Tentar novamente
              </Button>
              <Button variant="ghost" icon={<ArrowLeft size={16} />} onClick={voltar}>
                Voltar
              </Button>
            </div>
          }
        />
      </AppLayout>
    );
  }

  if (naoEncontrada || !recompensa) {
    return (
      <AppLayout>
        <EmptyState
          icon={<Gift size={24} />}
          title="Recompensa não encontrada"
          description="Ela pode ter sido removida ou o link está incorreto."
          action={
            <Button variant="secondary" icon={<ArrowLeft size={16} />} onClick={voltar}>
              Voltar
            </Button>
          }
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader
        eyebrow="Recompensas / Detalhes da recompensa"
        title={recompensa.nome}
        subtitle={
          resgate
            ? `Resgatada em ${resgate.data}`
            : "Confira os detalhes da recompensa e como realizar a retirada."
        }
        actions={
          <Button variant="secondary" icon={<ArrowLeft size={16} />} onClick={voltar}>
            Voltar
          </Button>
        }
      />

      <div className="dr-grid">
        <section className="dr-card dr-principal">
          <div className="dr-media">
            {recompensa.imagem && !imagemQuebrada ? (
              <img
                src={recompensa.imagem}
                alt={recompensa.nome}
                className="dr-media__imagem"
                onError={() => setImagemQuebradaUrl(recompensa.imagem)}
              />
            ) : (
              <div className="dr-media__fallback" aria-hidden="true">
                <Gift size={48} />
              </div>
            )}
          </div>

          <div className="dr-corpo">
            <div className="dr-corpo__topo">
              <h2>{recompensa.nome}</h2>
              {resgate && <StatusBadge status={resgate.status}>{resgate.statusLabel}</StatusBadge>}
            </div>

            <p className="dr-descricao">
              {recompensa.descricao || "Sem descrição cadastrada."}
            </p>

            <div className="dr-custo">
              <Star size={18} className="dr-custo__icone" aria-hidden="true" />
              <div>
                <span className="dr-custo__label">Custo da recompensa</span>
                <strong>{formatarPontos(recompensa.custoPontos)} pontos</strong>
              </div>
            </div>
          </div>
        </section>

        <div className="dr-lateral">
          {resgate && (
            <section className="dr-card">
              <div className="dr-card__topo">
                <h2>Detalhes do resgate</h2>
                <StatusBadge status={resgate.status}>{resgate.statusLabel}</StatusBadge>
              </div>
              <dl className="dr-lista">
                <div className="dr-linha">
                  <dt>Data do resgate</dt>
                  <dd>
                    <Calendar size={14} aria-hidden="true" />
                    {resgate.dataHora || resgate.data}
                  </dd>
                </div>
                <div className="dr-linha">
                  <dt>Pontos gastos</dt>
                  <dd>{formatarPontos(resgate.pontosGastos)} pontos</dd>
                </div>
                <div className="dr-linha">
                  <dt>Situação</dt>
                  <dd>{descreverSituacao(resgate.status)}</dd>
                </div>
              </dl>
            </section>
          )}

          <section className="dr-card dr-instrucoes">
            <div className="dr-instrucoes__titulo">
              <Info size={18} aria-hidden="true" />
              <h2>Como retirar?</h2>
            </div>
            <p>
              Dirija-se ao nosso estabelecimento, apresente sua recompensa disponível no aplicativo
              e informe que deseja utilizá-la. Nossa equipe fará a conferência e você poderá
              aproveitar seu benefício!
            </p>
          </section>
        </div>
      </div>
    </AppLayout>
  );
}
