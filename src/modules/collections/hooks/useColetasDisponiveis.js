import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../../context/AuthContext";
import { api } from "../../../shared/services/api";
import { buscarPorIds, mensagemDeErro, montarEndereco } from "../utils/agendamentos";
import { filtrarDisponiveis, listarMateriais } from "../utils/coletasDisponiveis";

const chaveRecusadas = (userId) => `ecoCicloRecusadas:${userId}`;

export function lerRecusadas(userId) {
  try {
    return JSON.parse(localStorage.getItem(chaveRecusadas(userId))) || [];
  } catch {
    return [];
  }
}

export function useColetasDisponiveis() {
  const { user } = useAuth();
  const [coletas, setColetas] = useState([]);
  const [recusadas, setRecusadas] = useState(() => lerRecusadas(user?.id));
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

      const idsDoadores = [...new Set(pendentes.map((c) => c.doadorId).filter(Boolean))];
      const idsEnderecos = [...new Set(pendentes.map((c) => c.enderecoId).filter(Boolean))];

      const [doadores, enderecos] = await Promise.all([
        buscarPorIds(idsDoadores, async (id) => (await api.get(`/api/usuarios/${id}`)).data),
        buscarPorIds(idsEnderecos, async (id) => (await api.get(`/api/enderecos/${id}`)).data),
      ]);

      setColetas(
        pendentes.map((item) => {
          const doador = doadores.get(item.doadorId);
          return {
            id: item.id,
            dataColeta: item.dataColeta,
            observacoes: item.observacoes || "",
            doador: doador ? { nome: doador.nome, telefone: doador.telefone } : null,
            endereco: montarEndereco(enderecos.get(item.enderecoId)),
            doacao: {
              nome: item.doacao?.nome || "Doação",
              peso: item.doacao?.peso ?? null,
              imagem: item.doacao?.imagem || "",
            },
          };
        })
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

  const aceitar = async (id) => {
    setAcaoEmAndamentoId(id);
    try {
      await api.put(`/api/agendamentos/${id}/aceitar`, { coletorId: user.id });
      toast.success("Coleta aceita! Ela já está no seu histórico.");
      await carregar();
      return true;
    } catch (e) {
      toast.error(mensagemDeErro(e, "Não foi possível aceitar a coleta."));
      return false;
    } finally {
      setAcaoEmAndamentoId(null);
    }
  };

  const recusar = (id) => {
    const atualizadas = [...recusadas, String(id)];
    localStorage.setItem(chaveRecusadas(user.id), JSON.stringify(atualizadas));
    setRecusadas(atualizadas);
    toast.success("Coleta recusada. Ela não aparecerá mais para você.");
    return true;
  };

  const visiveis = useMemo(
    () => coletas.filter((c) => !recusadas.includes(String(c.id))),
    [coletas, recusadas]
  );
  const coletasFiltradas = useMemo(() => filtrarDisponiveis(visiveis, filtros), [visiveis, filtros]);
  const materiais = useMemo(() => listarMateriais(visiveis), [visiveis]);

  return {
    coletas: visiveis,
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
