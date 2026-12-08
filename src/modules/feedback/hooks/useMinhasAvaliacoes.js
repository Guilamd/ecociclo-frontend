import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { listarAvaliacoes } from "../services/avaliacaoService";
import { api } from "../../../shared/services/api";

function formatarData(valor) {
  if (!valor) return "Data não informada";

  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return "Data não informada";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(data);
}

const MENSAGEM_ERRO_PADRAO =
  "Não foi possível carregar as avaliações. Tente novamente em instantes.";

function traduzirErroListagem(erro) {
  const bruto =
    erro?.response?.data?.message ||
    erro?.response?.data?.error ||
    "";
  const texto = String(bruto).trim();

  if (!texto || /(sql|exception|hibernate|stack|jpa)/i.test(texto)) {
    return MENSAGEM_ERRO_PADRAO;
  }

  return texto;
}

function normalizarAvaliacao(avaliacao) {
  const agendamentoId = String(avaliacao.agendamentoId || "");
  const titulo = agendamentoId ? `Agendamento #${agendamentoId.slice(0, 8)}` : "Avaliação recebida";

  return {
    id: avaliacao.id,
    nota: Number(avaliacao.nota || 0),
    comentario: avaliacao.comentario || "",
    data: formatarData(avaliacao.data),
    dataOriginal: avaliacao.data || "",
    agendamentoId,
    doadorId: avaliacao.doadorId || "",
    coletorId: avaliacao.coletorId || "",
    tipo: "Avaliação recebida",
    coletor: titulo,
    titulo,
    subtitulo: agendamentoId ? `Vinculada ao agendamento ${agendamentoId.slice(0, 8)}` : "",
  };
}

export function useMinhasAvaliacoes() {
  const { user } = useAuth();
  const [filtroAtivo, setFiltroAtivo] = useState("Todas");
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [resumoDoPerfil, setResumoDoPerfil] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const recarregar = () => setReloadKey((valor) => valor + 1);

  useEffect(() => {
    let ativo = true;

    async function carregarAvaliacoes() {
      if (!user?.id) {
        setAvaliacoes([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const dados = await listarAvaliacoes();
        const filtradas = dados
          .filter((item) => String(item?.coletorId) === String(user.id))
          .map(normalizarAvaliacao)
          .sort((a, b) => {
            const dataA = a.dataOriginal ? new Date(a.dataOriginal).getTime() : 0;
            const dataB = b.dataOriginal ? new Date(b.dataOriginal).getTime() : 0;
            return dataB - dataA;
          });

        if (ativo) {
          setAvaliacoes(filtradas);
        }
      } catch (erro) {
        if (!ativo) return;
        setAvaliacoes([]);

        // A lista de avaliações é restrita ao administrador. Para o coletor, o back
        // entrega só a média e o total no /me.
        if (erro?.response?.status === 403) {
          const me = await api.get("/api/usuarios/me").catch(() => null);
          if (!ativo) return;
          setResumoDoPerfil({
            total: Number(me?.data?.totalAvaliacoes || 0),
            media: Number(me?.data?.avaliacaoMedia || 0),
            comentarios: null,
          });
          return;
        }

        setError(traduzirErroListagem(erro));
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    carregarAvaliacoes();

    return () => {
      ativo = false;
    };
  }, [reloadKey, user?.id]);

  const avaliacoesFiltradas = useMemo(() => {
    return avaliacoes.filter((a) => {
      if (filtroAtivo === "Todas") return true;
      if (filtroAtivo === "Com comentario" || filtroAtivo === "Com comentário") return a.comentario.length > 0;

      const match = filtroAtivo.match(/^(\d)/);
      if (match) {
        return a.nota === Number(match[1]);
      }

      return true;
    });
  }, [avaliacoes, filtroAtivo]);

  const resumoDaLista = useMemo(() => {
    const total = avaliacoes.length;
    const media = total > 0 ? avaliacoes.reduce((acc, item) => acc + item.nota, 0) / total : 0;

    return {
      total,
      media,
      comentarios: avaliacoes.filter((item) => item.comentario.length > 0).length,
    };
  }, [avaliacoes]);

  const resumo = resumoDoPerfil ?? resumoDaLista;

  return {
    filtroAtivo,
    setFiltroAtivo,
    avaliacoes,
    avaliacoesFiltradas,
    resumo,
    detalhesIndisponiveis: resumoDoPerfil !== null,
    loading,
    error,
    recarregar,
  };
}
