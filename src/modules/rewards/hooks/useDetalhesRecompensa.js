import { useEffect, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { buscarRecompensaPorId, listarResgates } from "../services/recompensaService";
import { formatarPontos, normalizarResgate } from "./useMinhasRecompensas";

export function normalizarDetalhesRecompensa(dados) {
  if (!dados) return null;

  const custoBruto = dados.custoPontos ?? dados.custo ?? dados.pontos ?? 0;
  const estoqueBruto = dados.quantidadeDisponivel ?? dados.quantidade ?? dados.estoque ?? null;

  return {
    id: dados.id ?? "",
    nome: dados.nome || dados.titulo || "Recompensa",
    descricao: dados.descricao || dados.desc || "",
    custoPontos: Number.isFinite(Number(custoBruto)) ? Number(custoBruto) : 0,
    quantidadeDisponivel:
      estoqueBruto !== null && Number.isFinite(Number(estoqueBruto))
        ? Number(estoqueBruto)
        : null,
    disponivel: dados.disponivel !== false,
    imagem: typeof dados.imagem === "string" && dados.imagem.trim() ? dados.imagem.trim() : "",
  };
}

export function useDetalhesRecompensa() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const resgateState = location.state?.resgate ? normalizarResgate(location.state.resgate) : null;
  const recompensaState = location.state?.recompensa || null;

  const recompensaId =
    searchParams.get("id") ||
    (resgateState?.recompensaId ? String(resgateState.recompensaId) : "") ||
    (recompensaState?.id ? String(recompensaState.id) : "");

  const resgateId =
    searchParams.get("resgateId") ||
    (resgateState?.id ? String(resgateState.id) : "");

  const [recompensa, setRecompensa] = useState(null);
  const [resgate, setResgate] = useState(resgateState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [naoEncontrada, setNaoEncontrada] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setResgate(resgateState);
  }, [resgateId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      if (!recompensaId) {
        if (recompensaState) {
          setRecompensa(normalizarDetalhesRecompensa(recompensaState));
          setNaoEncontrada(false);
          setError("");
          setLoading(false);
          return;
        }

        setRecompensa(null);
        setNaoEncontrada(true);
        setError("");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      setNaoEncontrada(false);

      try {
        const precisaBuscarResgate = !resgateState && Boolean(resgateId) && Boolean(user?.id);

        const [dadosRecompensa, listaResgates] = await Promise.all([
          buscarRecompensaPorId(recompensaId),
          precisaBuscarResgate ? listarResgates({ doadorId: user.id }).catch(() => []) : Promise.resolve(null),
        ]);

        if (!ativo) return;

        if (!dadosRecompensa) {
          setRecompensa(null);
          setNaoEncontrada(true);
          return;
        }

        setRecompensa(normalizarDetalhesRecompensa(dadosRecompensa));

        if (Array.isArray(listaResgates)) {
          const encontrado = listaResgates.find((item) => String(item.id) === String(resgateId));
          if (encontrado) {
            setResgate(normalizarResgate(encontrado));
          }
        }
      } catch (err) {
        if (!ativo) return;

        if (err?.response?.status === 404) {
          setRecompensa(null);
          setNaoEncontrada(true);
          setError("");
        } else {
          const mensagem =
            err?.response?.data?.message ||
            err?.response?.data?.mensagem ||
            err?.response?.data?.error ||
            "Não foi possível carregar os detalhes da recompensa.";
          setError(mensagem);
          setRecompensa(null);
        }
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    carregar();

    return () => {
      ativo = false;
    };
  }, [recompensaId, resgateId, user?.id, reloadKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    recompensa,
    resgate,
    loading,
    error,
    naoEncontrada,
    recarregar: () => setReloadKey((valor) => valor + 1),
    formatarPontos,
  };
}

export default useDetalhesRecompensa;
