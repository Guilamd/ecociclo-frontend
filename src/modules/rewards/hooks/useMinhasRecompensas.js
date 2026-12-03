import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { listarResgates } from "../services/recompensaService";

export const STATUS_RESGATE_LABELS = {
  PENDENTE: "Aguardando retirada",
  CONCLUIDO: "Retirada",
  CANCELADO: "Cancelada",
};

export function obterRotuloStatusResgate(status) {
  const normalizado = String(status || "PENDENTE").toUpperCase();
  return STATUS_RESGATE_LABELS[normalizado] ?? STATUS_RESGATE_LABELS.PENDENTE;
}

export function formatarDataResgate(valor) {
  if (!valor) return "Data não informada";

  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return "Data não informada";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(data);
}

export function formatarDataHoraResgate(valor) {
  if (!valor) return "Data não informada";

  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return "Data não informada";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(data);
}

export function formatarPontos(valor) {
  const numero = Number(valor);
  const seguro = Number.isFinite(numero) ? numero : 0;
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 2,
  }).format(seguro);
}

export function removerAcentos(valor) {
  return String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function converterTimestamp(valor) {
  if (!valor) return 0;
  const ts = Date.parse(valor);
  return Number.isNaN(ts) ? 0 : ts;
}

export function normalizarResgate(resgate) {
  const statusBruto = String(resgate?.status || "PENDENTE").toUpperCase();
  const status = STATUS_RESGATE_LABELS[statusBruto] ? statusBruto : "PENDENTE";
  const dataRaw = resgate?.data || resgate?.dataResgate || "";

  return {
    id: resgate?.id ?? "",
    dataRaw,
    timestamp: converterTimestamp(dataRaw),
    data: formatarDataResgate(dataRaw),
    dataHora: formatarDataHoraResgate(dataRaw),
    pontosGastos: Number.isFinite(Number(resgate?.pontosGastos))
      ? Number(resgate.pontosGastos)
      : 0,
    status,
    statusLabel: obterRotuloStatusResgate(status),
    doadorId: resgate?.doadorId ?? "",
    doadorNome: resgate?.doadorNome || "Doador não informado",
    recompensaId: resgate?.recompensaId ?? "",
    recompensaNome: resgate?.recompensaNome || "Recompensa",
  };
}

export function useMinhasRecompensas() {
  const { user } = useAuth();
  const [resgates, setResgates] = useState([]);
  const [abaAtiva, setAbaAtiva] = useState("todas");
  const [busca, setBusca] = useState("");
  const [ordenacao, setOrdenacao] = useState("recentes");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      if (!user?.id) {
        setResgates([]);
        setError("");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const resposta = await listarResgates({ doadorId: user.id });
        if (!ativo) return;

        const lista = Array.isArray(resposta) ? resposta.map(normalizarResgate) : [];
        setResgates(lista);
      } catch (err) {
        if (!ativo) return;

        const mensagem =
          err?.response?.data?.message ||
          err?.response?.data?.mensagem ||
          err?.response?.data?.error ||
          "Não foi possível carregar seus resgates.";
        setError(mensagem);
        setResgates([]);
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
  }, [reloadKey, user?.id]);

  const contagens = useMemo(
    () => ({
      todas: resgates.length,
      PENDENTE: resgates.filter((item) => item.status === "PENDENTE").length,
      CONCLUIDO: resgates.filter((item) => item.status === "CONCLUIDO").length,
      CANCELADO: resgates.filter((item) => item.status === "CANCELADO").length,
    }),
    [resgates]
  );

  const resgatesFiltrados = useMemo(() => {
    const termo = removerAcentos(busca.trim());

    const filtrados = resgates.filter((item) => {
      if (abaAtiva !== "todas" && item.status !== abaAtiva) return false;
      if (termo && !removerAcentos(item.recompensaNome).includes(termo)) return false;
      return true;
    });

    return [...filtrados].sort((a, b) => {
      if (ordenacao === "antigas") {
        return a.timestamp - b.timestamp || String(a.id).localeCompare(String(b.id));
      }
      return b.timestamp - a.timestamp || String(b.id).localeCompare(String(a.id));
    });
  }, [resgates, abaAtiva, busca, ordenacao]);

  const recarregar = () => setReloadKey((valor) => valor + 1);

  const limparFiltros = () => {
    setAbaAtiva("todas");
    setBusca("");
    setOrdenacao("recentes");
  };

  return {
    resgates,
    resgatesFiltrados,
    contagens,
    abaAtiva,
    setAbaAtiva,
    busca,
    setBusca,
    ordenacao,
    setOrdenacao,
    loading,
    error,
    recarregar,
    limparFiltros,
    formatarPontos,
  };
}

export default useMinhasRecompensas;
