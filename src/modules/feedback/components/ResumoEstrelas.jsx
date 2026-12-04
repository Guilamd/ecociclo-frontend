import { Star } from "lucide-react";
import Estrelas from "./Estrelas.jsx";
import "../styles/feedback-components.css";

function ResumoEstrelas({ avaliacoes = [] }) {
  const total = avaliacoes.length;
  const media = total > 0
    ? avaliacoes.reduce((acc, a) => acc + a.nota, 0) / total
    : 0;

  const contagem = [5, 4, 3, 2, 1].map((n) => ({
    nota: n,
    qtd: avaliacoes.filter((a) => a.nota === n).length,
  }));

  return (
    <div className="fb-resumo">
      <div className="fb-resumo__media">
        <span className="fb-resumo__numero">{media.toFixed(1)}</span>
        <Estrelas nota={Math.round(media)} tamanho="lg" />
        <span className="fb-resumo__total">
          {total} {total === 1 ? "avaliação" : "avaliações"}
        </span>
      </div>

      <div className="fb-resumo__barras">
        {contagem.map(({ nota, qtd }) => {
          const percentual = total > 0 ? (qtd / total) * 100 : 0;

          return (
            <div key={nota} className="fb-resumo__linha">
              <span className="fb-resumo__linha-label">
                <span>{nota}</span>
                <Star size={14} aria-hidden="true" className="fb-resumo__linha-estrela" />
              </span>

              <div
                className="fb-resumo__barra-bg"
                role="progressbar"
                aria-label={`${nota} ${nota === 1 ? "estrela" : "estrelas"}`}
                aria-valuenow={qtd}
                aria-valuemin={0}
                aria-valuemax={total}
              >
                <div
                  className="fb-resumo__barra-fill"
                  style={{ width: `${percentual}%` }}
                />
              </div>

              <span className="fb-resumo__linha-qtd">{qtd}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ResumoEstrelas;
