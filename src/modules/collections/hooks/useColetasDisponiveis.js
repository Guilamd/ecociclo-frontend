import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../../context/AuthContext";
import { api } from "../../../shared/services/api";
import { mensagemDeErro, montarEndereco } from "../utils/agendamentos";
import { filtrarDisponiveis, listarMateriais } from "../utils/coletasDisponiveis";

export function useColetasDisponiveis() {
  const { user } = useAuth();
  const [coletas, setColetas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [acaoEmAndamentoId, setAcaoEmAndamentoId] = useState(null);
  const [filtros, setFiltros] = useState({ busca: "", material: "TODOS", data: "TODAS" });

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro("");

    try {
      const resposta = await api.get("/api/agendamentos/pendentes");
      const pendentes = Array.isArray(resposta.data) ? resposta.data : [];

      setColetas(
        pendentes.map((item) => ({
          id: item.id,
          dataColeta: item.dataColeta,
          observacoes: item.observacoes || "",
          endereco: montarEndereco(item.endereco),
          doacao: {
            nome: item.doacao?.nome || "Doação",
            peso: item.doacao?.peso ?? null,
            imagem: item.doacao?.imagem || "",
          },
        }))
      );
    } catch (e) {
      setErro(mensagemDeErro(e, "Não foi possível carregar as coletas disponíveis."));
      setColetas([]);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const executar = async (id, requisicao, sucesso, falha) => {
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

  const aceitar = (id) =>
    executar(
      id,
      () => api.put(`/api/agendamentos/${id}/aceitar`, { coletorId: user.id }),
      "Coleta aceita! Ela já está no seu histórico.",
      "Não foi possível aceitar a coleta."
    );

  const recusar = (id) =>
    executar(
      id,
      () => api.put(`/api/agendamentos/${id}/recusar`, { coletorId: user.id }),
      "Coleta recusada. Ela não aparecerá mais para você.",
      "Não foi possível recusar a coleta."
    );

  const coletasFiltradas = useMemo(() => filtrarDisponiveis(coletas, filtros), [coletas, filtros]);
  const materiais = useMemo(() => listarMateriais(coletas), [coletas]);

  return {
    coletas,
    coletasFiltradas,
    materiais,
    filtros,
    setFiltros,
    carregando,
    erro,
    acaoEmAndamentoId,
    aceitar,
    recusar,
    recarregar: carregar,
  };
}
