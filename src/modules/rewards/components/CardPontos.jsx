import { Gift, Leaf } from "lucide-react";
import { Button } from "../../../shared/components";

export function CardPontos({
  pontosAtuais,
  proximaRecompensa,
  temRecompensas,
  formatarNumero,
  aoReciclar,
}) {
  const custo = proximaRecompensa?.custoPontos ?? 0;
  const porcentagem =
    proximaRecompensa && custo > 0
      ? Math.min(100, Math.max(0, (pontosAtuais / custo) * 100))
      : 0;

  return (
    <section className="recompensas-pontos-card" aria-label="Resumo de pontos">
      <div className="recompensas-pontos-card__principal">
        <span className="recompensas-pontos-card__icone" aria-hidden="true">
          <Leaf size={24} />
        </span>
        <div>
          <strong className="recompensas-pontos-card__valor">
            {formatarNumero(pontosAtuais)}
          </strong>
          <span className="recompensas-pontos-card__label">Pontos acumulados</span>
        </div>
      </div>

      <div className="recompensas-pontos-card__progresso">
        {proximaRecompensa ? (
          <>
            <div className="recompensas-pontos-card__proximo">
              <span>
                <Gift size={16} aria-hidden="true" />
                Próxima recompensa
              </span>
              <strong>{proximaRecompensa.nome}</strong>
            </div>
            <div
              className="recompensas-progresso"
              role="progressbar"
              aria-label={`Progresso para ${proximaRecompensa.nome}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(porcentagem)}
            >
              <span
                className="recompensas-progresso__preenchimento"
                style={{ width: `${porcentagem}%` }}
              />
            </div>
            <span className="recompensas-pontos-card__faltam">
              Faltam {formatarNumero(Math.max(0, custo - pontosAtuais))} pontos
            </span>
          </>
        ) : (
          <p className="recompensas-pontos-card__mensagem">
            {temRecompensas
              ? "Você já alcançou todas as recompensas disponíveis."
              : "Ainda não há recompensas cadastradas."}
          </p>
        )}
      </div>

      <Button className="recompensas-pontos-card__acao" icon={<Leaf size={16} />} onClick={aoReciclar}>
        Reciclar para ganhar pontos
      </Button>
    </section>
  );
}
