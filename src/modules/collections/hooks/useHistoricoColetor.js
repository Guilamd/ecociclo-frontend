import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../../../shared/services/api";
import { useAuth } from "../../../context/AuthContext";
import { listarAvaliacoes } from "../../feedback/services/avaliacaoService";
import { contarPorStatus, filtrarColetas, ordenarPorDataDesc } from "../utils/historico";
import { buscarPorIds, mensagemDeErro, montarEndereco } from "../utils/agendamentos";

const formatoData = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
const formatoHora = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

function formatar(formato, valor) {
  const data = valor ? new Date(valor) : null;
  return data && !Number.isNaN(data.getTime()) ? formato.format(data) : "--";
}

function mediaDasNotas(avaliacoes) {
  if (avaliacoes.length === 0) return null;
  return avaliacoes.reduce((soma, a) => soma + Number(a.nota || 0), 0) / avaliacoes.length;
}

export function useHistoricoColetor() {
  const { user } = useAuth();
  const [coletas, setColetas] = useState([]);
  const [avaliacao, setAvaliacao] = useState(null);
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
      const resposta = await api.get(`/api/agendamentos/coletor/${user.id}`);
      const doColetor = Array.isArray(resposta.data) ? resposta.data : [];

      const idsDoadores = [...new Set(doColetor.map((c) => c.doadorId).filter(Boolean))];
      const idsEnderecos = [...new Set(doColetor.map((c) => c.enderecoId).filter(Boolean))];

      const [doadores, enderecos, avaliacoes] = await Promise.all([
        buscarPorIds(idsDoadores, async (id) => (await api.get(`/api/usuarios/${id}`)).data),
        buscarPorIds(idsEnderecos, async (id) => (await api.get(`/api/enderecos/${id}`)).data),
        listarAvaliacoes().catch(() => []),
      ]);

      setAvaliacao(mediaDasNotas(avaliacoes.filter((a) => String(a?.coletorId) === String(user.id))));
      setColetas(
        ordenarPorDataDesc(
          doColetor.map((item) => {
            const doador = doadores.get(item.doadorId);
            return {
              id: item.id,
              status: item.status || "CONFIRMADO",
              dataColeta: item.dataColeta,
              data: formatar(formatoData, item.dataColeta),
              horario: formatar(formatoHora, item.dataColeta),
              observacoes: item.observacoes || "",
              pontosGerados: Number(item.pontosGerados ?? 0),
              doador: doador ? { nome: doador.nome, telefone: doador.telefone } : null,
              endereco: montarEndereco(enderecos.get(item.enderecoId)),
              doacao: {
                nome: item.doacao?.nome || "Doação",
                peso: item.doacao?.peso ?? null,
                imagem: item.doacao?.imagem || "",
              },
            };
          })
        )
      );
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

  const cancelar = async (id) => {
    setAcaoEmAndamentoId(id);
    try {
      await api.put(`/api/agendamentos/${id}/cancelar`);
      toast.success("Coleta cancelada.");
      await carregar();
      return true;
    } catch (e) {
      toast.error(mensagemDeErro(e, "Não foi possível cancelar a coleta."));
      return false;
    } finally {
      setAcaoEmAndamentoId(null);
    }
  };

  const coletasFiltradas = useMemo(() => filtrarColetas(coletas, filtros), [coletas, filtros]);
  const contagens = useMemo(() => contarPorStatus(coletas), [coletas]);

  return {
    coletas,
    coletasFiltradas,
    contagens,
    avaliacao,
    filtros,
    setFiltros,
    carregando,
    erro,
    acaoEmAndamentoId,
    cancelar,
    recarregar: carregar,
  };
}
