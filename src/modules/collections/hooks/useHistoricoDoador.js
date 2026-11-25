import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../../../shared/services/api";
import { useAuth } from "../../../context/AuthContext";
import { listarAvaliacoes } from "../../feedback/services/avaliacaoService";
import { contarPorStatus, filtrarColetas, ordenarPorDataDesc } from "../utils/historico";

const formatoData = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
const formatoHora = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

function formatar(formato, valor) {
  const data = valor ? new Date(valor) : null;
  return data && !Number.isNaN(data.getTime()) ? formato.format(data) : "--";
}

function montarEndereco(endereco) {
  if (!endereco) return { completo: "Endereço não informado" };

  const rua = [endereco.logradouro, endereco.numero].filter(Boolean).join(", ");
  const cidade = [endereco.cidade, endereco.estado].filter(Boolean).join("/");
  const completo = [rua, endereco.bairro, cidade].filter(Boolean).join(" - ");

  return { ...endereco, completo: completo || "Endereço não informado" };
}

function mensagemDeErro(erro, padrao) {
  return erro?.response?.data?.message || erro?.response?.data?.error || padrao;
}

async function buscarPorIds(ids, buscar) {
  const mapa = new Map();
  await Promise.all(
    ids.map(async (id) => {
      try {
        mapa.set(id, await buscar(id));
      } catch {
        mapa.set(id, null);
      }
    })
  );
  return mapa;
}

export function useHistoricoDoador() {
  const { user, refreshUser } = useAuth();
  const [coletas, setColetas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [acaoEmAndamentoId, setAcaoEmAndamentoId] = useState(null);
  const [filtros, setFiltros] = useState({ busca: "", status: "TODOS", periodo: "TODOS" });

  const carregar = useCallback(async () => {
    if (!user?.id) {
      setColetas([]);
      setCarregando(false);
      return;
    }

    setCarregando(true);
    setErro("");

    try {
      const resposta = await api.get("/api/agendamentos");
      const doDoador = (Array.isArray(resposta.data) ? resposta.data : []).filter(
        (item) => String(item?.doadorId) === String(user.id)
      );

      const idsColetores = [...new Set(doDoador.map((c) => c.coletorId).filter(Boolean))];
      const idsEnderecos = [...new Set(doDoador.map((c) => c.enderecoId).filter(Boolean))];

      const [coletores, enderecos, avaliacoes] = await Promise.all([
        buscarPorIds(idsColetores, async (id) => (await api.get(`/api/usuarios/${id}`)).data),
        buscarPorIds(idsEnderecos, async (id) => (await api.get(`/api/enderecos/${id}`)).data),
        listarAvaliacoes().catch(() => []),
      ]);

      const avaliados = new Set(
        avaliacoes
          .filter((a) => String(a?.doadorId) === String(user.id))
          .map((a) => String(a.agendamentoId))
      );

      const lista = doDoador.map((item) => {
        const coletor = coletores.get(item.coletorId);
        return {
          id: item.id,
          status: item.status || "PENDENTE",
          dataColeta: item.dataColeta,
          data: formatar(formatoData, item.dataColeta),
          horario: formatar(formatoHora, item.dataColeta),
          observacoes: item.observacoes || "",
          pontosGerados: Number(item.pontosGerados ?? 0),
          coletorId: item.coletorId || null,
          coletor: coletor ? { nome: coletor.nome, telefone: coletor.telefone } : null,
          endereco: montarEndereco(enderecos.get(item.enderecoId)),
          doacao: {
            nome: item.doacao?.nome || "Doação",
            peso: item.doacao?.peso ?? null,
            imagem: item.doacao?.imagem || "",
          },
          jaAvaliado: avaliados.has(String(item.id)),
        };
      });

      setColetas(ordenarPorDataDesc(lista));
    } catch (e) {
      setErro(mensagemDeErro(e, "Não foi possível carregar o histórico de coletas."));
      setColetas([]);
    } finally {
      setCarregando(false);
    }
  }, [user?.id]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const executarAcao = async (id, requisicao, sucesso, falha) => {
    setAcaoEmAndamentoId(id);
    try {
      await requisicao();
      toast.success(sucesso);
      await carregar();
      return true;
    } catch (e) {
      toast.error(mensagemDeErro(e, falha));
      return false;
    } finally {
      setAcaoEmAndamentoId(null);
    }
  };

  const cancelar = (id) =>
    executarAcao(
      id,
      () => api.put(`/api/agendamentos/${id}/cancelar`),
      "Coleta cancelada.",
      "Não foi possível cancelar a coleta."
    );

  const confirmarColeta = (id) =>
    executarAcao(
      id,
      async () => {
        await api.put(`/api/agendamentos/${id}/concluir`);
        await refreshUser?.();
      },
      "Coleta confirmada! Os pontos já estão na sua conta.",
      "Não foi possível confirmar a coleta."
    );

  const coletasFiltradas = useMemo(() => filtrarColetas(coletas, filtros), [coletas, filtros]);
  const contagens = useMemo(() => contarPorStatus(coletas), [coletas]);

  return {
    coletas,
    coletasFiltradas,
    contagens,
    filtros,
    setFiltros,
    carregando,
    erro,
    acaoEmAndamentoId,
    cancelar,
    confirmarColeta,
    recarregar: carregar,
  };
}
