import { Gift, Star } from "lucide-react";
import { Button } from "../../../shared/components";

export function CardRecompensa({
  recompensa,
  pontosAtuais,
  favorita,
  resgatando,
  formatarNumero,
  aoFavoritar,
  aoSolicitarResgate,
}) {
  const semPontos = pontosAtuais < recompensa.custoPontos;
  const semEstoque = recompensa.quantidadeDisponivel <= 0;
  const indisponivel = recompensa.disponivel === false;
  const desabilitado = semPontos || semEstoque || indisponivel || resgatando;

  let motivo = "";
  if (indisponivel) motivo = "Recompensa indisponível";
  else if (semEstoque) motivo = "Sem estoque";
  else if (semPontos) motivo = "Pontos insuficientes";

  const faltam = Math.max(0, recompensa.custoPontos - pontosAtuais);

  return (
    <article className="recompensas-card">
      <div className="recompensas-card__topo">
        <span className="recompensas-card__icone" aria-hidden="true">
          <Gift size={22} />
        </span>
        <button
          type="button"
          className={`recompensas-card__favorita ${favorita ? "recompensas-card__favorita--ativa" : ""}`}
          aria-label={favorita ? `Remover ${recompensa.nome} dos favoritos` : `Favoritar ${recompensa.nome}`}
          aria-pressed={favorita}
          onClick={() => aoFavoritar(recompensa.id)}
        >
          <Star size={18} fill={favorita ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="recompensas-card__conteudo">
        <div>
          <h2 className="recompensas-card__nome">{recompensa.nome}</h2>
          <p className="recompensas-card__descricao">
            {recompensa.descricao || "Sem descrição cadastrada."}
          </p>
        </div>

        <div className="recompensas-card__meta">
          <strong>{formatarNumero(recompensa.custoPontos)} pontos</strong>
          <span>{recompensa.quantidadeDisponivel} em estoque</span>
        </div>

        {indisponivel ? (
          <span className="recompensas-card__estado">Indisponível</span>
        ) : semPontos ? (
          <div
            className="recompensas-card__progresso"
            role="progressbar"
            aria-label={`Faltam ${formatarNumero(faltam)} pontos para ${recompensa.nome}`}
            aria-valuemin={0}
            aria-valuemax={recompensa.custoPontos}
            aria-valuenow={Math.min(pontosAtuais, recompensa.custoPontos)}
          >
            <span
              className="recompensas-card__progresso-preenchimento"
              style={{ width: `${Math.min(100, Math.max(0, (pontosAtuais / recompensa.custoPontos) * 100))}%` }}
            />
            <small>Faltam {formatarNumero(faltam)} pontos</small>
          </div>
        ) : semEstoque ? (
          <span className="recompensas-card__estado">Sem estoque</span>
        ) : (
          <span className="recompensas-card__estado recompensas-card__estado--disponivel">
            Você pode resgatar
          </span>
        )}
      </div>

      <Button
        className="recompensas-card__resgatar"
        onClick={() => aoSolicitarResgate(recompensa)}
        disabled={desabilitado}
        loading={resgatando}
        title={motivo || undefined}
        aria-label={
          motivo
            ? `Resgatar ${recompensa.nome}. ${motivo}.`
            : `Resgatar ${recompensa.nome}`
        }
      >
        {resgatando ? "Resgatando..." : "Resgatar"}
      </Button>
    </article>
  );
}
