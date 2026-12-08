import { useState } from "react";
import { ChevronDown, ChevronUp, Clock, MessageSquare } from "lucide-react";
import { Button } from "../../../shared/components";
import Estrelas from "./Estrelas.jsx";
import "../styles/feedback-components.css";

function CardAvaliacao({ avaliacao }) {
  const [expandido, setExpandido] = useState(false);
  const comentario = avaliacao.comentario || "";
  const temComentario = comentario.length > 0;
  const titulo = avaliacao.titulo || avaliacao.coletor || "Avaliação";
  const inicial = titulo.charAt(0).toUpperCase();
  const nota = Number(avaliacao.nota || 0);

  return (
    <article className="fb-card">
      <div className="fb-card__topo">
        <div className="fb-card__avatar" aria-hidden="true">
          {inicial}
        </div>

        <div className="fb-card__info">
          {avaliacao.tipo && (
            <span className="fb-card__tipo">{avaliacao.tipo}</span>
          )}
          <h3 className="fb-card__nome">{titulo}</h3>
          {avaliacao.subtitulo && (
            <p className="fb-card__subtitulo">{avaliacao.subtitulo}</p>
          )}
          <time className="fb-card__data">
            <Clock size={13} aria-hidden="true" />
            <span>{avaliacao.data}</span>
          </time>
        </div>

        <div className="fb-card__nota-wrap">
          <Estrelas nota={nota} tamanho="sm" />
          <span className="fb-card__nota-num">{nota.toFixed(1)}</span>
        </div>
      </div>

      {temComentario && expandido && (
        <div className="fb-card__comentario">
          <p>"{comentario}"</p>
        </div>
      )}

      {!temComentario && (
        <p className="fb-card__sem-comentario">
          <MessageSquare size={14} aria-hidden="true" />
          <span>Sem comentário</span>
        </p>
      )}

      {temComentario && (
        <div className="fb-card__acoes">
          <Button
            variant="ghost"
            className="fb-card__toggle"
            aria-expanded={expandido}
            icon={
              expandido
                ? <ChevronUp size={16} aria-hidden="true" />
                : <ChevronDown size={16} aria-hidden="true" />
            }
            onClick={() => setExpandido((prev) => !prev)}
          >
            {expandido ? "Ocultar comentário" : "Ver comentário"}
          </Button>
        </div>
      )}
    </article>
  );
}

export default CardAvaliacao;
