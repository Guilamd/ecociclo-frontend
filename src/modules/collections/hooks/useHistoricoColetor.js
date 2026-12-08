import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../../../shared/services/api";
import { useAuth } from "../../../context/AuthContext";
import { contarPorStatus, filtrarColetas, ordenarPorDataDesc } from "../utils/historico";
import { buscarPorIds, mensagemDeErro, montarEndereco } from "../utils/agendamentos";

const formatoData = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
const formatoHora = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

function formatar(formato, valor) {
  const data = valor ? new Date(valor) : null;
  return data && !Number.isNaN(data.getTime()) ? formato.format(data) : "--";
}

export function useHistoricoColetor() {
  const { user } = useAuth();
  const [coletas, setColetas] = useState([]);
  const [perfil, setPerfil] = useState(null);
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
      const [resposta, me] = await Promise.all([
        api.get(`/api/agendamentos/coletor/${user.id}`),
        api.get("/api/usuarios/me").catch(() => null),
      ]);
      const doColetor = Array.isArray(resposta.data) ? resposta.data : [];

      // O coletor não pode consultar o doador em /usuarios/{id}; o contato vem pela rota da coleta.
      const rotas = await buscarPorIds(
        doColetor.map((c) => c.id),
        async (id) => (await api.get(`/api/agendamentos/${id}/rota`)).data
      );

      setPerfil(me?.data ?? null);
      setColetas(
        ordenarPorDataDesc(
          doColetor.map((item) => {
            const contato = rotas.get(item.id)?.contato;
            return {
              id: item.id,
              status: item.status || "CONFIRMADO",
              dataColeta: item.dataColeta,
              data: formatar(formatoData, item.dataColeta),
              horario: formatar(formatoHora, item.dataColeta),
              observacoes: item.observacoes || "",
              pontosGerados: Number(item.pontosGerados ?? 0),
              doador: contato ? { nome: contato.nome, telefone: contato.telefone } : null,
              endereco: montarEndereco(item.endereco),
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

  const concluir = async (id) => {
    setAcaoEmAndamentoId(id);
    try {
      await api.put(`/api/agendamentos/${id}/concluir`);
      toast.success("Coleta concluída! Os pontos foram creditados ao doador.");
      await carregar();
      return true;
    } catch (e) {
      toast.error(mensagemDeErro(e, "Não foi possível concluir a coleta."));
      return false;
    } finally {
      setAcaoEmAndamentoId(null);
    }
  };

  const coletasFiltradas = useMemo(() => filtrarColetas(coletas, filtros), [coletas, filtros]);
  const contagens = useMemo(() => contarPorStatus(coletas), [coletas]);
  const temAvaliacoes = Number(perfil?.totalAvaliacoes) > 0;

  return {
    coletas,
    coletasFiltradas,
    contagens,
    avaliacao: temAvaliacoes ? Number(perfil.avaliacaoMedia) : null,
    filtros,
    setFiltros,
    carregando,
    erro,
    acaoEmAndamentoId,
    concluir,
    recarregar: carregar,
  };
}
