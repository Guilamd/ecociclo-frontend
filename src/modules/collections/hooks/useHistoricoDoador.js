import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../../../shared/services/api";
import { useAuth } from "../../../context/AuthContext";
import { contarPorStatus, filtrarColetas, ordenarPorDataDesc } from "../utils/historico";
import { mensagemDeErro, montarEndereco } from "../utils/agendamentos";
import { atualizarAgendamento, listarDoDoador } from "../services/agendamentosDoDoador";

const formatoData = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
const formatoHora = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

function formatar(formato, valor) {
  const data = valor ? new Date(valor) : null;
  return data && !Number.isNaN(data.getTime()) ? formato.format(data) : "--";
}

export function paraColetaDoDoador(item) {
  return {
    id: item.id,
    status: item.status || "PENDENTE",
    dataColeta: item.dataColeta,
    data: formatar(formatoData, item.dataColeta),
    horario: formatar(formatoHora, item.dataColeta),
    observacoes: item.observacoes || "",
    pontosGerados: Number(item.pontosGerados ?? 0),
    endereco: montarEndereco(item.endereco),
    doacao: {
      nome: item.doacao?.nome || "Doação",
      peso: item.doacao?.peso ?? null,
      imagem: item.doacao?.imagem || "",
    },
    jaAvaliado: Boolean(item.avaliado),
  };
}

export function useHistoricoDoador() {
  const { user } = useAuth();
  const [registros, setRegistros] = useState(() => listarDoDoador(user?.id));
  const [acaoEmAndamentoId, setAcaoEmAndamentoId] = useState(null);
  const [filtros, setFiltros] = useState({ busca: "", status: "TODOS", periodo: "TODOS" });

  const coletas = useMemo(() => ordenarPorDataDesc(registros.map(paraColetaDoDoador)), [registros]);

  const recarregar = () => setRegistros(listarDoDoador(user?.id));

  const cancelar = async (id) => {
    setAcaoEmAndamentoId(id);
    try {
      await api.put(`/api/agendamentos/${id}/cancelar`);
      atualizarAgendamento(user.id, id, { status: "CANCELADO" });
      toast.success("Coleta cancelada.");
      recarregar();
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
    filtros,
    setFiltros,
    acaoEmAndamentoId,
    cancelar,
    recarregar,
  };
}
