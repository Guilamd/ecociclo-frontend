import { Star } from "lucide-react";
import "../styles/feedback-components.css";

const TAMANHOS = {
  sm: 16,
  md: 20,
  lg: 24,
  xl: 36,
};

function Estrelas({
  nota = 0,
  tamanho = "md",
  interativo = false,
  hovered = 0,
  onSelect,
  onHover,
  disabled = false,
  id,
}) {
  const iconeSize = TAMANHOS[tamanho] ?? TAMANHOS.md;

  if (interativo) {
    const notaAtiva = hovered || nota;

    return (
      <div
        id={id}
        className={`fb-estrelas fb-estrelas--${tamanho} fb-estrelas--interativo`}
        role="radiogroup"
        aria-label="Selecionar nota de 1 a 5 estrelas"
      >
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            className="fb-estrela-btn"
            role="radio"
            aria-checked={nota === i}
            aria-label={`${i} estrela${i > 1 ? "s" : ""}`}
            disabled={disabled}
            onMouseEnter={() => onHover?.(i)}
            onMouseLeave={() => onHover?.(0)}
            onFocus={() => onHover?.(i)}
            onBlur={() => onHover?.(0)}
            onClick={() => onSelect?.(i)}
          >
            <Star
              size={iconeSize}
              aria-hidden="true"
              className={i <= notaAtiva ? "fb-estrela fb-estrela--cheia" : "fb-estrela fb-estrela--vazia"}
            />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div
      id={id}
      className={`fb-estrelas fb-estrelas--${tamanho}`}
      role="img"
      aria-label={`${nota} de 5 estrelas`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={iconeSize}
          aria-hidden="true"
          className={i <= nota ? "fb-estrela fb-estrela--cheia" : "fb-estrela fb-estrela--vazia"}
        />
      ))}
    </div>
  );
}

export default Estrelas;
