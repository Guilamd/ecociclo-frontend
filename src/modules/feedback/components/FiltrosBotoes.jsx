import { Button } from "../../../shared/components";
import "../styles/feedback-components.css";

// eslint-disable-next-line react-refresh/only-export-components
export const FILTROS_AVALIACAO = [
  "Todas",
  "5 estrelas",
  "4 estrelas",
  "3 estrelas",
  "2 estrelas",
  "1 estrela",
  "Com comentário",
];

function FiltrosBotoes({ filtroAtivo, onFiltroChange }) {
  return (
    <div className="fb-filtros" role="group" aria-label="Filtrar avaliações">
      {FILTROS_AVALIACAO.map((filtro) => {
        const ativo =
          filtroAtivo === filtro ||
          (filtro === "Com comentário" && filtroAtivo === "Com comentario");

        return (
          <Button
            key={filtro}
            variant={ativo ? "primary" : "secondary"}
            className={`fb-filtro-btn ${ativo ? "fb-filtro-btn--ativo" : ""}`.trim()}
            aria-pressed={ativo}
            onClick={() => onFiltroChange(filtro)}
          >
            {filtro}
          </Button>
        );
      })}
    </div>
  );
}

export default FiltrosBotoes;
