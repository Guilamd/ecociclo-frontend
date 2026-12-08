import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { criarAvaliacao } from "../services/avaliacaoService";
import { useAuth } from "../../../context/AuthContext";
import { atualizarAgendamento } from "../../collections/services/agendamentosDoDoador";

const TERMOS_TECNICOS_ERRO = /sql|constraint|exception|hibernate|stack|jpa/i;

export function traduzirErroAvaliacao(erro) {
  const status = erro?.response?.status;
  if (status === 409) {
    return "Esta coleta já foi avaliada anteriormente.";
  }

  const rawMessage =
    erro?.response?.data?.message || erro?.response?.data?.error || "";

  if (typeof rawMessage === "string" && rawMessage.trim()) {
    const limpa = rawMessage.trim();
    if (TERMOS_TECNICOS_ERRO.test(limpa)) {
      return "Não foi possível enviar sua avaliação. Tente novamente em instantes.";
    }
    if (limpa.length <= 140) {
      return limpa;
    }
  }

  return "Não foi possível enviar sua avaliação.";
}

export function useAvaliarColetor() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const agendamentoId = searchParams.get("agendamentoId") || "";
  const coletorId = searchParams.get("coletorId") || "";
  const coletorNome = searchParams.get("coletorNome") || "Coletor";

  const [rating, setRatingState] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ratingError, setRatingError] = useState("");

  function setRating(valor) {
    setRatingState(valor);
    if (valor >= 1 && valor <= 5) {
      setRatingError("");
    }
  }

  const activeRating = hovered || rating;
  const podeEnviar = Boolean(agendamentoId) && rating >= 1 && rating <= 5 && !loading;

  const resumoAgendamento = useMemo(() => {
    if (!agendamentoId) return "Selecione uma doação concluída para avaliar.";
    return `Agendamento #${String(agendamentoId).slice(0, 8)}`;
  }, [agendamentoId]);

  async function handleSubmit(event) {
    event?.preventDefault?.();

    if (!agendamentoId) {
      setError("Não foi possível identificar o agendamento.");
      return;
    }

    if (rating < 1 || rating > 5) {
      const msg = "Selecione uma nota entre 1 e 5 estrelas.";
      setRatingError(msg);
      setError(msg);
      return;
    }

    setLoading(true);
    setError("");
    setRatingError("");

    try {
      await criarAvaliacao({
        nota: rating,
        comentario: comment.trim(),
        agendamentoId,
      });
      atualizarAgendamento(user?.id, agendamentoId, { avaliado: true });
      setSubmitted(true);
      toast.success("Avaliação enviada com sucesso!");
    } catch (erro) {
      if (erro?.response?.status === 409) {
        atualizarAgendamento(user?.id, agendamentoId, { avaliado: true });
      }
      setError(traduzirErroAvaliacao(erro));
    } finally {
      setLoading(false);
    }
  }

  function handleBack() {
    setSubmitted(false);
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/historico");
  }

  function handleGoToDoacoes() {
    setSubmitted(false);
    navigate("/historico");
  }

  return {
    rating,
    setRating,
    hovered,
    setHovered,
    comment,
    setComment,
    submitted,
    activeRating,
    handleSubmit,
    handleBack,
    handleGoToDoacoes,
    loading,
    error,
    ratingError,
    podeEnviar,
    coletorNome,
    coletorId,
    agendamentoId,
    resumoAgendamento,
  };
}
